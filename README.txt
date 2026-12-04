LINKHUB V5
==========

This rebuild uses the uploaded index-v3.html as its content and visual reference.

Files:
- index.html (Home)
- hubs.html
- programme.html
- learning.html
- teachers.html
- impact.html
- support.html
- about.html
- contact.html
- assets/style.css (shared V3 styling + V5 refinements)
- assets/app.js (navigation, hub search, images, map markers, modal, calculator, form prototype)

MAP NOTE
The hubs page uses a dependency-free schematic map with clickable city markers. It does not load a third-party map SDK or map tiles, so it avoids the blocked map/CDN issue. Each city detail includes a link to open that location in Google Maps. This schematic is a location overview, not a street-level navigation map.

PICTURES
Hub photos load from Unsplash. If an image host is unavailable, the card displays a styled fallback tile instead of a broken image.

RUN
Open index.html locally, or upload the whole folder to your web host while preserving the assets folder. Keep all files in the same relative structure.

The contact form remains a front-end demonstration and does not send or store messages. The proposed hubs are not represented as currently operating campuses.
