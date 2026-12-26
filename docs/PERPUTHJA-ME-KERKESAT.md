# Përputhja me kërkesat teknike të mësimdhënësit

Dokumenti i vlerësuar: "Kërkesat teknike, Sistemet e procesimit të të dhënave Dizajnuese" (Prof. Dr. Sc. Liridon Hoti). Statuset: **E PLOTË**, **E PJESSHME**, **JO E PLOTË**. Çdo provë është e ekzekutuar më 26.12.2026 (rezultatet e plota te [TESTING.md](TESTING.md)); ku nuk ka provë të përsëritur sot, thuhet hapur.

## 2.1 Analiza e problemit dhe specifikimi i kërkesave
| Kërkesa e mësimdhënësit | Ku | Prova | Statusi |
|---|---|---|---|
| Përshkrimi i problemit, kontekstit dhe objektivave | [DOKUMENTIMI.md](DOKUMENTIMI.md) §2.1 | Dokumenti | E PLOTË |
| Identifikimi i përdoruesve, aktorëve dhe roleve | §2.1 "Aktorët dhe rolet"; `users.role` | Testet e roleve (401/403) kalojnë | E PLOTË |
| Së paku pesë kërkesa funksionale | §2.1: 9 kërkesa (FR1–FR9) | Secila lidhet me skedarin dhe testin | E PLOTË |
| Kërkesa jofunksionale (siguri, performancë, besueshmëri, mirëmbajtshmëri) | §2.1 tabela | Çdo kërkesë ka mënyrën e matjes | E PLOTË |
| Çdo kërkesë e qartë, e testueshme, e lidhur me implementimin | §2.1 kolonat "Ku implementohet" / "Si verifikohet" | Skedarët dhe testet ekzistojnë | E PLOTË |

## 2.2 Projektimi i arkitekturës
| Kërkesa | Ku | Prova | Statusi |
|---|---|---|---|
| Ndarja në shtresa (ndërfaqe, logjikë, të dhëna) | `frontend/`, `backend/src/{routes,services,middleware}`, MySQL | §2.2 + diagrami | E PLOTË |
| Komponentët për marrje, validim, përpunim, ruajtje, paraqitje | `events.js`, `spark/pipeline/{transform,ml,sink}.py`, `AdminDashboard.jsx` | §2.2 tabela | E PLOTË |
| Rrjedha e të dhënave ndërmjet komponentëve | §2.2 "Rrjedha e të dhënave"; [MBROJTJA.md](MBROJTJA.md) §3 | Demonstruar në sistemin e ekzekutuar (ngjarje në Kafka, `processing_runs`) | E PLOTË |
| Arsyetimi teknik i arkitekturës gjatë mbrojtjes | §2.2 "Zgjedhja dhe arsyetimi"; MBROJTJA.md §5 | Dokument | E PLOTË (studenti duhet ta shpjegojë) |

## 2.3 Modelimi dhe menaxhimi i të dhënave
| Kërkesa | Ku | Prova | Statusi |
|---|---|---|---|
| Burimet e të dhënave dhe struktura | §2.3 "Burimi i të dhënave"; `database/generate-seed.js`, `database/research/*.json` | Dokument | E PLOTË |
| Entitete, atribute, çelësa primarë/të huaj, marrëdhënie | `database/schema.sql`; diagrami ER te §2.3 | Baza reale: 19 tabela, 12 çelësa të huaj, 0 rreshta jetimë | E PLOTË |
| Normalizimi dhe shmangia e redundancës | §2.3 "Normalizimi" | Dokument; denormalizim i vetëm i arsyetuar (`reservations.total_price`) | E PLOTË |
| Implementim në sistem real DBMS | MySQL 8.0 (Docker) | Sistemi punon me të | E PLOTË |
| Të dhëna testuese dhe operacionet CRUD | `database/seed.sql`, `docs/SQL-DEMO.sql`, testet API | CRUD në SQL: krijim, lexim, ndryshim, fshirje + kaskadë, të gjitha OK; testet API kalojnë | E PLOTË |
| Kufizimet e integritetit dhe validimi | `schema.sql`: 12 FK, 9 CHECK, UNIQUE, ENUM; `zod` në server | **15 / 15 inserte të pavlefshme u refuzuan** (provuar sot) | E PLOTË |
| "Të dhëna reale të lejuara, sintetike ose publike me burim të dokumentuar" | Sintetike: `generate-seed.js` (52 njoftime, të dokumentuara dhe të fshehura). Reale: `database/research/` (33 regjistrime, burimi, data) | Burimi, formati, vëllimi dhe përgatitja janë të dokumentuara. **Por:** leja e agjencive për njoftimet dhe fotot është `none` për të 33-at, ndërsa 10 janë publike | **E PJESSHME** (të dhënat sintetike: e plotë; të dhënat reale: pa leje) |

