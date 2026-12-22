"""Build a Water Park: Slide Sim: promptarna till effekterna (Stable Audio Open). Används av gen_wp_sfx.py och wp_valj.py."""
NEG_SFX = "low quality, music, melody, speech, voice, talking, singing, distorted, muffled, noise hiss, reverb tail"
NEG_MUS = "low quality, speech, voice, talking, singing, vocals, choir, distorted, muffled, out of tune"
NEG_FOLEY = "low quality, music, melody, speech, voice, talking, singing, distorted, muffled"
# vrålet och «ooh» ÄR röster: inget speech/voice i negativlistan
NEG_DJUR = "low quality, music, melody, singing, words, distorted, muffled, noise hiss, scary, horror"
NEG_ROST = "low quality, music, melody, singing, distorted, muffled, noise hiss, scream, crying, crowd"
NEG_MAGI = "low quality, speech, voice, talking, singing, vocals, distorted, muffled, scary, horror, dark"

# namn: (prompt, sekunder att generera, negativ)
LJUD = {
    # ---- vatten ----
    "plask": ("One big splash into a swimming pool, a person landing at the end of a water slide, bright fresh water "
              "splash with droplets, close up foley, isolated", 2, NEG_FOLEY),
    "plums": ("One small cute water plop, a rubber toy dropping into a pool, short round droplet sound, close up, "
              "isolated", 1, NEG_FOLEY),
    "fors": ("Steady fast rushing water inside a water slide tube, continuous bright white water stream, constant "
             "level, close up foley", 5, NEG_FOLEY),
    "anka": ("A yellow rubber duck bath toy squeezed once, one short cute squeak, close up foley, isolated", 1,
             NEG_FOLEY),
    # ---- bygge ----
    "bygg": ("Setting a big inflatable plastic pool toy down on a wooden deck: a soft rubbery thump followed by a "
             "small wooden knock, short, cheerful, close up foley, isolated", 2, NEG_FOLEY),
    "rita": ("One tiny soft bubble pop, short round water bubble, clean, close up, isolated", 1, NEG_SFX),
    "vissla": ("A lifeguard blowing a pea whistle twice quickly, short bright whistle at a swimming pool, close up "
               "foley, isolated", 2, NEG_FOLEY),
    # ---- pengar och belöning ----
    "mynt": ("Two coins dropping into a ceramic bowl, bright light clink, short, close up foley, isolated", 1,
             NEG_FOLEY),
    "kop": ("Short happy purchase chime, three quick rising marimba notes with a tiny shaker, tropical, cheerful, "
            "video game, isolated", 2, NEG_MUS),
    "gava": ("A treasure chest creaking open followed by a bright magical chime sparkle rising, video game, isolated",
             2, NEG_MAGI),
    "klick": ("A single soft short tap on an inflatable rubber button, tiny round pop, crisp, close up, isolated", 1,
              NEG_SFX),
    "oj": ("Two short soft descending marimba notes, a gentle try again sound, cute and harmless, video game, "
           "isolated", 1, NEG_MUS),
    "fanfar": ("Short cheerful tropical fanfare jingle, steel drums and marimba playing a quick rising happy melody "
               "ending on a bright major chord, level up, video game", 3, NEG_MUS),
    "jubel": ("A small group of happy children and families cheering woohoo together outdoors, short joyful cheer, "
              "no words", 3, NEG_ROST.replace(", crowd", "")),
}
