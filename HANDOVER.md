# Build a Water Park: Slide Sim – överlämning

- App: `io.eightbitcat.buildawaterpark`, Apple ID 6850816303, namn på telefonen «Water Park», version 1.0.
- Spelet: `spel/` (three.js, inga byggsteg). Simulering `sim.js`, kanfysik `kana.js`, 3D `varld.js`/`modell.js`, åktur `aktur.js`, gränssnitt `ui.js`, byggläge `bygge.js`, guide `guide.js`.
- Texter: `spel/js/i18n/<språk>.js` (15 språk), kontroll `node tools/sprakkoll.mjs`. Regler för översättning: `tools/OVERSATT.md`.
- Prov: `node tools/spela.cjs` (ny spelare genom guiden), `node tools/floden.cjs` (alla flöden), `node tools/vyer.cjs <språk> <b> <h> [m]` (alla rutor + mätning), `node tools/simprov.mjs 60` (balans), `node tools/wwwprov.cjs` (paketerade appen).
- Butiksbilder: `node tools/storebilder.cjs alla|iap`. Ikon och logga: `node tools/ikoner.cjs`.
- Servern: `server/` → waterpark.8bitcat.io, `bash tools/server-deploy.sh`, prov `node server/test.mjs`.
- Bygge: `ios-linux/bygg.sh park <version>` i WSL via byggkön. App Store: `asc/asc-app.mjs`, `asc/asc-iap.mjs`, `asc/asc-testflight.mjs`, `asc/apple-privacy.rb`.
- GitHub: 8bitcat/build-a-waterpark, push med `bash tools/push.sh`. Självuppdatering: `tools/slapp.mjs`.
