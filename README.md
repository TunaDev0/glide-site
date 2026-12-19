# glide-site

Public landing page for [Glide](https://github.com/TunaDev0/glide-app), hosted with GitHub Pages.

- Production: https://tunadev0.github.io/glide-site/
- Downloads: https://github.com/TunaDev0/glide-app/releases/latest

## Preview locally

```sh
python3 -m http.server 8080
```

Open http://localhost:8080. The site is static HTML/CSS; there is no build step and no tracking.

Screenshots in `assets/` come from the actual Glide interface. The embedded Figtree font is licensed under the SIL Open Font License; its license is kept in `assets/OFL.txt`.

## Publish

Push to `main`. GitHub Pages serves the repository root with Jekyll disabled by `.nojekyll`.
