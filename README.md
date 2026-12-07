# The Quantum Quintet

Our research group at Shanghai Jiao Tong University. This repository contains our website: research, people and publications.

## Edit and preview

Update people and papers in `docs/content.cjs`, page text in `scripts/build-group.cjs`, and styles in `docs/group.css`. Portraits live in `docs/photos/`; their framing is configured in the people catalog.

Run `npm run build` after editing the catalog or page text, then `npm run check`. Run `npm run dev` to preview at http://127.0.0.1:4173. Only Node.js is needed; there are no package dependencies.

## GitHub Pages

The site is published from the `main` branch’s `/docs` folder. After editing, run the build and checks, then commit and push both the source and generated HTML.

Website: **https://quantumquintet.github.io/**.
