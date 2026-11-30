// Ukážkové dáta pre /demo/vanok a /demo/sfera (bez databázy)
const inDays = (d, hour = 15) => {
  const t = new Date();
  t.setDate(t.getDate() + d);
  t.setHours(hour, 0, 0, 0);
  return t.toISOString();
};

const base = {
  id: 'demo',
  is_published: true,
  rsvp_enabled: true,
  rsvp_deadline: null,
  hero_photo_path: null,
  photos: [],
  schedule_items: [
    { time_label: '14:30', title: 'Príchod hostí', description: 'Privítanie a malé občerstvenie.', sort_order: 0 },
    { time_label: '15:00', title: 'Obrad', description: 'Najdôležitejších 20 minút dňa.', sort_order: 1 },
    { time_label: '16:00', title: 'Gratulácie a fotenie', description: '', sort_order: 2 },
    { time_label: '18:00', title: 'Večera', description: '', sort_order: 3 },
    { time_label: '21:00', title: 'Prvý tanec a zábava', description: 'Do posledného hosťa.', sort_order: 4 },
  ],
  sections: [
    {
      title: 'Dress code',
      body: 'Letná elegancia. Dámy, pozor na podpätky – časť programu bude na tráve.',
      is_visible: true,
      sort_order: 0,
    },
    {
      title: 'Dary',
      body: 'Najväčším darom je pre nás vaša prítomnosť. Ak by ste nás chceli potešiť aj inak, prispejte nám na svadobnú cestu.',
      is_visible: true,
      sort_order: 1,
    },
  ],
};

export const demoWeddings = {
  vanok: {
    ...base,
    theme: 'vanok',
    slug: 'demo-vanok',
    partner1_name: 'Jana',
    partner2_name: 'Marek',
    wedding_date: inDays(120, 15),
    ceremony_place: 'Kostolík na kopci',
    ceremony_address: 'Hlavná 1, Malé Mesto',
    reception_place: 'Záhrada pri kaštieli',
    reception_address: 'Parková 12, Malé Mesto',
    story:
      'Spoznali sme sa na jeseň pri káve, ktorú jeden z nás vylial na druhého. Odvtedy pijeme kávu opatrnejšie, ale spolu.\n\nPo šiestich rokoch, dvoch sťahovaniach a jednom psovi sme sa rozhodli, že je čas osláviť to so všetkými, ktorých máme radi.',
  },
  sfera: {
    ...base,
    theme: 'sfera',
    slug: 'demo-sfera',
    partner1_name: 'Lucia',
    partner2_name: 'Tomáš',
    wedding_date: inDays(200, 16),
    ceremony_place: 'Vyhliadka pod hviezdami',
    ceremony_address: 'Lesná 5, Veľké Mesto',
    reception_place: 'Vila v záhrade',
    reception_address: 'Ružová 11, Veľké Mesto',
    story:
      'Naše prvé rande bolo pozorovanie Perzeíd. Hviezdu sme nevideli ani jednu, ale rozprávali sme sa do rána.\n\nTento rok chceme pod hviezdami povedať ÁNO – a byť pri tom s vami.',
  },
};
