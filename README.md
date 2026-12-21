# Flowstate Studios

Private beta site for Night Shift and On Call, hosted on Cloudflare Pages at playflowstate.com.

- public/ : the site (home page, /nightshift, /oncall, fs.js feedback button)
- functions/ : private-link gate (_middleware.js), feedback API, /inbox
- To update On Call: ./sync-oncall.sh /path/to/oncall-source, then commit and push main. Cloudflare Pages deploys it.
- After re-syncing a game from Claude, run ./inject.sh to re-add the feedback button.
