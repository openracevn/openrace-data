# Plan 034: progress

What comes next is the first unit not marked done or dead end. Plan: [034-2026-12-25-past-editions-archive.md](034-2026-12-25-past-editions-archive.md).

- **Status** is one of: to do, done, dead end. Work staged but not flushed stays "to do" (it is in `.staging/`).
- Counts are from 2026-12-25, before batch 1. "Missing" is the highest edition number known, less the races on record.
- A series with only upcoming races still gets a look for past editions.

## Owner decisions after batch 1 (2026-12-25)

- Run batches 2-17 without stopping for a review. The plan's stop rule stays: 2 or more checked values of a batch wrong means fix the cause and check again first.
- Winning times up to 10 seconds apart are not flagged; the higher-ranked source's time stays.
- Saved pages stay on this Mac only, no B2 backup.
- Finishers, course records and prizes: only when a page already being read states them.
- The two series left from batch 1 run first, with batch 2.

## Batch 1

| Series | On record | Missing | No edition number | No participants | No courses | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `vpbank-hanoi-international-marathon` | 4 | 3 | 2 | 2 | 0 | done |
| `danang-international-marathon` | 11 | 3 | 5 | 2 | 0 | done |
| `trang-an-marathon` | 3 | 3 | 2 | 3 | 2 | done |
| `vnexpress-marathon-ha-noi` | 1 | 5 | 0 | 1 | 0 | done |
| `ultra-trail-cao-bang` | 2 | 3 | 1 | 2 | 1 | done |
| `giai-marathon-ca-mau-cup-petrovietnam` | 2 | 4 | 1 | 2 | 1 | done |
| `dalat-ultra-trail` | 4 | 0 | 4 | 3 | 3 | done |
| `vietnam-trail-marathon` | 8 | 1 | 4 | 1 | 5 | done |
| `can-tho-heritage-marathon` | 3 | 0 | 3 | 3 | 2 | done |
| `vietnam-international-half-marathon` | 3 | 0 | 2 | 3 | 3 | done |

### Batch 1 review (2026-12-25)

The owner stopped the batch early to review it: 8 of 10 series done, `can-tho-heritage-marathon` and `vietnam-international-half-marathon` not started. Data commit `86c3603`.

Past races of the 8 series, before and after:

| | Before | After |
| --- | --- | --- |
| Past races on record | 32 | 53 |
| Edition number | 14 | 39 |
| Participants | 16 | 46 |
| Winners | 0 | 44 |
| Finishers per distance | 0 | 10 |
| Course records | 0 | 8 |
| Cut-offs | 0 | 15 |
| Prizes | 0 | 10 |
| Weather | 0 | 32 |
| Flags | 0 | 31 (23 on winning times) |

Checks: every winner and record entry (356) found on its saved page; 32 random values read against their pages, none wrong.

Still open:
- VPBank Hà Nội: three early editions not found. The 2019-2022 "VPBank Hanoi Marathon" may be another series.
- Weather is missing where only a province-level point is known (all of Vietnam Trail Marathon, most Cao Bằng and Cà Mau races).
- Đà Nẵng 2018 women's 21km: Viet Nam News gives 1:13:05, faster than the men's winner. Stored as stated; no second source.
- Đà Nẵng calls 2022 the 8th and 2023 the 10th edition.
- 5BIB's Cao Bằng 2024 100km page shows a "fastest time" of 08:01:54, but its winner ran 13:08:47. The winner's time is stored.
- Dalat stopped early: winners of 2019, 2023 and 2024, and courses for 2023 and 2025 not looked for.
- `state/geo.json` is 948 KB; the GitHub read used by `flush` stopped at 1 MB. Fixed before batch 2.

## Batch 2

| Series | On record | Missing | No edition number | No participants | No courses | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `hcmc-marathon` | 13 | 14 | 3 | 3 | 0 | done |
| `halong-bay-heritage-marathon` | 11 | 0 | 10 | 4 | 0 | done |
| `aqua-warriors-halong-bay` | 4 | 0 | 3 | 3 | 3 | done |
| `aqua-warriors-van-don` | 3 | 0 | 3 | 3 | 3 | done |
| `cat-tien-jungle-paths` | 3 | 0 | 3 | 3 | 3 | done |
| `gemadept-run` | 3 | 2 | 2 | 3 | 2 | done |
| `tay-ho-half-marathon` | 3 | 0 | 3 | 3 | 3 | done |
| `ultra-trail-angkor` | 3 | 0 | 3 | 3 | 3 | dead end (abroad) |
| `andros-the-lakes-race` | 8 | 0 | 1 | 5 | 2 | done |
| `prenn-trail-summit` | 3 | 0 | 3 | 3 | 2 | done |

### Batch 2 review (2026-12-25)

Data commit `89cb45a`. 11 series, with the two left from batch 1. Past races, before and after:

| | Before | After |
| --- | --- | --- |
| Past races on record | 55 | 67 |
| Edition number | 19 | 60 |
| Participants | 19 | 61 |
| Winners | 0 | 50 |
| Finishers per distance | 0 | 5 |
| Course records | 0 | 6 |
| Cut-offs | 0 | 23 |
| Prizes | 0 | 6 |
| Weather | 0 | 61 |
| Flags | - | 12 (6 on winners) |

Checks: every winner entry found on its saved page; 20 random values read against their pages, none wrong.

- **Ultra Trail Angkor (owner, 2026-12-25): leave as is, add nothing.** It is held in Cambodia by a French organizer, a roadmap non-goal. The collected data stays unsaved in `.agent-read/p034-02-angkor/`. Its map point (in Hà Nội) was removed, as for the Viettel Marathon races in Cambodia and Laos.

Still open:
- No race on record: Gemadept Run Hải Phòng, 19/10/2025. `gemadept-run-hai-phong-city-2026` has no series.
- Tây Hồ: the organizer lists edition 7 on 11/4/2027, not on record.
- Hạ Long 2024: its page says 10th edition, which contradicts 2026 = 11th; left blank. The 2018 source from vov.gov.vn was about 2023 and was dropped.
- Cát Tiên 2025: DUV's 50km winning time (10:41) is far slower than 2026's (4:25); stored as stated.
- Cát Tiên, Prenn: the results site prints some Vietnamese names given name first.
- Andros: no winners found; the timing company's lists load from a closed address.
- Series counts stated by organizers, not yet in `data/series.json`: Cần Thơ 6, Vietnam International Half Marathon 4, Tây Hồ 6, Gemadept 5, Prenn 4.
- Weather missing: Tây Hồ 2022 and 2023, Vietnam International Half Marathon 2024, HCMC 2024 and others with only a province-level point.

## Batch 3

| Series | On record | Missing | No edition number | No participants | No courses | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `vietnam-festrival` | 3 | 2 | 2 | 2 | 2 | done |
| `bac-ninh-legacy-marathon` | 3 | 0 | 3 | 2 | 2 | done |
| `ironkids-viet-nam-in-da-nang` | 3 | 0 | 3 | 2 | 2 | done |
| `sunrise-sprint-viet-nam-in-phu-quoc` | 3 | 0 | 3 | 3 | 1 | done |
| `tet-run-mien-nam` | 3 | 0 | 3 | 2 | 2 | done |
| `brah-yang-trail-summit` | 2 | 0 | 2 | 2 | 2 | done |
| `dalat-music-night-run` | 2 | 0 | 2 | 2 | 2 | done |
| `ironkids-viet-nam-in-phu-quoc` | 3 | 0 | 2 | 3 | 1 | done |
| `ly-son-half-marathon` | 3 | 0 | 3 | 3 | 0 | done |
| `minh-dam-discovery-marathon` | 2 | 0 | 2 | 2 | 2 | done |

