# Omar Hedfi, portfolio

Personal website of **Omar Hedfi**, cybersecurity engineering student (DevSecOps, SOC and applied AI) based in Tunis.

The site says what I do, what I have built, and that I am open to:

- an end-of-studies internship (PFE), 1 February to 5 June 2027, in SOC or DevSecOps with AI
- freelance missions
- remote jobs, full-time or part-time

## What is inside

| File | Role |
| --- | --- |
| `index.html` | All the content, readable without JavaScript and by search engines |
| `styles.css` | Design: a security console at night, black and vermilion |
| `script.js` | Pipeline-style navigation, live lab feed, AI triage demo, pipeline explainer, interactive terminal, copy email |
| `assets/` | Portrait and favicon |
| `vercel.json` | Security headers (strict CSP, HSTS, no framing, no sniffing) |

No framework, no build step and no dependencies: nothing to patch, nothing to scan, a fast page. The strict Content Security Policy allows only the site's own scripts and Google Fonts.

## Preview locally

```bash
python3 -m http.server 8080
```

Then open http://localhost:8080.

## Deploy on Vercel

1. In Vercel, open the existing project (or **Add New > Project**) and pick this repository.
2. Framework preset: **Other**. Build command: empty. Output directory: `.` (the repository root).
3. Deploy. `vercel.json` adds the security headers automatically.

GitHub Pages and Netlify work too: publish the repository root as is.

## Editing the content

All text lives in `index.html`, section by section (`#open`, `#work`, `#pipeline`, `#experience`, `#skills`, `#contact`). The event feed, the AI triage demo answers, the pipeline stages and the terminal commands are short arrays and objects in `script.js`.

## Copyright

Copyright (c) 2026 Omar HEDFI. All rights reserved. See [LICENSE](LICENSE).
