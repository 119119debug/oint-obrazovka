/*
 * NASTAVENÍ INFORMAČNÍ OBRAZOVKY OINT
 * Měňte jen hodnoty v uvozovkách nebo čísla. Nic jiného není potřeba.
 */
window.OINT_CONFIG = {

  // Adresy listů Google Tabulky zveřejněných jako CSV (návod v README.md).
  // Dokud jsou prázdné, obrazovka ukazuje ukázková data ze souboru sample-data.js.
  sheets: {
    birthdaysCsv: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vT6y5Q3GPCTkVDrWUEPjycDd-cL5eA7oIpuFORv1sz_kzS6Og-bb-Z8Na43REVhlSZ3ah3SU4IncUZ8/pub?gid=1&single=true&output=csv',   // list „Narozeniny“
    eventsCsv: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vT6y5Q3GPCTkVDrWUEPjycDd-cL5eA7oIpuFORv1sz_kzS6Og-bb-Z8Na43REVhlSZ3ah3SU4IncUZ8/pub?gid=0&single=true&output=csv'       // list „Akce“
  },

  // Pracovní doba. Mimo ni se obrazovka přepne do nočního režimu.
  // days: 1 = pondělí … 5 = pátek, 6 = sobota, 7 = neděle
  workHours: {
    days: [1, 2, 3, 4, 5],
    start: '08:00',
    end: '16:00'
  },

  // Noční režim i o státních svátcích ČR v pracovní den (true = ano, false = ne)
  nightOnHolidays: true,

  // Kolik položek zobrazit
  maxEvents: 5,
  maxBirthdays: 3,
  maxHolidays: 3,

  // Jak často obnovovat data (v minutách)
  refreshSheetsMinutes: 10,
  refreshWeatherMinutes: 30,

  // Počasí (Open-Meteo, bez klíče)
  weather: {
    latitude: 49.1951,
    longitude: 16.6068,
    timezone: 'Europe/Prague',
    place: 'Brno'
  },

  // Denní obnovení stránky (načte novou verzi kódu)
  reloadAt: '03:00',

  // Ochrana proti vypálení obrazovky: posun obsahu
  burnInShiftMinutes: 3,
  burnInShiftPx: 8
};
