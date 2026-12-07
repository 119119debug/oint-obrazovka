# Informační obrazovka OINT

Webová stránka pro televizi v kanceláři OINT (VUT v Brně). Ukazuje hodiny, datum, jmeniny, nejbližší akce, počasí v Brně, narozeniny a státní svátky ČR. Mimo pracovní dobu a o svátcích se přepne do nočního režimu (černá obrazovka s malými ztlumenými hodinami).

Narozeniny a akce se čtou z Google Tabulky, kterou může upravovat kdokoli z oddělení. Obrazovka si změny načte sama každých 10 minut.

Vše je **zdarma**: Google Tabulky, hosting GitHub Pages, počasí Open-Meteo i aplikace v televizi (Fully Kiosk Browser v bezplatné verzi). Nic se neinstaluje na počítač a nic se neplatí.

## Co je ve složce

| Soubor | K čemu slouží |
|---|---|
| `index.html` | Samotná stránka |
| `style.css` | Vzhled (barvy, písmo, rozložení) |
| `app.js` | Logika (hodiny, načítání dat, počasí, noční režim) |
| `config.js` | **Nastavení** – jediný soubor, který budete měnit |
| `sample-data.js` | Ukázková data, dokud není připojená Google Tabulka |
| `jmeniny.js` | Český kalendář jmen (366 dní) |
| `manifest.json`, `icon.svg` | Aby se stránka dala otevřít jako „aplikace“ (ikona, celá obrazovka) |
| `screenshoty/` | Ukázky, jak obrazovka vypadá |
| `.dev/` | Jen pro testování na počítači, na GitHub ho nahrávat netřeba |

---

## 1. Google Tabulka s akcemi a narozeninami

Tabulka **„OINT – informační obrazovka“** už je založená na Google Disku (vlastník Martin). Má tři listy:

| List | Sloupce | Poznámka |
|---|---|---|
| **Akce** | Datum, Čas, Název, Místo, Poznámka | Nejbližší akce oddělení |
| **Narozeniny** | Jméno, Den, Měsíc | Bez roku narození |
| **Jak vyplňovat** | – | Nápověda pro kolegy, obrazovka ho nečte |

### Jak zapisovat akce

| Sloupec | Příklad | Povinné? |
|---|---|---|
| Datum | `15. 12. 2026`, `15.12.2026`, `15. 12.` nebo `15. prosince` | ano |
| Čas | `14:30` nebo `od 14:30` (prázdné = celodenní akce) | ne |
| Název | `Vánoční posezení OINT` | ano |
| Místo | `Zasedací místnost` | ne |
| Poznámka | krátký doplněk, zobrazí se šedě za místem | ne |

- Rok lze vynechat. Pokud by datum bez roku bylo víc než 2 měsíce v minulosti, obrazovka ho bere jako příští rok (v prosinci zapsané `10. 1.` = leden příštího roku).
- Pořadí řádků nevadí, obrazovka si akce seřadí sama. Proběhlé akce se nezobrazují, není třeba je mazat.
- Prázdné řádky, mezery navíc ani čárky v textu nevadí.

### Jak zapisovat narozeniny

- **Jméno**, **Den** (číslo), **Měsíc** (číslo `12` nebo slovem `prosinec` / `prosince`). Rok se nepíše, obrazovka neukazuje věk.
- Kdo má narozeniny 29. 2., tomu obrazovka v nepřestupném roce popřeje 28. 2.

### Sdílení s kolegy

1. V tabulce vpravo nahoře klikněte na **Sdílet**.
2. Napište e-maily kolegů, vpravo nechte **Editor** a klikněte **Odeslat**.

> **Pozor na soukromí:** Zveřejněnou tabulku (krok 2) si může prohlédnout každý, kdo zná její adresu. Adresa je dlouhá a náhodná a nikde se nezobrazuje, ale nedávejte do tabulky nic citlivého (datum narození s rokem, telefony apod.). Je dobré mít souhlas kolegů s tím, že jejich jméno a den narozenin budou na obrazovce.

