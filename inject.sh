#!/bin/sh
# Adds the feedback button to each game page (safe to run again after re-syncing a game).
for f in public/oncall/index.html public/nightshift/index.html public/nightshift/level2.html public/nightshift/level3.html; do
  grep -q '/fs.js' "$f" || sed -i 's#</head>#<script src="/fs.js" defer></script></head>#' "$f"
  grep -q '/fs.js' "$f" || echo "NO HEAD TAG in $f"
done
