// Právne stránky: Podmienky používania a Zásady ochrany osobných údajov.
// Údaje o prevádzkovateľovi sa menia len tu; prázdne polia sa na stránke nezobrazia.
export const OPERATOR = {
  name: 'Peter Zigo',
  ico: '', // IČO, ak podnikáte na živnosť
  address: '', // sídlo / miesto podnikania
  email: 'ptrzgo@gmail.com',
  web: 'anopridem.netlify.app',
};
const EFFECTIVE = '18. decembra 2026';

const op = () => [
  `<strong>${OPERATOR.name}</strong>`,
  OPERATOR.address,
  OPERATOR.ico ? `IČO: ${OPERATOR.ico}` : '',
  `e-mail: <a href="mailto:${OPERATOR.email}">${OPERATOR.email}</a>`,
].filter(Boolean).join('<br>');

function shell(app, title, body) {
  document.title = `${title} – ÁNO, prídem`;
  app.innerHTML = `
  <div class="lp ui legal">
    <nav class="lp-nav legal-nav">
      <a href="/" data-link class="lp-logo">ÁNO, <em>prídem</em></a>
      <div class="lp-nav-links"><a href="/" data-link>Späť na úvod</a></div>
    </nav>
    <article class="legal-doc">
      <h1>${title}</h1>
      <p class="legal-date">Platné od ${EFFECTIVE}</p>
      ${body}
    </article>
    ${legalFooter()}
  </div>`;
  scrollTo(0, 0);
}

export function legalFooter() {
  return `<footer class="lp-footer">
      <span>ÁNO, <em>prídem</em></span>
      <span class="lp-footer-links"><a href="/podmienky" data-link>Podmienky používania</a><a href="/ochrana-udajov" data-link>Ochrana osobných údajov</a></span>
      <span>Digitálne svadobné pozvánky · ${OPERATOR.name}</span>
    </footer>`;
}