### Batch 3 review (2026-12-25)

Data commit `86dc0f8`. Past races of the 10 series, before and after:

| | Before | After |
| --- | --- | --- |
| Past races on record | 23 | 40 |
| Edition number | 1 | 16 |
| Participants | 0 | 23 |
| Winners | 0 | 13 |
| Finishers per distance | 0 | 1 |
| Cut-offs | 0 | 10 |
| Prizes | 0 | 5 |
| Weather | 0 | 40 |
| Flags | - | 2 |

Checks: every winner entry found on its saved page; 20 random values and every prize table read against their pages, none wrong. The 12 IRONKIDS races are children's races: no winners, by rule.

Still open:
- Minh Đạm 2022 and Sunrise Sprint Phú Quốc 2022: only announcements found, so not added (Minh Đạm 2023 is called the 3rd edition, so 2022 probably ran).
- Minh Đạm 2024: PetroTimes names S2C Entertainment as organizer, the record says Secret Sport.
- Tết Run 2025: no count; VnExpress's 2,000 are visitors, VTC's 2,100 may cover two cities.
- Vietnam FesTRIval 2025 and 2026: no page states edition 3 or 4.
- `bac-ninh-legacy-marathon-2027` has organizer `cong-ty-dha-viet-nam`, while its name and series say Zaha: check.
- Left out as a source: bestmarathon.vn, its pages carry wrong facts.

## Batch 4

| Series | On record | Missing | No edition number | No participants | No courses | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `mucangchai-ultra-trail` | 2 | 0 | 2 | 2 | 2 | done |
| `quang-binh-international-marathon` | 2 | 0 | 2 | 2 | 2 | done |
| `save-turtles-run` | 2 | 0 | 2 | 2 | 2 | done |
| `sedona-skyrun` | 2 | 0 | 2 | 2 | 2 | done |
| `skechers-friendship-walk` | 2 | 0 | 2 | 2 | 2 | done |
| `song-hong-half-marathon` | 2 | 0 | 2 | 2 | 2 | done |
| `sunrise-sprint-viet-nam-in-da-nang` | 3 | 0 | 2 | 2 | 2 | done |
| `vnexpress-marathon-nha-trang` | 5 | 0 | 1 | 0 | 5 | done |
| `vtv-lpbank-international-marathon` | 2 | 0 | 2 | 2 | 2 | done |
| `yen-tu-mountain-hiking` | 2 | 0 | 2 | 2 | 2 | done |

### Batch 4 review (2026-12-25)

Data commit `8829214`. Past races of the 10 series, before and after:

| | Before | After |
| --- | --- | --- |
| Past races on record | 23 | 48 |
| Edition number | 4 | 33 |
| Participants | 5 | 36 |
| Winners | 0 | 26 |
| Finishers per distance | 0 | 5 |
| Cut-offs | 0 | 5 |
| Prizes | 0 | 4 |
| Weather | 0 | 45 |

Checks: every winner entry found on its saved page; 20 random values read against their pages and images, none wrong. Wrong map points fixed: Yên Tử, Côn Đảo, Đồng Hới, Mù Cang Chải (45 km off).

Still open:
- Sedona Skyrun: the five winners and the record times for 2024-2026 were found, but a stair race has no course label in the schema (the page's "195 m" is the tower's height). Kept in `held-not-storable.json` in the unit's archive folder. A stair course also touches openrace-api: the owner's decision.
- Sông Hồng: Webscorer refuses automated reading, so no winners. 2007-2012 were also held, not added; 2019 has only a preview.
- Mù Cang Chải 2020 ran under another name ("Khám phá Ruộng bậc thang"); that it belongs to the series is our reading.
- Quảng Trị Amazing Marathon 2026 is linked to the Quảng Bình series (same organizer, city and weekend); no page says it was renamed.
- Yên Tử Mountain Hiking: a 2012 national contest is not counted as an edition; 2026 is called the 2nd.
- Save Turtles 2023: 150 stored; the organizer's 1,317 includes virtual runners, so it was left out.
- Skechers 2026: the prize table is marked "planned", so it was left out. Two organizer ids exist for Skechers (`skechers-vietnam`, `skechers-viet-nam`): merge.
- Cát Bà island is missing from the ward boundaries, so VTV LPBank 2024 keeps a province-level point and has no weather.

## Batch 5

| Series | On record | Missing | No edition number | No participants | No courses | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `lamdong-trail` | 5 | 0 | 1 | 4 | 0 | done |
| `standard-chartered-hanoi-marathon-heritage-race` | 2 | 1 | 1 | 2 | 1 | done |
| `yen-tu-heritage-marathon` | 2 | 0 | 2 | 2 | 1 | done |
| `cuc-phuong-jungle-paths` | 2 | 0 | 2 | 1 | 1 | done |
| `vnexpress-marathon-ho-chi-minh` | 4 | 0 | 0 | 4 | 0 | done |
| `vnexpress-marathon-quy-nhon` | 7 | 0 | 0 | 3 | 1 | done |
| `hai-phong-legacy-marathon` | 2 | 0 | 1 | 1 | 1 | done |
| `mang-den-lala-trail` | 2 | 0 | 1 | 1 | 1 | done |
| `vnexpress-marathon-all-star` | 1 | 0 | 1 | 1 | 1 | done |
| `vnexpress-marathon-da-nang` | 1 | 0 | 1 | 1 | 1 | done |

### Batch 5 review (2026-12-25)

Data commit `65a6a6c`. Past races of the 10 series, before and after:

| | Before | After |
| --- | --- | --- |
| Past races on record | 25 | 33 |
| Edition number | 16 | 31 |
| Participants | 5 | 30 |
| Winners | 0 | 31 |
| Finishers per distance | 0 | 9 |
| Cut-offs | 0 | 6 |
| Prizes | 0 | 10 |
| Weather | 0 | 31 |

Checks: every winner entry found on its saved page; 20 random values read against their pages and images, none wrong. Two runners who share a win are now both kept (Lala Trail 2026 100km, Cúc Phương 2023 70km). Wrong map points fixed: Hải Phòng (Vũ Yên), Măng Đen.

Still open:
- Hanoi Heritage 2024: the newspapers name different winners for the men's 42, 10 and 5km and the women's 5km (flagged). Báo Văn Hóa calls its list the final result and agrees with Việt Nam News on the 42km.
- Lâm Đồng Trail 2025 is marked cancelled (typhoon). 2026: Báo Lâm Đồng says 5th season, Asia Trail Master 4th; 4 stays.
- Yên Tử Heritage 2024: 6,000 stored; a later article says nearly 4,000.
- Hải Phòng Legacy 2027 and Lala Trail 2027 were stored as the 1st edition though 2026 was held: cleared, no page states the number.
- Cúc Phương 2025: the 10, 25 and 42km winners are probably on a page that needs a browser (baoninhbinh.org.vn, "to-chuc-thi-dau-va-trao-thuong-giai-chay-cuc-phuong-jungle-145178").
- VnExpress Quy Nhơn 2023 and Hồ Chí Minh 2024: no start venue found, so no weather.

