# Team Insights Board (v2)

Static app, no build step. Run locally: `python -m http.server 8000`, open http://localhost:8000

```
index.html          page shell
css/styles.css      base styles and all themes
css/redesign.css    v2 layout layer (loaded last)
js/NN-*.js          app code in load order (plain scripts, shared scope)
.github/workflows   deploys main at / and this branch at /redesign
```

## Put it on a new branch (main stays as it is)
`./publish-redesign.sh https://github.com/<you>/<repo>.git`

## Open both versions
- **Netlify:** Site settings > Build & deploy > Branches > enable branch deploys. Branch `redesign` gets its own URL (`redesign--<site>.netlify.app`).
- **GitHub Pages:** Settings > Pages > Source: GitHub Actions. The workflow serves main at `/` and redesign at `/redesign/`.
