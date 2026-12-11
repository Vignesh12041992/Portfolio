# Vignesh S · Portfolio

Personal portfolio of Vignesh S, Enterprise AI Platform & Solutions Architect based in Bengaluru, India.

**Live site:** https://portfolio-self-rho-do15ore99t.vercel.app/

## About this project

A single-page, static website that presents my work history, a case study of the ARC feedback loop, recent certifications, projects and a downloadable resume. There is no framework and no build step: plain HTML and CSS, deployed on Vercel.

## Project structure

```
.
├── index.html              # All page content
├── style.css               # All styling (design tokens at the top, in :root)
├── smart-router/           # Live demo page: index.html, app.js, engine.js, demo.css
├── guardrail/              # Live demo page: index.html, app.js, engine.js, demo.css
├── contours.svg            # Topographic lines behind the hero
├── vignesh.jpg             # Profile photo
├── img/                    # Photos for the "Beyond work" section
├── Vignesh_S_Resume.pdf    # File behind the "Download resume" buttons
├── LICENSE
└── .github/CODEOWNERS
```

## Guardrail app demo

`/guardrail/` shows the decision flow of my [Guardrail app](https://github.com/Vignesh12041992/guardrail-app): two scores, block personal data at 0.60 or more, block harmful content at 0.50 or more. The real app scores with the Laya model and answers with Ollama, which cannot run in a browser, so this page scores with simple pattern rules and says so. It generates no AI reply, needs no backend or API key, and nothing leaves the page.

## Smart Router demo

`/smart-router/` runs the routing logic of my [Smart Router](https://github.com/Vignesh12041992/smart-router) project in the browser. `engine.js` is copied from that project (MIT, commit `3ec2f66`) and was checked against the original on 5,000 random prompts. There is no backend, no API key and no data leaves the page.

## Run it locally

No install is needed. Open `index.html` in a browser, or serve the folder:

```bash
npx serve .
```

The demo page uses root-relative paths, so serve the folder rather than opening `smart-router/index.html` directly.

## Updating content

- **Text and sections:** edit `index.html`.
- **Colours and fonts:** change the variables in `:root` at the top of `style.css`.
- **Resume PDF:** replace `Vignesh_S_Resume.pdf` with the new file, keeping the same name.
- **Photos:** add resized images (about 560 px wide) to `img/`. Remove location data (EXIF) before committing.

## Deployment

The repository is connected to Vercel. Every push to `main` deploys automatically, usually within a minute. Other branches get a preview URL.

## Design notes

- Dark pine background with an alpenglow orange accent, set in Manrope and IBM Plex Mono.
- Respects `prefers-reduced-motion`, has visible keyboard focus and works down to phone widths.
- The only motion on load is the request status in the hero.

## Contributions

This is a personal project and I am not accepting contributions, issues or pull requests.

## License

Copyright © 2026 Vignesh S. All rights reserved. See [LICENSE](LICENSE).
