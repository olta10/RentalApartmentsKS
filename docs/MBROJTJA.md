# Udhëzues për mbrojtjen praktike

Ky udhëzues përmban vetëm gjëra të kontrolluara në projektin aktual. Fjalëkalimet nuk janë shkruar këtu: ato ruhen jashtë Git-it, në `backups/local-credentials-2026-12-26.txt`.

## 1. Përgatitja (para mbrojtjes)

```powershell
docker compose up -d --build        # nga folderi i projektit
docker compose ps                   # mysql, kafka, backend, frontend, spark = Up (healthy)
```

- Aplikacioni: http://localhost:8080 · API: http://localhost:4000/api/health
- Bërja e një kopjeje të bazës para çdo demonstrimi: `docker compose exec -T mysql sh -c 'mysqldump -uroot -p"$MYSQL_ROOT_PASSWORD" --single-transaction rental_ks' > backups/para-mbrojtjes.sql`
- Instalim në kompjuter të ri: shih "Fresh install" në [README.md](../README.md) (`import-research.js` dhe `link-photos.js`, 2 komanda). **Mos e ngarkoni kurrë `schema.sql` ose `seed.sql` në bazën që doni ta mbani**: fshijnë të gjitha tabelat.
- Llogaritë: admin `admin@rental-ks.example`; pronar `arben.krasniqi@example.com`; qiramarrës `blerta.morina@example.com` (fjalëkalimet në skedarin lokal të lartpërmendur).
- Nëse faqja duket bosh, `SHOW_DEMO_LISTINGS=false` fsheh njoftimet demo dhe njoftimet reale duhet të jenë ngarkuar (hapi më lart).

## 2. Rrjedha e demonstrimit (rreth 10 minuta)

| # | Çfarë tregoni | Ku |
|---|---|---|
| 1 | Faqja kryesore, ndërrimi i gjuhës (shqip, anglisht, gjermanisht) | http://localhost:8080 |
| 2 | Kërkim me filtra (qytet, çmim, dhoma), faqosje, pamja në hartë | `/banesat` |
| 3 | Detajet e njoftimit dhe galeria e fotove (shigjeta, zmadhim) | `/banesat/99` |
| 4 | Qiramarrësi hyn, ruan të preferuarat, dërgon rezervim dhe mesazh | `/paneli`, `/mesazhet` |
| 5 | Pronari pranon kërkesën, krijon njoftim me foto, "Sugjero çmimin" (ML) | `/pronari` |
| 6 | Admini aprovon njoftimin dhe hap Analitikën: KPI, grafikë, rezultatet e Kafka→Spark, historiku i përpunimeve | `/admin` |
| 7 | Rrjedha e të dhënave: ngjarja në Kafka, përpunimi, tabelat e rezultateve (seksioni 3) | terminal |
| 8 | Pyetje SQL, kufizime integriteti, plani i indeksit | [SQL-DEMO.sql](SQL-DEMO.sql) |
| 9 | Testet | `cd backend && npm test`, `cd frontend && npm test` |

## 3. Rrjedha e të dhënave nga burimi te rezultati

1. Një veprim në aplikacion (p.sh. rezervim) → API e validon (`zod`) dhe e ruan në MySQL.
2. API publikon ngjarjen JSON te tema `rental.events` (`backend/src/services/events.js`). Shikoni ngjarjet:
   ```powershell
   docker compose exec kafka /opt/kafka/bin/kafka-console-consumer.sh --bootstrap-server localhost:9092 --topic rental.events --from-beginning --max-messages 3
   ```
   (Në Git Bash vendosni `MSYS_NO_PATHCONV=1` para komandës.)
