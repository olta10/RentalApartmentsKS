# SYSTEM REAL ESTATE — Dokumentimi teknik

Platformë për qiradhënien e banesave në Kosovë. Projekt përfundimtar për lëndën *Sistemet e procesimit të të dhënave Dizajnuese*.
Struktura e këtij dokumenti ndjek pikat 2.1–2.10 të kërkesave teknike. Për përdorim/instalim shih [README.md](../README.md), për API [API.md](API.md), për rezultatet e testeve [TESTING.md](TESTING.md).

---

## 2.1 Analiza e problemit dhe specifikimi i kërkesave

### Problemi dhe konteksti
Qiraja e banesave në Kosovë shpesh bëhet përmes njoftimeve të shpërndara (rrjete sociale, njoftime të shkruara, njohje personale). Kjo sjell tri probleme:
1. Qiramarrësi nuk mund të krahasojë lehtë çmimet, lokacionet dhe disponueshmërinë.
2. Pronari nuk ka mënyrë të strukturuar për të menaxhuar kërkesat dhe nuk di cili është çmimi i drejtë.
3. Askush nuk ka pasqyrë të tregut (ku janë çmimet më të larta, cilat lagje kërkohen më shumë).

### Objektivat
- Platformë ku pronarët publikojnë njoftime dhe qiramarrësit kërkojnë, rezervojnë dhe komunikojnë.
- Çdo veprim biznesi të publikohet si **ngjarje në Kafka**, që **Spark** i validon, i pastron dhe i agregon në tregues analitikë.
- Një **model ML** që sugjeron çmimin e qirasë.
- Sistem i sigurt, i testuar, i ekzekutueshëm me Docker/Kubernetes.

### Aktorët dhe rolet
| Aktori | Çka mund të bëjë |
|---|---|
| Vizitor (pa llogari) | Shfleton dhe kërkon njoftime të aprovuara, sheh detajet (pa numrin e telefonit të pronarit) |
| Qiramarrës (`renter`) | Regjistrohet, ruan të preferuarat, bën kërkesë për rezervim, anulon, dërgon mesazhe |
| Pronar (`owner`) | Krijon/ndryshon/fshin njoftime dhe fotografi, pranon/refuzon kërkesat, merr sugjerim çmimi |
| Administrator (`admin`) | Aprovon njoftimet, bllokon përdorues, sheh dashboard-in analitik dhe modelin ML |
| Sistemet e brendshme | Backend (prodhues ngjarjesh), Kafka (transport), Spark (procesim) |

### Kërkesat funksionale (testueshme)
| # | Kërkesa | Ku implementohet | Si verifikohet |
|---|---|---|---|
| FR1 | Regjistrim dhe hyrje me email/fjalëkalim; rolet renter/owner | `routes/auth.js` | `auth.test.js` |
| FR2 | Pronari krijon, ndryshon, fshin njoftime; çdo njoftim i ri pret aprovimin e adminit | `routes/apartments.js`, `routes/admin.js` | `apartments.test.js` |
| FR3 | Kërkim dhe filtrim (qytet, çmim, dhoma, lloj, tekst), renditje, faqosje | `services/apartmentQueries.js` | `apartments.test.js` |
| FR4 | Rezervim me data; sistemi refuzon datat e kaluara dhe mbivendosjen me rezervim të pranuar; pronari pranon/refuzon, qiramarrësi anulon | `routes/reservations.js` | `reservations.test.js` |
| FR5 | Të preferuarat dhe mesazhet mes qiramarrësit dhe pronarit | `routes/favorites.js`, `routes/messages.js` | `reservations.test.js` |
| FR6 | Çdo ndryshim i njoftimeve/rezervimeve publikohet si ngjarje në Kafka | `services/events.js` | `kafka.test.js` |
| FR7 | Spark validon, heq dublikatët, rindërton gjendjen e fundit dhe llogarit statistika (qytete, muaj, rezervime, lokacione popullore, krahasim çmimesh) | `spark/pipeline/transform.py` | `spark/tests/test_transform.py` |
| FR8 | Dashboard i adminit me grafikë dhe tabela nga MySQL dhe nga rezultatet e Spark | `AdminDashboard.jsx`, `routes/analytics.js` | E2E |
| FR9 | Model ML që parashikon çmimin; pronari merr sugjerim në formë | `spark/pipeline/ml.py`, `/analytics/price-estimate` | `test_ml.py`, `misc.test.js` |