---

## 2. Zveřejnění listů jako CSV a vložení adres

> **Už je hotovo (7. 12. 2026):** listy Akce a Narozeniny jsou zveřejněné jako CSV a jejich adresy jsou vložené v `config.js`. List „Jak vyplňovat“ zveřejněný není. Postup níže je jen pro případ, že by se tabulka měnila nebo zakládala znovu.

Každý list se zveřejňuje zvlášť a každý dostane vlastní adresu.

1. V tabulce klikněte v menu na **Soubor → Sdílet → Publikovat na webu**.
2. Otevře se okno. V prvním rozbalovacím seznamu (vlevo, výchozí „Celý dokument“) vyberte **Narozeniny**.
3. Ve druhém seznamu (vpravo, výchozí „Webová stránka“) vyberte **Hodnoty oddělené čárkami (.csv)**.
4. Klikněte na **Publikovat** a potvrďte **OK**.
5. Objeví se dlouhá adresa začínající `https://docs.google.com/spreadsheets/d/e/...output=csv`. Zkopírujte ji (Ctrl + C).
6. Adresu vložte do souboru `config.js` mezi uvozovky u `birthdaysCsv` (na GitHubu viz krok 3.5):

   ```js
   birthdaysCsv: 'https://docs.google.com/spreadsheets/d/e/.../pub?gid=1&single=true&output=csv',
   ```

7. Vraťte se do okna „Publikovat na webu“, v prvním seznamu vyberte **Akce**, znovu **.csv**, klikněte **Publikovat**, zkopírujte novou adresu a vložte ji u `eventsCsv`.
8. Ve stejném okně rozbalte **Publikovaný obsah a nastavení** a zkontrolujte, že je zaškrtnuté **Po provedení změn automaticky znovu publikovat**.

Hotovo. Změny v tabulce se na obrazovce projeví zhruba do 15 minut (Google drží zveřejněnou verzi chvíli v mezipaměti a obrazovka se ptá každých 10 minut).

Dokud jsou adresy v `config.js` prázdné, obrazovka ukazuje smyšlená ukázková data.

---

## 3. Nahrání stránky na GitHub Pages (zdarma)

> **Už je hotovo (7. 12. 2026):** stránka běží na **https://119119debug.github.io/oint-obrazovka/** (repozitář [119119debug/oint-obrazovka](https://github.com/119119debug/oint-obrazovka)). Postup níže je jen pro případ, že by se zakládala znovu.

Stránka pak bude mít adresu typu `https://VASE-JMENO.github.io/oint-obrazovka/`.

### 3.1 Účet

