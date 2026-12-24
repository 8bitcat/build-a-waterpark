# Beslut – Build a Water Park

Varje rad är ett rekommenderat val som togs utan att fråga (uppdraget 2026-12-22).

- **Mappen:** ligger på D: tills vidare. VS Code-fönstret låste mappen, så flytten till C: med junction gick inte. Görs när fönstret är stängt.
- **Kärnan:** rita egna rutschkanor och åka dem själv. App Store är fullt av «idle aquapark» med färdiga kanor, och 4.3(a)-avslaget på Burger Tycoon visar att en till kopia av vår tycoonmotor inte går.
- **Stilen:** 3D low poly (three.js r170). Kanor behöver djup för att fart och höjd ska synas, och åkturen i förstaperson går inte i pixelstil. Spelkoden är ny. Bara byggkedjan, App Store-verktygen och hjälpfilerna (statistik, Fler spel, köp, notiser, kompisar) återanvänds.
- **Egna vägar och ytor (Carl 22 dec: «viktigt i build a spelen är att man får bygga helt själv dra vägar och sånt som spelarna rör sig på»):** spelaren ritar gångvägarna med fingret, och gästerna går och köar bara på dem. Soldäck, cafégolv och omklädning dras ut som ytor och möbleras. Saknas en väg visas «Ingen väg hit» med genväg till vägverktyget. Kanor får gå högt över andra saker.
- **Gångvägar kostar 0 mynt:** i balansprovet fastnade en spelare som byggt slut på mynten före vägen (inga gäster, ingen inkomst). Ytorna kostar 5–9 mynt per ruta. Finns varken pool, kana eller pengar skickar staden 400 mynt.
- **Tempo (provspelare, 3 körningar):** nivå 2 efter 1 min, nivå 5 efter 7–8 min, nivå 8 efter 20–30 min. Hastighetsmålet på nivå 9 sänkt från 42 till 40 km/h.
- **Första minuten (K13):** första kanan byggd efter 16 s, vägen klar efter 19 s, första belöningen efter 25 s.
- **Parknamnet väljs ur en lista («Nytt namn»), ingen fri text:** då finns inget användargenererat innehåll och åldersgränsen blir 4+.
- **Köpen:** Hela parken 19,99 $, Solskenspasset 4,99 $, Startpaketet 1,99 $, pärlor 0,99/4,99/9,99 $. Samma nivåer som i mina andra spel.
- **Likhetskoll 22 dec:** 0–1 % mot alla andra spel utan hjälpfilerna, 21–22 % med dem (gräns 30 %).
- **Prestanda:** 60 bilder/s med 92 gäster och 6 kanor, 50 ritanrop, 137 000 trianglar (datorns grafikkort).

## Avbockning före inskick (22 dec, mätt med tools/vyer.cjs, spela.cjs, floden.cjs)
- K1 tryckytor: alla knappar minst 44×44 på 375×607, 390×751 och 430×839 (mätt på de, fi, pl, sv, fr, nl, it, es).
- K2 säkra ytor: mätt med 93 punkter avdragna. K4/K5: ingen text utanför skärmen eller klippt på något av de åtta språken.
- K7 kryss uppe till höger på alla rutor. K8 paus med musik, ljud, notiser, guide, språk, köp, support, integritet.
- K9 en ruta åt gången. K10 målkort med siffror. K11 låsta saker visar «Level N» och säger varför.
- K13 första kanan 16 s, första belöningen 25 s. K14–K15 guiden: bygg, välj, rita, bygg, väg, åk, mål. Går att hoppa över och öppna från menyn.
- K22–K23 brist på mynt visar hur lång tid det tar och åktur för mynt, inget köp i guiden eller första passet. Startpaketet från pass 3, 72 timmar.
- K24 hela butiken syns utan att rulla (se app/store/iap/granskning.jpg). «Most popular» borttaget, eftersom det inte är sant för ett nytt spel. Där står «×2».
- K26 egen notisfråga före Apples. K27 butiksbilder med rubriker på 15 språk.
- Flödena (placera, väg, yta, sudda, möblera, mark, personal, uppgradera, sälja, gåva, dagens kana, brist, omstart): alla OK utan konsolfel.
- iOS 15.0 lägst: ingen kod som kräver nyare.
- App Privacy: samma som mina andra spel med statistik och kompiskod (7 rader, ingen spårning). Åldersgräns 4+.

- 22 dec: Safaris motor slutade visa 3D-världen när ritytans storlek ändrades under spel (den automatiska kvalitetssänkningen). Ytan sätts nu en gång vid start; långsam telefon får enklare skuggor direkt och lägre upplösning från nästa start. Bygge 1 har felet, bygge 2 är rättat.