### Kërkesat jofunksionale
| Kategoria | Kërkesa | Si plotësohet / matet |
|---|---|---|
| Siguria | Fjalëkalimet nuk ruhen në tekst të qartë; qasja sipas roleve; mbrojtje nga SQL injection | bcrypt (kosto 10), JWT, RBAC, pyetje të parametrizuara — shih 2.6 |
| Performanca | Kërkimi sipas qytetit dhe çmimit të jetë i shpejtë edhe me qindra mijëra rreshta | Indeks `idx_apt_city_price`: 3–5 ms kundrejt 64–122 ms pa indeks (100 000 rreshta, MySQL 8.0, tri ekzekutime) |
| Besueshmëria | Dështimi i Kafka-s nuk duhet ta prishë API-n; operacionet e shumëfishta janë atomike | Publikimi i ngjarjeve nuk bllokon përgjigjen (test); Spark shkruan rezultatet në një transaksion; `/api/health` kontrollon bazën |
| Mirëmbajtshmëria | Kod i ndarë në module, i testuar, i riprodhueshëm | Rrugë/shërbime/middleware të ndara; 115 teste backend + 18 Spark + 17 frontend + 5 suite E2E në shfletues; Docker, CI |
| Përdorshmëria | UI në tri gjuhë (shqip si gjuhë kryesore, anglisht dhe gjermanisht), e përshtatshme për telefon | Faqet kontrolluar në 3 madhësi ekrani; suite `i18n.mjs` kontrollon çdo faqe në të tri gjuhët |
| Integriteti i të dhënave | Të dhëna të pavlefshme të mos hyjnë në bazë | CHECK, UNIQUE, FK, validim me zod — shih 2.3 |

---

## 2.2 Arkitektura e sistemit

### Zgjedhja dhe arsyetimi
Arkitektura është **me shtresa** (UI → API → të dhëna) e kombinuar me **rrjedhë të orientuar nga ngjarjet** për analitikën. Nuk u përdorën mikroshërbime të shumta me bazë të veçantë secili, sepse kompleksiteti i fushës është i moderuar dhe do të shtonte kosto pa përfitim; në vend të kësaj ndahet vetëm ajo që ka natyrë të ndryshme: procesimi analitik (Spark) është komponent i veçantë që komunikon përmes Kafka-s.

| Teknologjia | Pse |
|---|---|
| React + Vite | UI e shpejtë me komponentë, një SPA e thjeshtë për t'u servuar |
| Node.js + Express | API REST i lehtë; ekosistem i pasur për validim dhe siguri |
| MySQL/MariaDB | Të dhënat janë relacionale (përdorues, njoftime, rezervime) dhe kërkojnë FK, CHECK dhe transaksione |
| Kafka | Ndan prodhuesin (API) nga konsumatori (Spark); ngjarjet ruhen dhe mund të riprocesohen |
| Spark | Procesim i shkallëzueshëm batch; MLlib për modelin |
| Docker / Compose / Kubernetes | Mjedis i standardizuar, i përsëritshëm; Kubernetes për replika dhe vetë-rikuperim |

### Shtresat dhe komponentët
```mermaid
flowchart LR
  U[Shfletuesi<br/>React SPA] -->|HTTP/JSON + JWT| N[nginx<br/>frontend]
  N -->|/api proxy| B[Backend Express<br/>routes → middleware → services]
  B -->|SQL parametrizuar| M[(MySQL)]
  B -->|ngjarje JSON| K[[Kafka<br/>rental.events]]
  K -->|batch read| S[Spark<br/>validim → dedupe → agregim → ML]
  S -->|transaksion| M
  M -->|analytics_*| B
```

| Përgjegjësia | Komponenti |
|---|---|
| Paraqitja | `frontend/` (React Router, faqe sipas rolit, `api.js` me JWT) |
| Logjika e biznesit | `backend/src/routes`, `services` (rregullat e rezervimit, aprovimi, publikimi i ngjarjeve) |
| Validimi i hyrjes | `middleware/validate.js` (zod), `middleware/auth.js` (JWT + rolet), `middleware/error.js` |
| Shtresa e të dhënave | MySQL (`database/schema.sql`) përmes `mysql2` me pool |
| Marrja e të dhënave | Backend → Kafka (`services/events.js`); `backfill-events.js` publikon të dhënat ekzistuese |
| Validimi dhe procesimi | Spark (`transform.py`) |
| Ruajtja e rezultateve | Tabelat `analytics_*` dhe `analytics_ml_*` (`sink.py`) |
| Paraqitja e rezultateve | `/api/analytics/*` → dashboard i adminit |

