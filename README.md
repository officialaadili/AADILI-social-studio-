# AADILI SOCIAL STUDIO 🪔
Static website (no build step) + one Netlify Function that calls the AI securely.
Files: index.html, logo.png, netlify.toml, netlify/functions/generate.js
## Publish (Netlify)
1. Upload this folder to a GitHub repo.
2. Netlify -> Add new site -> Import from Git. Publish directory: `.`  Build command: (empty).
3. Site settings -> Environment variables -> add `ANTHROPIC_API_KEY` (from console.anthropic.com). Optional: `AI_MODEL`.
4. Deploy again. Open the site and run one full "Create Content" test.
Note: Netlify drag-and-drop does not deploy functions; use Git or Netlify CLI (`netlify deploy --prod`).
Local test: `npm i -g netlify-cli` then `ANTHROPIC_API_KEY=... netlify dev`.
## Notes
- Without the key the site shows a setup message; Planner, Saved and checklists still work.
- No live trend data: AI gives general guidance and says so. The API key never reaches the browser.
- Platform cards use brand-colour strips; add official logo files yourself if you want them.
- 3D logo uses Three.js from cdnjs and falls back to a plain logo on weak devices.