## 2.4 Implementimi i procesimit të të dhënave (Kafka, Spark)
| Kërkesa | Ku | Prova | Statusi |
|---|---|---|---|
| Marrja e të dhënave nga një ose më shumë burime | `backend/src/services/events.js`, `scripts/backfill-events.js` → Kafka `rental.events`; Spark me burimin Kafka | Tema ka 1 435 ngjarje (matur sot); Spark lexoi 1 084–1 339 në ekzekutimet e fundit | E PLOTË |
| Validimi dhe trajtimi i të pavlefshmeve, të paplotave, të përsëriturave | `spark/pipeline/transform.py` (`validate_events`, `deduplicate`) | Testet Spark 18 / 18; ekzekutim real: 55 të pavlefshme (me arsye), 411 dublikatë | E PLOTË |
| Filtrim, transformim, agregim, klasifikim, treguesit | `compute_statistics`, `ml.py` | Statistikat sipas qytetit, muajit, rezervimeve, lokacioneve, krahasimit; testet me vlera të llogaritura me dorë | E PLOTË |
| Ruajtja e rezultateve ose dërgimi te komponentët | `sink.py` → tabelat `analytics_*`, `processing_runs` (një transaksion) | Tabelat kanë rezultate; admin dashboard i lexon | E PLOTË |
| Demonstrimi me të dhëna testuese dhe rezultate konkrete | "Gjenero ngjarje test"; `kafka:test-events`; [TESTING.md](TESTING.md) "Pipeline end-to-end run" | Spark = SQL: Prishtina 7 / 467.14 €, Fushë Kosovë 3 / 253.33 €. Ngjarjet sintetike dhe njoftimet demo nuk hyjnë në statistika | E PLOTË |
| Kafka/Spark "duhet të përdoren në projekt" | `docker-compose.yml` (kafka, spark) | Të dy punojnë në Compose; Spark në mënyrë batch çdo ~60 s (kufizim i deklaruar, jo streaming) | E PLOTË |

## 2.5 API dhe integrimi
| Kërkesa | Ku | Prova | Statusi |
|---|---|---|---|
| API ose mekanizëm integrimi | `backend/src/routes/*.js` (42 rrugë) | Frontend + backend lidhur: 5 suite në shfletues kalojnë | E PLOTË |
| Operacionet, parametrat hyrës dhe daljet | [API.md](API.md) | **Të 42 rrugët ekzistojnë te API.md** (kontrolluar automatikisht) | E PLOTË |
| Formate të strukturuara (JSON) | Të gjitha përgjigjet JSON | Testet API | E PLOTË |
| Trajtimi i gabimeve, përgjigje të kuptueshme | `middleware/error.js`, `validate.js` | 400/401/403/404/409/413/429 të provuara | E PLOTË |
| Validimi i hyrjeve dhe kontrolli i qasjes | `zod` + `authenticate`/`requireRole` | Sondat live: anonimi 401, roli i gabuar 403, payload SQLi 400 | E PLOTË |
| API-të demonstrojnë komunikim funksional | `frontend/src/api.js` | `smoke`/`pages`/`features` kalojnë | E PLOTË |

## 2.6 Siguria dhe integriteti
| Kërkesa | Ku | Prova | Statusi |
|---|---|---|---|
| Validimi i hyrjeve në server | `zod` | Testet e payload-eve të pavlefshme | E PLOTË |
| Pyetje të parametrizuara (SQL injection) | I gjithë backend-i | Kontroll i kodit: asnjë SQL nuk ndërthur të dhëna kërkese; sonda live: `' OR 1=1 --` → 400, kërkim `DROP TABLE` → 0 rezultate, tabelat mbeten | E PLOTË |
| Kredencialet pa fjalëkalime/çelësa në kod | `.env` jashtë Git; `JWT_SECRET` i detyrueshëm; `secret.example.yaml` | `.env` nuk është i gjurmuar; historiku përmban vetëm vlera shembull | E PLOTË |
| Autentikim dhe autorizim sipas roleve | JWT, `requireRole` | Testet; sondat live (shih më lart); pronari i huaj 403 (test automatik) | E PLOTË |
| Kufizimi i qasjes sipas privilegjeve | Përdoruesi DB `rental_app` (`docker/mysql-grants.sql`) | Aplikacioni lidhet pa root; scripts e reja punojnë me të | E PLOTË |
| Trajtimi i sigurt i gabimeve | `middleware/error.js` | Asnjë stack trace te klienti; asnjë hash te përgjigjet | E PLOTË |
| Rate limit | `express-rate-limit` te `/auth` | **50 × 401 pastaj 5 × 429** (provuar sot) | E PLOTË |
| Kufizime të njohura | §2.6 (JWT pa revokim, limit për replikë, pa HTTPS lokal) | Të deklaruara hapur | E PLOTË |

