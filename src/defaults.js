// Predvolený obsah novej svadobnej stránky. Pár si ho v administrácii prepíše.
export const defaults = () => ({
  theme: 'noir',
  names: { a: 'Jozef', b: 'Ivana' },
  invite: 'Pozývame ťa\nna našu svadbu',
  date: '2027-09-18',
  time: '14:00',
  placeLabel: 'Bude sa konať',
  place: 'Sundeck / BA',
  heroPhoto: '',
  bw: true,
  story: {
    hidden: false,
    title: 'Náš príbeh',
    text: 'Spoznali sme sa na jednej streche v Bratislave, pri západe slnka a príliš silnej káve. O pár rokov neskôr sa na strechu vraciame, tentoraz s Vami a s prsteňmi.',
    items: [
      { year: '2020', text: 'Prvé stretnutie na strešnej terase, rozhovor do polnoci.' },
      { year: '2022', text: 'Prvý spoločný byt a prvá spoločná cesta do Lisabonu.' },
      { year: '2026', text: 'Jozef požiadal Ivanu o ruku pri západe slnka nad Dunajom.' },
      { year: '2027', text: 'A teraz to chceme osláviť s Vami.' }
    ]
  },
  rsvp: {
    deadline: '2027-05-15',
    question: 'Zúčastníte sa našej svadby?',
    yes: 'S radosťou sa zúčastním',
    no: 'Žiaľ, nebudem sa môcť zúčastniť',
    hideCount: false,
    maxGuests: 4,
    menus: [{ name: 'Klasické menu' }, { name: 'Vegetariánske' }, { name: 'Bezlepkové' }, { name: 'Detské' }]
  },
  schedule: {
    hidden: false,
    title: 'Harmonogram',
    note: 'Po prvom tanci pokračuje zábava s DJ-om do rána, o polnoci krájame tortu.',
    items: [
      { time: '14:00', title: 'Sobáš v kostole Sv. Martina' },
      { time: '15:00', title: 'Odobierka' },
      { time: '15:30', title: 'Slávnostná hostina' },
      { time: '17:00', title: 'Prvý tanec' }
    ]
  },
  sections: [
    {
      title: 'Cesta a ubytovanie', hidden: false,
      text: 'Sobáš a oslava sú v Bratislave, presun z kostola na Sundeck zabezpečíme.',
      cards: [
        { title: 'Sobáš', subtitle: 'Kostol Sv. Martina, Bratislava', text: 'Príďte, prosím, o 13:40, aby sme začali presne.' },
        { title: 'Oslava', subtitle: 'Sundeck, Bratislava', text: 'Po obrade Vás z kostola odvezie pristavený autobus.' },
        { title: 'Autom', subtitle: '', text: 'Parkovanie v okolí kostola je obmedzené. Odporúčame podzemné garáže v centre alebo taxi.' },
        { title: 'Pre hostí zďaleka', subtitle: '', text: 'Hlavná stanica aj letisko sú asi 15 minút taxíkom. V hoteli v centre máme pre Vás blokované izby, pri rezervácii uveďte heslo Jozef a Ivana.' }
      ]
    },
    {
      title: 'Dress code', hidden: false,
      text: 'Čierna a biela. Páni tmavý oblek, dámy šaty v čiernej, sivej alebo béžovej. Prosíme, nie celobielu, tá patrí neveste.',
      cards: [
        { title: 'Počasie', subtitle: '', text: 'V polovici septembra býva cez deň príjemne, večer na streche však fúka. Vezmite si sako alebo šál.' },
        { title: 'Topánky', subtitle: '', text: 'Terasa má drevenú podlahu. Tenké podpätky sa medzi doskami zasekávajú, odporúčame širší podpätok.' },
        { title: 'Tradície', subtitle: '', text: 'O 15:00 je odobierka, pri ktorej sa so ženíchom a nevestou lúčia rodičia. Pri polnočnom čepčení sa môže zapojiť každý, kto chce.' }
      ]
    },
    {
      title: 'Dary', hidden: false,
      text: 'Najväčším darom je pre nás Vaša prítomnosť. Ak nás chcete potešiť, prispejte nám na svadobnú cestu. Obálku môžete vložiť do truhlice pri vstupe.',
      cards: [
        { title: 'Svadobná cesta', subtitle: '', text: 'Japonsko, jar 2028. Každý príspevok premeníme na spoločný zážitok a pošleme Vám z neho pohľadnicu.' },
        { title: 'Zoznam darov', subtitle: '', text: 'Ak dávate prednosť vecnému daru, zoznam vecí do domácnosti Vám pošleme na požiadanie.' }
      ]
    }
  ],
  gallery: {
    hidden: false,
    title: 'Fotky',
    text: 'Zo zásnubného fotenia. Po svadbe tu nájdete odkaz na súkromnú galériu so všetkými fotografiami z celého dňa.',
    photos: [
      { src: '', caption: 'Strecha' }, { src: '', caption: 'Pri Dunaji' }, { src: '', caption: 'Staré mesto' },
      { src: '', caption: 'Prsteň' }, { src: '', caption: 'Západ slnka' }, { src: '', caption: 'Spolu' }
    ]
  },
  contact: {
    title: 'Tešíme sa na Vás',
    text: 'Otázky? Napíšte nám na jozef.ivana@example.sk alebo volajte 0900 555 123.\nSvedkovia: Peter 0900 555 456, Zuzana 0900 555 789.',
    footnote: ''
  }
});

// Doplní chýbajúce kľúče z predvolených hodnôt (pri starších uložených dátach).
export function fill(t, s) {
  for (const k in s) {
    if (t[k] === undefined) t[k] = structuredClone(s[k]);
    else if (s[k] && typeof s[k] === 'object' && !Array.isArray(s[k]) && t[k] && typeof t[k] === 'object') fill(t[k], s[k]);
  }
  return t;
}
