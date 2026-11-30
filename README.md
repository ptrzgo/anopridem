# ÁNO, prídem

Digitálne svadobné pozvánky: ponuková stránka, svadobné stránky s témami, editor pre pár a RSVP.

**Stack:** Vite (čistý JavaScript) · Supabase (databáza, prihlásenie, úložisko fotiek) · Netlify (hosting)

## Adresy

| Adresa | Čo zobrazí |
|---|---|
| `/` | ponuková stránka ÁNO, prídem + formulár na dopyt |
| `/demo/:motiv` | ukážky motívov so vzorovým obsahom (noir, terakota, riviera, boho, smaragd, artdeco, obalka) |
| `/nahlad` | živý náhľad pre editor (dáta cez postMessage) |
| `/sablony/` | pôvodné statické návrhy motívov (iba na porovnanie) |
| `/prihlasenie` | prihlásenie páru cez e-mailový odkaz (bez hesla) |
| `/admin` | zoznam pozvánok, vytvorenie novej |
| `/admin/:id` | editor so živým náhľadom v mobile: obsah, hostia (súčty, menu, CSV, ručné pridanie), zdieľanie (odkaz, WhatsApp, e-mail, QR kód, zverejnenie) |
| `/:slug` | verejná svadobná stránka, napr. `/jana-a-marek` |

## Lokálny vývoj

```bash
npm install
npm run dev
```

Pripojenie na Supabase je v `src/supabase.js` (dá sa prepísať premennými z `.env.example`).

## Nasadenie

Netlify číta nastavenia z `netlify.toml` (build `npm run build`, publish `dist`, SPA presmerovanie). Každý push do `main` sa nasadí automaticky.

V Supabase → **Authentication → URL Configuration** musí byť:
- **Site URL:** adresa webu na Netlify (neskôr vlastná doména)
- **Redirect URLs:** `https://<vasa-adresa>/admin` (a `http://localhost:5173/admin` pre vývoj)

## Dáta

Obsah jednej svadby je JSON v stĺpci `weddings.data` (formát a vzorový obsah: `src/defaults.js`).
Všetky motívy čítajú rovnaký formát, preto sa motív dá prepnúť bez straty obsahu.

| Tabuľka | Účel |
|---|---|
| `weddings` | slug, motív (noir, terakota, riviera, boho, smaragd, artdeco, obalka), `data` (JSON), `is_published`, `rsvp_deadline` |
| `rsvps` | odpovede hostí: meno, účasť, počet osôb, menu, poznámka |
| `inquiries` | dopyty z ponukovej stránky |

Fotky sa pred nahraním zmenšia v prehliadači a ukladajú sa do bucketu `wedding-photos/{user_id}/`.

## Nový motív

1. Vykresľovač v `src/themes/` (vzor: `riviera.js` + spoločné pomôcky v `common.js`), napojiť v `src/render.js` a pridať do `THEMES`.
2. Štýly do `src/styles/` (scoped pod triedou motívu).
3. Pridať hodnotu do check constraintu `weddings.theme` v databáze.
