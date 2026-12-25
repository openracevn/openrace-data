# Participants backfill log

Which races the fast lane (`backfill-field` skill, plan 017) has already been run over, and why the misses have no count. Read this before a new batch so nothing is searched twice. Add a batch below each time one is run.

Method for all batches: one `WebSearch` per race, a second wording for misses, `scripts/backfill-verify.ts` dry then `--apply`. Counts stored from a result title are `medium`. "Hơn"/"gần" counts are lower bounds or approximations.

## Batches 1–5 (2026-09-29)

### Stored

| Race (slug) | Count | Source |
| --- | --- | --- |
| hcmc-marathon-2018 | 8,500 | vietnamnet.vn |
| hcmc-marathon-2019 | 9,000 (hơn) | congthuong.vn |
| hcmc-marathon-2020 | 9,000 (hơn) | plo.vn |
| salonpas-hcmc-marathon-2021 | 10,000 (hơn) | znews.vn |
| salonpas-hcmc-marathon-2022 | 7,500 (hơn) | voh.com.vn |
| salonpas-hcmc-marathon-2023 | 10,000 (hơn) | vietnamplus.vn |
| hcmc-marathon-2024 | 11,000 | nld.com.vn |
| hcmc-marathon-2025 | 10,000 (hơn) | hcmcpv.org.vn |
| hcmc-marathon-2026 | 11,000 | tuoitre.vn |
| halong-bay-heritage-marathon-2018 | 9,000 (hơn) | vov.gov.vn |
| techcombank-ho-chi-minh-city-international-marathon-2025 | 23,000 (hơn) | dientuungdung.vn |
| vnexpress-marathon-quy-nhon-4 (2022) | 10,000 (gần) | nhandan.vn |
| vnexpress-marathon-quy-nhon-6 (2024) | 8,000 | thanhnien.vn |
| vnexpress-marathon-quy-nhon-7 (2025) | 12,000 (hơn) | plo.vn |
| vnexpress-marathon-quy-nhon (2026) | 8,000 | baogialai.com.vn |

### Searched, not stored (and why)