### Rrjedha e të dhënave (nga burimi te rezultati)
1. Përdoruesi krijon një njoftim ose rezervim → API e validon, e ruan në MySQL.
2. API publikon ngjarjen (`apartment.created`, `reservation.status_changed`, …) te tema `rental.events` (me `event_id` unik).
3. Spark lexon të gjithë temën dhe: parson JSON → **validon** (çmim > 0, qytet jo bosh, lloj i lejuar, data e vlefshme) → **heq dublikatët** sipas `event_id` → **rindërton gjendjen e fundit** të çdo banese (ngjarjet mund të mbërrijnë jashtë radhe) → **agregon** → **trajnon modelin**.
4. Rezultatet shkruhen në MySQL brenda një transaksioni (ose gjithçka ose asgjë).
5. Dashboard-i lexon tabelat e gatshme; forma e pronarit lexon koeficientët e modelit.

### Arkitektura fizike
- **Docker Compose:** mysql, kafka, backend, frontend (nginx :8080), kafka-backfill (një herë), spark (çdo 60 s).
- **Kubernetes** (`k8s/`): StatefulSet për MySQL dhe Kafka me volume të përhershme, Deployment me 2 replika për backend dhe frontend, Deployment për Spark, Job për backfill, Services, Ingress, ConfigMap, Secret.
- **CI** (`.github/workflows/ci.yml`): teste backend (me MySQL dhe Kafka), teste Spark, build frontend, build Docker.

---

## 2.3 Modelimi dhe menaxhimi i të dhënave

### Burimi i të dhënave
**Dy burime të dhënash.** (1) *Të dhëna sintetike demo*, të gjeneruara nga `database/generate-seed.js` (52 banesa në 14 qytete, 44 rezervime, përdorues demo): nuk janë të dhëna personale reale, janë shënuar `is_demo` dhe fshihen nga faqja publike (`SHOW_DEMO_LISTINGS=false`). (2) *Njoftime reale të hulumtuara* nga faqet e agjencive (`database/research/*.json`, 51 regjistrime të ruajtura në `listing_sources` me URL-në e burimit, datën e kontrollit dhe fushat që burimi nuk i deklaron). Të gjitha hyjnë si `pending` dhe publikohen vetëm kur njoftimi dhe fotografitë janë verifikuar; aktualisht 10 janë publike, me fotografitë e veta. Leja e agjencive për njoftimet dhe fotografitë është regjistruar si `none`, prandaj kjo duhet sqaruar para çdo përdorimi publik. Fjalëkalimi fillestar i llogarive demo në `seed.sql` është `Password123!` (hash bcrypt) dhe duhet ndryshuar me `npm run user:password`; në instalimin aktual ai është ndryshuar.

### Diagrami ER
```mermaid
erDiagram
  users ||--o{ apartments : "zotëron (owner_id)"
  cities ||--o{ apartments : "ka (city_id)"
  apartments ||--o{ apartment_images : "ka"
  apartments ||--o{ apartment_translations : "përkthehet"
  apartments ||--o| listing_sources : "ka burim"
  users ||--o{ favorites : "ruan"
  apartments ||--o{ favorites : "ruhet në"
  apartments ||--o{ reservations : "rezervohet"
  users ||--o{ reservations : "bën (renter_id)"
  users ||--o{ messages : "dërgon (sender_id)"
  users ||--o{ messages : "merr (recipient_id)"
  apartments |o--o{ messages : "lidhet me"

  users { int id PK
    varchar email UK
    varchar password_hash
    enum role
    bool is_active }
  cities { int id PK
    varchar name UK
    varchar region }
  apartments { int id PK
    int owner_id FK
    int city_id FK
    varchar title
    varchar neighborhood
    decimal latitude
    decimal longitude
    decimal price_monthly
    tinyint bedrooms
    smallint area_m2
    enum type
    bool furnished
    enum status
    bool is_available
    bool is_demo }
  apartment_images { int id PK
    int apartment_id FK
    varchar url UK
    bool is_primary
    int position }
  apartment_translations { int apartment_id PK,FK
    char lang PK
    text description }
  listing_sources { int apartment_id PK,FK
    varchar source_name
    varchar source_url UK
    enum listing_permission
    enum photos_permission
    bool details_verified
    bool availability_confirmed }
  favorites { int user_id PK,FK
    int apartment_id PK,FK }
  reservations { int id PK
    int apartment_id FK
    int renter_id FK
    date start_date
    date end_date
    decimal total_price
    enum status }
  messages { int id PK
    int sender_id FK
    int recipient_id FK
    int apartment_id FK
    varchar body }
```
Tabelat e analitikës (`analytics_*`, `analytics_ml_*`, `processing_runs`) **nuk kanë çelësa të huaj** me qëllim: janë rezultate të derivuara nga Spark, që rindërtohen çdo herë (fshihen dhe shkruhen sërish).

