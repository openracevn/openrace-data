import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { StoredExtraction } from "../scripts/lib/reconcile.ts";
import { RaceSchema, racePath, type Race } from "../scripts/lib/schema.ts";
import { parseSites } from "../scripts/lib/sites.ts";
import { planSync, type RaceStore, type SyncInput } from "../scripts/sync.ts";

// Plan 033: updatedAt moves only when a fact changes; race status and registration rules.
const config = parseSites(`
monthlyCredits: 900
sites:
  - { key: actiup, name: ActiUp, kind: seller, url: "https://actiup.net/vi/events/sports", recipe: actiup, check: weekly }
`);
const URL_ = "https://actiup.net/vi/event/test-run-2027";
let n = 0;
const nextId = () => `00000000-0000-4000-8000-${String(++n).padStart(12, "0")}`;
const store = (files: Record<string, string> = {}): RaceStore & { files: Record<string, string> } => ({ files, read: async (p) => files[p] ?? null });
const apply = (s: { files: Record<string, string> }, files: Record<string, string | null>) => {
  for (const [p, c] of Object.entries(files)) c === null ? delete s.files[p] : (s.files[p] = c);
};
const input = (facts: Record<string, unknown>, checkedAt: string): SyncInput => ({
  url: URL_,
  site: "actiup",
  role: "seller",
  checkedAt,
  slugHint: "test-run-2027",
  extracted: { facts: { name: "Test Run 2027", date: "2027-03-01", venue: "Hồ Gươm", organizer: "X", ...facts }, pages: [] } as StoredExtraction,
});
const race = (s: { files: Record<string, string> }): Race => RaceSchema.parse(JSON.parse(s.files[racePath({ slug: "test-run-2027", date: "2027-03-01" })]!));

describe("plan 033", () => {
  it("keeps updatedAt on only when a fact changes", async () => {
    const s = store();
    apply(s, (await planSync(s, [input({ registrationStatus: "open" }, "2026-12-01T00:00:00.000Z")], config, "2026-12-01T00:00:01.000Z", nextId)).files);
    const first = race(s);
    assert.equal(first.updatedAt, "2026-12-01T00:00:01.000Z");

    // A second page joins: it adds a registration link, which is a fact, so updatedAt moves.
    const second = { ...input({ registrationStatus: "open" }, "2026-12-08T00:00:00.000Z"), url: "https://actiup.net/vi/event/test-run-2027-b", matchId: first.id };
    const p2 = await planSync(s, [second], config, "2026-12-08T00:00:01.000Z", nextId);
    apply(s, p2.files);
    assert.equal(race(s).sources.length, 2, "the file was rewritten");
    assert.deepEqual(p2.changes[0]!.fields, ["registrations"]);
    assert.equal(race(s).updatedAt, "2026-12-08T00:00:01.000Z");
    const afterJoin = race(s).updatedAt;

    // Re-reading the same page again writes nothing, so nothing moves.
    const p3 = await planSync(s, [{ ...second, checkedAt: "2026-12-09T00:00:00.000Z" }], config, "2026-12-09T00:00:01.000Z", nextId);
    assert.equal(p3.changes.length, 0);
    assert.equal(race(s).updatedAt, afterJoin);

    apply(s, (await planSync(s, [input({ registrationStatus: "closed" }, "2026-12-15T00:00:00.000Z")], config, "2026-12-15T00:00:01.000Z", nextId)).files);
    assert.equal(race(s).updatedAt, "2026-12-15T00:00:01.000Z");
    assert.equal(race(s).createdAt, first.createdAt);
  });

  it("stores closing_soon as open, and flags a source that says the race is off", async () => {
    const s = store();
    apply(s, (await planSync(s, [input({ registrationStatus: "closing_soon" }, "2026-12-01T00:00:00.000Z")], config, "2026-12-01T00:00:01.000Z", nextId)).files);
    assert.equal(race(s).registrationStatus, "open");
    assert.equal(race(s).status, "scheduled");

    const t = store();
    apply(t, (await planSync(t, [input({ registrationStatus: "cancelled" }, "2026-12-01T00:00:00.000Z")], config, "2026-12-01T00:00:01.000Z", nextId)).files);
    assert.ok(race(t).flags.some((f) => /cancelled or postponed; set status/.test(f)));
    assert.equal(race(t).status, "scheduled", "never set from a guess");
  });

  it("validates status and registration window", async () => {
    const s = store();
    apply(s, (await planSync(s, [input({}, "2026-12-01T00:00:00.000Z")], config, "2026-12-01T00:00:01.000Z", nextId)).files);
    const base = race(s);
    const ok = (r: Partial<Race>) => RaceSchema.safeParse({ ...base, ...r }).success;
    assert.ok(!ok({ status: "cancelled" }), "cancelled needs statusSource");
    assert.ok(ok({ status: "cancelled", statusSource: { url: "https://example.com/news", quote: "Giải chạy bị hủy", at: "2026-12-01" } }));
    assert.ok(!ok({ postponedTo: "2027-04-01" }), "postponedTo only on a postponed race");
    assert.ok(ok({ status: "postponed", postponedTo: "2027-04-01", statusSource: { url: "https://example.com/n", quote: "Hoãn sang 1/4/2027", at: "2026-12-01" } }));
    assert.ok(!ok({ registrationStatus: "closing_soon" }));
    assert.ok(ok({ registrationStatus: "not_open", registrationOpens: "2027-01-01", registrationCloses: "2027-02-01" }));
    assert.ok(!ok({ registrationOpens: "2027-02-02", registrationCloses: "2027-02-01" }));
  });
});
