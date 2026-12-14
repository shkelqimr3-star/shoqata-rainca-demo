// Transcribed from user-supplied screenshots of Shoqata Rainca's 2016 and 2024
// financial statements. Original currencies are preserved. No FX conversion.
// Names/initials of private beneficiaries have been removed from public labels.
// 2024 activity narrative differs from the expenses table; the table is the
// source for amounts and original currencies; discrepancies are disclosed.
import { finance2025Source } from "./finance-2025-source";

export const financialSources = [
  {"year":2014,"sourceTitle":"Gjendjet e dokumentuara gjatë 2014","sourceAttribution":"Shoqata-Rainca · postimet 22.06, 04.09, 24.11, 08.12.2014 dhe bilanci 2015 i publikuar 02.02.2016","figuresStatus":"Pasqyrë e pjesshme; nuk disponohet raporti i plotë vjetor.","endingBalanceCHF":12313.84,"endingDate":"31.12.2014","entries":[],"highlights":[{"label":"Gjendja 22.06.2014","amount":11386,"currency":"CHF"},{"label":"Gjendja 31.08.2014","amount":10494.35,"currency":"CHF"},{"label":"Gjendja 22.11.2014","amount":10650.35,"currency":"CHF"},{"label":"Gjendja 07.12.2014","amount":11088,"currency":"CHF"},{"label":"Mjetet e bartura në 2015","amount":12313.84,"currency":"CHF"}],"notes":["Gjendja në fundvit është nxjerrë nga mjetet e bartura të shënuara në bilancin 2015.","Shpenzimet individuale dhe donacionet janë përshkruar në arkivin historik; nuk mblidhen si total vjetor. Donacioni 600 CHF i Cufa Petrol ishte vetëm premtuar më 13.09.2014; 400 EUR nga Velox Industrieservice ishte transferuar sipas postimit."]},
  {"year":2015,"sourceTitle":"Bilanci financiar 2015","sourceAttribution":"Shoqata-Rainca · postimi 02.02.2016","figuresStatus":"Bilanc i publikuar me totalet; nuk ka ndarje të plotë të shpenzimeve.","annualIncomeCHF":17705.91,"membershipIncomeCHF":15805.91,"annualExpensesCHF":22896,"endingBalanceCHF":7123.75,"endingDate":"31.12.2015","entries":[{"id":"historik-2015-dues","year":2015,"entryDate":"2015","title":"Të hyrat nga anëtarësia 2015","category":"Anëtarësia","direction":"IN","amount":15805.91,"currency":"CHF","documentUrl":null},{"id":"historik-2015-advance","year":2015,"entryDate":"2015","title":"Pagesat për 2016 të arkëtuara në 2015","category":"Pagesa paraprake","direction":"IN","amount":1900,"currency":"CHF","documentUrl":null},{"id":"historik-2015-out","year":2015,"entryDate":"2015","title":"Shpenzimet gjithsej sipas bilancit","category":"Pa ndarje të dokumentuar","direction":"OUT","amount":22896,"currency":"CHF","documentUrl":null}],"highlights":[{"label":"Mjetet e bartura nga 2014","amount":12313.84,"currency":"CHF"},{"label":"Të hyrat nga anëtarësia","amount":15805.91,"currency":"CHF"},{"label":"Pagesat për 2016, arkëtuar në 2015","amount":1900,"currency":"CHF"},{"label":"Gjithsej mjete","amount":30019.75,"currency":"CHF"},{"label":"Shpenzimet","amount":22896,"currency":"CHF"},{"label":"Gjendja 31.12.2015","amount":7123.75,"currency":"CHF"}],"notes":["Të hyrat e arkëtuara gjatë 2015 janë 17’705.91 CHF, pa mjetet e bartura. 1’900 CHF i përkasin anëtarësisë 2016.","Bilanci: 12’313.84 + 15’805.91 + 1’900 − 22’896 = 7’123.75 CHF.","Raporti 2016 shënon bartje 5’223.75 CHF, pra 1’900 CHF më pak se bilanci i mbylljes 2015. Diferenca përputhet me parapagimet, por trajtimi kontabël nuk është konfirmuar. Nuk japim total të bashkuar shumëvjeçar.","Kontributi i Shoqatës për kapelën dhe qilimat ishte 10’200 CHF së bashku; nuk shtohet mbi totalin e shpenzimeve."]},
  {"year":2019,"sourceTitle":"Solidaritet për tërmetin në Shqipëri","sourceAttribution":"Rainca Info · 27.11 dhe 16.12.2019","figuresStatus":"Shuma e ndarë dhe e mbledhur; transferimi nuk është konfirmuar. Nuk është raport vjetor.","entries":[],"highlights":[{"label":"Fondi i Shoqatës (ndarë)","amount":2000,"currency":"CHF"},{"label":"Bashkëvendasit (mbledhur)","amount":1300,"currency":"CHF"},{"label":"Gjithsej për Firdeus","amount":3300,"currency":"CHF"}],"notes":["Transferimi ishte planifikuar përmes Shoqatës së Bujanocit. Shuma nuk trajtohet si shpenzim bankar i realizuar."]},
  {
  "year": 2022,
  "sourceTitle": "Transporti i nxënësve – shpenzim i dokumentuar",
  "sourceAttribution": "Shoqata-Rainca, postimi i datës 06.10.2022 dhe fatura e bashkëngjitur",
  "figuresStatus": "Informacion i pjesshëm: dokumentohet vetëm ky shpenzim, jo raporti financiar vjetor.",
  "entries": [
    {
      "id": "historik-2022-transporti-nxenesve",
      "year": 2022,
      "entryDate": "2022",
      "title": "Bileta autobusi për nxënësit e gjimnazit Raincë–Preshevë (Ditori)",
      "category": "Arsim",
      "direction": "OUT",
      "amount": 1800,
      "currency": "EUR",
      "documentUrl": null
    }
  ],
  "highlights": [
    {
      "label": "Shuma origjinale e dokumentuar",
      "amount": 1800,
      "currency": "EUR"
    }
  ],
  "notes": [
    "Postimi i 06.10.2022 dokumenton kontributin prej 1’800 EUR për biletat e autobusit. Data e postimit nuk paraqitet si datë e pagesës.",
    "Nuk kemi pasqyrën e plotë të të hyrave, shpenzimeve apo gjendjes së fondit të vitit 2022. Shuma e konvertuar në CHF është vetëm vlerë krahasuese e këtij zëri.",
    "Fatura përmban të dhëna të nxënësve; nuk publikohet imazhi i faturës."
  ]
},
  {
    year: 2016,
    sourceTitle: "Raporti financiar 2016",
    sourceAttribution: "Raporti Financiar 2016 – Kryesia 2016–2017",
    figuresStatus: "Shifrat e transkriptuara nga raporti i dërguar.",
    annualIncomeCHF: 17308.24,
    annualExpensesCHF: 18273.70,
    endingBalanceCHF: 4258.29,
    endingDate: "01.01.2017",
    entries: [
  {
    "id": "raport-2016-hyrje-anetaresia",
    "year": 2016,
    "entryDate": "2016",
    "title": "Të hyrat nga anëtarësia 2016",
    "category": "Anëtarësia",
    "direction": "IN",
    "amount": 17308.24,
    "currency": "CHF",
    "documentUrl": null
  },
  {
    "id": "raport-2016-01",
    "year": 2016,
    "entryDate": "2016",
    "title": "Rregullimi i rrugës – Udhët e Kryqit",
    "category": "Infrastrukturë",
    "direction": "OUT",
    "amount": 445.7,
    "currency": "CHF",
    "documentUrl": null
  },
  {
    "id": "raport-2016-02",
    "year": 2016,
    "entryDate": "2016",
    "title": "Rrethimi i varrezave te ambulanta",
    "category": "Infrastrukturë",
    "direction": "OUT",
    "amount": 2000,
    "currency": "CHF",
    "documentUrl": null
  },
  {
    "id": "raport-2016-03",
    "year": 2016,
    "entryDate": "2016",
    "title": "Rregullimi i kanalizimit / rrugës në lagje",
    "category": "Infrastrukturë",
    "direction": "OUT",
    "amount": 1500,
    "currency": "CHF",
    "documentUrl": null
  },
  {
    "id": "raport-2016-04",
    "year": 2016,
    "entryDate": "2016",
    "title": "Salla Glarus Bilten – shpenzim i vitit 2015, paguar më 2016",
    "category": "Evente & kulturë",
    "direction": "OUT",
    "amount": 480,
    "currency": "CHF",
    "documentUrl": null
  },
  {
    "id": "raport-2016-05",
    "year": 2016,
    "entryDate": "2016",
    "title": "Takimi familjar i Raincës në Zvicër",
    "category": "Evente & kulturë",
    "direction": "OUT",
    "amount": 3300,
    "currency": "CHF",
    "documentUrl": null
  },
  {
    "id": "raport-2016-06",
    "year": 2016,
    "entryDate": "2016",
    "title": "Mirëmbajtja e fshatit dhe varrezave",
    "category": "Infrastrukturë",
    "direction": "OUT",
    "amount": 2000,
    "currency": "CHF",
    "documentUrl": null
  },
  {
    "id": "raport-2016-07",
    "year": 2016,
    "entryDate": "2016",
    "title": "Ndihmë për rast vdekjeje",
    "category": "Humanitare",
    "direction": "OUT",
    "amount": 300,
    "currency": "CHF",
    "documentUrl": null
  },
  {
    "id": "raport-2016-08",
    "year": 2016,
    "entryDate": "2016",
    "title": "Ndihmë për shërim",
    "category": "Shëndetësi",
    "direction": "OUT",
    "amount": 500,
    "currency": "CHF",
    "documentUrl": null
  },
  {
    "id": "raport-2016-09",
    "year": 2016,
    "entryDate": "2016",
    "title": "Ndihmë për rast vdekjeje",
    "category": "Humanitare",
    "direction": "OUT",
    "amount": 400,
    "currency": "CHF",
    "documentUrl": null
  },
  {
    "id": "raport-2016-10",
    "year": 2016,
    "entryDate": "2016",
    "title": "Ndihmë për ndërtim shtëpie",
    "category": "Humanitare",
    "direction": "OUT",
    "amount": 2000,
    "currency": "CHF",
    "documentUrl": null
  },
  {
    "id": "raport-2016-11",
    "year": 2016,
    "entryDate": "2016",
    "title": "Ndihmë për jetimët gjatë Ramazanit",
    "category": "Humanitare",
    "direction": "OUT",
    "amount": 1400,
    "currency": "CHF",
    "documentUrl": null
  },
  {
    "id": "raport-2016-12",
    "year": 2016,
    "entryDate": "2016",
    "title": "Shporta për Bajram",
    "category": "Humanitare",
    "direction": "OUT",
    "amount": 800,
    "currency": "CHF",
    "documentUrl": null
  },
  {
    "id": "raport-2016-13",
    "year": 2016,
    "entryDate": "2016",
    "title": "Ndihmë për rast vdekjeje",
    "category": "Humanitare",
    "direction": "OUT",
    "amount": 500,
    "currency": "CHF",
    "documentUrl": null
  },
  {
    "id": "raport-2016-14",
    "year": 2016,
    "entryDate": "2016",
    "title": "Ndihmë për rast vdekjeje",
    "category": "Humanitare",
    "direction": "OUT",
    "amount": 300,
    "currency": "CHF",
    "documentUrl": null
  },
  {
    "id": "raport-2016-15",
    "year": 2016,
    "entryDate": "2016",
    "title": "Ndihmë për familje",
    "category": "Humanitare",
    "direction": "OUT",
    "amount": 300,
    "currency": "CHF",
    "documentUrl": null
  },
  {
    "id": "raport-2016-16",
    "year": 2016,
    "entryDate": "2016",
    "title": "Ndihmë për shkollim",
    "category": "Arsim",
    "direction": "OUT",
    "amount": 500,
    "currency": "CHF",
    "documentUrl": null
  },
  {
    "id": "raport-2016-17",
    "year": 2016,
    "entryDate": "2016",
    "title": "Laptop për Shoqatën Rainca",
    "category": "Administrim",
    "direction": "OUT",
    "amount": 349,
    "currency": "CHF",
    "documentUrl": null
  },
  {
    "id": "raport-2016-18",
    "year": 2016,
    "entryDate": "2016",
    "title": "Ndihmë për webfaqen Rainca",
    "category": "Administrim",
    "direction": "OUT",
    "amount": 100,
    "currency": "CHF",
    "documentUrl": null
  },
  {
    "id": "raport-2016-19",
    "year": 2016,
    "entryDate": "2016",
    "title": "Biemer – Shoqata Rainca",
    "category": "Administrim",
    "direction": "OUT",
    "amount": 449,
    "currency": "CHF",
    "documentUrl": null
  },
  {
    "id": "raport-2016-20",
    "year": 2016,
    "entryDate": "2016",
    "title": "Mbështetje e turneut tradicional",
    "category": "Sport & rini",
    "direction": "OUT",
    "amount": 200,
    "currency": "CHF",
    "documentUrl": null
  },
  {
    "id": "raport-2016-21",
    "year": 2016,
    "entryDate": "2016",
    "title": "Mbështetje për dresat e KF Raincës",
    "category": "Sport & rini",
    "direction": "OUT",
    "amount": 200,
    "currency": "CHF",
    "documentUrl": null
  },
  {
    "id": "raport-2016-22",
    "year": 2016,
    "entryDate": "2016",
    "title": "Mbështetje për turneun e KF Raincës në Reçak",
    "category": "Sport & rini",
    "direction": "OUT",
    "amount": 250,
    "currency": "CHF",
    "documentUrl": null
  }
],
    highlights: [
      {label:"Të hyrat nga anëtarësia",amount:17308.24,currency:"CHF"},
      {label:"Shpenzimet e vitit",amount:18273.70,currency:"CHF"},
      {label:"Gjendja më 01.01.2017",amount:4258.29,currency:"CHF"}
    ],
    notes: [
      "Mjetet e bartura nga 2015: 5’223.75 CHF. Së bashku me të hyrat nga anëtarësia 17’308.24 CHF, dokumenti paraqet 22’531.99 CHF si mjete të disponueshme; kjo nuk është vetëm e hyrë e krijuar në vitin 2016.",
      "22’531.99 CHF mjete të disponueshme − 18’273.70 CHF shpenzime = 4’258.29 CHF gjendje më 01.01.2017.",
      "Dokumenti nuk specifikon datën e veçantë të secilit prej 22 shpenzimeve. Emrat e përfituesve privatë nuk paraqiten."
    ]
  },
  {
    year: 2024,
    sourceTitle: "Shpenzimet e Fondit · Janar–Dhjetor 2024",
    sourceAttribution: "Pasqyra e shpenzimeve 2024 dhe përmbledhja e aktiviteteve maj–shtator 2024",
    figuresStatus: "Shumat e tabelës së shpenzimeve ruhen sipas valutës origjinale; totali i shtypur i përzien valutat.",
    entries: [
  {
    "id": "raport-2024-01",
    "year": 2024,
    "entryDate": "2024-04",
    "title": "Pako për Ramazan",
    "category": "Humanitare",
    "direction": "OUT",
    "amount": 1060,
    "currency": "CHF",
    "documentUrl": null
  },
  {
    "id": "raport-2024-02",
    "year": 2024,
    "entryDate": "2024-04",
    "title": "Shpenzime të iftarit të Shoqatës",
    "category": "Evente & kulturë",
    "direction": "OUT",
    "amount": 250,
    "currency": "CHF",
    "documentUrl": null
  },
  {
    "id": "raport-2024-03",
    "year": 2024,
    "entryDate": "2024-04",
    "title": "Dru zjarri për familje",
    "category": "Humanitare",
    "direction": "OUT",
    "amount": 300,
    "currency": "CHF",
    "documentUrl": null
  },
  {
    "id": "raport-2024-04",
    "year": 2024,
    "entryDate": "2024-04",
    "title": "Shpenzime për ndihmë mjekësore jashtë vendit",
    "category": "Shëndetësi",
    "direction": "OUT",
    "amount": 3000,
    "currency": "CHF",
    "documentUrl": null
  },
  {
    "id": "raport-2024-05",
    "year": 2024,
    "entryDate": "2024-05-20",
    "title": "Revista shkollore – ekzemplarë",
    "category": "Arsim",
    "direction": "OUT",
    "amount": 440,
    "currency": "EUR",
    "documentUrl": null
  },
  {
    "id": "raport-2024-06",
    "year": 2024,
    "entryDate": "2024-05-21",
    "title": "Ndihmë për rast vdekjeje",
    "category": "Humanitare",
    "direction": "OUT",
    "amount": 500,
    "currency": "EUR",
    "documentUrl": null
  },
  {
    "id": "raport-2024-07",
    "year": 2024,
    "entryDate": "2024-05-31",
    "title": "Ndihmë për rast vdekjeje",
    "category": "Humanitare",
    "direction": "OUT",
    "amount": 500,
    "currency": "EUR",
    "documentUrl": null
  },
  {
    "id": "raport-2024-08",
    "year": 2024,
    "entryDate": "2024-06-10",
    "title": "Kuponë Kurban Bajrami për 9 familje",
    "category": "Humanitare",
    "direction": "OUT",
    "amount": 900,
    "currency": "EUR",
    "documentUrl": null
  },
  {
    "id": "raport-2024-09",
    "year": 2024,
    "entryDate": "2024-07-05",
    "title": "Ndihmë shëndetësore",
    "category": "Shëndetësi",
    "direction": "OUT",
    "amount": 2000,
    "currency": "CHF",
    "documentUrl": null
  },
  {
    "id": "raport-2024-10",
    "year": 2024,
    "entryDate": "2024-07-24",
    "title": "Mbështetje për librin 'Pishtarët e Raincës'",
    "category": "Arsim",
    "direction": "OUT",
    "amount": 800,
    "currency": "EUR",
    "documentUrl": null
  },
  {
    "id": "raport-2024-11",
    "year": 2024,
    "entryDate": "2024-09-19",
    "title": "Ndihmë për xhaminë e Raincës",
    "category": "Komunitet",
    "direction": "OUT",
    "amount": 3000,
    "currency": "CHF",
    "documentUrl": null
  },
  {
    "id": "raport-2024-12",
    "year": 2024,
    "entryDate": "2024-10-09",
    "title": "Ndihmë shëndetësore",
    "category": "Shëndetësi",
    "direction": "OUT",
    "amount": 500,
    "currency": "CHF",
    "documentUrl": null
  },
  {
    "id": "raport-2024-13",
    "year": 2024,
    "entryDate": "2024-11-21",
    "title": "Dru zjarri për 8 familje",
    "category": "Humanitare",
    "direction": "OUT",
    "amount": 1550,
    "currency": "CHF",
    "documentUrl": null
  },
  {
    "id": "raport-2024-14",
    "year": 2024,
    "entryDate": "2024-12-06",
    "title": "Festa e Shoqatës në Flums – shpenzimi bruto",
    "category": "Evente & kulturë",
    "direction": "OUT",
    "amount": 2961.25,
    "currency": "CHF",
    "documentUrl": null
  },
  {
    "id": "raport-2024-15",
    "year": 2024,
    "entryDate": "2024-12-20",
    "title": "Kuponë për 20 familje për Vitin e Ri",
    "category": "Humanitare",
    "direction": "OUT",
    "amount": 2000,
    "currency": "EUR",
    "documentUrl": null
  },
  {
    "id": "raport-2024-16",
    "year": 2024,
    "entryDate": "2024-12-29",
    "title": "Laptop për nevojat e fshatit",
    "category": "Arsim",
    "direction": "OUT",
    "amount": 340,
    "currency": "CHF",
    "documentUrl": null
  }
],
    highlights: [
      {label:"Shpenzime bruto në CHF",amount:14961.25,currency:"CHF"},
      {label:"Shpenzime në EUR",amount:5140,currency:"EUR"},
      {label:"Sponsorim i zbritur në dokument",amount:1056.40,currency:"CHF"}
    ],
    notes: [
      "Pasqyra shënon 4’610.00 CHF për janar–maj dhe 15’491.25 Fr për maj–dhjetor përpara sponsorizimit. Shuma e dytë është rezultat i mbledhjes së zërave në CHF dhe EUR pa kurs këmbimi të dokumentuar.",
      "Sponsorimi i Hajrush Bajramit prej 1’056.40 CHF është zbritur nga totali i shtypur. Shuma e vitit 2024, 19’044.85 Fr, përzien valutat dhe nuk interpretohet si total i verifikuar në CHF.",
      "Përmbledhja e aktiviteteve të vitit 2024 ndryshon nga tabela: revista shkollore 400 EUR kundrejt 440 EUR; ndihma e Bajramit 1’000 EUR kundrejt 900 EUR; ndihma shëndetësore e korrikut përmendet në EUR, ndërsa tabela e paraqet në CHF. Grafiku ndjek tabelën e shpenzimeve.",
      "Për katër regjistrimet e muajit prill 2024 nuk jepet dita e saktë. Emrat e përfituesve privatë nuk paraqiten."
    ]
  },
  {
    ...finance2025Source,
    highlights: [
      {label:"Shpenzime të listuara në CHF",amount:15577.95,currency:"CHF"},
      {label:"Shpenzime të listuara në EUR",amount:8870,currency:"EUR"},
      {label:"Gjendja e fondit më 03.02.2026",amount:18808.50,currency:"CHF"}
    ],
    notes: [
      "Totali i shtypur prej 24’447.95 Fr mbledh zërat e CHF dhe EUR pa kurs këmbimi. Prandaj nuk paraqitet si total i konvertuar në franga.",
      "100 EUR me inicialet L.L. janë shënuar veçmas te dritat e fshatit; nuk janë shtuar te shpenzimet e fondit pa konfirmuar natyrën e këtij kontributi.",
      "Gjendja e raportuar më 03.02.2026 përbëhet nga 17’808.50 CHF fond dhe 1’000 CHF depozitë në Raincë; nuk është diferenca e të hyrave dhe shpenzimeve të vitit 2025."
    ]
  }
] as const;
