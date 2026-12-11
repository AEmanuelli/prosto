#!/bin/sh
# Assemble contenu.js à partir des sources, dans l'ordre
cd "$(dirname "$0")" && cat src/00-base.js src/05-theoremes.js src/10-generateurs.js src/20-F.js src/30-M.js src/40-K.js src/50-P.js src/70-T.js src/80-problemes.js src/90-test.js > contenu.js && echo "contenu.js: $(wc -c < contenu.js) octets"