## Batch 6

| Series | On record | Missing | No edition number | No participants | No courses | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `vnexpress-marathon-galaxy-run` | 1 | 0 | 1 | 1 | 1 | done |
| `vnexpress-marathon-hai-phong` | 1 | 3 | 0 | 0 | 0 | done |
| `vnexpress-marathon-long-chau-can-tho` | 1 | 0 | 1 | 1 | 1 | done |
| `vnexpress-marathon-long-chau-thanh-hoa` | 1 | 3 | 0 | 0 | 0 | done |
| `mang-den-ultra-trail` | 3 | 0 | 0 | 2 | 0 | done |
| `nghe-an-legacy-marathon` | 1 | 0 | 1 | 1 | 0 | done |
| `run-to-live` | 3 | 0 | 0 | 2 | 0 | done |
| `tien-phong-marathon` | 9 | 58 | 1 | 0 | 1 | done |
| `vietnam-highlands-trail` | 2 | 0 | 1 | 1 | 0 | done |
| `vnexpress-marathon-can-gio` | 1 | 0 | 0 | 1 | 1 | done |

### Batch 6 review (2026-12-25)

Data commit `3aad3a9`. Past races of the 10 series, before and after:

| | Before | After |
| --- | --- | --- |
| Past races on record | 17 | 31 |
| Edition number | 14 | 27 |
| Participants | 8 | 22 |
| Winners | 0 | 26 |
| Finishers per distance | 0 | 3 |
| Cut-offs | 0 | 2 |
| Prizes | 0 | 1 |
| Weather | 0 | 30 |

Checks: every winner entry found on its saved page; 20 random values read against their pages, none wrong. One page came from vtcnews.vn, whose `www.` robots.txt refuses Claude: dropped before saving, same fact taken from cadn.com.vn. Points fixed: Metropole Thủ Thiêm (about 12 km off); Pleiku, Lai Châu, Tuy Hòa, Đông Hà and Nha Trang now town-level.

Still open:
- Tiền Phong Marathon: 2006-2008 and 2011-2018 added. 2005, 2009 and 2010 have no page that gives a full date and confirms them. 2007 and 2011 state no edition number. Winners are the professional champions; 2018 men's 10km differs by a minute between two pages (flagged). Needs a browser: tienphongmarathon.vn/ket-qua-tpm-2025/ and the 2024 page. The series description still says editions 55-59 are not tracked.
- VnExpress Hải Phòng 2023, women's 21km: Việt Nam News and VnExpress name different winners (flagged).
- Galaxy Run: `vnexpress-marathon-galaxy-run-2` is season 2 of the same event; the two series should probably be one.
- Long Châu walk: "mùa 4" for Thanh Hóa counts the walks in other cities (Đà Nẵng 8/2025, Nha Trang 1/2026, Cần Thơ 6/2026); Đà Nẵng has no race on record.
- Măng Đen Ultra Trail 2025, women's 50km: two pages name different winners (flagged).
- Run To Live 2024: 6,000 stored, a later article says nearly 7,000.
- Vietnam Highlands Trail: UTMB calls January 2026 the 2nd edition because it counts a November 2025 date that was moved; 1 stays. UTMB's climb figures differ from the stored ones.

## Batch 7

| Series | On record | Missing | No edition number | No participants | No courses | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `vnexpress-marathon-can-tho` | 1 | 0 | 0 | 1 | 1 | done |
| `vnexpress-marathon-galaxy-run-2` | 1 | 0 | 1 | 1 | 0 | done |
| `vnexpress-marathon-hue` | 1 | 0 | 1 | 1 | 0 | done |
| `vnexpress-marathon-long-chau` | 1 | 0 | 1 | 1 | 0 | done |
| `deep-c-run-royale` | 2 | 0 | 0 | 1 | 0 | done |
| `fv-run` | 1 | 0 | 0 | 1 | 0 | done |
| `gia-lai-city-trail-giac-mo-dai-ngan` | 4 | 0 | 0 | 1 | 0 | done |
| `ironkids-viet-nam-in-ha-long-bay` | 1 | 0 | 1 | 0 | 0 | done |
| `pocari-sweat-run-viet-nam` | 6 | 0 | 1 | 0 | 0 | done |
| `sunrise-sprint-viet-nam-in-ha-long-bay` | 1 | 0 | 1 | 0 | 0 | done |

### Batch 7 review (2026-12-25)

Data commit `28ee0a6`. Past races of the 10 series, before and after:

| | Before | After |
| --- | --- | --- |
| Past races on record | 17 | 23 |
| Edition number | 13 | 20 |
| Participants | 10 | 23 |
| Winners | 0 | 17 |
| Finishers or starters per distance | 0 | 2 |
| Cut-offs | 0 | 4 |
| Prizes | 0 | 1 |
| Weather | 0 | 23 |

Checks: every winner entry found on its saved page; 20 random values read against their pages, none wrong.

Still open:
- VnExpress Huế: 2020 and 2022-2025 added; no page says what happened in 2021. The 5 and 10km winners of 2022 are on thuathienhue.gov.vn, which did not answer. 2023 5km women's winner left out (under 18).
- VnExpress Cần Thơ 2025, women's 42km: two times (flagged). Results page that needs a browser: tikpik.vn/events/vnexpress-marathon-can-tho-2026/results/
- VnExpress Nghệ An: Báo Nghệ An names Quảng trường Hồ Chí Minh as the start; the stored venue is Nhà Văn hóa Lao động.
- Gia Lai City Trail 2026: two under-18 winners left out. 2025 5km winners are called young, with no age: left out.
- Pocari Sweat Run: 2021 was not held. 2020 has no stated number. 2024 3km men's winner left out (open from age 6, age unknown). webthethao.vn, which refuses Claude on article pages, is still cited for the 2019 and 2020 counts, from before this plan.
- Ironkids and Sunrise Sprint Hạ Long: only the 2027 races exist, nothing to fill.

## Batch 8

| Series | On record | Missing | No edition number | No participants | No courses | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `techcombank-ho-chi-minh-city-international-marathon` | 9 | 0 | 0 | 1 | 0 | done |
| `thap-sang-song-han` | 2 | 0 | 0 | 1 | 0 | done |
| `vnexpress-marathon-nghe-an` | 1 | 0 | 0 | 1 | 0 | done |
| `vnexpress-marathon-vung-tau` | 1 | 0 | 0 | 1 | 0 | done |
| `vpbank-dat-sen-hong-music-marathon` | 5 | 0 | 0 | 1 | 0 | done |
| `hanh-trinh-tiep-suc` | 3 | 0 | 0 | 0 | 0 | done |
| `ly-son-cross-island` | 4 | 0 | 0 | 0 | 0 | done |
| `viettel-marathon` | 3 | 0 | 0 | 0 | 0 | done |

### Batch 8 review (2026-12-25)

Data commit `bdff0f1`. Past races of the 8 series, before and after (no edition was missing):