### Normalizimi
- **1NF:** të gjitha kolonat janë atomike (nuk ka lista në një fushë); fotografitë janë në tabelë të veçantë `apartment_images`, jo si listë te `apartments`.
- **2NF:** `favorites` ka çelës të përbërë (`user_id`, `apartment_id`) dhe asnjë kolonë tjetër jo-çelës që varet vetëm nga njëra pjesë.
- **3NF:** emri i qytetit dhe rajoni ruhen vetëm te `cities`; `apartments` ka vetëm `city_id`. Nuk ka varësi kalimtare (p.sh. `region` nuk përsëritet te njoftimet). Emri dhe emaili i pronarit janë vetëm te `users`.
- **Denormalizim i qëllimshëm:** `reservations.total_price` ruhet (llogaritet nga serveri gjatë krijimit) sepse çmimi mujor i banesës mund të ndryshojë më vonë dhe rezervimi duhet të mbajë çmimin e atij momenti. Ngjarjet Kafka mbajnë emrin e qytetit (jo ID) që Spark të jetë i pavarur nga baza.

### Kufizimet e integritetit
| Lloji | Shembuj |
|---|---|
| Çelësa primarë / të huaj | 12 FK; `ON DELETE CASCADE` për fotografi/përkthime/preferime/rezervime/burime, `RESTRICT` për qytetin, `SET NULL` për mesazhin pa banesë |
| UNIQUE | `users.email`, `cities.name`, `apartment_images.url` (një fotografi, një banesë), `listing_sources.source_url` |
| CHECK | 9 kufizime: `price_monthly > 0`, `area_m2 > 0`, `bedrooms <= 20`, `end_date > start_date`, `total_price >= 0`, `sender_id <> recipient_id`, format email, çifti latitude/longitude, gjuha e përkthimit (`en`/`de`) |
| ENUM | roli, lloji i banesës, statuset |
| Validim në server | zod në çdo rrugë (lloje, gjatësi, intervale) |

### CRUD
Demonstrohet për çdo entitet kryesor përmes API-t dhe testeve: **Create** (POST njoftim/rezervim/mesazh), **Read** (kërkim, detaje, lista personale), **Update** (PUT njoftim, PATCH status rezervimi), **Delete** (DELETE njoftim me fshirje kaskade të fotove). Kufizimet SQL u testuan edhe drejtpërdrejt: 10 inserte të pavlefshme u refuzuan.

---

## 2.4 Procesimi i të dhënave (Kafka → Spark)

| Hapi | Implementimi |
|---|---|
| Marrja | Backend publikon ngjarje JSON; `backfill-events.js` publikon gjendjen ekzistuese; Spark lexon temën `rental.events` me burimin batch të Kafka-s |
| Validimi | Çdo ngjarje merr `is_valid` dhe `invalid_reason`: JSON i dëmtuar, ID që mungon, çmim ≤ 0, qytet bosh, lloj/status i panjohur, data e keqe, net = 0 |
| Dublikatët | `dropDuplicates(["event_id"])` — numërohen dhe raportohen |
| Rendi | Gjendja e fundit për çdo banesë zgjidhet me `row_number()` sipas `occurred_at`; ngjarjet jashtë radhe trajtohen saktë; banesat e fshira hiqen |
| Agregimi | Statistika sipas qytetit, muajit, rezervimeve, lokacioneve popullore (pikë = njoftime + 3 × rezervime), krahasim çmimesh qytet × dhoma kundrejt mesatares kombëtare |
| Klasifikimi/parashikimi | Modeli ML (2.9) |
| Përjashtimi | Statistikat (qytete, muaj, rezervime, lokacione, krahasim) përjashtojnë ngjarjet sintetike (id ≥ 900000) dhe banesat demo, të cilat lexohen nga `apartments.is_demo` kur `SHOW_DEMO_LISTINGS=false`. Modeli ML përjashton vetëm ngjarjet sintetike, sepse njoftimet reale janë shumë pak për trajnim. Numëruesit e ngjarjeve (lexuar, valide, dublikatë, të pavlefshme) mbeten për të gjithë hyrjen |
| Ruajtja | `sink.py` — `DELETE` + `INSERT` të gjitha tabelave në një transaksion; `processing_runs` mban numrat (lexuar, valide, dublikatë, të pavlefshme) |

**Ekzekutim real (2026-12-26, Docker Compose):** lexuar 1 084 ngjarje: 55 të pavlefshme (33 payload banese i keq, 11 lloj i panjohur, 11 JSON i dëmtuar), 411 dublikatë (publikimet e përsëritura të `backfill` dhe dublikatet e injektuara), 618 valide; prej tyre 396 u përjashtuan nga statistikat si demo ose sintetike. Rezultati i Spark përputhet saktësisht me SQL-in për njoftimet publike: Prishtina 7 banesa (mesatarja 467.14 €), Fushë Kosova 3 banesa (253.33 €). Para korrigjimit, Spark numëronte 75 banesa sepse përfshinte njoftimet demo dhe ngjarjet sintetike.