1. Otevřete [github.com](https://github.com) a klikněte **Sign up**. Vyplňte e-mail, heslo a uživatelské jméno (např. `oint-vut`). To jméno bude v adrese stránky. Bezplatný účet stačí.

### 3.2 Repozitář (složka na GitHubu)

1. Po přihlášení klikněte vpravo nahoře na **+** → **New repository**.
2. **Repository name**: `oint-obrazovka`
3. Nechte vybrané **Public** (GitHub Pages je zdarma jen pro veřejné repozitáře; kód neobsahuje nic tajného, adresy tabulky v `config.js` ale budou vidět).
4. Klikněte na zelené **Create repository**.

### 3.3 Nahrání souborů

1. Na stránce nového repozitáře klikněte na odkaz **uploading an existing file** (nebo **Add file → Upload files**).
2. Z této složky přetáhněte myší do okna prohlížeče soubory: `index.html`, `style.css`, `app.js`, `config.js`, `sample-data.js`, `jmeniny.js`, `manifest.json`, `icon.svg`, `README.md` (složky `.dev` a `screenshoty` netřeba).
3. Dole klikněte na zelené **Commit changes**.

### 3.4 Zapnutí GitHub Pages

1. V repozitáři klikněte nahoře na **Settings** (ozubené kolečko).
2. V levém menu klikněte na **Pages**.
3. V části **Build and deployment** → **Source** nechte **Deploy from a branch**.
4. Pod **Branch** vyberte `main` a vedle `/ (root)`, klikněte **Save**.
5. Počkejte 1 až 2 minuty a obnovte stránku. Nahoře se objeví **Your site is live at https://…github.io/oint-obrazovka/**. Tuto adresu si zapište, budete ji zadávat do televize.

### 3.5 Pozdější změny (např. vložení adres tabulky)

1. V repozitáři klikněte na soubor `config.js`.
2. Vpravo nahoře klikněte na ikonu tužky (**Edit this file**).
3. Upravte, co je potřeba (jen text mezi uvozovkami nebo čísla).
4. Klikněte na zelené **Commit changes…** a v okně znovu **Commit changes**.
5. Televize si novou verzi načte sama nejpozději ve 3:00 v noci. Pokud to chcete hned, televizi vypněte a zapněte.

---

## 4. Nastavení televize – stránka jako „aplikace“ přes prohlížeč, zdarma

Televize Thomson běží na Android TV / Google TV. Stránka se v ní otevře v prohlížeči **Fully Kiosk Browser**. Jeho bezplatná verze stačí: ukáže jednu stránku přes celou obrazovku jako aplikaci, spustí se po zapnutí televize a nenechá obrazovku zhasnout. Placenou licenci PLUS **nepotřebujete**, žádnou funkci z ní nepoužíváme.

> Přesné názvy položek v menu televize se liší podle modelu a verze systému. Kde si nejste jistí, hledejte podle začátku slova. **Toto si ověřte** přímo na televizi.

### 4.1 Instalace

1. V televizi otevřete **Google Play** a vyhledejte `Fully Kiosk Browser`. Instalace je zdarma.
2. Pokud ho tam pro televizi nenajdete: z Google Play nainstalujte bezplatnou aplikaci **Downloader**, v ní zadejte adresu `fully-kiosk.com`, stáhněte verzi pro Android (APK) a nainstalujte ji. Televize si vyžádá povolení „Instalovat neznámé aplikace“ pro Downloader.
3. Spusťte **Fully Kiosk Browser**.

### 4.2 Úvodní adresa

1. Při prvním spuštění se Fully zeptá na **Start URL**. Zadejte adresu stránky: `https://119119debug.github.io/oint-obrazovka/`
2. Později se dá změnit: otevřete menu Fully (na ovladači dlouze podržte **Zpět**, nebo šipka doleva a OK) → **Settings** → **Web Content Settings** → **Start URL**.

### 4.3 Obrazovka stále zapnutá

1. Ve Fully: **Settings** → **Device Management** → zapněte **Keep Screen On**.
2. V nastavení televize vypněte spořič a automatické vypnutí: **Nastavení → Systém → Napájení a energie** (EN: *Settings → System → Power & Energy*):
   - **Spořič obrazovky / Ambient mode** (EN: *Screen saver*): Vypnuto / Nikdy.
   - **Automatické vypnutí / Vypnout při nečinnosti** (EN: *Auto sleep / Turn off display*): Nikdy.

   O to, aby se obrazovka mimo pracovní dobu nevypalovala, se stará noční režim stránky (je téměř celá černá a hodiny se pomalu posouvají).

### 4.4 Spuštění po zapnutí televize

1. Ve Fully: **Settings** → **Device Management** → zapněte **Launch on Boot**.
2. Televizi vypněte a zapněte a zkontrolujte, že se stránka spustí sama.

### 4.5 Doporučená další nastavení ve Fully

- **Web Content Settings** → **Autoreload on Network Reconnect**: zapnout (po výpadku Wi-Fi se stránka obnoví).
- **Toolbars & Appearance** → **Show Status Bar** a **Show Navigation Bar**: vypnout (čistá celá obrazovka).
- **Web Zoom and Scaling** → **Enable Zoom**: vypnout. Stránka se velikosti televize přizpůsobí sama.

### 4.6 Jako „aplikace“ i na počítači nebo mobilu

Stránka má vlastní ikonu a umí se spustit přes celou obrazovku. V Chromu nebo Edge ji otevřete a v menu (tři tečky) zvolte **Přidat na plochu** / **Nainstalovat aplikaci**. Klávesa **F11** přepne prohlížeč na celou obrazovku.

---

## 5. Nastavení v `config.js`

| Nastavení | Co dělá | Výchozí |
|---|---|---|
| `birthdaysCsv`, `eventsCsv` | Adresy listů tabulky (krok 2) | prázdné = ukázková data |
| `workHours.days` | Pracovní dny (1 = pondělí … 7 = neděle) | `[1, 2, 3, 4, 5]` |
| `workHours.start`, `end` | Začátek a konec pracovní doby | `08:00`, `16:00` |
| `nightOnHolidays` | Noční režim i o státních svátcích | `true` |
| `maxEvents` | Nejvýš kolik akcí ukázat (dlouhé názvy zaberou víc místa, proto jich může být i méně) | `5` |
| `maxBirthdays`, `maxHolidays` | Kolik narozenin a svátků | `3` |
| `refreshSheetsMinutes` | Jak často číst tabulku | `10` |
| `refreshWeatherMinutes` | Jak často číst počasí | `30` |
| `reloadAt` | Kdy se stránka denně sama obnoví | `03:00` |

---

## 6. Testování (kontrola na počítači)

Za adresu stránky se dá přidat:

| Přidat za adresu | Co udělá |
|---|---|
| `?date=2026-12-24` | Tváří se, že je jiný den |
| `?time=20:00` | Tváří se, že je jiný čas |
| `?date=2026-12-15&time=10:30` | Obojí najednou |
| `?night=1` | Vynutí noční režim |
| `?night=0` | Vypne noční režim (aby šla obrazovka zkontrolovat i večer) |

Příklad: `https://119119debug.github.io/oint-obrazovka/?date=2026-12-28&time=10:00` ukáže den, kdy má narozeniny Ivana Dubcová.

Počasí je vždy skutečné (aktuální), simulované datum ho nemění.

Na počítači lze stránku spustit i z této složky: `node .dev/server.js` a pak otevřít `http://localhost:4180`.

---

## 7. Když něco nefunguje

- **Vpravo dole je malý červený vykřičník**: nepodařilo se načíst tabulku nebo počasí (např. výpadek internetu). Obrazovka dál ukazuje naposledy načtená data a sama to zkouší znovu. Když se spojení obnoví, ikonka zmizí.
- **Pořád jsou tam ukázkové (smyšlené) akce**: v `config.js` chybí adresy tabulky (krok 2 a 3.5).
- **Akce se nezobrazuje**: zkontrolujte datum, jestli není v minulosti a jestli je vyplněný Název. Zobrazí se jen tolik akcí, kolik se vejde.
- **Změna v tabulce se neprojevila**: počkejte asi 15 minut; zkontrolujte, že je zapnuté „Po provedení změn automaticky znovu publikovat“ (krok 2.8).

---

## Zdroje údajů

- **Jmeniny**: český občanský kalendář podle cs.wikipedia.org, článek „Jmeniny v Česku“ (staženo 7. 12. 2026). U každého dne je hlavní jméno. 1. 1., 1. 5., 8. 5., 6. 7. a 25. 12. mají místo jména svátek.
- **Státní svátky ČR**: podle zákona č. 245/2000 Sb.; Velikonoce se počítají algoritmem pro každý rok.
- **Počasí**: [Open-Meteo](https://open-meteo.com) (bez klíče), Brno 49.1951 N, 16.6068 E.