| | Before | After |
| --- | --- | --- |
| Past races on record | 27 | 27 |
| Participants | 24 | 26 |
| Winners | 2 | 21 |
| Starters per distance | 0 | 2 |
| Prizes | 0 | 3 |
| Weather | 0 | 25 |

Checks: every winner entry found on its saved page; 20 random values read against their pages, none wrong. Several news sources had been given the record's stored start day instead of the race day their page states: corrected before saving, and the brief now forbids it.

Still open:
- Techcombank Hồ Chí Minh City 2021: the only open page names two women as the marathon winner, left out. marathonhcmc.com refuses Claude but is the series website and an older source on the 2025 and 2026 races.
- Đất Sen Hồng 2022: 3,200 stored, Báo Đồng Tháp says 3,600; Tuổi Trẻ puts the 42km start in Sa Đéc, the stored venue is Cao Lãnh. 2024 women's 5km winner "Lê Khoa" has one source. 2023 women's 5km name is garbled on the page, left out.
- Thắp Sáng Sông Hàn 2026: pages only say "thousands".
- Lý Sơn 2026, women's 5km: two spellings (flagged). 1km winners left out, it is the children's distance.
- Viettel Marathon: the 2025 Hội An leg was announced; no page says it was held. The two 2024 legs abroad (Luang Prabang, Angkor Wat) have no point and no weather.

## Batch 9

| Race | Date | No participants | No courses | Status |
| --- | --- | --- | --- | --- |
| `soho-jingle-run-2026` | 2026-12-19 | ✗ |  | done |
| `tra-co-half-marathon-sai-buoc-noi-dia-dau-to-quoc` | 2026-12-19 | ✗ |  | done |
| `nha-trang-night-run-sanest-sanvinest-bkh-2026` | 2026-12-12 | ✗ |  | done |
| `carlympic-family-run-2026` | 2026-12-06 | ✗ |  | done |
| `run-for-the-heart-2026` | 2026-12-06 |  |  | done |
| `dong-nai-marathon-truong-tuoi-group-cup-bao-va-phat-thanh-truyen-hinh-dong-nai` | 2026-11-29 | ✗ |  | done |
| `giai-chay-bao-ve-moi-truong` | 2026-11-29 | ✗ |  | done |
| `vung-tau-city-trail` | 2026-11-29 | ✗ |  | done |
| `2026-international-run-for-a-green-da-lat` | 2026-11-22 | ✗ |  | done |
| `quang-truc-half-marathon-2026-noi-nhip-bien-cuong` | 2026-11-14 |  |  | done |
| `salonpas-run-2026` | 2026-11-07 | ✗ |  | done |
| `giai-chay-hong-pink-run-2026` | 2026-11-01 | ✗ |  | done |
| `lao-cai-marathon-2026-dong-chay-bien-cuong` | 2026-10-18 | ✗ |  | done |
| `global-gate-halong-esg-marathon-2026` | 2026-10-11 | ✗ |  | done |
| `gemadept-run-hai-phong-city-2026` | 2026-10-10 | ✗ |  | done |
| `mini-game-kun-fun-run-dong-thap-2026` | 2026-10-09 | ✗ | ✗ | done |
| `the-5th-edition-of-the-techcombank-hanoi-international-marathon` | 2026-10-04 | ✗ |  | done |
| `test-run-2026-speed-your-pr` | 2026-09-27 | ✗ |  | done |
| `aeon-tan-an-tay-ninh-aeon-ekiden-2026-september` | 2026-09-20 | ✗ | ✗ | done |
| `hdbank-green-marathon-2026` | 2026-09-19 | ✗ | ✗ | done |

### Batch 9 review (2026-12-25)

Data commit `714cfb0`. 20 single races, before and after:

| | Before | After |
| --- | --- | --- |
| Courses | 17 | 19 |
| Edition number | 8 | 11 |
| Participants | 2 | 8 |
| Winners | 0 | 3 |
| Starters per distance | 0 | 1 |
| Cut-offs | 0 | 8 |
| Prizes | 0 | 3 |
| Weather | 0 | 12 |

Checks (batches 9 and 10 together): every winner entry found on its saved page; 20 random values read against their pages, nine of them in pictures, none wrong.

Still open:
- Global Gate Hạ Long 2026: rules and ticket page list a 42km (6.5 h limit), three post-race reports list only 21, 10 and 3km. The 42km course is kept; its cut-off is not stored. The venue text has no ward, so no weather.
- Run For The Heart 2026: the 2,000 stored before counted children's hearts treated; now 6,000 (the conflict flag stays).
- Quảng Trực 2026: Báo Lâm Đồng names first finishers but says the ranking waits for a timing check, left out.
- Đà Lạt "Run for a Green Đà Lạt": only pre-race pages. Salonpas Run and AEON Tân An: nothing found.
- Techcombank Hà Nội and Gemadept Hải Phòng 2026: no page read names the start venue, so no weather.
- Trà Cổ and Soho Jingle Run: too recent for the weather archive.

## Batch 10

| Race | Date | No participants | No courses | Status |
| --- | --- | --- | --- | --- |
| `hue-amazing-marathon-2026` | 2026-08-30 | ✗ | ✗ | done |
| `aqua-warriors-hue-2026` | 2026-08-29 | ✗ | ✗ | done |
| `hoi-an-heritage-half-marathon-2026` | 2026-08-29 | ✗ | ✗ | done |
| `viet-nam-toi-do-my-vietnam-2026` | 2026-08-21 | ✗ | ✗ | done |
| `yen-tu-ultra-trail-2026` | 2026-08-21 | ✗ | ✗ | done |
| `dak-lak-ultra-vietnam-backyard-2026` | 2026-08-14 | ✗ |  | done |
| `sedona-sky-run-2026` | 2026-08-09 | ✗ | ✗ | done |
| `quang-tri-amazing-marathon-2026` | 2026-08-02 | ✗ | ✗ | done |
| `vpbank-ho-chi-minh-city-music-half-marathon` | 2026-08-02 | ✗ | ✗ | done |
| `aqua-warriors-quang-tri-2026` | 2026-08-01 | ✗ | ✗ | done |
| `danang-mountain-trail-2026` | 2026-07-25 | ✗ | ✗ | done |
| `giai-marathon-nghe-an-2026-cua-lo-bien-xanh-vay-goi` | 2026-07-24 | ✗ | ✗ | done |
| `aeon-hue-hue-aeon-ekiden-2026-july` | 2026-07-19 | ✗ | ✗ | done |
| `nha-trang-city-trail-2026` | 2026-07-18 | ✗ | ✗ | done |
| `mekong-delta-cross-country-marathon-2026` | 2026-07-05 | ✗ | ✗ | done |
| `giai-chay-bao-xay-dung-running-2026-vung-buoc-kien-tao-tuong-lai` | 2026-06-28 | ✗ | ✗ | done |
| `phu-thuan-open-trail-running-race-2026` | 2026-06-27 | ✗ | ✗ | done |
| `seastar-nha-trang-bay-2026` | 2026-06-26 | ✗ | ✗ | done |
| `skechers-friendship-walk-and-run-2026` | 2026-06-26 | ✗ | ✗ | done |
| `aeon-hai-phong-hai-phong-aeon-ekiden-2026-june` | 2026-06-21 | ✗ | ✗ | done |

### Batch 10 review (2026-12-25)

