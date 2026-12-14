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

### Lyd, bevægelse og vibration

Prøv perler, der støder sammen, lynlåsen med et svingende greb og hjulet, som falder i hak. Vandet giver et plask, og hver streng har sin egen tone. Lydene dannes lokalt med Web Audio. Tryk på Lyd og Vibration for at vælge de sanseindtryk, der passer dig. Tandhjulet åbner bl.a. lydstyrke og vibrationspuls. Kort, Normal og Lang ændrer impulsernes varighed på enheder, der understøtter vibration. Der er også en indstilling til mindre bevægelse.

## [Idérum](https://tobiasmejlvang-afk.github.io/adhd-skills/#ideas)

Skriv en idé og vælg **Byg videre**, **Tænk vildt**, **Giv modspil** eller **Første skridt**. Vælg derefter *Spar med Glød*. Fortsæt med nye spørgsmål i samme samtale. Glød bruger et begrænset udsnit af de seneste beskeder. Modellen kan svare langsomt, misforstå dansk og tage fejl. Brug den til kreativ sparring og undlad at dele følsomme oplysninger.

- **Lokal AI** starter kun efter dit valg. [Wllama](https://github.com/ngxson/wllama) 2.3.7 hentes via jsDelivr. Modelvægtene hentes fra Hugging Face i GGUF-format. Vælg [Qwen3 0.6B](https://huggingface.co/unsloth/Qwen3-0.6B-GGUF) på ca. 397 MB eller [Qwen3 1.7B](https://huggingface.co/unsloth/Qwen3-1.7B-GGUF) på ca. 1,11 GB. Computeren eller telefonen skal have tilstrækkelig ledig hukommelse. Der er ingen betalt API eller konto.
- Ved download modtager filværterne almindelige netværksoplysninger, fx IP-adressen. Appen behandler beskeder på enheden og sender dem ikke til en AI-server. Browseren kan gemme model og programfiler til senere brug. Brug modelvalget til at fjerne filerne.
- **Træk et spørgsmål** bruger lokale, færdigskrevne spørgekort. De fungerer også uden model og netadgang.
- **Gem her** gemmer et øjebliksbillede i Mine idéer. Gem igen efter ændringer. Med **Til Tanker** kan du redigere og gemme et enkelt skridt på op til 200 tegn.

## [Har jeg ADHD?](https://tobiasmejlvang-afk.github.io/adhd-skills/#screening)

På små skærme ligger funktionen under **Mere** sammen med Lyde og Åndedræt. Voksne kan vælge en vejledende [ASRS-selvtest hos Nordisk Psykiatri](https://www.nordiskpsykiatri.dk/vidensbank/adhd-screening) eller hente [det danske ASRS-skema fra sundhed.dk](https://www.sundhed.dk/content/cms/69/139669_asrs_dansk.pdf). Begge links går til eksterne sider med egne privatlivsvilkår. Pusterum modtager ingen testresultater.

I Pusterum giver fem frivillige refleksionsspørgsmål et personligt oplæg til lægen. Svarene ryddes, når du forlader funktionen, og deles aldrig med Glød. Unge under 18 får et eksempel på [hvordan man kan bede en voksen om hjælp](https://www.sundhed.dk/borger/patienthaandbogen/psyke-hos-boern/sygdomme/adhd/adhd-hvornaar-boer-man-soege-hjaelp/). En selvtest kan hverken fastslå eller udelukke ADHD. [Sundhed.dk beskriver, hvad en faglig udredning af voksne omfatter](https://www.sundhed.dk/sundhedsfaglig/kvalitet/kliniske-retningslinjer/selskaber/dmpg-adhd/udredning-af-adhd-hos-voksne-i-speciallaegepraksis/).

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

Gemte idéer, tanker, timer, rutiner, tidsplan, favoritter og indstillinger følger den enkelte browser og synkroniseres ikke mellem enheder. Andre med adgang til samme browserprofil kan se dine gemte idéer og tanker. Hvis du sletter browserdata, kan du miste dem. Du kan rydde appens gemte data i Indstillinger. Tegninger gemmes kun, mens siden er åben.

Pusterum er et hverdagsværktøj. Det stiller ingen diagnose og giver ingen behandlingsanbefalinger.

## Inspiration til hverdagsværktøjerne

- [ADHD-foreningen om at skabe struktur i hverdagen](https://adhd.dk/voksne-med-adhd/livet-med-adhd/mestring-hverdagen/)
- [NHS inform om blandt andet at prioritere opgaver](https://www.nhsinform.scot/illnesses-and-conditions/adhd/managing-the-symptoms-of-adhd/)
- [Cornell Health om at parkere forstyrrende tanker til senere, side 6](https://health.cornell.edu/sites/health/files/pdf-library/Understanding-ADHD-guide.pdf#page=6)

## Teknik

Statisk HTML, CSS og JavaScript med Web Audio, Canvas og lokal lagring. Kør fra en lokal HTTP-server eller GitHub Pages fra main i roden. Opdatér cacheversionen i sw.js ved ændringer. Ingen ekstern database, analysepakke eller betalt tjeneste. GitHub står for hosting. Noter og tegninger sendes ikke til GitHub af appen.

Skrifttypen Nunito og ikoner fra Lucide følger med under deres respektive licenser i Nunito-OFL.txt og Lucide-LICENSE.txt. Landskabsillustrationen er genereret til Pusterum.
