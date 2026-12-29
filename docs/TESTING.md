# Testing

Results below were produced on the development machine (Windows 11, Docker Desktop, Node 22, MySQL 8.0, Kafka 3.9 KRaft, PySpark 4.0.1) on 2026-12-26. Sections that describe older measurements carry their own date.

| Suite | Command | Result |
|---|---|---|
| Backend API (real MySQL test DB `rental_ks_test`, re-seeded every run) | `cd backend && npm test` | **115 tests**: 114 pass + 1 skipped (the Kafka integration test needs `KAFKA_INTEGRATION=true` and a broker; run that way against the live broker it passed 4 / 4). Includes the demo/real separation of the admin statistics, the password script, the photo sync (also two replicas syncing at once), translated descriptions, exact-bedroom filtering, coordinate validation and per-account favourites |
| Spark pipeline and ML (local SparkSession; run in the Spark image) | `cd spark && python -m pytest tests` | **18 / 18 passed**: validation reasons, de-duplication, ordering, statistics, synthetic test events and demo apartments left out of the statistics, ML on a known price rule |
| Frontend unit tests (vitest) + production build: formatting per locale, language detection and persistence, key parity of the three translation files (sq, en, de), API error translation | `cd frontend && npm test && npm run build` | **17 / 17 passed**, build OK (i18next 26.7.2) |
| Browser E2E 1 – main journeys across all roles | `node e2e/smoke.mjs` | **14 / 14 passed** |
| Browser E2E 2 – registration, guards, CRUD, messages, 404, responsive sweep | `node e2e/pages.mjs` | **21 / 21 passed** |
| Browser E2E 3 – homepage sections, branding, footer, admin source controls, room / city / type filters, map, favourites | `node e2e/features.mjs` | **48 / 48 passed** |
| Browser E2E 4 – real listings with demo hidden: public API and statistics, all 103 photos (HTTP 200, one primary each, none shared), cards, pagination, filters, map, every detail page and gallery, hidden researched listings, phone layout, zero console or network errors | `node e2e/real-listings.mjs` | **102 / 102 passed**, including every city through the API and the search page |
| Browser E2E 5 – multilingual: detection, persistence, live switching, keyboard use, untranslated-text scan of every page and all three dashboards in the three languages, removed languages ignored, long-language layouts | `node e2e/i18n.mjs` | **66 / 66 passed**, 0 browser problems |
| Kubernetes manifests, schema validation (Kubernetes 1.30) | `docker run --rm -v "$PWD/k8s:/k:ro" ghcr.io/yannh/kubeconform -strict -summary /k` | **15 resources valid, 0 invalid** |
| Dependency audit | `npm audit --omit=dev` in `backend/` and `frontend/` | **0 vulnerabilities** (the i18next advisory was fixed by upgrading to 26.7.2; the frontend CI job now runs this check) |
| Index performance (100 000 rows, MySQL 8.0) | `cd backend && npm run perf` | three runs: **3.0 – 5.0 ms with the index, 64 – 122 ms without** (about 20×) |
| Docker Compose full stack (mysql, kafka, backend, frontend, backfill, spark) | `docker compose up -d --build` | all services up; Spark and SQL agree on the public statistics (see below) |

Browser suites need the stack running (API with `AUTH_RATE_LIMIT=5000`, otherwise the auth rate limiter correctly returns 429 after about 50 logins) and a local Edge/Chrome. They read the account passwords from `E2E_ADMIN_PASSWORD` (admin) and `E2E_PASSWORD` (the other seeded accounts), falling back to the seed password `Password123!` on a fresh install. `node e2e/features.mjs`, `smoke.mjs` and `pages.mjs` create temporary records and remove them again; `real-listings.mjs` and `i18n.mjs` only read. No linter is configured in the repo; the build, the unit tests and `node --check` stand in for it.

