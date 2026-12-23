#!/bin/sh
# Copies an On Call build into the live site. Usage: ./sync-oncall.sh /path/to/oncall-source
# Then commit and push: Cloudflare Pages deploys main by itself.
set -e
S="$1"; D="$(dirname "$0")/public/oncall"
[ -f "$S/game.js" ] || { echo "No game.js in '$S'"; exit 1; }
cp "$S"/index.html "$S"/game.js "$S"/work.js "$S"/iso.js "$S"/held.js "$S"/level.js "$S"/body.js "$S"/gi.json "$S"/man.json "$S"/motion.json "$S"/vo.json "$S"/talks.json "$S"/gi_a.png "$S"/gi_b.png "$S"/*.webp "$S"/*.mp3 "$D"/; cp "$S"/*.mp4 "$D"/ 2>/dev/null || true
# the site serves its own copy of three.js
sed -i 's#https://cdn.jsdelivr.net/npm/three@0.170.0/#/vendor/three/#g' "$D/index.html"
# Browsers keep files for 4 hours. Stamp every code file with this build's id so players never get a mix of old and new.
python3 - "$D" <<'PY'
import sys,re,json,hashlib,glob,os
d=sys.argv[1];h=hashlib.sha256()
for f in sorted(glob.glob(d+'/*')):
    if not f.endswith('index.html'): h.update(os.path.basename(f).encode()+open(f,'rb').read())
v=h.hexdigest()[:10];p=d+'/index.html';s=open(p).read()
g=d+'/game.js';t=open(g).read();t=t.replace('${i+1}.webp"></div>','${i+1}.webp?v='+v+'"></div>');open(g,'w').write(t)
m=re.search(r'<script type="importmap">(.*?)</script>',s);j=json.loads(m[1])
for f in sorted(glob.glob(d+'/*.js')):
    n=os.path.basename(f)
    if n!='game.js': j['imports']['/oncall/'+n]=f'/oncall/{n}?v={v}'
s=s.replace(m[0],'<script type="importmap">'+json.dumps(j)+'</script>')
s=re.sub(r'src="game\.js[^"]*"',f'src="game.js?v={v}"',s)
# pictures and sound: every plain request the game makes gets the same id
shim='<script id="ver">(()=>{const v="?v=%s",r=/^[\\w-]+\\.(webp|png|mp3|json)$/,f=window.fetch;window.fetch=(u,o)=>f(typeof u==="string"&&r.test(u)?u+v:u,o);const d=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,"src");Object.defineProperty(HTMLImageElement.prototype,"src",{...d,set(u){d.set.call(this,typeof u==="string"&&r.test(u)?u+v:u)}})})()</script>'%v
s=re.sub(r'<script id="ver">.*?</script>','',s).replace('<script type="importmap">',shim+'<script type="importmap">',1)
open(p,'w').write(s);print('build',v)
PY
cd "$(dirname "$0")" && ./inject.sh