3. Spark lexon temën, validon, heq dublikatët, rindërton gjendjen e fundit dhe agregon (`spark/pipeline/transform.py`), trajnon modelin (`spark/pipeline/ml.py`) dhe shkruan rezultatet (`spark/pipeline/sink.py`). Rezultati i ekzekutimit të fundit:
   ```sql
   SELECT * FROM processing_runs ORDER BY id DESC LIMIT 3;
   SELECT city, apartment_count, avg_price FROM analytics_city_stats;
   SELECT c.name, COUNT(*) FROM apartments a JOIN cities c ON c.id=a.city_id
     WHERE a.status='approved' AND a.is_demo=0 GROUP BY c.name;    -- duhet të përputhet me rreshtin e mësipërm
   ```
4. Për të provuar validimin: butoni "Gjenero ngjarje test" te Analitika (ose `npm run kafka:test-events` në `backend/`) shton ngjarje të vlefshme, dublikatë dhe të pavlefshme. Ngjarjet sintetike (id ≥ 900000) nuk hyjnë në statistika, por numërohen te "lexuar / dublikatë / të pavlefshme".

## 4. Ndryshime të vogla që mund të kërkohen gjatë mbrojtjes

| Kërkesa | Ku ndryshohet |
|---|---|
| Shtimi i një fushe te njoftimi | një migrim te `database/migrations/` dhe `database/schema.sql`; `bodyShape` dhe `INSERT`/`UPDATE` te `backend/src/routes/apartments.js`; forma te `frontend/src/pages/OwnerDashboard.jsx`; përkthimet te `frontend/src/locales/*/translation.json` |
| Ndryshimi i një filtri kërkimi | `searchSchema` (validimi) te `backend/src/routes/apartments.js`; kushti te `buildFilters` në `backend/src/services/apartmentQueries.js`; kontrolli te `frontend/src/pages/Apartments.jsx` |
| Korrigjimi i një validimi | skema `zod` te `backend/src/routes/*.js` (p.sh. `bodyShape`); kufizimet `CHECK` te `database/schema.sql` |
| Një pyetje e re SQL | shembuj gati te [SQL-DEMO.sql](SQL-DEMO.sql) (JOIN, GROUP BY, HAVING, LEFT JOIN, `EXPLAIN`) |
| Një statistikë e re Spark | funksioni `compute_statistics` te `spark/pipeline/transform.py`, tabela te `sink.py` dhe `database/schema.sql` |

Pas çdo ndryshimi në backend: `docker compose up -d --build backend`; në frontend: `docker compose up -d --build frontend`.

## 5. Vendimet teknike që duhen arsyetuar

- **Arkitekturë me shtresa, jo mikroshërbime:** kompleksiteti është i moderuar; vetëm procesimi analitik është i ndarë dhe komunikon përmes Kafka-s ([DOKUMENTIMI.md](DOKUMENTIMI.md), 2.2).
- **Spark në mënyrë batch:** të dhënat janë të pakta dhe statistikat janë periodike; batch është i saktë dhe i thjeshtë. Kufizimi: lexon gjithë temën çdo herë.
- **Regresion linear për çmimin:** me pak të dhëna është i interpretueshëm dhe koeficientët ruhen në bazë, kështu API nuk thërret Spark. Kufizimi: R² 0.53, mëson kryesisht nga njoftimet demo sintetike.
- **Indeksi i përbërë `idx_apt_city_price`:** me 100 000 rreshta kërkimi bie nga 64–122 ms në 3–5 ms ([TESTING.md](TESTING.md)).

## 6. Çfarë duhet deklaruar hapur

- Njoftimet demo janë sintetike dhe janë fshehur; 10 njoftimet publike vijnë nga faqet e agjencive dhe leja e tyre është regjistruar si `none` (`listing_sources`).
- Kubernetes: manifestet janë të vlefshme, por vendosja e fundit në cluster është bërë në dhjetor 2026. GitHub Actions: workflow-t ekzistojnë, rezultati duhet parë te GitHub.
- Testi i ngarkesës në Kubernetes (dhjetor) nuk u përsërit; matja e 26.12.2026 në Docker Compose është më e ulët dhe pa shumë replika ([TESTING.md](TESTING.md)).
