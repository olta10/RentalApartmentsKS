-- =====================================================================
-- SYSTEM REAL ESTATE - pyetje SQL për demonstrim (mbrojtje)
-- Baza: rental_ks. Ekzekutohet pjesë-pjesë; çdo bllok ka komentin e vet.
--
-- SI HYJ NË BAZË (PowerShell, nga folderi i projektit):
--   Docker Compose :  docker compose exec mysql sh -c 'mysql -uroot -p"$MYSQL_ROOT_PASSWORD" rental_ks --default-character-set=utf8mb4'
--   Kubernetes     :  kubectl -n rental-ks exec -it mysql-0 -- sh -c 'mysql -uroot -p"$MYSQL_ROOT_PASSWORD" rental_ks --default-character-set=utf8mb4'
--   Pastaj ngjit një pyetje të këtij skedari dhe shtyp Enter (çdo pyetje mbyllet me ;). Dalja: exit
--   Me GUI (DBeaver / MySQL Workbench): host 127.0.0.1, porti 3306 (Compose), përdoruesi root, fjalëkalimi MYSQL_ROOT_PASSWORD nga .env
--   Ekzekutim i gjithë skedarit: ... exec -i mysql-0 -- sh -c 'mysql -uroot -p"$MYSQL_ROOT_PASSWORD" rental_ks --force' < docs/SQL-DEMO.sql
--   (--force vazhdon edhe pse pyetjet e seksionit 6 DUHET të japin gabim)
-- =====================================================================

-- ---------- 1. Çfarë ka në bazë ----------
SHOW TABLES;
DESCRIBE apartments;
SHOW CREATE TABLE reservations;          -- tregon FK, CHECK dhe indekset

-- Sa rreshta ka çdo tabelë kryesore
SELECT 'users' AS tabela, COUNT(*) AS rreshta FROM users
UNION ALL SELECT 'cities', COUNT(*) FROM cities
UNION ALL SELECT 'apartments', COUNT(*) FROM apartments
UNION ALL SELECT 'reservations', COUNT(*) FROM reservations
UNION ALL SELECT 'messages', COUNT(*) FROM messages
UNION ALL SELECT 'favorites', COUNT(*) FROM favorites;

-- ---------- 2. READ: filtrim + JOIN ----------
-- Banesat e aprovuara në Prishtinë me çmim 200-500 EUR, nga më e lira
SELECT a.id, a.title, c.name AS qyteti, a.neighborhood, a.bedrooms, a.area_m2, a.price_monthly
FROM apartments a
JOIN cities c ON c.id = a.city_id
WHERE c.name = 'Prishtina' AND a.status = 'approved' AND a.price_monthly BETWEEN 200 AND 500
ORDER BY a.price_monthly ASC;

-- Banesa me emrin e pronarit (JOIN me users)
SELECT a.id, a.title, u.full_name AS pronari, a.price_monthly
FROM apartments a JOIN users u ON u.id = a.owner_id
ORDER BY a.id LIMIT 10;

-- ---------- 3. Agregime (GROUP BY) ----------
-- Çmimi mesatar, min, max dhe numri i banesave sipas qytetit
SELECT c.name AS qyteti, COUNT(*) AS banesa, ROUND(AVG(a.price_monthly), 2) AS mesatarja,
       MIN(a.price_monthly) AS min_cmimi, MAX(a.price_monthly) AS max_cmimi
FROM apartments a JOIN cities c ON c.id = a.city_id
WHERE a.status = 'approved'
GROUP BY c.name
ORDER BY banesa DESC;

-- Rezervimet sipas statusit
SELECT status, COUNT(*) AS numri, ROUND(SUM(total_price), 2) AS vlera
FROM reservations GROUP BY status;

-- Banesat me më shumë rezervime (HAVING)
SELECT a.id, a.title, COUNT(r.id) AS rezervime
FROM apartments a JOIN reservations r ON r.apartment_id = a.id
GROUP BY a.id, a.title
HAVING COUNT(r.id) >= 2
ORDER BY rezervime DESC;

-- Banesat pa asnjë rezervim (LEFT JOIN)
SELECT a.id, a.title
FROM apartments a LEFT JOIN reservations r ON r.apartment_id = a.id
WHERE r.id IS NULL
LIMIT 10;

-- ---------- 4. Indeksi: EXPLAIN ----------
-- Kolona "key" duhet të tregojë idx_apt_city_price
EXPLAIN SELECT id, price_monthly FROM apartments
WHERE city_id = 1 AND price_monthly BETWEEN 200 AND 500;

-- ---------- 5. CRUD (brenda transaksionit, pastaj ROLLBACK: nuk ndryshon asgjë) ----------
START TRANSACTION;

-- CREATE
INSERT INTO apartments (owner_id, city_id, title, description, neighborhood, price_monthly, bedrooms, bathrooms, area_m2, type, status)
VALUES (2, 1, 'Banesë demo për mbrojtje', 'Banesë e shtuar vetëm për demonstrim në mbrojtje.', 'Qendra', 300, 2, 1, 70, 'apartment', 'approved');
SET @id = LAST_INSERT_ID();

