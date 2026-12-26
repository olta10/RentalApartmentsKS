# Testing

Results below were produced on the development machine (Windows 11, Node 22, MariaDB 10.4, Kafka 3.9 KRaft, JDK 21, PySpark 4.0.1) on 2026-12-06.

| Suite | Command | Result |
|---|---|---|
| Backend API (real MariaDB test DB `rental_ks_test`, re-seeded every run) | `cd backend && npm test` | **104 tests**: 103 pass + 1 Kafka-integration test skipped (needs a live broker; run with `KAFKA_INTEGRATION=true`). Includes exact-bedroom filtering, coordinate validation, per-account favourites, demo-listing visibility, the external-source approval guard, the research import and photo isolation between apartments |
| Spark transformations (local SparkSession) | `cd spark && python -m pytest tests` | **12 / 12 passed** (8 pipeline + 4 ML) |
| Frontend unit tests (vitest) + production build: formatting per locale, language detection and persistence, key parity of all six translation files, API error translation | `cd frontend && npm test && npm run build` | **23 / 23 passed**, build OK |
| Browser E2E suite 5 – multilingual: detection, persistence, live switching without reload, keyboard use, untranslated-text scan of every public page and all three dashboards in six languages, long-language layout at four widths | `cd frontend && node e2e/i18n.mjs` | **104 / 104 passed** (run against a local API with a raised auth rate limit, because every authenticated page load counts against the 50 requests / 15 min limit) |
| Browser E2E suite 1 – main journeys across all roles | `cd frontend && node e2e/smoke.mjs` | **14 / 14 passed** |
| Browser E2E suite 2 – registration, guards, CRUD, messages, 404, responsive sweep (5 public routes × 3 viewports + 4 dashboards on mobile) | `cd frontend && node e2e/pages.mjs` | **21 / 21 passed** |
| Browser E2E suite 3 – homepage sections and their order, hero text and minimal footer, admin source controls, room / city / type filters (tile counts cross-checked with results), branding, photo integrity (no stock or shared photos), favourites (heart, navbar count, persistence, privacy, empty state), maps (exact pin, popup, approximate city view, owner location picker) | `cd frontend && node e2e/features.mjs` | **48 / 48 passed** (creates one temporary listing with coordinates and deletes it) |
| Browser E2E suite 4 – real listings with demo hidden: public API and statistics, photo integrity (103 photos, all HTTP 200 as images, one primary each, none shared), cards, featured section, pagination, filters, map, every detail page and gallery (next/previous, wrap-around, lightbox keyboard), hidden researched listings, no demo wording, phone layout, zero console or network errors | `cd frontend && node e2e/real-listings.mjs` | **82 / 82 passed** |
| Direct SQL constraint checks (10 invalid inserts must fail; CRUD + cascade in a rolled-back transaction) | manual, see below | **10 / 10 rejected, CRUD OK** |
| Rate limiter (55 login attempts) | manual | 50 × 401 then 5 × 429 |
| Pipeline end-to-end (real Kafka → Spark → MySQL) | see below | **passed**, Spark = SQL for all 14 cities on clean data |
| `npm audit` (backend prod deps, frontend) | | 0 vulnerabilities |
| Docker Compose full stack (mysql, kafka, backend, frontend, backfill, spark) | `docker compose up --build` | **all services up**; via nginx :8080 login 200, Spark processed 96/96 valid events, 14 cities in `analytics_city_stats` |

Browser suites need the stack running (API with `AUTH_RATE_LIMIT=5000`, otherwise the auth rate limiter will — correctly — return 429 after ~50 logins) and a local Edge/Chrome. No linter is configured in the repo; all JS was syntax-checked (`node --check`, Vite build) and Python byte-compiled.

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
| Performance | `npm run perf` | indexed 0.38 ms vs 17.98 ms full scan (100k rows) ✔ |