export function privacyPage(app) {
  shell(app, 'Zásady ochrany osobných údajov', `
<p>Tieto zásady vysvetľujú, aké osobné údaje sa spracúvajú pri používaní služby ÁNO, prídem (${OPERATOR.web}), prečo, ako dlho a aké máte práva. Týkajú sa troch skupín ľudí: párov, ktoré si vytvoria pozvánku, hostí, ktorí na pozvánku odpovedia, a návštevníkov, ktorí nám pošlú dopyt.</p>

<h2>1. Kto údaje spracúva</h2>
<p>${op()}</p>
<p>S akoukoľvek otázkou k osobným údajom nám napíšte na uvedený e-mail.</p>

<h2>2. Páry (zákazníci)</h2>
<ul>
<li><b>Aké údaje:</b> e-mailová adresa na prihlásenie a obsah pozvánky, ktorý do nej sami vložíte (mená, dátum a miesto svadby, príbeh, program, fotografie, kontakty) a súkromné poznámky, ktoré vidíte iba vy.</li>
<li><b>Prečo:</b> aby sme vám mohli vytvoriť a zobraziť pozvánku a umožniť správu odpovedí hostí.</li>
<li><b>Právny základ:</b> plnenie zmluvy (čl. 6 ods. 1 písm. b) GDPR).</li>
<li><b>Ako dlho:</b> najdlhšie 2 mesiace po dátume svadby. Potom pozvánku, fotografie, odpovede hostí aj súkromné poznámky automaticky vymažeme. Ak nemáte inú pozvánku, vymažeme aj váš účet (e-mail na prihlásenie). Skôr môžete všetko vymazať aj sami v administrácii.</li>
</ul>

<h2>3. Hostia, ktorí odpovedajú na pozvánku</h2>
<ul>
<li><b>Aké údaje:</b> meno, či sa zúčastníte, počet osôb, výber menu a voliteľná poznámka.</li>
<li><b>Kto ich vidí:</b> iba pár, ktorý pozvánku vytvoril. Kópiu odpovede dostane pár aj e-mailom ako zálohu. Údaje nikomu nepredávame a nepoužívame ich na reklamu.</li>
<li><b>Prečo:</b> aby pár vedel, kto príde, a mohol pripraviť svadbu. O tom, aké otázky sa vo formulári objavia a čo sa s odpoveďami stane, rozhoduje pár. My údaje uchovávame v jeho mene ako sprostredkovateľ (čl. 28 GDPR).</li>
<li><b>Ako dlho:</b> kým odpoveď nevymaže pár alebo kým nevymaže pozvánku, najneskôr 2 mesiace po dátume svadby.</li>
<li><b>Zmena alebo vymazanie odpovede:</b> obráťte sa na pár, alebo napíšte nám a vybavíme to.</li>
</ul>

<h2>4. Dopyty z kontaktného formulára</h2>
<ul>
<li><b>Aké údaje:</b> meno, e-mail a text správy.</li>
<li><b>Prečo:</b> aby sme vám mohli odpovedať a pripraviť ponuku.</li>
<li><b>Právny základ:</b> opatrenia pred uzavretím zmluvy na vašu žiadosť (čl. 6 ods. 1 písm. b) GDPR).</li>
<li><b>Ako dlho:</b> najviac 2 roky od poslednej komunikácie, ak nevznikne zmluva.</li>
</ul>

<h2>5. Kto nám pomáha s prevádzkou</h2>
<p>Na prevádzku služby využívame overených poskytovateľov, ktorí údaje spracúvajú iba podľa našich pokynov:</p>
<ul>
<li><b>Supabase</b> – databáza, prihlasovanie e-mailom a úložisko fotografií. Údaje sú uložené na serveroch v EÚ (Frankfurt, Nemecko).</li>
<li><b>Netlify</b> a <b>GitHub</b> – hosting webovej stránky. Pri zobrazení stránky spracúvajú technické údaje, napríklad IP adresu.</li>
<li><b>Resend</b> – odosielanie e-mailov s kópiou odpovede hosťa páru.</li>
</ul>
<p>Ak niektorý z poskytovateľov spracúva údaje mimo EÚ, deje sa tak na základe záruk podľa kapitoly V GDPR (napríklad štandardných zmluvných doložiek Európskej komisie).</p>

<h2>6. Cookies</h2>
<p>Nepoužívame analytické, reklamné ani žiadne iné cookies tretích strán. Prehliadač si ukladá iba technický údaj o prihlásení páru do administrácie, bez ktorého by prihlásenie nefungovalo. Na takéto nevyhnutné ukladanie sa podľa § 109 ods. 8 zákona č. 452/2021 Z. z. o elektronických komunikáciách súhlas nevyžaduje, preto web nezobrazuje lištu so súhlasom s cookies. Písma sú uložené priamo na našom webe, takže sa pri ich načítaní neodosielajú údaje tretím stranám.</p>

<h2>7. Vaše práva</h2>
<p>Máte právo požiadať o prístup k svojim údajom, ich opravu, vymazanie, obmedzenie spracúvania a prenos, a namietať proti spracúvaniu. Stačí nám napísať e-mail. Ak si myslíte, že s vašimi údajmi nenarábame správne, môžete podať návrh na Úrad na ochranu osobných údajov Slovenskej republiky, Hraničná 12, 820 07 Bratislava, <a href="https://dataprotection.gov.sk" target="_blank" rel="noopener">dataprotection.gov.sk</a>.</p>

<h2>8. Zabezpečenie</h2>
<p>Prístup k odpovediam hostí má iba prihlásený pár, ktorý pozvánku vytvoril. Spojenie so stránkou je šifrované (HTTPS) a prístup do databázy je obmedzený pravidlami, ktoré oddeľujú údaje jednotlivých párov.</p>
`);
}

