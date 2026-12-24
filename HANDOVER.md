# Build a Water Park: Slide Sim – överlämning

- App: `io.eightbitcat.buildawaterpark`, Apple ID 6850816303, namn på telefonen «Water Park», version 1.0.
- Spelet: `spel/` (three.js, inga byggsteg). Simulering `sim.js`, kanfysik `kana.js`, 3D `varld.js`/`modell.js`, åktur `aktur.js`, gränssnitt `ui.js`, byggläge `bygge.js`, guide `guide.js`.
- Texter: `spel/js/i18n/<språk>.js` (15 språk), kontroll `node tools/sprakkoll.mjs`. Regler för översättning: `tools/OVERSATT.md`.
- Prov: `node tools/spela.cjs` (ny spelare genom guiden), `node tools/floden.cjs` (alla flöden), `node tools/vyer.cjs <språk> <b> <h> [m]` (alla rutor + mätning), `node tools/simprov.mjs 60` (balans), `node tools/wwwprov.cjs` (paketerade appen).
- Butiksbilder: `node tools/storebilder.cjs alla|iap`. Ikon och logga: `node tools/ikoner.cjs`.
- Servern: `server/` → waterpark.8bitcat.io, `bash tools/server-deploy.sh`, prov `node server/test.mjs`.
- Bygge: `ios-linux/bygg.sh park <version>` i WSL via byggkön. App Store: `asc/asc-app.mjs`, `asc/asc-iap.mjs`, `asc/asc-testflight.mjs`, `asc/apple-privacy.rb`.
- GitHub: 8bitcat/build-a-waterpark, push med `bash tools/push.sh`. Självuppdatering: `tools/slapp.mjs`.

## Läget 23 dec

**24 dec 18:30: 1.0 är godkänd och ute. Självuppdatering 1.0.1 är släppt** (703fcc5) med allt i rapport 2, omritningen, köpskyddet och balansen. Punkt 1 i «Släppet av 1.0.1» är klar.
**App Store-versionen (punkt 2–5) ska INTE skickas in än.** Koden liknar Build a Rollercoaster Park till 9 % (25 % med hjälpfilerna), men butiksbilderna har samma upplägg: «Draw your own …», «Then ride it yourself», parken och ett album med 13/24. Idle Mining avvisades 24 dec enligt 4.3(a) av sådana skäl (APPLE-FEL.md). Gör om bilderna först, i en egen ordning med det som bara finns här (kitteln, ankorna, snöön, veckans kana), och bygg nytt: bygge 6 saknar balansen.
Raderna nedan är skrivna före godkännandet.

**När du väcks:** är 1.0 READY_FOR_SALE, gör avsnittet «Släppet av 1.0.1» nedan, uppifrån och ner, utan att fråga. Är 1.0 avslagen: läs skälet, rätta och skicka in igen.

- **Klart:** 1.0 (6) är VALID och IN_BETA_TESTING, och Carl är INSTALLED. Det innehåller omritningen, allt i rapport 2 och tre rättningar (väggen i åkturen, frysningen före reprisen, starten). main är pushad.
- **Väntar på Apple:** 1.0 (bygge 3, sex köp, AFTER_APPROVAL) är WAITING_FOR_REVIEW, inskick 038d006c-2a24-43b8-be6f-2da31e3687d4. Dra aldrig tillbaka det och byt inte bygge i det.
- **Väntar på 1.0:** App Store-filmen (p1). Den ligger färdig i `app/store/film/forhands-en.mp4`, som git ignorerar.
- **Väntar på visningar:** PPO-testet (p5), vid omkring 1 000 visningar.
- **Inget körs:** inga jobb i byggkön eller på grafikkortet och ingen egen vakt.

**Öppna frågor:** starttid och bildtakt är inte mätta på en riktig telefon. På datorn startar en stor park på 5,0 s i WebKit (Mjuk). Över 12 s byter spelet själv till Kantig. Ett enstaka «Target crashed» i `tools/ny2.cjs` har inte gått att upprepa.

**Städning:** worktree-mapparna `C:/GamesProjects/build-a-waterpark-omritning` och `…-rapport2` är ihopslagna med main och kan tas bort med `git worktree remove`. I rapport2 ligger filmbildrutorna (`tools/out/film-butik-*`) som `tools/forhands.py` behöver om filmen ska klippas om. Mappen ska flyttas till C: med junction när fönstret är stängt.

**Bevis:** rapporten https://kingensdator.taildec823.ts.net/rapport/build-a-waterpark/ , omritningen …/rapport/build-a-waterpark-omritning/ , bygglogg `tools/out/bygg6.log`, testloggar i rapport2-mappens `tools/out/s7/` (alla exit 0), beslut i `BESLUT.md`. Rapporten byggs av `D:/GamesProjects/kontrolltorn/app/rapporter/_verktyg/waterpark/` (`media2.py`, `gen2.py`, `gen2.mjs`).

Verktyg för grafiken: `tools/om.cjs efter` (bilder av världen), `tools/ytor.cjs` (markens bilder → assets/ytor), `tools/ikoner.cjs`, `tools/program.cjs` och `tools/starttid.cjs` (start), `tools/tornsida.py` (omritningens sida).

## Släppet av 1.0.1 (när 1.0 är READY_FOR_SALE)

Carl bad 23 dec om att allt i rapport 2 släpps till App Store. Det görs utan att fråga, men aldrig medan 1.0 granskas.

1. Självuppdateringen: `node tools/slapp.mjs 1.0.1 "Omritad park, snöö och nya saker"` (allt i spel/ från bygge 6).
2. Bygget: `node D:/GamesProjects/kontrolltorn/app/jobb/jobb.mjs ny --ko bygg …` och `kor`, med `ios-linux/bygg.sh park 1.0.1`. Vänta på VALID. Kör `node asc/asc-testflight.mjs --bundle io.eightbitcat.buildawaterpark`.
3. App Store: `node asc/asc-ny-version.mjs 1.0.1`, sedan `node asc/asc-app.mjs version` (texter och What's New på 15 språk, skrivna av `tools/nytt101.py`), `bilder --om` (de nya i app/store/skarmbilder) och `forhands app/store/film/forhands-en.mp4` (19,6 s, görs om med `tools/forhands.py`).
4. `node asc/asc-app.mjs bygge` och `skicka`. Kontrollera mot APPLE-FEL.md först, och att TestFlight saknar kraschrapporter.
5. `framsteg.mjs --rapport build-a-waterpark --klar p1`. p5 (PPO) väntar på omkring 1 000 visningar.
