# Training schema

Een progressive web app om je trainingsweken te plannen en af te vinken. Iedereen maakt zijn eigen setup. Zonder aanmelden blijven alle gegevens op het eigen toestel; na aanmelden met Google worden ze via Firebase gesynchroniseerd tussen je toestellen.

**Openen:** https://kvriesacker.github.io/training/

## Installeren op je telefoon

- **iPhone (Safari):** open de link, tik op Deel → *Zet op beginscherm*.
- **Android (Chrome):** open de link, tik op ⋮ → *App installeren* of *Toevoegen aan startscherm*.

Na de eerste keer openen werkt de app ook offline.

## Wat kan je doen

- **Schema:** weken toevoegen (met echte data), trainingen per dag afvinken, dagen overslaan, extra trainingen toevoegen met de +.
- **Fitness:** per toestel sets afvinken, gewicht staat al ingevuld (uit de set, de oefening of 10 kg), en aanduiden hoe het ging (eenvoudig, middelmatig, zwaar). Na de laatste set verschijnt een popup: eenvoudig gaat een stap omhoog, zwaar een stap omlaag (stap per oefening instelbaar, standaard 5 kg), met de keuze om komende geplande trainingen mee aan te passen.
- **Weekindelingen:** meerdere sjablonen (normale week, herstelweek, intensieve week…). Bij *+ Week* kies je er één; nog niet gestarte weken kan je opnieuw opbouwen of verwijderen.
- **Activiteiten:** lopen, fietsen, spinning, badminton, zwemmen, oefeningen thuis… Optioneel met beschrijving, herstelweek-variant en uitleg, en een **schema over weken**: kies dagen, startwaarde, opbouw per week en maximum (km of minuten); herstelweken gaan automatisch lager, en elke week kan je zelf aanpassen of een notitie geven.
- **Oefeningen & sets:** de fitnesstoestellen staan er al in; maak sets zoals *Fitness kort* en *Fitness lang*, met eigen volgorde en eigen sets/herhalingen/kg per set.
- **Instellingen:** om de hoeveel weken een herstelweek wordt voorgesteld, back-up downloaden en terugzetten.

Verwijderde oefeningen, sets, activiteiten en indelingen komen in een aparte lijst en kunnen teruggezet worden.

## Synchronisatie met Firebase instellen (eenmalig)

1. Ga naar https://console.firebase.google.com en maak een project aan (Google Analytics mag uit). Het gratis Spark-plan volstaat.
2. **Web-app toevoegen:** Projectoverzicht → icoon `</>` → geef een naam → *Register app*. Kopieer het `firebaseConfig`-object en plak het in `firebase-config.js` in plaats van `null`.
3. **Aanmelden:** Build → *Authentication* → *Get started* → *Sign-in method* → **Google** inschakelen.
4. **Domein toelaten:** Authentication → *Settings* → *Authorized domains* → voeg `kvriesacker.github.io` toe.
5. **Database:** Build → *Firestore Database* → *Create database* (locatie bv. `eur3` of `europe-west1`) → start in *production mode*.
6. **Regels:** Firestore → *Rules* → plak de inhoud van [`firestore.rules`](firestore.rules) → *Publish*. Zo kan iedereen enkel zijn eigen gegevens lezen en schrijven.

Daarna verschijnt bij *Instellingen → Account en synchronisatie* de knop **Aanmelden met Google**. Elke gebruiker heeft één document `users/{uid}` met zijn volledige setup. Offline wijzigingen worden gesynchroniseerd zodra er weer verbinding is. Zijn er op een toestel én in de cloud wijzigingen sinds de vorige synchronisatie, dan vraagt de app welke versie je wil houden.

## Ontwikkeling

Gewone statische bestanden, geen build-stap: `index.html`, `styles.css`, `app.js`, `stats.js`, `cal.js`, `demo.js`, `sync.js`, `sw.js`, `manifest.webmanifest`. De Firebase SDK staat in `vendor/firebase/`.
Pas bij elke wijziging `VERSION` in `sw.js` aan, zodat geïnstalleerde apps de nieuwe versie ophalen.

## Spierfiguren
`muscles.js` bevat een eigen anatomische tekening (voor- en achterkant). Per oefening staan hoofdspieren (`pm`) en hulpspieren (`sm`); die worden bij nieuwe of bestaande oefeningen automatisch ingevuld op basis van de naam en zijn aan te passen op de pagina Oefeningen. Traint een oefening alleen benen of alleen bovenlichaam, dan zoomt de figuur daarop in.

Bij Instellingen kies je Man of Vrouw (`S.sex`, leeg = man). De vrouwelijke figuur gebruikt dezelfde spieren: `muscles.js` verschuift de tekenpunten (schouders, taille, heupen, armen) en voegt haar toe via `MF.sex`.

## Focusmodus fitness
Op de dag staat bij een fitnesstraining een knop Start training. Die opent een volledig scherm met één oefening tegelijk: genummerde bolletjes bovenaan om te springen, een lijst via de titel, vegen of Vorige/Volgende, gewicht met − en +, grote setknoppen, een rusttimer van 60 seconden en na de laatste set de beoordeling. Na het afronden volgt het overzicht met spierfiguur.