| Race (slug) | Why no count | Next thing to try |
| --- | --- | --- |
| hcmc-run-2015 | No count in any result. Only "hơn 6.400" seen in a Kenh14 pre-race article, year unclear | Wayback of phumyhung.vn / vnexpress tag `hcmc-run-2015`; a post-race recap |
| hcmc-run-2016 | Same "6.400" figure is in search summaries only, edition unclear | Post-race recap (Jan 2016), Wayback of the Kenh14 page |
| hcmc-run-the-city-marathon-2017 | Summary said "nearly 9,200" for the 8th HCMC Marathon, dated 16–17 Jan; our race is 2017-01-15, so edition unsure. No quotable title | Recap from Jan 2017 with the date |
| halong-bay-half-marathon-2015 | Only 82 finishers (finisher-only, not allowed) | Post-race news, Nov 2015 |
| halong-bay-heritage-marathon-2016 | Nothing found | Post-race news, Nov 2016 |
| halong-bay-heritage-marathon-2017 | The only "hơn 5.000" hit looks like the 2022 edition | Post-race news, Nov 2017 |
| vnexpress-marathon-quy-nhon-2 (2019) | Sources conflict: 3,500 (tdtt.gov.vn), ~5,000 (registered), 6,000+ | Pick the post-race figure from one recap; if two quoted sources are >25% apart the `participants-conflict` flag applies |
| vnexpress-marathon-quy-nhon-3 (2020) | Only a "hơn 10.000" qdnd title with no year (can't tie it to 2020) and "hơn 7.500" / "hơn 5.000" in summaries | A dated post-race recap |
| vnexpress-marathon-quy-nhon-5 (2023) | Count is clear (hơn 10.000) but the quotable pages (binhdinh.dcs.vn, binhdinh.gov.vn) did not load for the verifier (status 0; the cadn.com.vn copy never names 2023, correctly rejected) | Retry the pages later, or a third outlet whose page names 2023 |

### Skipped on purpose

- **Lakes Race editions** (series `andros-the-lakes-race`): skipped at the user's request. Only searched: `giai-half-trail-marathon-ho-da-2019-the-lake-race`, `andros-the-lakes-race-2019-10` (only "hơn 1.000", summary only, edition unclear) and `the-lakes-race-2022` (only orphan-guest numbers). Not searched: the rest of the series.
- Wayback copies were not tried for the HCMC and Hạ Long misses.

## Batch 6 (2026-09-29)

Stored:

| Race (slug) | Count | Source |
| --- | --- | --- |
| pocari-sweat-run-viet-nam-2022 | 6,000 | vnexpress.net |
| pocari-sweat-run-2026 | 5,000 | vtv.vn |
| vnexpress-marathon-nha-trang-2 (2022) | 8,500 (hơn) | nguoidothi.net.vn |

Follow-up, same day (the two Pocari misses, after reading the pages): stored with `web.archive.org` source links, because webthethao.vn's live URLs loop on 308 redirects and fail the verifier (Wayback copy loads).

| Race (slug) | Count | Source |
| --- | --- | --- |
| pocari-sweat-run-viet-nam-2019 | 3,200 (hơn) | webthethao.vn recap, via Wayback |
| pocari-sweat-run-viet-nam-2020 | 7,000 (hơn) | webthethao.vn post-race article, via Wayback (iwater.vn says 6,947, within 25%, not added) |

Lesson: a number seen only in a search summary is worth one page read before calling a miss. The count was on a page we could read.

### Batch: vnexpress-marathon-nha-trang series (2026-09-29)

Found 4 of 4 (3 post-race, 2026 from a pre-race article, see roadmap change log). The series' 2022 edition was already stored.

| Race (slug) | Count | Source |
| --- | --- | --- |
| vnexpress-marathon-nha-trang-3 (2023) | 11,000 (hơn) | cadn.com.vn |
| vnexpress-marathon-nha-trang-4 (2024) | 9,000 (hơn) | nld.com.vn |
| vnexpress-marathon-nha-trang-5 (2025) | 13,000 | baovanhoa.vn |

Also stored: vnexpress-marathon-nha-trang (2026), 10,000, vnexpress.net article dated 4 Aug 2026 (pre-race, user-approved); replace it if a post-race figure appears.

### Next in the worklist

After the races above, the worklist moves on to `lam-dong-trail-2022`, `vnexpress-marathon-nha-trang-3`, `-4` and the rest of `npm run gaps` (section "Past races with no participant count"). Run `git pull` first: the apply step commits through the GitHub API, so the local checkout lags.

## Tiền Phong Marathon series (race-research, 2026-09-29)

Stored 9 of 10 (2020 to 2026 plus the Half): every count is a registered or attended figure, several pre-race ("đăng ký"). Not stored: none. Wrong figure caught: a search summary said "hơn 11.500" for 2025; the closing-ceremony article (Wayback copy of baoquangtri.vn, live link 404) says 7,500, and that is what's stored.

| Race (slug) | Count | Source |
| --- | --- | --- |
| viet-da-toan-quoc-...-lan-thu-60-nam-2019 | ~2,000 (gần, đăng ký) | dantri.com.vn |
| ...-lan-thu-61-nam-2020 | ~2,000 (gần) | vietnamplus.vn |
| ...-lan-thu-62-nam-2021 | 4,500 (hơn, đăng ký) | tienphong.vn |
| ...-lan-thu-63-nam-2022 | ~3,700 (gần) | vietnamplus.vn |
| ...-lan-thu-64-nam-2023 | 4,000 (hơn) | nhandan.vn |
| tien-phong-marathon-national-championship-2024 | ~12,000 (gần, đăng ký) | bvhttdl.gov.vn |
| tien-phong-marathon-2025 | 7,500 (hơn) | baoquangtri.vn via Wayback |
| tien-phong-marathon-2026 | 12,000 (hơn) | sggp.org.vn |
| tien-phong-half-marathon-2025 | ~2,000 (gần) | doanhnhansaigon.vn |

## 2026-09-29: ly-son-cross-island (race-research follow-up)

4 of 4 stored, all medium. 2023's 250 comes from the 2024 Dân Trí article (same page is the source for 2024's 600).

| Race | Count | Source |
| --- | --- | --- |
| ly-son-cross-island-2023 | 250 | dantri.com.vn (2024 recap) |
| ly-son-cross-island-2024 | 600 | dantri.com.vn |
| ly-son-cross-island-2025 | 600 (gần) | baoquangngai.vn |
| ly-son-cross-island-2026 | 800 (hơn) | baoquangngai.vn (baovanhoa says "gần 800"; not stored as second source) |

## 2026-12-25: plan 034 batch 1 (past editions of 8 series)