**Pse batch:** të dhënat janë të pakta dhe kërkesa është për statistika periodike; batch është i saktë dhe i thjeshtë (shih kufizimet në 2.7).

---

## 2.5 API dhe integrimi

REST/JSON nën `/api`, i dokumentuar plotësisht në [API.md](API.md) (operacione, parametra, përgjigje). Pika kryesore:
- **Formati:** JSON; gabimet kthejnë `{error, details[]}` me kodin e duhur (400 validim, 401 pa hyrje, 403 pa të drejtë, 404, 409 konflikt, 429 shumë kërkesa, 503 varësi e pakapshme).
- **Validimi:** skema zod për trup, parametra dhe query.
- **Qasja:** JWT në `Authorization: Bearer`, rolet kontrollohen në middleware.
- **Integrimi mes komponentëve:** backend → Kafka (JSON me `event_id`, `type`, `occurred_at`, `data`); Spark → MySQL; frontend → API.
- **Komunikimi funksional** demonstrohet nga testet API (72) dhe nga skriptat E2E të shfletuesit.

---

## 2.6 Siguria dhe integriteti i të dhënave

| Rreziku | Masa e implementuar | Ku / prova |
|---|---|---|
| SQL injection | Pyetje të parametrizuara (`?`) kudo; emrat e kolonave për renditje vijnë nga lista e bardhë | Test: tekste SQLi në kërkim kthejnë listë bosh dhe tabelat mbeten; hyrja me payload SQLi → 400 |
| Hyrje e pavlefshme | Validim në server me zod; kufi 100 kb për trupin JSON | Testet e payload-eve të pavlefshme → 400 |
| Ruajtja e fjalëkalimeve | bcrypt (kosto 10); hash-i nuk kthehet kurrë në përgjigje | Test: asnjë `password` në përgjigje |
| Enumerim i përdoruesve | Fjalëkalim i gabuar dhe përdorues i panjohur japin të njëjtën përgjigje 401; krahasim bcrypt edhe kur përdoruesi nuk ekziston | Test |
| Brute force | `express-rate-limit` te `/auth` (50 / 15 min / IP, konfigurohet) | 55 përpjekje → 50 × 401 pastaj 5 × 429 |
| Kontrolli i qasjes | JWT (HS256, skadim 7d) + roli; pronari ndryshon vetëm njoftimet e veta; përdorues i bllokuar humb qasjen | Testet 401/403; pronari tjetër → 403 dhe të dhënat e pandryshuara |
| Ekspozim i të dhënave | Telefoni i pronarit vetëm për të kyçurit (defekt i gjetur nga testimi dhe i rregulluar); lista e përdoruesve pa hash | Test regresioni |
| Kredenciale në kod | Sekretet vetëm në `.env` / Kubernetes Secret (`.env` është në `.gitignore`); aplikacioni nuk niset pa `JWT_SECRET`; vetëm `.env.example` dhe `secret.example.yaml` në repo | Kontroll i repos para commit |
| Ngarkim skedarësh | Vetëm JPG/PNG/WEBP, ≤ 5 MB, ≤ 8 skedarë; kontroll i bajtëve magjikë, jo vetëm i shtesës | Testet e ngarkimit |
| Gabime | Mesazhe të përgjithshme për klientin; stack trace nuk del jashtë; regjistrohen vetëm gabimet e papritura | `middleware/error.js` |
| Headers | `helmet`, `x-powered-by` fshehur, CORS i kufizuar te origjina e frontend-it | Test i header-ave |
| Privilegjet e DB | Aplikacioni lidhet si `rental_app` (vetëm baza `rental_ks`), jo si root | `docker/mysql-grants.sql` |
| Varësitë | `npm audit --omit=dev` te backend dhe frontend; CI e ekzekuton në frontend | 0 dobësi (i18next u ngrit në 26.7.2 për shkak të një dobësie të mesme) |

**Kufizime të njohura:** JWT nuk mund të revokohet para skadimit (përveç bllokimit të përdoruesit që kontrollohet); rate limiter-i është në memorie të çdo replike, kështu që me 2 replika kufiri efektiv është dyfish; nuk ka HTTPS në mjedisin lokal (supozohet TLS në Ingress/proxy në prodhim); nuk ka vërtetim me dy faktorë.

---