-- READ
SELECT id, title, price_monthly, status FROM apartments WHERE id = @id;

-- UPDATE
UPDATE apartments SET price_monthly = 350, bedrooms = 3 WHERE id = @id;
SELECT id, price_monthly, bedrooms FROM apartments WHERE id = @id;

-- DELETE
DELETE FROM apartments WHERE id = @id;
SELECT COUNT(*) AS ka_mbetur FROM apartments WHERE id = @id;   -- pritet 0

ROLLBACK;   -- asgjë nuk ruhet përgjithmonë

-- ---------- 6. Kufizimet e integritetit (secila duhet të DËSHTOJË) ----------
-- Çmim negativ -> shkel CHECK chk_apt_price
INSERT INTO apartments (owner_id, city_id, title, description, neighborhood, price_monthly, bedrooms, bathrooms, area_m2)
VALUES (2, 1, 'Test', 'Përshkrim i gjatë mjaftueshëm për test.', 'Qendra', -5, 1, 1, 50);

-- Qytet që nuk ekziston -> shkel çelësin e huaj fk_apt_city
INSERT INTO apartments (owner_id, city_id, title, description, neighborhood, price_monthly, bedrooms, bathrooms, area_m2)
VALUES (2, 99999, 'Test', 'Përshkrim i gjatë mjaftueshëm për test.', 'Qendra', 100, 1, 1, 50);

-- Email i dyfishtë -> shkel UNIQUE uq_users_email
INSERT INTO users (full_name, email, password_hash, role)
VALUES ('Dublikat', 'admin@rental-ks.example', 'x', 'renter');

-- Data e mbarimit para fillimit -> shkel CHECK chk_res_dates
INSERT INTO reservations (apartment_id, renter_id, start_date, end_date, total_price)
VALUES (1, 3, '2027-02-10', '2027-02-01', 100);

-- ---------- 7. Rezultatet e Spark (tabelat analytics_*) ----------
SELECT * FROM analytics_city_stats ORDER BY apartment_count DESC;

-- Krahasim: Spark kundrejt SQL-it të drejtpërdrejtë.
-- Përputhen vetëm kur Kafka NUK ka ngjarje test (butoni 'Gjenero ngjarje test' shton banesa sintetike që SQL-i nuk i ka).
SELECT s.city, s.apartment_count AS spark_numri, l.live_numri, s.avg_price AS spark_mesatarja, l.live_mesatarja
FROM analytics_city_stats s
JOIN (SELECT c.name AS city, COUNT(*) AS live_numri, ROUND(AVG(a.price_monthly), 2) AS live_mesatarja
      FROM apartments a JOIN cities c ON c.id = a.city_id WHERE a.status = 'approved' GROUP BY c.name) l
  ON l.city = s.city
ORDER BY s.city;

SELECT * FROM analytics_popular_locations ORDER BY popularity_score DESC LIMIT 5;

-- Historiku i përpunimeve (lexuar / të vlefshme / dublikatë / të pavlefshme)
SELECT id, finished_at, events_read, events_valid, events_duplicate, events_invalid
FROM processing_runs ORDER BY id DESC LIMIT 5;

-- ---------- 8. Modeli ML ----------
SELECT algorithm, n_train, n_test, rmse, mae, r2, baseline_rmse FROM analytics_ml_model;
SELECT feature, ROUND(coefficient, 2) AS koeficienti FROM analytics_ml_coefficients ORDER BY feature;
SELECT * FROM analytics_ml_ranges;      -- diapazoni i trajnimit për çdo lloj

-- Njoftimet me çmim më larg vlerës së parashikuar
SELECT p.apartment_id, a.title, p.actual_price, p.predicted_price, p.diff_pct
FROM analytics_ml_predictions p LEFT JOIN apartments a ON a.id = p.apartment_id
ORDER BY ABS(p.diff_pct) DESC LIMIT 5;

-- ---------- 9. Pyetje "në vend" që mund të kërkohen ----------
-- (shembuj të stilit: ndrysho një filtër / shto një kusht)
-- a) Banesa me mobilim dhe të disponueshme, më pak se 400 EUR:
SELECT id, title, price_monthly FROM apartments
WHERE furnished = 1 AND is_available = 1 AND status = 'approved' AND price_monthly < 400;

-- b) Çmimi për m2 sipas qytetit:
SELECT c.name, ROUND(AVG(a.price_monthly / a.area_m2), 2) AS cmimi_per_m2
FROM apartments a JOIN cities c ON c.id = a.city_id WHERE a.status = 'approved'
GROUP BY c.name ORDER BY cmimi_per_m2 DESC;

-- c) Përdoruesit sipas rolit:
SELECT role, COUNT(*) FROM users GROUP BY role;

-- d) Shtimi i një fushe (DDL nuk kthehet me ROLLBACK; e heqim vetë pas demonstrimit):
--    ALTER TABLE apartments ADD COLUMN floor_no TINYINT UNSIGNED NULL;
--    DESCRIBE apartments;
--    ALTER TABLE apartments DROP COLUMN floor_no;