export function termsPage(app) {
  shell(app, 'Podmienky používania', `
<p>Tieto podmienky upravujú používanie služby ÁNO, prídem (${OPERATOR.web}), v ktorej si páry vytvárajú digitálne svadobné pozvánky s potvrdzovaním účasti hostí.</p>

<h2>1. Prevádzkovateľ</h2>
<p>${op()}</p>

<h2>2. Služba</h2>
<p>Prevádzkovateľ poskytuje webovú aplikáciu na vytvorenie svadobnej pozvánky na vlastnej adrese, výber vizuálnej témy, zdieľanie odkazu alebo QR kódu a zber odpovedí hostí. Pozvánku si pár upravuje sám v administrácii.</p>

<h2>3. Účet a prihlásenie</h2>
<ul>
<li>Do administrácie sa prihlasujete odkazom zaslaným na váš e-mail. Za bezpečnosť svojej e-mailovej schránky zodpovedáte vy.</li>
<li>Prihlásením a vytvorením pozvánky súhlasíte s týmito podmienkami.</li>
</ul>

<h2>4. Cena a platba</h2>
<p>Cenu a spôsob platby dohodneme individuálne na základe vášho dopytu ešte pred zverejnením pozvánky. Bez dohody o cene nevzniká povinnosť platiť.</p>

<h2>5. Obsah pozvánky</h2>
<ul>
<li>Za obsah pozvánky (texty, fotografie, kontakty, adresy) zodpovedá pár.</li>
<li>Pár potvrdzuje, že má právo použiť vložené fotografie a že osoby, ktorých kontakty alebo fotografie zverejňuje (napríklad svedkovia), s tým súhlasia.</li>
<li>Do pozvánky nie je dovolené vkladať obsah, ktorý porušuje zákon alebo práva iných osôb. Takýto obsah môže prevádzkovateľ odstrániť.</li>
<li>Zverejnená pozvánka je dostupná každému, kto pozná jej odkaz.</li>
</ul>

<h2>6. Údaje hostí</h2>
<p>Pri odpovediach hostí rozhoduje o účele a rozsahu spracúvania pár. Prevádzkovateľ ich spracúva v mene páru ako sprostredkovateľ podľa čl. 28 GDPR a zaväzuje sa, že:</p>
<ul>
<li>údaje použije iba na zobrazenie odpovedí páru, nie na iný účel;</li>
<li>zachová o nich mlčanlivosť a primerane ich zabezpečí;</li>
<li>využíva len poskytovateľov uvedených v <a href="/ochrana-udajov" data-link>zásadách ochrany osobných údajov</a> (Supabase, Netlify, GitHub, Resend) a o zmene páry vopred informuje;</li>
<li>pomôže páru vybaviť žiadosti hostí o prístup, opravu alebo vymazanie údajov;</li>
<li>bez zbytočného odkladu oznámi páru porušenie ochrany údajov, ak by k nemu došlo;</li>
<li>údaje vymaže po vymazaní pozvánky, najneskôr 2 mesiace po dátume svadby.</li>
</ul>

<h2>7. Dostupnosť</h2>
<p>Prevádzkovateľ sa snaží, aby služba fungovala nepretržite, nemôže však zaručiť, že bude vždy bez výpadku. Odporúčame neodkladať odoslanie pozvánok na poslednú chvíľu a priebežne si kontrolovať odpovede hostí.</p>

<h2>8. Zodpovednosť</h2>
<p>Prevádzkovateľ zodpovedá za škodu spôsobenú porušením svojich povinností. Nezodpovedá za obsah, ktorý do pozvánky vloží pár, ani za výpadky spôsobené tretími stranami (napríklad poskytovateľom internetu alebo hostingu).</p>

<h2>9. Uchovávanie a vymazanie údajov</h2>
<ul>
<li><b>2 mesiace po dátume svadby sa všetky údaje automaticky vymažú:</b> pozvánka, jej adresa, nahraté fotografie, odpovede hostí a súkromné poznámky. Po vymazaní pozvánka prestane fungovať a údaje sa nedajú obnoviť.</li>
<li>Ak pár nemá žiadnu ďalšiu pozvánku, vymaže sa zároveň aj jeho účet (e-mail na prihlásenie).</li>
<li>Odpovede hostí si pár môže pred vymazaním kedykoľvek stiahnuť v administrácii (karta Hostia, tlačidlo Stiahnuť do Excelu). Odporúčame tak urobiť hneď po svadbe.</li>
<li>Pozvánku môže pár vymazať aj skôr, kedykoľvek v administrácii.</li>
</ul>

<h2>10. Ukončenie</h2>
<ul>
<li>Pár môže pozvánku kedykoľvek vymazať v administrácii, tým sa vymažú aj odpovede hostí a nahraté fotografie.</li>
<li>Prevádzkovateľ môže pozvánku skryť alebo vymazať, ak jej obsah porušuje tieto podmienky alebo zákon.</li>
</ul>

<h2>11. Spotrebitelia</h2>
<p>Ak ste spotrebiteľ, máte právo odstúpiť od zmluvy uzavretej na diaľku do 14 dní od jej uzavretia. Ak výslovne požiadate o začatie poskytovania služby pred uplynutím tejto lehoty a služba sa úplne poskytne, právo na odstúpenie zaniká. Reklamácie a sťažnosti posielajte na e-mail prevádzkovateľa. Spotrebiteľ sa môže obrátiť aj na Slovenskú obchodnú inšpekciu, ktorá rieši spory alternatívnym spôsobom.</p>

<h2>12. Záverečné ustanovenia</h2>
<ul>
<li>Vzťahy neupravené týmito podmienkami sa riadia právnym poriadkom Slovenskej republiky.</li>
<li>Prevádzkovateľ môže podmienky zmeniť. O podstatnej zmene informuje páry e-mailom aspoň 14 dní vopred.</li>
</ul>
`);
}