## 2.7 Performanca, shkallëzueshmëria, besueshmëria
| Kërkesa | Ku | Prova | Statusi |
|---|---|---|---|
| Indekse kur justifikohen | 21 indekse dytësorë; `idx_apt_city_price` | `EXPLAIN`: `range` me indeks, `ALL` pa të | E PLOTË |
| Optimizim i së paku një pyetjeje | Kërkimi sipas qytetit + çmimit | **3.0–5.0 ms me indeks, 64–122 ms pa (≈ 20×)**, 100 000 rreshta, tri ekzekutime sot | E PLOTË |
| Matja e kohës së ekzekutimit | `npm run perf` | Shifrat sipër | E PLOTË |
| Identifikimi i pengesave | §2.7 tabela "Pengesat" | Dokument | E PLOTË |
| Kufizimi i sistemit dhe shkallëzimi | §2.7 "Shkallëzimi" | Dokument | E PLOTË |
| "Të deklarohet shkallëzueshmëria me prova ose matje" | Matja në Kubernetes (dhjetor 2026): 1 655 → 2 353 kërkesa/s; matja në Compose sot: 412–530 kërkesa/s për një backend | Matja e dhjetorit nuk riprodhohet sot (kompjuteri sot është më i ngadaltë; edhe `/health` jep vetëm 1 118 kërkesa/s); matja me dy replika nuk u përsërit pa cluster | **E PJESSHME** |

## 2.8 Testimi dhe verifikimi
| Kërkesa | Ku | Prova | Statusi |
|---|---|---|---|
| Raste me hyrje, rezultat të pritur dhe të marrë | [DOKUMENTIMI.md](DOKUMENTIMI.md) §2.8: 33 raste | Të ekzekutuara; shumica janë edhe teste automatike | E PLOTË |
| Funksionalitetet kryesore | `backend/tests` (112), `spark/tests` (18), `frontend` (17), 5 suite shfletuesi (231 kontrolle) | Backend 111 + 1 i anashkaluar; Spark 18/18; frontend 17/17; shfletuesi 14+21+48+82+66, të gjitha kalojnë | E PLOTË |
| Të dhëna të pavlefshme dhe raste kufitare | Testet e payload-eve, datave, kufijve; Spark me JSON të dëmtuar, çmim negativ | Kalojnë | E PLOTË |
| Ruajtje, lexim, ndryshim, fshirje | `apartments.test.js` dhe SQL direkt | Kalojnë | E PLOTË |
| Testimi i API-ve | `backend/tests/*.test.js` | Kalojnë | E PLOTË |
| Gabimet e gjetura dhe trajtimi | [TESTING.md](TESTING.md) "Defects found" | 17 gabime të regjistruara me korrigjimin e secilit (ndër to gabimet e gjetura gjatë kontrolleve të fundit: statistikat Spark me të dhëna demo, gara e kopjimit të fotove, gabimi i hartës Leaflet) | E PLOTË |
| Evidenca e testimit | [TESTING.md](TESTING.md) | Rezultate të dateuara | E PLOTË |
| Test integrimi me Kafka | `kafka.test.js` | 4/4 me brokerin real; në ekzekutimin normal anashkalohet (kërkon `KAFKA_INTEGRATION=true`) | E PLOTË |

## 2.9 Analitika, raportimi, vizualizimi dhe ML
| Kërkesa | Ku | Prova | Statusi |
|---|---|---|---|
| Raporte, statistika, treguesit | `routes/analytics.js`, `AdminDashboard.jsx` | `smoke` kontrollon KPI-të dhe seksionin Kafka→Spark | E PLOTË |
| Filtra dhe agregime | SQL dhe Spark | Statistika sipas qytetit, muajit, dhomave | E PLOTË |
| Paraqitje vizuale (tabela, grafikë, panele) | Admin dashboard | Kontrolluar në shfletues | E PLOTË |
| Shpjegimi i kuptimit dhe kufizimeve | §2.9 | Dokument | E PLOTË |
| Modele ML/parashikim "duhet të përfshihen" | `spark/pipeline/ml.py`; `GET /analytics/price-estimate`; forma e pronarit | Trajnim real: RMSE 145.4 € (baza 220.4 €), R² 0.53, 42 trajnim / 13 test; ekstrapolimi refuzohet (300 m² → arsye); 403 për qiramarrësin; teste Spark me rregull çmimi të njohur (R² > 0.99) | **E PLOTË** (e implementuar dhe e shpjegueshme); **saktësia është e moderuar**: modeli mëson kryesisht nga të dhëna sintetike dhe është vetëm orientues |

