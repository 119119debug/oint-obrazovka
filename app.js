/*
 * Informační obrazovka OINT – logika
 * Bez frameworku a bez build kroku. Psáno v jednoduchém JavaScriptu,
 * aby to běželo i ve starších prohlížečích na TV (Fully Kiosk / Android WebView).
 */
(function () {
  'use strict';

  var CFG = window.OINT_CONFIG || {};
  var SAMPLE = window.OINT_SAMPLE || {};
  var NAMEDAYS = window.OINT_JMENINY || [];
  var params = new URLSearchParams(window.location.search);
  var LOADED_AT = Date.now();

  var WEEKDAYS = ['Neděle', 'Pondělí', 'Úterý', 'Středa', 'Čtvrtek', 'Pátek', 'Sobota'];
  var MONTHS_GEN = ['ledna', 'února', 'března', 'dubna', 'května', 'června',
    'července', 'srpna', 'září', 'října', 'listopadu', 'prosince'];
  var MONTH_KEYS = [['leden', 'ledna', 'jan'], ['unor', 'unora', 'feb'], ['brezen', 'brezna', 'mar'],
    ['duben', 'dubna', 'apr'], ['kveten', 'kvetna', 'may'], ['cerven', 'cervna', 'jun'],
    ['cervenec', 'cervence', 'jul'], ['srpen', 'srpna', 'aug'], ['zari', 'sep'],
    ['rijen', 'rijna', 'oct'], ['listopad', 'listopadu', 'nov'], ['prosinec', 'prosince', 'dec']];

  /* ================= Simulovaný čas (?date=RRRR-MM-DD, ?time=HH:MM) ================= */
  var offsetMs = 0;
  (function () {
    var qd = params.get('date'), qt = params.get('time');
    if (!qd && !qt) return;
    var real = new Date();
    var target = new Date(real.getTime());
    var m;
    if (qd && (m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(qd))) target.setFullYear(+m[1], +m[2] - 1, +m[3]);
    if (qt && (m = /^(\d{1,2})[:.](\d{2})$/.exec(qt))) target.setHours(+m[1], +m[2], 0, 0);
    offsetMs = target.getTime() - real.getTime();
  })();

  function now() { return new Date(Date.now() + offsetMs); }
  function sod(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  function today() { return sod(now()); }
  function daysBetween(a, b) { return Math.round((sod(b) - sod(a)) / 86400000); }
  function sameDay(a, b) { return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate(); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function isLeap(y) { return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0; }
  function toMin(s) { var p = String(s || '0:0').split(':'); return (+p[0]) * 60 + (+p[1] || 0); }
  function isoDate(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function shortDate(d) { return d.getDate() + '. ' + (d.getMonth() + 1) + '.'; }

  function countdown(n) {
    if (n <= 0) return 'dnes';
    if (n === 1) return 'zítra';
    if (n <= 4) return 'za ' + n + ' dny';
    return 'za ' + n + ' dní';
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function norm(s) {
    s = String(s || '').toLowerCase();
    if (s.normalize) s = s.normalize('NFD').replace(/[̀-ͯ]/g, '');
    return s.replace(/[^a-z0-9]/g, '');
  }

  function store(key, val) { try { window.localStorage.setItem('oint.' + key, JSON.stringify(val)); } catch (e) { /* nic */ } }
  function load(key) {
    try { var s = window.localStorage.getItem('oint.' + key); return s ? JSON.parse(s) : null; } catch (e) { return null; }
  }

  /* ================= Státní svátky ČR ================= */
  function easterSunday(y) {
    var a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4,
      f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3),
      h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4,
      l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451),
      month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(y, month - 1, day);
  }

  function holidaysOf(y) {
    var e = easterSunday(y);
    var list = [
      [new Date(y, 0, 1), 'Den obnovy samostatného českého státu'],
      [new Date(y, e.getMonth(), e.getDate() - 2), 'Velký pátek'],
      [new Date(y, e.getMonth(), e.getDate() + 1), 'Velikonoční pondělí'],
      [new Date(y, 4, 1), 'Svátek práce'],
      [new Date(y, 4, 8), 'Den vítězství'],
      [new Date(y, 6, 5), 'Den slovanských věrozvěstů Cyrila a Metoděje'],
      [new Date(y, 6, 6), 'Den upálení mistra Jana Husa'],
      [new Date(y, 8, 28), 'Den české státnosti'],
      [new Date(y, 9, 28), 'Den vzniku samostatného československého státu'],
      [new Date(y, 10, 17), 'Den boje za svobodu a demokracii'],
      [new Date(y, 11, 24), 'Štědrý den'],
      [new Date(y, 11, 25), '1. svátek vánoční'],
      [new Date(y, 11, 26), '2. svátek vánoční']
    ];
    return list.map(function (x) { return { date: x[0], name: x[1] }; });
  }

  function upcomingHolidays(t, n) {
    return holidaysOf(t.getFullYear()).concat(holidaysOf(t.getFullYear() + 1))
      .filter(function (h) { return h.date >= t; })
      .sort(function (a, b) { return a.date - b.date; })
      .slice(0, n);
  }

  function isHoliday(d) {
    return holidaysOf(d.getFullYear()).some(function (h) { return sameDay(h.date, d); });
  }

  /* ================= Jmeniny ================= */
  var MONTH_START = [0, 31, 60, 91, 121, 152, 182, 213, 244, 274, 305, 335];
  function nameday(d) { return NAMEDAYS[MONTH_START[d.getMonth()] + d.getDate() - 1] || ''; }

  /* ================= CSV ================= */
  function parseCSV(text) {
    text = String(text || '').replace(/^﻿/, '');
    var rows = [], row = [], field = '', inQ = false, i, c;
    for (i = 0; i < text.length; i++) {
      c = text.charAt(i);
      if (inQ) {
        if (c === '"') {
          if (text.charAt(i + 1) === '"') { field += '"'; i++; } else inQ = false;
        } else field += c;
      } else if (c === '"') {
        inQ = true;
      } else if (c === ',') {
        row.push(field); field = '';
      } else if (c === '\n' || c === '\r') {
        if (c === '\r' && text.charAt(i + 1) === '\n') i++;
        row.push(field); rows.push(row); row = []; field = '';
      } else field += c;
    }
    if (field !== '' || row.length) { row.push(field); rows.push(row); }
    return rows
      .map(function (r) { return r.map(function (s) { return s.replace(/\s+/g, ' ').trim(); }); })
      .filter(function (r) { return r.some(function (s) { return s !== ''; }); });
  }

  // Najde sloupce podle názvů v záhlaví (bez ohledu na diakritiku a pořadí).
  function mapColumns(rows, spec) {
    var keys = Object.keys(spec);
    var head = rows.length ? rows[0].map(norm) : [];
    var idx = {}, found = 0;
    keys.forEach(function (k) {
      idx[k] = -1;
      for (var j = 0; j < head.length; j++) {
        if (spec[k].indexOf(head[j]) >= 0) { idx[k] = j; found++; break; }
      }
    });
    if (!found) {
      keys.forEach(function (k, n) { idx[k] = n; });
      return { idx: idx, body: rows };
    }
    return { idx: idx, body: rows.slice(1) };
  }
  function cell(row, i) { return i >= 0 && row[i] != null ? row[i] : ''; }

  function validDate(y, m, d) {
    var x = new Date(y, m - 1, d);
    return (x.getFullYear() === y && x.getMonth() === m - 1 && x.getDate() === d) ? x : null;
  }

  // Datum bez roku („15. 12.“, „15. prosince“): letošní rok; pokud by bylo víc než 60 dní
  // v minulosti, myslí se příští rok (např. v prosinci zapsané „10. 1.“).
  function guessYear(m, d, t) {
    var x = validDate(t.getFullYear(), m, d);
    if (x && (t - x) / 86400000 > 60) x = validDate(t.getFullYear() + 1, m, d);
    return x;
  }

  function parseDate(s, t) {
    s = String(s || '').trim();
    t = t || today();
    var m, y;
    if ((m = /^(\d{1,2})\s*\.\s*(\d{1,2})\s*\.\s*(\d{2,4})(?![\d:])/.exec(s))) {
      y = +m[3]; if (y < 100) y += 2000;
      return validDate(y, +m[2], +m[1]);
    }
    if ((m = /^(\d{1,2})\s*\.\s*(\d{1,2})\s*\.?(?![\d:])/.exec(s))) return guessYear(+m[2], +m[1], t);
    if ((m = /^(\d{1,2})\s*\.?\s*([^\d\s.,]+)\.?\s*(\d{4})?/.exec(s))) {
      var mo = parseMonth(m[2]);
      if (mo) return m[3] ? validDate(+m[3], mo, +m[1]) : guessYear(mo, +m[1], t);
    }
    if ((m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(s))) return validDate(+m[1], +m[2], +m[3]);
    if ((m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(s))) return validDate(+m[3], +m[1], +m[2]); // americký zápis Google Tabulek
    return null;
  }

  // Čas: první údaj HH:MM kdekoli v textu („14:30“, „od 14:30“, „14.30–16.00“).
  // colonOnly: v buňce s datem hledám jen zápis s dvojtečkou (jinak by „15.12“ bylo 15:12).
  function parseTime(s, colonOnly) {
    s = String(s || '');
    var m = /(?:^|[^\d])(\d{1,2})\s*:\s*(\d{2})(?!\d)/.exec(s) ||
      (colonOnly ? null : /^\D*?(\d{1,2})\.(\d{2})(?!\d)/.exec(s.trim()));
    if (!m || +m[1] > 23 || +m[2] > 59) return '';
    return pad(+m[1]) + ':' + m[2];
  }

  function parseMonth(s) {
    var n = parseInt(s, 10);
    if (n >= 1 && n <= 12) return n;
    var k = norm(s);
    for (var i = 0; i < 12; i++) if (MONTH_KEYS[i].indexOf(k) >= 0) return i + 1;
    return 0;
  }

  function parseEvents(csv, t) {
    var rows = parseCSV(csv);
    var map = mapColumns(rows, {
      date: ['datum', 'date', 'den'],
      time: ['cas', 'time', 'hodina', 'zacatek'],
      title: ['nazev', 'akce', 'nazov', 'title', 'name'],
      place: ['misto', 'miesto', 'place', 'kde'],
      note: ['poznamka', 'pozn', 'note']
    });
    var out = [];
    map.body.forEach(function (r) {
      var rawDate = cell(r, map.idx.date);
      var d = parseDate(rawDate, t);
      var title = cell(r, map.idx.title);
      if (!d || !title || d < t) return;
      // čas ze sloupce Čas, nebo pokud chybí, z buňky Datum („15. prosince od 14:30“)
      var time = parseTime(cell(r, map.idx.time)) || parseTime(rawDate, true);
      out.push({ date: d, time: time, title: title,
        place: cell(r, map.idx.place), note: cell(r, map.idx.note) });
    });
    out.sort(function (a, b) { return (a.date - b.date) || (a.time < b.time ? -1 : a.time > b.time ? 1 : 0); });
    return out;
  }

  function parseBirthdays(csv, t) {
    var rows = parseCSV(csv);
    var map = mapColumns(rows, {
      name: ['jmeno', 'meno', 'name'],
      day: ['den', 'day'],
      month: ['mesic', 'mesiac', 'month']
    });
    var out = [];
    map.body.forEach(function (r) {
      var name = cell(r, map.idx.name);
      var day = parseInt(cell(r, map.idx.day), 10);
      var month = parseMonth(cell(r, map.idx.month));
      if (!name || !month || !(day >= 1) || !validDate(2024, month, day)) return;
      var next = null;
      for (var y = t.getFullYear(); y <= t.getFullYear() + 1 && !next; y++) {
        var dd = (month === 2 && day === 29 && !isLeap(y)) ? 28 : day;
        var c = new Date(y, month - 1, dd);
        if (c >= t) next = c;
      }
      out.push({ name: name, day: day, month: month, next: next });
    });
    out.sort(function (a, b) { return a.next - b.next; });
    return out;
  }

  /* ================= Stav a načítání dat ================= */
  var state = {
    eventsCsv: null, birthdaysCsv: null,
    eventsSample: false, birthdaysSample: false,
    weather: null,
    err: { events: false, birthdays: false, weather: false }
  };

  function withTs(url) { return url + (url.indexOf('?') < 0 ? '?' : '&') + '_ts=' + Date.now(); }

  function fetchText(url) {
    return fetch(withTs(url), { cache: 'no-store' }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.text();
    }).then(function (txt) {
      if (/^\s*</.test(txt)) throw new Error('Not CSV');   // např. stránka s přihlášením místo CSV
      return txt;
    });
  }

  function loadSheet(kind) {
    var url = ((CFG.sheets || {})[kind + 'Csv'] || '').trim();
    if (!url) {
      state[kind + 'Sample'] = true;
      state.err[kind] = false;
      return Promise.resolve();
    }
    state[kind + 'Sample'] = false;
    return fetchText(url).then(function (txt) {
      state[kind + 'Csv'] = txt;
      state.err[kind] = false;
      store(kind, { t: Date.now(), url: url, csv: txt });
    }).catch(function () {
      state.err[kind] = true;   // zůstanou poslední uložená data
    });
  }

  function loadSheets() {
    return Promise.all([loadSheet('events'), loadSheet('birthdays')]).then(renderAll, renderAll);
  }

  function weatherUrl() {
    var w = CFG.weather || {};
    return 'https://api.open-meteo.com/v1/forecast?latitude=' + (w.latitude || 49.1951) +
      '&longitude=' + (w.longitude || 16.6068) +
      '&current=temperature_2m,weather_code,is_day' +
      '&daily=weather_code,temperature_2m_max,temperature_2m_min' +
      '&timezone=' + encodeURIComponent(w.timezone || 'Europe/Prague') + '&forecast_days=6';
  }

  function loadWeather() {
    return fetch(weatherUrl(), { cache: 'no-store' }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }).then(function (j) {
      if (!j || !j.current || !j.daily) throw new Error('Bad data');
      state.weather = { t: Date.now(), data: j };
      state.err.weather = false;
      store('weather', state.weather);
    }).catch(function () {
      state.err.weather = true;
    }).then(renderAll);
  }

  function restoreCache() {
    var urls = CFG.sheets || {};
    ['events', 'birthdays'].forEach(function (k) {
      var c = load(k);
      // uložená data použiji jen tehdy, pokud patří k aktuálně nastavené adrese
      if (c && c.csv && c.url === (urls[k + 'Csv'] || '').trim()) state[k + 'Csv'] = c.csv;
    });
    var w = load('weather');
    if (w && w.data) state.weather = w;
  }

  /* ================= Ikony počasí (SVG, bílo-červené) ================= */
  var RED = '#E4002B';
  var WS = ' stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"';
  var RS = ' stroke="' + RED + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"';

  function svgWrap(inner) { return '<svg viewBox="0 0 64 64" aria-hidden="true">' + inner + '</svg>'; }
  function cloud(dx, dy) {
    return '<path transform="translate(' + dx + ' ' + dy + ')" d="M18 44a10 10 0 0 1 0-20a14 14 0 0 1 26-4a11 11 0 0 1 4 24z" fill="#000"' + WS + '/>';
  }
  function sun(cx, cy, r) {
    var s = '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none"' + RS + '/>';
    for (var i = 0; i < 8; i++) {
      var a = i * Math.PI / 4, c = Math.cos(a), sn = Math.sin(a);
      s += '<line x1="' + (cx + c * (r + 5)).toFixed(1) + '" y1="' + (cy + sn * (r + 5)).toFixed(1) +
        '" x2="' + (cx + c * (r + 10)).toFixed(1) + '" y2="' + (cy + sn * (r + 10)).toFixed(1) + '"' + RS + '/>';
    }
    return s;
  }
  function moon(dx, dy, sc) {
    return '<path transform="translate(' + dx + ' ' + dy + ') scale(' + sc + ')" d="M38 12a20 20 0 1 0 14 34a16 16 0 0 1-14-34z" fill="none"' + WS + '/>';
  }
  function drops(dx, kind) {
    var s = '', xs = [22, 32, 42];
    xs.forEach(function (x, i) {
      x += dx;
      if (kind === 'rain') s += '<line x1="' + (x + 2) + '" y1="46" x2="' + (x - 2) + '" y2="56"' + WS + '/>';
      else if (kind === 'drizzle') s += '<circle cx="' + x + '" cy="' + (i % 2 ? 54 : 49) + '" r="1.8" fill="#fff"/>';
      else if (kind === 'snow') s += flake(x, i % 2 ? 54 : 50, '#fff');
    });
    return s;
  }
  function flake(x, y, col) {
    var st = ' stroke="' + col + '" stroke-width="2.4" stroke-linecap="round"';
    return '<line x1="' + (x - 4) + '" y1="' + y + '" x2="' + (x + 4) + '" y2="' + y + '"' + st + '/>' +
      '<line x1="' + (x - 2) + '" y1="' + (y - 3.5) + '" x2="' + (x + 2) + '" y2="' + (y + 3.5) + '"' + st + '/>' +
      '<line x1="' + (x + 2) + '" y1="' + (y - 3.5) + '" x2="' + (x - 2) + '" y2="' + (y + 3.5) + '"' + st + '/>';
  }

  var WMO = {
    0: 'Jasno', 1: 'Skoro jasno', 2: 'Polojasno', 3: 'Zataženo',
    45: 'Mlha', 48: 'Mlha s námrazou',
    51: 'Slabé mrholení', 53: 'Mrholení', 55: 'Silné mrholení',
    56: 'Slabé mrznoucí mrholení', 57: 'Mrznoucí mrholení',
    61: 'Slabý déšť', 63: 'Déšť', 65: 'Silný déšť',
    66: 'Slabý mrznoucí déšť', 67: 'Mrznoucí déšť',
    71: 'Slabé sněžení', 73: 'Sněžení', 75: 'Silné sněžení', 77: 'Sněhová zrna',
    80: 'Slabé přeháňky', 81: 'Přeháňky', 82: 'Silné přeháňky',
    85: 'Sněhové přeháňky', 86: 'Silné sněhové přeháňky',
    95: 'Bouřka', 96: 'Bouřka s kroupami', 99: 'Silná bouřka s kroupami'
  };

  function weatherIcon(code, isDay) {
    code = +code;
    var day = isDay !== 0;
    if (code === 0 || code === 1) return svgWrap(day ? sun(32, 32, 11) : moon(0, 0, 1));
    if (code === 2) return svgWrap((day ? sun(22, 22, 8) : moon(-4, -6, 0.75)) + cloud(6, 8));
    if (code === 3) return svgWrap(cloud(0, 6));
    if (code === 45 || code === 48) {
      return svgWrap(cloud(0, -4) + '<line x1="12" y1="50" x2="52" y2="50"' + WS + '/><line x1="18" y1="57" x2="46" y2="57"' + WS + '/>');
    }
    if (code >= 51 && code <= 55) return svgWrap(cloud(0, -6) + drops(0, 'drizzle'));
    if (code === 56 || code === 57) return svgWrap(cloud(0, -6) + drops(0, 'drizzle') + flake(46, 56, RED));
    if (code >= 61 && code <= 65) return svgWrap(cloud(0, -6) + drops(0, 'rain'));
    if (code === 66 || code === 67) return svgWrap(cloud(0, -6) + drops(-4, 'rain') + flake(48, 54, RED));
    if ((code >= 71 && code <= 77) || code === 85 || code === 86) return svgWrap(cloud(0, -6) + drops(0, 'snow'));
    if (code >= 80 && code <= 82) return svgWrap((day ? sun(20, 18, 7) : moon(-6, -8, 0.6)) + cloud(4, -4) + drops(2, 'rain'));
    if (code >= 95) {
      return svgWrap(cloud(0, -6) + '<path d="M35 39l-8 11h7l-4 10l11-14h-7l4-7z" fill="' + RED + '"/>');
    }
    return svgWrap(cloud(0, 6));
  }

  var CAKE = '<svg viewBox="0 0 64 64" aria-hidden="true">' +
    '<path d="M12 56V36h40v20" fill="none"' + WS + '/>' +
    '<path d="M12 44c5 4 9 4 13 0s9-4 13 0 9 4 14 0" fill="none"' + WS + '/>' +
    '<line x1="8" y1="56" x2="56" y2="56"' + WS + '/>' +
    '<line x1="22" y1="36" x2="22" y2="27"' + WS + '/><line x1="32" y1="36" x2="32" y2="27"' + WS + '/><line x1="42" y1="36" x2="42" y2="27"' + WS + '/>' +
    '<path d="M22 22c-2-2-2-4 0-7c2 3 2 5 0 7zM32 22c-2-2-2-4 0-7c2 3 2 5 0 7zM42 22c-2-2-2-4 0-7c2 3 2 5 0 7z" fill="' + RED + '"/>' +
    '</svg>';

  /* ================= Vykreslení ================= */
  function $(id) { return document.getElementById(id); }

  function renderHeader(n) {
    $('clock').textContent = pad(n.getHours()) + ':' + pad(n.getMinutes());
    $('nightClock').textContent = pad(n.getHours()) + ':' + pad(n.getMinutes());
    $('date').textContent = WEEKDAYS[n.getDay()] + ' ' + n.getDate() + '. ' + MONTHS_GEN[n.getMonth()];
    var nd = nameday(n);
    var html;
    if (!nd) html = '';
    else if (nd.charAt(0) === '!') html = 'Dnes: <b>' + esc(nd.slice(1)) + '</b>';
    else if (/ a /.test(nd) || nd === 'Tři králové') html = 'Dnes mají svátek: <b>' + esc(nd) + '</b>';
    else html = 'Dnes má svátek: <b>' + esc(nd) + '</b>';
    $('nameday').innerHTML = html;
  }

  function currentEventsCsv(t) {
    if (state.eventsSample) return SAMPLE.eventsCsv ? SAMPLE.eventsCsv(t) : '';
    return state.eventsCsv || '';
  }
  function currentBirthdaysCsv() {
    if (state.birthdaysSample) return SAMPLE.birthdaysCsv || '';
    return state.birthdaysCsv || '';
  }

  function joinNames(list) {
    if (list.length <= 1) return list.join('');
    return list.slice(0, -1).join(', ') + ' a ' + list[list.length - 1];
  }

  function renderBanner(t, birthdays) {
    var todays = birthdays.filter(function (b) { return sameDay(b.next, t); }).map(function (b) { return b.name; });
    var el = $('banner');
    if (!todays.length) { el.className = 'banner'; el.innerHTML = ''; return false; }
    el.innerHTML = CAKE + '<div><div class="bs">' + (todays.length > 1 ? 'Dnes slaví narozeniny' : 'Dnes slaví narozeniny') +
      '</div><div class="bt">Všechno nejlepší, ' + esc(joinNames(todays)) + '!</div></div>';
    el.className = 'banner show';
    return true;
  }

  function renderEvents(t) {
    var list = parseEvents(currentEventsCsv(t), t).slice(0, CFG.maxEvents || 5);
    var el = $('events');
    if (!list.length) { el.innerHTML = '<li class="empty">Žádné naplánované akce</li>'; return; }
    el.innerHTML = list.map(function (e) {
      var n = daysBetween(t, e.date);
      var meta = [];
      if (e.time) meta.push('<b>' + esc(e.time) + '</b>');
      if (e.place) meta.push(esc(e.place));
      if (e.note) meta.push(esc(e.note));
      return '<li class="ev' + (n === 0 ? ' is-today' : '') + '">' +
        '<div class="when"><div class="d">' + shortDate(e.date) + '</div><div class="wd">' + WEEKDAYS[e.date.getDay()].toLowerCase() + '</div></div>' +
        '<div class="body"><div class="title">' + esc(e.title) + '</div>' +
        (meta.length ? '<div class="meta">' + meta.join(' &nbsp;·&nbsp; ') + '</div>' : '') + '</div>' +
        '<div class="cd">' + countdown(n) + '</div></li>';
    }).join('');
  }

  function renderBirthdays(t, list) {
    var el = $('birthdays');
    list = list.slice(0, CFG.maxBirthdays || 3);
    if (!list.length) { el.innerHTML = '<li class="empty">Žádné narozeniny</li>'; return; }
    el.innerHTML = list.map(function (b) {
      var n = daysBetween(t, b.next);
      return '<li class="it' + (n === 0 ? ' is-today' : '') + '"><div class="nm">' + esc(b.name) + '</div>' +
        '<div class="sub"><span class="dt">' + b.day + '. ' + b.month + '.</span><span class="cd">' + countdown(n) + '</span></div></li>';
    }).join('');
  }

  function renderHolidays(t) {
    var el = $('holidays');
    var list = upcomingHolidays(t, CFG.maxHolidays || 3);
    el.innerHTML = list.map(function (h) {
      var n = daysBetween(t, h.date);
      return '<li class="it' + (h.name.length > 26 ? ' long' : '') + (n === 0 ? ' is-today' : '') + '"><div class="nm">' + esc(h.name) + '</div>' +
        '<div class="sub"><span class="dt">' + shortDate(h.date) + '</span><span class="cd">' + countdown(n) + '</span></div></li>';
    }).join('');
  }

  function renderWeather() {
    var el = $('weather');
    var place = (CFG.weather && CFG.weather.place) || 'Brno';
    var head = '<h2>Počasí · ' + esc(place) + '</h2>';
    if (!state.weather) { el.innerHTML = head + '<div class="wload">Načítám počasí…</div>'; return; }
    var j = state.weather.data, cur = j.current || {}, dl = j.daily || {};
    var times = dl.time || [];
    var idx = times.indexOf(isoDate(new Date()));
    if (idx < 0) idx = 0;
    var min = dl.temperature_2m_min ? dl.temperature_2m_min[idx] : null;
    var max = dl.temperature_2m_max ? dl.temperature_2m_max[idx] : null;
    function deg(v) { return v == null ? '–' : String(Math.round(v)).replace('-', '−') + '°'; }
    var html = head + '<div class="wnow">' + weatherIcon(cur.weather_code, cur.is_day) +
      '<div class="wtemp">' + deg(cur.temperature_2m) + '</div>' +
      '<div class="wdesc"><div class="t">' + esc(WMO[cur.weather_code] || '') + '</div>' +
      '<div class="mm">min <b>' + deg(min) + '</b> &nbsp;·&nbsp; max <b>' + deg(max) + '</b></div></div></div>';
    var fc = '';
    for (var i = idx + 1; i <= idx + 3 && i < times.length; i++) {
      var p = times[i].split('-');
      var d = new Date(+p[0], +p[1] - 1, +p[2]);
      fc += '<div class="wfd">' + weatherIcon(dl.weather_code[i], 1) + '<div><div class="n">' + WEEKDAYS[d.getDay()] +
        '</div><div class="t">' + deg(dl.temperature_2m_max[i]) + ' <span>/ ' + deg(dl.temperature_2m_min[i]) + '</span></div></div></div>';
    }
    el.innerHTML = html + (fc ? '<div class="wfc">' + fc + '</div>' : '');
  }

  function renderStatus() {
    var e = state.err, parts = [];
    if (e.events || e.birthdays) parts.push('tabulka');
    if (e.weather) parts.push('počasí');
    var el = $('status');
    if (!parts.length) { el.className = ''; el.innerHTML = ''; return; }
    el.className = 'show';
    el.title = 'Nepodařilo se načíst: ' + parts.join(', ');
    el.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="none" stroke="' + RED +
      '" stroke-width="2"/><line x1="12" y1="6.5" x2="12" y2="13.5" stroke="' + RED + '" stroke-width="2.4" stroke-linecap="round"/>' +
      '<circle cx="12" cy="17.5" r="1.4" fill="' + RED + '"/></svg>';
  }

  // Pokud se položky nevejdou, poslední odeberu (nic nesmí přetéct).
  function fitLists() {
    ['events', 'birthdays', 'holidays'].forEach(function (id) {
      var el = $(id);
      while (el.children.length > 1 && el.scrollHeight > el.clientHeight + 2) el.removeChild(el.lastElementChild);
    });
  }

  function renderAll() {
    var n = now(), t = sod(n);
    var birthdays = parseBirthdays(currentBirthdaysCsv(), t);
    renderHeader(n);
    renderBanner(t, birthdays);
    renderEvents(t);
    renderBirthdays(t, birthdays);
    renderHolidays(t);
    renderWeather();
    renderStatus();
    fitLists();
  }

  /* ================= Noční režim ================= */
  function isNight(d) {
    var f = params.get('night');
    if (f === '1') return true;
    if (f === '0') return false;
    var wh = CFG.workHours || {};
    var days = wh.days || [1, 2, 3, 4, 5];
    var wd = d.getDay() === 0 ? 7 : d.getDay();
    if (days.indexOf(wd) < 0) return true;
    if (CFG.nightOnHolidays !== false && isHoliday(d)) return true;
    var mins = d.getHours() * 60 + d.getMinutes();
    return mins < toMin(wh.start || '08:00') || mins >= toMin(wh.end || '16:00');
  }

  function moveNightClock() {
    if (!document.body.classList.contains('night')) return;
    var el = $('nightClock');
    el.style.left = (5 + Math.random() * 75).toFixed(1) + '%';
    el.style.top = (5 + Math.random() * 82).toFixed(1) + '%';
  }

  function applyNight(n) {
    var night = isNight(n);
    var was = document.body.classList.contains('night');
    if (night !== was) {
      document.body.classList.toggle('night', night);
      if (night) moveNightClock();
      else renderAll();
    }
  }

  /* ================= Ochrana proti vypálení ================= */
  function shiftStage() {
    var px = CFG.burnInShiftPx || 8;
    var x = Math.round((Math.random() * 2 - 1) * px), y = Math.round((Math.random() * 2 - 1) * px);
    $('stage').style.transform = 'translate(' + x + 'px,' + y + 'px)';
  }

  /* ================= Hodiny a plánovač ================= */
  var lastMinute = '', lastDay = '';
  function tick() {
    var n = now();
    var mk = n.getHours() + ':' + n.getMinutes(), dk = isoDate(n);
    if (mk !== lastMinute) {
      lastMinute = mk;
      if (dk !== lastDay) { lastDay = dk; renderAll(); } else renderHeader(n);
      applyNight(n);
    }
    // denní obnovení stránky (podle skutečného času)
    var real = new Date(), ra = String(CFG.reloadAt || '03:00').split(':');
    if (real.getHours() === +ra[0] && real.getMinutes() === +(ra[1] || 0) && Date.now() - LOADED_AT > 5 * 60000) {
      window.location.reload();
    }
  }

  function start() {
    restoreCache();
    renderAll();
    tick();
    loadSheets();
    loadWeather();
    setInterval(tick, 1000);
    setInterval(loadSheets, (CFG.refreshSheetsMinutes || 10) * 60000);
    setInterval(loadWeather, (CFG.refreshWeatherMinutes || 30) * 60000);
    setInterval(shiftStage, (CFG.burnInShiftMinutes || 3) * 60000);
    setInterval(moveNightClock, 60000);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(renderAll);
    window.addEventListener('resize', renderAll);
  }

  start();
})();
