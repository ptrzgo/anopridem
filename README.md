# Svadobná stránka s administráciou

Verejná stránka pre hostí, administrácia pre pár (úprava všetkého obsahu, prehľad hostí,
zdieľanie odkazu a QR kódu). Čisté HTML, CSS a JavaScript, bez inštalácie a bez buildu.

## Spustenie vo VS Code
1. Otvorte priečinok `svadba-web` (File > Open Folder).
2. Nainštalujte rozšírenie **Live Server**.
3. Pravý klik na `admin.html` > **Open with Live Server**.
4. Prihláste sa heslom `demo`.

## Súbory
| Súbor | Čo robí |
|---|---|
| `index.html` | stránka pre hostí, otvára sa ako `index.html?w=adresa-svadby` |
| `admin.html` | administrácia pre pár |
| `styles.css` | vzhľad stránky pre hostí (animácie, farby, písma) |
| `admin.css` | vzhľad administrácie |
| `config.js` | nastavenia, tu sa zapína Supabase |
| `js/defaults.js` | predvolený obsah novej svadby |
| `js/render.js` | skladá stránku z dát a spúšťa animácie |
| `js/store.js` | ukladanie (prehliadač alebo Supabase) |
| `js/admin.js` | logika administrácie |
| `supabase/schema.sql` | databáza pre ostrý režim |
| `sablony/` | ukážky motívov (Noir, Riviéra, Boho, Smaragd, Art deco, Terakota, Obálka), prehľad v `sablony/index.html` |

## Motívy
Administrácia je zatiaľ napojená na motív **Noir** (čiernobiely). Ostatné motívy v priečinku
`sablony/` sú samostatné ukážky so vzorovým obsahom, zatiaľ bez napojenia na editor.
Pri zapojení do administrácie dostane každý motív vlastný súbor štýlov a vykresľovania
a pár si ho vyberie v Základných údajoch.

## Čo vie administrácia
- **Obsah:** mená, text pozvánky, dátum a čas (odpočet sa nastaví sám), miesto, úvodná fotka,
  čiernobiele alebo farebné fotky, náš príbeh s míľnikmi, potvrdenie účasti (termín, texty,
  max. počet osôb, možnosti menu), harmonogram (zoradí sa podľa času), ľubovoľné sekcie
  s kartami (pridať, zmazať, presunúť, skryť), galéria, kontakt, adresa stránky.
  Vpravo je živý náhľad v telefóne. Na mobile tlačidlo Náhľad.
- **Uložiť** (alebo Ctrl/Cmd + S) uloží stránku a zobrazí odkaz na poslanie.
- **Hostia:** súčty (koľko osôb príde, odpovede áno/nie), menu pre catering, tabuľka všetkých
  odpovedí s vyhľadávaním a filtrom, mazanie, ručné pridanie odpovede, export do Excelu (CSV).
- **Zdieľať:** odkaz, kopírovanie, WhatsApp, e-mail, hotová správa pre hostí, QR kód na stiahnutie.

## Ukážkový režim (predvolený)
Kým je `config.js` prázdny, všetko sa ukladá iba v prehliadači (localStorage).
Stačí na predvedenie klientovi, ale odkaz funguje len na tom istom počítači
a fotky zaberajú obmedzené miesto (asi 5 MB spolu).

## Ostrý režim so Supabase
1. Založte projekt na https://supabase.com.
2. V projekte otvorte **SQL Editor**, vložte celý `supabase/schema.sql` a kliknite **Run**.
3. V **Project Settings > API** skopírujte *Project URL* a *anon public* kľúč do `config.js`.
4. V **Authentication > URL Configuration** pridajte adresu, kde beží `admin.html`
   (napr. `http://127.0.0.1:5500/admin.html` a neskôr adresu na Netlify) do *Redirect URLs*.
5. Pár sa prihlási e-mailom, príde mu odkaz na prihlásenie bez hesla.

Anon kľúč môže byť verejne v kóde, prístup chránia pravidlá v databáze:
stránku vidí každý s odkazom, upravovať ju a čítať odpovede hostí môže iba jej majiteľ.

## Zverejnenie
Priečinok nahrajte na Netlify (app.netlify.com/drop), Vercel alebo bežný webhosting.
Odkaz pre hostí potom bude napr. `https://vasa-domena.sk/index.html?w=jozef-ivana`.
