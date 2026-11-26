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

Plug in the calculator, press **Connect**, pick your model (N0110 or
N0115, pre-selected when the calculator is detected), then **Install slot
A** or **Install slot B**: Omega is flashed to the chosen slot and the
bootloader is updated. The installer:

1. connects to the calculator over WebUSB (via
   [upsilon.js](https://github.com/Yaya-Cout/upsilon.js)),
2. backs up the Python scripts stored on the calculator,
3. flashes the Omega 2.1 binaries,
4. restores the scripts,
5. asks you to press the reset button on the back of the calculator.

## Binaries

The `bins/` folder ships the files from the Omega
[O2.1.0-E15 release](https://github.com/Omega-Numworks/Omega/releases/tag/O2.1.0-E15)
as-is (GitHub release assets send no CORS headers, so the installer cannot
fetch them from GitHub directly and the files are served with the site):

| File                       | Target                                                                          |
| -------------------------- | ------------------------------------------------------------------------------- |
| `bins/epsilon.A.n0110.bin` | N0110: Omega image, external flash, slot A (0x90000000)                          |
| `bins/epsilon.B.n0110.bin` | N0110: Omega image, external flash, slot B (0x90400000)                          |
| `bins/bootloader.n0110.bin`| N0110: bootloader, internal flash (0x08000000)                                    |
| `bins/epsilon.A.n0115.bin` | N0115: Omega image, external flash, slot A (0x90000000)                          |
| `bins/epsilon.B.n0115.bin` | N0115: Omega image, external flash, slot B (0x90400000)                          |
| `bins/bootloader.n0115.bin`| N0115: bootloader, internal flash (0x08000000)                                   |

Each slot has its own image (`epsilon.A` / `epsilon.B`); the file names and
addresses are configured at the top of `js/app.js` (`BINS`). The N0120 is
not supported by this release.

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
└── bins/               Omega 2.1 binaries (from the O2.1.0-E15 release)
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
