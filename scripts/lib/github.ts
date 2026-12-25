import { Octokit } from "@octokit/rest";
import type { RaceStore } from "../sync.ts";

export type GitHubTarget = {
  token: string;
  owner: string;
  repo: string;
  branch: string;
};

/** Thin wrapper over the Git Data API: read files at a commit, write many files as one commit. */
export class GitHubRepo {
  private readonly octokit: Octokit;
  private readonly repoRef: { owner: string; repo: string };

  constructor(private readonly target: GitHubTarget) {
    this.octokit = new Octokit({ auth: target.token, userAgent: "openrace-data-sync" });
    this.repoRef = { owner: target.owner, repo: target.repo };
  }

  async headSha(): Promise<string> {
    const { data } = await this.octokit.git.getRef({ ...this.repoRef, ref: `heads/${this.target.branch}` });
    return data.object.sha;
  }

  storeAt(commitSha: string): RaceStore {
    const load = async (path: string): Promise<string | null> => {
      try {
        // Raw: the default form leaves the content out of files over 1 MB (state/geo.json is close).
        const { data } = await this.octokit.repos.getContent({ ...this.repoRef, path, ref: commitSha, mediaType: { format: "raw" } });
        const content: unknown = data;
        if (typeof content !== "string") throw new Error(`${path} is not a file`);
        return content;
      } catch (err) {
        if (statusOf(err) === 404) return null;
        throw err;
      }
    };
    return readOnce(load);
  }

  /** Creates one commit on top of `parentSha` writing all `files` (null deletes); fails if the branch moved. */
  async commitFiles(parentSha: string, files: Record<string, string | null>, message: string): Promise<string> {
    const { data: parent } = await this.octokit.git.getCommit({ ...this.repoRef, commit_sha: parentSha });
    const { data: tree } = await this.octokit.git.createTree({
      ...this.repoRef,
      base_tree: parent.tree.sha,
      tree: Object.entries(files).map(([path, content]) =>
        content === null ? { path, mode: "100644", type: "blob", sha: null } : { path, mode: "100644", type: "blob", content },
      ),
    });
    const { data: commit } = await this.octokit.git.createCommit({
      ...this.repoRef,
      message,
      tree: tree.sha,
      parents: [parentSha],
    });
    await this.octokit.git.updateRef({
      ...this.repoRef,
      ref: `heads/${this.target.branch}`,
      sha: commit.sha,
      force: false,
    });
    return commit.sha;
  }
}

function statusOf(err: unknown): number | undefined {
  return typeof err === "object" && err !== null && "status" in err ? Number(err.status) : undefined;
}

/** GitHub answers 422 "Update is not a fast forward" when the branch moved since we read it. */
export function isNotFastForward(err: unknown): boolean {
  return statusOf(err) === 422;
}

/**
 * Files at one commit never change, so each path is loaded once. A plan reads the index and
 * its races again for every op: a 10-unit flush asked GitHub 14,647 times for 107 files.
 * A failed load is not kept, so the next read tries again.
 */
export function readOnce(load: (path: string) => Promise<string | null>): RaceStore {
  const cache = new Map<string, Promise<string | null>>();
  return {
    read: (path) => {
      const known = cache.get(path);
      if (known) return known;
      const loading = load(path);
      cache.set(path, loading);
      loading.catch(() => cache.delete(path));
      return loading;
    },
  };
}
