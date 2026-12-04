---
name: arabic-rtl-pdf
description: Use when generating contract PDFs in Arabic (RTL) or mixed Arabic/English, in colour or black and white, from the Aqdi web app.
---

# Arabic RTL contract PDFs

- Render from HTML/CSS (`dir="rtl"`, `lang="ar"`) with a real Arabic font embedded: IBM Plex Sans Arabic or Noto Naskh Arabic. Never rely on system fonts. Latin text and numbers use `dir="ltr"` spans.
- Prefer a PDF engine that shapes Arabic correctly (browser print/Chromium, or pdf-lib/pdfmake with a shaper). Test joined letters and diacritics by viewing the output image, not by reading the code.
- Two modes from one template: colour (brand accent on headings and rules) and B/W (pure black on white, no fills, thin rules). Switch with a CSS class, not two templates.
- Layout: A4, 20mm margins, numbered clauses, party block at top, signature block at the end with name, drawn signature image, date. Footer on every page: contract code, page x of y, verification code and URL.
- Signed PDF is immutable: store its SHA-256 hash in the database at signing time and print a short verification code derived from it.
- Check list before done: Arabic joins right, numbers not reversed, page breaks do not split a clause title from its body, file under 1 MB, opens on a phone.
