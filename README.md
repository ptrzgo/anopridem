# ÁNO, prídem

Digitálne svadobné pozvánky: ponuková stránka, svadobné stránky s témami, editor pre pár a RSVP.

**Stack:** Vite (čistý JavaScript) · Supabase (databáza, prihlásenie, úložisko fotiek) · Netlify (hosting)

## Adresy

| Adresa | Čo zobrazí |
|---|---|
| `/` | ponuková stránka ÁNO, prídem + formulár na dopyt |
| `/demo/vanok`, `/demo/sfera` | ukážky tém (bez databázy) |
| `/prihlasenie` | prihlásenie páru cez e-mailový odkaz (bez hesla) |
| `/admin` | zoznam pozvánok, vytvorenie novej |
| `/admin/:id` | editor: základ, program, sekcie, fotky, hostia (RSVP + CSV), zdieľanie |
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

## Nová téma

1. Pridať kľúč do `THEMES` v `src/pages/wedding.js`.
2. Pridať štýly `.theme-<kluc>` do `src/styles/themes.css`.
3. Pridať hodnotu do check constraintu `weddings.theme` v databáze.
