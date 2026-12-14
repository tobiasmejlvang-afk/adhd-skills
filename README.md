# Pusterum

[Åbn Pusterum](https://tobiasmejlvang-afk.github.io/adhd-skills/)

Pusterum er en dansk webapp til unge og voksne, der gerne vil have noget at lave med fingrene, notere en tanke eller fokusere på én opgave ad gangen. Den kræver hverken konto, abonnement eller API-nøgler.

## Brug appen

- **Fingerleg** åbner med bobler. Tryk eller stryg med flere fingre. Brug også mus eller piletaster og mellemrum. Prøv spinneren, perlerne, vandet eller tegnefladen. Nulstil gælder den valgte aktivitet.
- **Tanker** gemmer det, du skriver, i den aktuelle browser. Tryk på en tanke for at dele den op i små skridt. Vælg timeren ved tanken for at tage den med til Fokus.
- **Fokus** har en nedtælling fra 1 til 180 minutter og mulighed for en efterfølgende pause. Lad siden stå åben for at få besked. En sovende enhed eller en fane i baggrunden kan forsinke signalet.
- **Lyde** blander regn, bølger, skov og brun støj. Sluktimeren stopper alle fire lyde. Lydknappen under Fingerleg gælder kun effekter og timersignal.
- **Åndedræt** har tre tempi. Vælg et tempo, der passer dig, eller hold pause.
- I **Indstillinger** kan du vælge færre bevægelser, enkel baggrund, lysstyrke og lydeffekter. Vibration kræver en enhed og browser med understøttelse.

## Windows og Samsung

Åbn linket i en browser. Du kan bruge browserens funktion til at installere webappen eller føje den til din startskærm, når den vises. Vent på, at appen er indlæst første gang med internetforbindelse. Browseren kan derefter bruge sin lokale kopi uden net, så længe den beholder appens filer.

Tanker, timer og indstillinger følger den enkelte browser og synkroniseres ikke mellem enheder. Andre med adgang til samme browserprofil kan se dine tanker. Hvis du sletter browserdata, kan du miste dem. Du kan rydde appens gemte data i Indstillinger. Tegninger gemmes kun, mens siden er åben.

Pusterum er et hverdagsværktøj. Det stiller ingen diagnose og giver ingen behandlingsanbefalinger.

## Teknik

Statisk HTML, CSS og JavaScript med Web Audio, Canvas og lokal lagring. Kør fra en lokal HTTP-server eller GitHub Pages fra main i roden. Opdatér cacheversionen i sw.js ved ændringer. Ingen ekstern database, analysepakke eller betalt tjeneste. GitHub står for hosting. Noter og tegninger sendes ikke til GitHub af appen.

Skrifttypen Nunito og ikoner fra Lucide følger med under deres respektive licenser i Nunito-OFL.txt og Lucide-LICENSE.txt. Landskabsillustrationen er genereret til Pusterum.