Data commit `bdb40ce`. 20 single races (3 already filled as series members), before and after:

| | Before | After |
| --- | --- | --- |
| Courses | 3 | 17 |
| Edition number | 1 | 5 |
| Participants | 3 | 11 |
| Winners | 1 | 7 |
| Cut-offs | 1 | 9 |
| Prizes | 0 | 4 |
| Weather | 3 | 18 |

Still open:
- Yên Tử Ultra Trail 2026: date changed to 4-6/9 (Báo Pháp luật, race day); the ticket page still says 21-23/8 (flagged). No weather: the page doesn't say which distance ran on which of the first two days.
- Aqua Warriors Huế 2026: women's Olympic winner left out, the page lists the first three without an order. No venue.
- Đắk Lắk Backyard Ultra 2026: ticket picture and record name different places; nothing stored.
- Đà Nẵng Mountain Trail 2026: ticket text says 11-12/7, its price picture 25-26/7 (as stored); no report that it was held.
- SeaStar Nha Trang 2026: raced on 27 and 28/6, the stored first day is 26/6: main day and weather to correct with batch 11.
- Not added: My Vietnam 2025 leg in Đà Nẵng, SeaStar 2025.

## Batch 11

| Race | Date | No participants | No courses | Status |
| --- | --- | --- | --- | --- |
| `buon-ma-thuot-robusta-half-marathon-2026-chay-giua-thu-phu-ca-phe` | 2026-06-21 | ✗ | ✗ | done |
| `da-lat-music-night-run-2026` | 2026-06-05 | ✗ | ✗ | done |
| `phong-nha-wild-trail-2026` | 2026-05-28 | ✗ | ✗ | done |
| `rang-ham-mat-smile-run-2026` | 2026-05-23 | ✗ | ✗ | done |
| `hanh-trinh-theo-chan-bac-vi-an-ninh-to-quoc-2026` | 2026-05-02 | ✗ | ✗ | done |
| `air-asia-redrun-da-nang-champion21` | 2026-04-26 | ✗ | ✗ | done |
| `hanoi-mountain-trail-2026` | 2026-04-18 | ✗ | ✗ | done |
| `via-life-run-marathon-sam-son-bien-xanh-2026` | 2026-04-04 | ✗ | ✗ | done |
| `ha-giang-discovery-marathon-2026` | 2026-04-03 | ✗ | ✗ | done |
| `kon-ka-kinh-jungle-paths-2026` | 2026-03-22 | ✗ | ✗ | done |
| `kapy-wings-dash-splash-2026` | 2026-03-21 | ✗ | ✗ | done |
| `pho-hien-marathon-2026` | 2026-03-21 | ✗ | ✗ | done |
| `giai-chay-viet-da-dak-lak-2026` | 2026-03-20 | ✗ | ✗ | done |
| `vietnam-ultra-marathon-2026` | 2026-03-14 | ✗ | ✗ | done |
| `con-son-kiep-bac-half-marathon-2026` | 2026-03-07 | ✗ | ✗ | done |
| `ma-da-ride-run-the-legacy-trail` | 2026-01-24 | ✗ | ✗ | done |
| `2030-entrepreneurs-sports-festival-olympic-2030-9th-edition-2025-entrepreneurs-archery-event-seazen` | 2026-01-04 | ✗ | ✗ | done |
| `lang-son-geopark-ultra-trail-2025` | 2025-12-27 | ✗ | ✗ | done |
| `cu-chi-tunnel-historic-trail-2025` | 2025-12-20 | ✗ | ✗ | done |
| `vietnam-ultra-run-beyond-limits-2025` | 2025-12-19 | ✗ | ✗ | done |

### Batch 11 review (2026-12-25)

Data commit `a0287fb`. 20 single races (Đà Lạt Music Night Run already filled as a series member), before and after:

| | Before | After |
| --- | --- | --- |
| Courses | 1 | 20 |
| Edition number | 1 | 4 |
| Participants | 1 | 8 |
| Winners | 0 | 6 |
| Cut-offs | 1 | 6 |
| Prizes | 1 | 3 |
| Weather | 1 | 19 |

Checks (batches 11 and 12 together): every winner entry found on its saved page; 20 random values read against their pages and pictures, none wrong.

Still open:
- Vietnam Ultra Marathon 2026: now `cancelled`, the organizer's page of 13/2/2026 says "VUM will not take place in 2026".
- Việt dã Đắk Lắk 2026: raced on 22/3 by the seller's schedule; stored 20-22/3 with 22/3 as the main day. No report found.
- Côn Sơn - Kiếp Bạc 2026: seller says the start is at Đền Kiếp Bạc, the report describes routes around Côn Sơn; the general venue is kept.
- Vietnam Ultra Run 2025: the 24-hour race is not a distance and is not stored. Mã Đà: two "45km" courses (ride and run), so its 9-hour cut-off and prizes are left out.
- Needs a browser: result pages on truerace.org and tikpik.vn (Hà Giang, Phong Nha).
- Corrected with this commit: SeaStar Nha Trang 2026 main day 28/6 and its weather.

## Batch 12

| Race | Date | No participants | No courses | Status |
| --- | --- | --- | --- | --- |
| `amata-happy-run-2025` | 2025-12-14 | ✗ | ✗ | done |
| `tien-phong-half-marathon-2025` | 2025-12-14 |  |  | done |
| `son-la-ultra-trail-2025` | 2025-12-05 | ✗ | ✗ | done |
| `giai-marathon-lai-chau-lan-thu-ii-nam-2025-loi-goi-dai-ngan-buoc-chan-khat-vong` | 2025-11-30 | ✗ | ✗ | done |
| `meandpet-run-2025` | 2025-11-22 | ✗ | ✗ | done |
| `ta-nang-ultra-trail-2025` | 2025-11-21 | ✗ | ✗ | done |
| `lien-minh-buoc-chay-gia-dinh-2025` | 2025-11-09 | ✗ | ✗ | done |
| `hcmc-skyrun-2025` | 2025-10-26 | ✗ | ✗ | done |
| `vietnam-women-run-2025` | 2025-10-18 | ✗ | ✗ | done |
| `kun-fun-run-dong-thap-2025` | 2025-10-10 | ✗ | ✗ | done |
| `color-run-ecolakes-2025` | 2025-10-05 | ✗ | ✗ | done |
| `run-for-the-heart-chay-vi-trai-tim-2025` | 2025-09-28 | ✗ | ✗ | done |
| `green-can-gio-marathon-hdbank-2025` | 2025-09-26 | ✗ | ✗ | done |
| `aeon-binh-tan-ho-chi-minh-aeon-ekiden-2025-september` | 2025-09-14 | ✗ | ✗ | done |
| `tmg-hoi-an-heritage-half-marathon-2025` | 2025-09-13 | ✗ | ✗ | done |
| `ninh-binh-heritage-half-marathon-2025` | 2025-08-30 | ✗ | ✗ | done |
| `hanh-trinh-80-nam-vi-an-ninh-to-quoc` | 2025-08-24 | ✗ | ✗ | done |
| `viet-nam-toi-do-2025` | 2025-08-24 | ✗ | ✗ | done |
| `social-run-buoc-chan-gan-ket` | 2025-08-16 | ✗ | ✗ | done |
| `viet-nam-tri-factor-hcmc-triathlon-championship-2025` | 2025-08-15 | ✗ | ✗ | done |

