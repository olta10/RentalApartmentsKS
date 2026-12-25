# Verifikimi i 32 pronave – dokument shqyrtimi

Dokument pune për shqyrtim personal para kontaktimit të agjencive. Nuk publikon asgjë dhe nuk ndryshon asnjë rekord. Fotografitë nuk janë të kopjuara ose të ruajtura këtu: shfaqen drejtpërdrejt nga adresat origjinale të agjencive, kështu që shfaqen vetëm kur ato adresa janë të aksesueshme.

Të dhënat e pronave vijnë nga hulumtimi i ruajtur në `database/research/*.json` (kontrolluar më 2026-12-24 dhe 2026-12-25). Adresat e fotove u lexuan nga HTML-ja e papërpunuar e faqes origjinale të çdo njoftimi më 2026-12-25. Skedarët e imazheve nuk u ruajtën; u kontrolluan vetëm me kërkesa HEAD (status, lloj, madhësi) dhe u ngarkuan përkohësisht në një shfletues vetëm për të provuar se shfaqen.

## Si ta lexosh statusin

| Nivel | Kuptimi | Gjendja për të 32 pronat |
|---|---|---|
| Gjetur në njoftimin origjinal | Çmimi, qyteti, lagjja, sipërfaqja, dhomat dhe banjot janë të shkruara në faqen e burimit | Po, për të 32 |
| Verifikuar në mënyrë të pavarur | Konfirmim njerëzor, jashtë faqes së burimit | Jo, për asnjë |
| Disponueshmëria e konfirmuar | Konfirmuar nga agjencia ose pronari | Jo, për asnjë |
| Leja për ripërdorim të fotove | Leje me shkrim | Jo, për asnjë |
| Foto të shfaqura në galerinë origjinale | Fotot lexohen nga galeria e faqes së njoftimit | Po, për të 32 |
| URL e fotos e aksesueshme | HTTP 200 me lloj image/* | Po, për të 299 URL-të |
| Parapamja e shfaqur | Fotoja u ngarkua dhe u vizatua në shfletues | Po, për të 299 |
| Në pritje të konfirmimit | Gjithçka e mësipërme që është "Jo" | Të 32 |

Faqet e burimit nuk tregojnë kur është konfirmuar disponueshmëria; "Available" ose "Me Qira" në faqe nuk llogaritet si konfirmim.

## Pajtimi i të dhënave (shkurt)

Të pritura: 32 pronë unike. Në JSON gjenden 32 (ASR Real Estate 2, DIRA Real Estate 9, Domino Real Estate 11, EA Real Estate 1, Topia Real Estate 9), në bazën e të dhënave 32 rreshta në `listing_sources`. ID-të dhe URL-të janë të gjitha unike. Shih përmbledhjen e plotë në fund.

## Tabela krahasuese

| ID | Agjencia | Çmimi mujor | Qyteti | Lagjja | m² | Dhoma gjumi | Banjo | Statusi i verifikimit |
|---|---|---|---|---|---|---|---|---|
| [ASR-145](#asr-145) | ASR Real Estate | 400 € | Prishtina | Kalabria (Emshir) | 68 | 2 | 1 | Vetëm nga burimi; pa verifikim të pavarur; disponueshmëria dhe fotot në pritje |
| [ASR-3528](#asr-3528) | ASR Real Estate | 350 € | Prishtina | Prishtina e Re | 65 | 1 | 1 | Vetëm nga burimi; pa verifikim të pavarur; disponueshmëria dhe fotot në pritje |
| [DIRA-18593](#dira-18593) | DIRA Real Estate | 350 € | Prishtina | Dardania | 45 | 1 | 1 | Vetëm nga burimi; pa verifikim të pavarur; disponueshmëria dhe fotot në pritje |
| [DIRA-22573](#dira-22573) | DIRA Real Estate | 350 € | Prishtina | Lagjja e Muhaxherëve | 55 | 1 | 1 | Vetëm nga burimi; pa verifikim të pavarur; disponueshmëria dhe fotot në pritje |
| [DIRA-80801](#dira-80801) | DIRA Real Estate | 250 € | Fushë Kosovë | Fushë Kosovë | 86 | 2 | 1 | Vetëm nga burimi; pa verifikim të pavarur; disponueshmëria dhe fotot në pritje |
| [DIRA-00944](#dira-00944) | DIRA Real Estate | 450 € | Prishtina | Mati 1 | 83 | 2 | 1 | Vetëm nga burimi; pa verifikim të pavarur; disponueshmëria dhe fotot në pritje |
| [DIRA-00259](#dira-00259) | DIRA Real Estate | 320 € | Prishtina | Mati 2 | 75 | 2 | 1 | Vetëm nga burimi; pa verifikim të pavarur; disponueshmëria dhe fotot në pritje |
| [DIRA-92169](#dira-92169) | DIRA Real Estate | 1100 € | Prishtina | Veternik | 136 | 3 | 2 | Vetëm nga burimi; pa verifikim të pavarur; disponueshmëria dhe fotot në pritje |
| [DIRA-94145](#dira-94145) | DIRA Real Estate | 240 € | Fushë Kosovë | Fushë Kosovë | 75 | 2 | 1 | Vetëm nga burimi; pa verifikim të pavarur; disponueshmëria dhe fotot në pritje |
| [DIRA-41258](#dira-41258) | DIRA Real Estate | 270 € | Fushë Kosovë | Fushë Kosovë | 94 | 2 | 1 | Vetëm nga burimi; pa verifikim të pavarur; disponueshmëria dhe fotot në pritje |
| [DIRA-64461](#dira-64461) | DIRA Real Estate | 350 € | Prishtina | Tophane | 55 | 1 | 1 | Vetëm nga burimi; pa verifikim të pavarur; disponueshmëria dhe fotot në pritje |
| [DOM-960](#dom-960) | Domino Real Estate | 1500 € | Prishtina | Qendresa Home | 200 | 3 | 2 | Vetëm nga burimi; pa verifikim të pavarur; disponueshmëria dhe fotot në pritje |
| [DOM-959](#dom-959) | Domino Real Estate | 800 € | Prishtina | Ulpianë | 68 | 1 | 1 | Vetëm nga burimi; pa verifikim të pavarur; disponueshmëria dhe fotot në pritje |
| [DOM-958](#dom-958) | Domino Real Estate | 800 € | Prishtina | Prishtina e Re | 130 | 3 | 3 | Vetëm nga burimi; pa verifikim të pavarur; disponueshmëria dhe fotot në pritje |
| [DOM-955](#dom-955) | Domino Real Estate | 1000 € | Prishtina | Lakrishtë | 119 | 3 | 1 | Vetëm nga burimi; pa verifikim të pavarur; disponueshmëria dhe fotot në pritje |
| [DOM-954](#dom-954) | Domino Real Estate | 1050 € | Prishtina | Aktash | 110 | 3 | 2 | Vetëm nga burimi; pa verifikim të pavarur; disponueshmëria dhe fotot në pritje |
| [DOM-951](#dom-951) | Domino Real Estate | 800 € | Prishtina | Arbëri | 85 | 2 | 1 | Vetëm nga burimi; pa verifikim të pavarur; disponueshmëria dhe fotot në pritje |
| [DOM-320](#dom-320) | Domino Real Estate | 400 € | Prishtina | Dardania | 61 | 2 | 2 | Vetëm nga burimi; pa verifikim të pavarur; disponueshmëria dhe fotot në pritje |
| [DOM-556](#dom-556) | Domino Real Estate | 400 € | Prishtina | Emshir | 85 | 2 | 1 | Vetëm nga burimi; pa verifikim të pavarur; disponueshmëria dhe fotot në pritje |
| [DOM-445](#dom-445) | Domino Real Estate | 400 € | Prishtina | Dragodan | 95 | 2 | 1 | Vetëm nga burimi; pa verifikim të pavarur; disponueshmëria dhe fotot në pritje |
| [DOM-567](#dom-567) | Domino Real Estate | 700 € | Prishtina | Lakrishtë | 92 | 3 | 1 | Vetëm nga burimi; pa verifikim të pavarur; disponueshmëria dhe fotot në pritje |
| [DOM-485](#dom-485) | Domino Real Estate | 750 € | Prishtina | Lakrishtë | 98 | 2 | 1 | Vetëm nga burimi; pa verifikim të pavarur; disponueshmëria dhe fotot në pritje |
| [EA-18452](#ea-18452) | EA Real Estate | 500 € | Prishtina | Qafa | 120 | 3 | 1 | Vetëm nga burimi; pa verifikim të pavarur; disponueshmëria dhe fotot në pritje |
| [TOP-80937](#top-80937) | Topia Real Estate | 380 € | Prishtina | Mati 1 | 67 | 1 | 1 | Vetëm nga burimi; pa verifikim të pavarur; disponueshmëria dhe fotot në pritje |
| [TOP-80834](#top-80834) | Topia Real Estate | 300 € | Prishtina | Bregu i Diellit | 50 | 1 | 1 | Vetëm nga burimi; pa verifikim të pavarur; disponueshmëria dhe fotot në pritje |
| [TOP-80613](#top-80613) | Topia Real Estate | 600 € | Prishtina | Mati 1 | 84 | 2 | 1 | Vetëm nga burimi; pa verifikim të pavarur; disponueshmëria dhe fotot në pritje |
| [TOP-80589](#top-80589) | Topia Real Estate | 400 € | Prishtina | Mati 1 | 64 | 1 | 1 | Vetëm nga burimi; pa verifikim të pavarur; disponueshmëria dhe fotot në pritje |
| [TOP-80587](#top-80587) | Topia Real Estate | 500 € | Prishtina | Kalabria (Emshir) | 120 | 3 | 1 | Vetëm nga burimi; pa verifikim të pavarur; disponueshmëria dhe fotot në pritje |
| [TOP-78494](#top-78494) | Topia Real Estate | 450 € | Prishtina | Lagjja e Muhaxherëve | 60 | 1 | 1 | Vetëm nga burimi; pa verifikim të pavarur; disponueshmëria dhe fotot në pritje |
| [TOP-69595](#top-69595) | Topia Real Estate | 500 € | Prishtina | Tophane | 60 | 1 | 1 | Vetëm nga burimi; pa verifikim të pavarur; disponueshmëria dhe fotot në pritje |
| [TOP-30131](#top-30131) | Topia Real Estate | 900 € | Prishtina | Qafa | 100 | 2 | 2 | Vetëm nga burimi; pa verifikim të pavarur; disponueshmëria dhe fotot në pritje |
| [TOP-27982](#top-27982) | Topia Real Estate | 1100 € | Prishtina | Arbëria (Dragodan) | 170 | 3 | 2 | Vetëm nga burimi; pa verifikim të pavarur; disponueshmëria dhe fotot në pritje |

## Pronat

### ASR-145
<a id="asr-145"></a>

**Banesë me 2 dhoma gjumi në Kalabria (Emshir), Prishtina** · ASR Real Estate

| Fusha | Vlera |
|---|---|
| ID e referencës | ASR-145 (ID në bazën e të dhënave: 89) |
| Agjencia | ASR Real Estate |
| Titulli i ruajtur | Banesë me 2 dhoma gjumi në Kalabria (Emshir), Prishtina |
| Titulli origjinal | sipas URL-së: "leshohet banesa me qera ne lagjen emshir 3" |
| Çmimi mujor | 400 € (per month) |
| Qyteti | Prishtina |
| Lagjja | Kalabria (Emshir) |
| Rruga | nuk shënohet |
| Sipërfaqja | 68 m² |
| Dhoma gjumi | 2 |
| Banjo | 1 |
| Mobilimi | Po |
| Kati | 6 |
| Ngrohja | Termokos |
| Parkimi | nuk shënohet |
| Pajisje të tjera nga burimi | ashensor, ballkone |
| Përshkrimi i ruajtur | Banesë 68 m² me 2 dhoma gjumi dhe 1 banjo në katin 6, e mobiluar, ngrohje: Termokos, ashensor, ballkone. (përmbledhje e fakteve nga burimi, jo tekst i kopjuar) |
| Disponueshmëria sipas burimit | not stated |
| Data e njoftimit sipas burimit | përditësuar 2026-12-23 |
| Lidhja origjinale | https://asr-ks.com/prona/leshohet-banesa-me-qera-ne-lagjen-emshir-3/ |
| Kontrolluar së fundi | 2026-12-25 |
| Të pasigurta (sipas hulumtimit) | streetAddress, availability, photoPermission |
| Shënime | Të dhënat lexuar nga faqja e njoftimit më 2026-12-25. Faqja nuk shënon disponueshmërinë e konfirmuar; leja për fotografi nuk ekziston. |
| Statusi në sistem | pending, jo e disponueshme, jo demo, nuk është publikuar |
| Gjetur në burim | Po |
| Verifikuar pavarësisht | Jo (details_verified=0) |
| Disponueshmëria e konfirmuar | Jo (availability_confirmed=0) |
| Leja për foto | Jo (photos_permission=none) |
| Leja për publikim | Jo (listing_permission=none) |

#### Galeria e fotove: ASR-145

Galeria origjinale: https://asr-ks.com/prona/leshohet-banesa-me-qera-ne-lagjen-emshir-3/

| Niveli | Gjendja |
|---|---|
| Shfaqur në galerinë origjinale të njoftimit | Po: 20 foto të lexuara nga HTML-ja e faqes së këtij njoftimi më 2026-12-25 (numri sipas hulumtimit: 20) |
| URL e fotos e aksesueshme | 20 nga 20 (HTTP 200, lloji image/*) |
| Parapamja e shfaqur | Po: 20 nga 20 u ngarkuan dhe u vizatuan në një shfletues (Edge, pa referues) |
| Pronësia ose leja për ripërdorim | Jo e konfirmuar; nuk ka dëshmi |
| Verifikim i pavarur i fotove | Jo |

Faqja liston 20 foto. Tre emra skedarësh (23-11-23-749, 23-11-24-504, 23-11-25-024) shfaqen dy herë, në dosjet `2022/01` dhe `2026/11`, por me madhësi skedari të ndryshme (p.sh. 145832 kundrejt 145377 bajt), pra nuk janë identikë bajt për bajt; me gjasë janë i njëjti kuadër i ngarkuar dy herë dhe ripërpunuar. Nuk i krahasova piksel për piksel pa i shkarkuar. Galeria kryesore më poshtë tregon 17 foto të dallueshme sipas emrit; 3 kopjet e dosjes `2022/01` janë treguar veçmas.

Fotot e ASR-145 (17 + 3 kopje të mundshme më poshtë), në rendin e galerisë origjinale:

![ASR-145 foto 4](https://asr-ks.com/wp-content/uploads/2022/01/viber_image_2026-10-16_23-11-25-411-1170x785.jpg?v=1792185257)
![ASR-145 foto 5](https://asr-ks.com/wp-content/uploads/2026/11/viber_image_2026-10-16_23-11-23-749-1170x785.jpg?v=1794916794)
![ASR-145 foto 6](https://asr-ks.com/wp-content/uploads/2026/11/viber_image_2026-10-16_23-11-24-504-1170x785.jpg?v=1794916796)
![ASR-145 foto 7](https://asr-ks.com/wp-content/uploads/2026/11/viber_image_2026-10-16_23-11-25-024-1170x785.jpg?v=1794916797)
![ASR-145 foto 8](https://asr-ks.com/wp-content/uploads/2026/11/viber_image_2026-10-16_23-11-25-328-1170x785.jpg?v=1794916802)
![ASR-145 foto 9](https://asr-ks.com/wp-content/uploads/2026/11/viber_image_2026-11-17_12-56-54-481-1170x785.jpg?v=1794916813)
![ASR-145 foto 10](https://asr-ks.com/wp-content/uploads/2026/11/viber_image_2026-11-17_12-56-54-681-1170x785.jpg?v=1794916818)
![ASR-145 foto 11](https://asr-ks.com/wp-content/uploads/2026/11/viber_image_2026-11-17_12-56-54-869-1170x785.jpg?v=1794916822)
![ASR-145 foto 12](https://asr-ks.com/wp-content/uploads/2026/11/viber_image_2026-11-17_12-56-55-057-1170x785.jpg?v=1794916827)
![ASR-145 foto 13](https://asr-ks.com/wp-content/uploads/2026/11/viber_image_2026-11-17_12-56-55-286-1170x785.jpg?v=1794916831)
![ASR-145 foto 14](https://asr-ks.com/wp-content/uploads/2026/11/viber_image_2026-11-17_12-56-55-489-1170x785.jpg?v=1794916835)
![ASR-145 foto 15](https://asr-ks.com/wp-content/uploads/2026/11/viber_image_2026-11-17_12-56-55-681-1170x785.jpg?v=1794916839)
![ASR-145 foto 16](https://asr-ks.com/wp-content/uploads/2026/11/viber_image_2026-11-17_12-56-55-880-1170x785.jpg?v=1794916844)
![ASR-145 foto 17](https://asr-ks.com/wp-content/uploads/2026/11/viber_image_2026-11-17_12-56-56-097-1170x785.jpg?v=1794916847)
![ASR-145 foto 18](https://asr-ks.com/wp-content/uploads/2026/11/viber_image_2026-11-17_12-56-56-307-1170x785.jpg?v=1794916851)
![ASR-145 foto 19](https://asr-ks.com/wp-content/uploads/2026/11/viber_image_2026-11-17_12-56-56-509-1170x785.jpg?v=1794916856)
![ASR-145 foto 20](https://asr-ks.com/wp-content/uploads/2026/11/viber_image_2026-11-17_12-56-56-727-1170x785.jpg?v=1794916860)

Kopje të mundshme (dosja `2022/01`, të njëjtët emra skedarësh me ato të `2026/11`):

![ASR-145 foto 1](https://asr-ks.com/wp-content/uploads/2022/01/viber_image_2026-10-16_23-11-23-749-1170x785.jpg?v=1792185230)
![ASR-145 foto 2](https://asr-ks.com/wp-content/uploads/2022/01/viber_image_2026-10-16_23-11-24-504-1170x785.jpg?v=1792185236)
![ASR-145 foto 3](https://asr-ks.com/wp-content/uploads/2022/01/viber_image_2026-10-16_23-11-25-024-1170x785.jpg?v=1792185241)

<details><summary>URL-të e fotove (të drejtpërdrejta)</summary>

| # | URL origjinale | HTTP | Lloji | Madhësia (bajt) |
|---|---|---|---|---|
| 1 | https://asr-ks.com/wp-content/uploads/2022/01/viber_image_2026-10-16_23-11-23-749-1170x785.jpg?v=1792185230 | 200 | image/jpeg | 145832 |
| 2 | https://asr-ks.com/wp-content/uploads/2022/01/viber_image_2026-10-16_23-11-24-504-1170x785.jpg?v=1792185236 | 200 | image/jpeg | 79351 |
| 3 | https://asr-ks.com/wp-content/uploads/2022/01/viber_image_2026-10-16_23-11-25-024-1170x785.jpg?v=1792185241 | 200 | image/jpeg | 106200 |
| 4 | https://asr-ks.com/wp-content/uploads/2022/01/viber_image_2026-10-16_23-11-25-411-1170x785.jpg?v=1792185257 | 200 | image/jpeg | 193102 |
| 5 | https://asr-ks.com/wp-content/uploads/2026/11/viber_image_2026-10-16_23-11-23-749-1170x785.jpg?v=1794916794 | 200 | image/jpeg | 145377 |
| 6 | https://asr-ks.com/wp-content/uploads/2026/11/viber_image_2026-10-16_23-11-24-504-1170x785.jpg?v=1794916796 | 200 | image/jpeg | 82389 |
| 7 | https://asr-ks.com/wp-content/uploads/2026/11/viber_image_2026-10-16_23-11-25-024-1170x785.jpg?v=1794916797 | 200 | image/jpeg | 110393 |
| 8 | https://asr-ks.com/wp-content/uploads/2026/11/viber_image_2026-10-16_23-11-25-328-1170x785.jpg?v=1794916802 | 200 | image/jpeg | 95407 |
| 9 | https://asr-ks.com/wp-content/uploads/2026/11/viber_image_2026-11-17_12-56-54-481-1170x785.jpg?v=1794916813 | 200 | image/jpeg | 75548 |
| 10 | https://asr-ks.com/wp-content/uploads/2026/11/viber_image_2026-11-17_12-56-54-681-1170x785.jpg?v=1794916818 | 200 | image/jpeg | 71701 |
| 11 | https://asr-ks.com/wp-content/uploads/2026/11/viber_image_2026-11-17_12-56-54-869-1170x785.jpg?v=1794916822 | 200 | image/jpeg | 62265 |
| 12 | https://asr-ks.com/wp-content/uploads/2026/11/viber_image_2026-11-17_12-56-55-057-1170x785.jpg?v=1794916827 | 200 | image/jpeg | 93054 |
| 13 | https://asr-ks.com/wp-content/uploads/2026/11/viber_image_2026-11-17_12-56-55-286-1170x785.jpg?v=1794916831 | 200 | image/jpeg | 73996 |
| 14 | https://asr-ks.com/wp-content/uploads/2026/11/viber_image_2026-11-17_12-56-55-489-1170x785.jpg?v=1794916835 | 200 | image/jpeg | 95222 |
| 15 | https://asr-ks.com/wp-content/uploads/2026/11/viber_image_2026-11-17_12-56-55-681-1170x785.jpg?v=1794916839 | 200 | image/jpeg | 89375 |
| 16 | https://asr-ks.com/wp-content/uploads/2026/11/viber_image_2026-11-17_12-56-55-880-1170x785.jpg?v=1794916844 | 200 | image/jpeg | 88063 |
| 17 | https://asr-ks.com/wp-content/uploads/2026/11/viber_image_2026-11-17_12-56-56-097-1170x785.jpg?v=1794916847 | 200 | image/jpeg | 70418 |
| 18 | https://asr-ks.com/wp-content/uploads/2026/11/viber_image_2026-11-17_12-56-56-307-1170x785.jpg?v=1794916851 | 200 | image/jpeg | 79550 |
| 19 | https://asr-ks.com/wp-content/uploads/2026/11/viber_image_2026-11-17_12-56-56-509-1170x785.jpg?v=1794916856 | 200 | image/jpeg | 71245 |
| 20 | https://asr-ks.com/wp-content/uploads/2026/11/viber_image_2026-11-17_12-56-56-727-1170x785.jpg?v=1794916860 | 200 | image/jpeg | 102426 |

</details>

### ASR-3528
<a id="asr-3528"></a>

**Banesë me 1 dhomë gjumi në Prishtina e Re, Prishtina** · ASR Real Estate

| Fusha | Vlera |
|---|---|
| ID e referencës | ASR-3528 (ID në bazën e të dhënave: 90) |
| Agjencia | ASR Real Estate |
| Titulli i ruajtur | Banesë me 1 dhomë gjumi në Prishtina e Re, Prishtina |
| Titulli origjinal | sipas URL-së: "id3528 banese me qira ne lagjen prishtina e re" |
| Çmimi mujor | 350 € (not printed on the listing page) |
| Qyteti | Prishtina |
| Lagjja | Prishtina e Re |
| Rruga | Rr. Holger Petersen |
| Sipërfaqja | 65 m² |
| Dhoma gjumi | 1 |
| Banjo | 1 |
| Mobilimi | Po |
| Kati | 3 |
| Ngrohja | nuk shënohet |
| Parkimi | vend parkimi në ndërtesë |
| Pajisje të tjera nga burimi | ashensor, ballkon |
| Përshkrimi i ruajtur | Banesë 65 m² me 1 dhomë gjumi dhe 1 banjo në katin 3, e mobiluar, ashensor, ballkon, vend parkimi në ndërtesë. (përmbledhje e fakteve nga burimi, jo tekst i kopjuar) |
| Disponueshmëria sipas burimit | not stated |
| Data e njoftimit sipas burimit | përditësuar 2026-12-21 |
| Lidhja origjinale | https://asr-ks.com/prona/id3528-banese-me-qira-ne-lagjen-prishtina-e-re/ |
| Kontrolluar së fundi | 2026-12-25 |
| Të pasigurta (sipas hulumtimit) | streetAddress, availability, photoPermission, heating, pricePeriod |
| Shënime | Të dhënat lexuar nga faqja e njoftimit më 2026-12-25. Faqja nuk shënon disponueshmërinë e konfirmuar; leja për fotografi nuk ekziston. |
| Statusi në sistem | pending, jo e disponueshme, jo demo, nuk është publikuar |
| Gjetur në burim | Po |
| Verifikuar pavarësisht | Jo (details_verified=0) |
| Disponueshmëria e konfirmuar | Jo (availability_confirmed=0) |
| Leja për foto | Jo (photos_permission=none) |
| Leja për publikim | Jo (listing_permission=none) |

#### Galeria e fotove: ASR-3528

Galeria origjinale: https://asr-ks.com/prona/id3528-banese-me-qira-ne-lagjen-prishtina-e-re/

| Niveli | Gjendja |
|---|---|
| Shfaqur në galerinë origjinale të njoftimit | Po: 7 foto të lexuara nga HTML-ja e faqes së këtij njoftimi më 2026-12-25 (numri sipas hulumtimit: 7) |
| URL e fotos e aksesueshme | 7 nga 7 (HTTP 200, lloji image/*) |
| Parapamja e shfaqur | Po: 7 nga 7 u ngarkuan dhe u vizatuan në një shfletues (Edge, pa referues) |
| Pronësia ose leja për ripërdorim | Jo e konfirmuar; nuk ka dëshmi |
| Verifikim i pavarur i fotove | Jo |

Fotot e ASR-3528 (7), në rendin e galerisë origjinale:

![ASR-3528 foto 1](https://asr-ks.com/wp-content/uploads/2025/03/viber_image_2025-03-14_13-39-50-157-1170x785.jpg?v=1741957620)
![ASR-3528 foto 2](https://asr-ks.com/wp-content/uploads/2025/03/viber_image_2025-03-14_13-39-50-406-1170x785.jpg?v=1741957622)
![ASR-3528 foto 3](https://asr-ks.com/wp-content/uploads/2025/03/viber_image_2025-03-14_13-39-50-618-1170x785.jpg?v=1741957625)
![ASR-3528 foto 4](https://asr-ks.com/wp-content/uploads/2025/03/viber_image_2025-03-14_13-39-50-851-1170x785.jpg?v=1741957628)
![ASR-3528 foto 5](https://asr-ks.com/wp-content/uploads/2025/03/viber_image_2025-03-14_13-39-51-073-1170x785.jpg?v=1741957631)
![ASR-3528 foto 6](https://asr-ks.com/wp-content/uploads/2025/03/viber_image_2025-03-14_13-39-51-280-1170x785.jpg?v=1741957634)
![ASR-3528 foto 7](https://asr-ks.com/wp-content/uploads/2025/03/viber_image_2025-03-14_13-39-51-489-1170x785.jpg?v=1741957637)

<details><summary>URL-të e fotove (të drejtpërdrejta)</summary>

| # | URL origjinale | HTTP | Lloji | Madhësia (bajt) |
|---|---|---|---|---|
| 1 | https://asr-ks.com/wp-content/uploads/2025/03/viber_image_2025-03-14_13-39-50-157-1170x785.jpg?v=1741957620 | 200 | image/jpeg | 76892 |
| 2 | https://asr-ks.com/wp-content/uploads/2025/03/viber_image_2025-03-14_13-39-50-406-1170x785.jpg?v=1741957622 | 200 | image/jpeg | 93914 |
| 3 | https://asr-ks.com/wp-content/uploads/2025/03/viber_image_2025-03-14_13-39-50-618-1170x785.jpg?v=1741957625 | 200 | image/jpeg | 69119 |
| 4 | https://asr-ks.com/wp-content/uploads/2025/03/viber_image_2025-03-14_13-39-50-851-1170x785.jpg?v=1741957628 | 200 | image/jpeg | 89531 |
| 5 | https://asr-ks.com/wp-content/uploads/2025/03/viber_image_2025-03-14_13-39-51-073-1170x785.jpg?v=1741957631 | 200 | image/jpeg | 101733 |
| 6 | https://asr-ks.com/wp-content/uploads/2025/03/viber_image_2025-03-14_13-39-51-280-1170x785.jpg?v=1741957634 | 200 | image/jpeg | 109593 |
| 7 | https://asr-ks.com/wp-content/uploads/2025/03/viber_image_2025-03-14_13-39-51-489-1170x785.jpg?v=1741957637 | 200 | image/jpeg | 66091 |

</details>

### DIRA-18593
<a id="dira-18593"></a>

**Banesë me 1 dhomë gjumi në Dardania, Prishtina** · DIRA Real Estate

| Fusha | Vlera |
|---|---|
| ID e referencës | DIRA-18593 (ID në bazën e të dhënave: 91) |
| Agjencia | DIRA Real Estate |
| Titulli i ruajtur | Banesë me 1 dhomë gjumi në Dardania, Prishtina |
| Titulli origjinal | nuk u regjistrua gjatë hulumtimit; hape lidhjen për ta parë |
| Çmimi mujor | 350 € (per month) |
| Qyteti | Prishtina |
| Lagjja | Dardania |
| Rruga | nuk shënohet |
| Sipërfaqja | 45 m² |
| Dhoma gjumi | 1 |
| Banjo | 1 |
| Mobilimi | Nuk dihet |
| Kati | 2 |
| Ngrohja | Termokos |
| Parkimi | nuk shënohet |
| Pajisje të tjera nga burimi | nuk shënohen |
| Përshkrimi i ruajtur | Banesë 45 m² me 1 dhomë gjumi dhe 1 banjo në katin 2, ngrohje: Termokos. (përmbledhje e fakteve nga burimi, jo tekst i kopjuar) |
| Disponueshmëria sipas burimit | not stated |
| Data e njoftimit sipas burimit | not stated |
| Lidhja origjinale | https://www.dirarealestate-ks.com/en/properties/18593 |
| Kontrolluar së fundi | 2026-12-25 |
| Të pasigurta (sipas hulumtimit) | streetAddress, availability, photoPermission, furnished, listedOrUpdatedDate |
| Shënime | Burimi e përshkruan si të rinovuar së fundmi. Mobilimi nuk shënohet. |
| Statusi në sistem | pending, jo e disponueshme, jo demo, nuk është publikuar |
| Gjetur në burim | Po |
| Verifikuar pavarësisht | Jo (details_verified=0) |
| Disponueshmëria e konfirmuar | Jo (availability_confirmed=0) |
| Leja për foto | Jo (photos_permission=none) |
| Leja për publikim | Jo (listing_permission=none) |

#### Galeria e fotove: DIRA-18593

Galeria origjinale: https://www.dirarealestate-ks.com/en/properties/18593


| Niveli | Gjendja |
|---|---|
| Shfaqur në galerinë origjinale të njoftimit | Po: 10 foto të lexuara nga HTML-ja e faqes së këtij njoftimi më 2026-12-25 (numri sipas hulumtimit: 10) |
| URL e fotos e aksesueshme | 10 nga 10 (HTTP 200, lloji image/*) |
| Parapamja e shfaqur | Po: 10 nga 10 u ngarkuan dhe u vizatuan në një shfletues (Edge, pa referues) |
| Pronësia ose leja për ripërdorim | Jo e konfirmuar; nuk ka dëshmi |
| Verifikim i pavarur i fotove | Jo |

Fotot më poshtë janë versioni i madh (`w=1920&h=1080`), i njëjti format URL që faqja përdor për pamjen kryesore; ky version kontrollohet i aksesueshëm për të gjitha fotot. Vetë miniaturat (`w=200`) janë të listuara në tabelën e URL-ve më poshtë.

Fotot e DIRA-18593 (10), në rendin e galerisë origjinale:

![DIRA-18593 foto 1](https://images.ctfassets.net/akd5x94cd0k6/5fQfuERFToEnzxweMuX0Aw/6cdaa367b3127d4fabe80bf5bbc54f9e/5.5.webp?w=1920&h=1080&q=90&fm=webp&fit=fill)
![DIRA-18593 foto 2](https://images.ctfassets.net/akd5x94cd0k6/5JScLO6vjmT1WA2k9e3Elr/66115b2b1a1c7e188a966e12eb42a808/7.7.webp?w=1920&h=1080&q=90&fm=webp&fit=fill)
![DIRA-18593 foto 3](https://images.ctfassets.net/akd5x94cd0k6/7clm5FoNXsGiqAm2lJVcNx/573743139591be76944c61b1c1a7f90f/10.10.webp?w=1920&h=1080&q=90&fm=webp&fit=fill)
![DIRA-18593 foto 4](https://images.ctfassets.net/akd5x94cd0k6/7wSfw3hp5sdP5Wxaz7lWM6/72b8ef4a3b921bffe22cb531ecd6be5e/9.9.webp?w=1920&h=1080&q=90&fm=webp&fit=fill)
![DIRA-18593 foto 5](https://images.ctfassets.net/akd5x94cd0k6/5jLMcXOb3dIHr0EvYO6AAK/fd4e453256dd2fbd32b671b1d660e92c/2.2.webp?w=1920&h=1080&q=90&fm=webp&fit=fill)
![DIRA-18593 foto 6](https://images.ctfassets.net/akd5x94cd0k6/7baCCYWtg5yKuXYT1nYppr/5c6a7dde9ebd127e928b7f56bd844a6e/8.8.webp?w=1920&h=1080&q=90&fm=webp&fit=fill)
![DIRA-18593 foto 7](https://images.ctfassets.net/akd5x94cd0k6/4UIDDqRLqrfOUD3GQT5xME/e2bdbe54fc52f3b4213ccc24028abaa5/4.4.webp?w=1920&h=1080&q=90&fm=webp&fit=fill)
![DIRA-18593 foto 8](https://images.ctfassets.net/akd5x94cd0k6/4MQsHkSI6D5d6dySa0xrg0/6c6a9711cc1ed232cb0b55bd10d0246f/6.6.webp?w=1920&h=1080&q=90&fm=webp&fit=fill)
![DIRA-18593 foto 9](https://images.ctfassets.net/akd5x94cd0k6/KcV6ZgrIr9Z64ODPoAbAK/2b6c8c7004b5bf24c1485b1309a846bf/1.1.webp?w=1920&h=1080&q=90&fm=webp&fit=fill)
![DIRA-18593 foto 10](https://images.ctfassets.net/akd5x94cd0k6/4gqfaSK5GYaJGMboJVDo2x/3347ce2a646f0a96054988107db6443c/3.3.webp?w=1920&h=1080&q=90&fm=webp&fit=fill)

<details><summary>URL-të e fotove (të drejtpërdrejta)</summary>

| # | URL origjinale | HTTP | Lloji | Madhësia (bajt) |
|---|---|---|---|---|
| 1 | https://images.ctfassets.net/akd5x94cd0k6/5fQfuERFToEnzxweMuX0Aw/6cdaa367b3127d4fabe80bf5bbc54f9e/5.5.webp?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 6988 |
| 2 | https://images.ctfassets.net/akd5x94cd0k6/5JScLO6vjmT1WA2k9e3Elr/66115b2b1a1c7e188a966e12eb42a808/7.7.webp?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 7162 |
| 3 | https://images.ctfassets.net/akd5x94cd0k6/7clm5FoNXsGiqAm2lJVcNx/573743139591be76944c61b1c1a7f90f/10.10.webp?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 5540 |
| 4 | https://images.ctfassets.net/akd5x94cd0k6/7wSfw3hp5sdP5Wxaz7lWM6/72b8ef4a3b921bffe22cb531ecd6be5e/9.9.webp?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 7746 |
| 5 | https://images.ctfassets.net/akd5x94cd0k6/5jLMcXOb3dIHr0EvYO6AAK/fd4e453256dd2fbd32b671b1d660e92c/2.2.webp?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 8666 |
| 6 | https://images.ctfassets.net/akd5x94cd0k6/7baCCYWtg5yKuXYT1nYppr/5c6a7dde9ebd127e928b7f56bd844a6e/8.8.webp?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 6698 |
| 7 | https://images.ctfassets.net/akd5x94cd0k6/4UIDDqRLqrfOUD3GQT5xME/e2bdbe54fc52f3b4213ccc24028abaa5/4.4.webp?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 5906 |
| 8 | https://images.ctfassets.net/akd5x94cd0k6/4MQsHkSI6D5d6dySa0xrg0/6c6a9711cc1ed232cb0b55bd10d0246f/6.6.webp?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 4532 |
| 9 | https://images.ctfassets.net/akd5x94cd0k6/KcV6ZgrIr9Z64ODPoAbAK/2b6c8c7004b5bf24c1485b1309a846bf/1.1.webp?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 5448 |
| 10 | https://images.ctfassets.net/akd5x94cd0k6/4gqfaSK5GYaJGMboJVDo2x/3347ce2a646f0a96054988107db6443c/3.3.webp?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 7282 |

Versionet e mëdha të kontrolluara:

- 1: https://images.ctfassets.net/akd5x94cd0k6/5fQfuERFToEnzxweMuX0Aw/6cdaa367b3127d4fabe80bf5bbc54f9e/5.5.webp?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)
- 2: https://images.ctfassets.net/akd5x94cd0k6/5JScLO6vjmT1WA2k9e3Elr/66115b2b1a1c7e188a966e12eb42a808/7.7.webp?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)
- 3: https://images.ctfassets.net/akd5x94cd0k6/7clm5FoNXsGiqAm2lJVcNx/573743139591be76944c61b1c1a7f90f/10.10.webp?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)
- 4: https://images.ctfassets.net/akd5x94cd0k6/7wSfw3hp5sdP5Wxaz7lWM6/72b8ef4a3b921bffe22cb531ecd6be5e/9.9.webp?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)
- 5: https://images.ctfassets.net/akd5x94cd0k6/5jLMcXOb3dIHr0EvYO6AAK/fd4e453256dd2fbd32b671b1d660e92c/2.2.webp?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)
- 6: https://images.ctfassets.net/akd5x94cd0k6/7baCCYWtg5yKuXYT1nYppr/5c6a7dde9ebd127e928b7f56bd844a6e/8.8.webp?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)
- 7: https://images.ctfassets.net/akd5x94cd0k6/4UIDDqRLqrfOUD3GQT5xME/e2bdbe54fc52f3b4213ccc24028abaa5/4.4.webp?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)
- 8: https://images.ctfassets.net/akd5x94cd0k6/4MQsHkSI6D5d6dySa0xrg0/6c6a9711cc1ed232cb0b55bd10d0246f/6.6.webp?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)
- 9: https://images.ctfassets.net/akd5x94cd0k6/KcV6ZgrIr9Z64ODPoAbAK/2b6c8c7004b5bf24c1485b1309a846bf/1.1.webp?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)
- 10: https://images.ctfassets.net/akd5x94cd0k6/4gqfaSK5GYaJGMboJVDo2x/3347ce2a646f0a96054988107db6443c/3.3.webp?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)

</details>

### DIRA-22573
<a id="dira-22573"></a>

**Banesë me 1 dhomë gjumi në Lagjja e Muhaxherëve, Prishtina** · DIRA Real Estate

| Fusha | Vlera |
|---|---|
| ID e referencës | DIRA-22573 (ID në bazën e të dhënave: 92) |
| Agjencia | DIRA Real Estate |
| Titulli i ruajtur | Banesë me 1 dhomë gjumi në Lagjja e Muhaxherëve, Prishtina |
| Titulli origjinal | nuk u regjistrua gjatë hulumtimit; hape lidhjen për ta parë |
| Çmimi mujor | 350 € (per month) |
| Qyteti | Prishtina |
| Lagjja | Lagjja e Muhaxherëve |
| Rruga | Rr. Hamëz Jashari |
| Sipërfaqja | 55 m² |
| Dhoma gjumi | 1 |
| Banjo | 1 |
| Mobilimi | Po |
| Kati | 1 |
| Ngrohja | nuk shënohet |
| Parkimi | nuk shënohet |
| Pajisje të tjera nga burimi | ashensor |
| Përshkrimi i ruajtur | Banesë 55 m² me 1 dhomë gjumi dhe 1 banjo në katin 1, e mobiluar, ashensor. (përmbledhje e fakteve nga burimi, jo tekst i kopjuar) |
| Disponueshmëria sipas burimit | not stated |
| Data e njoftimit sipas burimit | not stated |
| Lidhja origjinale | https://www.dirarealestate-ks.com/en/properties/22573 |
| Kontrolluar së fundi | 2026-12-25 |
| Të pasigurta (sipas hulumtimit) | streetAddress, availability, photoPermission, heating, listedOrUpdatedDate |
| Shënime | Të dhënat lexuar nga faqja e njoftimit më 2026-12-25. Faqja nuk shënon disponueshmërinë e konfirmuar; leja për fotografi nuk ekziston. |
| Statusi në sistem | pending, jo e disponueshme, jo demo, nuk është publikuar |
| Gjetur në burim | Po |
| Verifikuar pavarësisht | Jo (details_verified=0) |
| Disponueshmëria e konfirmuar | Jo (availability_confirmed=0) |
| Leja për foto | Jo (photos_permission=none) |
| Leja për publikim | Jo (listing_permission=none) |

#### Galeria e fotove: DIRA-22573

Galeria origjinale: https://www.dirarealestate-ks.com/en/properties/22573

| Niveli | Gjendja |
|---|---|
| Shfaqur në galerinë origjinale të njoftimit | Po: 10 foto të lexuara nga HTML-ja e faqes së këtij njoftimi më 2026-12-25 (numri sipas hulumtimit: 10) |
| URL e fotos e aksesueshme | 10 nga 10 (HTTP 200, lloji image/*) |
| Parapamja e shfaqur | Po: 10 nga 10 u ngarkuan dhe u vizatuan në një shfletues (Edge, pa referues) |
| Pronësia ose leja për ripërdorim | Jo e konfirmuar; nuk ka dëshmi |
| Verifikim i pavarur i fotove | Jo |

Fotot më poshtë janë versioni i madh (`w=1920&h=1080`), i njëjti format URL që faqja përdor për pamjen kryesore; ky version kontrollohet i aksesueshëm për të gjitha fotot. Vetë miniaturat (`w=200`) janë të listuara në tabelën e URL-ve më poshtë.

Fotot e DIRA-22573 (10), në rendin e galerisë origjinale:

![DIRA-22573 foto 1](https://images.ctfassets.net/akd5x94cd0k6/4jXqnPrNSudwfjCbEx5EB/180cac1c806f19109bdb0e21a35fe115/foto_1.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill)
![DIRA-22573 foto 2](https://images.ctfassets.net/akd5x94cd0k6/2l2mwbTEw7X09DeU6p2nz4/8830f206134a17ab7d67d94dfb9e2194/foto_2.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill)
![DIRA-22573 foto 3](https://images.ctfassets.net/akd5x94cd0k6/1Z4v8Hq8R3IuKJBfnmSyho/ec734c44d0d72c91036a4200b06e29b2/foto_5.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill)
![DIRA-22573 foto 4](https://images.ctfassets.net/akd5x94cd0k6/79qojA7b6IE6Ovl701ZnMt/c699971ea7d72b91d579c34fee5d1795/foto_4.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill)
![DIRA-22573 foto 5](https://images.ctfassets.net/akd5x94cd0k6/59DalE7eAncVooPdzEQyaP/7b1c64cb08f6f8218859329233514f8d/foto_3.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill)
![DIRA-22573 foto 6](https://images.ctfassets.net/akd5x94cd0k6/Gew04RmgnRtHuSj9RKPyP/f4464f1b89ac3ff9099aedb822ddbceb/foto_6.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill)
![DIRA-22573 foto 7](https://images.ctfassets.net/akd5x94cd0k6/1jFIARq0PNfSQTA0gDnuFy/799a153446d7795cf30d59c5029da982/foto_7.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill)
![DIRA-22573 foto 8](https://images.ctfassets.net/akd5x94cd0k6/5W7wHWYkz7RqMo0Z5iUlmO/431926276a562cb3c64fd15d44048ef6/foto_8.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill)
![DIRA-22573 foto 9](https://images.ctfassets.net/akd5x94cd0k6/p16is9U0OwhcAC4aYroc6/7a1b67c6600d71f5c10ce26caba8a3d1/foto_9.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill)
![DIRA-22573 foto 10](https://images.ctfassets.net/akd5x94cd0k6/zrUQz4laNc43oB8LSeHmF/b56e90cedd296964901608ede9cbedee/foto_10.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill)

<details><summary>URL-të e fotove (të drejtpërdrejta)</summary>

| # | URL origjinale | HTTP | Lloji | Madhësia (bajt) |
|---|---|---|---|---|
| 1 | https://images.ctfassets.net/akd5x94cd0k6/4jXqnPrNSudwfjCbEx5EB/180cac1c806f19109bdb0e21a35fe115/foto_1.jpeg?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 5108 |
| 2 | https://images.ctfassets.net/akd5x94cd0k6/2l2mwbTEw7X09DeU6p2nz4/8830f206134a17ab7d67d94dfb9e2194/foto_2.jpeg?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 5626 |
| 3 | https://images.ctfassets.net/akd5x94cd0k6/1Z4v8Hq8R3IuKJBfnmSyho/ec734c44d0d72c91036a4200b06e29b2/foto_5.jpeg?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 4768 |
| 4 | https://images.ctfassets.net/akd5x94cd0k6/79qojA7b6IE6Ovl701ZnMt/c699971ea7d72b91d579c34fee5d1795/foto_4.jpeg?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 4040 |
| 5 | https://images.ctfassets.net/akd5x94cd0k6/59DalE7eAncVooPdzEQyaP/7b1c64cb08f6f8218859329233514f8d/foto_3.jpeg?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 4110 |
| 6 | https://images.ctfassets.net/akd5x94cd0k6/Gew04RmgnRtHuSj9RKPyP/f4464f1b89ac3ff9099aedb822ddbceb/foto_6.jpeg?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 5818 |
| 7 | https://images.ctfassets.net/akd5x94cd0k6/1jFIARq0PNfSQTA0gDnuFy/799a153446d7795cf30d59c5029da982/foto_7.jpeg?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 6190 |
| 8 | https://images.ctfassets.net/akd5x94cd0k6/5W7wHWYkz7RqMo0Z5iUlmO/431926276a562cb3c64fd15d44048ef6/foto_8.jpeg?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 7172 |
| 9 | https://images.ctfassets.net/akd5x94cd0k6/p16is9U0OwhcAC4aYroc6/7a1b67c6600d71f5c10ce26caba8a3d1/foto_9.jpeg?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 5432 |
| 10 | https://images.ctfassets.net/akd5x94cd0k6/zrUQz4laNc43oB8LSeHmF/b56e90cedd296964901608ede9cbedee/foto_10.jpeg?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 8346 |

Versionet e mëdha të kontrolluara:

- 1: https://images.ctfassets.net/akd5x94cd0k6/4jXqnPrNSudwfjCbEx5EB/180cac1c806f19109bdb0e21a35fe115/foto_1.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)
- 2: https://images.ctfassets.net/akd5x94cd0k6/2l2mwbTEw7X09DeU6p2nz4/8830f206134a17ab7d67d94dfb9e2194/foto_2.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)
- 3: https://images.ctfassets.net/akd5x94cd0k6/1Z4v8Hq8R3IuKJBfnmSyho/ec734c44d0d72c91036a4200b06e29b2/foto_5.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)
- 4: https://images.ctfassets.net/akd5x94cd0k6/79qojA7b6IE6Ovl701ZnMt/c699971ea7d72b91d579c34fee5d1795/foto_4.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)
- 5: https://images.ctfassets.net/akd5x94cd0k6/59DalE7eAncVooPdzEQyaP/7b1c64cb08f6f8218859329233514f8d/foto_3.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)
- 6: https://images.ctfassets.net/akd5x94cd0k6/Gew04RmgnRtHuSj9RKPyP/f4464f1b89ac3ff9099aedb822ddbceb/foto_6.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)
- 7: https://images.ctfassets.net/akd5x94cd0k6/1jFIARq0PNfSQTA0gDnuFy/799a153446d7795cf30d59c5029da982/foto_7.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)
- 8: https://images.ctfassets.net/akd5x94cd0k6/5W7wHWYkz7RqMo0Z5iUlmO/431926276a562cb3c64fd15d44048ef6/foto_8.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)
- 9: https://images.ctfassets.net/akd5x94cd0k6/p16is9U0OwhcAC4aYroc6/7a1b67c6600d71f5c10ce26caba8a3d1/foto_9.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)
- 10: https://images.ctfassets.net/akd5x94cd0k6/zrUQz4laNc43oB8LSeHmF/b56e90cedd296964901608ede9cbedee/foto_10.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)

</details>

### DIRA-80801
<a id="dira-80801"></a>

**Banesë me 2 dhoma gjumi në Fushë Kosovë, Fushë Kosovë** · DIRA Real Estate

| Fusha | Vlera |
|---|---|
| ID e referencës | DIRA-80801 (ID në bazën e të dhënave: 93) |
| Agjencia | DIRA Real Estate |
| Titulli i ruajtur | Banesë me 2 dhoma gjumi në Fushë Kosovë, Fushë Kosovë |
| Titulli origjinal | nuk u regjistrua gjatë hulumtimit; hape lidhjen për ta parë |
| Çmimi mujor | 250 € (per month) |
| Qyteti | Fushë Kosovë |
| Lagjja | Fushë Kosovë (objekti: Model Slovenia) |
| Rruga | Rr. Hysen Xhakolli |
| Sipërfaqja | 86 m² |
| Dhoma gjumi | 2 |
| Banjo | 1 |
| Mobilimi | Po |
| Kati | 7 |
| Ngrohja | ngrohje në dysheme |
| Parkimi | nuk shënohet |
| Pajisje të tjera nga burimi | nuk shënohen |
| Përshkrimi i ruajtur | Banesë 86 m² me 2 dhoma gjumi dhe 1 banjo në katin 7, e mobiluar, ngrohje: ngrohje në dysheme. (përmbledhje e fakteve nga burimi, jo tekst i kopjuar) |
| Disponueshmëria sipas burimit | not stated |
| Data e njoftimit sipas burimit | not stated |
| Lidhja origjinale | https://www.dirarealestate-ks.com/en/properties/80801 |
| Kontrolluar së fundi | 2026-12-25 |
| Të pasigurta (sipas hulumtimit) | streetAddress, availability, photoPermission, listedOrUpdatedDate |
| Shënime | Çmimi 250 € plus depozitë sipas burimit. Disponueshmëria nuk është konfirmuar. |
| Statusi në sistem | pending, jo e disponueshme, jo demo, nuk është publikuar |
| Gjetur në burim | Po |
| Verifikuar pavarësisht | Jo (details_verified=0) |
| Disponueshmëria e konfirmuar | Jo (availability_confirmed=0) |
| Leja për foto | Jo (photos_permission=none) |
| Leja për publikim | Jo (listing_permission=none) |

#### Galeria e fotove: DIRA-80801

Galeria origjinale: https://www.dirarealestate-ks.com/en/properties/80801

| Niveli | Gjendja |
|---|---|
| Shfaqur në galerinë origjinale të njoftimit | Po: 12 foto të lexuara nga HTML-ja e faqes së këtij njoftimi më 2026-12-25 (numri sipas hulumtimit: 12) |
| URL e fotos e aksesueshme | 12 nga 12 (HTTP 200, lloji image/*) |
| Parapamja e shfaqur | Po: 12 nga 12 u ngarkuan dhe u vizatuan në një shfletues (Edge, pa referues) |
| Pronësia ose leja për ripërdorim | Jo e konfirmuar; nuk ka dëshmi |
| Verifikim i pavarur i fotove | Jo |

Fotot më poshtë janë versioni i madh (`w=1920&h=1080`), i njëjti format URL që faqja përdor për pamjen kryesore; ky version kontrollohet i aksesueshëm për të gjitha fotot. Vetë miniaturat (`w=200`) janë të listuara në tabelën e URL-ve më poshtë.

Fotot e DIRA-80801 (12), në rendin e galerisë origjinale:

![DIRA-80801 foto 1](https://images.ctfassets.net/akd5x94cd0k6/2OyhLu9WGx3SUkQnvipuY0/165e163b503c23334e7fc7b9af5ab80d/foto_1.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill)
![DIRA-80801 foto 2](https://images.ctfassets.net/akd5x94cd0k6/2hrQQbz5DsBgKzIgMq0Amf/6379594121ce315010d2c99bd33f8441/foto_2.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill)
![DIRA-80801 foto 3](https://images.ctfassets.net/akd5x94cd0k6/2lxSucxgY3Dqz2JsWjw4CR/0ad060315b193ecfb18ae3d9e69aef41/foto_5.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill)
![DIRA-80801 foto 4](https://images.ctfassets.net/akd5x94cd0k6/1HObcCFCtS63e7njZtCd0g/780864b86899410bca58cc87c071d83c/foto_4.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill)
![DIRA-80801 foto 5](https://images.ctfassets.net/akd5x94cd0k6/3wnRRSdobWxbA5fXGKGjgr/9b4c728cf1e78639c9c49e8d2efca3cf/foto_3.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill)
![DIRA-80801 foto 6](https://images.ctfassets.net/akd5x94cd0k6/29CfP0Lukwup2CAhA0NaFS/698aeb74181d7d06851b54bcf71286b7/foto_6.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill)
![DIRA-80801 foto 7](https://images.ctfassets.net/akd5x94cd0k6/6FMIvPliz74Hy49qjArBnc/ba605999062b24199dc58bf85fcaf996/foto_7.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill)
![DIRA-80801 foto 8](https://images.ctfassets.net/akd5x94cd0k6/7hyuWBXAdR7pZLo9syFgQD/ba246ce0a4bf5f3b41768c762be7f652/foto_8.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill)
![DIRA-80801 foto 9](https://images.ctfassets.net/akd5x94cd0k6/3Q8fslxgiCZQMIz3Saad2/f5d31d17d6c67d7ee88480c56416b3ea/foto_9.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill)
![DIRA-80801 foto 10](https://images.ctfassets.net/akd5x94cd0k6/3AmZkRAcDUO8vik4i2tHxA/aaae683fa7fb1342a1f88f0e2d1fce92/foto_10.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill)
![DIRA-80801 foto 11](https://images.ctfassets.net/akd5x94cd0k6/3qcn6o1czcvGz64x5CX0uj/ae0ed48e82dd5fcbf426acbb851dd9ee/foto_11.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill)
![DIRA-80801 foto 12](https://images.ctfassets.net/akd5x94cd0k6/55ixHcj0mY10fvw62y8EaB/56a4bcbf31fd3fdd29ceda9b37081c76/foto_12.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill)

<details><summary>URL-të e fotove (të drejtpërdrejta)</summary>

| # | URL origjinale | HTTP | Lloji | Madhësia (bajt) |
|---|---|---|---|---|
| 1 | https://images.ctfassets.net/akd5x94cd0k6/2OyhLu9WGx3SUkQnvipuY0/165e163b503c23334e7fc7b9af5ab80d/foto_1.jpeg?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 2680 |
| 2 | https://images.ctfassets.net/akd5x94cd0k6/2hrQQbz5DsBgKzIgMq0Amf/6379594121ce315010d2c99bd33f8441/foto_2.jpeg?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 3036 |
| 3 | https://images.ctfassets.net/akd5x94cd0k6/2lxSucxgY3Dqz2JsWjw4CR/0ad060315b193ecfb18ae3d9e69aef41/foto_5.jpeg?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 2988 |
| 4 | https://images.ctfassets.net/akd5x94cd0k6/1HObcCFCtS63e7njZtCd0g/780864b86899410bca58cc87c071d83c/foto_4.jpeg?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 8950 |
| 5 | https://images.ctfassets.net/akd5x94cd0k6/3wnRRSdobWxbA5fXGKGjgr/9b4c728cf1e78639c9c49e8d2efca3cf/foto_3.jpeg?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 6366 |
| 6 | https://images.ctfassets.net/akd5x94cd0k6/29CfP0Lukwup2CAhA0NaFS/698aeb74181d7d06851b54bcf71286b7/foto_6.jpeg?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 7480 |
| 7 | https://images.ctfassets.net/akd5x94cd0k6/6FMIvPliz74Hy49qjArBnc/ba605999062b24199dc58bf85fcaf996/foto_7.jpeg?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 7442 |
| 8 | https://images.ctfassets.net/akd5x94cd0k6/7hyuWBXAdR7pZLo9syFgQD/ba246ce0a4bf5f3b41768c762be7f652/foto_8.jpeg?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 7694 |
| 9 | https://images.ctfassets.net/akd5x94cd0k6/3Q8fslxgiCZQMIz3Saad2/f5d31d17d6c67d7ee88480c56416b3ea/foto_9.jpeg?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 9078 |
| 10 | https://images.ctfassets.net/akd5x94cd0k6/3AmZkRAcDUO8vik4i2tHxA/aaae683fa7fb1342a1f88f0e2d1fce92/foto_10.jpeg?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 7738 |
| 11 | https://images.ctfassets.net/akd5x94cd0k6/3qcn6o1czcvGz64x5CX0uj/ae0ed48e82dd5fcbf426acbb851dd9ee/foto_11.jpeg?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 6594 |
| 12 | https://images.ctfassets.net/akd5x94cd0k6/55ixHcj0mY10fvw62y8EaB/56a4bcbf31fd3fdd29ceda9b37081c76/foto_12.jpeg?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 6602 |

Versionet e mëdha të kontrolluara:

- 1: https://images.ctfassets.net/akd5x94cd0k6/2OyhLu9WGx3SUkQnvipuY0/165e163b503c23334e7fc7b9af5ab80d/foto_1.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)
- 2: https://images.ctfassets.net/akd5x94cd0k6/2hrQQbz5DsBgKzIgMq0Amf/6379594121ce315010d2c99bd33f8441/foto_2.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)
- 3: https://images.ctfassets.net/akd5x94cd0k6/2lxSucxgY3Dqz2JsWjw4CR/0ad060315b193ecfb18ae3d9e69aef41/foto_5.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)
- 4: https://images.ctfassets.net/akd5x94cd0k6/1HObcCFCtS63e7njZtCd0g/780864b86899410bca58cc87c071d83c/foto_4.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)
- 5: https://images.ctfassets.net/akd5x94cd0k6/3wnRRSdobWxbA5fXGKGjgr/9b4c728cf1e78639c9c49e8d2efca3cf/foto_3.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)
- 6: https://images.ctfassets.net/akd5x94cd0k6/29CfP0Lukwup2CAhA0NaFS/698aeb74181d7d06851b54bcf71286b7/foto_6.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)
- 7: https://images.ctfassets.net/akd5x94cd0k6/6FMIvPliz74Hy49qjArBnc/ba605999062b24199dc58bf85fcaf996/foto_7.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)
- 8: https://images.ctfassets.net/akd5x94cd0k6/7hyuWBXAdR7pZLo9syFgQD/ba246ce0a4bf5f3b41768c762be7f652/foto_8.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)
- 9: https://images.ctfassets.net/akd5x94cd0k6/3Q8fslxgiCZQMIz3Saad2/f5d31d17d6c67d7ee88480c56416b3ea/foto_9.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)
- 10: https://images.ctfassets.net/akd5x94cd0k6/3AmZkRAcDUO8vik4i2tHxA/aaae683fa7fb1342a1f88f0e2d1fce92/foto_10.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)
- 11: https://images.ctfassets.net/akd5x94cd0k6/3qcn6o1czcvGz64x5CX0uj/ae0ed48e82dd5fcbf426acbb851dd9ee/foto_11.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)
- 12: https://images.ctfassets.net/akd5x94cd0k6/55ixHcj0mY10fvw62y8EaB/56a4bcbf31fd3fdd29ceda9b37081c76/foto_12.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)

</details>

### DIRA-00944
<a id="dira-00944"></a>

**Banesë me 2 dhoma gjumi në Mati 1, Prishtina** · DIRA Real Estate

| Fusha | Vlera |
|---|---|
| ID e referencës | DIRA-00944 (ID në bazën e të dhënave: 94) |
| Agjencia | DIRA Real Estate |
| Titulli i ruajtur | Banesë me 2 dhoma gjumi në Mati 1, Prishtina |
| Titulli origjinal | nuk u regjistrua gjatë hulumtimit; hape lidhjen për ta parë |
| Çmimi mujor | 450 € (per month) |
| Qyteti | Prishtina |
| Lagjja | Mati 1 |
| Rruga | Rr. Vëllezërit Domaniku |
| Sipërfaqja | 83 m² |
| Dhoma gjumi | 2 |
| Banjo | 1 |
| Mobilimi | Po |
| Kati | 4 |
| Ngrohja | Termokos |
| Parkimi | parking |
| Pajisje të tjera nga burimi | ashensor |
| Përshkrimi i ruajtur | Banesë 83 m² me 2 dhoma gjumi dhe 1 banjo në katin 4, e mobiluar, ngrohje: Termokos, ashensor, parking. (përmbledhje e fakteve nga burimi, jo tekst i kopjuar) |
| Disponueshmëria sipas burimit | not stated |
| Data e njoftimit sipas burimit | not stated |
| Lidhja origjinale | https://www.dirarealestate-ks.com/en/properties/00944 |
| Kontrolluar së fundi | 2026-12-25 |
| Të pasigurta (sipas hulumtimit) | streetAddress, availability, photoPermission, listedOrUpdatedDate |
| Shënime | Të dhënat lexuar nga faqja e njoftimit më 2026-12-25. Faqja nuk shënon disponueshmërinë e konfirmuar; leja për fotografi nuk ekziston. |
| Statusi në sistem | pending, jo e disponueshme, jo demo, nuk është publikuar |
| Gjetur në burim | Po |
| Verifikuar pavarësisht | Jo (details_verified=0) |
| Disponueshmëria e konfirmuar | Jo (availability_confirmed=0) |
| Leja për foto | Jo (photos_permission=none) |
| Leja për publikim | Jo (listing_permission=none) |

#### Galeria e fotove: DIRA-00944

Galeria origjinale: https://www.dirarealestate-ks.com/en/properties/00944

| Niveli | Gjendja |
|---|---|
| Shfaqur në galerinë origjinale të njoftimit | Po: 5 foto të lexuara nga HTML-ja e faqes së këtij njoftimi më 2026-12-25 (numri sipas hulumtimit: 5) |
| URL e fotos e aksesueshme | 5 nga 5 (HTTP 200, lloji image/*) |
| Parapamja e shfaqur | Po: 5 nga 5 u ngarkuan dhe u vizatuan në një shfletues (Edge, pa referues) |
| Pronësia ose leja për ripërdorim | Jo e konfirmuar; nuk ka dëshmi |
| Verifikim i pavarur i fotove | Jo |

Fotot më poshtë janë versioni i madh (`w=1920&h=1080`), i njëjti format URL që faqja përdor për pamjen kryesore; ky version kontrollohet i aksesueshëm për të gjitha fotot. Vetë miniaturat (`w=200`) janë të listuara në tabelën e URL-ve më poshtë.

Fotot e DIRA-00944 (5), në rendin e galerisë origjinale:

![DIRA-00944 foto 1](https://images.ctfassets.net/akd5x94cd0k6/75MU6gH1RJbsvtLZbFPQDS/112d010e7ac94100d0f6c94a8a18be12/foto_1.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill)
![DIRA-00944 foto 2](https://images.ctfassets.net/akd5x94cd0k6/1xTInCYmh7BTbtybD4L8tc/350fcd0e230642dd127768f89821fb80/foto_2.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill)
![DIRA-00944 foto 3](https://images.ctfassets.net/akd5x94cd0k6/7CQ1tK9WocZ9PkvJ47gQnE/f86098742056edcd10c5a271ef7fb8ae/foto_3.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill)
![DIRA-00944 foto 4](https://images.ctfassets.net/akd5x94cd0k6/29vEZtWjbJ6FIgk7W1FVY/9a6b21c0ff7f1231a54254bf667ab912/foto_4.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill)
![DIRA-00944 foto 5](https://images.ctfassets.net/akd5x94cd0k6/3HEKfcjkxaORmnjIbYZBj4/5cd421b9f900042dbc5eba13b28f7bee/foto_5.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill)

<details><summary>URL-të e fotove (të drejtpërdrejta)</summary>

| # | URL origjinale | HTTP | Lloji | Madhësia (bajt) |
|---|---|---|---|---|
| 1 | https://images.ctfassets.net/akd5x94cd0k6/75MU6gH1RJbsvtLZbFPQDS/112d010e7ac94100d0f6c94a8a18be12/foto_1.jpeg?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 3786 |
| 2 | https://images.ctfassets.net/akd5x94cd0k6/1xTInCYmh7BTbtybD4L8tc/350fcd0e230642dd127768f89821fb80/foto_2.jpeg?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 2484 |
| 3 | https://images.ctfassets.net/akd5x94cd0k6/7CQ1tK9WocZ9PkvJ47gQnE/f86098742056edcd10c5a271ef7fb8ae/foto_3.jpeg?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 4590 |
| 4 | https://images.ctfassets.net/akd5x94cd0k6/29vEZtWjbJ6FIgk7W1FVY/9a6b21c0ff7f1231a54254bf667ab912/foto_4.jpeg?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 2876 |
| 5 | https://images.ctfassets.net/akd5x94cd0k6/3HEKfcjkxaORmnjIbYZBj4/5cd421b9f900042dbc5eba13b28f7bee/foto_5.jpeg?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 4226 |

Versionet e mëdha të kontrolluara:

- 1: https://images.ctfassets.net/akd5x94cd0k6/75MU6gH1RJbsvtLZbFPQDS/112d010e7ac94100d0f6c94a8a18be12/foto_1.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)
- 2: https://images.ctfassets.net/akd5x94cd0k6/1xTInCYmh7BTbtybD4L8tc/350fcd0e230642dd127768f89821fb80/foto_2.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)
- 3: https://images.ctfassets.net/akd5x94cd0k6/7CQ1tK9WocZ9PkvJ47gQnE/f86098742056edcd10c5a271ef7fb8ae/foto_3.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)
- 4: https://images.ctfassets.net/akd5x94cd0k6/29vEZtWjbJ6FIgk7W1FVY/9a6b21c0ff7f1231a54254bf667ab912/foto_4.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)
- 5: https://images.ctfassets.net/akd5x94cd0k6/3HEKfcjkxaORmnjIbYZBj4/5cd421b9f900042dbc5eba13b28f7bee/foto_5.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)

</details>

### DIRA-00259
<a id="dira-00259"></a>

**Banesë me 2 dhoma gjumi në Mati 2, Prishtina** · DIRA Real Estate

| Fusha | Vlera |
|---|---|
| ID e referencës | DIRA-00259 (ID në bazën e të dhënave: 95) |
| Agjencia | DIRA Real Estate |
| Titulli i ruajtur | Banesë me 2 dhoma gjumi në Mati 2, Prishtina |
| Titulli origjinal | nuk u regjistrua gjatë hulumtimit; hape lidhjen për ta parë |
| Çmimi mujor | 320 € (per month) |
| Qyteti | Prishtina |
| Lagjja | Mati 2 |
| Rruga | Rr. Ndue Përlleshi |
| Sipërfaqja | 75 m² |
| Dhoma gjumi | 2 |
| Banjo | 1 |
| Mobilimi | Nuk dihet |
| Kati | 1 |
| Ngrohja | nuk shënohet |
| Parkimi | garazh i përfshirë |
| Pajisje të tjera nga burimi | nuk shënohen |
| Përshkrimi i ruajtur | Banesë 75 m² me 2 dhoma gjumi dhe 1 banjo në katin 1, garazh i përfshirë. (përmbledhje e fakteve nga burimi, jo tekst i kopjuar) |
| Disponueshmëria sipas burimit | not stated |
| Data e njoftimit sipas burimit | not stated |
| Lidhja origjinale | https://www.dirarealestate-ks.com/en/properties/00259 |
| Kontrolluar së fundi | 2026-12-25 |
| Të pasigurta (sipas hulumtimit) | streetAddress, availability, photoPermission, furnished, heating, listedOrUpdatedDate |
| Shënime | Të dhënat lexuar nga faqja e njoftimit më 2026-12-25. Faqja nuk shënon disponueshmërinë e konfirmuar; leja për fotografi nuk ekziston. |
| Statusi në sistem | pending, jo e disponueshme, jo demo, nuk është publikuar |
| Gjetur në burim | Po |
| Verifikuar pavarësisht | Jo (details_verified=0) |
| Disponueshmëria e konfirmuar | Jo (availability_confirmed=0) |
| Leja për foto | Jo (photos_permission=none) |
| Leja për publikim | Jo (listing_permission=none) |

#### Galeria e fotove: DIRA-00259

Galeria origjinale: https://www.dirarealestate-ks.com/en/properties/00259

| Niveli | Gjendja |
|---|---|
| Shfaqur në galerinë origjinale të njoftimit | Po: 6 foto të lexuara nga HTML-ja e faqes së këtij njoftimi më 2026-12-25 (numri sipas hulumtimit: 6) |
| URL e fotos e aksesueshme | 6 nga 6 (HTTP 200, lloji image/*) |
| Parapamja e shfaqur | Po: 6 nga 6 u ngarkuan dhe u vizatuan në një shfletues (Edge, pa referues) |
| Pronësia ose leja për ripërdorim | Jo e konfirmuar; nuk ka dëshmi |
| Verifikim i pavarur i fotove | Jo |

Fotot më poshtë janë versioni i madh (`w=1920&h=1080`), i njëjti format URL që faqja përdor për pamjen kryesore; ky version kontrollohet i aksesueshëm për të gjitha fotot. Vetë miniaturat (`w=200`) janë të listuara në tabelën e URL-ve më poshtë.

Fotot e DIRA-00259 (6), në rendin e galerisë origjinale:

![DIRA-00259 foto 1](https://images.ctfassets.net/akd5x94cd0k6/2NlxWmOEDiqpgQNEB7ptwx/3a58342e46b2e334210ebeb9fe0b9244/foto_1.jpg?w=1920&h=1080&q=90&fm=webp&fit=fill)
![DIRA-00259 foto 2](https://images.ctfassets.net/akd5x94cd0k6/6Eu9YUIiRIZNs7LGBau5G3/d1f6572264d1be93d6890efeff722c7c/foto_2.jpg?w=1920&h=1080&q=90&fm=webp&fit=fill)
![DIRA-00259 foto 3](https://images.ctfassets.net/akd5x94cd0k6/1eswhrred8CJx1IsF3J54S/edbaad4f9c48655928c9cd6be0c50e87/foto_3.jpg?w=1920&h=1080&q=90&fm=webp&fit=fill)
![DIRA-00259 foto 4](https://images.ctfassets.net/akd5x94cd0k6/44L2hPzRjIYdRdvVJGITaU/febd2c85df662e5ed29aecfc1ca3cb5a/foto_4.jpg?w=1920&h=1080&q=90&fm=webp&fit=fill)
![DIRA-00259 foto 5](https://images.ctfassets.net/akd5x94cd0k6/3T61sGrV1qeIVVnKDoMpzh/0b65a10d0465382cdeecf4382ac46430/foto_5.jpg?w=1920&h=1080&q=90&fm=webp&fit=fill)
![DIRA-00259 foto 6](https://images.ctfassets.net/akd5x94cd0k6/e8U9wydygazQZs2zN3rL8/0ba6840450bb6199331f49e6ac79ae52/foto_6.jpg?w=1920&h=1080&q=90&fm=webp&fit=fill)

<details><summary>URL-të e fotove (të drejtpërdrejta)</summary>

| # | URL origjinale | HTTP | Lloji | Madhësia (bajt) |
|---|---|---|---|---|
| 1 | https://images.ctfassets.net/akd5x94cd0k6/2NlxWmOEDiqpgQNEB7ptwx/3a58342e46b2e334210ebeb9fe0b9244/foto_1.jpg?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 6226 |
| 2 | https://images.ctfassets.net/akd5x94cd0k6/6Eu9YUIiRIZNs7LGBau5G3/d1f6572264d1be93d6890efeff722c7c/foto_2.jpg?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 5124 |
| 3 | https://images.ctfassets.net/akd5x94cd0k6/1eswhrred8CJx1IsF3J54S/edbaad4f9c48655928c9cd6be0c50e87/foto_3.jpg?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 6024 |
| 4 | https://images.ctfassets.net/akd5x94cd0k6/44L2hPzRjIYdRdvVJGITaU/febd2c85df662e5ed29aecfc1ca3cb5a/foto_4.jpg?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 7084 |
| 5 | https://images.ctfassets.net/akd5x94cd0k6/3T61sGrV1qeIVVnKDoMpzh/0b65a10d0465382cdeecf4382ac46430/foto_5.jpg?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 7610 |
| 6 | https://images.ctfassets.net/akd5x94cd0k6/e8U9wydygazQZs2zN3rL8/0ba6840450bb6199331f49e6ac79ae52/foto_6.jpg?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 11650 |

Versionet e mëdha të kontrolluara:

- 1: https://images.ctfassets.net/akd5x94cd0k6/2NlxWmOEDiqpgQNEB7ptwx/3a58342e46b2e334210ebeb9fe0b9244/foto_1.jpg?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)
- 2: https://images.ctfassets.net/akd5x94cd0k6/6Eu9YUIiRIZNs7LGBau5G3/d1f6572264d1be93d6890efeff722c7c/foto_2.jpg?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)
- 3: https://images.ctfassets.net/akd5x94cd0k6/1eswhrred8CJx1IsF3J54S/edbaad4f9c48655928c9cd6be0c50e87/foto_3.jpg?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)
- 4: https://images.ctfassets.net/akd5x94cd0k6/44L2hPzRjIYdRdvVJGITaU/febd2c85df662e5ed29aecfc1ca3cb5a/foto_4.jpg?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)
- 5: https://images.ctfassets.net/akd5x94cd0k6/3T61sGrV1qeIVVnKDoMpzh/0b65a10d0465382cdeecf4382ac46430/foto_5.jpg?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)
- 6: https://images.ctfassets.net/akd5x94cd0k6/e8U9wydygazQZs2zN3rL8/0ba6840450bb6199331f49e6ac79ae52/foto_6.jpg?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)

</details>

### DIRA-92169
<a id="dira-92169"></a>

**Shtëpi me 3 dhoma gjumi në Veternik, Prishtina** · DIRA Real Estate

| Fusha | Vlera |
|---|---|
| ID e referencës | DIRA-92169 (ID në bazën e të dhënave: 96) |
| Agjencia | DIRA Real Estate |
| Titulli i ruajtur | Shtëpi me 3 dhoma gjumi në Veternik, Prishtina |
| Titulli origjinal | nuk u regjistrua gjatë hulumtimit; hape lidhjen për ta parë |
| Çmimi mujor | 1100 € (per month) |
| Qyteti | Prishtina |
| Lagjja | Veternik (objekti: Kompleksi Priam) |
| Rruga | Rr. Kongresi i Drejtshkrimit |
| Sipërfaqja | 136 m² |
| Dhoma gjumi | 3 |
| Banjo | 2 |
| Mobilimi | Po |
| Kati | nuk shënohet |
| Ngrohja | pompë nxehtësie |
| Parkimi | garazh |
| Pajisje të tjera nga burimi | 2 kate |
| Përshkrimi i ruajtur | Shtëpi 136 m² me 3 dhoma gjumi dhe 2 banjo, e mobiluar, ngrohje: pompë nxehtësie, 2 kate, garazh. (përmbledhje e fakteve nga burimi, jo tekst i kopjuar) |
| Disponueshmëria sipas burimit | not stated |
| Data e njoftimit sipas burimit | not stated |
| Lidhja origjinale | https://www.dirarealestate-ks.com/en/properties/92169 |
| Kontrolluar së fundi | 2026-12-25 |
| Të pasigurta (sipas hulumtimit) | streetAddress, availability, photoPermission, floor, listedOrUpdatedDate |
| Shënime | Të dhënat lexuar nga faqja e njoftimit më 2026-12-25. Faqja nuk shënon disponueshmërinë e konfirmuar; leja për fotografi nuk ekziston. |
| Statusi në sistem | pending, jo e disponueshme, jo demo, nuk është publikuar |
| Gjetur në burim | Po |
| Verifikuar pavarësisht | Jo (details_verified=0) |
| Disponueshmëria e konfirmuar | Jo (availability_confirmed=0) |
| Leja për foto | Jo (photos_permission=none) |
| Leja për publikim | Jo (listing_permission=none) |

#### Galeria e fotove: DIRA-92169

Galeria origjinale: https://www.dirarealestate-ks.com/en/properties/92169

| Niveli | Gjendja |
|---|---|
| Shfaqur në galerinë origjinale të njoftimit | Po: 12 foto të lexuara nga HTML-ja e faqes së këtij njoftimi më 2026-12-25 (numri sipas hulumtimit: 12) |
| URL e fotos e aksesueshme | 12 nga 12 (HTTP 200, lloji image/*) |
| Parapamja e shfaqur | Po: 12 nga 12 u ngarkuan dhe u vizatuan në një shfletues (Edge, pa referues) |
| Pronësia ose leja për ripërdorim | Jo e konfirmuar; nuk ka dëshmi |
| Verifikim i pavarur i fotove | Jo |

Fotot më poshtë janë versioni i madh (`w=1920&h=1080`), i njëjti format URL që faqja përdor për pamjen kryesore; ky version kontrollohet i aksesueshëm për të gjitha fotot. Vetë miniaturat (`w=200`) janë të listuara në tabelën e URL-ve më poshtë.

Fotot e DIRA-92169 (12), në rendin e galerisë origjinale:

![DIRA-92169 foto 1](https://images.ctfassets.net/akd5x94cd0k6/63X8JUACbisIPss79KRQ7q/7c8aec10ef95f1272e9d13d20099922d/foto_1.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill)
![DIRA-92169 foto 2](https://images.ctfassets.net/akd5x94cd0k6/1m6SPA8z9vNR2x6CZ0Bngb/5938e5340b2b2f41cdee709609173a73/foto_2.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill)
![DIRA-92169 foto 3](https://images.ctfassets.net/akd5x94cd0k6/2jElFznSN2KMZwshKw3KPl/8bf13782f2dd83e100a257e43050d37a/foto_3.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill)
![DIRA-92169 foto 4](https://images.ctfassets.net/akd5x94cd0k6/7A12BcoRqFV4TiAOtUwlH1/3d73992c3b478da70a85cf4a1976d195/foto_4.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill)
![DIRA-92169 foto 5](https://images.ctfassets.net/akd5x94cd0k6/6CXbEPmftQRoAdZfw6cqmt/26c9499edb5061979c275eb0a1d2a896/foto_5.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill)
![DIRA-92169 foto 6](https://images.ctfassets.net/akd5x94cd0k6/2GpSfWq3T7auYa4Y2VSa7l/fbf66f0a114538756ada21909f07a6b2/foto_10.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill)
![DIRA-92169 foto 7](https://images.ctfassets.net/akd5x94cd0k6/5P8ecV497vS4AJKklbLiaa/230d8ef5d71b2f89d53c5b6ad2ed3813/foto_6.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill)
![DIRA-92169 foto 8](https://images.ctfassets.net/akd5x94cd0k6/K8KaEHPBmJ8sHBzoIfL1f/929557a5985b3a57981e48104e669443/foto_7.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill)
![DIRA-92169 foto 9](https://images.ctfassets.net/akd5x94cd0k6/TeV0En426121Ulv8f8Fga/a673d3db60e0528b53dbe82ef0b42a75/foto_9.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill)
![DIRA-92169 foto 10](https://images.ctfassets.net/akd5x94cd0k6/4p21nZLr4JFaYddJuxYYvS/118a5d3c413123a23c9e0f84cd6d3604/foto_8.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill)
![DIRA-92169 foto 11](https://images.ctfassets.net/akd5x94cd0k6/5Z8bZfnnY40sqtb2GAlzHF/049695b7e90f45354e12bc4f2918ff14/foto_11.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill)
![DIRA-92169 foto 12](https://images.ctfassets.net/akd5x94cd0k6/62OfrUbVlE30jA849ZUnWa/2c701e6140ae207a4a26ef127337635b/foto_12.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill)

<details><summary>URL-të e fotove (të drejtpërdrejta)</summary>

| # | URL origjinale | HTTP | Lloji | Madhësia (bajt) |
|---|---|---|---|---|
| 1 | https://images.ctfassets.net/akd5x94cd0k6/63X8JUACbisIPss79KRQ7q/7c8aec10ef95f1272e9d13d20099922d/foto_1.jpeg?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 2670 |
| 2 | https://images.ctfassets.net/akd5x94cd0k6/1m6SPA8z9vNR2x6CZ0Bngb/5938e5340b2b2f41cdee709609173a73/foto_2.jpeg?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 2904 |
| 3 | https://images.ctfassets.net/akd5x94cd0k6/2jElFznSN2KMZwshKw3KPl/8bf13782f2dd83e100a257e43050d37a/foto_3.jpeg?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 4448 |
| 4 | https://images.ctfassets.net/akd5x94cd0k6/7A12BcoRqFV4TiAOtUwlH1/3d73992c3b478da70a85cf4a1976d195/foto_4.jpeg?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 5220 |
| 5 | https://images.ctfassets.net/akd5x94cd0k6/6CXbEPmftQRoAdZfw6cqmt/26c9499edb5061979c275eb0a1d2a896/foto_5.jpeg?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 2738 |
| 6 | https://images.ctfassets.net/akd5x94cd0k6/2GpSfWq3T7auYa4Y2VSa7l/fbf66f0a114538756ada21909f07a6b2/foto_10.jpeg?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 4944 |
| 7 | https://images.ctfassets.net/akd5x94cd0k6/5P8ecV497vS4AJKklbLiaa/230d8ef5d71b2f89d53c5b6ad2ed3813/foto_6.jpeg?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 4006 |
| 8 | https://images.ctfassets.net/akd5x94cd0k6/K8KaEHPBmJ8sHBzoIfL1f/929557a5985b3a57981e48104e669443/foto_7.jpeg?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 4624 |
| 9 | https://images.ctfassets.net/akd5x94cd0k6/TeV0En426121Ulv8f8Fga/a673d3db60e0528b53dbe82ef0b42a75/foto_9.jpeg?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 3926 |
| 10 | https://images.ctfassets.net/akd5x94cd0k6/4p21nZLr4JFaYddJuxYYvS/118a5d3c413123a23c9e0f84cd6d3604/foto_8.jpeg?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 4556 |
| 11 | https://images.ctfassets.net/akd5x94cd0k6/5Z8bZfnnY40sqtb2GAlzHF/049695b7e90f45354e12bc4f2918ff14/foto_11.jpeg?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 7904 |
| 12 | https://images.ctfassets.net/akd5x94cd0k6/62OfrUbVlE30jA849ZUnWa/2c701e6140ae207a4a26ef127337635b/foto_12.jpeg?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 5320 |

Versionet e mëdha të kontrolluara:

- 1: https://images.ctfassets.net/akd5x94cd0k6/63X8JUACbisIPss79KRQ7q/7c8aec10ef95f1272e9d13d20099922d/foto_1.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)
- 2: https://images.ctfassets.net/akd5x94cd0k6/1m6SPA8z9vNR2x6CZ0Bngb/5938e5340b2b2f41cdee709609173a73/foto_2.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)
- 3: https://images.ctfassets.net/akd5x94cd0k6/2jElFznSN2KMZwshKw3KPl/8bf13782f2dd83e100a257e43050d37a/foto_3.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)
- 4: https://images.ctfassets.net/akd5x94cd0k6/7A12BcoRqFV4TiAOtUwlH1/3d73992c3b478da70a85cf4a1976d195/foto_4.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)
- 5: https://images.ctfassets.net/akd5x94cd0k6/6CXbEPmftQRoAdZfw6cqmt/26c9499edb5061979c275eb0a1d2a896/foto_5.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)
- 6: https://images.ctfassets.net/akd5x94cd0k6/2GpSfWq3T7auYa4Y2VSa7l/fbf66f0a114538756ada21909f07a6b2/foto_10.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)
- 7: https://images.ctfassets.net/akd5x94cd0k6/5P8ecV497vS4AJKklbLiaa/230d8ef5d71b2f89d53c5b6ad2ed3813/foto_6.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)
- 8: https://images.ctfassets.net/akd5x94cd0k6/K8KaEHPBmJ8sHBzoIfL1f/929557a5985b3a57981e48104e669443/foto_7.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)
- 9: https://images.ctfassets.net/akd5x94cd0k6/TeV0En426121Ulv8f8Fga/a673d3db60e0528b53dbe82ef0b42a75/foto_9.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)
- 10: https://images.ctfassets.net/akd5x94cd0k6/4p21nZLr4JFaYddJuxYYvS/118a5d3c413123a23c9e0f84cd6d3604/foto_8.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)
- 11: https://images.ctfassets.net/akd5x94cd0k6/5Z8bZfnnY40sqtb2GAlzHF/049695b7e90f45354e12bc4f2918ff14/foto_11.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)
- 12: https://images.ctfassets.net/akd5x94cd0k6/62OfrUbVlE30jA849ZUnWa/2c701e6140ae207a4a26ef127337635b/foto_12.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)

</details>

### DIRA-94145
<a id="dira-94145"></a>

**Banesë me 2 dhoma gjumi në Fushë Kosovë, Fushë Kosovë** · DIRA Real Estate

| Fusha | Vlera |
|---|---|
| ID e referencës | DIRA-94145 (ID në bazën e të dhënave: 97) |
| Agjencia | DIRA Real Estate |
| Titulli i ruajtur | Banesë me 2 dhoma gjumi në Fushë Kosovë, Fushë Kosovë |
| Titulli origjinal | nuk u regjistrua gjatë hulumtimit; hape lidhjen për ta parë |
| Çmimi mujor | 240 € (per month) |
| Qyteti | Fushë Kosovë |
| Lagjja | Fushë Kosovë (objekti: Kompleksi Euromed) |
| Rruga | Rr. Nëna Terezë nr. 158 |
| Sipërfaqja | 75 m² |
| Dhoma gjumi | 2 |
| Banjo | 1 |
| Mobilimi | Po |
| Kati | nuk shënohet |
| Ngrohja | nuk shënohet |
| Parkimi | garazh i përfshirë |
| Pajisje të tjera nga burimi | nuk shënohen |
| Përshkrimi i ruajtur | Banesë 75 m² me 2 dhoma gjumi dhe 1 banjo, e mobiluar, garazh i përfshirë. (përmbledhje e fakteve nga burimi, jo tekst i kopjuar) |
| Disponueshmëria sipas burimit | not stated |
| Data e njoftimit sipas burimit | not stated |
| Lidhja origjinale | https://www.dirarealestate-ks.com/en/properties/94145 |
| Kontrolluar së fundi | 2026-12-25 |
| Të pasigurta (sipas hulumtimit) | streetAddress, availability, photoPermission, floor, heating, listedOrUpdatedDate |
| Shënime | Të dhënat lexuar nga faqja e njoftimit më 2026-12-25. Faqja nuk shënon disponueshmërinë e konfirmuar; leja për fotografi nuk ekziston. |
| Statusi në sistem | pending, jo e disponueshme, jo demo, nuk është publikuar |
| Gjetur në burim | Po |
| Verifikuar pavarësisht | Jo (details_verified=0) |
| Disponueshmëria e konfirmuar | Jo (availability_confirmed=0) |
| Leja për foto | Jo (photos_permission=none) |
| Leja për publikim | Jo (listing_permission=none) |

#### Galeria e fotove: DIRA-94145

Galeria origjinale: https://www.dirarealestate-ks.com/en/properties/94145

| Niveli | Gjendja |
|---|---|
| Shfaqur në galerinë origjinale të njoftimit | Po: 8 foto të lexuara nga HTML-ja e faqes së këtij njoftimi më 2026-12-25 (numri sipas hulumtimit: 8) |
| URL e fotos e aksesueshme | 8 nga 8 (HTTP 200, lloji image/*) |
| Parapamja e shfaqur | Po: 8 nga 8 u ngarkuan dhe u vizatuan në një shfletues (Edge, pa referues) |
| Pronësia ose leja për ripërdorim | Jo e konfirmuar; nuk ka dëshmi |
| Verifikim i pavarur i fotove | Jo |

Fotot më poshtë janë versioni i madh (`w=1920&h=1080`), i njëjti format URL që faqja përdor për pamjen kryesore; ky version kontrollohet i aksesueshëm për të gjitha fotot. Vetë miniaturat (`w=200`) janë të listuara në tabelën e URL-ve më poshtë.

Fotot e DIRA-94145 (8), në rendin e galerisë origjinale:

![DIRA-94145 foto 1](https://images.ctfassets.net/akd5x94cd0k6/USaLvQuekgf0Xw5saMF84/e08faa23037bef44a9c57ad8668d33d3/foto_1.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill)
![DIRA-94145 foto 2](https://images.ctfassets.net/akd5x94cd0k6/3skWMpmJLJ68xOwsNShlie/b7f7c418cf4b401a75b7b86393f09b7e/foto_2.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill)
![DIRA-94145 foto 3](https://images.ctfassets.net/akd5x94cd0k6/3UmkSH651YbmOzHp9rCe87/71f1457a72ed37fde4d3f64b2ce78131/foto_3.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill)
![DIRA-94145 foto 4](https://images.ctfassets.net/akd5x94cd0k6/1Itm5nXdQRj6Swxv4rdduG/1e60054f52d1628ca855a93a577767cc/foto_4.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill)
![DIRA-94145 foto 5](https://images.ctfassets.net/akd5x94cd0k6/2hM3DygJqFhOeaCXSXVYC3/ff97fbb59ed644f5653319a0ca1d6471/foto_5.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill)
![DIRA-94145 foto 6](https://images.ctfassets.net/akd5x94cd0k6/JDUicZWu2PnwFttxx6uVu/00b8754addfce20b29bf96f3195fbd6b/foto_6.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill)
![DIRA-94145 foto 7](https://images.ctfassets.net/akd5x94cd0k6/45JvGjjLn7GduMnEuDagbU/bcb7bdb1c88ec6b03c4f857467311f20/foto_7.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill)
![DIRA-94145 foto 8](https://images.ctfassets.net/akd5x94cd0k6/1bjI5NWRW74nrGZcmHSGb7/abe1a83913a9edb7a8cff7814b7c52e9/foto_8.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill)

<details><summary>URL-të e fotove (të drejtpërdrejta)</summary>

| # | URL origjinale | HTTP | Lloji | Madhësia (bajt) |
|---|---|---|---|---|
| 1 | https://images.ctfassets.net/akd5x94cd0k6/USaLvQuekgf0Xw5saMF84/e08faa23037bef44a9c57ad8668d33d3/foto_1.jpeg?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 3594 |
| 2 | https://images.ctfassets.net/akd5x94cd0k6/3skWMpmJLJ68xOwsNShlie/b7f7c418cf4b401a75b7b86393f09b7e/foto_2.jpeg?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 3076 |
| 3 | https://images.ctfassets.net/akd5x94cd0k6/3UmkSH651YbmOzHp9rCe87/71f1457a72ed37fde4d3f64b2ce78131/foto_3.jpeg?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 3280 |
| 4 | https://images.ctfassets.net/akd5x94cd0k6/1Itm5nXdQRj6Swxv4rdduG/1e60054f52d1628ca855a93a577767cc/foto_4.jpeg?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 4236 |
| 5 | https://images.ctfassets.net/akd5x94cd0k6/2hM3DygJqFhOeaCXSXVYC3/ff97fbb59ed644f5653319a0ca1d6471/foto_5.jpeg?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 2130 |
| 6 | https://images.ctfassets.net/akd5x94cd0k6/JDUicZWu2PnwFttxx6uVu/00b8754addfce20b29bf96f3195fbd6b/foto_6.jpeg?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 3602 |
| 7 | https://images.ctfassets.net/akd5x94cd0k6/45JvGjjLn7GduMnEuDagbU/bcb7bdb1c88ec6b03c4f857467311f20/foto_7.jpeg?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 4332 |
| 8 | https://images.ctfassets.net/akd5x94cd0k6/1bjI5NWRW74nrGZcmHSGb7/abe1a83913a9edb7a8cff7814b7c52e9/foto_8.jpeg?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 3682 |

Versionet e mëdha të kontrolluara:

- 1: https://images.ctfassets.net/akd5x94cd0k6/USaLvQuekgf0Xw5saMF84/e08faa23037bef44a9c57ad8668d33d3/foto_1.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)
- 2: https://images.ctfassets.net/akd5x94cd0k6/3skWMpmJLJ68xOwsNShlie/b7f7c418cf4b401a75b7b86393f09b7e/foto_2.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)
- 3: https://images.ctfassets.net/akd5x94cd0k6/3UmkSH651YbmOzHp9rCe87/71f1457a72ed37fde4d3f64b2ce78131/foto_3.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)
- 4: https://images.ctfassets.net/akd5x94cd0k6/1Itm5nXdQRj6Swxv4rdduG/1e60054f52d1628ca855a93a577767cc/foto_4.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)
- 5: https://images.ctfassets.net/akd5x94cd0k6/2hM3DygJqFhOeaCXSXVYC3/ff97fbb59ed644f5653319a0ca1d6471/foto_5.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)
- 6: https://images.ctfassets.net/akd5x94cd0k6/JDUicZWu2PnwFttxx6uVu/00b8754addfce20b29bf96f3195fbd6b/foto_6.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)
- 7: https://images.ctfassets.net/akd5x94cd0k6/45JvGjjLn7GduMnEuDagbU/bcb7bdb1c88ec6b03c4f857467311f20/foto_7.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)
- 8: https://images.ctfassets.net/akd5x94cd0k6/1bjI5NWRW74nrGZcmHSGb7/abe1a83913a9edb7a8cff7814b7c52e9/foto_8.jpeg?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)

</details>

### DIRA-41258
<a id="dira-41258"></a>

**Banesë me 2 dhoma gjumi në Fushë Kosovë, Fushë Kosovë** · DIRA Real Estate

| Fusha | Vlera |
|---|---|
| ID e referencës | DIRA-41258 (ID në bazën e të dhënave: 98) |
| Agjencia | DIRA Real Estate |
| Titulli i ruajtur | Banesë me 2 dhoma gjumi në Fushë Kosovë, Fushë Kosovë |
| Titulli origjinal | nuk u regjistrua gjatë hulumtimit; hape lidhjen për ta parë |
| Çmimi mujor | 270 € (per month) |
| Qyteti | Fushë Kosovë |
| Lagjja | Fushë Kosovë |
| Rruga | Rr. Zahir Pajaziti |
| Sipërfaqja | 94 m² |
| Dhoma gjumi | 2 |
| Banjo | 1 |
| Mobilimi | Nuk dihet |
| Kati | 1 |
| Ngrohja | nuk shënohet |
| Parkimi | nuk shënohet |
| Pajisje të tjera nga burimi | ashensor |
| Përshkrimi i ruajtur | Banesë 94 m² me 2 dhoma gjumi dhe 1 banjo në katin 1, ashensor. (përmbledhje e fakteve nga burimi, jo tekst i kopjuar) |
| Disponueshmëria sipas burimit | not stated |
| Data e njoftimit sipas burimit | not stated |
| Lidhja origjinale | https://www.dirarealestate-ks.com/en/properties/41258 |
| Kontrolluar së fundi | 2026-12-25 |
| Të pasigurta (sipas hulumtimit) | streetAddress, availability, photoPermission, furnished, heating, listedOrUpdatedDate |
| Shënime | Të dhënat lexuar nga faqja e njoftimit më 2026-12-25. Faqja nuk shënon disponueshmërinë e konfirmuar; leja për fotografi nuk ekziston. |
| Statusi në sistem | pending, jo e disponueshme, jo demo, nuk është publikuar |
| Gjetur në burim | Po |
| Verifikuar pavarësisht | Jo (details_verified=0) |
| Disponueshmëria e konfirmuar | Jo (availability_confirmed=0) |
| Leja për foto | Jo (photos_permission=none) |
| Leja për publikim | Jo (listing_permission=none) |

#### Galeria e fotove: DIRA-41258

Galeria origjinale: https://www.dirarealestate-ks.com/en/properties/41258

| Niveli | Gjendja |
|---|---|
| Shfaqur në galerinë origjinale të njoftimit | Po: 9 foto të lexuara nga HTML-ja e faqes së këtij njoftimi më 2026-12-25 (numri sipas hulumtimit: 9) |
| URL e fotos e aksesueshme | 9 nga 9 (HTTP 200, lloji image/*) |
| Parapamja e shfaqur | Po: 9 nga 9 u ngarkuan dhe u vizatuan në një shfletues (Edge, pa referues) |
| Pronësia ose leja për ripërdorim | Jo e konfirmuar; nuk ka dëshmi |
| Verifikim i pavarur i fotove | Jo |

Fotot më poshtë janë versioni i madh (`w=1920&h=1080`), i njëjti format URL që faqja përdor për pamjen kryesore; ky version kontrollohet i aksesueshëm për të gjitha fotot. Vetë miniaturat (`w=200`) janë të listuara në tabelën e URL-ve më poshtë.

Fotot e DIRA-41258 (9), në rendin e galerisë origjinale:

![DIRA-41258 foto 1](https://images.ctfassets.net/akd5x94cd0k6/5E6scYfBmsTv2aJV0xNwEl/29c60d55a486506823f677401d99a7fc/foto_11.jpg?w=1920&h=1080&q=90&fm=webp&fit=fill)
![DIRA-41258 foto 2](https://images.ctfassets.net/akd5x94cd0k6/2qoIpaYm3tD1f24zrdEq2a/3c8f98c73d21b009d5ae7f30f7ba7aed/foto_22.jpg?w=1920&h=1080&q=90&fm=webp&fit=fill)
![DIRA-41258 foto 3](https://images.ctfassets.net/akd5x94cd0k6/2Pt6oWgP2RIaywbCfkoWyg/ee16d3f52b0071263df2b6c0eed17c41/1.1.webp?w=1920&h=1080&q=90&fm=webp&fit=fill)
![DIRA-41258 foto 4](https://images.ctfassets.net/akd5x94cd0k6/2PMLLUVl9h0L75L1febA5I/7b120a4ff374be4fd71274965b090261/7.7.webp?w=1920&h=1080&q=90&fm=webp&fit=fill)
![DIRA-41258 foto 5](https://images.ctfassets.net/akd5x94cd0k6/3ucWy4OHPa9YDuPLZ6X6fP/02f2258c8135286d823ac28b7021f100/6.6.webp?w=1920&h=1080&q=90&fm=webp&fit=fill)
![DIRA-41258 foto 6](https://images.ctfassets.net/akd5x94cd0k6/42sA0RHgzwHtY24cAuAmS0/424d5b998f748b6e03d92384bdd7a701/2.2.webp?w=1920&h=1080&q=90&fm=webp&fit=fill)
![DIRA-41258 foto 7](https://images.ctfassets.net/akd5x94cd0k6/2O8MYXBinQeVvOmD3lalYP/a6e7396809a5b6e23210d6668ceff352/5.5.webp?w=1920&h=1080&q=90&fm=webp&fit=fill)
![DIRA-41258 foto 8](https://images.ctfassets.net/akd5x94cd0k6/4Q2SttilKOlnkpKyXgU4XQ/056289155c89b2d14bed000a7c9f0184/3.3.webp?w=1920&h=1080&q=90&fm=webp&fit=fill)
![DIRA-41258 foto 9](https://images.ctfassets.net/akd5x94cd0k6/pdYKXEP15L1gpxGYSVTPr/dbf492eab2be4149f1c61e78c235ab32/4.4.webp?w=1920&h=1080&q=90&fm=webp&fit=fill)

<details><summary>URL-të e fotove (të drejtpërdrejta)</summary>

| # | URL origjinale | HTTP | Lloji | Madhësia (bajt) |
|---|---|---|---|---|
| 1 | https://images.ctfassets.net/akd5x94cd0k6/5E6scYfBmsTv2aJV0xNwEl/29c60d55a486506823f677401d99a7fc/foto_11.jpg?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 14264 |
| 2 | https://images.ctfassets.net/akd5x94cd0k6/2qoIpaYm3tD1f24zrdEq2a/3c8f98c73d21b009d5ae7f30f7ba7aed/foto_22.jpg?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 7276 |
| 3 | https://images.ctfassets.net/akd5x94cd0k6/2Pt6oWgP2RIaywbCfkoWyg/ee16d3f52b0071263df2b6c0eed17c41/1.1.webp?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 2508 |
| 4 | https://images.ctfassets.net/akd5x94cd0k6/2PMLLUVl9h0L75L1febA5I/7b120a4ff374be4fd71274965b090261/7.7.webp?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 4188 |
| 5 | https://images.ctfassets.net/akd5x94cd0k6/3ucWy4OHPa9YDuPLZ6X6fP/02f2258c8135286d823ac28b7021f100/6.6.webp?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 4544 |
| 6 | https://images.ctfassets.net/akd5x94cd0k6/42sA0RHgzwHtY24cAuAmS0/424d5b998f748b6e03d92384bdd7a701/2.2.webp?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 4850 |
| 7 | https://images.ctfassets.net/akd5x94cd0k6/2O8MYXBinQeVvOmD3lalYP/a6e7396809a5b6e23210d6668ceff352/5.5.webp?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 4576 |
| 8 | https://images.ctfassets.net/akd5x94cd0k6/4Q2SttilKOlnkpKyXgU4XQ/056289155c89b2d14bed000a7c9f0184/3.3.webp?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 8730 |
| 9 | https://images.ctfassets.net/akd5x94cd0k6/pdYKXEP15L1gpxGYSVTPr/dbf492eab2be4149f1c61e78c235ab32/4.4.webp?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 8946 |

Versionet e mëdha të kontrolluara:

- 1: https://images.ctfassets.net/akd5x94cd0k6/5E6scYfBmsTv2aJV0xNwEl/29c60d55a486506823f677401d99a7fc/foto_11.jpg?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)
- 2: https://images.ctfassets.net/akd5x94cd0k6/2qoIpaYm3tD1f24zrdEq2a/3c8f98c73d21b009d5ae7f30f7ba7aed/foto_22.jpg?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)
- 3: https://images.ctfassets.net/akd5x94cd0k6/2Pt6oWgP2RIaywbCfkoWyg/ee16d3f52b0071263df2b6c0eed17c41/1.1.webp?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)
- 4: https://images.ctfassets.net/akd5x94cd0k6/2PMLLUVl9h0L75L1febA5I/7b120a4ff374be4fd71274965b090261/7.7.webp?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)
- 5: https://images.ctfassets.net/akd5x94cd0k6/3ucWy4OHPa9YDuPLZ6X6fP/02f2258c8135286d823ac28b7021f100/6.6.webp?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)
- 6: https://images.ctfassets.net/akd5x94cd0k6/42sA0RHgzwHtY24cAuAmS0/424d5b998f748b6e03d92384bdd7a701/2.2.webp?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)
- 7: https://images.ctfassets.net/akd5x94cd0k6/2O8MYXBinQeVvOmD3lalYP/a6e7396809a5b6e23210d6668ceff352/5.5.webp?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)
- 8: https://images.ctfassets.net/akd5x94cd0k6/4Q2SttilKOlnkpKyXgU4XQ/056289155c89b2d14bed000a7c9f0184/3.3.webp?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)
- 9: https://images.ctfassets.net/akd5x94cd0k6/pdYKXEP15L1gpxGYSVTPr/dbf492eab2be4149f1c61e78c235ab32/4.4.webp?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)

</details>

### DIRA-64461
<a id="dira-64461"></a>

**Banesë me 1 dhomë gjumi në Tophane, Prishtina** · DIRA Real Estate

| Fusha | Vlera |
|---|---|
| ID e referencës | DIRA-64461 (ID në bazën e të dhënave: 99) |
| Agjencia | DIRA Real Estate |
| Titulli i ruajtur | Banesë me 1 dhomë gjumi në Tophane, Prishtina |
| Titulli origjinal | nuk u regjistrua gjatë hulumtimit; hape lidhjen për ta parë |
| Çmimi mujor | 350 € (per month) |
| Qyteti | Prishtina |
| Lagjja | Tophane |
| Rruga | Rr. Kadri Gjata nr. 25 |
| Sipërfaqja | 55 m² |
| Dhoma gjumi | 1 |
| Banjo | 1 |
| Mobilimi | Nuk dihet |
| Kati | 1 |
| Ngrohja | nuk shënohet |
| Parkimi | nuk shënohet |
| Pajisje të tjera nga burimi | nuk shënohen |
| Përshkrimi i ruajtur | Banesë 55 m² me 1 dhomë gjumi dhe 1 banjo në katin 1. (përmbledhje e fakteve nga burimi, jo tekst i kopjuar) |
| Disponueshmëria sipas burimit | not stated |
| Data e njoftimit sipas burimit | not stated |
| Lidhja origjinale | https://www.dirarealestate-ks.com/en/properties/64461 |
| Kontrolluar së fundi | 2026-12-25 |
| Të pasigurta (sipas hulumtimit) | streetAddress, availability, photoPermission, furnished, heating, listedOrUpdatedDate |
| Shënime | Burimi e shënon si të përshtatshme për banim ose zyrë; kontrollo përdorimin me agjencinë. |
| Statusi në sistem | pending, jo e disponueshme, jo demo, nuk është publikuar |
| Gjetur në burim | Po |
| Verifikuar pavarësisht | Jo (details_verified=0) |
| Disponueshmëria e konfirmuar | Jo (availability_confirmed=0) |
| Leja për foto | Jo (photos_permission=none) |
| Leja për publikim | Jo (listing_permission=none) |

#### Galeria e fotove: DIRA-64461

Galeria origjinale: https://www.dirarealestate-ks.com/en/properties/64461

| Niveli | Gjendja |
|---|---|
| Shfaqur në galerinë origjinale të njoftimit | Po: 5 foto të lexuara nga HTML-ja e faqes së këtij njoftimi më 2026-12-25 (numri sipas hulumtimit: 5) |
| URL e fotos e aksesueshme | 5 nga 5 (HTTP 200, lloji image/*) |
| Parapamja e shfaqur | Po: 5 nga 5 u ngarkuan dhe u vizatuan në një shfletues (Edge, pa referues) |
| Pronësia ose leja për ripërdorim | Jo e konfirmuar; nuk ka dëshmi |
| Verifikim i pavarur i fotove | Jo |

Fotot më poshtë janë versioni i madh (`w=1920&h=1080`), i njëjti format URL që faqja përdor për pamjen kryesore; ky version kontrollohet i aksesueshëm për të gjitha fotot. Vetë miniaturat (`w=200`) janë të listuara në tabelën e URL-ve më poshtë.

Fotot e DIRA-64461 (5), në rendin e galerisë origjinale:

![DIRA-64461 foto 1](https://images.ctfassets.net/akd5x94cd0k6/7dFCgEusSzKedJl6t9OxZi/8b11e735d54d555860526fe3769f67ed/foto_1.jpg?w=1920&h=1080&q=90&fm=webp&fit=fill)
![DIRA-64461 foto 2](https://images.ctfassets.net/akd5x94cd0k6/4JUR4o0cfrwEXaCydMIGlv/ba74cfe7b6e0928a5ba0b3da278b127d/foto_2.jpg?w=1920&h=1080&q=90&fm=webp&fit=fill)
![DIRA-64461 foto 3](https://images.ctfassets.net/akd5x94cd0k6/4UF91Fas0sArEZeIPnANzM/af5ade833658a276884bfe1e8ab5b9f3/foto_3.jpg?w=1920&h=1080&q=90&fm=webp&fit=fill)
![DIRA-64461 foto 4](https://images.ctfassets.net/akd5x94cd0k6/2S2j7pWqUbrcw2YbEmIZvx/8f21246f05701737459441c8246e4df3/foto_4.jpg?w=1920&h=1080&q=90&fm=webp&fit=fill)
![DIRA-64461 foto 5](https://images.ctfassets.net/akd5x94cd0k6/6xTDNzYb9QrEq0Gpsk9GkF/2836ecd59dded3e8d9219b786328b7ad/foto_5.jpg?w=1920&h=1080&q=90&fm=webp&fit=fill)

<details><summary>URL-të e fotove (të drejtpërdrejta)</summary>

| # | URL origjinale | HTTP | Lloji | Madhësia (bajt) |
|---|---|---|---|---|
| 1 | https://images.ctfassets.net/akd5x94cd0k6/7dFCgEusSzKedJl6t9OxZi/8b11e735d54d555860526fe3769f67ed/foto_1.jpg?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 4178 |
| 2 | https://images.ctfassets.net/akd5x94cd0k6/4JUR4o0cfrwEXaCydMIGlv/ba74cfe7b6e0928a5ba0b3da278b127d/foto_2.jpg?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 6434 |
| 3 | https://images.ctfassets.net/akd5x94cd0k6/4UF91Fas0sArEZeIPnANzM/af5ade833658a276884bfe1e8ab5b9f3/foto_3.jpg?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 6776 |
| 4 | https://images.ctfassets.net/akd5x94cd0k6/2S2j7pWqUbrcw2YbEmIZvx/8f21246f05701737459441c8246e4df3/foto_4.jpg?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 7914 |
| 5 | https://images.ctfassets.net/akd5x94cd0k6/6xTDNzYb9QrEq0Gpsk9GkF/2836ecd59dded3e8d9219b786328b7ad/foto_5.jpg?w=200&q=75&fm=webp&fit=fill | 200 | image/webp | 9892 |

Versionet e mëdha të kontrolluara:

- 1: https://images.ctfassets.net/akd5x94cd0k6/7dFCgEusSzKedJl6t9OxZi/8b11e735d54d555860526fe3769f67ed/foto_1.jpg?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)
- 2: https://images.ctfassets.net/akd5x94cd0k6/4JUR4o0cfrwEXaCydMIGlv/ba74cfe7b6e0928a5ba0b3da278b127d/foto_2.jpg?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)
- 3: https://images.ctfassets.net/akd5x94cd0k6/4UF91Fas0sArEZeIPnANzM/af5ade833658a276884bfe1e8ab5b9f3/foto_3.jpg?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)
- 4: https://images.ctfassets.net/akd5x94cd0k6/2S2j7pWqUbrcw2YbEmIZvx/8f21246f05701737459441c8246e4df3/foto_4.jpg?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)
- 5: https://images.ctfassets.net/akd5x94cd0k6/6xTDNzYb9QrEq0Gpsk9GkF/2836ecd59dded3e8d9219b786328b7ad/foto_5.jpg?w=1920&h=1080&q=90&fm=webp&fit=fill (HTTP 200, image/webp)

</details>

### DOM-960
<a id="dom-960"></a>

**Shtëpi me 3 dhoma gjumi në Qendresa Home, Prishtinë** · Domino Real Estate

| Fusha | Vlera |
|---|---|
| ID e referencës | DOM-960 (ID në bazën e të dhënave: 71) |
| Agjencia | Domino Real Estate |
| Titulli i ruajtur | Shtëpi me 3 dhoma gjumi në Qendresa Home, Prishtinë |
| Titulli origjinal | nuk u regjistrua gjatë hulumtimit; hape lidhjen për ta parë |
| Çmimi mujor | 1500 € (për muaj) |
| Qyteti | Prishtina |
| Lagjja | Qendresa Home |
| Rruga | nuk shënohet |
| Sipërfaqja | 200 m² |
| Dhoma gjumi | 3 |
| Banjo | 2 |
| Mobilimi | Po |
| Kati | nuk shënohet |
| Ngrohja | nuk shënohet |
| Parkimi | parking |
| Pajisje të tjera nga burimi | 2 ballkone, depo, oborr privat (sipas përshkrimit) |
| Përshkrimi i ruajtur | Shtëpi 200 m² me 3 dhoma gjumi dhe 2 banjo, e mobiluar. Ka 2 ballkone, vend parkimi, dhomë ndenjeje, kuzhinë, depo dhe oborr privat. (përmbledhje e fakteve nga burimi, jo tekst i kopjuar) |
| Disponueshmëria sipas burimit | not stated |
| Data e njoftimit sipas burimit | not stated |
| Lidhja origjinale | https://domino-ks.com/en/properties/DOM-960 |
| Kontrolluar së fundi | 2026-12-24 |
| Të pasigurta (sipas hulumtimit) | streetAddress, availability, listedOrUpdatedDate, floor, heating |
| Shënime | Çmimi, sipërfaqja, dhomat, banjot dhe pajisjet lexuar nga faqja e njoftimit më 2026-12-24. Faqja nuk shënon adresën e pronës, katin, ngrohjen, disponueshmërinë apo datën e njoftimit. Oborri privat (3.5 ari) përmendet vetëm në përshkrimin e burimit. |
| Statusi në sistem | pending, jo e disponueshme, jo demo, nuk është publikuar |
| Gjetur në burim | Po |
| Verifikuar pavarësisht | Jo (details_verified=0) |
| Disponueshmëria e konfirmuar | Jo (availability_confirmed=0) |
| Leja për foto | Jo (photos_permission=none) |
| Leja për publikim | Jo (listing_permission=none) |

#### Galeria e fotove: DOM-960

Galeria origjinale: https://domino-ks.com/en/properties/DOM-960

| Niveli | Gjendja |
|---|---|
| Shfaqur në galerinë origjinale të njoftimit | Po: 9 foto të lexuara nga HTML-ja e faqes së këtij njoftimi më 2026-12-25 (numri sipas hulumtimit: 9) |
| URL e fotos e aksesueshme | 9 nga 9 (HTTP 200, lloji image/*) |
| Parapamja e shfaqur | Po: 9 nga 9 u ngarkuan dhe u vizatuan në një shfletues (Edge, pa referues) |
| Pronësia ose leja për ripërdorim | Jo e konfirmuar; nuk ka dëshmi |
| Verifikim i pavarur i fotove | Jo |

Fotot e DOM-960 (9), në rendin e galerisë origjinale:

![DOM-960 foto 1](https://api.domino-ks.com/api/v1/media/properties/cmxx3o0x10jorwctpl7dbprnw/a2704bbd-2b1f-415b-b9c8-ea82ba796778-featured.webp)
![DOM-960 foto 2](https://api.domino-ks.com/api/v1/media/properties/cmxx3o0x10jorwctpl7dbprnw/0485ee4c-401e-4ff7-835d-f96725f752e7-gallery.webp)
![DOM-960 foto 3](https://api.domino-ks.com/api/v1/media/properties/cmxx3o0x10jorwctpl7dbprnw/0aea9e66-60b7-4394-8cfe-5cda91d0fce7-gallery.webp)
![DOM-960 foto 4](https://api.domino-ks.com/api/v1/media/properties/cmxx3o0x10jorwctpl7dbprnw/d4f7782a-4eb4-4ee1-8f3b-6138ef91d98c-gallery.webp)
![DOM-960 foto 5](https://api.domino-ks.com/api/v1/media/properties/cmxx3o0x10jorwctpl7dbprnw/ea1bf169-f4ed-4490-852e-0db8d4276872-gallery.webp)
![DOM-960 foto 6](https://api.domino-ks.com/api/v1/media/properties/cmxx3o0x10jorwctpl7dbprnw/0397ee0f-5675-4d14-9ac3-a7666ed4e0a4-gallery.webp)
![DOM-960 foto 7](https://api.domino-ks.com/api/v1/media/properties/cmxx3o0x10jorwctpl7dbprnw/f305fdef-2535-4430-b153-5b034fd020eb-gallery.webp)
![DOM-960 foto 8](https://api.domino-ks.com/api/v1/media/properties/cmxx3o0x10jorwctpl7dbprnw/bb3e9e85-629a-40cb-a136-8132bcd8fe52-gallery.webp)
![DOM-960 foto 9](https://api.domino-ks.com/api/v1/media/properties/cmxx3o0x10jorwctpl7dbprnw/ae4cae18-48af-442c-9b37-12224d443361-gallery.webp)

<details><summary>URL-të e fotove (të drejtpërdrejta)</summary>

| # | URL origjinale | HTTP | Lloji | Madhësia (bajt) |
|---|---|---|---|---|
| 1 | https://api.domino-ks.com/api/v1/media/properties/cmxx3o0x10jorwctpl7dbprnw/a2704bbd-2b1f-415b-b9c8-ea82ba796778-featured.webp | 200 | image/webp | 172226 |
| 2 | https://api.domino-ks.com/api/v1/media/properties/cmxx3o0x10jorwctpl7dbprnw/0485ee4c-401e-4ff7-835d-f96725f752e7-gallery.webp | 200 | image/webp | 116232 |
| 3 | https://api.domino-ks.com/api/v1/media/properties/cmxx3o0x10jorwctpl7dbprnw/0aea9e66-60b7-4394-8cfe-5cda91d0fce7-gallery.webp | 200 | image/webp | 89898 |
| 4 | https://api.domino-ks.com/api/v1/media/properties/cmxx3o0x10jorwctpl7dbprnw/d4f7782a-4eb4-4ee1-8f3b-6138ef91d98c-gallery.webp | 200 | image/webp | 81050 |
| 5 | https://api.domino-ks.com/api/v1/media/properties/cmxx3o0x10jorwctpl7dbprnw/ea1bf169-f4ed-4490-852e-0db8d4276872-gallery.webp | 200 | image/webp | 91710 |
| 6 | https://api.domino-ks.com/api/v1/media/properties/cmxx3o0x10jorwctpl7dbprnw/0397ee0f-5675-4d14-9ac3-a7666ed4e0a4-gallery.webp | 200 | image/webp | 65114 |
| 7 | https://api.domino-ks.com/api/v1/media/properties/cmxx3o0x10jorwctpl7dbprnw/f305fdef-2535-4430-b153-5b034fd020eb-gallery.webp | 200 | image/webp | 65652 |
| 8 | https://api.domino-ks.com/api/v1/media/properties/cmxx3o0x10jorwctpl7dbprnw/bb3e9e85-629a-40cb-a136-8132bcd8fe52-gallery.webp | 200 | image/webp | 72868 |
| 9 | https://api.domino-ks.com/api/v1/media/properties/cmxx3o0x10jorwctpl7dbprnw/ae4cae18-48af-442c-9b37-12224d443361-gallery.webp | 200 | image/webp | 64144 |

</details>

### DOM-959
<a id="dom-959"></a>

**Apartament me 1 dhomë gjumi në Ulpianë, Prishtinë** · Domino Real Estate

| Fusha | Vlera |
|---|---|
| ID e referencës | DOM-959 (ID në bazën e të dhënave: 72) |
| Agjencia | Domino Real Estate |
| Titulli i ruajtur | Apartament me 1 dhomë gjumi në Ulpianë, Prishtinë |
| Titulli origjinal | nuk u regjistrua gjatë hulumtimit; hape lidhjen për ta parë |
| Çmimi mujor | 800 € (për muaj) |
| Qyteti | Prishtina |
| Lagjja | Ulpianë |
| Rruga | nuk shënohet |
| Sipërfaqja | 68 m² |
| Dhoma gjumi | 1 |
| Banjo | 1 |
| Mobilimi | Po |
| Kati | nuk shënohet |
| Ngrohja | nuk shënohet |
| Parkimi | parking |
| Pajisje të tjera nga burimi | Termokos, 1 ballkon |
| Përshkrimi i ruajtur | Apartament 68 m² me 1 dhomë gjumi dhe 1 banjo, i mobiluar. Ngrohje Termokos, 1 ballkon dhe vend parkimi. (përmbledhje e fakteve nga burimi, jo tekst i kopjuar) |
| Disponueshmëria sipas burimit | not stated |
| Data e njoftimit sipas burimit | not stated |
| Lidhja origjinale | https://domino-ks.com/en/properties/DOM-959 |
| Kontrolluar së fundi | 2026-12-24 |
| Të pasigurta (sipas hulumtimit) | streetAddress, availability, listedOrUpdatedDate, floor |
| Shënime | Çmimi, sipërfaqja, dhomat, banjot dhe pajisjet lexuar nga faqja e njoftimit më 2026-12-24. Faqja nuk shënon adresën, katin, disponueshmërinë apo datën. |
| Statusi në sistem | pending, jo e disponueshme, jo demo, nuk është publikuar |
| Gjetur në burim | Po |
| Verifikuar pavarësisht | Jo (details_verified=0) |
| Disponueshmëria e konfirmuar | Jo (availability_confirmed=0) |
| Leja për foto | Jo (photos_permission=none) |
| Leja për publikim | Jo (listing_permission=none) |

#### Galeria e fotove: DOM-959

Galeria origjinale: https://domino-ks.com/en/properties/DOM-959

| Niveli | Gjendja |
|---|---|
| Shfaqur në galerinë origjinale të njoftimit | Po: 7 foto të lexuara nga HTML-ja e faqes së këtij njoftimi më 2026-12-25 (numri sipas hulumtimit: 7) |
| URL e fotos e aksesueshme | 7 nga 7 (HTTP 200, lloji image/*) |
| Parapamja e shfaqur | Po: 7 nga 7 u ngarkuan dhe u vizatuan në një shfletues (Edge, pa referues) |
| Pronësia ose leja për ripërdorim | Jo e konfirmuar; nuk ka dëshmi |
| Verifikim i pavarur i fotove | Jo |

Fotot e DOM-959 (7), në rendin e galerisë origjinale:

![DOM-959 foto 1](https://api.domino-ks.com/api/v1/media/properties/cmxt5km6u00rywctp7kvv9wrs/3a3562af-ec97-48cc-ac28-ef125a7037b0-featured.webp)
![DOM-959 foto 2](https://api.domino-ks.com/api/v1/media/properties/cmxt5km6u00rywctp7kvv9wrs/7575b948-08f7-4c76-98e1-c8de87dcb718-gallery.webp)
![DOM-959 foto 3](https://api.domino-ks.com/api/v1/media/properties/cmxt5km6u00rywctp7kvv9wrs/f6ec7a78-5200-456d-a648-587d9aecc89c-gallery.webp)
![DOM-959 foto 4](https://api.domino-ks.com/api/v1/media/properties/cmxt5km6u00rywctp7kvv9wrs/8a6b0087-1b7e-4c8b-a5b9-5292e774a51a-gallery.webp)
![DOM-959 foto 5](https://api.domino-ks.com/api/v1/media/properties/cmxt5km6u00rywctp7kvv9wrs/e3a7fa07-e0a2-41ee-8a99-5d4a48ab2a99-gallery.webp)
![DOM-959 foto 6](https://api.domino-ks.com/api/v1/media/properties/cmxt5km6u00rywctp7kvv9wrs/acf74133-af3a-49a5-ad7f-17fdccfed265-gallery.webp)
![DOM-959 foto 7](https://api.domino-ks.com/api/v1/media/properties/cmxt5km6u00rywctp7kvv9wrs/8576fbcb-2567-4d86-896d-a1c01bf8365f-gallery.webp)

<details><summary>URL-të e fotove (të drejtpërdrejta)</summary>

| # | URL origjinale | HTTP | Lloji | Madhësia (bajt) |
|---|---|---|---|---|
| 1 | https://api.domino-ks.com/api/v1/media/properties/cmxt5km6u00rywctp7kvv9wrs/3a3562af-ec97-48cc-ac28-ef125a7037b0-featured.webp | 200 | image/webp | 101930 |
| 2 | https://api.domino-ks.com/api/v1/media/properties/cmxt5km6u00rywctp7kvv9wrs/7575b948-08f7-4c76-98e1-c8de87dcb718-gallery.webp | 200 | image/webp | 119256 |
| 3 | https://api.domino-ks.com/api/v1/media/properties/cmxt5km6u00rywctp7kvv9wrs/f6ec7a78-5200-456d-a648-587d9aecc89c-gallery.webp | 200 | image/webp | 95746 |
| 4 | https://api.domino-ks.com/api/v1/media/properties/cmxt5km6u00rywctp7kvv9wrs/8a6b0087-1b7e-4c8b-a5b9-5292e774a51a-gallery.webp | 200 | image/webp | 77920 |
| 5 | https://api.domino-ks.com/api/v1/media/properties/cmxt5km6u00rywctp7kvv9wrs/e3a7fa07-e0a2-41ee-8a99-5d4a48ab2a99-gallery.webp | 200 | image/webp | 86192 |
| 6 | https://api.domino-ks.com/api/v1/media/properties/cmxt5km6u00rywctp7kvv9wrs/acf74133-af3a-49a5-ad7f-17fdccfed265-gallery.webp | 200 | image/webp | 57536 |
| 7 | https://api.domino-ks.com/api/v1/media/properties/cmxt5km6u00rywctp7kvv9wrs/8576fbcb-2567-4d86-896d-a1c01bf8365f-gallery.webp | 200 | image/webp | 197140 |

</details>

### DOM-958
<a id="dom-958"></a>

**Apartament me 3 dhoma gjumi në Prishtina e Re, Prishtinë** · Domino Real Estate

| Fusha | Vlera |
|---|---|
| ID e referencës | DOM-958 (ID në bazën e të dhënave: 73) |
| Agjencia | Domino Real Estate |
| Titulli i ruajtur | Apartament me 3 dhoma gjumi në Prishtina e Re, Prishtinë |
| Titulli origjinal | nuk u regjistrua gjatë hulumtimit; hape lidhjen për ta parë |
| Çmimi mujor | 800 € (për muaj) |
| Qyteti | Prishtina |
| Lagjja | Prishtina e Re |
| Rruga | nuk shënohet |
| Sipërfaqja | 130 m² |
| Dhoma gjumi | 3 |
| Banjo | 3 |
| Mobilimi | Po |
| Kati | nuk shënohet |
| Ngrohja | nuk shënohet |
| Parkimi | nuk shënohet |
| Pajisje të tjera nga burimi | ngrohje elektrike, 2 ballkone |
| Përshkrimi i ruajtur | Apartament 130 m² me 3 dhoma gjumi dhe 3 banjo, i mobiluar. Ngrohje elektrike dhe 2 ballkone. (përmbledhje e fakteve nga burimi, jo tekst i kopjuar) |
| Disponueshmëria sipas burimit | not stated |
| Data e njoftimit sipas burimit | not stated |
| Lidhja origjinale | https://domino-ks.com/en/properties/DOM-958 |
| Kontrolluar së fundi | 2026-12-24 |
| Të pasigurta (sipas hulumtimit) | streetAddress, availability, listedOrUpdatedDate, floor, parking |
| Shënime | Çmimi, sipërfaqja, dhomat, banjot dhe pajisjet lexuar nga faqja e njoftimit më 2026-12-24. Faqja nuk shënon adresën, katin, parkimin, disponueshmërinë apo datën. |
| Statusi në sistem | pending, jo e disponueshme, jo demo, nuk është publikuar |
| Gjetur në burim | Po |
| Verifikuar pavarësisht | Jo (details_verified=0) |
| Disponueshmëria e konfirmuar | Jo (availability_confirmed=0) |
| Leja për foto | Jo (photos_permission=none) |
| Leja për publikim | Jo (listing_permission=none) |

#### Galeria e fotove: DOM-958

Galeria origjinale: https://domino-ks.com/en/properties/DOM-958

| Niveli | Gjendja |
|---|---|
| Shfaqur në galerinë origjinale të njoftimit | Po: 6 foto të lexuara nga HTML-ja e faqes së këtij njoftimi më 2026-12-25 (numri sipas hulumtimit: 6) |
| URL e fotos e aksesueshme | 6 nga 6 (HTTP 200, lloji image/*) |
| Parapamja e shfaqur | Po: 6 nga 6 u ngarkuan dhe u vizatuan në një shfletues (Edge, pa referues) |
| Pronësia ose leja për ripërdorim | Jo e konfirmuar; nuk ka dëshmi |
| Verifikim i pavarur i fotove | Jo |

Fotot e DOM-958 (6), në rendin e galerisë origjinale:

![DOM-958 foto 1](https://api.domino-ks.com/api/v1/media/properties/cmxt42ry100a9wctpekhrbhre/be8128fe-d944-45b1-9356-fb785b56a634-featured.webp)
![DOM-958 foto 2](https://api.domino-ks.com/api/v1/media/properties/cmxt42ry100a9wctpekhrbhre/64116423-3a51-4d65-8615-4a5db5e83137-gallery.webp)
![DOM-958 foto 3](https://api.domino-ks.com/api/v1/media/properties/cmxt42ry100a9wctpekhrbhre/a59a1fa8-01f4-4c24-9356-cf285d05b6fe-gallery.webp)
![DOM-958 foto 4](https://api.domino-ks.com/api/v1/media/properties/cmxt42ry100a9wctpekhrbhre/3a620301-6ba4-4295-aac2-fafefa8d602b-gallery.webp)
![DOM-958 foto 5](https://api.domino-ks.com/api/v1/media/properties/cmxt42ry100a9wctpekhrbhre/37d736f5-e794-4af6-b8c5-99d98ce446b5-gallery.webp)
![DOM-958 foto 6](https://api.domino-ks.com/api/v1/media/properties/cmxt42ry100a9wctpekhrbhre/6fcdee73-b594-4d93-b660-ddde30756af8-gallery.webp)

<details><summary>URL-të e fotove (të drejtpërdrejta)</summary>

| # | URL origjinale | HTTP | Lloji | Madhësia (bajt) |
|---|---|---|---|---|
| 1 | https://api.domino-ks.com/api/v1/media/properties/cmxt42ry100a9wctpekhrbhre/be8128fe-d944-45b1-9356-fb785b56a634-featured.webp | 200 | image/webp | 113436 |
| 2 | https://api.domino-ks.com/api/v1/media/properties/cmxt42ry100a9wctpekhrbhre/64116423-3a51-4d65-8615-4a5db5e83137-gallery.webp | 200 | image/webp | 102830 |
| 3 | https://api.domino-ks.com/api/v1/media/properties/cmxt42ry100a9wctpekhrbhre/a59a1fa8-01f4-4c24-9356-cf285d05b6fe-gallery.webp | 200 | image/webp | 81824 |
| 4 | https://api.domino-ks.com/api/v1/media/properties/cmxt42ry100a9wctpekhrbhre/3a620301-6ba4-4295-aac2-fafefa8d602b-gallery.webp | 200 | image/webp | 66744 |
| 5 | https://api.domino-ks.com/api/v1/media/properties/cmxt42ry100a9wctpekhrbhre/37d736f5-e794-4af6-b8c5-99d98ce446b5-gallery.webp | 200 | image/webp | 160344 |
| 6 | https://api.domino-ks.com/api/v1/media/properties/cmxt42ry100a9wctpekhrbhre/6fcdee73-b594-4d93-b660-ddde30756af8-gallery.webp | 200 | image/webp | 147650 |

</details>

### DOM-955
<a id="dom-955"></a>

**Apartament me 3 dhoma gjumi në Lakrishtë, Prishtinë** · Domino Real Estate

| Fusha | Vlera |
|---|---|
| ID e referencës | DOM-955 (ID në bazën e të dhënave: 74) |
| Agjencia | Domino Real Estate |
| Titulli i ruajtur | Apartament me 3 dhoma gjumi në Lakrishtë, Prishtinë |
| Titulli origjinal | nuk u regjistrua gjatë hulumtimit; hape lidhjen për ta parë |
| Çmimi mujor | 1000 € (për muaj) |
| Qyteti | Prishtina |
| Lagjja | Lakrishtë (objekti: Prime Residence 3) |
| Rruga | nuk shënohet |
| Sipërfaqja | 119 m² |
| Dhoma gjumi | 3 |
| Banjo | 1 |
| Mobilimi | Nuk dihet |
| Kati | nuk shënohet |
| Ngrohja | nuk shënohet |
| Parkimi | nuk shënohet |
| Pajisje të tjera nga burimi | ngrohje elektrike, 1 ballkon, depo, WC |
| Përshkrimi i ruajtur | Apartament 119 m² me 3 dhoma gjumi dhe 1 banjo, në ndërtesën Prime Residence 3. Ngrohje elektrike, 1 ballkon dhe depo. (përmbledhje e fakteve nga burimi, jo tekst i kopjuar) |
| Disponueshmëria sipas burimit | not stated |
| Data e njoftimit sipas burimit | not stated |
| Lidhja origjinale | https://domino-ks.com/en/properties/DOM-955 |
| Kontrolluar së fundi | 2026-12-24 |
| Të pasigurta (sipas hulumtimit) | streetAddress, availability, listedOrUpdatedDate, furnished, floor, parking |
| Shënime | Çmimi, sipërfaqja, dhomat dhe banjot lexuar nga faqja e njoftimit më 2026-12-24. Faqja nuk shënon nëse banesa është e mobiluar; në bazën e të dhënave ruhet si e pamobiluar vetëm sepse fusha nuk lejon vlerë të panjohur. Ndërtesa: Prime Residence 3 (sipas përshkrimit). |
| Statusi në sistem | pending, jo e disponueshme, jo demo, nuk është publikuar |
| Gjetur në burim | Po |
| Verifikuar pavarësisht | Jo (details_verified=0) |
| Disponueshmëria e konfirmuar | Jo (availability_confirmed=0) |
| Leja për foto | Jo (photos_permission=none) |
| Leja për publikim | Jo (listing_permission=none) |

#### Galeria e fotove: DOM-955

Galeria origjinale: https://domino-ks.com/en/properties/DOM-955

| Niveli | Gjendja |
|---|---|
| Shfaqur në galerinë origjinale të njoftimit | Po: 8 foto të lexuara nga HTML-ja e faqes së këtij njoftimi më 2026-12-25 (numri sipas hulumtimit: 8) |
| URL e fotos e aksesueshme | 8 nga 8 (HTTP 200, lloji image/*) |
| Parapamja e shfaqur | Po: 8 nga 8 u ngarkuan dhe u vizatuan në një shfletues (Edge, pa referues) |
| Pronësia ose leja për ripërdorim | Jo e konfirmuar; nuk ka dëshmi |
| Verifikim i pavarur i fotove | Jo |

Fotot e DOM-955 (8), në rendin e galerisë origjinale:

![DOM-955 foto 1](https://api.domino-ks.com/api/v1/media/properties/cmxssquxp16w6zfgj8figdc5u/02a77be9-f4dc-414c-9d88-537441e4187a-featured.webp)
![DOM-955 foto 2](https://api.domino-ks.com/api/v1/media/properties/cmxssquxp16w6zfgj8figdc5u/556dbcc9-0828-4c3c-9f96-b3aa1c5e61c9-gallery.webp)
![DOM-955 foto 3](https://api.domino-ks.com/api/v1/media/properties/cmxssquxp16w6zfgj8figdc5u/98ac80be-66dc-4143-92c2-de76bf866113-gallery.webp)
![DOM-955 foto 4](https://api.domino-ks.com/api/v1/media/properties/cmxssquxp16w6zfgj8figdc5u/bd92d921-476c-47c0-9b1c-377f2435d9b7-gallery.webp)
![DOM-955 foto 5](https://api.domino-ks.com/api/v1/media/properties/cmxssquxp16w6zfgj8figdc5u/5c93ff58-86fd-480f-a364-fd83f22ff35b-gallery.webp)
![DOM-955 foto 6](https://api.domino-ks.com/api/v1/media/properties/cmxssquxp16w6zfgj8figdc5u/c0f31864-35c8-48b8-9550-ae0438efeee2-gallery.webp)
![DOM-955 foto 7](https://api.domino-ks.com/api/v1/media/properties/cmxssquxp16w6zfgj8figdc5u/c917bdb3-54d6-40a8-a6be-26deceb1711d-gallery.webp)
![DOM-955 foto 8](https://api.domino-ks.com/api/v1/media/properties/cmxssquxp16w6zfgj8figdc5u/d9863d4e-2e5b-474c-8dbc-aa0cc5c45721-gallery.webp)

<details><summary>URL-të e fotove (të drejtpërdrejta)</summary>

| # | URL origjinale | HTTP | Lloji | Madhësia (bajt) |
|---|---|---|---|---|
| 1 | https://api.domino-ks.com/api/v1/media/properties/cmxssquxp16w6zfgj8figdc5u/02a77be9-f4dc-414c-9d88-537441e4187a-featured.webp | 200 | image/webp | 272798 |
| 2 | https://api.domino-ks.com/api/v1/media/properties/cmxssquxp16w6zfgj8figdc5u/556dbcc9-0828-4c3c-9f96-b3aa1c5e61c9-gallery.webp | 200 | image/webp | 84934 |
| 3 | https://api.domino-ks.com/api/v1/media/properties/cmxssquxp16w6zfgj8figdc5u/98ac80be-66dc-4143-92c2-de76bf866113-gallery.webp | 200 | image/webp | 67148 |
| 4 | https://api.domino-ks.com/api/v1/media/properties/cmxssquxp16w6zfgj8figdc5u/bd92d921-476c-47c0-9b1c-377f2435d9b7-gallery.webp | 200 | image/webp | 45814 |
| 5 | https://api.domino-ks.com/api/v1/media/properties/cmxssquxp16w6zfgj8figdc5u/5c93ff58-86fd-480f-a364-fd83f22ff35b-gallery.webp | 200 | image/webp | 43202 |
| 6 | https://api.domino-ks.com/api/v1/media/properties/cmxssquxp16w6zfgj8figdc5u/c0f31864-35c8-48b8-9550-ae0438efeee2-gallery.webp | 200 | image/webp | 41580 |
| 7 | https://api.domino-ks.com/api/v1/media/properties/cmxssquxp16w6zfgj8figdc5u/c917bdb3-54d6-40a8-a6be-26deceb1711d-gallery.webp | 200 | image/webp | 123288 |
| 8 | https://api.domino-ks.com/api/v1/media/properties/cmxssquxp16w6zfgj8figdc5u/d9863d4e-2e5b-474c-8dbc-aa0cc5c45721-gallery.webp | 200 | image/webp | 191342 |

</details>

### DOM-954
<a id="dom-954"></a>

**Apartament me 3 dhoma gjumi në Aktash, Prishtinë** · Domino Real Estate

| Fusha | Vlera |
|---|---|
| ID e referencës | DOM-954 (ID në bazën e të dhënave: 75) |
| Agjencia | Domino Real Estate |
| Titulli i ruajtur | Apartament me 3 dhoma gjumi në Aktash, Prishtinë |
| Titulli origjinal | nuk u regjistrua gjatë hulumtimit; hape lidhjen për ta parë |
| Çmimi mujor | 1050 € (për muaj) |
| Qyteti | Prishtina |
| Lagjja | Aktash |
| Rruga | nuk shënohet |
| Sipërfaqja | 110 m² |
| Dhoma gjumi | 3 |
| Banjo | 2 |
| Mobilimi | Po |
| Kati | nuk shënohet |
| Ngrohja | nuk shënohet |
| Parkimi | nuk shënohet |
| Pajisje të tjera nga burimi | ngrohje elektrike, 1 ballkon |
| Përshkrimi i ruajtur | Apartament 110 m² me 3 dhoma gjumi dhe 2 banjo, i mobiluar. Ngrohje elektrike dhe 1 ballkon. (përmbledhje e fakteve nga burimi, jo tekst i kopjuar) |
| Disponueshmëria sipas burimit | not stated |
| Data e njoftimit sipas burimit | not stated |
| Lidhja origjinale | https://domino-ks.com/en/properties/DOM-954 |
| Kontrolluar së fundi | 2026-12-24 |
| Të pasigurta (sipas hulumtimit) | streetAddress, availability, listedOrUpdatedDate, floor, parking |
| Shënime | Çmimi, sipërfaqja, dhomat, banjot dhe pajisjet lexuar nga faqja e njoftimit më 2026-12-24. Faqja nuk shënon adresën, katin, parkimin, disponueshmërinë apo datën. |
| Statusi në sistem | pending, jo e disponueshme, jo demo, nuk është publikuar |
| Gjetur në burim | Po |
| Verifikuar pavarësisht | Jo (details_verified=0) |
| Disponueshmëria e konfirmuar | Jo (availability_confirmed=0) |
| Leja për foto | Jo (photos_permission=none) |
| Leja për publikim | Jo (listing_permission=none) |

#### Galeria e fotove: DOM-954

Galeria origjinale: https://domino-ks.com/en/properties/DOM-954

| Niveli | Gjendja |
|---|---|
| Shfaqur në galerinë origjinale të njoftimit | Po: 7 foto të lexuara nga HTML-ja e faqes së këtij njoftimi më 2026-12-25 (numri sipas hulumtimit: 7) |
| URL e fotos e aksesueshme | 7 nga 7 (HTTP 200, lloji image/*) |
| Parapamja e shfaqur | Po: 7 nga 7 u ngarkuan dhe u vizatuan në një shfletues (Edge, pa referues) |
| Pronësia ose leja për ripërdorim | Jo e konfirmuar; nuk ka dëshmi |
| Verifikim i pavarur i fotove | Jo |

Fotot e DOM-954 (7), në rendin e galerisë origjinale:

![DOM-954 foto 1](https://api.domino-ks.com/api/v1/media/properties/cmxrl2gtg11i3zfgj78gqhxfp/80b81ba1-1428-4290-bf08-26ea97b4dd8b-featured.webp)
![DOM-954 foto 2](https://api.domino-ks.com/api/v1/media/properties/cmxrl2gtg11i3zfgj78gqhxfp/ce5e525d-e05b-45ce-b820-d586c6f4a2d0-gallery.webp)
![DOM-954 foto 3](https://api.domino-ks.com/api/v1/media/properties/cmxrl2gtg11i3zfgj78gqhxfp/c79c3b16-9446-4bfd-a0d0-5663e1e8263e-gallery.webp)
![DOM-954 foto 4](https://api.domino-ks.com/api/v1/media/properties/cmxrl2gtg11i3zfgj78gqhxfp/109c764e-6233-450f-8830-92e6ef686614-gallery.webp)
![DOM-954 foto 5](https://api.domino-ks.com/api/v1/media/properties/cmxrl2gtg11i3zfgj78gqhxfp/a0e69e97-97c9-4128-9d70-8d307ede633d-gallery.webp)
![DOM-954 foto 6](https://api.domino-ks.com/api/v1/media/properties/cmxrl2gtg11i3zfgj78gqhxfp/563fefb3-2880-434d-b2b3-29c48f53fa75-gallery.webp)
![DOM-954 foto 7](https://api.domino-ks.com/api/v1/media/properties/cmxrl2gtg11i3zfgj78gqhxfp/b2635ac0-9395-49c5-9ee3-6aac724a4bfc-gallery.webp)

<details><summary>URL-të e fotove (të drejtpërdrejta)</summary>

| # | URL origjinale | HTTP | Lloji | Madhësia (bajt) |
|---|---|---|---|---|
| 1 | https://api.domino-ks.com/api/v1/media/properties/cmxrl2gtg11i3zfgj78gqhxfp/80b81ba1-1428-4290-bf08-26ea97b4dd8b-featured.webp | 200 | image/webp | 100330 |
| 2 | https://api.domino-ks.com/api/v1/media/properties/cmxrl2gtg11i3zfgj78gqhxfp/ce5e525d-e05b-45ce-b820-d586c6f4a2d0-gallery.webp | 200 | image/webp | 57852 |
| 3 | https://api.domino-ks.com/api/v1/media/properties/cmxrl2gtg11i3zfgj78gqhxfp/c79c3b16-9446-4bfd-a0d0-5663e1e8263e-gallery.webp | 200 | image/webp | 80924 |
| 4 | https://api.domino-ks.com/api/v1/media/properties/cmxrl2gtg11i3zfgj78gqhxfp/109c764e-6233-450f-8830-92e6ef686614-gallery.webp | 200 | image/webp | 68354 |
| 5 | https://api.domino-ks.com/api/v1/media/properties/cmxrl2gtg11i3zfgj78gqhxfp/a0e69e97-97c9-4128-9d70-8d307ede633d-gallery.webp | 200 | image/webp | 92148 |
| 6 | https://api.domino-ks.com/api/v1/media/properties/cmxrl2gtg11i3zfgj78gqhxfp/563fefb3-2880-434d-b2b3-29c48f53fa75-gallery.webp | 200 | image/webp | 164254 |
| 7 | https://api.domino-ks.com/api/v1/media/properties/cmxrl2gtg11i3zfgj78gqhxfp/b2635ac0-9395-49c5-9ee3-6aac724a4bfc-gallery.webp | 200 | image/webp | 213796 |

</details>

### DOM-951
<a id="dom-951"></a>

**Apartament me 2 dhoma gjumi në Arbëri, Prishtinë** · Domino Real Estate

| Fusha | Vlera |
|---|---|
| ID e referencës | DOM-951 (ID në bazën e të dhënave: 76) |
| Agjencia | Domino Real Estate |
| Titulli i ruajtur | Apartament me 2 dhoma gjumi në Arbëri, Prishtinë |
| Titulli origjinal | nuk u regjistrua gjatë hulumtimit; hape lidhjen për ta parë |
| Çmimi mujor | 800 € (për muaj) |
| Qyteti | Prishtina |
| Lagjja | Arbëri |
| Rruga | nuk shënohet |
| Sipërfaqja | 85 m² |
| Dhoma gjumi | 2 |
| Banjo | 1 |
| Mobilimi | Po |
| Kati | nuk shënohet |
| Ngrohja | nuk shënohet |
| Parkimi | nuk shënohet |
| Pajisje të tjera nga burimi | pompë ngrohjeje, 1 ballkon, viti i ndërtimit 2020 |
| Përshkrimi i ruajtur | Apartament 85 m² me 2 dhoma gjumi dhe 1 banjo, i mobiluar, ndërtuar në vitin 2020. Ngrohje me pompë ngrohjeje dhe 1 ballkon. (përmbledhje e fakteve nga burimi, jo tekst i kopjuar) |
| Disponueshmëria sipas burimit | not stated |
| Data e njoftimit sipas burimit | not stated |
| Lidhja origjinale | https://domino-ks.com/en/properties/DOM-951 |
| Kontrolluar së fundi | 2026-12-24 |
| Të pasigurta (sipas hulumtimit) | streetAddress, availability, listedOrUpdatedDate, floor, parking |
| Shënime | Çmimi, sipërfaqja, dhomat, banjot, viti i ndërtimit dhe pajisjet lexuar nga faqja e njoftimit më 2026-12-24. Faqja nuk shënon adresën, katin, parkimin, disponueshmërinë apo datën. |
| Statusi në sistem | pending, jo e disponueshme, jo demo, nuk është publikuar |
| Gjetur në burim | Po |
| Verifikuar pavarësisht | Jo (details_verified=0) |
| Disponueshmëria e konfirmuar | Jo (availability_confirmed=0) |
| Leja për foto | Jo (photos_permission=none) |
| Leja për publikim | Jo (listing_permission=none) |

#### Galeria e fotove: DOM-951

Galeria origjinale: https://domino-ks.com/en/properties/DOM-951

| Niveli | Gjendja |
|---|---|
| Shfaqur në galerinë origjinale të njoftimit | Po: 7 foto të lexuara nga HTML-ja e faqes së këtij njoftimi më 2026-12-25 (numri sipas hulumtimit: 7) |
| URL e fotos e aksesueshme | 7 nga 7 (HTTP 200, lloji image/*) |
| Parapamja e shfaqur | Po: 7 nga 7 u ngarkuan dhe u vizatuan në një shfletues (Edge, pa referues) |
| Pronësia ose leja për ripërdorim | Jo e konfirmuar; nuk ka dëshmi |
| Verifikim i pavarur i fotove | Jo |

Fotot e DOM-951 (7), në rendin e galerisë origjinale:

![DOM-951 foto 1](https://api.domino-ks.com/api/v1/media/properties/cmxq9foz60rhpzfgje3nwapi0/9b974b83-b7a1-44d4-a553-f2e82a098fe7-featured.webp)
![DOM-951 foto 2](https://api.domino-ks.com/api/v1/media/properties/cmxq9foz60rhpzfgje3nwapi0/b96350af-715d-4e61-b673-43192f7bc41c-gallery.webp)
![DOM-951 foto 3](https://api.domino-ks.com/api/v1/media/properties/cmxq9foz60rhpzfgje3nwapi0/ef6d9211-efb3-4fa5-84c0-42cd3cb9e449-gallery.webp)
![DOM-951 foto 4](https://api.domino-ks.com/api/v1/media/properties/cmxq9foz60rhpzfgje3nwapi0/6e71522b-b49b-4557-b572-75864bd3ea88-gallery.webp)
![DOM-951 foto 5](https://api.domino-ks.com/api/v1/media/properties/cmxq9foz60rhpzfgje3nwapi0/02e9abef-4acb-4305-b304-06a137b26cbd-gallery.webp)
![DOM-951 foto 6](https://api.domino-ks.com/api/v1/media/properties/cmxq9foz60rhpzfgje3nwapi0/ee7c7df4-99c8-48bf-87f1-eab33405a6f8-gallery.webp)
![DOM-951 foto 7](https://api.domino-ks.com/api/v1/media/properties/cmxq9foz60rhpzfgje3nwapi0/4897ed9c-424c-4f14-8673-e501136f5ca1-gallery.webp)

<details><summary>URL-të e fotove (të drejtpërdrejta)</summary>

| # | URL origjinale | HTTP | Lloji | Madhësia (bajt) |
|---|---|---|---|---|
| 1 | https://api.domino-ks.com/api/v1/media/properties/cmxq9foz60rhpzfgje3nwapi0/9b974b83-b7a1-44d4-a553-f2e82a098fe7-featured.webp | 200 | image/webp | 95748 |
| 2 | https://api.domino-ks.com/api/v1/media/properties/cmxq9foz60rhpzfgje3nwapi0/b96350af-715d-4e61-b673-43192f7bc41c-gallery.webp | 200 | image/webp | 73868 |
| 3 | https://api.domino-ks.com/api/v1/media/properties/cmxq9foz60rhpzfgje3nwapi0/ef6d9211-efb3-4fa5-84c0-42cd3cb9e449-gallery.webp | 200 | image/webp | 91294 |
| 4 | https://api.domino-ks.com/api/v1/media/properties/cmxq9foz60rhpzfgje3nwapi0/6e71522b-b49b-4557-b572-75864bd3ea88-gallery.webp | 200 | image/webp | 109240 |
| 5 | https://api.domino-ks.com/api/v1/media/properties/cmxq9foz60rhpzfgje3nwapi0/02e9abef-4acb-4305-b304-06a137b26cbd-gallery.webp | 200 | image/webp | 50160 |
| 6 | https://api.domino-ks.com/api/v1/media/properties/cmxq9foz60rhpzfgje3nwapi0/ee7c7df4-99c8-48bf-87f1-eab33405a6f8-gallery.webp | 200 | image/webp | 96742 |
| 7 | https://api.domino-ks.com/api/v1/media/properties/cmxq9foz60rhpzfgje3nwapi0/4897ed9c-424c-4f14-8673-e501136f5ca1-gallery.webp | 200 | image/webp | 190088 |

</details>

### DOM-320
<a id="dom-320"></a>

**Apartament me 2 dhoma gjumi në Dardania, Prishtinë** · Domino Real Estate

| Fusha | Vlera |
|---|---|
| ID e referencës | DOM-320 (ID në bazën e të dhënave: 77) |
| Agjencia | Domino Real Estate |
| Titulli i ruajtur | Apartament me 2 dhoma gjumi në Dardania, Prishtinë |
| Titulli origjinal | nuk u regjistrua gjatë hulumtimit; hape lidhjen për ta parë |
| Çmimi mujor | 400 € (për muaj) |
| Qyteti | Prishtina |
| Lagjja | Dardania |
| Rruga | nuk shënohet |
| Sipërfaqja | 61 m² |
| Dhoma gjumi | 2 |
| Banjo | 2 |
| Mobilimi | Nuk dihet |
| Kati | nuk shënohet |
| Ngrohja | nuk shënohet |
| Parkimi | nuk shënohet |
| Pajisje të tjera nga burimi | Termokos, 1 ballkon |
| Përshkrimi i ruajtur | Apartament 61 m² me 2 dhoma gjumi dhe 2 banjo. Ngrohje qendrore Termokos dhe 1 ballkon. (përmbledhje e fakteve nga burimi, jo tekst i kopjuar) |
| Disponueshmëria sipas burimit | not stated |
| Data e njoftimit sipas burimit | not stated |
| Lidhja origjinale | https://domino-ks.com/en/properties/DOM-320 |
| Kontrolluar së fundi | 2026-12-24 |
| Të pasigurta (sipas hulumtimit) | streetAddress, availability, listedOrUpdatedDate, furnished, floor, parking |
| Shënime | Faqja e njoftimit (2026-12-24) e shënon pronën si 'për shitje / me qira': qiraja është 400 €/muaj dhe çmimi i shitjes 2,400 €/m². Titulli shënon 61.08 m², lista e karakteristikave 61 m²; ruhet 61. Faqja nuk shënon nëse është e mobiluar; ruhet si e pamobiluar vetëm sepse fusha nuk lejon vlerë të panjohur. |
| Statusi në sistem | pending, jo e disponueshme, jo demo, nuk është publikuar |
| Gjetur në burim | Po |
| Verifikuar pavarësisht | Jo (details_verified=0) |
| Disponueshmëria e konfirmuar | Jo (availability_confirmed=0) |
| Leja për foto | Jo (photos_permission=none) |
| Leja për publikim | Jo (listing_permission=none) |

#### Galeria e fotove: DOM-320

Galeria origjinale: https://domino-ks.com/en/properties/DOM-320

| Niveli | Gjendja |
|---|---|
| Shfaqur në galerinë origjinale të njoftimit | Po: 6 foto të lexuara nga HTML-ja e faqes së këtij njoftimi më 2026-12-25 (numri sipas hulumtimit: 6) |
| URL e fotos e aksesueshme | 6 nga 6 (HTTP 200, lloji image/*) |
| Parapamja e shfaqur | Po: 6 nga 6 u ngarkuan dhe u vizatuan në një shfletues (Edge, pa referues) |
| Pronësia ose leja për ripërdorim | Jo e konfirmuar; nuk ka dëshmi |
| Verifikim i pavarur i fotove | Jo |

Fotot e DOM-320 (6), në rendin e galerisë origjinale:

![DOM-320 foto 1](https://api.domino-ks.com/api/v1/media/properties/cmrvwq50d05t8vilthylg7wgq/3350c4ae-af5f-4aeb-8107-0e044475c1fc-featured.webp)
![DOM-320 foto 2](https://api.domino-ks.com/api/v1/media/properties/cmrvwq50d05t8vilthylg7wgq/1cf4a61a-e1c7-4189-8020-92c56c8ac3a6-gallery.webp)
![DOM-320 foto 3](https://api.domino-ks.com/api/v1/media/properties/cmrvwq50d05t8vilthylg7wgq/38de4902-374c-4344-b952-493dd8b10412-gallery.webp)
![DOM-320 foto 4](https://api.domino-ks.com/api/v1/media/properties/cmrvwq50d05t8vilthylg7wgq/2ad315cc-1794-42cf-b00c-21a2008cee72-gallery.webp)
![DOM-320 foto 5](https://api.domino-ks.com/api/v1/media/properties/cmrvwq50d05t8vilthylg7wgq/a625c94a-0a58-4a0e-8433-8b8a10b0d654-gallery.webp)
![DOM-320 foto 6](https://api.domino-ks.com/api/v1/media/properties/cmrvwq50d05t8vilthylg7wgq/9f0dc711-98b3-49b6-add1-5778d02ecf8d-gallery.webp)

<details><summary>URL-të e fotove (të drejtpërdrejta)</summary>

| # | URL origjinale | HTTP | Lloji | Madhësia (bajt) |
|---|---|---|---|---|
| 1 | https://api.domino-ks.com/api/v1/media/properties/cmrvwq50d05t8vilthylg7wgq/3350c4ae-af5f-4aeb-8107-0e044475c1fc-featured.webp | 200 | image/webp | 262930 |
| 2 | https://api.domino-ks.com/api/v1/media/properties/cmrvwq50d05t8vilthylg7wgq/1cf4a61a-e1c7-4189-8020-92c56c8ac3a6-gallery.webp | 200 | image/webp | 46230 |
| 3 | https://api.domino-ks.com/api/v1/media/properties/cmrvwq50d05t8vilthylg7wgq/38de4902-374c-4344-b952-493dd8b10412-gallery.webp | 200 | image/webp | 34748 |
| 4 | https://api.domino-ks.com/api/v1/media/properties/cmrvwq50d05t8vilthylg7wgq/2ad315cc-1794-42cf-b00c-21a2008cee72-gallery.webp | 200 | image/webp | 28326 |
| 5 | https://api.domino-ks.com/api/v1/media/properties/cmrvwq50d05t8vilthylg7wgq/a625c94a-0a58-4a0e-8433-8b8a10b0d654-gallery.webp | 200 | image/webp | 44186 |
| 6 | https://api.domino-ks.com/api/v1/media/properties/cmrvwq50d05t8vilthylg7wgq/9f0dc711-98b3-49b6-add1-5778d02ecf8d-gallery.webp | 200 | image/webp | 77600 |

</details>

### DOM-556
<a id="dom-556"></a>

**Apartament me 2 dhoma gjumi në Emshir, Prishtinë** · Domino Real Estate

| Fusha | Vlera |
|---|---|
| ID e referencës | DOM-556 (ID në bazën e të dhënave: 78) |
| Agjencia | Domino Real Estate |
| Titulli i ruajtur | Apartament me 2 dhoma gjumi në Emshir, Prishtinë |
| Titulli origjinal | nuk u regjistrua gjatë hulumtimit; hape lidhjen për ta parë |
| Çmimi mujor | 400 € (për muaj) |
| Qyteti | Prishtina |
| Lagjja | Emshir |
| Rruga | nuk shënohet |
| Sipërfaqja | 85 m² |
| Dhoma gjumi | 2 |
| Banjo | 1 |
| Mobilimi | Po |
| Kati | 2 |
| Ngrohja | nuk shënohet |
| Parkimi | nuk shënohet |
| Pajisje të tjera nga burimi | 1 ballkon, WC |
| Përshkrimi i ruajtur | Apartament 85 m² me 2 dhoma gjumi dhe 1 banjo, i mobiluar, në katin e dytë. Ka 1 ballkon dhe WC shtesë. (përmbledhje e fakteve nga burimi, jo tekst i kopjuar) |
| Disponueshmëria sipas burimit | not stated |
| Data e njoftimit sipas burimit | not stated |
| Lidhja origjinale | https://domino-ks.com/en/properties/DOM-556 |
| Kontrolluar së fundi | 2026-12-24 |
| Të pasigurta (sipas hulumtimit) | streetAddress, availability, listedOrUpdatedDate |
| Shënime | Çmimi, sipërfaqja, dhomat, banjot, kati dhe pajisjet lexuar nga faqja e njoftimit më 2026-12-24. Faqja nuk shënon adresën, ngrohjen, parkimin, disponueshmërinë apo datën. |
| Statusi në sistem | pending, jo e disponueshme, jo demo, nuk është publikuar |
| Gjetur në burim | Po |
| Verifikuar pavarësisht | Jo (details_verified=0) |
| Disponueshmëria e konfirmuar | Jo (availability_confirmed=0) |
| Leja për foto | Jo (photos_permission=none) |
| Leja për publikim | Jo (listing_permission=none) |

#### Galeria e fotove: DOM-556

Galeria origjinale: https://domino-ks.com/en/properties/DOM-556

| Niveli | Gjendja |
|---|---|
| Shfaqur në galerinë origjinale të njoftimit | Po: 4 foto të lexuara nga HTML-ja e faqes së këtij njoftimi më 2026-12-25 (numri sipas hulumtimit: 4) |
| URL e fotos e aksesueshme | 4 nga 4 (HTTP 200, lloji image/*) |
| Parapamja e shfaqur | Po: 4 nga 4 u ngarkuan dhe u vizatuan në një shfletues (Edge, pa referues) |
| Pronësia ose leja për ripërdorim | Jo e konfirmuar; nuk ka dëshmi |
| Verifikim i pavarur i fotove | Jo |

Fotot e DOM-556 (4), në rendin e galerisë origjinale:

![DOM-556 foto 1](https://api.domino-ks.com/api/v1/media/properties/cmtx96ppj1gx2t6ph3frjx4x9/c13ab7d2-b95c-4d6a-8e42-65073607448b-featured.webp)
![DOM-556 foto 2](https://api.domino-ks.com/api/v1/media/properties/cmtx96ppj1gx2t6ph3frjx4x9/6907ea7e-a265-4fb0-baf7-1fe4beb4d498-gallery.webp)
![DOM-556 foto 3](https://api.domino-ks.com/api/v1/media/properties/cmtx96ppj1gx2t6ph3frjx4x9/4f4ae020-5bd8-4bee-9589-fcdc658c049d-gallery.webp)
![DOM-556 foto 4](https://api.domino-ks.com/api/v1/media/properties/cmtx96ppj1gx2t6ph3frjx4x9/168df306-385e-4314-93c2-447fbe9437ff-gallery.webp)

<details><summary>URL-të e fotove (të drejtpërdrejta)</summary>

| # | URL origjinale | HTTP | Lloji | Madhësia (bajt) |
|---|---|---|---|---|
| 1 | https://api.domino-ks.com/api/v1/media/properties/cmtx96ppj1gx2t6ph3frjx4x9/c13ab7d2-b95c-4d6a-8e42-65073607448b-featured.webp | 200 | image/webp | 52092 |
| 2 | https://api.domino-ks.com/api/v1/media/properties/cmtx96ppj1gx2t6ph3frjx4x9/6907ea7e-a265-4fb0-baf7-1fe4beb4d498-gallery.webp | 200 | image/webp | 57026 |
| 3 | https://api.domino-ks.com/api/v1/media/properties/cmtx96ppj1gx2t6ph3frjx4x9/4f4ae020-5bd8-4bee-9589-fcdc658c049d-gallery.webp | 200 | image/webp | 66852 |
| 4 | https://api.domino-ks.com/api/v1/media/properties/cmtx96ppj1gx2t6ph3frjx4x9/168df306-385e-4314-93c2-447fbe9437ff-gallery.webp | 200 | image/webp | 73210 |

</details>

### DOM-445
<a id="dom-445"></a>

**Apartament me 2 dhoma gjumi në Dragodan, Prishtinë** · Domino Real Estate

| Fusha | Vlera |
|---|---|
| ID e referencës | DOM-445 (ID në bazën e të dhënave: 79) |
| Agjencia | Domino Real Estate |
| Titulli i ruajtur | Apartament me 2 dhoma gjumi në Dragodan, Prishtinë |
| Titulli origjinal | nuk u regjistrua gjatë hulumtimit; hape lidhjen për ta parë |
| Çmimi mujor | 400 € (për muaj) |
| Qyteti | Prishtina |
| Lagjja | Dragodan |
| Rruga | nuk shënohet |
| Sipërfaqja | 95 m² |
| Dhoma gjumi | 2 |
| Banjo | 1 |
| Mobilimi | Po |
| Kati | 2 |
| Ngrohja | nuk shënohet |
| Parkimi | parking |
| Pajisje të tjera nga burimi | Termokos, 2 ballkone, depo, viti i ndërtimit 2018 |
| Përshkrimi i ruajtur | Apartament 95 m² me 2 dhoma gjumi dhe 1 banjo, i mobiluar, në katin e dytë, ndërtuar në vitin 2018. Ngrohje Termokos, 2 ballkone, depo dhe vend parkimi. (përmbledhje e fakteve nga burimi, jo tekst i kopjuar) |
| Disponueshmëria sipas burimit | not stated |
| Data e njoftimit sipas burimit | not stated |
| Lidhja origjinale | https://domino-ks.com/en/properties/DOM-445 |
| Kontrolluar së fundi | 2026-12-24 |
| Të pasigurta (sipas hulumtimit) | streetAddress, availability, listedOrUpdatedDate |
| Shënime | Çmimi, sipërfaqja, dhomat, banjot, kati, viti i ndërtimit dhe pajisjet lexuar nga faqja e njoftimit më 2026-12-24. Burimi e quan një ambient 'dhomë lavanderie' në përshkrim dhe 'dhomë ndihmëse' në listën e karakteristikave; ky ambient nuk përfshihet. |
| Statusi në sistem | pending, jo e disponueshme, jo demo, nuk është publikuar |
| Gjetur në burim | Po |
| Verifikuar pavarësisht | Jo (details_verified=0) |
| Disponueshmëria e konfirmuar | Jo (availability_confirmed=0) |
| Leja për foto | Jo (photos_permission=none) |
| Leja për publikim | Jo (listing_permission=none) |

#### Galeria e fotove: DOM-445

Galeria origjinale: https://domino-ks.com/en/properties/DOM-445

| Niveli | Gjendja |
|---|---|
| Shfaqur në galerinë origjinale të njoftimit | Po: 6 foto të lexuara nga HTML-ja e faqes së këtij njoftimi më 2026-12-25 (numri sipas hulumtimit: 6) |
| URL e fotos e aksesueshme | 6 nga 6 (HTTP 200, lloji image/*) |
| Parapamja e shfaqur | Po: 6 nga 6 u ngarkuan dhe u vizatuan në një shfletues (Edge, pa referues) |
| Pronësia ose leja për ripërdorim | Jo e konfirmuar; nuk ka dëshmi |
| Verifikim i pavarur i fotove | Jo |

Fotot e DOM-445 (6), në rendin e galerisë origjinale:

![DOM-445 foto 1](https://api.domino-ks.com/api/v1/media/properties/cmszsbhhg00ywq88n8148k71q/8a2fa1ba-a08c-4dd4-8ce1-bc79aeb50d3b-featured.webp)
![DOM-445 foto 2](https://api.domino-ks.com/api/v1/media/properties/cmszsbhhg00ywq88n8148k71q/2bbb7438-4383-4afa-8c85-007302daaccf-gallery.webp)
![DOM-445 foto 3](https://api.domino-ks.com/api/v1/media/properties/cmszsbhhg00ywq88n8148k71q/d4162b79-75cc-42c7-84b3-ddfca93dac3d-gallery.webp)
![DOM-445 foto 4](https://api.domino-ks.com/api/v1/media/properties/cmszsbhhg00ywq88n8148k71q/cafddcc4-a8a3-4ae3-94ab-31348001c7ed-gallery.webp)
![DOM-445 foto 5](https://api.domino-ks.com/api/v1/media/properties/cmszsbhhg00ywq88n8148k71q/1f3831f4-9fca-4616-a05a-dfd4babb9e95-gallery.webp)
![DOM-445 foto 6](https://api.domino-ks.com/api/v1/media/properties/cmszsbhhg00ywq88n8148k71q/4090a19a-fa41-48bb-a189-65cecfa0b062-gallery.webp)

<details><summary>URL-të e fotove (të drejtpërdrejta)</summary>

| # | URL origjinale | HTTP | Lloji | Madhësia (bajt) |
|---|---|---|---|---|
| 1 | https://api.domino-ks.com/api/v1/media/properties/cmszsbhhg00ywq88n8148k71q/8a2fa1ba-a08c-4dd4-8ce1-bc79aeb50d3b-featured.webp | 200 | image/webp | 124932 |
| 2 | https://api.domino-ks.com/api/v1/media/properties/cmszsbhhg00ywq88n8148k71q/2bbb7438-4383-4afa-8c85-007302daaccf-gallery.webp | 200 | image/webp | 75008 |
| 3 | https://api.domino-ks.com/api/v1/media/properties/cmszsbhhg00ywq88n8148k71q/d4162b79-75cc-42c7-84b3-ddfca93dac3d-gallery.webp | 200 | image/webp | 70992 |
| 4 | https://api.domino-ks.com/api/v1/media/properties/cmszsbhhg00ywq88n8148k71q/cafddcc4-a8a3-4ae3-94ab-31348001c7ed-gallery.webp | 200 | image/webp | 56396 |
| 5 | https://api.domino-ks.com/api/v1/media/properties/cmszsbhhg00ywq88n8148k71q/1f3831f4-9fca-4616-a05a-dfd4babb9e95-gallery.webp | 200 | image/webp | 69484 |
| 6 | https://api.domino-ks.com/api/v1/media/properties/cmszsbhhg00ywq88n8148k71q/4090a19a-fa41-48bb-a189-65cecfa0b062-gallery.webp | 200 | image/webp | 87594 |

</details>

### DOM-567
<a id="dom-567"></a>

**Apartament me 3 dhoma gjumi në Lakrishtë, Prishtinë** · Domino Real Estate

| Fusha | Vlera |
|---|---|
| ID e referencës | DOM-567 (ID në bazën e të dhënave: 80) |
| Agjencia | Domino Real Estate |
| Titulli i ruajtur | Apartament me 3 dhoma gjumi në Lakrishtë, Prishtinë |
| Titulli origjinal | nuk u regjistrua gjatë hulumtimit; hape lidhjen për ta parë |
| Çmimi mujor | 700 € (për muaj) |
| Qyteti | Prishtina |
| Lagjja | Lakrishtë |
| Rruga | nuk shënohet |
| Sipërfaqja | 92 m² |
| Dhoma gjumi | 3 |
| Banjo | 1 |
| Mobilimi | Po |
| Kati | nuk shënohet |
| Ngrohja | nuk shënohet |
| Parkimi | garazh |
| Pajisje të tjera nga burimi | Termokos, ngrohje elektrike, 2 ballkone |
| Përshkrimi i ruajtur | Apartament 92 m² me 3 dhoma gjumi dhe 1 banjo, i mobiluar. Ngrohje Termokos dhe elektrike, 2 ballkone dhe garazh. (përmbledhje e fakteve nga burimi, jo tekst i kopjuar) |
| Disponueshmëria sipas burimit | not stated |
| Data e njoftimit sipas burimit | not stated |
| Lidhja origjinale | https://domino-ks.com/en/properties/DOM-567 |
| Kontrolluar së fundi | 2026-12-24 |
| Të pasigurta (sipas hulumtimit) | streetAddress, availability, listedOrUpdatedDate, floor |
| Shënime | Çmimi, sipërfaqja, dhomat, banjot dhe pajisjet lexuar nga faqja e njoftimit më 2026-12-24 (faqja shënon 700 €/muaj pa fjalën 'negociueshëm'). Faqja nuk shënon adresën, katin, disponueshmërinë apo datën. |
| Statusi në sistem | pending, jo e disponueshme, jo demo, nuk është publikuar |
| Gjetur në burim | Po |
| Verifikuar pavarësisht | Jo (details_verified=0) |
| Disponueshmëria e konfirmuar | Jo (availability_confirmed=0) |
| Leja për foto | Jo (photos_permission=none) |
| Leja për publikim | Jo (listing_permission=none) |

#### Galeria e fotove: DOM-567

Galeria origjinale: https://domino-ks.com/en/properties/DOM-567

| Niveli | Gjendja |
|---|---|
| Shfaqur në galerinë origjinale të njoftimit | Po: 8 foto të lexuara nga HTML-ja e faqes së këtij njoftimi më 2026-12-25 (numri sipas hulumtimit: 8) |
| URL e fotos e aksesueshme | 8 nga 8 (HTTP 200, lloji image/*) |
| Parapamja e shfaqur | Po: 8 nga 8 u ngarkuan dhe u vizatuan në një shfletues (Edge, pa referues) |
| Pronësia ose leja për ripërdorim | Jo e konfirmuar; nuk ka dëshmi |
| Verifikim i pavarur i fotove | Jo |

Fotot e DOM-567 (8), në rendin e galerisë origjinale:

![DOM-567 foto 1](https://api.domino-ks.com/api/v1/media/properties/cmu3vzj0p02skn5ai0q3upj9v/e5606ce6-adc4-40a4-94c9-d8ae6b3970a4-featured.webp)
![DOM-567 foto 2](https://api.domino-ks.com/api/v1/media/properties/cmu3vzj0p02skn5ai0q3upj9v/669bea35-0f3e-40d6-b612-2686f29480d9-gallery.webp)
![DOM-567 foto 3](https://api.domino-ks.com/api/v1/media/properties/cmu3vzj0p02skn5ai0q3upj9v/438b75e0-998f-4fbf-aa81-6146a8627817-gallery.webp)
![DOM-567 foto 4](https://api.domino-ks.com/api/v1/media/properties/cmu3vzj0p02skn5ai0q3upj9v/d86ab8e9-9d99-416e-a013-7510196f35ec-gallery.webp)
![DOM-567 foto 5](https://api.domino-ks.com/api/v1/media/properties/cmu3vzj0p02skn5ai0q3upj9v/e5692f88-4eef-41e9-953e-85e6596ab05d-gallery.webp)
![DOM-567 foto 6](https://api.domino-ks.com/api/v1/media/properties/cmu3vzj0p02skn5ai0q3upj9v/e6e07779-a6b5-4340-89bf-d15be35c0ad9-gallery.webp)
![DOM-567 foto 7](https://api.domino-ks.com/api/v1/media/properties/cmu3vzj0p02skn5ai0q3upj9v/aa98c859-fd32-4d5c-8f2c-4b17b8c0b95c-gallery.webp)
![DOM-567 foto 8](https://api.domino-ks.com/api/v1/media/properties/cmu3vzj0p02skn5ai0q3upj9v/83cc48c5-7048-42d0-82b5-4cbcabb79d8f-gallery.webp)

<details><summary>URL-të e fotove (të drejtpërdrejta)</summary>

| # | URL origjinale | HTTP | Lloji | Madhësia (bajt) |
|---|---|---|---|---|
| 1 | https://api.domino-ks.com/api/v1/media/properties/cmu3vzj0p02skn5ai0q3upj9v/e5606ce6-adc4-40a4-94c9-d8ae6b3970a4-featured.webp | 200 | image/webp | 95982 |
| 2 | https://api.domino-ks.com/api/v1/media/properties/cmu3vzj0p02skn5ai0q3upj9v/669bea35-0f3e-40d6-b612-2686f29480d9-gallery.webp | 200 | image/webp | 96282 |
| 3 | https://api.domino-ks.com/api/v1/media/properties/cmu3vzj0p02skn5ai0q3upj9v/438b75e0-998f-4fbf-aa81-6146a8627817-gallery.webp | 200 | image/webp | 58094 |
| 4 | https://api.domino-ks.com/api/v1/media/properties/cmu3vzj0p02skn5ai0q3upj9v/d86ab8e9-9d99-416e-a013-7510196f35ec-gallery.webp | 200 | image/webp | 60134 |
| 5 | https://api.domino-ks.com/api/v1/media/properties/cmu3vzj0p02skn5ai0q3upj9v/e5692f88-4eef-41e9-953e-85e6596ab05d-gallery.webp | 200 | image/webp | 122662 |
| 6 | https://api.domino-ks.com/api/v1/media/properties/cmu3vzj0p02skn5ai0q3upj9v/e6e07779-a6b5-4340-89bf-d15be35c0ad9-gallery.webp | 200 | image/webp | 116202 |
| 7 | https://api.domino-ks.com/api/v1/media/properties/cmu3vzj0p02skn5ai0q3upj9v/aa98c859-fd32-4d5c-8f2c-4b17b8c0b95c-gallery.webp | 200 | image/webp | 75376 |
| 8 | https://api.domino-ks.com/api/v1/media/properties/cmu3vzj0p02skn5ai0q3upj9v/83cc48c5-7048-42d0-82b5-4cbcabb79d8f-gallery.webp | 200 | image/webp | 243314 |

</details>

### DOM-485
<a id="dom-485"></a>

**Apartament me 2 dhoma gjumi në Lakrishtë, Prishtinë** · Domino Real Estate

| Fusha | Vlera |
|---|---|
| ID e referencës | DOM-485 (ID në bazën e të dhënave: 81) |
| Agjencia | Domino Real Estate |
| Titulli i ruajtur | Apartament me 2 dhoma gjumi në Lakrishtë, Prishtinë |
| Titulli origjinal | nuk u regjistrua gjatë hulumtimit; hape lidhjen për ta parë |
| Çmimi mujor | 750 € (për muaj) |
| Qyteti | Prishtina |
| Lagjja | Lakrishtë (objekti: Dukagjini Residence) |
| Rruga | nuk shënohet |
| Sipërfaqja | 98 m² |
| Dhoma gjumi | 2 |
| Banjo | 1 |
| Mobilimi | Po |
| Kati | nuk shënohet |
| Ngrohja | nuk shënohet |
| Parkimi | garazh |
| Pajisje të tjera nga burimi | 1 ballkon, depo |
| Përshkrimi i ruajtur | Apartament 98 m² me 2 dhoma gjumi dhe 1 banjo, i mobiluar, në kompleksin Dukagjini Residence. Ka 1 ballkon, depo dhe garazh. (përmbledhje e fakteve nga burimi, jo tekst i kopjuar) |
| Disponueshmëria sipas burimit | not stated |
| Data e njoftimit sipas burimit | not stated |
| Lidhja origjinale | https://domino-ks.com/en/properties/DOM-485 |
| Kontrolluar së fundi | 2026-12-24 |
| Të pasigurta (sipas hulumtimit) | streetAddress, availability, listedOrUpdatedDate, floor, heating |
| Shënime | Çmimi, sipërfaqja, dhomat, banjot dhe pajisjet lexuar nga faqja e njoftimit më 2026-12-24. Kompleksi Dukagjini Residence përmendet vetëm në përshkrim. Faqja nuk shënon adresën, katin, ngrohjen, disponueshmërinë apo datën. |
| Statusi në sistem | pending, jo e disponueshme, jo demo, nuk është publikuar |
| Gjetur në burim | Po |
| Verifikuar pavarësisht | Jo (details_verified=0) |
| Disponueshmëria e konfirmuar | Jo (availability_confirmed=0) |
| Leja për foto | Jo (photos_permission=none) |
| Leja për publikim | Jo (listing_permission=none) |

#### Galeria e fotove: DOM-485

Galeria origjinale: https://domino-ks.com/en/properties/DOM-485

| Niveli | Gjendja |
|---|---|
| Shfaqur në galerinë origjinale të njoftimit | Po: 6 foto të lexuara nga HTML-ja e faqes së këtij njoftimi më 2026-12-25 (numri sipas hulumtimit: 6) |
| URL e fotos e aksesueshme | 6 nga 6 (HTTP 200, lloji image/*) |
| Parapamja e shfaqur | Po: 6 nga 6 u ngarkuan dhe u vizatuan në një shfletues (Edge, pa referues) |
| Pronësia ose leja për ripërdorim | Jo e konfirmuar; nuk ka dëshmi |
| Verifikim i pavarur i fotove | Jo |

Fotot e DOM-485 (6), në rendin e galerisë origjinale:

![DOM-485 foto 1](https://api.domino-ks.com/api/v1/media/properties/cmtcr7s0d02ji967q6vh5ac93/4e2fa981-e720-4be9-b52c-4a17c8576b66-featured.webp)
![DOM-485 foto 2](https://api.domino-ks.com/api/v1/media/properties/cmtcr7s0d02ji967q6vh5ac93/dbe9f96a-a002-4cfc-96ab-4e65aae0d74f-gallery.webp)
![DOM-485 foto 3](https://api.domino-ks.com/api/v1/media/properties/cmtcr7s0d02ji967q6vh5ac93/6100cfb6-16a1-4083-b4f9-3241b191722b-gallery.webp)
![DOM-485 foto 4](https://api.domino-ks.com/api/v1/media/properties/cmtcr7s0d02ji967q6vh5ac93/90d3af34-7b3e-4f82-81c7-1c8a641f51a5-gallery.webp)
![DOM-485 foto 5](https://api.domino-ks.com/api/v1/media/properties/cmtcr7s0d02ji967q6vh5ac93/51328731-f8c6-4960-93d7-803741759d36-gallery.webp)
![DOM-485 foto 6](https://api.domino-ks.com/api/v1/media/properties/cmtcr7s0d02ji967q6vh5ac93/e588a492-c8ec-434a-bfca-b3885cdd908b-gallery.webp)

<details><summary>URL-të e fotove (të drejtpërdrejta)</summary>

| # | URL origjinale | HTTP | Lloji | Madhësia (bajt) |
|---|---|---|---|---|
| 1 | https://api.domino-ks.com/api/v1/media/properties/cmtcr7s0d02ji967q6vh5ac93/4e2fa981-e720-4be9-b52c-4a17c8576b66-featured.webp | 200 | image/webp | 97710 |
| 2 | https://api.domino-ks.com/api/v1/media/properties/cmtcr7s0d02ji967q6vh5ac93/dbe9f96a-a002-4cfc-96ab-4e65aae0d74f-gallery.webp | 200 | image/webp | 53766 |
| 3 | https://api.domino-ks.com/api/v1/media/properties/cmtcr7s0d02ji967q6vh5ac93/6100cfb6-16a1-4083-b4f9-3241b191722b-gallery.webp | 200 | image/webp | 54526 |
| 4 | https://api.domino-ks.com/api/v1/media/properties/cmtcr7s0d02ji967q6vh5ac93/90d3af34-7b3e-4f82-81c7-1c8a641f51a5-gallery.webp | 200 | image/webp | 88642 |
| 5 | https://api.domino-ks.com/api/v1/media/properties/cmtcr7s0d02ji967q6vh5ac93/51328731-f8c6-4960-93d7-803741759d36-gallery.webp | 200 | image/webp | 99724 |
| 6 | https://api.domino-ks.com/api/v1/media/properties/cmtcr7s0d02ji967q6vh5ac93/e588a492-c8ec-434a-bfca-b3885cdd908b-gallery.webp | 200 | image/webp | 124694 |

</details>

### EA-18452
<a id="ea-18452"></a>

**Banesë me 3 dhoma gjumi në Qafa, Prishtina** · EA Real Estate

| Fusha | Vlera |
|---|---|
| ID e referencës | EA-18452 (ID në bazën e të dhënave: 100) |
| Agjencia | EA Real Estate |
| Titulli i ruajtur | Banesë me 3 dhoma gjumi në Qafa, Prishtina |
| Titulli origjinal | nuk u regjistrua gjatë hulumtimit; hape lidhjen për ta parë |
| Çmimi mujor | 500 € (per month) |
| Qyteti | Prishtina |
| Lagjja | Qafa |
| Rruga | Rr. Josip Rela |
| Sipërfaqja | 120 m² |
| Dhoma gjumi | 3 |
| Banjo | 1 |
| Mobilimi | Nuk dihet |
| Kati | 2 |
| Ngrohja | ngrohje me energji elektrike |
| Parkimi | garazh me +50 € |
| Pajisje të tjera nga burimi | ashensor, 3 ballkone, depo |
| Përshkrimi i ruajtur | Banesë 120 m² me 3 dhoma gjumi dhe 1 banjo në katin 2, ngrohje: ngrohje me energji elektrike, ashensor, 3 ballkone, depo, garazh me +50 €. (përmbledhje e fakteve nga burimi, jo tekst i kopjuar) |
| Disponueshmëria sipas burimit | not stated |
| Data e njoftimit sipas burimit | përditësuar 2026-12-10 |
| Lidhja origjinale | https://ea-rks.com/property/banese-me-qira-qafa-prishtine/ |
| Kontrolluar së fundi | 2026-12-25 |
| Të pasigurta (sipas hulumtimit) | streetAddress, availability, photoPermission, furnished |
| Shënime | Mobilimi nuk shënohet si fjalë, megjithëse lista e pajisjeve përmend frigorifer, TV, perde. Garazhi është +50 € sipas përshkrimit. Depozita është e detyrueshme. |
| Statusi në sistem | pending, jo e disponueshme, jo demo, nuk është publikuar |
| Gjetur në burim | Po |
| Verifikuar pavarësisht | Jo (details_verified=0) |
| Disponueshmëria e konfirmuar | Jo (availability_confirmed=0) |
| Leja për foto | Jo (photos_permission=none) |
| Leja për publikim | Jo (listing_permission=none) |

#### Galeria e fotove: EA-18452

Galeria origjinale: https://ea-rks.com/property/banese-me-qira-qafa-prishtine/

| Niveli | Gjendja |
|---|---|
| Shfaqur në galerinë origjinale të njoftimit | Po: 17 foto të lexuara nga HTML-ja e faqes së këtij njoftimi më 2026-12-25 (numri sipas hulumtimit: 17) |
| URL e fotos e aksesueshme | 17 nga 17 (HTTP 200, lloji image/*) |
| Parapamja e shfaqur | Po: 17 nga 17 u ngarkuan dhe u vizatuan në një shfletues (Edge, pa referues) |
| Pronësia ose leja për ripërdorim | Jo e konfirmuar; nuk ka dëshmi |
| Verifikim i pavarur i fotove | Jo |

Galeria ngarkohet me vonesë, prandaj URL-të e fotove nuk dukeshin në kopjen e kthyer nga mjeti i leximit. I mora nga atributet `data-src` të HTML-së së papërpunuar të faqes (blloku i galerisë, 17 foto, i njëjti numër që tregon faqja). Nuk u shpiku asnjë URL.

Fotot e EA-18452 (17), në rendin e galerisë origjinale:

![EA-18452 foto 1](https://ea-rks.com/wp-content/uploads/2026/11/IMG_1802.jpg)
![EA-18452 foto 2](https://ea-rks.com/wp-content/uploads/2026/11/IMG_1790.jpg)
![EA-18452 foto 3](https://ea-rks.com/wp-content/uploads/2026/11/IMG_1796.jpg)
![EA-18452 foto 4](https://ea-rks.com/wp-content/uploads/2026/11/viber_image_2022-06-28_13-29-12-056-2.jpg)
![EA-18452 foto 5](https://ea-rks.com/wp-content/uploads/2026/11/IMG_1800.jpg)
![EA-18452 foto 6](https://ea-rks.com/wp-content/uploads/2026/11/IMG_1798.jpg)
![EA-18452 foto 7](https://ea-rks.com/wp-content/uploads/2026/11/IMG_1789.jpg)
![EA-18452 foto 8](https://ea-rks.com/wp-content/uploads/2026/11/viber_image_2022-06-28_13-29-03-368-2.jpg)
![EA-18452 foto 9](https://ea-rks.com/wp-content/uploads/2026/11/viber_image_2022-06-28_13-29-08-321-2.jpg)
![EA-18452 foto 10](https://ea-rks.com/wp-content/uploads/2026/11/viber_image_2022-06-28_13-29-08-771-2.jpg)
![EA-18452 foto 11](https://ea-rks.com/wp-content/uploads/2026/11/viber_image_2022-06-28_13-29-05-933-2.jpg)
![EA-18452 foto 12](https://ea-rks.com/wp-content/uploads/2026/11/IMG_1791.jpg)
![EA-18452 foto 13](https://ea-rks.com/wp-content/uploads/2026/11/IMG_1793.jpg)
![EA-18452 foto 14](https://ea-rks.com/wp-content/uploads/2026/11/IMG_1794.jpg)
![EA-18452 foto 15](https://ea-rks.com/wp-content/uploads/2026/11/viber_image_2022-06-17_13-59-08-250-2.jpg)
![EA-18452 foto 16](https://ea-rks.com/wp-content/uploads/2026/11/IMG_1804.jpg)
![EA-18452 foto 17](https://ea-rks.com/wp-content/uploads/2026/11/viber_image_2022-06-28_13-29-10-385-2.jpg)

<details><summary>URL-të e fotove (të drejtpërdrejta)</summary>

| # | URL origjinale | HTTP | Lloji | Madhësia (bajt) |
|---|---|---|---|---|
| 1 | https://ea-rks.com/wp-content/uploads/2026/11/IMG_1802.jpg | 200 | image/jpeg | 284830 |
| 2 | https://ea-rks.com/wp-content/uploads/2026/11/IMG_1790.jpg | 200 | image/jpeg | 271402 |
| 3 | https://ea-rks.com/wp-content/uploads/2026/11/IMG_1796.jpg | 200 | image/jpeg | 257888 |
| 4 | https://ea-rks.com/wp-content/uploads/2026/11/viber_image_2022-06-28_13-29-12-056-2.jpg | 200 | image/jpeg | 240815 |
| 5 | https://ea-rks.com/wp-content/uploads/2026/11/IMG_1800.jpg | 200 | image/jpeg | 273932 |
| 6 | https://ea-rks.com/wp-content/uploads/2026/11/IMG_1798.jpg | 200 | image/jpeg | 254264 |
| 7 | https://ea-rks.com/wp-content/uploads/2026/11/IMG_1789.jpg | 200 | image/jpeg | 208783 |
| 8 | https://ea-rks.com/wp-content/uploads/2026/11/viber_image_2022-06-28_13-29-03-368-2.jpg | 200 | image/jpeg | 229082 |
| 9 | https://ea-rks.com/wp-content/uploads/2026/11/viber_image_2022-06-28_13-29-08-321-2.jpg | 200 | image/jpeg | 169772 |
| 10 | https://ea-rks.com/wp-content/uploads/2026/11/viber_image_2022-06-28_13-29-08-771-2.jpg | 200 | image/jpeg | 257271 |
| 11 | https://ea-rks.com/wp-content/uploads/2026/11/viber_image_2022-06-28_13-29-05-933-2.jpg | 200 | image/jpeg | 279600 |
| 12 | https://ea-rks.com/wp-content/uploads/2026/11/IMG_1791.jpg | 200 | image/jpeg | 279260 |
| 13 | https://ea-rks.com/wp-content/uploads/2026/11/IMG_1793.jpg | 200 | image/jpeg | 245755 |
| 14 | https://ea-rks.com/wp-content/uploads/2026/11/IMG_1794.jpg | 200 | image/jpeg | 201714 |
| 15 | https://ea-rks.com/wp-content/uploads/2026/11/viber_image_2022-06-17_13-59-08-250-2.jpg | 200 | image/jpeg | 202119 |
| 16 | https://ea-rks.com/wp-content/uploads/2026/11/IMG_1804.jpg | 200 | image/jpeg | 392931 |
| 17 | https://ea-rks.com/wp-content/uploads/2026/11/viber_image_2022-06-28_13-29-10-385-2.jpg | 200 | image/jpeg | 401948 |

</details>

### TOP-80937
<a id="top-80937"></a>

**Banesë me 1 dhomë gjumi në Mati 1, Prishtina** · Topia Real Estate

| Fusha | Vlera |
|---|---|
| ID e referencës | TOP-80937 (ID në bazën e të dhënave: 101) |
| Agjencia | Topia Real Estate |
| Titulli i ruajtur | Banesë me 1 dhomë gjumi në Mati 1, Prishtina |
| Titulli origjinal | sipas URL-së: "banese me 1 dhome gjumi me qira ne lagjen mati 1" |
| Çmimi mujor | 380 € (per month) |
| Qyteti | Prishtina |
| Lagjja | Mati 1 (objekti: Ever Green) |
| Rruga | nuk shënohet |
| Sipërfaqja | 67 m² |
| Dhoma gjumi | 1 |
| Banjo | 1 |
| Mobilimi | Nuk dihet |
| Kati | nuk shënohet |
| Ngrohja | nuk shënohet |
| Parkimi | nuk shënohet |
| Pajisje të tjera nga burimi | nuk shënohen |
| Përshkrimi i ruajtur | Banesë 67 m² me 1 dhomë gjumi dhe 1 banjo. (përmbledhje e fakteve nga burimi, jo tekst i kopjuar) |
| Disponueshmëria sipas burimit | not stated |
| Data e njoftimit sipas burimit | not stated |
| Lidhja origjinale | https://topia-ks.com/property/80937/banese-me-1-dhome-gjumi-me-qira-ne-lagjen-mati-1-t5733.html |
| Kontrolluar së fundi | 2026-12-25 |
| Të pasigurta (sipas hulumtimit) | streetAddress, availability, photoPermission, floor, furnished, heating, listedOrUpdatedDate |
| Shënime | Të dhënat lexuar nga faqja e njoftimit më 2026-12-25. Faqja nuk shënon disponueshmërinë e konfirmuar; leja për fotografi nuk ekziston. |
| Statusi në sistem | pending, jo e disponueshme, jo demo, nuk është publikuar |
| Gjetur në burim | Po |
| Verifikuar pavarësisht | Jo (details_verified=0) |
| Disponueshmëria e konfirmuar | Jo (availability_confirmed=0) |
| Leja për foto | Jo (photos_permission=none) |
| Leja për publikim | Jo (listing_permission=none) |

#### Galeria e fotove: TOP-80937

Galeria origjinale: https://topia-ks.com/property/80937/banese-me-1-dhome-gjumi-me-qira-ne-lagjen-mati-1-t5733.html

| Niveli | Gjendja |
|---|---|
| Shfaqur në galerinë origjinale të njoftimit | Po: 14 foto të lexuara nga HTML-ja e faqes së këtij njoftimi më 2026-12-25 (numri sipas hulumtimit: 14) |
| URL e fotos e aksesueshme | 14 nga 14 (HTTP 200, lloji image/*) |
| Parapamja e shfaqur | Po: 14 nga 14 u ngarkuan dhe u vizatuan në një shfletues (Edge, pa referues) |
| Pronësia ose leja për ripërdorim | Jo e konfirmuar; nuk ka dëshmi |
| Verifikim i pavarur i fotove | Jo |

Fotot e shfaqura janë versioni i slider-it (`main_c`) i të njëjtave skedarë; çdo foto lidh te skedari `original`. Emrat e skedarëve mbarojnë me `_wm`.

Sekuenca e emrave të skedarëve mungon te numri 6; asnjë URL nuk u shpiku.

Fotot e TOP-80937 (14), në rendin e galerisë origjinale:

![TOP-80937 foto 1](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week3/main_c/70934_1_wm.jpg)
![TOP-80937 foto 2](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week3/main_c/70933_2_wm.jpg)
![TOP-80937 foto 3](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week3/main_c/70940_3_wm.jpg)
![TOP-80937 foto 4](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week3/main_c/70936_4_wm.jpg)
![TOP-80937 foto 5](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week3/main_c/70944_5_wm.jpg)
![TOP-80937 foto 6](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week3/main_c/70941_7_wm.jpg)
![TOP-80937 foto 7](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week3/main_c/70937_8_wm.jpg)
![TOP-80937 foto 8](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week3/main_c/70943_9_wm.jpg)
![TOP-80937 foto 9](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week3/main_c/70935_10_wm.jpg)
![TOP-80937 foto 10](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week3/main_c/70938_11_wm.jpg)
![TOP-80937 foto 11](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week3/main_c/70942_12_wm.jpg)
![TOP-80937 foto 12](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week3/main_c/70939_13_wm.jpg)
![TOP-80937 foto 13](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week3/main_c/70946_14_wm.jpg)
![TOP-80937 foto 14](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week3/main_c/70945_15_wm.jpg)

<details><summary>URL-të e fotove (të drejtpërdrejta)</summary>

| # | URL origjinale | HTTP | Lloji | Madhësia (bajt) |
|---|---|---|---|---|
| 1 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week3/original/70934_1_wm.jpg | 200 | image/jpeg | 740348 |
| 2 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week3/original/70933_2_wm.jpg | 200 | image/jpeg | 677665 |
| 3 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week3/original/70940_3_wm.jpg | 200 | image/jpeg | 709148 |
| 4 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week3/original/70936_4_wm.jpg | 200 | image/jpeg | 726217 |
| 5 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week3/original/70944_5_wm.jpg | 200 | image/jpeg | 756747 |
| 6 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week3/original/70941_7_wm.jpg | 200 | image/jpeg | 662217 |
| 7 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week3/original/70937_8_wm.jpg | 200 | image/jpeg | 619039 |
| 8 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week3/original/70943_9_wm.jpg | 200 | image/jpeg | 676076 |
| 9 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week3/original/70935_10_wm.jpg | 200 | image/jpeg | 610220 |
| 10 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week3/original/70938_11_wm.jpg | 200 | image/jpeg | 721528 |
| 11 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week3/original/70942_12_wm.jpg | 200 | image/jpeg | 704108 |
| 12 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week3/original/70939_13_wm.jpg | 200 | image/jpeg | 602318 |
| 13 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week3/original/70946_14_wm.jpg | 200 | image/jpeg | 1287365 |
| 14 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week3/original/70945_15_wm.jpg | 200 | image/jpeg | 1218282 |

</details>

### TOP-80834
<a id="top-80834"></a>

**Banesë me 1 dhomë gjumi në Bregu i Diellit, Prishtina** · Topia Real Estate

| Fusha | Vlera |
|---|---|
| ID e referencës | TOP-80834 (ID në bazën e të dhënave: 102) |
| Agjencia | Topia Real Estate |
| Titulli i ruajtur | Banesë me 1 dhomë gjumi në Bregu i Diellit, Prishtina |
| Titulli origjinal | sipas URL-së: "banese me 1 dhome gjumi me qira ne lagjen bregu i diellit pika exclusive" |
| Çmimi mujor | 300 € (per month) |
| Qyteti | Prishtina |
| Lagjja | Bregu i Diellit (objekti: Pika Exclusive) |
| Rruga | nuk shënohet |
| Sipërfaqja | 50 m² |
| Dhoma gjumi | 1 |
| Banjo | 1 |
| Mobilimi | Nuk dihet |
| Kati | nuk shënohet |
| Ngrohja | nuk shënohet |
| Parkimi | nuk shënohet |
| Pajisje të tjera nga burimi | nuk shënohen |
| Përshkrimi i ruajtur | Banesë 50 m² me 1 dhomë gjumi dhe 1 banjo. (përmbledhje e fakteve nga burimi, jo tekst i kopjuar) |
| Disponueshmëria sipas burimit | not stated |
| Data e njoftimit sipas burimit | not stated |
| Lidhja origjinale | https://topia-ks.com/property/80834/banese-me-1-dhome-gjumi-me-qira-ne-lagjen-bregu-i-diellit-pika-exclusive-t5727.html |
| Kontrolluar së fundi | 2026-12-25 |
| Të pasigurta (sipas hulumtimit) | streetAddress, availability, photoPermission, floor, furnished, heating, listedOrUpdatedDate |
| Shënime | Të dhënat lexuar nga faqja e njoftimit më 2026-12-25. Faqja nuk shënon disponueshmërinë e konfirmuar; leja për fotografi nuk ekziston. |
| Statusi në sistem | pending, jo e disponueshme, jo demo, nuk është publikuar |
| Gjetur në burim | Po |
| Verifikuar pavarësisht | Jo (details_verified=0) |
| Disponueshmëria e konfirmuar | Jo (availability_confirmed=0) |
| Leja për foto | Jo (photos_permission=none) |
| Leja për publikim | Jo (listing_permission=none) |

#### Galeria e fotove: TOP-80834

Galeria origjinale: https://topia-ks.com/property/80834/banese-me-1-dhome-gjumi-me-qira-ne-lagjen-bregu-i-diellit-pika-exclusive-t5727.html

| Niveli | Gjendja |
|---|---|
| Shfaqur në galerinë origjinale të njoftimit | Po: 10 foto të lexuara nga HTML-ja e faqes së këtij njoftimi më 2026-12-25 (numri sipas hulumtimit: 10) |
| URL e fotos e aksesueshme | 10 nga 10 (HTTP 200, lloji image/*) |
| Parapamja e shfaqur | Po: 10 nga 10 u ngarkuan dhe u vizatuan në një shfletues (Edge, pa referues) |
| Pronësia ose leja për ripërdorim | Jo e konfirmuar; nuk ka dëshmi |
| Verifikim i pavarur i fotove | Jo |

Fotot e shfaqura janë versioni i slider-it (`main_c`) i të njëjtave skedarë; çdo foto lidh te skedari `original`. Emrat e skedarëve mbarojnë me `_wm`.

Fotot e TOP-80834 (10), në rendin e galerisë origjinale:

![TOP-80834 foto 1](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week3/main_c/70850_1_wm.jpg)
![TOP-80834 foto 2](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week3/main_c/70849_2_wm.jpg)
![TOP-80834 foto 3](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week3/main_c/70851_3_wm.jpg)
![TOP-80834 foto 4](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week3/main_c/70858_4_wm.jpg)
![TOP-80834 foto 5](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week3/main_c/70853_5_wm.jpg)
![TOP-80834 foto 6](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week3/main_c/70855_6_wm.jpg)
![TOP-80834 foto 7](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week3/main_c/70856_7_wm.jpg)
![TOP-80834 foto 8](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week3/main_c/70854_8_wm.jpg)
![TOP-80834 foto 9](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week3/main_c/70857_9_wm.jpg)
![TOP-80834 foto 10](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week3/main_c/70852_10_wm.jpg)

<details><summary>URL-të e fotove (të drejtpërdrejta)</summary>

| # | URL origjinale | HTTP | Lloji | Madhësia (bajt) |
|---|---|---|---|---|
| 1 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week3/original/70850_1_wm.jpg | 200 | image/jpeg | 674139 |
| 2 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week3/original/70849_2_wm.jpg | 200 | image/jpeg | 667232 |
| 3 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week3/original/70851_3_wm.jpg | 200 | image/jpeg | 636415 |
| 4 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week3/original/70858_4_wm.jpg | 200 | image/jpeg | 648454 |
| 5 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week3/original/70853_5_wm.jpg | 200 | image/jpeg | 679762 |
| 6 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week3/original/70855_6_wm.jpg | 200 | image/jpeg | 740935 |
| 7 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week3/original/70856_7_wm.jpg | 200 | image/jpeg | 599237 |
| 8 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week3/original/70854_8_wm.jpg | 200 | image/jpeg | 732531 |
| 9 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week3/original/70857_9_wm.jpg | 200 | image/jpeg | 1037255 |
| 10 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week3/original/70852_10_wm.jpg | 200 | image/jpeg | 643344 |

</details>

### TOP-80613
<a id="top-80613"></a>

**Banesë me 2 dhoma gjumi në Mati 1, Prishtina** · Topia Real Estate

| Fusha | Vlera |
|---|---|
| ID e referencës | TOP-80613 (ID në bazën e të dhënave: 103) |
| Agjencia | Topia Real Estate |
| Titulli i ruajtur | Banesë me 2 dhoma gjumi në Mati 1, Prishtina |
| Titulli origjinal | sipas URL-së: "banese me 2 dhoma gjumi me qira ne lagjen mati 1 rruga c" |
| Çmimi mujor | 600 € (per month) |
| Qyteti | Prishtina |
| Lagjja | Mati 1 |
| Rruga | Rruga C |
| Sipërfaqja | 84 m² |
| Dhoma gjumi | 2 |
| Banjo | 1 |
| Mobilimi | Po |
| Kati | nuk shënohet |
| Ngrohja | Termokos |
| Parkimi | nuk shënohet |
| Pajisje të tjera nga burimi | nuk shënohen |
| Përshkrimi i ruajtur | Banesë 84 m² me 2 dhoma gjumi dhe 1 banjo, e mobiluar, ngrohje: Termokos. (përmbledhje e fakteve nga burimi, jo tekst i kopjuar) |
| Disponueshmëria sipas burimit | not stated |
| Data e njoftimit sipas burimit | not stated |
| Lidhja origjinale | https://topia-ks.com/property/80613/banese-me-2-dhoma-gjumi-me-qira-ne-lagjen-mati-1-rruga-c-t5717.html |
| Kontrolluar së fundi | 2026-12-25 |
| Të pasigurta (sipas hulumtimit) | streetAddress, availability, photoPermission, floor, listedOrUpdatedDate |
| Shënime | Të dhënat lexuar nga faqja e njoftimit më 2026-12-25. Faqja nuk shënon disponueshmërinë e konfirmuar; leja për fotografi nuk ekziston. |
| Statusi në sistem | pending, jo e disponueshme, jo demo, nuk është publikuar |
| Gjetur në burim | Po |
| Verifikuar pavarësisht | Jo (details_verified=0) |
| Disponueshmëria e konfirmuar | Jo (availability_confirmed=0) |
| Leja për foto | Jo (photos_permission=none) |
| Leja për publikim | Jo (listing_permission=none) |

#### Galeria e fotove: TOP-80613

Galeria origjinale: https://topia-ks.com/property/80613/banese-me-2-dhoma-gjumi-me-qira-ne-lagjen-mati-1-rruga-c-t5717.html

| Niveli | Gjendja |
|---|---|
| Shfaqur në galerinë origjinale të njoftimit | Po: 9 foto të lexuara nga HTML-ja e faqes së këtij njoftimi më 2026-12-25 (numri sipas hulumtimit: 9) |
| URL e fotos e aksesueshme | 9 nga 9 (HTTP 200, lloji image/*) |
| Parapamja e shfaqur | Po: 9 nga 9 u ngarkuan dhe u vizatuan në një shfletues (Edge, pa referues) |
| Pronësia ose leja për ripërdorim | Jo e konfirmuar; nuk ka dëshmi |
| Verifikim i pavarur i fotove | Jo |

Fotot e shfaqura janë versioni i slider-it (`main_c`) i të njëjtave skedarë; çdo foto lidh te skedari `original`. Emrat e skedarëve mbarojnë me `_wm`.

Fotot e TOP-80613 (9), në rendin e galerisë origjinale:

![TOP-80613 foto 1](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/main_c/70728_2_wm.jpg)
![TOP-80613 foto 2](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/main_c/70727_1_wm.jpg)
![TOP-80613 foto 3](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/main_c/70725_3_wm.jpg)
![TOP-80613 foto 4](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/main_c/70732_5_wm.jpg)
![TOP-80613 foto 5](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/main_c/70726_4_wm.jpg)
![TOP-80613 foto 6](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/main_c/70730_6_wm.jpg)
![TOP-80613 foto 7](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/main_c/70731_7_wm.jpg)
![TOP-80613 foto 8](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/main_c/70729_8_wm.jpg)
![TOP-80613 foto 9](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/main_c/70733_0_wm.jpg)

<details><summary>URL-të e fotove (të drejtpërdrejta)</summary>

| # | URL origjinale | HTTP | Lloji | Madhësia (bajt) |
|---|---|---|---|---|
| 1 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/original/70728_2_wm.jpg | 200 | image/jpeg | 671424 |
| 2 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/original/70727_1_wm.jpg | 200 | image/jpeg | 747806 |
| 3 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/original/70725_3_wm.jpg | 200 | image/jpeg | 532120 |
| 4 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/original/70732_5_wm.jpg | 200 | image/jpeg | 1896149 |
| 5 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/original/70726_4_wm.jpg | 200 | image/jpeg | 605420 |
| 6 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/original/70730_6_wm.jpg | 200 | image/jpeg | 955473 |
| 7 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/original/70731_7_wm.jpg | 200 | image/jpeg | 911079 |
| 8 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/original/70729_8_wm.jpg | 200 | image/jpeg | 666030 |
| 9 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/original/70733_0_wm.jpg | 200 | image/jpeg | 1079130 |

</details>

### TOP-80589
<a id="top-80589"></a>

**Banesë me 1 dhomë gjumi në Mati 1, Prishtina** · Topia Real Estate

| Fusha | Vlera |
|---|---|
| ID e referencës | TOP-80589 (ID në bazën e të dhënave: 104) |
| Agjencia | Topia Real Estate |
| Titulli i ruajtur | Banesë me 1 dhomë gjumi në Mati 1, Prishtina |
| Titulli origjinal | sipas URL-së: "banese me 1 dhome gjumi me qira ne lagjen mati 1" |
| Çmimi mujor | 400 € (per month) |
| Qyteti | Prishtina |
| Lagjja | Mati 1 |
| Rruga | nuk shënohet |
| Sipërfaqja | 64 m² |
| Dhoma gjumi | 1 |
| Banjo | 1 |
| Mobilimi | Po |
| Kati | nuk shënohet |
| Ngrohja | ngrohje elektrike |
| Parkimi | nuk shënohet |
| Pajisje të tjera nga burimi | nuk shënohen |
| Përshkrimi i ruajtur | Banesë 64 m² me 1 dhomë gjumi dhe 1 banjo, e mobiluar, ngrohje: ngrohje elektrike. (përmbledhje e fakteve nga burimi, jo tekst i kopjuar) |
| Disponueshmëria sipas burimit | not stated |
| Data e njoftimit sipas burimit | not stated |
| Lidhja origjinale | https://topia-ks.com/property/80589/banese-me-1-dhome-gjumi-me-qira-ne-lagjen-mati-1-t5714.html |
| Kontrolluar së fundi | 2026-12-25 |
| Të pasigurta (sipas hulumtimit) | streetAddress, availability, photoPermission, floor, listedOrUpdatedDate |
| Shënime | Faqja jep 64 m² në një vend dhe 64,45 m² në tjetrin; ruhet vlera e plotë 64 m². Disponueshmëria nuk është konfirmuar. |
| Statusi në sistem | pending, jo e disponueshme, jo demo, nuk është publikuar |
| Gjetur në burim | Po |
| Verifikuar pavarësisht | Jo (details_verified=0) |
| Disponueshmëria e konfirmuar | Jo (availability_confirmed=0) |
| Leja për foto | Jo (photos_permission=none) |
| Leja për publikim | Jo (listing_permission=none) |

#### Galeria e fotove: TOP-80589

Galeria origjinale: https://topia-ks.com/property/80589/banese-me-1-dhome-gjumi-me-qira-ne-lagjen-mati-1-t5714.html

| Niveli | Gjendja |
|---|---|
| Shfaqur në galerinë origjinale të njoftimit | Po: 10 foto të lexuara nga HTML-ja e faqes së këtij njoftimi më 2026-12-25 (numri sipas hulumtimit: 10) |
| URL e fotos e aksesueshme | 10 nga 10 (HTTP 200, lloji image/*) |
| Parapamja e shfaqur | Po: 10 nga 10 u ngarkuan dhe u vizatuan në një shfletues (Edge, pa referues) |
| Pronësia ose leja për ripërdorim | Jo e konfirmuar; nuk ka dëshmi |
| Verifikim i pavarur i fotove | Jo |

Fotot e shfaqura janë versioni i slider-it (`main_c`) i të njëjtave skedarë; çdo foto lidh te skedari `original`. Emrat e skedarëve mbarojnë me `_wm`.

Fotot e TOP-80589 (10), në rendin e galerisë origjinale:

![TOP-80589 foto 1](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/main_c/70673_1_wm.jpg)
![TOP-80589 foto 2](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/main_c/70672_2_wm.jpg)
![TOP-80589 foto 3](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/main_c/70677_3_wm.jpg)
![TOP-80589 foto 4](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/main_c/70679_4_wm.jpg)
![TOP-80589 foto 5](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/main_c/70678_5_wm.jpg)
![TOP-80589 foto 6](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/main_c/70680_6_wm.jpg)
![TOP-80589 foto 7](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/main_c/70674_7_wm.jpg)
![TOP-80589 foto 8](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/main_c/70681_8_wm.jpg)
![TOP-80589 foto 9](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/main_c/70675_9_wm.jpg)
![TOP-80589 foto 10](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/main_c/70676_10_wm.jpg)

<details><summary>URL-të e fotove (të drejtpërdrejta)</summary>

| # | URL origjinale | HTTP | Lloji | Madhësia (bajt) |
|---|---|---|---|---|
| 1 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/original/70673_1_wm.jpg | 200 | image/jpeg | 661731 |
| 2 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/original/70672_2_wm.jpg | 200 | image/jpeg | 705486 |
| 3 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/original/70677_3_wm.jpg | 200 | image/jpeg | 717504 |
| 4 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/original/70679_4_wm.jpg | 200 | image/jpeg | 717914 |
| 5 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/original/70678_5_wm.jpg | 200 | image/jpeg | 727630 |
| 6 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/original/70680_6_wm.jpg | 200 | image/jpeg | 708226 |
| 7 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/original/70674_7_wm.jpg | 200 | image/jpeg | 578967 |
| 8 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/original/70681_8_wm.jpg | 200 | image/jpeg | 852195 |
| 9 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/original/70675_9_wm.jpg | 200 | image/jpeg | 578387 |
| 10 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/original/70676_10_wm.jpg | 200 | image/jpeg | 618346 |

</details>

### TOP-80587
<a id="top-80587"></a>

**Banesë me 3 dhoma gjumi në Kalabria (Emshir), Prishtina** · Topia Real Estate

| Fusha | Vlera |
|---|---|
| ID e referencës | TOP-80587 (ID në bazën e të dhënave: 105) |
| Agjencia | Topia Real Estate |
| Titulli i ruajtur | Banesë me 3 dhoma gjumi në Kalabria (Emshir), Prishtina |
| Titulli origjinal | sipas URL-së: "banese me 3 dhoma gjumi me qira ne lagjen kalabria emshir" |
| Çmimi mujor | 500 € (per month) |
| Qyteti | Prishtina |
| Lagjja | Kalabria (Emshir) (objekti: Blerti) |
| Rruga | nuk shënohet |
| Sipërfaqja | 120 m² |
| Dhoma gjumi | 3 |
| Banjo | 1 |
| Mobilimi | Po |
| Kati | nuk shënohet |
| Ngrohja | nuk shënohet |
| Parkimi | nuk shënohet |
| Pajisje të tjera nga burimi | nuk shënohen |
| Përshkrimi i ruajtur | Banesë 120 m² me 3 dhoma gjumi dhe 1 banjo, e mobiluar. (përmbledhje e fakteve nga burimi, jo tekst i kopjuar) |
| Disponueshmëria sipas burimit | not stated |
| Data e njoftimit sipas burimit | not stated |
| Lidhja origjinale | https://topia-ks.com/property/80587/banese-me-3-dhoma-gjumi-me-qira-ne-lagjen-kalabria-emshir-t5713.html |
| Kontrolluar së fundi | 2026-12-25 |
| Të pasigurta (sipas hulumtimit) | streetAddress, availability, photoPermission, floor, heating, listedOrUpdatedDate |
| Shënime | Të dhënat lexuar nga faqja e njoftimit më 2026-12-25. Faqja nuk shënon disponueshmërinë e konfirmuar; leja për fotografi nuk ekziston. |
| Statusi në sistem | pending, jo e disponueshme, jo demo, nuk është publikuar |
| Gjetur në burim | Po |
| Verifikuar pavarësisht | Jo (details_verified=0) |
| Disponueshmëria e konfirmuar | Jo (availability_confirmed=0) |
| Leja për foto | Jo (photos_permission=none) |
| Leja për publikim | Jo (listing_permission=none) |

#### Galeria e fotove: TOP-80587

Galeria origjinale: https://topia-ks.com/property/80587/banese-me-3-dhoma-gjumi-me-qira-ne-lagjen-kalabria-emshir-t5713.html

| Niveli | Gjendja |
|---|---|
| Shfaqur në galerinë origjinale të njoftimit | Po: 9 foto të lexuara nga HTML-ja e faqes së këtij njoftimi më 2026-12-25 (numri sipas hulumtimit: 9) |
| URL e fotos e aksesueshme | 9 nga 9 (HTTP 200, lloji image/*) |
| Parapamja e shfaqur | Po: 9 nga 9 u ngarkuan dhe u vizatuan në një shfletues (Edge, pa referues) |
| Pronësia ose leja për ripërdorim | Jo e konfirmuar; nuk ka dëshmi |
| Verifikim i pavarur i fotove | Jo |

Fotot e shfaqura janë versioni i slider-it (`main_c`) i të njëjtave skedarë; çdo foto lidh te skedari `original`. Emrat e skedarëve mbarojnë me `_wm`.

Fotot e TOP-80587 (9), në rendin e galerisë origjinale:

![TOP-80587 foto 1](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/main_c/70666_1_wm.jpg)
![TOP-80587 foto 2](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/main_c/70665_2_wm.jpg)
![TOP-80587 foto 3](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/main_c/70668_3_wm.jpg)
![TOP-80587 foto 4](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/main_c/70669_4_wm.jpg)
![TOP-80587 foto 5](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/main_c/70664_5_wm.jpg)
![TOP-80587 foto 6](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/main_c/70663_6_wm.jpg)
![TOP-80587 foto 7](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/main_c/70671_7_wm.jpg)
![TOP-80587 foto 8](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/main_c/70670_8_wm.jpg)
![TOP-80587 foto 9](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/main_c/70667_9_wm.jpg)

<details><summary>URL-të e fotove (të drejtpërdrejta)</summary>

| # | URL origjinale | HTTP | Lloji | Madhësia (bajt) |
|---|---|---|---|---|
| 1 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/original/70666_1_wm.jpg | 200 | image/jpeg | 786088 |
| 2 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/original/70665_2_wm.jpg | 200 | image/jpeg | 722985 |
| 3 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/original/70668_3_wm.jpg | 200 | image/jpeg | 749262 |
| 4 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/original/70669_4_wm.jpg | 200 | image/jpeg | 728123 |
| 5 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/original/70664_5_wm.jpg | 200 | image/jpeg | 713838 |
| 6 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/original/70663_6_wm.jpg | 200 | image/jpeg | 664223 |
| 7 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/original/70671_7_wm.jpg | 200 | image/jpeg | 1003099 |
| 8 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/original/70670_8_wm.jpg | 200 | image/jpeg | 800507 |
| 9 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/original/70667_9_wm.jpg | 200 | image/jpeg | 783179 |

</details>

### TOP-78494
<a id="top-78494"></a>

**Banesë me 1 dhomë gjumi në Lagjja e Muhaxherëve, Prishtina** · Topia Real Estate

| Fusha | Vlera |
|---|---|
| ID e referencës | TOP-78494 (ID në bazën e të dhënave: 106) |
| Agjencia | Topia Real Estate |
| Titulli i ruajtur | Banesë me 1 dhomë gjumi në Lagjja e Muhaxherëve, Prishtina |
| Titulli origjinal | sipas URL-së: "banese me 1 dhome gjumi me qira ne lagjen e muhaxhereve royal dodona" |
| Çmimi mujor | 450 € (per month) |
| Qyteti | Prishtina |
| Lagjja | Lagjja e Muhaxherëve (objekti: Royal Dodona) |
| Rruga | nuk shënohet |
| Sipërfaqja | 60 m² |
| Dhoma gjumi | 1 |
| Banjo | 1 |
| Mobilimi | Nuk dihet |
| Kati | nuk shënohet |
| Ngrohja | nuk shënohet |
| Parkimi | nuk shënohet |
| Pajisje të tjera nga burimi | nuk shënohen |
| Përshkrimi i ruajtur | Banesë 60 m² me 1 dhomë gjumi dhe 1 banjo. (përmbledhje e fakteve nga burimi, jo tekst i kopjuar) |
| Disponueshmëria sipas burimit | not stated |
| Data e njoftimit sipas burimit | not stated |
| Lidhja origjinale | https://topia-ks.com/property/78494/banese-me-1-dhome-gjumi-me-qira-ne-lagjen-e-muhaxhereve-royal-dodona-t5556.html |
| Kontrolluar së fundi | 2026-12-25 |
| Të pasigurta (sipas hulumtimit) | streetAddress, availability, photoPermission, floor, furnished, heating, listedOrUpdatedDate |
| Shënime | Të dhënat lexuar nga faqja e njoftimit më 2026-12-25. Faqja nuk shënon disponueshmërinë e konfirmuar; leja për fotografi nuk ekziston. |
| Statusi në sistem | pending, jo e disponueshme, jo demo, nuk është publikuar |
| Gjetur në burim | Po |
| Verifikuar pavarësisht | Jo (details_verified=0) |
| Disponueshmëria e konfirmuar | Jo (availability_confirmed=0) |
| Leja për foto | Jo (photos_permission=none) |
| Leja për publikim | Jo (listing_permission=none) |

#### Galeria e fotove: TOP-78494

Galeria origjinale: https://topia-ks.com/property/78494/banese-me-1-dhome-gjumi-me-qira-ne-lagjen-e-muhaxhereve-royal-dodona-t5556.html

| Niveli | Gjendja |
|---|---|
| Shfaqur në galerinë origjinale të njoftimit | Po: 10 foto të lexuara nga HTML-ja e faqes së këtij njoftimi më 2026-12-25 (numri sipas hulumtimit: 10) |
| URL e fotos e aksesueshme | 10 nga 10 (HTTP 200, lloji image/*) |
| Parapamja e shfaqur | Po: 10 nga 10 u ngarkuan dhe u vizatuan në një shfletues (Edge, pa referues) |
| Pronësia ose leja për ripërdorim | Jo e konfirmuar; nuk ka dëshmi |
| Verifikim i pavarur i fotove | Jo |

Fotot e shfaqura janë versioni i slider-it (`main_c`) i të njëjtave skedarë; çdo foto lidh te skedari `original`. Emrat e skedarëve mbarojnë me `_wm`.

Fotot e TOP-78494 (10), në rendin e galerisë origjinale:

![TOP-78494 foto 1](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/September/week3/main_c/68198_2_wm.jpg)
![TOP-78494 foto 2](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/September/week3/main_c/68199_1_wm.jpg)
![TOP-78494 foto 3](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/September/week3/main_c/68200_3_wm.jpg)
![TOP-78494 foto 4](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/September/week3/main_c/68201_4_wm.jpg)
![TOP-78494 foto 5](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/September/week3/main_c/68202_5_wm.jpg)
![TOP-78494 foto 6](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/September/week3/main_c/68203_6_wm.jpg)
![TOP-78494 foto 7](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/September/week3/main_c/68204_7_wm.jpg)
![TOP-78494 foto 8](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/September/week3/main_c/68205_8_wm.jpg)
![TOP-78494 foto 9](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/September/week3/main_c/68206_9_wm.jpg)
![TOP-78494 foto 10](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/September/week3/main_c/68207_10_wm.jpg)

<details><summary>URL-të e fotove (të drejtpërdrejta)</summary>

| # | URL origjinale | HTTP | Lloji | Madhësia (bajt) |
|---|---|---|---|---|
| 1 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/September/week3/original/68198_2_wm.jpg | 200 | image/jpeg | 587978 |
| 2 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/September/week3/original/68199_1_wm.jpg | 200 | image/jpeg | 673165 |
| 3 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/September/week3/original/68200_3_wm.jpg | 200 | image/jpeg | 609957 |
| 4 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/September/week3/original/68201_4_wm.jpg | 200 | image/jpeg | 551949 |
| 5 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/September/week3/original/68202_5_wm.jpg | 200 | image/jpeg | 680803 |
| 6 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/September/week3/original/68203_6_wm.jpg | 200 | image/jpeg | 602376 |
| 7 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/September/week3/original/68204_7_wm.jpg | 200 | image/jpeg | 853635 |
| 8 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/September/week3/original/68205_8_wm.jpg | 200 | image/jpeg | 578164 |
| 9 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/September/week3/original/68206_9_wm.jpg | 200 | image/jpeg | 667501 |
| 10 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/September/week3/original/68207_10_wm.jpg | 200 | image/jpeg | 1108706 |

</details>

### TOP-69595
<a id="top-69595"></a>

**Banesë me 1 dhomë gjumi në Tophane, Prishtina** · Topia Real Estate

| Fusha | Vlera |
|---|---|
| ID e referencës | TOP-69595 (ID në bazën e të dhënave: 107) |
| Agjencia | Topia Real Estate |
| Titulli i ruajtur | Banesë me 1 dhomë gjumi në Tophane, Prishtina |
| Titulli origjinal | sipas URL-së: "banese me 1 dhome gjumi me qira ne lagjen tophane" |
| Çmimi mujor | 500 € (per month) |
| Qyteti | Prishtina |
| Lagjja | Tophane (objekti: Orhidea) |
| Rruga | nuk shënohet |
| Sipërfaqja | 60 m² |
| Dhoma gjumi | 1 |
| Banjo | 1 |
| Mobilimi | Nuk dihet |
| Kati | nuk shënohet |
| Ngrohja | nuk shënohet |
| Parkimi | nuk shënohet |
| Pajisje të tjera nga burimi | nuk shënohen |
| Përshkrimi i ruajtur | Banesë 60 m² me 1 dhomë gjumi dhe 1 banjo. (përmbledhje e fakteve nga burimi, jo tekst i kopjuar) |
| Disponueshmëria sipas burimit | not stated |
| Data e njoftimit sipas burimit | not stated |
| Lidhja origjinale | https://topia-ks.com/property/69595/banese-me-1-dhome-gjumi-me-qira-ne-lagjen-tophane-t4815.html |
| Kontrolluar së fundi | 2026-12-25 |
| Të pasigurta (sipas hulumtimit) | streetAddress, availability, photoPermission, floor, furnished, heating, listedOrUpdatedDate |
| Shënime | Të dhënat lexuar nga faqja e njoftimit më 2026-12-25. Faqja nuk shënon disponueshmërinë e konfirmuar; leja për fotografi nuk ekziston. |
| Statusi në sistem | pending, jo e disponueshme, jo demo, nuk është publikuar |
| Gjetur në burim | Po |
| Verifikuar pavarësisht | Jo (details_verified=0) |
| Disponueshmëria e konfirmuar | Jo (availability_confirmed=0) |
| Leja për foto | Jo (photos_permission=none) |
| Leja për publikim | Jo (listing_permission=none) |

#### Galeria e fotove: TOP-69595

Galeria origjinale: https://topia-ks.com/property/69595/banese-me-1-dhome-gjumi-me-qira-ne-lagjen-tophane-t4815.html

| Niveli | Gjendja |
|---|---|
| Shfaqur në galerinë origjinale të njoftimit | Po: 12 foto të lexuara nga HTML-ja e faqes së këtij njoftimi më 2026-12-25 (numri sipas hulumtimit: 12) |
| URL e fotos e aksesueshme | 12 nga 12 (HTTP 200, lloji image/*) |
| Parapamja e shfaqur | Po: 12 nga 12 u ngarkuan dhe u vizatuan në një shfletues (Edge, pa referues) |
| Pronësia ose leja për ripërdorim | Jo e konfirmuar; nuk ka dëshmi |
| Verifikim i pavarur i fotove | Jo |

Fotot e shfaqura janë versioni i slider-it (`main_c`) i të njëjtave skedarë; çdo foto lidh te skedari `original`. Emrat e skedarëve mbarojnë me `_wm`.

Fotot e TOP-69595 (12), në rendin e galerisë origjinale:

![TOP-69595 foto 1](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2025/September/week2/main_c/57010_1_wm.jpg)
![TOP-69595 foto 2](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2025/September/week2/main_c/57011_2_wm.jpg)
![TOP-69595 foto 3](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2025/September/week2/main_c/57012_3_wm.jpg)
![TOP-69595 foto 4](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2025/September/week2/main_c/57013_4_wm.jpg)
![TOP-69595 foto 5](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2025/September/week2/main_c/57014_5_wm.jpg)
![TOP-69595 foto 6](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2025/September/week2/main_c/57015_6_wm.jpg)
![TOP-69595 foto 7](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2025/September/week2/main_c/57016_7_wm.jpg)
![TOP-69595 foto 8](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2025/September/week2/main_c/57017_8_wm.jpg)
![TOP-69595 foto 9](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2025/September/week2/main_c/57018_9_wm.jpg)
![TOP-69595 foto 10](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2025/September/week2/main_c/57019_10_wm.jpg)
![TOP-69595 foto 11](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2025/September/week2/main_c/57020_11_wm.jpg)
![TOP-69595 foto 12](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2025/September/week2/main_c/57021_12_wm.jpg)

<details><summary>URL-të e fotove (të drejtpërdrejta)</summary>

| # | URL origjinale | HTTP | Lloji | Madhësia (bajt) |
|---|---|---|---|---|
| 1 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2025/September/week2/original/57010_1_wm.jpg | 200 | image/jpeg | 644765 |
| 2 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2025/September/week2/original/57011_2_wm.jpg | 200 | image/jpeg | 628330 |
| 3 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2025/September/week2/original/57012_3_wm.jpg | 200 | image/jpeg | 578482 |
| 4 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2025/September/week2/original/57013_4_wm.jpg | 200 | image/jpeg | 780442 |
| 5 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2025/September/week2/original/57014_5_wm.jpg | 200 | image/jpeg | 647153 |
| 6 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2025/September/week2/original/57015_6_wm.jpg | 200 | image/jpeg | 589867 |
| 7 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2025/September/week2/original/57016_7_wm.jpg | 200 | image/jpeg | 603516 |
| 8 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2025/September/week2/original/57017_8_wm.jpg | 200 | image/jpeg | 657384 |
| 9 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2025/September/week2/original/57018_9_wm.jpg | 200 | image/jpeg | 611472 |
| 10 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2025/September/week2/original/57019_10_wm.jpg | 200 | image/jpeg | 560395 |
| 11 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2025/September/week2/original/57020_11_wm.jpg | 200 | image/jpeg | 549747 |
| 12 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2025/September/week2/original/57021_12_wm.jpg | 200 | image/jpeg | 531592 |

</details>

### TOP-30131
<a id="top-30131"></a>

**Banesë me 2 dhoma gjumi në Qafa, Prishtina** · Topia Real Estate

| Fusha | Vlera |
|---|---|
| ID e referencës | TOP-30131 (ID në bazën e të dhënave: 108) |
| Agjencia | Topia Real Estate |
| Titulli i ruajtur | Banesë me 2 dhoma gjumi në Qafa, Prishtina |
| Titulli origjinal | sipas URL-së: "banese me 2 dhoma gjumi me qira ne lagjen qafa" |
| Çmimi mujor | 900 € (per month) |
| Qyteti | Prishtina |
| Lagjja | Qafa |
| Rruga | nuk shënohet |
| Sipërfaqja | 100 m² |
| Dhoma gjumi | 2 |
| Banjo | 2 |
| Mobilimi | Po |
| Kati | nuk shënohet |
| Ngrohja | nuk shënohet |
| Parkimi | nuk shënohet |
| Pajisje të tjera nga burimi | nuk shënohen |
| Përshkrimi i ruajtur | Banesë 100 m² me 2 dhoma gjumi dhe 2 banjo, e mobiluar. (përmbledhje e fakteve nga burimi, jo tekst i kopjuar) |
| Disponueshmëria sipas burimit | not stated |
| Data e njoftimit sipas burimit | not stated |
| Lidhja origjinale | https://topia-ks.com/property/30131/banese-me-2-dhoma-gjumi-me-qira-ne-lagjen-qafa-t2712.html |
| Kontrolluar së fundi | 2026-12-25 |
| Të pasigurta (sipas hulumtimit) | streetAddress, availability, photoPermission, floor, heating, listedOrUpdatedDate |
| Shënime | Të dhënat lexuar nga faqja e njoftimit më 2026-12-25. Faqja nuk shënon disponueshmërinë e konfirmuar; leja për fotografi nuk ekziston. |
| Statusi në sistem | pending, jo e disponueshme, jo demo, nuk është publikuar |
| Gjetur në burim | Po |
| Verifikuar pavarësisht | Jo (details_verified=0) |
| Disponueshmëria e konfirmuar | Jo (availability_confirmed=0) |
| Leja për foto | Jo (photos_permission=none) |
| Leja për publikim | Jo (listing_permission=none) |

#### Galeria e fotove: TOP-30131

Galeria origjinale: https://topia-ks.com/property/30131/banese-me-2-dhoma-gjumi-me-qira-ne-lagjen-qafa-t2712.html

| Niveli | Gjendja |
|---|---|
| Shfaqur në galerinë origjinale të njoftimit | Po: 12 foto të lexuara nga HTML-ja e faqes së këtij njoftimi më 2026-12-25 (numri sipas hulumtimit: 12) |
| URL e fotos e aksesueshme | 12 nga 12 (HTTP 200, lloji image/*) |
| Parapamja e shfaqur | Po: 12 nga 12 u ngarkuan dhe u vizatuan në një shfletues (Edge, pa referues) |
| Pronësia ose leja për ripërdorim | Jo e konfirmuar; nuk ka dëshmi |
| Verifikim i pavarur i fotove | Jo |

Fotot e shfaqura janë versioni i slider-it (`main_c`) i të njëjtave skedarë; çdo foto lidh te skedari `original`. Emrat e skedarëve mbarojnë me `_wm`.

Fotot e TOP-30131 (12), në rendin e galerisë origjinale:

![TOP-30131 foto 1](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/main_c/70689_1_wm.jpg)
![TOP-30131 foto 2](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/main_c/70682_2_wm.jpg)
![TOP-30131 foto 3](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/main_c/70683_3_wm.jpg)
![TOP-30131 foto 4](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/main_c/70692_4_wm.jpg)
![TOP-30131 foto 5](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/main_c/70688_5_wm.jpg)
![TOP-30131 foto 6](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/main_c/70687_6_wm.jpg)
![TOP-30131 foto 7](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/main_c/70684_7_wm.jpg)
![TOP-30131 foto 8](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/main_c/70690_8_wm.jpg)
![TOP-30131 foto 9](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/main_c/70686_9_wm.jpg)
![TOP-30131 foto 10](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/main_c/70693_10_wm.jpg)
![TOP-30131 foto 11](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/main_c/70691_11_wm.jpg)
![TOP-30131 foto 12](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/main_c/70685_12_wm.jpg)

<details><summary>URL-të e fotove (të drejtpërdrejta)</summary>

| # | URL origjinale | HTTP | Lloji | Madhësia (bajt) |
|---|---|---|---|---|
| 1 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/original/70689_1_wm.jpg | 200 | image/jpeg | 682083 |
| 2 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/original/70682_2_wm.jpg | 200 | image/jpeg | 684750 |
| 3 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/original/70683_3_wm.jpg | 200 | image/jpeg | 695749 |
| 4 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/original/70692_4_wm.jpg | 200 | image/jpeg | 689443 |
| 5 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/original/70688_5_wm.jpg | 200 | image/jpeg | 650491 |
| 6 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/original/70687_6_wm.jpg | 200 | image/jpeg | 643988 |
| 7 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/original/70684_7_wm.jpg | 200 | image/jpeg | 665163 |
| 8 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/original/70690_8_wm.jpg | 200 | image/jpeg | 674810 |
| 9 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/original/70686_9_wm.jpg | 200 | image/jpeg | 873609 |
| 10 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/original/70693_10_wm.jpg | 200 | image/jpeg | 862690 |
| 11 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/original/70691_11_wm.jpg | 200 | image/jpeg | 822696 |
| 12 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week2/original/70685_12_wm.jpg | 200 | image/jpeg | 643751 |

</details>

### TOP-27982
<a id="top-27982"></a>

**Shtëpi me 3 dhoma gjumi në Arbëria (Dragodan), Prishtina** · Topia Real Estate

| Fusha | Vlera |
|---|---|
| ID e referencës | TOP-27982 (ID në bazën e të dhënave: 109) |
| Agjencia | Topia Real Estate |
| Titulli i ruajtur | Shtëpi me 3 dhoma gjumi në Arbëria (Dragodan), Prishtina |
| Titulli origjinal | sipas URL-së: "shtepi me 3 dhoma gjumi me qira ne lagjen arberia dragodan" |
| Çmimi mujor | 1100 € (per month) |
| Qyteti | Prishtina |
| Lagjja | Arbëria (Dragodan) |
| Rruga | nuk shënohet |
| Sipërfaqja | 170 m² |
| Dhoma gjumi | 3 |
| Banjo | 2 |
| Mobilimi | Po |
| Kati | nuk shënohet |
| Ngrohja | nuk shënohet |
| Parkimi | nuk shënohet |
| Pajisje të tjera nga burimi | nuk shënohen |
| Përshkrimi i ruajtur | Shtëpi 170 m² me 3 dhoma gjumi dhe 2 banjo, e mobiluar. (përmbledhje e fakteve nga burimi, jo tekst i kopjuar) |
| Disponueshmëria sipas burimit | not stated |
| Data e njoftimit sipas burimit | not stated |
| Lidhja origjinale | https://topia-ks.com/property/27982/shtepi-me-3-dhoma-gjumi-me-qira-ne-lagjen-arberia-dragodan-t2526.html |
| Kontrolluar së fundi | 2026-12-25 |
| Të pasigurta (sipas hulumtimit) | streetAddress, availability, photoPermission, floor, heating, listedOrUpdatedDate |
| Shënime | Burimi është i paqartë për banjot: përshkrimi thotë 2 banjo + 1 tualet, tabela thotë 3 tualete. Ruhen 2 banjo; kjo duhet konfirmuar me agjencinë. |
| Statusi në sistem | pending, jo e disponueshme, jo demo, nuk është publikuar |
| Gjetur në burim | Po |
| Verifikuar pavarësisht | Jo (details_verified=0) |
| Disponueshmëria e konfirmuar | Jo (availability_confirmed=0) |
| Leja për foto | Jo (photos_permission=none) |
| Leja për publikim | Jo (listing_permission=none) |

#### Galeria e fotove: TOP-27982

Galeria origjinale: https://topia-ks.com/property/27982/shtepi-me-3-dhoma-gjumi-me-qira-ne-lagjen-arberia-dragodan-t2526.html

| Niveli | Gjendja |
|---|---|
| Shfaqur në galerinë origjinale të njoftimit | Po: 18 foto të lexuara nga HTML-ja e faqes së këtij njoftimi më 2026-12-25 (numri sipas hulumtimit: 18) |
| URL e fotos e aksesueshme | 18 nga 18 (HTTP 200, lloji image/*) |
| Parapamja e shfaqur | Po: 18 nga 18 u ngarkuan dhe u vizatuan në një shfletues (Edge, pa referues) |
| Pronësia ose leja për ripërdorim | Jo e konfirmuar; nuk ka dëshmi |
| Verifikim i pavarur i fotove | Jo |

Fotot e shfaqura janë versioni i slider-it (`main_c`) i të njëjtave skedarë; çdo foto lidh te skedari `original`. Emrat e skedarëve mbarojnë me `_wm`.

Fotot e TOP-27982 (18), në rendin e galerisë origjinale:

![TOP-27982 foto 1](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week1/main_c/70579_1_wm.jpg)
![TOP-27982 foto 2](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week1/main_c/70584_2_wm.jpg)
![TOP-27982 foto 3](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week1/main_c/70581_3_wm.jpg)
![TOP-27982 foto 4](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week1/main_c/70583_4_wm.jpg)
![TOP-27982 foto 5](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week1/main_c/70577_5_wm.jpg)
![TOP-27982 foto 6](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week1/main_c/70585_6_wm.jpg)
![TOP-27982 foto 7](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week1/main_c/70576_7_wm.jpg)
![TOP-27982 foto 8](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week1/main_c/70573_8_wm.jpg)
![TOP-27982 foto 9](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week1/main_c/70580_9_wm.jpg)
![TOP-27982 foto 10](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week1/main_c/70578_10_wm.jpg)
![TOP-27982 foto 11](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week1/main_c/70586_11_wm.jpg)
![TOP-27982 foto 12](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week1/main_c/70589_12_wm.jpg)
![TOP-27982 foto 13](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week1/main_c/70582_13_wm.jpg)
![TOP-27982 foto 14](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week1/main_c/70575_14_wm.jpg)
![TOP-27982 foto 15](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week1/main_c/70574_15_wm.jpg)
![TOP-27982 foto 16](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week1/main_c/70590_16_wm.jpg)
![TOP-27982 foto 17](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week1/main_c/70587_17_wm.jpg)
![TOP-27982 foto 18](https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week1/main_c/70588_18_wm.jpg)

<details><summary>URL-të e fotove (të drejtpërdrejta)</summary>

| # | URL origjinale | HTTP | Lloji | Madhësia (bajt) |
|---|---|---|---|---|
| 1 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week1/original/70579_1_wm.jpg | 200 | image/jpeg | 748971 |
| 2 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week1/original/70584_2_wm.jpg | 200 | image/jpeg | 754684 |
| 3 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week1/original/70581_3_wm.jpg | 200 | image/jpeg | 765575 |
| 4 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week1/original/70583_4_wm.jpg | 200 | image/jpeg | 683246 |
| 5 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week1/original/70577_5_wm.jpg | 200 | image/jpeg | 673214 |
| 6 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week1/original/70585_6_wm.jpg | 200 | image/jpeg | 695108 |
| 7 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week1/original/70576_7_wm.jpg | 200 | image/jpeg | 625602 |
| 8 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week1/original/70573_8_wm.jpg | 200 | image/jpeg | 589917 |
| 9 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week1/original/70580_9_wm.jpg | 200 | image/jpeg | 575261 |
| 10 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week1/original/70578_10_wm.jpg | 200 | image/jpeg | 612213 |
| 11 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week1/original/70586_11_wm.jpg | 200 | image/jpeg | 743798 |
| 12 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week1/original/70589_12_wm.jpg | 200 | image/jpeg | 790628 |
| 13 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week1/original/70582_13_wm.jpg | 200 | image/jpeg | 674587 |
| 14 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week1/original/70575_14_wm.jpg | 200 | image/jpeg | 596734 |
| 15 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week1/original/70574_15_wm.jpg | 200 | image/jpeg | 584749 |
| 16 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week1/original/70590_16_wm.jpg | 200 | image/jpeg | 905705 |
| 17 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week1/original/70587_17_wm.jpg | 200 | image/jpeg | 843200 |
| 18 | https://crm-cdn.ams3.cdn.digitaloceanspaces.com/topia/storage/topia/2026/December/week1/original/70588_18_wm.jpg | 200 | image/jpeg | 830919 |

</details>

## Përmbledhja sipas agjencisë për kontakt

Nuk janë shtuar detaje kontakti: merri nga faqet zyrtare të agjencive (lidhjet më poshtë).

### ASR Real Estate

- Faqja: https://asr-ks.com
- Numri i pronave: 2
- ID-të: ASR-145, ASR-3528
- Fotografi që kërkojnë leje: 27 sipas faqeve (27 me URL të identifikuara); të gjitha kërkojnë leje me shkrim para çdo ripërdorimi.
- Të dhëna për t'u konfirmuar: streetAddress (2), availability (2), photoPermission (2), heating (1), pricePeriod (1)
- Lejet që duhen kërkuar:
  1. Leje me shkrim për të shfaqur secilin njoftim në SYSTEM REAL ESTATE.
  2. Konfirmim i disponueshmërisë së secilës pronë dhe i çmimit aktual (çmimet më lart janë ato të faqes më 2026-12-24/25).
  3. Leje me shkrim për ripërdorimin e fotove të secilës pronë (ose fotot origjinale të pronarit).
  4. Konfirmim i fushave të pasigurta të listuara më sipër dhe i adresës së saktë nëse do të shfaqet në hartë.

### DIRA Real Estate

- Faqja: https://www.dirarealestate-ks.com
- Numri i pronave: 9
- ID-të: DIRA-18593, DIRA-22573, DIRA-80801, DIRA-00944, DIRA-00259, DIRA-92169, DIRA-94145, DIRA-41258, DIRA-64461
- Fotografi që kërkojnë leje: 77 sipas faqeve (77 me URL të identifikuara); të gjitha kërkojnë leje me shkrim para çdo ripërdorimi.
- Të dhëna për t'u konfirmuar: streetAddress (9), availability (9), photoPermission (9), furnished (4), listedOrUpdatedDate (9), heating (5), floor (2)
- Pika specifike: DIRA-18593: Burimi e përshkruan si të rinovuar së fundmi. Mobilimi nuk shënohet. | DIRA-80801: Çmimi 250 € plus depozitë sipas burimit. Disponueshmëria nuk është konfirmuar. | DIRA-64461: Burimi e shënon si të përshtatshme për banim ose zyrë; kontrollo përdorimin me agjencinë.
- Lejet që duhen kërkuar:
  1. Leje me shkrim për të shfaqur secilin njoftim në SYSTEM REAL ESTATE.
  2. Konfirmim i disponueshmërisë së secilës pronë dhe i çmimit aktual (çmimet më lart janë ato të faqes më 2026-12-24/25).
  3. Leje me shkrim për ripërdorimin e fotove të secilës pronë (ose fotot origjinale të pronarit).
  4. Konfirmim i fushave të pasigurta të listuara më sipër dhe i adresës së saktë nëse do të shfaqet në hartë.

### Domino Real Estate

- Faqja: https://domino-ks.com
- Numri i pronave: 11
- ID-të: DOM-960, DOM-959, DOM-958, DOM-955, DOM-954, DOM-951, DOM-320, DOM-556, DOM-445, DOM-567, DOM-485
- Fotografi që kërkojnë leje: 74 sipas faqeve (74 me URL të identifikuara); të gjitha kërkojnë leje me shkrim para çdo ripërdorimi.
- Të dhëna për t'u konfirmuar: streetAddress (11), availability (11), listedOrUpdatedDate (11), floor (9), heating (2), parking (5), furnished (2)
- Pika specifike: DOM-960: Çmimi, sipërfaqja, dhomat, banjot dhe pajisjet lexuar nga faqja e njoftimit më 2026-12-24. Faqja nuk shënon adresën e pronës, katin, ngrohjen, disponueshmërinë apo datën e njoftimit. Oborri privat (3.5 ari) përmendet vetëm në përshkrimin e burimit. | DOM-959: Çmimi, sipërfaqja, dhomat, banjot dhe pajisjet lexuar nga faqja e njoftimit më 2026-12-24. Faqja nuk shënon adresën, katin, disponueshmërinë apo datën. | DOM-958: Çmimi, sipërfaqja, dhomat, banjot dhe pajisjet lexuar nga faqja e njoftimit më 2026-12-24. Faqja nuk shënon adresën, katin, parkimin, disponueshmërinë apo datën. | DOM-955: Çmimi, sipërfaqja, dhomat dhe banjot lexuar nga faqja e njoftimit më 2026-12-24. Faqja nuk shënon nëse banesa është e mobiluar; në bazën e të dhënave ruhet si e pamobiluar vetëm sepse fusha nuk lejon vlerë të panjohur. Ndërtesa: Prime Residence 3 (sipas përshkrimit). | DOM-954: Çmimi, sipërfaqja, dhomat, banjot dhe pajisjet lexuar nga faqja e njoftimit më 2026-12-24. Faqja nuk shënon adresën, katin, parkimin, disponueshmërinë apo datën. | DOM-951: Çmimi, sipërfaqja, dhomat, banjot, viti i ndërtimit dhe pajisjet lexuar nga faqja e njoftimit më 2026-12-24. Faqja nuk shënon adresën, katin, parkimin, disponueshmërinë apo datën. | DOM-320: Faqja e njoftimit (2026-12-24) e shënon pronën si 'për shitje / me qira': qiraja është 400 €/muaj dhe çmimi i shitjes 2,400 €/m². Titulli shënon 61.08 m², lista e karakteristikave 61 m²; ruhet 61. Faqja nuk shënon nëse është e mobiluar; ruhet si e pamobiluar vetëm sepse fusha nuk lejon vlerë të panjohur. | DOM-556: Çmimi, sipërfaqja, dhomat, banjot, kati dhe pajisjet lexuar nga faqja e njoftimit më 2026-12-24. Faqja nuk shënon adresën, ngrohjen, parkimin, disponueshmërinë apo datën. | DOM-445: Çmimi, sipërfaqja, dhomat, banjot, kati, viti i ndërtimit dhe pajisjet lexuar nga faqja e njoftimit më 2026-12-24. Burimi e quan një ambient 'dhomë lavanderie' në përshkrim dhe 'dhomë ndihmëse' në listën e karakteristikave; ky ambient nuk përfshihet. | DOM-567: Çmimi, sipërfaqja, dhomat, banjot dhe pajisjet lexuar nga faqja e njoftimit më 2026-12-24 (faqja shënon 700 €/muaj pa fjalën 'negociueshëm'). Faqja nuk shënon adresën, katin, disponueshmërinë apo datën. | DOM-485: Çmimi, sipërfaqja, dhomat, banjot dhe pajisjet lexuar nga faqja e njoftimit më 2026-12-24. Kompleksi Dukagjini Residence përmendet vetëm në përshkrim. Faqja nuk shënon adresën, katin, ngrohjen, disponueshmërinë apo datën.
- Lejet që duhen kërkuar:
  1. Leje me shkrim për të shfaqur secilin njoftim në SYSTEM REAL ESTATE.
  2. Konfirmim i disponueshmërisë së secilës pronë dhe i çmimit aktual (çmimet më lart janë ato të faqes më 2026-12-24/25).
  3. Leje me shkrim për ripërdorimin e fotove të secilës pronë (ose fotot origjinale të pronarit).
  4. Konfirmim i fushave të pasigurta të listuara më sipër dhe i adresës së saktë nëse do të shfaqet në hartë.

### EA Real Estate

- Faqja: https://ea-rks.com
- Numri i pronave: 1
- ID-të: EA-18452
- Fotografi që kërkojnë leje: 17 sipas faqeve (17 me URL të identifikuara); të gjitha kërkojnë leje me shkrim para çdo ripërdorimi.
- Të dhëna për t'u konfirmuar: streetAddress (1), availability (1), photoPermission (1), furnished (1)
- Pika specifike: EA-18452: Mobilimi nuk shënohet si fjalë, megjithëse lista e pajisjeve përmend frigorifer, TV, perde. Garazhi është +50 € sipas përshkrimit. Depozita është e detyrueshme.
- Lejet që duhen kërkuar:
  1. Leje me shkrim për të shfaqur secilin njoftim në SYSTEM REAL ESTATE.
  2. Konfirmim i disponueshmërisë së secilës pronë dhe i çmimit aktual (çmimet më lart janë ato të faqes më 2026-12-24/25).
  3. Leje me shkrim për ripërdorimin e fotove të secilës pronë (ose fotot origjinale të pronarit).
  4. Konfirmim i fushave të pasigurta të listuara më sipër dhe i adresës së saktë nëse do të shfaqet në hartë.

### Topia Real Estate

- Faqja: https://topia-ks.com
- Numri i pronave: 9
- ID-të: TOP-80937, TOP-80834, TOP-80613, TOP-80589, TOP-80587, TOP-78494, TOP-69595, TOP-30131, TOP-27982
- Fotografi që kërkojnë leje: 104 sipas faqeve (104 me URL të identifikuara); të gjitha kërkojnë leje me shkrim para çdo ripërdorimi.
- Të dhëna për t'u konfirmuar: streetAddress (9), availability (9), photoPermission (9), floor (9), furnished (4), heating (7), listedOrUpdatedDate (9)
- Pika specifike: TOP-80589: Faqja jep 64 m² në një vend dhe 64,45 m² në tjetrin; ruhet vlera e plotë 64 m². Disponueshmëria nuk është konfirmuar. | TOP-27982: Burimi është i paqartë për banjot: përshkrimi thotë 2 banjo + 1 tualet, tabela thotë 3 tualete. Ruhen 2 banjo; kjo duhet konfirmuar me agjencinë.
- Lejet që duhen kërkuar:
  1. Leje me shkrim për të shfaqur secilin njoftim në SYSTEM REAL ESTATE.
  2. Konfirmim i disponueshmërisë së secilës pronë dhe i çmimit aktual (çmimet më lart janë ato të faqes më 2026-12-24/25).
  3. Leje me shkrim për ripërdorimin e fotove të secilës pronë (ose fotot origjinale të pronarit).
  4. Konfirmim i fushave të pasigurta të listuara më sipër dhe i adresës së saktë nëse do të shfaqet në hartë.

## Përmbledhja e pajtimit

| Treguesi | Vlera |
|---|---|
| Prona unike të pritura | 32 |
| Prona të dokumentuara | 32 |
| Me URL origjinale të aksesueshme (HTTP 200 më 2026-12-25) | 32 |
| Me fotografi të identifikuara | 32 |
| Galeri të plota të ngulitura | 32 |
| Galeri të pjesshme | 0 |
| Që kërkojnë inspektim manual | 0 |
| Fotografi të identifikuara gjithsej | 299 |
| Prona me të dhëna jo të plota (mobilimi i panjohur në burim; kati dhe ngrohja gjithashtu mungojnë në shumicën) | 11: DIRA-18593, DIRA-00259, DIRA-41258, DIRA-64461, DOM-955, DOM-320, EA-18452, TOP-80937, TOP-80834, TOP-78494, TOP-69595 |

Burimet e krahasuara: `docs/RESEARCH-REPORT.md` (32 të importuara: 11 Domino + 21 të tjera), skedarët JSON në `database/research/` dhe tabela `listing_sources` e bazës së të dhënave.

Skedarët e hulumtimit:

- 038-real-estate-2026-12-25.json: 0 të gatshme për import, 3 të mbajtura jashtë
- asr-real-estate-2026-12-25.json: 2 të gatshme për import, 10 të mbajtura jashtë
- b-lux-real-estate-2026-12-25.json: 0 të gatshme për import, 3 të mbajtura jashtë
- dira-real-estate-2026-12-25.json: 9 të gatshme për import, 3 të mbajtura jashtë
- domino-real-estate-2026-12-24.json: 11 të gatshme për import, 0 të mbajtura jashtë
- ea-real-estate-2026-12-25.json: 1 të gatshme për import, 11 të mbajtura jashtë
- prishtina-estate-2026-12-25.json: 0 të gatshme për import, 8 të mbajtura jashtë
- topia-real-estate-2026-12-25.json: 9 të gatshme për import, 3 të mbajtura jashtë

### Mospërputhje dhe vërejtje

- JSON dhe baza e të dhënave përputhen për të 32 pronat: ID, URL, çmimi, dhomat, banjot, sipërfaqja, mobilimi dhe numri i fotove. Asnjë pronë nuk mungon dhe asnjë nuk është e përsëritur.
- Skedari origjinal `domino-real-estate-2026-12-24.json` përmban 13 njoftime: 11 të importueshme dhe 2 vetëm referencë (DOM-639, DOM-497, pa sipërfaqe). Ato 2 nuk numërohen në 32. Skedari nuk u ndryshua gjatë këtij hartimi; para tij, gjatë importit të 2026-12-25, mobilimi i DOM-955 dhe DOM-320 u ndryshua nga `false` në `null` (të panjohur) dhe rreshtat përkatës në bazë u përditësuan, sepse burimi nuk e shënon.
- Titulli dhe përshkrimi në JSON janë formuluar nga hulumtimi nga faktet e burimit; titulli origjinal i faqes nuk u ruajt për çdo pronë, prandaj tabela e jep sipas URL-së kur ky përmban titullin.
- Të 32 galeritë u rilexuan nga HTML-ja e papërpunuar e faqes së secilit njoftim (2026-12-25) dhe çdo URL fotoje u gjet aty; asnjë URL nuk është e shpikur. Të 299 URL-të u testuan me kërkesë HEAD: të gjitha HTTP 200 me lloj image/*, pa mbrojtje nga referuesi (të testuara me dhe pa Referer të huaj) dhe pa Cross-Origin-Resource-Policy.
- Asnjë URL fotoje nuk përmban ID-në e pronës. Lidhja foto–pronë bazohet te blloku i galerisë së faqes së asaj prone; dokumenti nuk e quan këtë dëshmi pronësie ose lejeje.
- EA-18452: galeria ngarkohet me vonesë, ndaj leximi i parë nuk nxorri URL. Tani 17 URL u nxorrën nga atributet data-src të HTML-së së papërpunuar, numër i barabartë me atë që tregon faqja.
- ASR-145: faqja liston 20 foto; 3 emra skedarësh përsëriten në dosjet 2022/01 dhe 2026/11 me madhësi të ndryshme (jo identikë bajt për bajt). U treguan 17 foto kryesore dhe 3 kopje të mundshme veçmas.
- DIRA: miniaturat (w=200) janë të aksesueshme, por edhe versionet e mëdha (w=1920) janë të aksesueshme për të 77 fotot; galeria shfaq versionin e madh.
- Topia: galeria shfaq versionin e slider-it (main_c), me lidhje te skedari original; emrat mbarojnë me _wm.
- TOP-80937: në sekuencën e emrave mungon skedari me numër 6; TOP-80613 ka një skedar me numër 0.
- Dublikatë mes të 32-ve: nuk u gjet asnjë. ASR-4534 (jashtë 32-ve) dhe DOM-955 mund të jenë i njëjti objekt "Prime Residence 3", por nuk është provuar.

Asnjë pronë nuk është e publikuar, e verifikuar në mënyrë të pavarur, e konfirmuar si e disponueshme ose me leje për foto.
