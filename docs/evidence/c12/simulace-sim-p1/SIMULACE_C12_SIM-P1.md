# ⚠ SIMULACE – nejde o skutečný experiment C12 ⚠

> **Tento záznam NENÍ výsledkem C12 a nesmí se jako výsledek C12 odevzdat ani citovat.**
> Účastník **SIM-P1 je vymyšlená osoba**. Jeho slova, váhání, chyby a časy trvání napsal tým (s pomocí AI) jako
> **předpověď**, jak by se mohl chovat běžný, technicky nepříliš zdatný uživatel. Žádný člověk mimo tým se
> experimentu neúčastnil. Skutečné formuláře C11 v `docs/evidence-and-evolution.md` (oddíl „C11 - Plán validace“)
> zůstávají `NOT RUN`.
>
> **K čemu slouží:** suchá zkouška (dry run) protokolu A + otázek B na běžící aplikaci a **seznam předpovězených
> problémů**, na které se má tým při skutečném C12 dívat. Skutečný C12 se provede s reálným člověkem mimo tým
> a zapíše se do formulářů C11, ne sem.

## Co je v tomto záznamu skutečné a co vymyšlené

| Část | Skutečné / vymyšlené | Kde je doklad |
|---|---|---|
| Běžící aplikace, verze, testovací data (fixture) | **Skutečné** – spuštěno 2026-12-03 v 08:40 (Praha) | [`01_fixture_sheet.txt`](01_fixture_sheet.txt), [`06_api_server.log`](06_api_server.log) |
| Kroky v UI (kliknutí, výběr sedadel) | **Provedl skript** ([`sim_ui_driver.js`](sim_ui_driver.js)), ne člověk; pořadí kroků odpovídá simulovanému chování | [`02_a1_ui_run.log`](02_a1_ui_run.log), [`screenshots/`](screenshots/) |
| Hlášky aplikace (doslova), HTTP kódy, `detail` | **Skutečné** výstupy aplikace z tohoto běhu | logy 02, 03, snímky |
| Volání API v A2 | **Skutečná** volání (curl) – ta, která by SIM-P1 odeslal ve Swagger UI | [`03_a2_api_calls.log`](03_a2_api_calls.log) |
| Readback (stav, `confirmed_at`, sedadla) | **Skutečný** – `c11_readback.py` | [`04_a1_readback.txt`](04_a1_readback.txt), [`05_final_readback.txt`](05_final_readback.txt) |
| Osoba SIM-P1, její výroky, váhání, časy trvání, pomoc moderátora, odpovědi na otázky B | **VYMYŠLENÉ (simulace)** | jen tento dokument, označeno *[SIM]* |
| Předpovězené problémy | **Odhad** opřený o skutečné UI/API a nápovědu (odkazy na kód) | oddíl 4 |

Pozor na časy: skript proběhl během sekund (08:40:41–08:42:22). **Délky úloh v minutách jsou vymyšlené**
(jak dlouho by to trvalo člověku); systémová časová razítka v logu jsou skutečná a s nimi se nesčítají.

---

## 1. Metoda a otázka

**Vybraná kombinace: A (obě pozorované úlohy A1 + A2) + pět otevřených otázek z B jako závěrečný rozhovor.**

- **Validační otázka (z C11, metoda A):** Dokáže člověk, který náš systém nezná, bez technické nápovědy (A1)
  zajistit si místa jako divák a (A2) vyřídit VIP žádost jako pokladní – a správně poznat, zda je výsledek závazný?
- **Zdůvodnění:**
  - Běžný netechnický uživatel nejlépe odpovídá cílové roli **divák**; A1 přímo měří hlavní tvrzení produktu
    („divák si na webu zajistí místa“), funkci, kterou deklarujeme jako dokončenou (rezervace v UI, v0.4).
  - A2 (pokladna přes Swagger UI) u netechnického člověka ukáže, zda je „rozhraní pro obsluhu“ použitelné
    bez vývojářských znalostí – to je naše nejslabší místo (UI pro pokladnu neexistuje).
  - A má jasný oracle (readback), takže tvrzení „hotovo“ lze nezávisle ověřit. Otázky B doplní, **co uživatel
    od „zajištěných míst“ očekává** (číslo rezervace, e-mail, zrušení) – to A samo nezachytí.
  - C a D nebyly vybrány: C vyžaduje roli vedoucího provozu (netechnický divák ji nepřevezme věrohodně),
    D je 20minutová směna pokladní přes Swagger – pro tohoto účastníka by po neúspěchu A2 nepřinesla nic nového.