## 2.7 Performanca, shkallëzueshmëria dhe besueshmëria

### Optimizimi dhe matja
Pyetja përfaqësuese: kërkim i banesave sipas qytetit dhe diapazonit të çmimit (filtri më i zakonshëm). U shtua indeksi i përbërë `idx_apt_city_price (city_id, price_monthly)`. Matje (`npm run perf`, 100 000 rreshta, MySQL 8.0, makina e zhvillimit, tri ekzekutime të njëpasnjëshme me 30 përsëritje secili):

| Pyetja | Pa indeks (full scan) | Me indeks | Përmirësimi |
|---|---|---|---|
| Qyteti + diapazon çmimi | 64 – 122 ms (p95 97 – 161 ms) | 3.0 – 5.0 ms (p95 4.8 – 13.8 ms) | ≈ 20× |

Matje e ngarkesës në Docker Compose (26.12.2026, `autocannon`, 20 lidhje, një backend, nga brenda rrjetit): kërkimi sipas qytetit 412–530 kërkesa/s, mediana 33–44 ms, pa gabime; matja është më e ulët se ajo e dhjetorit në Kubernetes sepse kompjuteri sot është vetë më i ngadaltë (edhe `/api/health` jep vetëm 1 118 kërkesa/s), dhe shifrat e dhjetorit nuk u riprodhuan (detajet te [TESTING.md](TESTING.md)).

Indekse të tjera të justifikuara nga pyetjet: `(status, is_available, created_at)` për listën publike, `(apartment_id, start_date, end_date)` për kontrollin e mbivendosjes, `(recipient_id, is_read, created_at)` për mesazhet, FULLTEXT për kërkim me tekst. Faqosja kufizon rezultatet (≤ 48).

### Pengesat e identifikuara
| Vendi | Pengesa | Zgjidhja e mundshme |
|---|---|---|
| Spark | Çdo ekzekutim lexon **gjithë temën nga fillimi**; koha rritet me numrin e ngjarjeve | Streaming me checkpoint, ose ruajtje periodike e gjendjes (snapshot) |
| Spark → MySQL | Rezultatet mblidhen te driver-i dhe shkruhen me `DELETE`+`INSERT` | Për agregate të vogla është e pranueshme; për të mëdha, JDBC me shkrim paralel |
| Kafka | Një broker, replikim 1 — dështim i brokerit ndalon procesimin (jo API-n) | 3 brokerë, faktor replikimi 3 |
| MySQL | Një instancë; çdo lexim/shkrim kalon aty | Replika leximi, cache për kërkimet e shpeshta |
| Fotografitë | Ruhen në disk lokal / PVC i përbashkët | Object storage (S3/MinIO) |
| Rate limiter | Në memorie për çdo replikë | Ruajtje e përbashkët (Redis) |
| Modeli ML | Trajnohet me pak të dhëna sintetike; rezultat i paqëndrueshëm | Më shumë të dhëna, validim i kryqëzuar |

### Shkallëzimi
- **Backend dhe frontend** janë pa gjendje (JWT) → shkallëzohen horizontalisht me replika (2 në Kubernetes; `kubectl scale`).
- Spark mund të shkallëzohet me më shumë ekzekutues dhe partitions në Kafka.
- **Kufiri aktual:** një bazë MySQL dhe një broker Kafka; shkallëzimi u mat në dhjetor 2026 (nuk u përsërit më 26.12.2026, pa cluster) me një test ngarkese brenda Kubernetes (`autocannon`, 20 lidhje, 20 s, `GET /api/apartments?city=Prishtina`): **1 replikë = 1 655 kërkesa/s, 2 replika = 2 353 kërkesa/s (+42%)**, latenca mediane 10 ms → 8 ms, pa gabime. Dy replika nuk japin dyfishin sepse të dyja ndajnë të njëjtën MySQL dhe të njëjtin laptop (ku punojnë edhe gjeneratori i ngarkesës, Kafka dhe Spark). Është një ekzekutim për konfigurim dhe vetëm një endpoint leximi, prandaj rezultati është orientues; detajet te [TESTING.md](TESTING.md).

### Besueshmëria
Dështimi i Kafka-s nuk prish API-n (ngjarja humbet, por operacioni i biznesit kryhet; testuar); rezultatet e Spark shkruhen atomikisht; `/api/health` kontrollon bazën dhe kthen 503 nëse bie; Kubernetes rinis podet e dështuara; të dhënat e MySQL/Kafka ruhen në volume të përhershme.

---

## 2.8 Testimi dhe verifikimi