## Coverage vs. requirements
| Requirement | Where | Expected → actual |
|---|---|---|
| Registration | `auth.test.js` | 201 + token, bcrypt hash stored, no password in response; duplicate → 409; bad email/short or digit-less password/short name/`role: admin` → 400 ✔ |
| Login | `auth.test.js` | valid → 200; wrong password and unknown user → identical 401; SQL-injection payload → 400; blocked user → 401 ✔ |
| Apartment creation | `apartments.test.js` | owner → 201 `pending`; renter 403; anonymous 401; 6 invalid payloads → 400; unknown city → 400 ✔ |
| Update / delete | `apartments.test.js` | own → 200 / 204 (images cascade); other owner → 403 and data unchanged; missing → 404 ✔ |
| Search & filtering | `apartments.test.js` | city, price range, bedrooms, type, sort, free text, pagination; invalid params → 400; SQLi strings return empty list and tables remain ✔ |
| Reservations | `reservations.test.js` | create 201 with server-side total; past / reversed / malformed dates → 400; overlap with accepted → 409; owner accept/reject; foreign owner 403; cancel; final states immutable ✔ |
| Favorites, messages, admin | `reservations.test.js` | idempotent add, list, remove; message validation; admin lists users without hashes, cannot block self, renter blocked from analytics ✔ |
| Unauthorized access | all API suites | 401 without/with bad token, 403 for wrong role ✔ |
| Kafka publishing | `kafka.test.js` | create→update→approve→reserve→accept→delete emit 6 events in order, unique ids, correct payloads; rejected requests publish nothing; broker failure does not break the API ✔ |
| Kafka consumption | `kafka.test.js` (integration) | event produced and consumed from a real topic ✔ |
| Spark processing | `test_transform.py` | validation reasons (negative price, empty city, bad enum, zero nights, unknown type, malformed JSON, missing id, bad date); de-dup; latest-state and out-of-order handling; all five statistics with hand-computed expectations; empty input ✔ |
| Performance | `npm run perf` | 3.0 – 5.0 ms with the index vs 64 – 122 ms full scan (100k rows, MySQL 8.0, three runs on 2026-12-26) ✔ |

## Pipeline end-to-end run (real services, 2026-12-26)
1. `docker compose up -d --build` starts mysql, kafka, `kafka-backfill` (publishes the existing apartments and reservations once) and `spark` (reprocesses the whole topic in a loop).
2. One Spark run read **1 084** events: **55 invalid** (33 bad apartment payload, 11 unknown event type, 11 malformed JSON), **411 duplicates** (repeated backfills and injected duplicates) and **618 valid**; **396** valid events were left out of the statistics because they belong to demo listings or are synthetic test events (ids >= 900000). The counters describe the whole input; the statistics describe real listings only.
3. Cross-check against SQL for the public listings: Spark `Prishtina` = 7 apartments / 467.14 EUR average and `Fushë Kosovë` = 3 / 253.33 EUR, identical to `SELECT ... FROM apartments WHERE status='approved' AND is_demo=0`. Before the fix Spark reported 75 apartments because it counted the demo listings and the synthetic test events.
4. `npm run kafka:test-events` still injects valid, duplicate and invalid events; the run history reports exactly the injected duplicates and invalid events, and the synthetic events do not move any statistic.

## Additional evidence collected on 2026-12-26

**Fresh installation.** A brand-new MySQL container (separate Docker network, loaded only with `schema.sql` and `seed.sql`, exactly as a new machine would be) held 52 demo listings and 0 public ones. After `import-research.js` and `link-photos.js` it held 33 real listings, 10 public, 103 photos and 23 hidden pending listings; a second run changed nothing. A throwaway backend started on that database copied all 103 photos into an empty uploads folder and its API listed 10 public listings with every cover photo returning HTTP 200. The same two scripts run against the live database were a no-op (same row counts, same `updated_at`). The automated test `backend/tests/linkPhotos.test.js` covers the same path.

**Integrity constraints, run directly in SQL** (isolated test database, inside a transaction that is rolled back): **15 / 15 invalid inserts were rejected** (negative price, zero area, 21 bedrooms, unknown type, unknown status, unknown city and owner foreign keys, reversed and equal reservation dates, negative total, message to oneself, duplicate and malformed email, unknown role, a translation in a language other than `en` or `de`), and create, read, update and delete worked, with the photo rows removed by the cascade.

