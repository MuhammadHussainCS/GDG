// Verified Neighborhood Pharmacy Network & Live Inventory Dataset
const PHARMACIES = [
  {
    id: "ph-alshifa",
    name: "Al-Shifa Community Pharmacy",
    area: "Gulshan-e-Iqbal",
    address: "Block 13-D, Main University Road",
    distanceKm: 1.2,
    rating: 4.9,
    open247: true,
    coldChain: true
  },
  {
    id: "ph-medplus",
    name: "MedPlus Care & Diagnostics",
    area: "Bahadurabad",
    address: "Char Minar Chowrangi, Lane 4",
    distanceKm: 2.6,
    rating: 4.8,
    open247: true,
    coldChain: true
  },
  {
    id: "ph-sehat",
    name: "Sehat First Apothecary",
    area: "Clifton & DHA",
    address: "26th Street, Phase 5",
    distanceKm: 4.8,
    rating: 4.7,
    open247: false,
    coldChain: true
  },
  {
    id: "ph-beacon",
    name: "Beacon Health Chemist",
    area: "North Nazimabad",
    address: "Block H, Near Hydri Market",
    distanceKm: 3.4,
    rating: 4.6,
    open247: true,
    coldChain: false
  }
];

const MEDICINES = [
  {
    id: "med-augmentin",
    name: "Augmentin 625mg Tablets",
    generic: "Amoxicillin + Clavulanic Acid (10s)",
    category: "Antibiotic",
    coldChain: false,
    alternative: "Amoxil-Clav 625mg (Bio-equivalent DRAP Approved)",
    inventory: [
      { pharmacyId: "ph-alshifa", price: 465, stock: 14 },
      { pharmacyId: "ph-medplus", price: 470, stock: 0 },
      { pharmacyId: "ph-sehat", price: 460, stock: 22 },
      { pharmacyId: "ph-beacon", price: 468, stock: 3 }
    ]
  },
  {
    id: "med-lantus",
    name: "Lantus SoloStar Insulin Pen",
    generic: "Insulin Glargine 100 IU/mL (3mL Pen)",
    category: "Diabetes • Cold Chain",
    coldChain: true,
    alternative: "Basaglar KwikPen 100 IU/mL",
    inventory: [
      { pharmacyId: "ph-alshifa", price: 2450, stock: 0 },
      { pharmacyId: "ph-medplus", price: 2420, stock: 5 },
      { pharmacyId: "ph-sehat", price: 2480, stock: 9 },
      { pharmacyId: "ph-beacon", price: 2450, stock: 0 }
    ]
  },
  {
    id: "med-ventolin",
    name: "Ventolin Evohaler 100mcg",
    generic: "Salbutamol Sulfate Inhaler (200 Doses)",
    category: "Respiratory",
    coldChain: false,
    alternative: "Salbo Inhaler 100mcg",
    inventory: [
      { pharmacyId: "ph-alshifa", price: 540, stock: 8 },
      { pharmacyId: "ph-medplus", price: 535, stock: 11 },
      { pharmacyId: "ph-sehat", price: 550, stock: 0 },
      { pharmacyId: "ph-beacon", price: 530, stock: 4 }
    ]
  },
  {
    id: "med-panadol",
    name: "Panadol Extra Tablets (Strip)",
    generic: "Paracetamol 500mg + Caffeine 65mg",
    category: "Pain & Fever",
    coldChain: false,
    alternative: "Calpol Plus / Febrol Extra",
    inventory: [
      { pharmacyId: "ph-alshifa", price: 65, stock: 45 },
      { pharmacyId: "ph-medplus", price: 65, stock: 30 },
      { pharmacyId: "ph-sehat", price: 68, stock: 50 },
      { pharmacyId: "ph-beacon", price: 65, stock: 18 }
    ]
  },
  {
    id: "med-rivotril",
    name: "Rivotril 0.5mg Tablets",
    generic: "Clonazepam 0.5mg (Rx Required)",
    category: "Neurology • Controlled",
    coldChain: false,
    alternative: "Clonaz 0.5mg (Requires Valid Prescription)",
    inventory: [
      { pharmacyId: "ph-alshifa", price: 310, stock: 0 },
      { pharmacyId: "ph-medplus", price: 310, stock: 0 },
      { pharmacyId: "ph-sehat", price: 315, stock: 2 },
      { pharmacyId: "ph-beacon", price: 310, stock: 0 }
    ]
  },
  {
    id: "med-entamizole",
    name: "Entamizole DS Tablets",
    generic: "Diloxanide Furoate + Metronidazole",
    category: "Gastroenterology",
    coldChain: false,
    alternative: "Flagyl + Furamide Combination",
    inventory: [
      { pharmacyId: "ph-alshifa", price: 210, stock: 19 },
      { pharmacyId: "ph-medplus", price: 205, stock: 12 },
      { pharmacyId: "ph-sehat", price: 215, stock: 0 },
      { pharmacyId: "ph-beacon", price: 208, stock: 7 }
    ]
  },
  {
    id: "med-concor",
    name: "Concor 5mg Tablets",
    generic: "Bisoprolol Fumarate 5mg (Cardiac)",
    category: "Cardiology",
    coldChain: false,
    alternative: "Biso-5 / Cardicor 5mg",
    inventory: [
      { pharmacyId: "ph-alshifa", price: 390, stock: 0 },
      { pharmacyId: "ph-medplus", price: 385, stock: 16 },
      { pharmacyId: "ph-sehat", price: 395, stock: 14 },
      { pharmacyId: "ph-beacon", price: 388, stock: 0 }
    ]
  },
  {
    id: "med-eliq",
    name: "Eliquis 5mg Tablets",
    generic: "Apixaban 5mg Anticoagulant",
    category: "Cardiology • Specialty",
    coldChain: false,
    alternative: "Apixabid 5mg",
    inventory: [
      { pharmacyId: "ph-alshifa", price: 1890, stock: 0 },
      { pharmacyId: "ph-medplus", price: 1890, stock: 0 },
      { pharmacyId: "ph-sehat", price: 1875, stock: 6 },
      { pharmacyId: "ph-beacon", price: 1900, stock: 1 }
    ]
  }
];

const RX_PRESETS = {
  diabetic: [
    "Augmentin 625mg",
    "Lantus SoloStar",
    "Panadol Extra"
  ],
  respiratory: [
    "Augmentin 625mg",
    "Ventolin Evohaler",
    "Panadol Extra"
  ],
  cardiac: [
    "Concor 5mg",
    "Eliquis 5mg",
    "Panadol Extra",
    "Rivotril 0.5mg"
  ]
};
