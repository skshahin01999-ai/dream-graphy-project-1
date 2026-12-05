# DreamGraphy ID Card Studio

A CR80-standard (`2.125" × 3.375"` / `54mm × 85.6mm`) employee ID card designer, live QR generator, team roster manager, and print-ready PDF/PNG exporter built for **DreamGraphy**.

## Features

- **Exact Luxury Gold & Obsidian Card Design**: Front and Back CR80 vertical ID cards with aperture viewfinder emblem, metallic gold foil waves, photorealistic DSLR camera backdrop, chevron role ribbon, and Bengali/English service details.
- **Direct & Inspector Editing**: Edit employee name, role/designation (with quick presets), ID number, contact, blood group, location, signature, and back message.
- **Photo Frame Zoom & Pan**: Upload an employee portrait and adjust zoom and X/Y alignment inside the frame with pixel-identical PDF/PNG output.
- **Auto QR Code Generator & Custom Upload**: Generate high-contrast scannable QR codes from any WhatsApp link, URL, or staff verification text, or upload an existing QR image.
- **Print-Ready Exports**:
  - Single Front or Back CR80 PDF (`2.125" × 3.375"`)
  - Combined 2-Page CR80 PDF (Front + Back)
  - A4 Print Shop Sheet PDF with precision crop marks
  - 4× High-Resolution PNG exports (`1280 × 2032 px`)
- **Team Roster**: Save, duplicate, and manage multiple DreamGraphy staff ID card profiles locally in the browser.

## Getting Started

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

## Production Build

```bash
npm run build
npm run preview
```

## Deploy to Netlify

This project includes `netlify.toml` and `public/_redirects` pre-configured for Netlify:

- **Build command**: `npm run build`
- **Publish directory**: `dist`
- **Node version**: `22` (configured automatically via `netlify.toml`)

