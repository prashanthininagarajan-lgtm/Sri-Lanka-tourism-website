Serendib - Sri Lanka Tourism Website
=====================================

How to run this website:
1. Extract this ZIP file to a folder on your computer.
2. Open the extracted folder in VS Code.
3. Double-click index.html (or click "Go Live" with the Live Server extension in VS Code).

Note: Bootstrap 5 CSS/JS and Google Fonts load from CDN, so an internet connection is recommended for the best styling.

Files included:
- index.html        (Home page)
- destinations.html (Search & filter all 73 places)
- gallery.html      (Filterable photo & visual gallery)
- contact.html      (Contact page with form validation)
- style.css         (Custom styles & color variables)
- places.js         (All 73 destinations across 9 provinces - edit here to add more!)
- script.js         (Search, filters, modal popup, placeholders & validation)
- images/           (6 included Sri Lanka photos)

How to add a new place:
Open places.js, copy one object inside `const places = [...]`, update the name, description, details, district, province, category, and bestTime, and save. Leave `image: ""` for an automatic illustrated placeholder, or set it to `"images/your-photo.jpg"`.