- 22 dec, bygge 3 före inskick (hittat i apprapporten): åkturen börjar framför tornets golv, stödstolparna slutar under rännan, plasket har kameran vågrätt, «Ingen väg hit» ligger inte längre bakom sidoknapparna, inga ord bryts i flikarna (`tools/ordkoll.cjs`, 15 språk).
- 22 dec (Carl): «kan vi testa att göra detta i en mid poly grafik också ? och hjigh poly?» och spelbart på nätet. Görs som kopia i tornet: rapporter/build-a-waterpark-stilar. 1.0 skickas in med dagens grafik.
- 22 dec: Stilprov klart: hela spelet spelbart i Low, Mid och High poly på https://kingensdator.taildec823.ts.net/rapport/build-a-waterpark-stilar/ . Rekommenderat val: Mid (samma form och färg, mjukare figurer och vatten, hälften så tungt som High). Appen behåller Low tills Carl har provat på telefonen.
- 22 dec 21:59: 1.0 bygge 3 inskickad till App Review med alla sex köp (inskick 038d006c-2a24-43b8-be6f-2da31e3687d4). Släpps av sig själv efter godkännande. asc-app.mjs skicka stoppar nu om TestFlight har kraschrapporter för bygget.
- 22 dec: Tornet skickade rapportens 37 förslag. a1–a3 fanns redan i bygge 3. Resten byggs till TestFlight som 1.0 (4) och går ut som självuppdatering när 1.0 är godkänd. Inskicket rörs inte.
- 22 dec (Carl): «går det att ha både mig och low?» Ja, samma modeller ritas i båda. Rekommenderat val: båda i bygge 1.0 (4) med Grafik Mid/Low i menyn, Mid som förval och Low automatiskt om telefonen inte orkar.
- 22 dec, bygge 4: u1–u7, m1–m8, a4 (gästen framför åker långsammare och knuffas), a5, a7 (repris från den fria sidan), s2 (eget spöke), s4, p2, p4, p6 klara och provkörda.
- 22 dec, bygge 4: a6 (flaggor, lampor, strålar, guldkant per nivå), a8 (våta fotspår, zz i solstolen), a9 (kväll 100 s av 7 min), a10 (badvakten räddar en anka), s7 (regn och värmebölja 45 s, var 4–7 min) klara.
- 22 dec, bygge 4: s3 klar: tunnel (nivå 3), hopp (nivå 5), virvel (nivå 7), en av varje per kana, dras längs kanan. Pris från 120, 260 och 520 mynt.
- 22 dec, bygge 4: s1 klar (kompisen får åka min bästa kana, slår man hens mynt ger det 5 pärlor en gång per kompis och dag). Servern driftsatt med /kana och /vecka, 1.0 påverkas inte.
- 22 dec, bygge 4: s5 klar (veckans kana: samma torn och kantyp per ISO-vecka, inga bitar, servern räknar om kitteln, topp 20 + egen plats, 10 pärlor första gången).
- 22 dec, bygge 4: p3 klar (regnbågskanan provåks en gång på nivå 4, sedan visas Hela parken).
- 22 dec, bygge 4: s6 klar (snöön: 250 000 mynt när hela första ön är köpt, egen park med granar, pingviner, snöfall och ånga, den ö man inte är på tjänar halva takten, målen räknar båda öarna).
- 22 dec: p1 (App Store-film) väntar till version 1.0.1, eftersom 1.0 är inskickad och inte rörs. p5 (test av butikssidan) väntar tills appen är ute och har runt 1 000 visningar.

## Rapport 2 (natten till 23 dec) – allt byggt till 1.0 (5)
- Kanor går att flytta gratis. Kanan sparas även mitt i en flytt, så den kan inte försvinna.
- Ångra i 8 sekunder med hela priset tillbaka. Inte i guiden och inte när bygget gav dagens belöning.
- Gästräknaren öppnar «Dina gäster» med behov, skräp, betyg och dricks (upp till 20 % av betyget).
- 92 gäster är taket. Drar parken fler blir upp till 40 % VIP med krona, som betalar tre gånger så mycket.
- Marken kostar 1 800, 5 000, 24 000 och 90 000 (var 2 500, 8 000, 38 000 och 140 000). Snöön 180 000 (var 250 000).
- Märken: tio stycken i tre steg, 5, 10 och 20 pärlor.
- Nya saker: solsäng (nivå 11), piratskepp (nivå 12), vulkan (nivå 14) och regnbåge (90 pärlor).
- Solskenspasset går att prova gratis i 10 minuter, en gång. Startpaketet visas på nivå 4 eller vid andra besöket. Inga köppriser ändrade.
- Alla ikoner, appikonen och loggan är ritade ur de mjuka modellerna. Ikonerna är desamma även när spelaren väljer Kantig.
- App Store-filmen (p1) och PPO-testet (p5) väntar tills Apple har godkänt 1.0.

