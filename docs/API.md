# REST API

Base URL `/api` · JSON · `Authorization: Bearer <JWT>` where marked 🔒. Errors: `{ "error": "message", "details": [{field, message}] }` with proper status codes (400 validation, 401 unauthenticated, 403 forbidden, 404, 409 conflict, 413, 429, 5xx).

## Auth
| Method | Path | Body / notes |
|---|---|---|
| POST | `/auth/register` | `{fullName, email, password (≥8, letters+digits), role: renter\|owner, phone?}` → 201 `{token, user}` |
| POST | `/auth/login` | `{email, password}` → `{token, user}` |
| GET | `/auth/me` 🔒 | current user |
| GET/PUT | `/users/me` 🔒 | profile; PUT `{fullName?, phone?, currentPassword?, newPassword?}` |

## Cities
`GET /cities` → cities with `apartment_count`.

## Apartments
| Method | Path | Access |
|---|---|---|
| GET | `/apartments?q&city&cityId&minPrice&maxPrice&bedrooms&bedroomsMax&type&furnished&sort=newest\|price_asc\|price_desc\|popular&page&limit(≤48)` | public — approved & available only. `bedrooms` = minimum; add `bedroomsMax` for a range (`bedrooms=2&bedroomsMax=2` = exactly 2, `0/0` = studios). Items include `address`, `latitude`, `longitude` (null when not provided) |
| GET | `/apartments/mine` 🔒 owner/admin | own listings, any status |
| GET | `/apartments/:id?lang=en\|de\|tr\|fr\|it` | public if approved; owner/admin see any. Owner phone only when signed in. With `lang`, `description` is the stored translation from `apartment_translations` when one exists; otherwise the original Albanian text is returned. The response always carries `description_lang` (`sq` for the original, or the translation language). Titles, addresses and prices are never translated |
| POST | `/apartments` 🔒 owner/admin | `{title, description, cityId, neighborhood, address?, latitude?, longitude?, priceMonthly, bedrooms, bathrooms, areaM2, type, furnished, imageUrls?[]}`; owner → `pending`, admin → `approved`. `latitude`/`longitude`: both or neither, inside Kosovo |
| PUT | `/apartments/:id` 🔒 | own listing (or admin); same body (+`isAvailable`); omitted coordinates are kept, `null` clears them |
| DELETE | `/apartments/:id` 🔒 | own listing (or admin) → 204 |
| POST | `/apartments/:id/images` 🔒 | multipart field `images` (≤8 files, JPG/PNG/WEBP, ≤5 MB) |
| DELETE | `/apartments/:id/images/:imageId` 🔒 | |

## Favorites 🔒
`GET /favorites` · `POST /favorites/:apartmentId` (idempotent, 201) · `DELETE /favorites/:apartmentId` (204)

## Reservations 🔒
| Method | Path | Notes |
|---|---|---|
| POST | `/reservations` | renter only. `{apartmentId, startDate, endDate (YYYY-MM-DD), note?}`; no past start, end > start, 409 if overlapping an accepted reservation; `total_price = monthly × nights / 30` |
| GET | `/reservations/mine` | renter history |
| GET | `/reservations/owner` | requests for the owner's apartments |
| PATCH | `/reservations/:id/status` | `{status}`: owner/admin → `accepted\|rejected` (only from `pending`); renter/admin → `cancelled` |

## Messages 🔒
`POST /messages {recipientId, apartmentId?, body}` · `GET /messages/conversations` · `GET /messages/thread/:userId?apartmentId=` (marks read) · `GET /messages/unread-count`

## Admin 🔒 (role admin)
`GET /admin/stats` (counts exclude demo listings while they are hidden) · `GET /admin/users?q&role` · `PATCH /admin/users/:id {isActive?, role?}` · `DELETE /admin/users/:id` · `GET /admin/apartments?status` · `PATCH /admin/apartments/:id/status {status}` · `GET /admin/reservations` · `PATCH /admin/reservations/:id/status` · `DELETE /admin/reservations/:id`. Admins cannot modify or delete their own account.

## Admin: listing sources 🔒 (role admin)
`GET /admin/sources` · `PATCH /admin/sources/:apartmentId {listingPermission?, photosPermission?, availabilityConfirmed?}` where permissions are `none|requested|granted`. A listing that has a source record cannot be approved (`PATCH /admin/apartments/:id/status` → 409) until `listingPermission = granted` and `availabilityConfirmed = true`. Source data is never returned by public endpoints.

## Analytics
| Method | Path | Notes |
|---|---|---|
| GET | `/analytics/public` | homepage numbers: `apartments, cities, avg_price, owners` plus `bedrooms: [{bedrooms, count}]` and `types: [{type, count}]` (real counts of visible listings) |
| GET | `/analytics/overview` 🔒 admin | live SQL aggregates; demo listings (and their reservations) are left out while `SHOW_DEMO_LISTINGS` is not `true` |
| GET | `/analytics/price-estimate?city&type&bedrooms&areaM2` 🔒 owner/admin | suggested monthly rent from the Spark-trained linear model: `{available, reliable, estimate, low, high, rmse, r2, trainedOn}`; `reliable: false` with a `reason` when the area is outside the training range |
| GET | `/analytics/processed` 🔒 admin | tables written by Spark + run history. Spark leaves demo listings and synthetic test events (ids ≥ 900000) out of these statistics |
| POST | `/analytics/backfill` 🔒 admin | publish existing data to Kafka (503 if Kafka disabled/unreachable) |
| POST | `/analytics/test-events` 🔒 admin | `{valid?, duplicates?, invalid?}` synthetic events |

`GET /health` → `{status:"ok"}`.

## Event format (topic `rental.events`)
```json
{ "event_id": "uuid", "type": "apartment.created", "occurred_at": "2026-12-05T10:00:00.000Z", "version": 1,
  "data": { "apartment_id": 12, "owner_id": 3, "city": "Prishtina", "neighborhood": "Dardania", "price_monthly": 450,
            "bedrooms": 2, "type": "apartment", "area_m2": 70, "status": "pending" } }
```
Reservation events carry `reservation_id, apartment_id, renter_id, city, neighborhood, start_date, end_date, nights, total_price, status`.
