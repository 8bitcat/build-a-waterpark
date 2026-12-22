# Varianten för bygget i WSL (kopierat från heroes-tycoon/ios-linux 2026-12-20, som kom från mobilfabriken).
# Build a Water Park: Slide Sim har bara en variant.
#   . ios-linux/variant.sh [park]     sätter VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
# APPNAMN = SwiftPM-produkten (körbara filen, modulen, ~/xt/<APPNAMN>, ~/xt/ut-<APPNAMN>/<APPNAMN>.ipa).
# APPID = appens Apple ID i App Store Connect.
VARIANT=${1:-park}
case "$VARIANT" in
  park) APPNAMN=WaterPark; BUNDLE=io.eightbitcat.buildawaterpark; APPID=6850816303; NAMN="Build a Water Park: Slide Sim"; SCHEMA=waterpark ;;
  *) echo "okänd variant «$VARIANT» (park)" >&2; return 1 2>/dev/null || exit 1 ;;
esac
export VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
