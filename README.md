# Omega 2.1 Installer

A minimal, dependency-free web installer for Omega 2.1 on NumWorks
calculators. Pure HTML/CSS/JS — just serve this folder statically.

## Usage

Serve this folder with any static file server, e.g.:

```
python3 -m http.server 8080
```

then open http://localhost:8080 in Chrome, Edge or Opera. WebUSB requires
HTTPS (or localhost). Firefox and Safari are not supported.

Plug in the calculator, press **Connect**, then **Install slot A** or
**Install slot B** (on an N0110, Omega is flashed to the chosen slot and the
bootloader is updated; on an N0100 a single **Install Omega 2.1** button is
shown). The installer:

1. connects to the calculator over WebUSB (via
   [upsilon.js](https://github.com/Yaya-Cout/upsilon.js)),
2. backs up the Python scripts stored on the calculator,
3. flashes the Omega 2.1 binaries,
4. restores the scripts,
5. asks you to press the reset button on the back of the calculator.

## Binaries

Drop the Omega 2.1 binaries into the `bins/` folder:

| File                        | Target                                                                         |
| --------------------------- | ------------------------------------------------------------------------------ |
| `bins/n0100.bin`            | N0100: single image, internal flash (0x08000000)                               |
| `bins/n0110-slot.bin`       | N0110: Omega image, external flash, slot A (0x90000000) or slot B (0x90400000) |
| `bins/n0110-bootloader.bin` | N0110: bootloader, internal flash (0x08000000)                                 |
|                             |                                                                                |
|                             |                                                                                |

The file names and addresses are configured at the top of `js/app.js`
(`BINS`).

On an N0110 with a write-protected internal flash (Epsilon 16+), only the
slot image is flashed and the existing bootloader is kept.

## Structure

```
├── index.html          Installer page
├── releases/           Release history (mirrored from getomega.dev/releases)
├── policy/             Legal notice (mirrored from getomega.dev/policy)
├── simulator/          Simulator page (iframes sim/simulator.html)
├── sim/                Self-contained NumWorks simulator (epsilon.js)
├── css/style.css       Styles
├── js/app.js           Installer logic
├── js/cookies.js       Cookie consent popup + Firebase Analytics (GA4)
├── vendor/numworks.js  upsilon.js v1.5.0, bundled for the browser (esbuild)
├── logo.svg            Omega logo (from getomega.dev)
├── favicon.ico         Omega favicon (from getomega.dev)
├── sitemap.xml         Sitemap for getomega.dev
├── robots.txt          Robots rules + sitemap location
└── bins/               Omega 2.1 binaries (to be added)
```

## URLs

Pages live in directories so URLs carry no `.html` extension, matching the
old site (`/releases`, `/policy`, `/simulator`). GitHub Pages 301-redirects
`/releases` to `/releases/`, which preserves SEO. The `.nojekyll` file is
required on GitHub Pages so the `vendor/` folder is deployed.
`/install` is an alias of the root installer page: `install/index.html`
redirects to `/` (meta refresh, since GitHub Pages cannot serve real 301s).

NumWorks is a registered trademark of NumWorks SAS, which is not
associated with this project.
