# Plan – Build a Water Park (2026-12-22)

**Namn i App Store:** Build a Water Park: Slide Sim (29 tecken) · på telefonen: Water Park · bundle `io.eightbitcat.buildawaterpark`
**Stil:** 3D low poly, solig badö, uppblåsbara knappar (egen formgivning, inte pixel)

## Idén
Rita en rutschkana med fingret. Kanan får riktig fart ur höjden, längden och svängarna, gästerna köar till den, och du
kan åka den själv i förstaperson. Runt kanorna bygger du resten av parken: vågbassäng, strömmande å, plaskdamm, glass,
solstolar, badvakter.

**Skillnaden mot andra vattenparksspel:** de säljer färdiga kanor på fasta platser. Här är varje kana spelarens egen.

## Vad spelaren gör
1. Sätter ut ett torn, väljer höjd och drar banan. Längd, toppfart och kittel räknas medan fingret rör sig.
2. Gästerna väljer efter smak: barn vill ha lugnt, familjer lagom, tonåringar vilt. Parken behöver olika kanor.
3. Åker själv: styr i sidled, samlar mynt i kanan, plaskar ner i bassängen.
4. Tjänar mynt på biljetter, åk och kiosker. Uppgraderar, köper mer mark, anställer personal.
5. Klarar tre uppdrag per parknivå. Nya kantyper och bassänger låses upp.

## Tre skäl att komma tillbaka
1. **Dagens kana:** ett nytt byggmål varje dag, samma för alla (t.ex. minst 40 km/h på högst 30 m).
2. **Badankorna:** 24 ankor med egna hattar gömmer sig i parken, några nya per dag. Fullt album ger belöning.
3. **Dagens gåva med förlåtande svit, och mynten som samlats medan man var borta.**

## Vad som kostar pengar (engångsköp och pärlor, allt går att nå utan köp)
| Köp | Pris (USD) | Innehåll |
|---|---|---|
| Handfull pärlor | 0,99 | 60 pärlor |
| Startpaket (72 h, efter första nivån, från pass 3) | 1,99 | 5 000 mynt, 80 pärlor, guldflamingo |
| Hink pärlor | 4,99 | 350 pärlor |
| Solskenspasset (populärast) | 4,99 | dubbla intäkter för alltid, dubbel tid när man är borta |
| Skattkista | 9,99 | 800 pärlor |
| Allt i parken (bäst värde) | 19,99 | Solskenspasset, 1 000 pärlor, guldflamingo, regnbågskanan |

## Ordning
Namn → spelkärna → modeller → gränssnitt och guide → butik, gåva, album, dagens kana → ljud (lokal AI) → 15 språk →
kontroll K1–K27 → bygge hemma → TestFlight → inskick → apprapport.

## Tillägg 22 dec: egna vägar och ytor
Spelaren ritar gångvägar (0 mynt), soldäck, cafégolv och omklädningsrum. Gästerna går och köar bara på det som är ritat. Ingår i 1.0.
