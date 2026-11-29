AADILI SOCIAL STUDIO 🪔
Static website (no build step) + one Netlify Function that calls Google Gemini securely.
Files: index.html, logo.png, netlify.toml, netlify/functions/generate.js

Publish (Netlify)
Upload this folder to a GitHub repo.
Netlify -> Add new site -> Import from Git. Publish directory: . Build command: (empty).
Site settings -> Environment variables -> add GEMINI_API_KEY (free key from https://aistudio.google.com/apikey; do NOT enable billing). Optional: GEMINI_MODEL to override the default model.
Deploy again. Open the site and run one full “Create Content” test.
Note: Netlify drag-and-drop does not deploy functions; use Git or Netlify CLI (netlify deploy --prod).
Local test: npm i -g netlify-cli then GEMINI_API_KEY=... netlify dev.
Notes
Without the key the site shows a setup message; Planner, Saved and checklists still work.
No live trend data: AI gives general guidance and says so. The API key never reaches the browser.
Platform cards use brand-colour strips; add official logo files yourself if you want them.
3D logo uses Three.js from cdnjs and falls back to a plain logo on weak devices.
Default models (free tier, tried in order): gemini-3.5-flash-lite, gemini-3.1-flash-lite. Google changes free-tier models and limits; if you get a model error, set GEMINI_MODEL to a model shown in AI Studio.
Free quota exhausted -> the site shows a clear message and a Retry button.
If Netlify reports a function timeout (default 10 s), raise it in Site configuration -> Functions.
Check deployment: open https://YOUR-SITE/.netlify/functions/generate in a browser. You should see {“status”:“ok”,“provider”:“gemini”,“keyConfigured”:true}. If keyConfigured is false, add GEMINI_API_KEY and redeploy.
