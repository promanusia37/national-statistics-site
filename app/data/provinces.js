// Population of Indonesia's largest provinces, 2020 Population Census (BPS —
// Statistics Indonesia). Figures are the census counts, rounded to the
// nearest 10,000. The census counted 270.20 million people nationwide;
// the 15 provinces below hold about 83% of them.
// Post-open revision (27 Nov 2026): rewritten in a fresh session that started
// after the competition opened; the figures are unchanged.
export const PROVINCES = [
  { name: "West Java", pop: 48270000 },
  { name: "East Java", pop: 40670000 },
  { name: "Central Java", pop: 36520000 },
  { name: "North Sumatra", pop: 14800000 },
  { name: "Banten", pop: 11900000 },
  { name: "Jakarta", pop: 10560000 },
  { name: "South Sulawesi", pop: 9070000 },
  { name: "Lampung", pop: 9008000 },
  { name: "South Sumatra", pop: 8467000 },
  { name: "Riau", pop: 6394000 },
  { name: "West Sumatra", pop: 5534000 },
  { name: "West Kalimantan", pop: 5414000 },
  { name: "East Nusa Tenggara", pop: 5326000 },
  { name: "Aceh", pop: 5275000 },
  { name: "Bali", pop: 4317000 },
];

export const PROVINCE_SOURCE = {
  title: "Population Census 2020",
  publisher: "BPS — Statistics Indonesia",
  note: "15 largest of 38 provinces. Census total for Indonesia: 270.20 million.",
};