46 of 53 past races have a count. Not found, or not looked for because the batch stopped early (Dalat, Cao Bằng):

- dalat-ultra-trail-2022
- dalat-ultra-trail-2023
- dalat-ultra-trail-2025
- trang-an-marathon-2022
- ultra-trail-cao-bang-2025
- ultra-trail-cao-bang-2026
- vietnam-trail-marathon-2022

## 2026-12-25: plan 034 batch 2 (past editions of 11 series)

61 of 67 past races have a count. Not found:

- andros-lakes-race-2026
- cat-tien-jungle-paths-2026
- gemadept-run-2022
- halong-bay-half-marathon-2015
- halong-bay-heritage-marathon-2017
- the-lakes-race-2022

## 2026-12-25: plan 034 batch 3 (past editions of 10 series)

23 of 40 past races have a count. Not found:

- 2018-ironkids-viet-nam-in-da-nang
- 2019-ironkids-viet-nam-in-da-nang
- 2022-ironkids-viet-nam-in-phu-quoc
- 2023-ironkids-viet-nam-in-phu-quoc
- 2025-ironkids-viet-nam-in-da-nang
- 2025-ironkids-viet-nam-in-phu-quoc
- 2025-sunrise-sprint-viet-nam-in-phu-quoc
- 2026-sunrise-sprint-viet-nam-in-phu-quoc
- brah-yang-trail-summit-2026
- dalat-music-night-run-2025
- ironkids-phu-quoc-2024
- minh-dam-discovery-marathon-2021
- sunrise-sprint-phu-quoc-2024
- sunrise-sprint-viet-nam-in-phu-quoc-2023
- tet-run-mien-nam-2025
- tet-run-mien-nam-2026
- vietnam-festrival-2023

## 2026-12-25: plan 034 batch 4 (past editions of 10 series)

36 of 47 past races that were held have a count. Not found:

- 2017-sunrise-sprint-viet-nam-in-da-nang
- 2018-sunrise-sprint-viet-nam-in-da-nang
- 2023-sunrise-sprint-viet-nam-in-da-nang
- 2025-sunrise-sprint-viet-nam-in-da-nang
- mucangchai-ultra-trail
- mucangchai-ultra-trail-2023
- skechers-friendship-walk-2025
- song-hong-half-marathon-2013
- song-hong-half-marathon-2014
- song-hong-half-marathon-2025
- sunrise-sprint-da-nang-viet-nam-2024

## 2026-12-25: plan 034 batch 5

30 of 32 past races that were held have a count. Not found:

- mang-den-lala-trail-2026
- standard-chartered-hanoi-marathon-heritage-race-2026

## 2026-12-25: plan 034 batch 6

22 of 31 past races that were held have a count. Not found:

- giai-viet-da-toan-quoc-bao-tien-phong-lan-thu-47-nam-2006
- giai-viet-da-toan-quoc-bao-tien-phong-lan-thu-49-nam-2008
- giai-viet-da-toan-quoc-bao-tien-phong-lan-thu-56-nam-2015
- giai-viet-da-toan-quoc-bao-tien-phong-lan-thu-57-nam-2016
- giai-viet-da-toan-quoc-bao-tien-phong-lan-thu-59-nam-2018
- nghe-an-legacy-marathon-ve-mien-non-xanh-nuoc-biec
- tien-phong-marathon-2007
- tien-phong-marathon-2011
- tien-phong-marathon-2014

## 2026-12-25: plan 034 batch 7

23 of 23 past races that were held have a count. Not found:

## 2026-12-25: plan 034 batch 8

26 of 27 past races that were held have a count. Not found:

- thap-sang-song-han-2026

## 2026-12-25: plan 034 batch 9

8 of 20 past races that were held have a count. Not found:

- 2026-international-run-for-a-green-da-lat
- aeon-tan-an-tay-ninh-aeon-ekiden-2026-september
- carlympic-family-run-2026
- giai-chay-bao-ve-moi-truong
- giai-chay-hong-pink-run-2026
- hdbank-green-marathon-2026
- lao-cai-marathon-2026-dong-chay-bien-cuong
- mini-game-kun-fun-run-dong-thap-2026
- salonpas-run-2026
- soho-jingle-run-2026
- test-run-2026-speed-your-pr
- vung-tau-city-trail

## 2026-12-25: plan 034 batch 10

11 of 20 past races that were held have a count. Not found:

