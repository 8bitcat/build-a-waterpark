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

Hela spelet är omritat och ligger på main tillsammans med rapport 2 (c7d76a9). 1.0 (5) med båda byggs till TestFlight på bygg:372. Inskicket av 1.0 (3) rörs inte.

1. När bygget är VALID: `node asc/asc-testflight.mjs --bundle io.eightbitcat.buildawaterpark` (IN_BETA_TESTING och testaren ACCEPTED/INSTALLED).
2. När 1.0 är godkänd: självuppdatering med `node tools/slapp.mjs 1.0.1 "…"`. Aldrig medan en version ligger hos App Review.
3. Skicka in nästa App Store-version med nya butiksbilder (`app/store/skarmbilder`, 15 språk), appikonen och startbilden.

Verktyg: `tools/om.cjs efter` (bilder av världen), `tools/ytor.cjs` (markens bilder → assets/ytor), `tools/ikoner.cjs`, `tools/fel.cjs` (starttid, trianglar), `tools/lasning.cjs` (var starten fastnar), `tools/tornsida.py` och `tools/sidkoll.cjs` (före/efter-sidan i tornet).

## Släppet av 1.0.1 (när 1.0 är READY_FOR_SALE)

Carl bad 23 dec om att allt i rapport 2 släpps till App Store. Det görs utan att fråga, men aldrig medan 1.0 granskas.

1. Självuppdateringen: `node tools/slapp.mjs 1.0.1 "Omritad park, snöö och nya saker"` (allt i spel/ från bygge 6).
2. Bygget: `node D:/GamesProjects/kontrolltorn/app/jobb/jobb.mjs ny --ko bygg …` och `kor`, med `ios-linux/bygg.sh park 1.0.1`. Vänta på VALID. Kör `node asc/asc-testflight.mjs --bundle io.eightbitcat.buildawaterpark`.
3. App Store: `node asc/asc-ny-version.mjs 1.0.1`, sedan `node asc/asc-app.mjs version` (texter och What's New på 15 språk, skrivna av `tools/nytt101.py`), `bilder --om` (de nya i app/store/skarmbilder) och `forhands app/store/film/forhands-en.mp4` (19,6 s, görs om med `tools/forhands.py`).
4. `node asc/asc-app.mjs bygge` och `skicka`. Kontrollera mot APPLE-FEL.md först, och att TestFlight saknar kraschrapporter.
5. `framsteg.mjs --rapport build-a-waterpark --klar p1`. p5 (PPO) väntar på omkring 1 000 visningar.