**Login rate limiter** (temporary backend, default limit 50 per 15 minutes): 55 consecutive wrong logins returned **50 x 401 and then 5 x 429**; the first 429 was attempt 51.

**API reference completeness:** all 42 routes defined in `backend/src/routes` appear in `docs/API.md`. No SQL statement in the backend interpolates request data; the only interpolated parts are constants and the whitelisted sort order.

**Load measurement on Docker Compose** (`autocannon`, 20 connections, one backend container, `GET /api/apartments?city=Prishtina`, MySQL with 85 listings), measured from inside the Compose network against the backend:

| Endpoint | Requests / sec | Latency p50 | p99 |
|---|---|---|---|
| `/api/health` (database ping) | 1 118 | 14 ms | 56 ms |
| `/api/cities` | 832 | 20 ms | 62 ms |
| `/api/apartments?city=Prishtina` (search, two runs of 20 s) | 412 and 530 | 44 and 33 ms | 108 and 83 ms |

No errors and no non-2xx responses in any run. These figures are lower than the December Kubernetes measurement below (1 655 requests/s for one replica). Even the health check is far slower on this machine today than that figure, so the difference is mostly the machine and the Docker Desktop networking, not a measured regression of the search query; the cause was not isolated further, and the December numbers could not be reproduced. Through the Windows port forwarding (host to `localhost:8080`) the same search gave 212 requests/s, which is why the load generator must run inside the network.

## Defects found by testing (and fixed)
- Docker: Node `mysql2` cannot authenticate to MySQL 8 (`caching_sha2_password`) over plain TCP → backfill failed, and the backend would have too while its health check still said "healthy". Fixed with `--default-authentication-plugin=mysql_native_password` (compose + k8s) and a health endpoint that really pings the DB (503 if down).
- Admin dashboard overflowed the page by 170 px on a 375 px phone (grid children could not shrink; one long nowrap button) → `minmax(0,1fr)` grids, wrapping buttons (found by the responsive sweep).
- Expected 503 responses (Kafka disabled/unreachable) were logged as full error stack traces → only unexpected errors are logged now.
- Auth rate limit was hard-coded → configurable via `AUTH_RATE_LIMIT`.
- `npm test` in the frontend had no tests (would exit with an error) → added unit tests for the formatting helpers.
- Spark 4 ANSI mode made one malformed `occurred_at` crash the whole job → replaced `to_timestamp` with `try_to_timestamp` (found by `test_invalid_events_are_flagged_with_reason`).
- Owner phone number was returned to anonymous visitors → now only for signed-in users (regression test added).
- React effect returned a non-function value and broke the first render in the browser → fixed (found by the E2E test).
- Price input had `step=5`, so valid prices like €333 were rejected by the browser → `step=1` (found via E2E screenshot).
- Spark statistics counted demo listings and synthetic test events (75 apartments instead of the 10 public ones) → both are left out now; the admin overview and statistics endpoints respect `SHOW_DEMO_LISTINGS` as well (found by comparing Spark with SQL).
- The map components could raise `Cannot read properties of undefined (reading '_leaflet_pos')` when a map was removed while a Leaflet animation was still running (seen once by `smoke.mjs` under load) → animations are stopped before a map is removed and programmatic moves no longer animate; `smoke.mjs` then passed twice in a row (14 / 14).
- The interface language list was reduced to Albanian, English and German; a stored or `?lang=` value for a removed language is ignored and detection falls back to the browser language and then Albanian (tested), and the database only accepts `en` and `de` translations (migration `008`, tested).
- Two backend replicas starting together on the shared uploads volume could fail the photo copy on a file the other replica had just created → the sync tolerates existing files (regression test with three concurrent syncs).
- The seeded accounts all used the published password `Password123!` → the live passwords were changed and `npm run user:password` was added.
- i18next < 26.3.4 had a published denial-of-service advisory → upgraded to 26.7.2 and re-verified with the unit tests, the build and the language checks.
- The frontend CI job only built the application → it now also runs the unit tests and `npm audit`.
- Several test-suite mistakes (assumptions about seed data / overlapping dates) were corrected; none were application bugs.