- **Připravený protokol:** [`docs/evidence-and-evolution.md`, „C11 - Plán validace“](../../../evidence-and-evolution.md#c11---plán-validace),
  oddíly A a B; data `c11_fixture.py`, readback `c11_readback.py`.

**Změny protokolu (zapsané před provedením):**

1. Pořadí A2 → A1 (plán to dovoluje): A2 musí začít do 10 min po fixture, aby F-PEND nevypršela.
2. Účastník není student jiného týmu (jak předpokládá plán C11), ale **netechnický uživatel** – podle zadání
   simulace. U skutečného C12 musí tým rozhodnout, kterého účastníka použije (viz oddíl 5).
3. Z metody B se použije jen pět otázek po A; sondu B nahrazuje úloha A1 (stejná činnost, jiný účet se nevytváří).
4. Swagger UI se v kontejneru nenačetlo (stránka `/docs` je bílá – stahuje skripty z `cdn.jsdelivr.net`, síť
   kontejneru je omezená; snímek `a2-01-swagger.png`). Kroky A2 proto byly odeslány jako stejná HTTP volání přes
   `curl`. Na notebooku s internetem se Swagger UI načte – **bez internetu ale ne** (viz problém P9).

## 2. Provedení

| Položka | Údaj |
|---|---|
| Datum | 2026-12-03, 08:40–08:42 (Europe/Prague) – běh aplikace a skriptů |
| Testovaný commit | `a1a84a3` (větev `C1011`, C11 plán) = produkt `dd06e8a` + `2cac974`; tento záznam je na větvi `C12` |
| Prostředí | Linux kontejner, Python 3.13, Node 22; API `uvicorn cinema.main:app --port 8000`, `CINEMA_DB=validation.sqlite3` (nová DB, reset podle plánu); UI `npm run dev` (Vite, :5173); headless Chromium 1280×860, `cs-CZ` |
| Data | fixture: promítání id 5 *Pulp Fiction: Historky z podsvětí*, sobota 5. 12. 2026 21:30, Hall 1; F-PEND = rezervace **1478** (J3, J4, `PENDING_APPROVAL`, `pending_until` 09:10:41); F-CONF = 1479 (I1, I2, `CONFIRMED`); pokladna `user_id=7` |
| Účastník | **SIM-P1 – fiktivní** *[SIM]*: dospělý, nepracuje v IT, na internetu nakupuje občas, lístky do kina kupuje spíš na pokladně, anglicky jen základy. Proxy diváka (A1) a „proxy proxy“ pokladní (A2). Souhlas: nevztahuje se (neexistuje). |
| Role týmu | moderátor, zapisovatel, operátor (readback) – v simulaci jen předpokládány |
| Karty | karta A1 a A2 z plánu C11, místa `«…»` doplněna z fixture listu (film, „sobota 5. 12. 2026 ve 21:30“, číslo žádosti 1478) |

## 3. Výsledky

### Formulář A – SIMULACE (SIM-P1), commit `a1a84a3`

| Úloha | Čas / pozorované akce *[SIM, kroky skutečně provedeny skriptem]* | Chyby a hlášky (doslova, **skutečné**) | Nápověda *[SIM]* | Co si účastník myslí *[SIM]* | Skutečný readback | Interpretace podle kritérií |
|---|---|---|---|---|---|---|
| A2 (pokladna) | *~13 min.* Otevře `/docs`, dlouho čte anglický seznam (zastavení ~2 min). Zkusí „Confirm Reservation“ („potvrdit = schválit“), vyplní 1478, Execute. Pak najde „Decide Reservation“, do těla napíše `approve` podle README, Execute. Nerozumí „X-User-Id header“, zastavení ~3 min, ve 11. min požádá o pomoc. Po pomoci se přihlásí přes „Login“, zkopíruje `user_id` 7 do pole `x-user-id` a znovu odešle. | `{"detail":"Cannot confirm a PENDING_APPROVAL reservation"}` **409**; `{"detail":"Log in first: send the X-User-Id header"}` **401**; login `{"user_id":7,…,"role":"BOX_OFFICE"}` 200; `{"reservation_id":1478,"state":"CONFIRMED"}` **200** | Ano, **navádějící** (11. min): „Nejdřív se přihlaste v části Login a číslo, které dostanete, napište do pole x-user-id.“ | „Teď to snad prošlo, píše to CONFIRMED. Ale bez vás bych to nedala/nedal, já nevím, co je header.“ | 1478 `CONFIRMED`, `confirmed_at` 08:41:09 < `pending_until` 09:10:41, J3 a J4 `occupied=True` | Stav splňuje podmínky, ale úspěch byl dosažen **s navádějící pomocí** → podle předem daného kritéria **A2 = NEÚSPĚCH**. |
| A1 (divák) | *~6 min.* Přihlášení: vyplní e-mail, nad polem „Heslo“ váhá (~40 s), přečte poznámku pod formulářem a napíše cokoli. Najde film v seznamu (3 filmy), klikne; nevšimne si nápovědy vlevo („Vyber zvýrazněný den…“), ~50 s hledá, pak klikne na zvýrazněnou sobotu 5. Zvolí 21:30. Vybere E2 + E3 („uprostřed“), tlačítko je šedé, přečte hlášku, ~1 min zkouší, nakonec zruší výběr a vezme C4 + C5. Klikne „Rezervovat (2)“, pak „Hotovo“. | `Tento výběr by nechal osamocené volné sedadlo v řadě E - uprav výběr, než budeš moct rezervovat.` (tlačítko `Rezervovat (2)` neaktivní); `Rezervace potvrzena (2 sedadla).` | Ne. (Otázku „jaké heslo?“ moderátor odkázal zpět na kartu – nezapočítává se.) | „Mám to, napsalo to potvrzeno. Jenom nevím, kde to teď uvidím – přijde mi nějaký e-mail nebo lístek?“ | `ucastnik-a@example.test` (id 9): 1 rezervace **1480** `CONFIRMED`, C4 + C5 (jedna řada, po sobě), obě `occupied=True` | **A1 = ÚSPĚCH** podle kritérií. Účastník ale nemá číslo rezervace ani místo, kde rezervaci znovu najde (viz P5). |

Snímky (skutečné): [přihlášení](screenshots/a1-01-login.png), [seznam filmů](screenshots/a1-02-home.png),
[den a časy](screenshots/a1-04-day.png), [mapa sálu](screenshots/a1-05-seatmap.png),
[hláška o osamoceném sedadle](screenshots/a1-06-orphan.png), [potvrzení](screenshots/a1-08-result.png),
[Swagger bez internetu](screenshots/a2-01-swagger.png).

Kontrola po úlohách (skutečná, [`05_final_readback.txt`](05_final_readback.txt)): F-CONF 1479 se nezměnila
(`CONFIRMED`, I1, I2); v promítání nevznikla žádná jiná rezervace účastníka.

### Formulář B (jen pět otázek) – SIMULACE, všechny výroky *[SIM]*

| Otázka | Doslovný výrok *[SIM]* | Očekávání, které z něj plyne | Co produkt skutečně dělá | Rozpor |
|---|---|---|---|---|
| Q1 jak naposledy | „Koupila jsem lístky na webu kina, zaplatila kartou a přišel mi e-mail s QR kódem.“ | rezervace = platba + doklad do e-mailu | platba ani e-mail neexistují; jen hláška a (pokud povolí) notifikace prohlížeče | ano |
| Q2 podle čeho poznám | „Až mám v ruce ten e-mail nebo číslo rezervace.“ | číslo rezervace jako doklad | UI číslo rezervace neukáže (id 1480 zná jen API) | ano |
| Q3 co potřebuji do představení | „Vědět, kde to najdu, a když něco, tak to zrušit.“ | přehled vlastních rezervací, zrušení | UI nemá přehled ani zrušení (API ano) | ano |
| Q4 místa, o kterých rozhoduje obsluha | „To bych chtěla vědět předem, ne až po kliknutí. A dlouho čekat nechci.“ | VIP místa označená předem, rychlé rozhodnutí | řada J není v mapě odlišena; žádost čeká max. 30 min | ano |
| Q5 kdy bych to vzdala | „Když by mi to pořád něco nedovolilo a nevěděla bych proč. Tak bych zavolala do kina.“ | srozumitelné důvody odmítnutí | hláška o osamoceném sedadle důvod uvádí; chybové `detail` z API jsou anglicky | částečně |

## 4. Zjištění – předpovězené problémy a co je snadné

Odhady vycházejí ze skutečného UI a API (odkazy na kód). **Žádný z nich zatím nebyl pozorován u skutečného člověka**;
jsou to hypotézy, které má skutečný C12 potvrdit nebo vyvrátit.

**Co bude pravděpodobně snadné**

- Rezervace jedním tlačítkem: po výběru míst stačí „Rezervovat (2)“ – žádný další krok (`seat-map-modal.tsx:89-112`).
- Mapa sálu: legenda Volné / Zabrané / Vybrané, čísla sloupců nahoře, písmena řad vlevo (`seat-map-modal.tsx:149-151`).
- Jasná česká zpráva o výsledku: „Rezervace potvrzena (2 sedadla).“ (`seat-map-modal.tsx:119`).
- Kalendář zvýrazní dny, kdy film běží (snímek `a1-04-day.png`); jen 3 filmy, seznam je krátký.

**Kde bude pravděpodobně váhat nebo selhávat**

| # | Problém | Doklad v produktu | Dopad / na co se dívat při skutečném C12 |
|---|---|---|---|
| P1 | Pole „Heslo“ je povinné, i když se heslo nekontroluje; zástupný text `••••••••` vypadá, jako by heslo bylo vyplněné. Prázdné pole zastaví odeslání hláškou prohlížeče. | `login-page.tsx:71-83`; ověřeno: jen e-mail → zůstane na `/login`, „Please fill out this field.“ (`02_a1_ui_run.log`) | zastavení na přihlášení, otázka „jaké heslo?“ |
| P2 | Po kliknutí na film se nápověda „Vyber zvýrazněný den v kalendáři…“ objeví **vlevo pod kalendářem**, zatímco uživatel kouká vpravo na seznam. | `home-page.tsx:88` | čas od výběru filmu ke kliknutí na den |
| P3 | Pravidlo osamoceného sedadla: tlačítko zešedne a hláška říká *co*, ale ne *které* sedadlo zůstane osamocené. Uživatel neví, jak výběr opravit. | `seat-map-modal.tsx:121`, snímek `a1-06-orphan.png` | počet pokusů o výběr, zda to vzdá nebo vybere jinou řadu |
| P4 | **VIP řada J není v mapě odlišena.** Netechnický uživatel klidně vybere poslední řadu („vzadu je nejlíp vidět“), dostane `PENDING_APPROVAL` a hláška o čekání na pokladnu má stejnou barvu jako úspěch (`text-brand`); může prohlásit „hotovo“, i když místa jistá nemá. | `seat-map-modal.tsx:118`, `:206-210` (barva podle `reserved`, ne podle stavu) | **klíčové pro kritérium A1** – zda účastník rozpozná, že má jen žádost |
| P5 | Po „Hotovo“ uživatel nemá číslo rezervace, přehled ani zrušení; neví, kde rezervaci znovu najde. | `seat-map-modal.tsx:216-226`; UI nemá stránku rezervací | výrok o jistotě, otázky na e-mail/lístek |
| P6 | Notifikace jen v prohlížeči a jen po kliknutí na zvonek a povolení; bez toho uživatel nic nedostane. | `notification-toggle.tsx` | zda si zvonku všimne; zda očekává e-mail |
| P7 | Swagger UI a README jsou **anglicky**, endpointy technické („Decide Reservation“, „x-user-id“). | `/openapi.json`, README tabulka endpointů | A2/D: zastavení, čtení README, pomoc |
| P8 | „Confirm“ ≠ „schválit“: pokladní zkusí `/confirm` a dostane anglické `409 Cannot confirm a PENDING_APPROVAL reservation`. Bez přihlášení `/decision` vrátí `401 Log in first: send the X-User-Id header`. | `03_a2_api_calls.log` (skutečné odpovědi) | které endpointy zkouší, zda rozumí 401/409 |
| P9 | Swagger UI potřebuje internet (skripty z `cdn.jsdelivr.net`); bez sítě je `/docs` bílá stránka. | snímek `a2-01-swagger.png`, HTML `/docs` | **před sezením ověřit síť**, jinak A2/D nelze provést |
| P10 | Neformální tykání („Přihlaš se“, „uprav výběr“) a smíšený jazyk („Cinema Reservations“, „Hall 1“). | `login-page.tsx`, fixture list | spíš drobnost; zapsat, pokud účastník zmíní |

**Které tvrzení to podporuje / zpochybňuje (předpověď):**

- *Podporuje (A1):* „Divák si na webu zajistí místa v běžné řadě.“ Skutečný běh skončil `CONFIRMED` se sedadly obsazenými.
- *Zpochybňuje (A1/B):* „Divák pozná, zda je výsledek závazný.“ – riziko P4 (řada J) a P5 (žádný doklad).
- *Zpochybňuje (A2):* „Pokladna vyřídí VIP žádost s běžnou dokumentací.“ – pro netechnického uživatele
  v simulaci jen s navádějící pomocí. Produkt sám (API) funguje správně: `CONFIRMED` před `pending_until`.

## 5. Rozhodnutí (pro přípravu skutečného C12)

| Co | Rozhodnutí | Proč |
|---|---|---|
| Protokol A + otázky B | **Ponechat**, vhodná kombinace pro netechnického diváka | suchá zkouška prošla celá; readback funguje |
| Výběr účastníka | **Rozhodnout před C12:** student jiného týmu (plán C11) vs. netechnický člověk. Pro A2/D je student realističtější proxy, pro A1 netechnický člověk. Možnost: A1 + B s netechnickým, A2 se studentem. | simulace předpovídá, že netechnický účastník A2 bez pomoci nezvládne |
| Před sezením | Ověřit internet (Swagger CDN, P9); u A1 nastavit češtinu prohlížeče; zvonek nechat ve výchozím stavu; zapisovatel si připraví kolonky pro P1–P8 | jinak ztráta úlohy nebo nesrovnatelné záznamy |
| Sledovat zvlášť | zda účastník v A1 sáhne po řadě J a co pak řekne (P4) | rozhoduje o kritériu „pozná závaznost“ |
| Produkt (po C12, ne před ním) | Kandidáti na změnu, **neimplementováno**: označit VIP řadu v mapě, odlišit barvu hlášky „čeká na schválení“, ukázat číslo rezervace, odstranit povinné heslo. Měnit až po skutečném C12, jinak se netestuje verze z plánu. | C12 má validovat identifikovanou verzi `a1a84a3` |

## 6. Omezení

- **Účastník neexistuje.** Nic z tohoto záznamu nevypovídá o skutečném uživateli; výroky, časy a pomoc jsou odhad.
  Nelze z něj vyvodit, že produkt je nebo není použitelný.
- Kroky v UI provedl skript, který „ví“, kam kliknout; skutečné hledání, chyby myši a čtení textu neproběhly.
- Swagger UI se v prostředí nenačetlo, A2 proběhla jako ekvivalentní HTTP volání – vzhled Swagger UI nebyl ověřen.
- Jeden běh, jedno promítání, náhodná demo data; žádný souběh, žádné vypršení žádosti (30 min) ani začátek promítání.
- Předpovězené problémy P1–P10 jsou hypotézy podložené kódem, ne pozorování.

## 7. Jak to zopakovat jako suchou zkoušku

```bash
# reset (plán C11): zastavit API, smazat validation.sqlite3*, pak
CINEMA_DB=validation.sqlite3 ./.venv/bin/uvicorn cinema.main:app --app-dir src --port 8000 &
npm --prefix src/frontend run dev &
./.venv/bin/python docs/evidence/c11/c11_fixture.py --base http://127.0.0.1:8000     # fixture list
# A2 do 10 min po fixture; po výroku „hotovo“:
./.venv/bin/python docs/evidence/c11/c11_readback.py reservation <F-PEND>
./.venv/bin/python docs/evidence/c11/c11_readback.py user ucastnik-a@example.test
```

`sim_ui_driver.js` má film, den, čas a sedadla napevno podle tohoto běhu; při jiném fixture je upravte.
Skutečný C12 se zapisuje do formulářů C11, s kódem účastníka **P1** (skutečný člověk), ne SIM-P1.
