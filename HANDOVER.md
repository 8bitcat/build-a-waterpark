# Build a Water Park: Slide Sim – överlämning

- App: `io.eightbitcat.buildawaterpark`, Apple ID 6850816303, namn på telefonen «Water Park», version 1.0.
- Spelet: `spel/` (three.js, inga byggsteg). Simulering `sim.js`, kanfysik `kana.js`, 3D `varld.js`/`modell.js`, åktur `aktur.js`, gränssnitt `ui.js`, byggläge `bygge.js`, guide `guide.js`.
- Texter: `spel/js/i18n/<språk>.js` (15 språk), kontroll `node tools/sprakkoll.mjs`. Regler för översättning: `tools/OVERSATT.md`.
- Prov: `node tools/spela.cjs` (ny spelare genom guiden), `node tools/floden.cjs` (alla flöden), `node tools/vyer.cjs <språk> <b> <h> [m]` (alla rutor + mätning), `node tools/simprov.mjs 60` (balans), `node tools/wwwprov.cjs` (paketerade appen).
- Butiksbilder: `node tools/storebilder.cjs alla|iap`. Ikon och logga: `node tools/ikoner.cjs`.
- Servern: `server/` → waterpark.8bitcat.io, `bash tools/server-deploy.sh`, prov `node server/test.mjs`.
- Bygge: `ios-linux/bygg.sh park <version>` i WSL via byggkön. App Store: `asc/asc-app.mjs`, `asc/asc-iap.mjs`, `asc/asc-testflight.mjs`, `asc/apple-privacy.rb`.
- GitHub: 8bitcat/build-a-waterpark, push med `bash tools/push.sh`. Självuppdatering: `tools/slapp.mjs`.

## Omritningen (23 dec) – läge och nästa steg

Hela spelet är omritat och ligger på main (a16284f). Prov, tornsida och butiksbilder är klara. Arbetskopian är `C:\GamesProjects\build-a-waterpark-omritning` (grenen `omritning`, två commits före main: tornsidans verktyg och butiksbilder).

1. Vänta på sessionen «Build a Water Park: Slide Sim»: den slår ihop `rapport2` med main och skriver när det är provkört. Rör inget i `spel/` på main innan dess.
2. Slå ihop `omritning` med main och pusha (`tools/push.sh origin main`).
3. Kolla läget i App Store Connect. Står 1.0 fortfarande i granskning: bygg 1.0 (5) på köplatsen bygg:372 (`jobb.mjs kor bygg:372 -- wsl.exe … bygg.sh park 1.0`) och rör inte inskicket. 1.0 (4) ligger redan i TestFlight utan omritningen. Inget bygge är startat.
4. `node asc/asc-testflight.mjs --bundle io.eightbitcat.buildawaterpark`: IN_BETA_TESTING och Carl ACCEPTED/INSTALLED.
5. Uppdatera `tools/tornsida-status.txt`, kör `python tools/tornsida.py` (cirka 1 min) och `node tools/sidkoll.cjs`. Öppna sidan en gång i webbläsaren.
6. `framsteg.mjs --id omritning --klar build-a-waterpark --utfall "TestFlight 1.0 (5)"`, `klart.mjs --typ grafik`, KLAR till sessionen «Mapp för implementerade rapporter» och en rad i BESLUT.md.
7. Efter godkännandet: självuppdatering med `tools/slapp.mjs`, och nästa App Store-version (1.0.1) med nya butiksbilder (`app/store/skarmbilder`) och appikon.
8. Städa: arbetskopian, `C:\GamesProjects\_wp-fore` och `C:\GamesProjects\_pw` (alla skapade av omritningen).

Verktyg: `tools/om.cjs efter`, `tools/ytor.cjs` (markens bilder), `tools/ikoner.cjs`, `tools/fel.cjs` (starttid, trianglar), `tools/lasning.cjs` (var starten fastnar).