## Pipeline end-to-end run (real services)
1. `npm run kafka:backfill` → `{apartments: 52, reservations: 44, published: 96}`
2. `npm run kafka:test-events 20 5 5` → 35 events (25 valid-type, 5 duplicates, 5 invalid)
3. `python process_events.py` → `events_read: 131, events_valid: 121, events_duplicate: 5, events_invalid: 5` (reasons: 3 bad apartment payload, 1 unknown type, 1 malformed JSON) — exactly the injected counts.
4. Cross-check: Spark `Gjilan` = 5 apartments / €352.00 average, identical to the SQL result (Prishtina differs only because test events add Prishtina apartments).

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
- Several test-suite mistakes (assumptions about seed data / overlapping dates) were corrected; none were application bugs.

## Not tested
Compose, Kubernetes and the GitHub Actions workflow were run for real (CI green on 2026-12-12). Automated accessibility audits and long-duration / multi-endpoint load tests were not performed (see the load test below for what was measured).

## ML price model (Spark MLlib), measured 2026-12-12
Trained by the Spark job on the 45 approved apartments of the seed data (80/20 split, seed 42): 35 train / 10 test.

| Metric (on the 10 unseen test listings) | Model | Baseline (always predict the average price) |
|---|---|---|
| RMSE | **68.45 EUR** | 138.18 EUR |
| MAE | 59.95 EUR | - |
| R2 | **0.69** | 0 |

Checked through the Docker Compose stack: `/api/analytics/price-estimate` returns an estimate for an owner (2-bedroom, 80 m2, Prishtina -> 573 EUR, range 505-641), 403 for a renter, 401 without a token, 400 for an invalid type. Unit tests (`spark/tests/test_ml.py`) train on synthetic data with a known rule (price = 50 + 5*area + 30*bedrooms + 100 for Prishtina) and verify that R2 > 0.99 and the area coefficient is about 5.

**Limitations (be ready to explain):** the seed data is synthetic and small, so the model is only moderately accurate and the test score is noisy; the `bedrooms` coefficient comes out negative because it is strongly correlated with area (multicollinearity); the model ignores floor, view and condition. It is a price *suggestion*, not a valuation.

## Browser E2E re-run on Kubernetes (2026-12-12)
After the ML changes both browser suites were re-run against the Kubernetes deployment (`E2E_URL=http://localhost:8081`, 2 backend + 2 frontend replicas, Spark + Kafka + MySQL in the cluster): `smoke.mjs` **14 / 14 passed**, `pages.mjs` **21 / 21 passed** (including the admin buttons that publish to Kafka and the responsive sweep).

## Load test inside Kubernetes (2026-12-12)
Tool: `autocannon` run from a temporary pod in the cluster (so traffic goes through the `backend` Service, not through `kubectl port-forward`). Endpoint `GET /api/apartments?city=Prishtina` (database query with the `idx_apt_city_price` index), 20 concurrent connections, 20 seconds, one run per configuration, on the development laptop (Docker Desktop). Screenshots: `docs/screenshots/stres-1-replike.png`, `stres-2-replika.png`.

| Backend replicas | Requests / sec (avg) | Latency 50% | 97.5% | 99% | Max | Total requests |
|---|---|---|---|---|---|---|
| 1 | 1 655 | 10 ms | 20 ms | 25 ms | 64 ms | about 33 000 |
| 2 | 2 353 | 8 ms | 18 ms | 21 ms | 80 ms | about 47 000 |

Reading: a second replica raised throughput by about 42 % (not 100 %) and lowered the typical latency; no errors were reported by the tool. **Why not 2x:** both replicas share one MySQL instance and the same machine (the load generator, MySQL, Kafka and Spark also run on it), so the database and the laptop's CPU become the limit.

**Limits of this measurement:** a single run per configuration (no repeats, so the +42 % is indicative, not a precise figure); one read-only endpoint (writes, login with bcrypt and image upload were not load-tested); everything on one machine; the test data set is small (about 50 listings), so the 100 000-row index measurement above remains the evidence for query scaling.
