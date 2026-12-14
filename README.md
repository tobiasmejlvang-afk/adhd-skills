# Pusterum

[Åbn Pusterum](https://tobiasmejlvang-afk.github.io/adhd-skills/)

Pusterum er en dansk webapp til unge og voksne, der gerne vil have noget at lave med fingrene, notere en tanke eller fokusere på én opgave ad gangen. Du kan bruge alle hverdagsværktøjer, dansk idéhjælp og lokal AI uden konto og abonnement. Kun det frivillige valg af online AI bruger en ekstern konto og en personlig nøgle.

## [I dag](https://tobiasmejlvang-afk.github.io/adhd-skills/#home)

På startsiden kan du starte fem minutters fokus, se tid tilbage eller gå til et valgt skridt. Når en afgangsplan nærmer sig næste trin, får den plads her. Du får den vist op til 15 minutter før, eller 5 minutter før, når timeren kører. Skriv en ny tanke direkte i feltet. Den gemmes i Tanker.

Menuen har fire faste sider og **Alle**, der åbner en oversigt med alle værktøjer. Vælg en anden startside i tandhjulet, hvis du fx helst vil direkte til Fingerleg.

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

### Lyd, bevægelse og vibration

Prøv perler, der støder sammen, lynlåsen med et svingende greb og hjulet, som falder i hak. Vandet giver et plask, og hver streng har sin egen tone. Lydene dannes lokalt med Web Audio. Tryk på Lyd og Vibration for at vælge de sanseindtryk, der passer dig. Tandhjulet åbner bl.a. lydstyrke og vibrationspuls. Kort, Normal og Lang ændrer impulsernes varighed på enheder, der understøtter vibration. Der er også en indstilling til mindre bevægelse.

## [Idérum](https://tobiasmejlvang-afk.github.io/adhd-skills/#ideas)

Skriv en idé og vælg **Byg videre**, **Tænk vildt**, **Giv modspil** eller **Første skridt**. Tryk på **Spar med Glød** eller Ctrl + Enter. Prøv fx “Jeg vil starte en cykelcafé”, “Byg videre på forslag 2” og “Skriv en invitation”. Vælg **Skift** ved Glød for at vælge svarform.

1. **Straks** er valgt fra starten. Dansk, regelbaseret idéhjælp genkender bl.a. emner, valg fra tidligere forslag, målgrupper, tid og budget. Den bruger ingen sprogmodel, virker offline og kan gentage sig ved åbne spørgsmål.
2. **Online AI** er en frivillig mulighed for voksne. [Gemma 4 26B med gratis adgang](https://openrouter.ai/google/gemma-4-26b-a4b-it:free) er første valg til fri sparring på både telefon og computer. Alternativt kan du selv vælge [en skiftende gratis model](https://openrouter.ai/openrouter/free). Gratis kvoter, tilgængelighed og sprogkvalitet varierer. Appen skifter aldrig automatisk til en betalingsmodel.
3. **Lokal AI** bruger [Wllama](https://github.com/ngxson/wllama) 2.3.7 fra jsDelivr og enten [Qwen3 0.6B](https://huggingface.co/unsloth/Qwen3-0.6B-GGUF) på 397 MB eller [Qwen3 1.7B](https://huggingface.co/unsloth/Qwen3-1.7B-GGUF) på 1,11 GB fra Hugging Face. Disse modeller kan bruge flere minutter på at svare og kan have svært ved dansk. Ved download modtager filværterne almindelige netværksoplysninger som din IP-adresse. Beskeder behandles på enheden. Browseren kan gemme filerne. Vælg Skift for at fjerne dem.

### Når du bruger online AI

Opret din egen [OpenRouter-nøgle](https://openrouter.ai/settings/keys), indsæt den i appen, og bekræft delingen. Del aldrig nøglen med andre. Den opbevares i hukommelsen i denne fane. Vælg **Afbryd** eller genindlæs siden for at fjerne den fra appen. Du kan tilbagekalde nøglen hos OpenRouter.

Når du trykker **Send online**, sendes din besked og en del af den aktuelle onlinesamtale til [OpenRouter](https://openrouter.ai/privacy) og modeludbyderen. Glød husker den første onlineudveksling og op til fire af de seneste. En ny idé eller åbning af en gemt samtale nulstiller denne kontekst. Tidligere lokale samtaler og gemte idéer sendes ikke automatisk. Ingen data hentes fra Tanker, selvrefleksion eller dine andre værktøjer. Undlad private oplysninger. Alle svarformer kan tage fejl.

- **Spørgekort** bruger færdigskrevne spørgsmål på enheden.
- **Gem her** gemmer et øjebliksbillede i Mine idéer. Gem igen efter ændringer. Med **Til Tanker** kan du redigere og gemme et enkelt skridt på op til 200 tegn.

## [Har jeg ADHD?](https://tobiasmejlvang-afk.github.io/adhd-skills/#screening)

Funktionen ligger under **Alle** sammen med Lyde og Åndedræt. Voksne kan vælge en vejledende [ASRS-selvtest hos Nordisk Psykiatri](https://www.nordiskpsykiatri.dk/vidensbank/adhd-screening) eller hente [det danske ASRS-skema fra sundhed.dk](https://www.sundhed.dk/content/cms/69/139669_asrs_dansk.pdf). Begge links går til eksterne sider med egne privatlivsvilkår. Pusterum modtager ingen testresultater.

I Pusterum giver fem frivillige refleksionsspørgsmål et personligt oplæg til lægen. Svarene ryddes, når du forlader funktionen, og deles aldrig med Glød. Unge under 18 får et eksempel på [hvordan man kan bede en voksen om hjælp](https://www.sundhed.dk/borger/patienthaandbogen/psyke-hos-boern/sygdomme/adhd/adhd-hvornaar-boer-man-soege-hjaelp/). En selvtest kan hverken fastslå eller udelukke ADHD. [Sundhed.dk beskriver, hvad en faglig udredning af voksne omfatter](https://www.sundhed.dk/sundhedsfaglig/kvalitet/kliniske-retningslinjer/selskaber/dmpg-adhd/udredning-af-adhd-hos-voksne-i-speciallaegepraksis/).

## Støtte i hverdagen

- **Hverdag → Rutiner** har tre eksempler. Tilpas dem, eller lav dine egne med ét skridt pr. linje. Brug hele listen eller se ét skridt ad gangen. Du bestemmer selv, hvornår du starter forfra.
- **Hverdag → Kom afsted** regner baglæns fra en aftale med rejsetid, tid til at gøre dig klar og ekstra tid. Se nedtællingen og åbn tjeklisten til døren. Tidsplanen vises i appen og sætter ingen alarm på enheden.
- **Tanker** gemmer det, du skriver. Tryk på en tanke for at dele den op i små skridt og evt. vælge *Vigtigst i dag*. Vælg tid og energi under *Vælg én for mig* og se, hvorfor du får netop det forslag. *Foreslå skridt* giver redigerbare delopgaver. Vælg dem, du vil beholde. Forslagene bliver lavet med lokale regler. Vælg *Fokus* for at arbejde med den.
- **Fokus** har en nedtælling fra 1 til 180 minutter og mulighed for en pause. Parkér en tanke i feltet under uret uden at stoppe det. Du finder den igen under Tanker. Lad siden stå åben for at få besked. En sovende enhed eller en fane i baggrunden kan forsinke signalet.
- **Lyde** blander regn, bølger, skov og brun støj. Sluktimeren stopper alle fire lyde. Lydknappen under Fingerleg gælder kun effekter og timersignal.
- **Åndedræt** har tre tempi. Vælg et tempo, der passer dig, eller hold pause.
- I **Indstillinger** kan du vælge færre bevægelser, enkel baggrund, lysstyrke og lydeffekter. Vibration kræver en enhed og browser med understøttelse.

## Windows og Samsung

Åbn linket i en browser. Du kan bruge browserens funktion til at installere webappen eller føje den til din startskærm, når den vises. Vent på, at appen er indlæst første gang med internetforbindelse. Browseren kan derefter bruge sin lokale kopi uden net, så længe den beholder appens filer.

Har du åbnet en ældre udgave, så vent et øjeblik med netadgang og genindlæs siden.

Gemte idéer, tanker, timer, rutiner, tidsplan, favoritter og indstillinger følger den enkelte browser og synkroniseres ikke mellem enheder. Andre med adgang til samme browserprofil kan se dine gemte idéer og tanker. Hvis du sletter browserdata, kan du miste dem. Du kan rydde appens gemte data i Indstillinger. Tegninger gemmes kun, mens siden er åben.

Pusterum er et hverdagsværktøj. Det stiller ingen diagnose og giver ingen behandlingsanbefalinger.

## Inspiration til hverdagsværktøjerne

- [ADHD-foreningen om at skabe struktur i hverdagen](https://adhd.dk/voksne-med-adhd/livet-med-adhd/mestring-hverdagen/)
- [NHS inform om blandt andet at prioritere opgaver](https://www.nhsinform.scot/illnesses-and-conditions/adhd/managing-the-symptoms-of-adhd/)
- [Cornell Health om at parkere forstyrrende tanker til senere, side 6](https://health.cornell.edu/sites/health/files/pdf-library/Understanding-ADHD-guide.pdf#page=6)

## Teknik

Statisk HTML, CSS og JavaScript med Web Audio, Canvas og lokal lagring. Kør fra en lokal HTTP-server eller GitHub Pages fra main i roden. Opdatér cacheversionen i sw.js ved ændringer. Ingen ekstern database, analysepakke eller betalt tjeneste. GitHub står for hosting. Noter og tegninger sendes ikke til GitHub af appen.

Skrifttypen Nunito og ikoner fra Lucide følger med under deres respektive licenser i Nunito-OFL.txt og Lucide-LICENSE.txt. Landskabsillustrationen er genereret til Pusterum.