## Not tested
- Kubernetes: the manifests are schema-validated (15 / 15), but no cluster was available on 2026-12-26, so the current code was not deployed to one. The last full deployment, browser re-run and load test were done in December 2026 (sections below).
- GitHub Actions: the workflow is defined in `.github/workflows/ci.yml` (the frontend job now runs the unit tests and the dependency audit before the build); its result on GitHub was not checked from this machine.
- Automated accessibility audits and long-duration or multi-endpoint load tests were not performed.

## ML price model (Spark MLlib), measured 2026-12-26
Trained by the Spark job on the 55 approved apartments the pipeline sees (the demo listings plus the real ones; only the synthetic test events are excluded; 80/20 split, seed 42): 42 train / 13 test.

| Metric (on the 13 unseen test listings) | Model | Baseline (always predict the average price) |
|---|---|---|
| RMSE | **145.40 EUR** | 220.39 EUR |
| MAE | 81.85 EUR | - |
| R2 | **0.53** | 0 |

Checked through the Docker Compose stack: `/api/analytics/price-estimate` returns an estimate for an owner (a 1-bedroom, 67 m2 apartment in Prishtina -> 488 EUR, range 343-633), a 300 m2 request is refused with the reason (outside the 45-98 m2 training range for apartments), 403 for a renter and 401 without a token. Unit tests (`spark/tests/test_ml.py`) train on synthetic data with a known rule (price = 50 + 5*area + 30*bedrooms + 100 in Prishtina) and expect R2 > 0.99.

**Limitations (be ready to explain):** the model learns mostly from the synthetic demo listings because only 10 real listings are public, so it is a rough suggestion and not a market valuation; with so little data the test score moves between runs (a run made while browser tests were adding temporary listings gave R2 0.71 on 44 listings); the `bedrooms` coefficient can come out negative because it is strongly correlated with area (multicollinearity); the model ignores floor, view and condition.

## Browser E2E re-run on Kubernetes (2026-12-12, before the rename to SYSTEM REAL ESTATE)
After the ML changes both browser suites were re-run against the Kubernetes deployment (`E2E_URL=http://localhost:8081`, 2 backend + 2 frontend replicas, Spark + Kafka + MySQL in the cluster): `smoke.mjs` **14 / 14 passed**, `pages.mjs` **21 / 21 passed** (including the admin buttons that publish to Kafka and the responsive sweep).

## Load test inside Kubernetes (2026-12-12, not repeated on 2026-12-26)
Tool: `autocannon` run from a temporary pod in the cluster (so traffic goes through the `backend` Service, not through `kubectl port-forward`). Endpoint `GET /api/apartments?city=Prishtina` (database query with the `idx_apt_city_price` index), 20 concurrent connections, 20 seconds, one run per configuration, on the development laptop (Docker Desktop). Screenshots: `docs/screenshots/stres-1-replike.png`, `stres-2-replika.png`.

| Backend replicas | Requests / sec (avg) | Latency 50% | 97.5% | 99% | Max | Total requests |
|---|---|---|---|---|---|---|
| 1 | 1 655 | 10 ms | 20 ms | 25 ms | 64 ms | about 33 000 |
| 2 | 2 353 | 8 ms | 18 ms | 21 ms | 80 ms | about 47 000 |

Reading: a second replica raised throughput by about 42 % (not 100 %) and lowered the typical latency; no errors were reported by the tool. **Why not 2x:** both replicas share one MySQL instance and the same machine (the load generator, MySQL, Kafka and Spark also run on it), so the database and the laptop's CPU become the limit.

**Limits of this measurement:** a single run per configuration (no repeats, so the +42 % is indicative, not a precise figure); one read-only endpoint (writes, login with bcrypt and image upload were not load-tested); everything on one machine; the test data set is small (about 50 listings), so the 100 000-row index measurement above remains the evidence for query scaling.