- aeon-hai-phong-hai-phong-aeon-ekiden-2026-june
- aeon-hue-hue-aeon-ekiden-2026-july
- aqua-warriors-quang-tri-2026
- dak-lak-ultra-vietnam-backyard-2026
- danang-mountain-trail-2026
- hoi-an-heritage-half-marathon-2026
- mekong-delta-cross-country-marathon-2026
- phu-thuan-open-trail-running-race-2026
- viet-nam-toi-do-my-vietnam-2026

## 2026-12-25: plan 034 batch 11

8 of 19 past races that were held have a count. Not found:

- 2030-entrepreneurs-sports-festival-olympic-2030-9th-edition-2025-entrepreneurs-archery-event-seazen
- cu-chi-tunnel-historic-trail-2025
- giai-chay-viet-da-dak-lak-2026
- ha-giang-discovery-marathon-2026
- kapy-wings-dash-splash-2026
- kon-ka-kinh-jungle-paths-2026
- ma-da-ride-run-the-legacy-trail
- pho-hien-marathon-2026
- rang-ham-mat-smile-run-2026
- via-life-run-marathon-sam-son-bien-xanh-2026
- vietnam-ultra-run-beyond-limits-2025

## 2026-12-25: plan 034 batch 12

9 of 20 past races that were held have a count. Not found:

- aeon-binh-tan-ho-chi-minh-aeon-ekiden-2025-september
- amata-happy-run-2025
- color-run-ecolakes-2025
- hanh-trinh-80-nam-vi-an-ninh-to-quoc
- hcmc-skyrun-2025
- meandpet-run-2025
- ninh-binh-heritage-half-marathon-2025
- social-run-buoc-chan-gan-ket
- ta-nang-ultra-trail-2025
- tmg-hoi-an-heritage-half-marathon-2025
- viet-nam-tri-factor-hcmc-triathlon-championship-2025

## 2026-12-25: plan 034 batch 13

8 of 20 past races that were held have a count. Not found:

- aeon-ha-noi-ha-dong-aeon-ekiden-2025-june
- aeon-hue-aeon-ekiden-2025-july
- an-lao-trail-2025
- aqua-warriors-quang-binh-2025
- con-chim-half-marathon-2025
- con-dao-run-challenge-2025
- dak-lak-ultra-marathon-2025
- mong-cai-half-marathon-2025
- phu-dong-marathon-2025
- revive-water-run-2025-danang
- suunto-run
- ta-nang-half-marathon-2025

## 2026-12-25: plan 034 batch 14

12 of 20 past races that were held have a count. Not found:

- dogathon-vietnam
- fleur-de-lys-bu-gia-map-jungle-path-2025
- mau-son-mounts-paths-2025
- sufferfest
- tuong-ky-mountain-run-challenge
- ultra-walk-ta-pao-da-mi-2024
- vrun-2024
- vung-tau-discovery-night-run-2024

## 2026-12-25: plan 034 batch 15

11 of 20 past races that were held have a count. Not found:

- color-run-for-smiles-2024
- district1-midnight-run-2024
- kien-giang-wanderlust-marathon-2024
- la-vuong-ultra-trail-2024
- plaskidz-2024
- run-to-a-land-2024-marathon
- viet-nam-tri-factor-kids-2024-vo-dich-tphcm
- viet-nam-women-run-2024
- vietnam-morse-run-2024

## 2026-12-25: plan 034 batch 16

11 of 20 past races that were held have a count. Not found:

- backyard-ultra-vietnam
- bikini-run-phan-thiet-2024
- kiddie-race-2024
- me-and-pet-run-2024
- run-for-em-2024-season-2-charity-marathon
- run-to-heart-2024
- ta-nang-mini-trail
- unique-nha-trang-h-marathon-2024
- yok-don-national-park-trail

## 2026-12-25: plan 034 batch 17

4 of 18 past races that were held have a count. Not found:

- brah-yang-trail-2024
- chay-vi-giao-duc
- chay-vi-trai-tim-2024
- da-lat-fresh-night
- giai-half-marathon-tu-hao-to-quoc-toi-2024
- hoa-binh-marathon-2024
- ky-son-win-vietnam-mountain
- spring-fun-run-2024
- sunrise-sprint-da-nang-viet-nam-2024
- sunrise-walk-in-tram-chim
- ta-nang-trail-challenge-2024
- tay-loc-discovery-run
- ultra-walk-nha-trang-da-lat-2024-vuot-deo-khanh-le
- umc-run-vuon-tam-khat-vong
