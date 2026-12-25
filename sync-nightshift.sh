#!/bin/sh
# Copies a Night Shift build into the live site. Usage: ./sync-nightshift.sh /path/to/nightshift-source
# Copies the level pages plus every art, sound and voice file they use. Then commit and push: Cloudflare Pages deploys main by itself.
set -e
S="$1"; D="$(cd "$(dirname "$0")" && pwd)/public/nightshift"
[ -f "$S/index.html" ] || { echo "No index.html in '$S'"; exit 1; }
cd "$S"; cat index.html level*.html apartment.html apt3d.html tow3d.html clinic3d.html behind3d.html > /tmp/ns_all.html 2>/dev/null || true
cp index.html level*.html "$D"/
for h in apartment.html apt3d.html tow3d.html clinic3d.html behind3d.html; do [ -f "$h" ] && cp "$h" "$D"/; done
[ -d js ] && mkdir -p "$D/js" && cp -r js/. "$D/js"/
[ -d a ] && mkdir -p "$D/a" && cp a/* "$D/a"/
for f in *.mp3 *.jpg *.png *.webp *.glb vo/*.mp3; do
  [ -f "$f" ] || continue
  b=$(basename "$f" .mp3)
  if grep -q -F "$(basename "$f")" /tmp/ns_all.html || grep -q -F "'$b'" /tmp/ns_all.html; then mkdir -p "$D/$(dirname "$f")"; cp "$f" "$D/$f"; fi
done
cd "$D/../.." && ./inject.sh