### Batch 12 review (2026-12-25)

Data commit `b0805f9`. 20 single races, before and after:

| | Before | After |
| --- | --- | --- |
| Courses | 1 | 16 |
| Edition number | 0 | 5 |
| Participants | 1 | 9 |
| Winners | 0 | 5 |
| Finishers per distance | 0 | 1 |
| Cut-offs | 0 | 5 |
| Prizes | 0 | 2 |
| Weather | 0 | 18 |

Still open:
- HCMC Skyrun 2025 is a stair race (Bitexco, 51 floors, 1,055 steps): no course type for it, and the inferred `trail_run` type is wrong. Same question as Sedona Skyrun.
- Tà Năng Ultra Trail 2025: worldsmarathons.com lists a "Ta Nang Trail Challenge" as postponed without a new date; nothing stored, unclear whether it is this race.
- Lai Châu 2025: 1,500 stored, Dân Việt says nearly 2,000 (flagged). Hành trình 80 năm: Nhân Dân gives two counts, left out. Women Run: organizer says over 3,000, maybe with online entries; 2,000 stored.
- Tri Factor 2025: "TF Enduro" and "Freshmen" are not accepted as course labels. AKP names two winners without a distance.
- Prices seen but not stored: TMG Hội An, Tri Factor.

## Batch 13

| Race | Date | No participants | No courses | Status |
| --- | --- | --- | --- | --- |
| `revive-water-run-2025-danang` | 2025-08-09 | ✗ | ✗ | done |
| `aqua-warriors-quang-binh-2025` | 2025-08-02 | ✗ | ✗ | done |
| `ba-den-mountain-international-marathon-2025` | 2025-08-02 | ✗ | ✗ | done |
| `con-chim-half-marathon-2025` | 2025-08-02 | ✗ | ✗ | done |
| `aeon-hue-aeon-ekiden-2025-july` | 2025-07-20 | ✗ | ✗ | done |
| `mekong-delta-marathon-hau-giang-2025` | 2025-07-05 | ✗ | ✗ | done |
| `suunto-run` | 2025-06-28 | ✗ |  | done |
| `giai-boi-seastar-nha-trang-bay-lan-ii-2025` | 2025-06-20 | ✗ | ✗ | done |
| `aeon-ha-noi-ha-dong-aeon-ekiden-2025-june` | 2025-06-15 | ✗ | ✗ | done |
| `the-proud-of-my-beloved-city-walk-and-run-agribank-cup-2025` | 2025-06-14 | ✗ | ✗ | done |
| `con-dao-run-challenge-2025` | 2025-06-06 | ✗ | ✗ | done |
| `kun-fun-run-da-lat-music-night-run-2025` | 2025-06-06 | ✗ | ✗ | done |
| `ta-nang-half-marathon-2025` | 2025-06-01 | ✗ | ✗ | done |
| `dak-nong-marathon-2025` | 2025-05-31 | ✗ | ✗ | done |
| `dak-lak-ultra-marathon-2025` | 2025-05-24 | ✗ | ✗ | done |
| `mong-cai-half-marathon-2025` | 2025-05-18 | ✗ | ✗ | done |
| `ho-chi-minh-city-night-run-2025` | 2025-05-17 | ✗ | ✗ | done |
| `an-lao-trail-2025` | 2025-05-02 | ✗ | ✗ | done |
| `binh-duong-new-city-half-marathon-2025` | 2025-04-26 | ✗ | ✗ | done |
| `phu-dong-marathon-2025` | 2025-04-26 | ✗ | ✗ | done |

### Batch 13 review (2026-12-25)

Data commit `f182b75`. 20 single races, before and after:

| | Before | After |
| --- | --- | --- |
| Courses | 1 | 17 |
| Edition number | 0 | 7 |
| Participants | 0 | 8 |
| Winners | 0 | 6 |
| Cut-offs | 0 | 8 |
| Prizes | 0 | 1 |
| Weather | 0 | 19 |

20 values from batches 13 and 14 checked against their pages: 20 right.

Still open:
- Aqua Warriors 2025: a count of 1,000 is not stored, because the page gives no race day.
- KUN Đà Lạt: courses left out (800m on one page, 400m on another).
- Bình Dương 2025: the count comes from an opening-day report.

## Batch 14

| Race | Date | No participants | No courses | Status |
| --- | --- | --- | --- | --- |
| `aikya-tra-vinh-cross-country-marathon-2025` | 2025-04-12 | ✗ | ✗ | done |
| `giai-half-marathon-tu-hao-to-quoc-toi-2025-lan2` | 2025-04-12 | ✗ | ✗ | done |
| `phu-quoc-marathon-2025` | 2025-04-06 | ✗ | ✗ | done |
| `vrun-2024` | 2025-03-29 | ✗ | ✗ | done |
| `tam-ky-marathon-2025` | 2025-03-16 | ✗ | ✗ | done |
| `thien-cam-half-marathon-2025` | 2025-03-16 | ✗ | ✗ | done |
| `quang-binh-discovery-marathon-2025` | 2025-03-08 | ✗ | ✗ | done |
| `fleur-de-lys-bu-gia-map-jungle-path-2025` | 2025-03-01 | ✗ | ✗ | done |
| `sufferfest` | 2025-03-01 | ✗ | ✗ | done |
| `vlu-run-2025` | 2025-03-01 | ✗ | ✗ | done |
| `mitsubishi-motors-tam-dao-city-trail-2025` | 2025-02-23 | ✗ | ✗ | done |
| `dogathon-vietnam` | 2025-02-22 | ✗ | ✗ | done |
| `mau-son-mounts-paths-2025` | 2025-02-15 | ✗ | ✗ | done |
| `tri-ton-marathon-2025` | 2025-01-04 | ✗ | ✗ | done |
| `tuong-ky-mountain-run-challenge` | 2024-12-29 | ✗ | ✗ | done |
| `my-tho-sunset-run-2024` | 2024-12-27 | ✗ | ✗ | done |
| `vung-tau-discovery-night-run-2024` | 2024-12-15 | ✗ | ✗ | done |
| `cathay-run-2024` | 2024-12-07 | ✗ | ✗ | done |
| `ultra-walk-ta-pao-da-mi-2024` | 2024-11-30 | ✗ | ✗ | done |
| `buoc-chan-hoa-nhap-2024` | 2024-11-24 | ✗ | ✗ | done |

### Batch 14 review (2026-12-25)

Data commit `8119e28`. 20 single races, before and after:

| | Before | After |
| --- | --- | --- |
| Courses | 0 | 20 |
| Edition number | 0 | 8 |
| Participants | 0 | 12 |
| Winners | 0 | 6 |
| Cut-offs | 0 | 7 |
| Prizes | 0 | 8 |
| Weather | 0 | 19 |

Still open:
- No page confirms these were held: Mẫu Sơn, Dogathon, VRUN 2024.
- Tam Đảo participants: 1,400 against 2,500 (flagged).
- Tương Kỳ prizes are the cash part only. VLU: the 5km man is left out.

## Batch 15

