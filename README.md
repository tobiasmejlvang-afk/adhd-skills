# Pusterum

[Åbn Pusterum](https://tobiasmejlvang-afk.github.io/adhd-skills/)

Pusterum er en dansk webapp til unge og voksne, der gerne vil have noget at lave med fingrene, notere en tanke eller fokusere på én opgave ad gangen. Den kræver hverken konto, abonnement eller API-nøgler.

## Find en fingerleg

Vælg **Alle 12**. En stjerne giver hurtig adgang til en favorit. Du kan vælge op til fire. **Tilpas** viser tre varianter og forklarer, hvordan du bruger tastaturet. **Nulstil** gælder kun den åbne leg.

| Leg | Prøv selv |
| --- | --- |
| Bobler | Stryg over pladen, lad boblerne hoppe op, eller send en bølge gennem dem. Der er tre størrelser. |
| Kontakter | Vip kontakterne og tryk knapperne ned. Prøv at aktivere flere i samme bevægelse. |
| Spinner | Giv den et skub og skift modstand. |
| Strenge | Slå lyd til, justér spændingen og træk i en streng eller stryg over flere. |
| Gelé | Tag fat med to fingre, stræk geléen og slip. Prøv forskellig fasthed. |
| Lava | Gnid på skorpen for at se gløden og vælg, hvor længe den skal blive. |
| Drejehjul | Drej hjulet med 12, 24 eller 48 klik pr. omgang. |
| Perler | Flyt en perle eller skub flere i en række. Vælg tre, fem eller syv perler. |
| Magnetstøv | Tiltræk støvet, skub det væk eller skab en hvirvel. |
| Lynlås | Træk skyderen op og ned. Prøv fine og grove tænder. |
| Vand | Tegn i vandet med én eller flere fingre. Prøv dråber eller dønninger. |
| Tegn | Tegn frit, spejl stregerne eller lav symmetriske mønstre. Du kan fortryde sidste streg. |

## Støtte i hverdagen

- **Hverdag → Rutiner** har tre eksempler. Tilpas dem, eller lav dine egne med ét skridt pr. linje. Brug hele listen eller se ét skridt ad gangen. Du bestemmer selv, hvornår du starter forfra.
- **Hverdag → Kom afsted** regner baglæns fra en aftale med rejsetid, tid til at gøre dig klar og ekstra tid. Se nedtællingen og åbn tjeklisten til døren. Tidsplanen vises i appen og sætter ingen alarm på enheden.
- **Tanker** gemmer det, du skriver. Tryk på en tanke for at dele den op i små skridt og evt. vælge *Vigtigst i dag*. Hvis du har flere åbne opgaver, kan *Vælg én for mig* foreslå en. Vælg *Fokus* for at arbejde med den.
- **Fokus** har en nedtælling fra 1 til 180 minutter og mulighed for en pause. Parkér en tanke i feltet under uret uden at stoppe det. Du finder den igen under Tanker. Lad siden stå åben for at få besked. En sovende enhed eller en fane i baggrunden kan forsinke signalet.
- **Lyde** blander regn, bølger, skov og brun støj. Sluktimeren stopper alle fire lyde. Lydknappen under Fingerleg gælder kun effekter og timersignal.
- **Åndedræt** har tre tempi. Vælg et tempo, der passer dig, eller hold pause.
- I **Indstillinger** kan du vælge færre bevægelser, enkel baggrund, lysstyrke og lydeffekter. Vibration kræver en enhed og browser med understøttelse.

## Windows og Samsung

Åbn linket i en browser. Du kan bruge browserens funktion til at installere webappen eller føje den til din startskærm, når den vises. Vent på, at appen er indlæst første gang med internetforbindelse. Browseren kan derefter bruge sin lokale kopi uden net, så længe den beholder appens filer.

Har du åbnet en ældre udgave, så vent et øjeblik med netadgang og genindlæs siden.

Tanker, timer, rutiner, tidsplan, favoritter og indstillinger følger den enkelte browser og synkroniseres ikke mellem enheder. Andre med adgang til samme browserprofil kan se dine tanker. Hvis du sletter browserdata, kan du miste dem. Du kan rydde appens gemte data i Indstillinger. Tegninger gemmes kun, mens siden er åben.

Pusterum er et hverdagsværktøj. Det stiller ingen diagnose og giver ingen behandlingsanbefalinger.

## Inspiration til hverdagsværktøjerne

- [ADHD-foreningen om at skabe struktur i hverdagen](https://adhd.dk/voksne-med-adhd/livet-med-adhd/mestring-hverdagen/)
- [NHS inform om blandt andet at prioritere opgaver](https://www.nhsinform.scot/illnesses-and-conditions/adhd/managing-the-symptoms-of-adhd/)
- [Cornell Health om at parkere forstyrrende tanker til senere, side 6](https://health.cornell.edu/sites/health/files/pdf-library/Understanding-ADHD-guide.pdf#page=6)

## Teknik

Statisk HTML, CSS og JavaScript med Web Audio, Canvas og lokal lagring. Kør fra en lokal HTTP-server eller GitHub Pages fra main i roden. Opdatér cacheversionen i sw.js ved ændringer. Ingen ekstern database, analysepakke eller betalt tjeneste. GitHub står for hosting. Noter og tegninger sendes ikke til GitHub af appen.

Skrifttypen Nunito og ikoner fra Lucide følger med under deres respektive licenser i Nunito-OFL.txt og Lucide-LICENSE.txt. Landskabsillustrationen er genereret til Pusterum.
