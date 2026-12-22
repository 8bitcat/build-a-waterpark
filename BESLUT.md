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
