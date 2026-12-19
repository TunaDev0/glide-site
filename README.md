# Glide landing page

Use Node 22.12+ and npm. Run `npm ci`, then `npm run dev` for development.
Build with `npm run build` and preview with `npm run preview -- --host 127.0.0.1`.
With the preview on port 4173 and Google Chrome installed, run `node check.mjs` for desktop, phone and reduced motion checks.

GitHub Pages serves the root of the `gh-pages` branch. Publish only the contents of `dist/` (including .nojekyll) there. Keep Vite sources on `main`.

The perspective effect in scene.jsx reimplements the [Container Scroll Animation by Manu Arora](https://21st.dev/@manuarora700/components/container-scroll-animation) with GSAP ScrollTrigger.
The interactive previews simulate Glide locally. Embedded Figtree and Bricolage Grotesque use the SIL Open Font License in assets/OFL.txt.
