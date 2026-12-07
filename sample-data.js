/*
 * UKÁZKOVÁ DATA – použijí se, dokud v config.js nejsou vyplněné adresy Google Tabulky.
 * Jména a akce jsou smyšlené, slouží jen pro ukázku a test.
 * Data jsou záměrně „neučesaná“ (prázdné řádky, mezery, uvozovky, čárky v textu,
 * různé zápisy data), aby se ověřilo, že je obrazovka zvládne.
 */
window.OINT_SAMPLE = {

  birthdaysCsv: [
    'Jméno,Den,Měsíc',
    'Jana Nováková,10,12',
    '"  Petra Svobodová ", 15 , 12',
    'Tomáš Dvořák,15,prosince',
    '',
    'Lucie Černá,3,1',
    '"Kučerová, Eva",21,2',
    'Jakub Veselý,29,2',
    'Marek Horák,  14 , 5 '
  ].join('\r\n'),

  // Akce se počítají od dnešního dne, aby ukázka nikdy nezastarala.
  eventsCsv: function (today) {
    function d(offset, style) {
      var x = new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset);
      var D = x.getDate(), M = x.getMonth() + 1, Y = x.getFullYear();
      if (style === 1) return (D < 10 ? '0' : '') + D + '.' + (M < 10 ? '0' : '') + M + '.' + Y;
      return D + '. ' + M + '. ' + Y;
    }
    return [
      'Datum,Čas,Název,Místo,Poznámka',
      d(-2, 1) + ',10:00,Tato akce už proběhla,Kancelář OINT,',
      d(0) + ',14:00,Porada oddělení,Zasedací místnost OINT,',
      d(1, 1) + ',9:30,Informační den Erasmus+ pro studenty,Aula,"Prezentace, dotazy a zkušenosti studentů"',
      '',
      ' ' + d(3) + ' , ,Uzávěrka přihlášek na letní semestr,Online,',
      d(6, 1) + ',13:00,"Welcome Day pro zahraniční studenty, jarní semestr",Rektorát VUT,',
      d(13) + ',09:00,Školení: nové meziinstitucionální smlouvy,Online (Teams),',
      d(20, 1) + ',,Vánoční setkání oddělení,Kancelář OINT,'
    ].join('\r\n');
  }
};