| Race | Date | No participants | No courses | Status |
| --- | --- | --- | --- | --- |
| `laan-ultra-trail-2024` | 2024-11-20 | ✗ | ✗ | done |
| `color-run-for-smiles-2024` | 2024-11-17 | ✗ | ✗ | done |
| `giai-chay-marathon-quoc-te-strong-viet-nam-vung-tau-2024` | 2024-11-17 | ✗ | ✗ | done |
| `run-to-a-land-2024-marathon` | 2024-11-17 | ✗ | ✗ | done |
| `vietnam-morse-run-2024` | 2024-11-17 | ✗ | ✗ | done |
| `phan-thiet-marathon-2024` | 2024-11-16 | ✗ | ✗ | done |
| `danh-thuc-vung-que-chu-pah` | 2024-11-09 | ✗ | ✗ | done |
| `giai-standard-chartered-marathon-di-san-ha-noi` | 2024-11-03 | ✗ | ✗ | done |
| `bidv-run-2025` | 2024-11-02 | ✗ | ✗ | done |
| `together-we-step-step-for-kindness` | 2024-10-20 | ✗ | ✗ | done |
| `viet-nam-tri-factor-kids-2024-vo-dich-tphcm` | 2024-10-19 | ✗ | ✗ | done |
| `viet-nam-women-run-2024` | 2024-10-19 | ✗ | ✗ | done |
| `vtv-lpbank-international-marathon-cat-ba-sunset-2024` | 2024-10-19 | ✗ | ✗ | done |
| `district1-midnight-run-2024` | 2024-10-11 | ✗ | ✗ | done |
| `kien-giang-wanderlust-marathon-2024` | 2024-09-22 | ✗ | ✗ | done |
| `tmg-hoi-an-heritage-marathon` | 2024-09-15 | ✗ | ✗ | done |
| `giai-ha-noi-marathon-techcombank-mua-thu-3` | 2024-09-14 | ✗ | ✗ | done |
| `green-can-gio-marathon-2024` | 2024-09-07 | ✗ | ✗ | done |
| `plaskidz-2024` | 2024-09-07 | ✗ | ✗ | done |
| `la-vuong-ultra-trail-2024` | 2024-09-01 | ✗ | ✗ | done |

### Batch 15 review (2026-12-25)

Data commit `aaf347a`. 20 single races, before and after:

| | Before | After |
| --- | --- | --- |
| Courses | 2 | 20 |
| Edition number | 2 | 10 |
| Participants | 2 | 11 |
| Winners | 2 | 5 |
| Cut-offs | 0 | 4 |
| Prizes | 0 | 2 |
| Weather | 1 | 17 |

10 values checked against their pages: 10 right. Dates corrected: Techcombank Hà Nội 2024 ran on 22/9/2024 (moved after Typhoon Yagi); `bidv-run-2025` ran on 2/11/2024, with an online run to 24/11 (flagged span).

Still open:
- No page confirms these were held: Women Run, Kiên Giang, La Vuông, and Plaskidz (8/9/2024, right after Yagi; no weather stored).
- LAAN 160km cut-off: 44h stored, another page says 45h. Its 2,600 may be registrations.
- Chư Păh: the 21km man is left out (young, age not stated). Green Cần Giờ: only the women's 42km winner is known.
- La Vuông's point is ward level at the coast, so its weather may be a few degrees warm.

## Batch 16

| Race | Date | No participants | No courses | Status |
| --- | --- | --- | --- | --- |
| `yok-don-national-park-trail` | 2024-09-01 | ✗ | ✗ | done |
| `giai-chay-quoc-te-komono-than-uyen-2024` | 2024-08-31 | ✗ | ✗ | done |
| `hai-duong-half-marathon-2024` | 2024-08-25 | ✗ | ✗ | done |
| `coteccons-greenup-long-an-half-marathon-2024` | 2024-08-24 | ✗ | ✗ | done |
| `giai-boi-seastar-nha-trang-bay-lan-i-2024` | 2024-08-24 | ✗ | ✗ | done |
| `me-and-pet-run-2024` | 2024-08-24 | ✗ | ✗ | done |
| `kiddie-race-2024` | 2024-08-11 | ✗ | ✗ | done |
| `run-for-em-2024-season-2-charity-marathon` | 2024-08-11 | ✗ | ✗ | done |
| `bikini-run-phan-thiet-2024` | 2024-08-03 | ✗ | ✗ | done |
| `run-to-heart-2024` | 2024-07-28 | ✗ | ✗ | done |
| `ta-nang-mini-trail` | 2024-07-27 | ✗ | ✗ | done |
| `ttc-agris-power-racing-2024` | 2024-07-20 | ✗ | ✗ | done |
| `mekong-delta-marathon-2024` | 2024-07-06 | ✗ | ✗ | done |
| `quang-tri-marathon-2024` | 2024-06-16 | ✗ | ✗ | done |
| `unique-nha-trang-h-marathon-2024` | 2024-06-16 | ✗ | ✗ | done |
| `hanh-trinh-ve-lang-sen-marathon-2024` | 2024-06-09 | ✗ | ✗ | done |
| `quang-nam-marathon-2024` | 2024-06-02 | ✗ | ✗ | done |
| `backyard-ultra-vietnam` | 2024-06-01 | ✗ | ✗ | done |
| `ho-chi-minh-city-night-run-exim-bank-2024` | 2024-05-18 | ✗ | ✗ | done |
| `stop-and-run-marathon-binh-thuan-2024` | 2024-05-18 | ✗ | ✗ | done |

### Batch 16 review (2026-12-25)

Data commit `f89bcc3`. 20 single races, before and after:

| | Before | After |
| --- | --- | --- |
| Courses | 0 | 18 |
| Edition number | 0 | 8 |
| Participants | 0 | 11 |
| Winners | 0 | 8 |
| Cut-offs | 0 | 9 |
| Prizes | 0 | 4 |
| Weather | 0 | 18 |

10 values checked against their pages: 10 right. Dates corrected: TTC AgriS Power Racing 2024 ran on 3-4/8/2024, Tà Năng Mini Trail on 28/7/2024.

Still open:
- `run-for-em-2024-season-2-charity-marathon`: stored on 11/8/2024, but the seller's page also says 6/10/2024. Left as is, no weather.
- Quảng Trị 5km women: two winners named (flagged). Long An: 3,650 against "nearly 4,000".
- Bikini Run's 2,300 includes tourists. Me & Pet's count mixes pets with people (left out).
- Kiddie Race 2024: its rules file gives no distances.
- The web search limit ran out, so winners and counts for Unique Nha Trang, Quảng Nam, Backyard Ultra and Run To Heart were not fully searched.

## Batch 17

