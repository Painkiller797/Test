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

## Cijene i zauzetost

- **Cijene:** `rates` u `content.js`. Svako razdoblje ima prvu noć (`from`), dan odlaska (`to`) i cijenu. Noći izvan razdoblja su zatvorene.
- **Najkraći boravak:** `minNights` (7) i `shortNights` (5, na upit).
- **Zauzetost** se svaka 3 sata povlači s Bookinga (`.github/workflows/zauzetost.yml`). Poveznice se nikad ne upisuju u kod jer je repozitorij javan, nego na GitHubu: *Settings → Secrets and variables → Actions → New repository secret*, ime `ICAL_URLS`. Svaka poveznica ide u svoj red. **Potrebne su obje, Booking i Airbnb:** Bookingova ne sadrži Airbnb rezervacije.
- Sprema se samo datum dolaska i odlaska, bez imena gostiju. Ako povlačenje ne uspije, ostaje zadnja poznata zauzetost.
- Termini u `manual` (u `availability.json`) uvijek su zauzeti. Ondje je noć 31. 7. 2027., sama između dvije rezervacije.

## Karta s putovima

Bicikl, auto i pješački put crtaju se u `index.html` (`#route`). Pješački put je prema skici vlasnika, a nazivi i udaljenosti su u `content.js` (`route`, `walk`).

## Google, jezici i privatnost

- `index.html` je izvor i glavna (engleska) stranica; prikazuje se na jeziku posjetitelja. `hr.html`, `de.html` i `it.html` su izvedene, **ne uređujte ih ručno**.
- Nakon promjene `index.html`, `siteUrl` ili `meta.*` tekstova pokrenite `node tools/stranice.mjs`. Kad je `siteUrl` upisan, nastaju i `sitemap.xml` i `robots.txt`.
- `privatnost.html`: ime iznajmljivača upišite u `owner` (`content.js`). Ako dodate statistiku, obrazac koji sam šalje poruke ili novi vanjski servis, dopunite je.
- Fontovi su u `fonts/`, a Google karta učitava se tek na klik, zato ne treba traka za kolačiće.
- `_headers` i `404.html` su za Cloudflare Pages.

## Wi-Fi kartica

`tools/wifi-kartica.html` otvorite u pregledniku na računalu, upišite mrežu i lozinku te ispišite. Podaci ostaju na uređaju. **Ispunjenu karticu ne spremajte u ovaj repozitorij jer je javan.**

## Logo

Fotografija kuće u krugu: `images/logo.webp` (uvodna animacija), `images/logo-mali.webp` (zaglavlje i podnožje), `images/ikona-96.png` i `images/ikona-180.png` (kartica preglednika i mobitel).