Strategjia: teste automatike API me bazë reale (`rental_ks_test`, e rindërtuar çdo ekzekutim), teste njësi për Spark, teste njësi frontend, dy suite E2E në shfletues real, dhe kontrolle manuale (kufizime SQL, rate limit, pipeline fund-e-fund). Rezultatet e plota: [TESTING.md](TESTING.md).

### Rastet kryesore të testimit
| # | Hyrja | Rezultati i pritur | Rezultati i marrë |
|---|---|---|---|
| 1 | Regjistrim me të dhëna të sakta | 201, token, hash i ruajtur, pa fjalëkalim në përgjigje | ✔ |
| 2 | Regjistrim me email ekzistues | 409 | ✔ |
| 3 | Regjistrim me `role: admin` ose fjalëkalim të shkurtër | 400 | ✔ |
| 4 | Hyrje me fjalëkalim të gabuar / përdorues të panjohur | Të dyja 401 identike | ✔ |
| 5 | Hyrje me payload SQL injection | 400, asgjë nuk dëmtohet | ✔ |
| 6 | Pronari krijon njoftim të vlefshëm | 201, statusi `pending` | ✔ |
| 7 | Qiramarrësi krijon njoftim | 403 | ✔ |
| 8 | Njoftim pa token | 401 | ✔ |
| 9 | Njoftim me 6 payload të pavlefshëm (çmim negativ, qytet i panjohur, …) | 400 për secilin | ✔ |
| 10 | Pronari tjetër ndryshon njoftimin | 403, të dhënat e pandryshuara | ✔ |
| 11 | Fshirja e njoftimit të vet | 204, fotografitë fshihen kaskadë | ✔ |
| 12 | Kërkim sipas qytetit, çmimit, dhomave, tekstit; faqosje | Rezultate të sakta | ✔ |
| 13 | Kërkim me tekst SQL injection | Listë bosh, tabelat ekzistojnë | ✔ |
| 14 | Rezervim me datë në të kaluarën / mbarim para fillimit | 400 | ✔ |
| 15 | Rezervim që mbivendoset me një të pranuar | 409 | ✔ |
| 16 | Pronari pranon, pastaj ndryshon gjendjen finale | Pranimi 200; ndryshimi i mëtejshëm refuzohet | ✔ |
| 17 | Pronar i huaj ndryshon rezervimin | 403 | ✔ |
| 18 | Admin merr listën e përdoruesve; blloqon veten | Pa hash-e; bllokimi i vetes refuzohet | ✔ |
| 19 | Qiramarrësi hap analitikën e adminit | 403 | ✔ |
| 20 | Telefoni i pronarit pa hyrje | Nuk kthehet | ✔ (pas rregullimit) |
| 21 | Krijim → ndryshim → aprovim → rezervim → pranim → fshirje | 6 ngjarje Kafka në rend, ID unike | ✔ |
| 22 | Kërkesë e refuzuar | Asnjë ngjarje e publikuar | ✔ |
| 23 | Kafka e pakapshme | API vazhdon të punojë | ✔ |
| 24 | Ngjarje me çmim negativ, qytet bosh, lloj i panjohur, 0 net, JSON i dëmtuar, ID që mungon, datë e keqe | Secila e shënuar me arsye | ✔ |
| 25 | Ngjarje me të njëjtin `event_id` | Hiqet dublikati | ✔ |
| 26 | Ngjarje jashtë radhe; banesë e fshirë | Fiton më e fundit; e fshira hiqet | ✔ |
| 27 | Statistika me vlera të llogaritura me dorë | Përputhje e saktë | ✔ |
| 28 | Hyrje bosh në Spark | Pa gabim | ✔ |
| 29 | Të dhëna sintetike me rregull çmimi të njohur (50 + 5·m² + 30·dhoma + 100 Prishtinë) | R² > 0.99, koeficienti i m² ≈ 5 | ✔ |
| 30 | Më pak se 10 banesa për trajnim | Modeli nuk trajnohet | ✔ |
| 31 | `/price-estimate` si pronar / qiramarrës / pa token / lloj i pavlefshëm | 200 / 403 / 401 / 400 | ✔ |
| 32 | 10 inserte të pavlefshme direkt në SQL | Të gjitha refuzohen | 10 / 10 |
| 33 | 55 hyrje të njëpasnjëshme | 50 × 401, pastaj 5 × 429 | ✔ |

### Rezultatet e ekzekutimit
Backend 114 kaluan + 1 i anashkaluar (115 gjithsej; testi i integrimit me Kafka kërkon `KAFKA_INTEGRATION=true` dhe kaloi 4/4 kur u ekzekutua me brokerin real); Spark 18/18; frontend 17/17 (+ build); suite E2E në shfletues: `smoke` 14, `pages` 21, `features` 48, `real-listings` 102, `i18n` 66. Docker Compose u ekzekutua me kodin aktual; Kubernetes u validua me kubeconform (15/15 burime të vlefshme) dhe u vendos realisht në dhjetor 2026, por nuk u vendos përsëri më 26.12.2026.