## Set samenstellen op spieren
Op de pagina Sets (knop Samenstellen) en in de popup Oefeningen toevoegen (knop Kies op spier) duid je spieren aan door op de figuur te tikken of via Alle spiergroepen. De app stelt oefeningen voor: eerst uit je eigen lijst, aangevuld met bekende toestellen en oefeningen (gemarkeerd als nieuw) die bij het bewaren ook bij je oefeningen komen.

## Statistieken
`stats.js` toont je gegevens per periode (4 weken, 3 maanden, jaar, alles) en per onderdeel: overzicht, fitness (per spier, per oefening, per training) en elke activiteit (afstand, tijd, tempo, hartslag). Grafieken zijn eigen SVG en werken offline.

- Na het afvinken van een activiteit vraagt de app je afstand en tijd, of enkel je tijd. Per activiteit in te stellen bij Gegevens na afloop. Opslag: `S.log[taak] = {a, km, s, hr, note}`.
- Van elke fitnesstraining bewaart de app per oefening het gebruikte gewicht, de herhalingen en het aantal sets in `S.hist`. Zo veranderen oude trainingen niet als je later een set of standaardgewicht aanpast.
- Extra sets tijdens een training staan in `S.xs[training][oefening]` en tellen mee in de statistieken als je ze aftikt. Niet gedane extra sets verdwijnen als je de training sluit.
- Gewicht en herhalingen per set: `S.ps[training][oefening] = [[kg, herhalingen], …]` (0 = bewust alle sets gelijk). Als standaard staat dezelfde lijst als `ps` in de set of bij de oefening. In `S.hist` komt dan een vierde element met de sets erbij; het eerste element is het zwaarste gewicht.
- Kg verplaatst = gewicht × herhalingen × sets. Hulpspieren tellen voor een halve set.

## Kalender, sportclubs en Google Agenda
`cal.js` bevat de pagina Kalender en beslist of een training kan op een dag.

- Eigen periodes: `S.cal = [{id, n, a, b, x, r}]` (begin, einde, `x` = kan dan niet trainen, `r` = '' / 'w' elke week / 'y' elk jaar).
- Sportclubs: `S.clubs = [{id, n, wk, hol, ex}]` (vaste sluitingsdagen ma–zo, Belgische feestdagen, uitzonderingen met `o` = toch open). Een activiteit verwijst met `club` naar een sportclub, fitness via `S.gym.club`. Meerdere activiteiten kunnen in dezelfde club zijn.
- Bij het toevoegen van een week of training, op Weken en op Vandaag zie je wat niet kan. Weggelaten trainingen komen in `S.rmTasks` en kunnen teruggezet worden. `S.cfok` onthoudt wat je bewust laat staan.
- Google Agenda wordt alleen gelezen (`calendar.events.readonly` en `calendar.calendarlist.readonly`), van één maand terug tot een jaar vooruit. De afspraken staan enkel op het toestel (`training-gcal`), niet in Firestore. Vernieuwen gebeurt met een knop, want de toegang van Google vervalt na een uur.
- Eenmalig nodig in Google Cloud: de Google Calendar API aanzetten voor het project. Blokkeert Google de app, zet bij Google Auth Platform > Doelgroep de status op Testen en voeg de gebruikers toe als testgebruiker.

## Werkmodus en testmodus
Instellingen > Modus. Werkmodus gebruikt `training-v1`. Testmodus gebruikt een aparte kopie (`training-demo`), gemaakt door `demo.js` met 130 verzonnen weken voor de eigen weken; synchroniseren staat daar stil. Beide blijven bestaan bij het wisselen. Wat in testmodus op de eigen weken is afgevinkt, kan bij het terugkeren meegenomen worden naar werkmodus (`DEMOX.fresh` en `DEMOX.take`).

## Lichaamsdelen tijdens de training
De lijst bovenaan het trainingsscherm groepeert oefeningen per lichaamsdeel (`REG` in `app.js`) op basis van de hoofdspieren. Elk lichaamsdeel heeft een vaste kleur (`--r-…` in `styles.css`); een oefening kan er meer dan één hebben.

## Activiteiten met timer
Op Vandaag hebben activiteiten Start en Afvinken. De lopende timer staat in `S.run = {w, i, tid, id, act, t0, acc}` (`t0` = 0 bij pauze) en loopt door na herladen. Stop vinkt af, bewaart de tijd in `S.log` en opent de popup voor afstand en tijd.

## Vaste uren
Een activiteit kan per weekdag een begin- en einduur hebben: `a.tm = {3: ['20:00', '22:00']}` (0 = maandag). `S.tmo[taak]` is een ander uur voor één keer (0 = geen uur). De app toont het uur op Vandaag, Weken, Kalender en in de weekindeling, en meldt een afspraak uit de kalender op hetzelfde moment.

## Thema's
Drie thema's (`S.theme`: ocean, forest, berry), elk in licht, donker of automatisch (`S.mode`: light, dark, auto). De kleuren staan bovenaan in `styles.css` als `light-dark(…)`; `data-scheme` zet `color-scheme`. Oude keuzes worden omgezet in `fixTheme()`.
