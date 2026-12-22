# Ljud i Build a Water Park: Slide Sim

Effekterna och musiken är gjorda med vår lokala AI på grafikkortet: **Stable Audio Open 1.0** för effekterna och **ACE-Step v1 3.5B** för musiken. Inget är köpt, stock eller från molnet.

Varje effekt genererades i tre varianter och varje låt i två. Den bästa valdes på mått (ingen tystnad, rätt längd, inga klipp, sömmen i slingan). Effekterna är trimmade, jämnade till ungefär samma ljudstyrka och kodade som mono AAC 96 kbit/s; musiken är stereo AAC 128 kbit/s, klippt där ackorden och takten liknar början och korsövertonad, så att den går att loopa. Inga toppar över -1 dBFS.

`manifest.json` listar filerna (relativa sökvägar).

## Musik (music/)

| Fil | Längd | Prompt |
|---|---|---|
| music/park.m4a | 81.9 s (slinga) | instrumental, original melody, no vocals, video game soundtrack for a sunny water park building game, high quality, relaxed tropical island groove, 100 bpm, marimba lead melody, ukulele chords, soft hand percussion, warm round bass, light steel drum answers, sunny, carefree, cozy, seamless loop, C major |
| music/aktur.m4a | 56.5 s (slinga) | instrumental, original melody, no vocals, video game soundtrack for a sunny water park building game, high quality, fast upbeat surf rock and tropical ska, 160 bpm, twangy surf guitar lead melody, driving drums, bouncy bass, brass stabs, playful excitement, speeding down a water slide, seamless loop, A major |

## Effekter (sfx/)

| Fil | Längd | Prompt |
|---|---|---|
| sfx/plask.m4a | 0.68 s | One big splash into a swimming pool, a person landing at the end of a water slide, bright fresh water splash with droplets, close up foley, isolated |
| sfx/plums.m4a | 0.25 s | One small cute water plop, a rubber toy dropping into a pool, short round droplet sound, close up, isolated |
| sfx/fors.m4a | 4.33 s | Steady fast rushing water inside a water slide tube, continuous bright white water stream, constant level, close up foley |
| sfx/anka.m4a | 0.29 s | A yellow rubber duck bath toy squeezed once, one short cute squeak, close up foley, isolated |
| sfx/bygg.m4a | 0.85 s | Setting a big inflatable plastic pool toy down on a wooden deck: a soft rubbery thump followed by a small wooden knock, short, cheerful, close up foley, isolated |
| sfx/rita.m4a | 0.13 s | One tiny soft bubble pop, short round water bubble, clean, close up, isolated |
| sfx/vissla.m4a | 1.20 s | A lifeguard blowing a pea whistle twice quickly, short bright whistle at a swimming pool, close up foley, isolated |
| sfx/mynt.m4a | 0.44 s | Two coins dropping into a ceramic bowl, bright light clink, short, close up foley, isolated |
| sfx/kop.m4a | 1.20 s | Short happy purchase chime, three quick rising marimba notes with a tiny shaker, tropical, cheerful, video game, isolated |
| sfx/gava.m4a | 0.71 s | A treasure chest creaking open followed by a bright magical chime sparkle rising, video game, isolated |
| sfx/klick.m4a | 0.04 s | A single soft short tap on an inflatable rubber button, tiny round pop, crisp, close up, isolated |
| sfx/oj.m4a | 0.25 s | Two short soft descending marimba notes, a gentle try again sound, cute and harmless, video game, isolated |
| sfx/fanfar.m4a | 2.09 s | Short cheerful tropical fanfare jingle, steel drums and marimba playing a quick rising happy melody ending on a bright major chord, level up, video game |
| sfx/jubel.m4a | 2.40 s | A small group of happy children and families cheering woohoo together outdoors, short joyful cheer, no words |

Skripten ligger i `tools/ljud/` (se `tools/ljud/README.md`).
