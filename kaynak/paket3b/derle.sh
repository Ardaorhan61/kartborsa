#!/bin/sh
# 3B paket sahnesini derler: kaynak/paket3b/paket3b.js → /kb-paket3b.js (Node gerekir)
cd "$(dirname "$0")" && D=$(mktemp -d) && cp paket3b.js "$D/" && cd "$D" && npm init -y >/dev/null && npm i --silent three@0.188.0 esbuild && \
npx esbuild paket3b.js --bundle --minify --format=esm --target=es2020 --legal-comments=inline --outfile="$OLDPWD/../../kb-paket3b.js"
