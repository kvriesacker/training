# Trainingsschema

Een progressive web app om je trainingsweken te plannen en af te vinken. Iedereen maakt zijn eigen setup; alle gegevens blijven op het eigen toestel (localStorage).

**Openen:** https://kvriesacker.github.io/training/

## Installeren op je telefoon

- **iPhone (Safari):** open de link, tik op Deel → *Zet op beginscherm*.
- **Android (Chrome):** open de link, tik op ⋮ → *App installeren* of *Toevoegen aan startscherm*.

Na de eerste keer openen werkt de app ook offline.

## Wat kan je doen

- **Schema:** weken toevoegen (met echte data), trainingen per dag afvinken, dagen overslaan, extra trainingen toevoegen met de +.
- **Fitness:** per toestel sets afvinken, gewicht invullen (met *Vorige*), en aanduiden hoe het ging (eenvoudig, middelmatig, zwaar).
- **Weekindelingen:** meerdere sjablonen (normale week, herstelweek, intensieve week…). Bij *+ Week* kies je er één; nog niet gestarte weken kan je opnieuw opbouwen of verwijderen.
- **Activiteiten:** lopen, fietsen, spinning, badminton, zwemmen, oefeningen thuis… met beschrijving, herstelweek-variant en uitleg.
- **Oefeningen & sets:** de fitnesstoestellen staan er al in; maak sets zoals *Fitness kort* en *Fitness lang*, met eigen volgorde en eigen sets/herhalingen/kg per set.
- **Instellingen:** om de hoeveel weken een herstelweek wordt voorgesteld, back-up downloaden en terugzetten.

Verwijderde oefeningen, sets, activiteiten en indelingen komen in een aparte lijst en kunnen teruggezet worden.

## Ontwikkeling

Gewone statische bestanden, geen build-stap: `index.html`, `styles.css`, `app.js`, `sw.js`, `manifest.webmanifest`.
Pas bij elke wijziging `VERSION` in `sw.js` aan, zodat geïnstalleerde apps de nieuwe versie ophalen.
