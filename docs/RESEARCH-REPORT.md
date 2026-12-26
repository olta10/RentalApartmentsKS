# Real-property research report (checked 2026-12-24 and 2026-12-25)

Only information printed on each listing page was recorded. Nothing was invented, no photograph was copied, and nothing is published.

## Totals

| Item | Count |
|---|---|
| Agency sites researched and read | 8 |
| Individual listing pages opened and read | 75 |
| Unique properties (one pair merged as a probable duplicate) | 74 |
| Complete on the source (price, city, neighbourhood, area, bedrooms, bathrooms all printed) | 32 |
| Details verified by a human (`details_verified`) | 0 |
| Availability confirmed with agency or owner | 0 |
| Photographs with written permission | 0 |
| Ready for import | 32 |
| Imported (pending, unavailable, no photos) | 33 (11 from Domino, 21 from the first round, 1 from the cities round) |
| Approved for publication | 0 |

## Per source

| Source | Opened | Imported | Held or excluded |
|---|---|---|---|
| Domino Real Estate | 13 | 11 | 2 without area |
| Topia Real Estate | 12 | 9 | 3 |
| DIRA Real Estate | 12 | 9 | 3 |
| EA Real Estate | 12 | 1 | 11 |
| ASR Real Estate | 12 | 2 | 10 |
| Prishtina Estate | 8 | 0 | 8 |
| 038 Real Estate | 3 | 0 | 3 |
| B-LUX Real Estate | 3 | 0 | 3 |

## Sources not used

- MerrJep: its robots.txt and terms forbid listing aggregation and photo taking.
- Dodona: prices are negotiable only.
- Airbnb, Booking, Flatio: short-term stays.
- Morina Real Estate (morinarealestate.al): Albania, not Kosovo.
- General Real Estate: no own website; its listings exist only on MerrJep.
- Etta Real Estate: not found; EA Real Estate is a different agency and is recorded under its own name.
- asrealestate-rks.com: returned HTTP 503.
- Estato24, Merrmeqira, Shpizo: aggregators that republish agency listings, so they were not researched separately.

## Why properties were held or excluded

- Price not printed or only "upon request" or "negotiable": 038 (3), B-LUX (3), ASR-429, ASR-4534.
- City not printed on the page: Topia 80766, DIRA 00169 and 78995, and the Prishtina Estate Prishtina listings (6).
- Rental page not updated for more than 12 months, so availability is doubtful: EA-9029, 22052, E013, 22044, 2034, 9015, D008, 9003, 5028, and ASR-3567.
- Marked already let: EA-22039. Prishtina Estate PE-380, 379 and 378 are filed under "E dhënë me qera" while their status field says "Me Qira"; the conflict must be resolved with the agency.
- Internal conflicts in the page: area (Topia 81060, ASR-3701, Prishtina Estate PE-376), furnishing (ASR-3701), bedrooms (ASR-429), bathrooms (Prishtina Estate PE-375), city or neighbourhood (EA-9003, EA-5028).
- Not a monthly rental: Topia 81151 (for sale), EA-9008 (per night), DIRA 01085 (office), DOM-639 and DOM-497 (no area).
- Required field missing: bathrooms (ASR-4599, ASR-4653, ASR-4635, ASR-4652), area (ASR-4635, ASR-4652), neighbourhood (ASR-4622, ASR-4652, ASR-1201).

## Duplicates

- ASR-3567 and ASR-4653: same neighbourhood, size and street reference, different price. Counted once; both are held.
- DOM-955 (imported) and ASR-4534 (held): both Prime Residence 3, Lakrishtë, 119 m² and 121 m². Not merged, because the sources do not prove they are the same flat.
- Several flats on Rruga C and Muharrem Fejza appear at more than one agency with different sizes or prices; they were not merged.

## Missing information on the imported properties

Every imported record lacks: street address (kept in the dataset, not shown), availability date, photo permission, and human verification. Fields unknown on the source stay unknown in the database: furnishing is NULL for 11 records (DOM-955, DOM-320, TOP-80937, TOP-80834, TOP-78494, TOP-69595, DIRA-18593, DIRA-00259, DIRA-41258, DIRA-64461, EA-18452). Price period is not printed for ASR-3528. See `unverifiedFields` in each file under `database/research/`.

## Status model

Each entry in `database/research/*.json` carries `researchCompleted`, `detailsVerified`, `availabilityConfirmed`, `imagePermissionConfirmed`, `readyForImport`, `imported` and `approvedForPublication`. The first and `readyForImport` are the only ones set by research; the rest stay false until an administrator records them (Admin → Njoftimet). An imported listing cannot be approved until permission is granted, details are verified and availability is confirmed.

## Coverage outside Prishtina (2026-12-26)

Every Kosovo city in the platform was checked. Prishtina (7) and Fushë Kosovë (3) are the only cities with public real listings; the other 14 cities have none.

| Source | Pages read | Rentals found in the 14 other cities |
|---|---|---|
| Topia Real Estate | all 35 rent pages | none (only Prishtina, Obiliq, commercial units) |
| DIRA Real Estate | all 38 pages | none (sales only in Prizren, Gjilan, Ferizaj, Pejë, Vushtrri) |
| EA Real Estate | rent archive pages 1-25 of 55, city pages for Prizren, Pejë, Gjakovë, Ferizaj, Gjilan, Mitrovicë | 1 usable (EA-9058, Prizren); the others are mis-filed Prishtina properties |
| ASR Real Estate | city pages for Prizren, Gjakovë, Ferizaj, Gjilan, Mitrovicë, Vushtrri, Suharekë, Rahovec; rent page 1 | none usable |
| Domino Real Estate | home page only (pagination not reachable) | not checked |

Imported: EA-9058 (Prizren, Zanat), pending and unavailable. The source page carries both "Me Qira" and "E Lëshuar Me Qira" (already let), so it stays hidden until an agency confirms it.

Not imported because the city cannot be verified (the page city field and the address or text disagree): ASR-4038 (Prizren vs Emshir, Prishtina), EA-3233 (filed under Gjilan, actually Mati 1, Prishtina), EA-18656 (Prishtina vs Podujevë, and conflicting bedroom counts). EA-9003 was already recorded earlier for the same reason. Their data is kept in `database/research/ea-other-cities-2026-12-26.json` with the reason.

No photographs were downloaded in this round. No agency has given written permission to copy photographs, so the platform never copies photos from agency sites; only the number of photos on the source page is recorded.

## Launch readiness

The platform is not ready for launch. There is no confirmed availability, no photo permission and no written permission from any agency. Set `SHOW_DEMO_LISTINGS=false` before a real launch so the 52 demo listings are not shown as real offers.