| Race | Date | No participants | No courses | Status |
| --- | --- | --- | --- | --- |
| `sunrise-walk-in-tram-chim` | 2024-05-18 | ✗ | ✗ | done |
| `sunrise-sprint-da-nang-viet-nam-2024` | 2024-05-11 | ✗ | ✗ | done |
| `umc-run-vuon-tam-khat-vong` | 2024-04-21 | ✗ | ✗ | done |
| `giai-half-marathon-tu-hao-to-quoc-toi-2024` | 2024-04-20 | ✗ | ✗ | done |
| `da-lat-fresh-night` | 2024-04-19 | ✗ | ✗ | done |
| `giai-chay-ban-marathon-thanh-pho-moi-binh-duong-2024` | 2024-04-14 | ✗ | ✗ | done |
| `kids-run-the-earth-2024` | 2024-04-13 | ✗ | ✗ | done |
| `vpbank-can-tho-music-night-run` | 2024-04-12 | ✗ | ✗ | done |
| `den-hung-spirituality-marathon-2024-ve-nguon` | 2024-04-07 | ✗ | ✗ | done |
| `ultra-walk-nha-trang-da-lat-2024-vuot-deo-khanh-le` | 2024-03-30 | ✗ | ✗ | done |
| `spring-fun-run-2024` | 2024-03-24 | ✗ | ✗ | done |
| `brah-yang-trail-2024` | 2024-03-23 | ✗ | ✗ | done |
| `chay-vi-trai-tim-2024` | 2024-03-23 | ✗ | ✗ | done |
| `hoa-binh-marathon-2024` | 2024-03-03 | ✗ | ✗ | done |
| `ta-nang-trail-challenge-2024` | 2024-03-01 | ✗ | ✗ | done |
| `ky-son-win-vietnam-mountain` | 2024-02-17 | ✗ | ✗ | done |
| `tay-loc-discovery-run` | 2024-01-21 | ✗ | ✗ | done |
| `chay-vi-giao-duc` | 2024-01-06 | ✗ | ✗ | done |

### Batch 17 review (2026-12-25)

Data commit `5a778c6`. 18 single races, before and after:

| | Before | After |
| --- | --- | --- |
| Courses | 1 | 18 |
| Edition number | 0 | 6 |
| Participants | 0 | 4 |
| Winners | 1 | 2 |
| Cut-offs | 0 | 10 |
| Prizes | 0 | 3 |
| Weather | 1 | 17 |

10 values checked against their pages: 10 right.

Still open:
- The web search limit ran out: post-race reports were not fully searched for Bình Dương 2024, Tự Hào Tổ Quốc Tôi 2024 and the eight races of the second half.
- Kỳ Sơn 2024: Báo Nghệ An's two reports answered 502 twice (start report: over 800 runners in its title). Nothing stored.
- No page confirms these were held: Đà Lạt Fresh Night, Brăh Yàng Trail.
- VPBank Cần Thơ: 5,000 against 7,000 (flagged). UMC: count left out ("over" and "nearly" 5,000).
- Ultra Walk Nha Trang - Đà Lạt: exact start not stated, so its point is the city and it has no weather.

## Pages read in Chrome (2026-12-25)

Data commit `0f158f7`. Cut-offs from the organizers' rules files: Hải Phòng Legacy 2026, Phú Thuận 2026, Save Turtles 2025, Standard Chartered Hà Nội 2024 and 2025. Winners from the timing site: Ultra Trail Cao Bằng 2022, 12 winners on six distances (110km shows no total time).

- Nothing there: tikpik.vn has not published Cần Thơ 2026; Tiền Phong 2026 and Kiddie Race 2024 rules give no cut-offs; Phong Nha 2026 and Hà Giang 2026 are not on truerace.org.
- Not opened: news.laodong.vn, baoninhbinh.org.vn and nbtv.vn put a script check in front of every page, robots.txt included. Treated as a site that refuses automated reading.
- Not read: the Sedona Skyrun rules files, tienphongmarathon.vn's result lists (winners already stored from articles).

## Totals for the plan (2026-12-25)

Races dated before 2026-12-25, before the plan and after it:

| | Before | After |
| --- | --- | --- |
| Past races | 400 | 496 |
| Courses | 152 | 469 |
| Edition number | 116 | 313 |
| Participants | 88 | 343 |
| Winners | 0 | 273 |
| Finishers per distance | 0 | 39 |
| Course records | 0 | 15 |
| Cut-offs | 0 | 134 |
| Prizes | 0 | 69 |
| Weather | 0 | 438 |

## Left for the owner (2026-12-25)

Decided by the owner (2026-12-25):
- **Stair races** (Sedona Skyrun, HCMC Skyrun 2025): stair type added and Sedona's results stored, see [plan 035](035-2026-12-25-stair-run-type.md).
- **Global Gate Hạ Long 2026:** the 42km stays on record.
- **Galaxy Run and Galaxy Run 2** are one series now, `vnexpress-marathon-galaxy-run` (commit `5e07cb8`).
- **Cited sites that refuse automated reading:** the owner asked for these 12 pages to be read in Chrome, each opened once. This covers those pages only; the rule for new sites is unchanged. All 12 support what is stored:
  - webthethao.vn: Minh Đạm 2021 (3 pages) and Pocari Sweat Run 2019 and 2020. The two Pocari pages are 404 on the live site, so the archived copies stay as the link.
  - plo.vn: Techcombank HCMC 2022, HCMC Marathon 2020, VnExpress Quy Nhơn 2025. The links now lead to tuoitre.vn/plo. The 2022 count is from the opening day, two days before the race.
  - marathonhcmc.com: 2026 fees, and the 8th edition's date. That page expected 18,000 runners; the stored 23,000 comes from a report after the race.
  - thuonghieucongluan.com.vn: Techcombank HCMC 2021. The 13,117 are registrations. Added from it: the women's 42km winner and the 04:00 start.
  - vtcnews.vn: VTV LPBank 2026 is the third edition.

Needs a decision:
- **Series file:** `data/series.json` has no edit command. Stated edition counts found: Cần Thơ 6, Vietnam International Half 4, Tây Hồ 6, Gemadept 5, Prenn 4, VnExpress Nha Trang 5, VTV LPBank 3, Sedona 3, Save Turtles 5, Mù Cang Chải 5, VnExpress Quy Nhơn 7, Yên Tử Heritage 3, Hanoi Heritage 3, VnExpress Đà Nẵng 3, VnExpress Hải Phòng 4, VnExpress Huế 6. Two descriptions are outdated: Andros (cites a page closed by robots.txt) and Tiền Phong (says editions 55-59 are not tracked).
- **Duplicate organizers:** `skechers-vietnam` and `skechers-viet-nam`.

Could be added later:
- Hà Giang Discovery Marathon 9/10/2022 (42, 21, 12, 6km; results on truerace.org), Tây Hồ 11/4/2027, Gemadept Hải Phòng 19/10/2025, Minh Đạm 2022, Sunrise Sprint Phú Quốc 2022, Sông Hồng 2007-2012, Yên Tử Mountain Hiking 2012, Long Châu Đà Nẵng walk 8/2025.
- Single races that may belong in a series: Techcombank Hà Nội and HCMC, HDBank Green, AEON Ekiden, SeaStar, Aqua Warriors, HCMC Night Run Eximbank, Mekong Delta, Tự Hào Tổ Quốc Tôi, Bình Dương New City, Đồng Nai/Bình Phước Marathon, My Vietnam, KUN Fun Run, Run For The Heart, Women Run, TMG Hội An, Ninh Bình Heritage.

To check:
- Organizers of `bac-ninh-legacy-marathon-2027` and Minh Đạm 2024; series links of Mù Cang Chải 2020, Quảng Trị 2026 and the seriesless Gemadept Hải Phòng 2026; VnExpress Nghệ An's venue; the Hội An leg of Viettel 2025; three unexplained winner flags from batch 1.
- Cát Bà island is missing from the ward boundaries, so races there get no ward.
