// Indicator dictionary: every series in data/stats.js, with its World Bank
// indicator code, unit and plain-English description. Sources: World Bank
// World Development Indicators (WDI), accessed 26 Nov 2026.
// Post-open revision (27 Nov 2026): rewritten in a fresh session that started
// after the competition opened; the dictionary is unchanged.
export const COUNTRIES = {
  IDN: { name: "Indonesia", region: "South-East Asia", flag: "ID" },
  VNM: { name: "Viet Nam", region: "South-East Asia", flag: "VN" },
  THA: { name: "Thailand", region: "South-East Asia", flag: "TH" },
  MYS: { name: "Malaysia", region: "South-East Asia", flag: "MY" },
  PHL: { name: "Philippines", region: "South-East Asia", flag: "PH" },
  IND: { name: "India", region: "South Asia", flag: "IN" },
  CHN: { name: "China", region: "East Asia", flag: "CN" },
  JPN: { name: "Japan", region: "East Asia", flag: "JP" },
  SGP: { name: "Singapore", region: "South-East Asia", flag: "SG" },
  USA: { name: "United States", region: "North America", flag: "US" },
};

export const FEATURED = "IDN";

// kind: "big" = large absolute number (population, GDP), "pct" = percent,
// "rate" = small number with 1-2 decimals, "usd" = dollars per person.
export const INDICATORS = {
  pop:       { name: "Population", short: "Population", unit: "people", kind: "big", code: "SP.POP.TOTL", about: "Total population, mid-year estimate." },
  gdp:       { name: "GDP", short: "GDP", unit: "current US$", kind: "big", code: "NY.GDP.MKTP.CD", about: "Gross domestic product at market prices, current US dollars." },
  gdppc:     { name: "GDP per capita", short: "GDP per capita", unit: "current US$", kind: "usd", code: "NY.GDP.PCAP.CD", about: "GDP divided by mid-year population, current US dollars." },
  growth:    { name: "GDP growth", short: "GDP growth", unit: "% per year", kind: "pct", code: "NY.GDP.MKTP.KD.ZG", about: "Annual percentage growth of GDP at constant 2015 prices." },
  infl:      { name: "Inflation (CPI)", short: "Inflation", unit: "% per year", kind: "pct", code: "FP.CPI.TOTL.ZG", about: "Consumer prices, annual percentage change." },
  unemp:     { name: "Unemployment", short: "Unemployment", unit: "% of labour force", kind: "pct", code: "SL.UEM.TOTL.ZS", about: "Modelled ILO estimate, share of the labour force without work but available for and seeking employment." },
  life:      { name: "Life expectancy at birth", short: "Life expectancy", unit: "years", kind: "rate", code: "SP.DYN.LE00.IN", about: "Years a newborn would live if current mortality patterns stayed the same." },
  infmort:   { name: "Infant mortality rate", short: "Infant mortality", unit: "per 1,000 live births", kind: "rate", code: "SP.DYN.IMRT.IN", about: "Infants dying before age one per 1,000 live births." },
  fert:      { name: "Fertility rate", short: "Fertility", unit: "births per woman", kind: "rate", code: "SP.DYN.TFRT.IN", about: "Births per woman if she lived through her childbearing years at current age-specific rates." },
  urban:     { name: "Urban population", short: "Urban share", unit: "% of population", kind: "pct", code: "SP.URB.TOTL.IN.ZS", about: "Share of the population living in urban areas." },
  internet:  { name: "Internet users", short: "Internet users", unit: "% of population", kind: "pct", code: "IT.NET.USER.ZS", about: "People who used the internet in the last three months." },
  poverty:   { name: "Poverty headcount ($2.15/day)", short: "Extreme poverty", unit: "% of population", kind: "pct", code: "SI.POV.DDAY", about: "Share of the population living on less than $2.15 a day (2017 PPP)." },
  exports:   { name: "Exports of goods and services", short: "Exports", unit: "% of GDP", kind: "pct", code: "NE.EXP.GNFS.ZS", about: "Value of all goods and services provided to the rest of the world, as a share of GDP." },
  debt:      { name: "Central government debt", short: "Government debt", unit: "% of GDP", kind: "pct", code: "GC.DOD.TOTL.GD.ZS", about: "Total central government debt as a share of GDP. Not published for every country." },
  literacy:  { name: "Literacy rate (15+)", short: "Literacy", unit: "% of adults", kind: "pct", code: "SE.ADT.LITR.ZS", about: "Share of people aged 15 and above who can read and write. Published irregularly." },
  tertiary:  { name: "Tertiary school enrolment", short: "Tertiary enrolment", unit: "% gross", kind: "pct", code: "SE.TER.ENRR", about: "Gross enrolment ratio for tertiary education, all programmes." },
  forest:    { name: "Forest area", short: "Forest area", unit: "% of land area", kind: "pct", code: "AG.LND.FRST.ZS", about: "Land area covered by forest as a share of total land area." },
  electric:  { name: "Electric power consumption", short: "Electricity use", unit: "kWh per capita", kind: "rate", code: "EG.USE.ELEC.KH.PC", about: "Electric power consumption per person, kilowatt-hours." },
  savings:   { name: "Gross savings", short: "Gross savings", unit: "% of GDP", kind: "pct", code: "NY.GNS.ICTR.ZS", about: "Gross national savings as a share of GDP." },
};

export const GROUPS = {
  economy: { title: "Economy", blurb: "Output, prices, trade and public finance.", keys: ["gdp", "gdppc", "growth", "infl", "exports", "savings", "debt"] },
  people: { title: "People & society", blurb: "How many people, how long they live, and how they learn and work.", keys: ["pop", "fert", "life", "infmort", "urban", "literacy", "tertiary", "internet", "unemp"] },
  environment: { title: "Environment & energy", blurb: "Land, forests and the power people use.", keys: ["forest", "electric", "poverty"] },
};