- 23 dec: Hela spelet omritat enligt OMRITNING.md i spelets egen 3D-stil, allt i kod. Före/efter: https://kingensdator.taildec823.ts.net/rapport/build-a-waterpark-omritning/ . Markens ytor målas av `tools/ytor.cjs` och följer med som bilder, så att starten går fort. Ankmaskoten är gul i stället för rosa. Går ut i TestFlight 1.0 (5) med rapport 2, eftersom 1.0 (3) ligger hos App Review. Nya butiksbilder och appikon tas med i nästa App Store-version.
- 23 dec, bygge 6: när jag filmade bygge 5 hittade jag tre fel och rättade dem. Kanor får en minsta kurvradie (1,6 × rännans radie), eftersom innerväggen annars täcker kameran. Kanor som redan är mjuka ändras inte.
- Reprisens kamera väljs i ett rutnät i stället för med strålar (0,9–1,7 s blev 13–45 ms). Skuggprogrammen byggs samtidigt bakom startskärmen, med högst 6 s väntan.
- Bygge 5 ligger kvar i TestFlight, men bygge 6 är det Carl ska spela.

## Balansen (24 dec, grenen `balans`)
Mätt med balansagenten (`node agent.mjs buildawaterpark --fron 3 --samtidigt 2`). Före = main 277a8c9.

| Mål | Före | Efter |
|---|---|---|
| Första belöningen (högst 30 s) | 17 s | 17 s |
| Första uppgraderingen (högst 5 min) | 5,1 min | 2,6 min |
| Tid mellan köpen, nio av tio (1–5 min) | 37 s | 1,7 min |
| Något nytt de första 14 dagarna | 12 dagar | 14 dagar |
| Allt upplåst (tidigast dag 21) | dag 4 | dag 25 |
| Borta jämfört med spelandet (högst 2) | 2,7 gånger | 0,8 gånger |
| Pärlor gratisspelaren tjänar (35–65 %) | 317 % | 65 % |
| Erbjudanden per pass (högst 1) | 2 | 1 |
| Köparen jämfört med gratisspelaren (högst 2) | 1,1 gånger | 1–1,3 gånger |

Kravet svarar: `I BALANS: Build a Water Park: Slide Sim – 17 av 20 mål klaras`. De tre andra målen handlar om väntan, och inget i parken tar tid att bygga.

- **Fler och längre nivåer:** 20 nivåer i stället för 15, sedan guldsäsonger som förut. Gästmålen håller takten, så att nivåerna inte kommer i klump.
- **Priser:** mark 5 000, 18 000, 80 000 och 320 000. Snöön 750 000. De dyra kanorna och sakerna kostar mer och låses upp senare. En ny kana eller sak av samma typ kostar mer för varje man redan har.
- **Uppgraderingar:** åtta steg i stället för fem, med billigare första steg. Stjärnorna står i två rader när de är fler än fyra.
- **Gäster:** en stor park drar fler gäster långsammare än förut.
- **Borta:** 5 % av takten i upp till 2 timmar. Solskenspasset dubblar tiden som förut.
- **Ankor:** två nya per dag tills albumet är halvfullt, sedan en per dag. Då finns det en ny anka att hitta i nästan tre veckor.
- **Pärlor:** gåvan, dagens kana, märkena och albumet ger färre pärlor. Åtta nya kanfärger och fem nya badringar finns att köpa för pärlor, ritade i kod.
- **Pärlpriset i pengar:** «60 pärlor = pris» står i butiken och i fliken Dekor, med App Stores eget pris.
- **En missad dag kostar ingenting:** myntbonusen räknar öppnade gåvor, inte dagar i rad. Texten är ändrad på alla 15 språk.
- **Högst ett erbjudande per pass** som spelet visar självt. Butiken är öppen som vanligt.
- **Köpen är oförändrade**, både pris och innehåll.
- **Gamla sparfiler (v 1 → 2) förlorar inget:** det som var upplåst förblir öppet, nivån man håller på med behåller sina mål, gästerna räknas med den gamla formeln och pärlorna man har behåller den gamla växelkursen. Provat med fyra sparfiler på nivå 3, 10, 15 och 21.
- `tools/simprov.mjs` räknar nu med två ankor per dag i stället för fyra.

## App Store-sidan för 1.0.1 (24 dec)
1.0 är ute. Självuppdateringen 1.0.1 är släppt, och App Store-versionen 1.0.1 (9) får en egen sida före inskicket.
- **Varför:** bilderna, texten, undertiteln och filmen följde samma mall som Build a Rollercoaster Park. Idle Mining avvisades för det enligt 4.3(a) samma dag. Koden liknar till 9 %.
- **Bilder:** piratskeppet och vulkanen, varma bad på snöön, plasket, ankorna, kvällsdoppet och formandet av kanan. Rubriken står i en våg längst ner. `tools/butikspark.cjs` + `tools/storebilder.cjs`, rubrikerna i `app/store/rubriker.json`.
- **Text:** ny undertitel, kampanjtext och beskrivning på 15 språk (`tools/text101.py`). Namnet är oförändrat.
- **Film:** plasket först, parken sedan, ritandet sist (`tools/forhands.py`).