### Gabimet e gjetura dhe trajtimi
Lista e plotë është në [TESTING.md](TESTING.md#defects-found-by-testing-and-fixed). Shembuj: telefoni i pronarit i ekspozuar vizitorëve (u rregullua + test regresioni); Spark 4 prishej nga një datë e keqe (u zëvendësua me `try_to_timestamp`); faqja e adminit dilte jashtë ekranit në telefon (u rregullua me grid `minmax(0,1fr)`); backend-i nuk lidhej me MySQL 8 në Docker (u rregullua me `mysql_native_password`, dhe health check u bë që të kontrollojë bazën).

### Çfarë nuk është testuar
Testet e ngarkesës për shkrime, hyrje (bcrypt) dhe ngarkim fotosh; ngarkesë me kohëzgjatje të gjatë ose me ekzekutime të përsëritura; auditimi automatik i aksesueshmërisë.

---

## 2.9 Analitika, ML dhe vizualizimi

- **Dashboard i adminit:** KPI, grafikë kolonash sipas qytetit/muajit, tabela të lokacioneve popullore dhe krahasimit të çmimeve. Çdo panel ka etiketë të burimit: **MySQL** (llogaritur drejtpërdrejt) ose **Spark** (nga pipeline-i).
- **Model ML (Spark MLlib):** regresion linear shumëfish (ridge 0.01) me tipare: sipërfaqja, dhomat, qyteti, lloji (të fundit me kodim 0/1). Ndarje 80/20 (seed 42).

| Metrika (13 njoftime të pa parë; trajnim me 42, ekzekutimi i 26.12.2026) | Modeli | Baza (mesatarja) |
|---|---|---|
| RMSE | 145.40 € | 220.39 € |
| MAE | 81.85 € | — |
| R² | 0.53 | 0 |

- **Përdorimi:** forma e pronarit ofron "Sugjero çmimin" (vlerë + diapazon ±RMSE); admini sheh njoftimet me çmim më larg vlerës së pritur.
- **Kufizimet e analizës:** modeli trajnohet kryesisht me njoftimet demo sintetike, sepse njoftimet reale të publikuara janë vetëm 10, prandaj sugjerimi është vetëm orientues dhe nuk pasqyron tregun real; rezultati në test është i paqëndrueshëm me kaq pak të dhëna (R² 0.53); koeficienti i dhomave mund të dalë negativ sepse lidhet fort me sipërfaqen (multikolinearitet); modeli nuk njeh katin, pamjen, gjendjen; është sugjerim, jo vlerësim zyrtar. Statistikat e tjera të analitikës (qytete, muaj, rezervime, lokacione) përjashtojnë njoftimet demo dhe ngjarjet sintetike.

## 2.10 Vendosja, konfigurimi dhe automatizimi

| Teknologjia | Versioni |
|---|---|
| Node.js | 22 |
| React / Vite | 19 / Vite |
| MySQL (Docker) / MariaDB (zhvillim lokal) | 8.0 / 10.4 |
| Kafka (KRaft) | 3.9.0 |
| Spark / PySpark | 4.0.1 (Java 17 në Docker) |
| Python | 3.12 (Docker) |
| Docker Compose, Kubernetes | Docker Desktop (cluster `docker-desktop`) |

- **Struktura:** `backend/`, `frontend/`, `spark/`, `database/`, `docker/`, `k8s/`, `docs/`, `.github/workflows/`.
- **Mjedisi:** zhvillim lokal (README), Docker Compose (`docker compose up --build` → http://localhost:8080), Kubernetes (hapat në README). Manifestet u validuan më 26.12.2026 me kubeconform kundrejt skemave të Kubernetes 1.30 (15 burime, 0 të pavlefshme); vendosja e plotë në cluster u bë në dhjetor 2026 dhe nuk u përsërit më 26.12.2026.
- **CI/CD:** GitHub Actions (`.github/workflows/ci.yml`) ekzekuton testet e backend-it (me MySQL dhe Kafka), testet Spark, testet njësi, `npm audit` dhe build-in e frontend-it, dhe build-et e imazheve Docker, në çdo push dhe pull request. Nuk ka hap vendosjeje (deploy) automatik. Rezultati i ekzekutimeve në GitHub nuk u verifikua nga ky kompjuter dhe duhet parë te skeda Actions.
- **Git:** përdoret për versionim; konfigurimet sekrete nuk futen në repo.
