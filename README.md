# Villa Maria Nives – web stranica

Statična stranica bez build koraka: otvorite `index.html` ili objavite cijelu mapu (Netlify, GitHub Pages).

| Datoteka | Što je unutra |
|---|---|
| `content.js` | Svi tekstovi (HR/EN/DE/IT), fotografije, udaljenosti, cijene, kontakt |
| `availability.json` | Zauzeti termini: `["dolazak", "odlazak"]` |
| `styles.css`, `script.js` | Izgled i animacije |
| `images/`, `images/thumb/` | Fotografije (WebP, 1600 px) i umanjene verzije istog imena (900 px) |
| `vendor/` | GSAP, ScrollTrigger, Lenis, Lucide (lokalne kopije) |
| `tools/preview.py` | Priprema `index.html` za claude.ai pregled |

- **Nova fotografija:** dodajte obje veličine i redak u `photos` (`cat` određuje filter u galeriji).
- **Video na vrhu:** `heroVideo` (bez zvuka, 10–20 s, do 10 MB) i `heroPoster` (prvi kadar). Bez videa se vrte `heroSlides`.
- **Video za mobitele:** `heroVideoSmall`, lakša kopija videa s vrha.
- **Film:** `film` (`video/film.mp4`) i sličica `images/film-poster.webp`. Učitava se tek na klik.
- **Obilazak kuće:** popis `tour`.
- **Panoramska ruta:** `route` (mjesta i kilometri). Karta je `images/karta-ruta.webp`, izrađena iz podataka OpenStreetMap i Overture Maps; oznaka izvora na karti mora ostati.
- **Dan u vili:** `storyPhotos` i tekstovi `story`.
- **Cijene:** ispunite `rates`; procjena cijene se tada sama uključuje.
