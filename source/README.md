# Source of the two Project 7 pages (2026-12-23)
- Build both: open `v4/`, run `python -X utf8 build4.py p`. It writes `road.html` and `product.html` there. Then `node --check chk-road.js` and `node --check chk-product.js`.
- `new.html` holds the roadmap's text and tools; `prod/body.html`, `lab.js` and `ui.js` hold the product page's.
- `v4/shaders.js`, `eng.js`, `stage.js` draw the moving background for both pages. `road-scenes.js` and `prod-scenes.js` choose the shapes.
- Checks: `drive.mjs` (screenshots and button tests), `scan.mjs` then `scan.py` (text contrast measured from pixels), `ride.mjs` (frame times during a full scroll). The address of the product page is in `v4/product.url`.
