BMS Pro — scaffolded personal brand site for Gabriel Owolabi (Beyond Microsoft)

This folder contains a production-ready scaffold with a data-driven structure.

To preview locally:

1. From repository root run a simple static server, for example (Python):

```
cd bms_site_pro
python -m http.server 8080
```

2. Open http://localhost:8080

Notes
- Replace placeholder SVGs in `assets/` with your actual JPG/PNG files.
- Edit `data/content.json` to add services, portfolio projects, certificates, timeline and insights.
- The contact form does not send emails — integrate your backend or use a service like Formspree.
 - Admin editor: open `admin.html` to edit `data/content.json` in-browser and download the updated JSON.
 - PNG fallbacks: run `scripts/convert_svgs_to_png.py` locally (requires `cairosvg`) to generate PNG versions of SVG placeholders.
 - SEO: update `sitemap.xml` and `robots.txt` with your production domain before deployment.
 - Add your images: place your images in `assets/profile/` (e.g., `complimentary-card.png`, `gabriel-profile.png`, `header-image.png`) and update `data/content.json` → `profile` keys (`complimentaryCard`, `profilePhoto`, `headerImage`). Open `admin.html` to edit and download the updated `content.json`.
 - Bundle JSZip locally: to avoid the CDN, run the helper PowerShell script to download a local copy into `scripts/`:

```powershell
cd bms_site_pro\scripts
.\fetch_jszip.ps1
```

This will place `scripts/jszip.min.js` in the repo so `admin.html` uses it by default.