## 2.10 Vendosja, konfigurimi dhe automatizimi
| Kërkesa | Ku | Prova | Statusi |
|---|---|---|---|
| Kodi në strukturë të qartë | `backend/ frontend/ spark/ database/ docker/ k8s/ docs/ .github/` | Pema e projektit | E PLOTË |
| Teknologjitë, versionet, varësitë | §2.10 tabela; `package.json`, `requirements.txt` | `npm audit --omit=dev`: 0 dobësi (backend dhe frontend) | E PLOTË |
| Demonstrimi i ekzekutimit në mjedis zhvillimi/testimi | `docker compose up -d --build` | Gjashtë shërbime Up; **instalim i ri i provuar në bazë të pastër** (seksioni "Fresh install") | E PLOTË |
| Git | Repo me historik | Përdoret | E PLOTË |
| Docker | `docker-compose.yml`, `*/Dockerfile` | Funksionon | E PLOTË |
| CI/CD (kërkesë universale) | `.github/workflows/ci.yml` (backend me MySQL+Kafka, Spark, frontend me teste dhe audit, validim Kubernetes, build Docker); `cd.yml` (publikim imazhesh në GHCR me etiketë ose manualisht) | Të dyja janë YAML të vlefshme; komandat e CI u ekzekutuan lokalisht me sukses; **nuk u pa asnjë ekzekutim në GitHub**; `cd.yml` është shtuar sot dhe nuk është ekzekutuar kurrë | **E PJESSHME** |
| Kubernetes (kërkesë universale) | `k8s/*.yaml` | 15/15 burime të vlefshme me kubeconform (1.30); u vendos realisht në dhjetor 2026; **nuk u vendos sot** (nuk ka cluster) | **E PJESSHME** |

## 3. Kërkesat për dorëzim
| Kërkesa | Ku | Prova | Statusi |
|---|---|---|---|
| Kodi burimor | Repo | Ndërtohet dhe testohet | E PLOTË |
| Prezantimi (problemi, zgjidhja, teknologjitë, rezultatet, kufizimet) | `docs/SYSTEM-REAL-ESTATE-prezantimi.pptx` dhe `.pdf` (14 sllajde) | Përditësuar sot me emrin, numrat, matjet dhe pamjet aktuale; çdo sllajd u rendërua dhe u kontrollua | E PLOTË |
| Komponentët në përputhje me njëri-tjetrin; kodi dhe demonstrimi pasqyrojnë të njëjtin sistem | README, DOKUMENTIMI, TESTING, prezantimi | Numrat (112/18/17/231 teste, 12 FK, 9 CHECK, matjet) janë përditësuar me rezultatet e ekzekutuara | E PLOTË |
| Afati: 08.01.2027, dorëzon vetëm një anëtar | — | — | Veprim i studentit |

## 5. Mbrojtja praktike
| Kërkesa | Ku | Prova | Statusi |
|---|---|---|---|
| Ekzekutimi i sistemit dhe funksionet kryesore | [MBROJTJA.md](MBROJTJA.md) §1–2 | Rrjedha e demonstrimit dhe komandat janë provuar | E PLOTË |
| Rrjedha e të dhënave nga burimi te rezultati | MBROJTJA.md §3 | Komanda Kafka dhe pyetjet SQL të provuara | E PLOTË |
| Funksionimi i bazës dhe mekanizmave të përpunimit | `docs/SQL-DEMO.sql` (emrat e kufizimeve kontrolluar në bazë) | OK | E PLOTË |
| Rezultatet e disa rasteve të testimit | TESTING.md; `npm test` | OK | E PLOTË |
| Një vendim teknik me arsyetim | MBROJTJA.md §5 | OK | E PLOTË |
| Njohja e kodit dhe kontributi individual | — | Nuk mund të verifikohet nga skedarët | **Veprim i studentit** |
| Ndryshime të vogla gjatë mbrojtjes | MBROJTJA.md §4 (vendet e saktë të ndryshimit) | Udhëzuesi ekziston | E PLOTË (përgatitja) |

## 6. Parimet akademike
| Kërkesa | Ku | Prova | Statusi |
|---|---|---|---|
| Burimet e jashtme, bibliotekat, të dhënat të njohura | `package.json`, `requirements.txt`; burimet e njoftimeve te `listing_sources` | Të dokumentuara; harta përdor OpenStreetMap | E PLOTË |
| Përdorimi i mjeteve të AI sipas udhëzimeve të lëndës | — | Nuk kontrollohet nga projekti | **Veprim i studentit**: të konfirmohet me mësimdhënësin |
| Rezultatet eksperimentale reale, të verifikueshme, jo të fabrikuara | TESTING.md | Çdo matje ka datë dhe komandë; matjet që nuk riprodhohen janë shënuar si të tilla | E PLOTË |
| Kontributet e të tjerëve të dokumentuara | — | Nuk kontrollohet nga projekti | **Veprim i studentit** |
