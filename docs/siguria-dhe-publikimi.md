# Shoqata Rainca · siguria dhe publikimi

## Para publikimit

1. Konfirmo versionin aktiv në Vercel dhe degën e prodhimit në Neon. Verifiko pikën e rikthimit dhe kopjen rezervë pa endpoint. Ruaj datën UTC dhe pozicionin WAL privatisht. Kur duhet një kopje e pavarur, përdor `pg_dump -Fc` me lidhje direkte në një vend të enkriptuar të kontrolluar nga Shoqata dhe provo `pg_restore` në një databazë private.
2. Nga commit-i bazë i PR-së, nxirr `data/member-records.ts` në një dosje private jashtë repos ose nën `.rainca-private/`. Dosja duhet të jetë e lexueshme vetëm nga operatori. Përgatit një JSON privat me `sourceIndex` për çdo anëtar historik që ka autorizim për listën publike. Kontrollo edhe profilet NEW ekzistuese që do të marrin autorizim në Admin V2. Arkivimi ka përparësi ndaj autorizimit.
3. Provo importin pa shkrim me `node scripts/import-member-snapshot.mjs SNAPSHOT.ts AUTHORIZED_IDS.json`. Për burimin e 7 dhjetorit 2026 priten 278 rreshta dhe 278 identifikues stabilë. Numrat me pagesë pozitive sipas rreshtave janë 213, 240, 229 dhe 213 për 2023–2026. Totali kontrollohet sipas të dhënave në rreshta. Vlerat bosh mbeten të dallueshme nga zero.
4. Pas miratimit, me lidhjen e verifikuar direkte drejt prodhimit ekzekuto `psql -X -v ON_ERROR_STOP=1 -f prisma/changes/rainca-hardening.sql`. Skripti është aditiv dhe zbatohet në një transaksion. Pastaj, nga i njëjti version i kodit pas `prisma generate`, ekzekuto importin me `--apply`. Importi plotëson tabelën e re në një transaksion. Nëse tabela është plotësuar më herët, kontrollohet bashkësia e identifikuesve dhe ruhen lejet aktuale të publikimit.
5. Kontrollo ca mostra të autorizuara, të arkivuara dhe të papublikuara. Krahaso totalet dhe mbivendosjet e Admin V2. Verifiko një kod portali tashmë të lëshuar dhe regjistrimet ekzistuese të diasporës. Identifikuesit e burimit dhe rreshtat ekzistues `V2_PROFILE` / `V2_OVERRIDE` mbeten në përdorim.
6. Vetëm pas këtyre kontrolleve publiko versionin. Fjalëkalimi i Admin V2 vazhdon të vijë nga `ADMIN_V2_PASSWORD`. Për shkak të sesioneve të reja, administratorët hyjnë përsëri me fjalëkalimin e tyre. Kontrollo hyrjen, miratimin në panel, listën publike, formularët, raportet PDF, galerinë, portalin, hartat, 100 CHF dhe Swiss QR/IBAN.
7. Shqyrto skedarët e vjetër publikë nga shërbimi i tyre përkatës nëse janë publikuar drejtpërdrejt si URL të jashtme. Kopjet në shfletues, URL-të e vjetra të Vercel dhe commit-et historike duhen shqyrtuar më vete. Heqja nga versioni i ri i kodit nuk ndryshon historikun e Git-it.

Mos bashko PR-në sa kohë që publikimi automatik nga `main` mund të fillojë para importit dhe verifikimit.

## Preview dhe testet

- Preview përdor vetëm `RAINCA_PREVIEW_DATABASE_URL` dhe `RAINCA_PREVIEW_ADMIN_PASSWORD` të degës së testit. Kredenciali i databazës duhet të ketë qasje vetëm te databaza sintetike.
- Për një databazë të pastër, përdor skemën Prisma dhe SQL-në aditive. Importo `tests/fixtures/hardening-snapshot.ts` me `tests/fixtures/hardening-authorized.json`, pastaj zbato `tests/fixtures/hardening-preview.sql`.
- Ekzekuto `npm run build`, `node --test tests/*.test.mjs`, `npm audit` dhe `RAINCA_TEST_BASE_URL=URL node --test tests/hardening-preview.mjs` në Preview sintetike. Kontrollo ndaras në telefon dhe desktop nëse shfaqja e kërkimit, lidhja e kërkesave, raportimi dhe dalja nga paneli sillen siç duhet.

## Rikthimi

1. Nëse publikimi dështon para promovimit, mbaj deployment-in aktiv dhe ruaj tabelat aditive nëse janë aplikuar. Importi mund të kontrollohet dhe të riprovohet pa mbishkruar lejet.
2. Për një regresion pas publikimit, prefero një rregullim që rikthen pjesën e prekur dhe mban në fuqi mbrojtjen e listës dhe dokumenteve. Nëse duhet patjetër rollback në versionin para PR-së, merr miratim dhe blloko nga jashtë direktorinë nominale dhe skedarët e prekur përpara se versioni i vjetër të bëhet i arritshëm. Ai përmban listën nominale dhe autorizim më të dobët për skedarët. Verifiko domenet dhe URL-të e deployment-it, pa u mbështetur vetëm te menuja.
3. Mos rikthe databazën për një regresion vetëm të aplikacionit. Kur dyshohet problem me të dhënat, hap një degë të izoluar nga pika rezervë, krahaso numrat dhe regjistrimet pas publikimit, pajto ndryshimet dhe merr miratimin e Shoqatës përpara çdo rikthimi në prodhim. Tabelat e sesioneve dhe kufizimeve mund të ruhen gjatë rikthimit.
