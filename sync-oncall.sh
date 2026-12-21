#!/bin/sh
# Copies an On Call build into the live site. Usage: ./sync-oncall.sh /path/to/oncall-source
# Then commit and push: Cloudflare Pages deploys main by itself.
set -e
S="$1"; D="$(dirname "$0")/public/oncall"
[ -f "$S/game.js" ] || { echo "No game.js in '$S'"; exit 1; }
cp "$S"/index.html "$S"/game.js "$S"/work.js "$S"/iso.js "$S"/level.js "$S"/body.js "$S"/gi.json "$S"/man.json "$S"/motion.json "$S"/vo.json "$S"/gi_a.png "$S"/gi_b.png "$S"/*.webp "$S"/*.mp3 "$D"/
# the site serves its own copy of three.js
sed -i 's#https://cdn.jsdelivr.net/npm/three@0.170.0/#/vendor/three/#g' "$D/index.html"
cd "$(dirname "$0")" && ./inject.sh
