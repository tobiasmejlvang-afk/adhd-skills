// Danish brainstorming aid. All branches are local and deterministic.
(() => {
  'use strict';
  const clean = s => String(s ?? '').replace(/[\u0000-\u001f<>]/g,' ').replace(/\s+/g,' ').trim();
  const norm = s => clean(s).toLocaleLowerCase('da-DK').normalize('NFKC');
  const short = (s,max=72) => s.length>max ? s.slice(0,max-1).replace(/\s+\S*$/,'')+'…' : s;
  const named = s => '“'+s+'”';
  // Each concept carries a concrete action, a quick check and a constraint.
  const topics = [
    {
      match:s=>/cyk|pedal|bike/.test(s) && /caf[eé]|kaffe|mødested|espresso/.test(s),
      label:'cykelcaféen', names:['Kæde & Kande','Friløb','Bønner og Eger','Kopantræk','Pedalpausen','Hjulspor'],
      who:['pendlere på vej hjem','nye cyklister i byen','weekendhold, der savner et mødested'],
      free:'Lån et bord hos en eksisterende café. Bed folk tage deres egen kop med, og brug bagsiden af et gammelt bykort.',
      trap:'Vil folk faktisk stoppe, når de er på vej videre? Spørg en pendler, hvor længe sidste stop varede.',
      invite:'Tag cyklen med og vis os en yndlingsrute over en kop kaffe. Du behøver hverken cykeltøj eller en hurtig cykel.',
      options:[
        ['Rutebørsen','Lad hver gæst tegne en genvej på et kort og gå hjem med en andens tur.','Tegn din egen genvej mellem to steder, du kender.','Kan en anden følge ruten uden forklaring?'],
        ['Den korte kaffetur','Lad gæster mødes ved ét bord og vælge en lille fælles rundtur med slutpunkt ved caféen.','Markér et kort stop og en vej tilbage på et lokalt kort.','Hvem vælger faktisk et tidspunkt for turen?'],
        ['En cykel fortæller','Lad gæster lægge en lille historie om deres første cykel ved siden af koppen. Byt historier, når kaffen er drukket.','Skriv to linjer om din første cykel på en serviet.','Har en anden gæst lyst til at lægge sin egen historie?']
      ]
    },
    {
      match:s=>/rutine|hverdag|morgen|aften|tjekliste|komme afsted|ud ad døren|rydde op|husarbejde|vasketøj|oprydning/.test(s),
      label:'hverdagsrutinen',names:['Første felt','Lille start','Hverdagsgreb','På vej','En ad gangen','Dagens lille løkke'],
      who:['dig selv på en travl dag','en familie, der deler opgaver','en person med skiftende arbejdstider'],
      free:'Brug en lap papir og en genstand, der allerede er en del af rutinen.',
      trap:'En fast rækkefølge kan bryde sammen ved første afbrydelse. Hvor kan man genoptage uden at begynde forfra?',
      invite:'Vil du prøve en lille rutine sammen med mig én gang? Vi vælger selv ét skridt hver og ser, hvad der er nemt at huske.',
      options:[
        ['Én synlig start','Knyt første trin til noget, der allerede sker hver dag. Læg kun den første ting frem.','Vælg en fast hændelse som starttegn, fx at sætte koppen fra dig.','Kan du finde det første skridt uden at åbne en liste?'],
        ['Den korte udgave','Lav en rutine med ét nødvendigt trin og to frivillige. Den korte version skal også have en tydelig afslutning.','Skriv den ene ting, der gør næste del af dagen lettere.','Holder den korte udgave på en travl dag?'],
        ['En fysisk pauseknap','Flyt en mønt til næste felt på en papirstrimmel. Når du bliver afbrudt, viser mønten, hvor du var.','Tegn tre felter og læg en mønt ved det første.','Ved du efter en afbrydelse, hvor du skal fortsætte?']
      ]
    },
    {
      match:s=>/\bapp\b|appidé|webapp|mobilapp|hjemmeside|software|onlineværktøj|platform|dashboard|prototype|webside|websted|programmer/.test(s),
      label:'appen',names:['Næste tryk','Lommegreb','Klikklar','Et felt','Nærved','Åbn'],
      who:['en førstegangsbruger','en person med én hånd fri','en bruger, der ofte bliver afbrudt'],
      free:'Tegn skærme på papir. Lad én person være appen og skifte ark, når den anden peger.',
      trap:'Hvis forsiden forklarer alle muligheder, kan den første handling blive svær at finde. Hvilken knap kan du undvære?',
      invite:'Vil du prøve en meget tidlig skitse af en app? Tryk der, hvor du ville begynde, og fortæl hvad du forventer, at der sker.',
      options:[
        ['Én knap','Lad forsiden åbne direkte på den vigtigste handling og gem de øvrige valg til bagefter.','Tegn startskærmen med én stor knap og skriv et udsagnsord på den.','Trykker en ny bruger det rigtige sted uden hjælp?'],
        ['Den tabte tråd','Byg én funktion, der viser det sidste ufærdige trin, når appen åbnes igen.','Tegn en skærm med én linje om, hvor brugeren slap.','Kan en person fortsætte efter en afbrydelse?'],
        ['Omvendt demo','Vis resultatet først med opdigtede data. Lad brugeren ændre én ting og se forskellen med det samme.','Tegn et lille før- og efterbillede af samme resultat.','Kan brugeren forklare, hvad ændringen gjorde?']
      ]
    },
    {
      match:s=>/kreativ|workshop|event|arrangement|festival|værksted|koncert|udstilling|kultur|tegneaften|kunst|maleri|fællesaften/.test(s),
      label:'arrangementet',names:['Åbent bord','Stregskift','Værk på omgang','Lånte idéer','Mellem hænder','Efterklang'],
      who:['folk, der kommer alene','nysgerrige begyndere','lokale skabere, der vil dele en teknik'],
      free:'Bed hver deltager tage ét materiale med hjemmefra. Prøv første runde ved et bord, I allerede må bruge.',
      trap:'Det blanke papir kan få gæster til at vente på instruktioner. Hvad kan de gøre, før værten når hen til dem?',
      invite:'Kom til en lille kreativ prøveaften. Vi bytter ufærdige idéer og bygger videre på hinandens arbejde. Du behøver ingen erfaring.',
      options:[
        ['Byt halvvejs','Begynd på hver jeres tegning. Når en sang slutter, bytter I og færdiggør hinandens værk.','Læg to ark frem og tegn begyndelsen på en figur.','Er det tydeligt, hvornår man skal bytte?'],
        ['Det skæve benspænd','Træk et kort med en overraskende begrænsning, fx kun tre streger eller kun former fra rummet.','Skriv tre små benspænd på papir og træk ét.','Får to personer forskellige værker ud af samme kort?'],
        ['Et galleri på vej ud','Sæt værkerne op i gangen, og giv en anden deltagers værk en titel. Lad skaberen vælge sin favorit.','Hæng en enkelt skitse op med plads til en titel.','Skriver en gæst en titel uden at blive bedt om det?']
      ]
    },
    {
      match:s=>/foto|billed|portræt|kamera|fotograf/.test(s),
      label:'fotoprojektet',names:['Mellem lys','Små spor','Et andet blik','Kantlys','Hverdag i udsnit','Lyslommer'],
      who:['folk med et mobilkamera','naboer i samme gade','en ven, der vil fortælle med billeder'],
      free:'Brug mobilens kamera og dagslys. Vis serien direkte på skærmen.',
      trap:'Et enkelt flot billede kan skjule, at serien mangler en sammenhæng. Hvilket foto kan fjernes, uden at historien ændrer sig?',
      invite:'Vil du prøve en lille fotoudfordring med mig? Vi vælger ét motiv hver og ser, hvor forskelligt det kan vises.',
      options:[
        ['Tre afstande','Fortæl om samme sted med et overblik, et nærbillede og én overraskende detalje.','Vælg en genstand ved et vindue og tag det første billede.','Kan nogen gætte stedet fra detaljen alene?'],
        ['Én farve gennem byen','Følg en bestemt farve gennem en gade og lad den binde serien sammen.','Find to forskellige ting i samme farve.','Kan en anden se forbindelsen uden en billedtekst?'],
        ['Samme sted igen','Fotografér samme udsnit på forskellige tider og lad lyset ændre stemningen.','Vælg et fast ståsted og notér tidspunktet.','Hvilket billede ændrer oplevelsen af de andre?']
      ]
    },
    {
      match:s=>/caf[eé]|kaffe|restaurant|bagværk|bageri|madlavning|opskrift|madklub|frokost|madidé/.test(s),
      label:'madidéen',names:['Fællesbordet','Lige om hjørnet','Den lille pause','Gæstebogen','Sæsonbord','Kopskift'],
      who:['naboer, der savner et mødested','folk på en kort pause','en lille gruppe med interesse for mad'],
      free:'Brug det, du allerede har i køkkenet, og skriv dagens ene idé på et genbrugt menukort.',
      trap:'For mange valgmuligheder gør både indkøb og servering sværere. Hvilken enkelt ting ville folk komme igen for?',
      invite:'Vil du være med til at afprøve et lille fællesbord? Vi prøver én idé og bytter erfaringer bagefter.',
      options:[
        ['Dagens ene valg','Sæt kun én ting på menuen og lad gæsterne foreslå den næste.','Skriv ét tilbud og én sætning om, hvorfor du valgte det.','Kan gæsterne gentage tilbuddet efter et øjeblik?'],
        ['Bordet med et spørgsmål','Læg et lille samtalekort ved hver plads, fx en duft man husker fra barndommen.','Skriv et spørgsmål på et stykke papir.','Starter kortet en samtale mellem to personer?'],
        ['Gæstens opskrift','Saml små fortællinger om en ret og udstil dagens historie ved bordet.','Skriv den første historie på tre linjer.','Har nogen lyst til at bidrage med deres egen?']
      ]
    },
    {
      match:s=>/lær|studie|kursus|lektie|skole|undervis|eksamen|uddannelse/.test(s),
      label:'læringsidéen',names:['Prøv det selv','Omvendt time','To streger','Huskested','Knap en side','Sammen om stoffet'],
      who:['en helt ny elev','en lille studiegruppe','en person, der lærer bedst ved at gøre noget'],
      free:'Brug en eksisterende tekst og et ark papir med plads til ét eksempel.',
      trap:'At nikke til en forklaring siger lidt om, hvorvidt den kan bruges. Hvad skal deltageren selv kunne vise?',
      invite:'Vil du prøve en kort øvelse? Du får et eksempel, og bagefter ser vi, om du kan bruge det på din egen måde.',
      options:[
        ['Vis før du forklarer','Start med en lille opgave og giv først et tip, når der er brug for det.','Skriv én opgave, man kan begynde på med det samme.','Hvilket tip var faktisk nødvendigt?'],
        ['Lær det videre','Lad deltageren forklare idéen med et eksempel fra sin hverdag.','Vælg et enkelt begreb og tegn et eksempel.','Kan en anden bruge eksemplet til en ny opgave?'],
        ['Find fejlen','Vis to versioner, hvor kun én lille detalje er ændret.','Vælg den detalje, du vil have deltageren til at opdage.','Kan deltageren forklare forskellen?']
      ]
    },
    {
      match:s=>/forening|fællesskab|nabo|frivillig|netværk|mødested|klub/.test(s),
      label:'fællesskabet',names:['Nærværk','Ved siden af','Den åbne plads','Bytteven','Mødestedet','Runde to'],
      who:['nye i området','folk, der kommer alene','lokale frivillige med lidt tid'],
      free:'Mød hinanden ved et offentligt samlingspunkt og brug et fælles ark med små ønsker.',
      trap:'Hvis en enkelt person skal arrangere det hele, stopper det let. Hvilken lille opgave kan gå på skift?',
      invite:'Vil du mødes til en uformel første runde? Vi deler én ting, vi kan hjælpe med, og én ting, vi selv mangler.',
      options:[
        ['Byttebordet','Byt ti minutters hjælp med en anden deltager.','Skriv én konkret ting, du kan tilbyde.','Opstår der mindst én konkret aftale?'],
        ['Den ledige stol','Sæt en ekstra stol frem til en ny deltager og giv en velkomstvært en lille opgave.','Skriv den første velkomstsætning.','Kan en ny gæst være med uden forhåndsviden?'],
        ['Næste vært','Lad hver deltager foreslå et sted og et lille fælles projekt.','Vælg to mulige mødesteder.','Hvem ønsker selv at stå for næste møde?']
      ]
    }
  ];
  function openTopic(topic) {
    const key = short(topic.replace(/^(jeg (har en idé om|vil gerne|vil|overvejer|tænker på)|hjælp mig med|en idé til)\s+/i,'').replace(/[.!?]+$/,''));
    return {
      label:named(key),names:['Første forsøg','På vrangen','En lille udgave','Omvejen','Genklang','Tæt på'],
      who:['én person, som allerede har behovet','en nysgerrig nybegynder','en person, der bruger en anden løsning i dag'],
      free:'Brug papir eller noget, du allerede har. Vis kun det øjeblik, hvor idéen gør en forskel.',
      trap:'Du risikerer at bruge tid på formen, før du ved, hvad nogen ønsker at få ud af idéen. Hvordan løser de det i dag?',
      invite:'Vil du hjælpe med at prøve '+named(key)+'? Jeg viser en lille skitse og vil gerne høre, hvor den giver mening, og hvad du savner.',
      options:[
        ['Den mindste udgave','Vælg én situation, hvor '+named(key)+' skal gøre en forskel. Lav kun det afgørende øjeblik.','Beskriv hvem der står med hvilket problem i én sætning.','Hvad ville personen gøre anderledes bagefter?'],
        ['Baglæns fra slutningen','Tegn først resultatet af '+named(key)+'. Fjern så alt, der ikke skal til for at nå dertil.','Tegn slutningen som et postkort med én sætning.','Kan en anden pege på det første nødvendige skridt?'],
        ['Byt roller','Lad den, der skal bruge idéen, vise dig en løsning, mens du selv kun må stille spørgsmål.','Skriv ét åbent spørgsmål om sidste gang, personen stod i situationen.','Hvilken detalje havde du ikke tænkt på?']
      ]
    };
  }
  const turns = history => Array.isArray(history) ? history.filter(m=>['user','assistant','card'].includes(m?.role)&&typeof m.text==='string'&&m.text.trim()) : [];
  function context(history) {
    const rows=turns(history);
    const start=rows.findLastIndex(r=>r.role==='user' && /^(ny idé|nyt emne|skift emne|start forfra)(?=\s|[.!?:,]|$)/i.test(clean(r.text)));
    const thread=rows.slice(Math.max(start,0));
    const messages=thread.filter(r=>r.role==='user').map(r=>clean(r.text));
    const first=messages[0] || '';
    const last=messages.at(-1) || '';
    const q=norm(last);
    const theme = topics.find(t=>t.match(norm(first))) || topics.find(t=>t.match(norm(messages.slice(0,3).join(' ')))) || openTopic(first||'din idé');
    let numbered=[],choice='',concept='',free=false,minutes=0,who='',details='',picked=false;
    for (const turn of thread) {
      if(turn.role==='assistant') {
        const matches=[...turn.text.matchAll(/^\s*\d+[.)]\s+(.+?)\s*$/gm)].map(m=>clean(m[1]).split(/\s+[·–—]\s+/)[0]);
        if(matches.length>1) numbered=matches;
        continue;
      }
      if(turn.role!=='user') continue;
      const t=norm(turn.text);
      const pick=t.match(/(?:forslag|idé|ide|nummer|mulighed|navn|retning|nr\.?|valg|vælg|^\s*#?)\s*(?:nr\.?\s*)?([1-9])(?=\s|$|[.?!,])/);
      const index=pick?Number(pick[1])-1:/\b(den første|det første)\b/.test(t)?0:/\b(den anden|det andet)\b/.test(t)?1:/\b(den tredje|det tredje)\b/.test(t)?2:-1;
      picked=index>=0 && index<Math.max(numbered.length,3);
      if(picked) choice=short(numbered[index] || theme.options[index]?.[0] || '',48);
      const namedOption=[...theme.names,...theme.options.map(o=>o[0])].find(name=>t.includes(norm(name)) && norm(name).length>4);
      if(namedOption) choice=namedOption;
      if(theme.options.some(o=>o[0]===choice))concept=choice;
      if(theme.who.includes(choice)){who=choice;choice=concept;}
      if(/uden (?:at bruge )?(?:nogen )?(penge|budget|udgifter|kroner|midler)|gratis|budget på nul|ingen penge|intet budget|koste noget|(?:^|\s)0 kr/.test(t)) free=true;
      if(/gerne koste|har nu et budget|må koste lidt|har fået penge/.test(t)) free=false;
      const verbal={to:2,tre:3,fem:5,ti:10,femten:15,tyve:20,halv:30,tredive:30,fyrre:40,femogfyrre:45};
      const amount=t.match(/(\d{1,3}|to|tre|fem|ti|femten|tyve|tredive|fyrre|femogfyrre)\s*(min(?:ut(?:ter)?)?|time[r]?)(?=\s|[.,?!]|$)/);
      if(amount) minutes=Math.max(1,Math.min(1440,(verbal[amount[1]]||Number(amount[1]))*(amount[2].startsWith('time')?60:1)));
      else if(/(et|en) kvarter/.test(t)) minutes=15;
      else if(/halv time/.test(t)) minutes=30;
      else if(/en time/.test(t)) minutes=60;
      const group=t.match(/(?:for|til|målgruppen er|henvendt til)\s+((?:unge|børn|voksne|studerende|begyndere|nybegyndere|familier|forældre|naboer|venner|seniorer|pensionister|pendlere|kolleger|teenagere|skoleelever|folk|mennesker|cyklister)\b[^.,!?;]{0,40})/);
      if(group) who=group[1].split(/ og (?:jeg|vi|det) | med et budget | på \d+ min/)[0];
      if(/morgen|ud ad døren/.test(t))details='morgen';
      else if(/aften/.test(t))details='aften';
    }
    return {theme,first,q,last,messages,choice,concept,picked,free,minutes,who,details,previous:thread.filter(t=>t.role==='assistant').map(t=>t.text)};
  }
  const numbered = lines => lines.map((line,i)=>(i+1)+'. '+line).join('\n');
  window.ideaSpark = function ideaSpark(history,mode=0) {
    const {theme,first,q,messages,choice,concept,picked,free,minutes,who,details,previous}=context(history);
    if(!first || (/^(hej|hej med dig|hjælp|idéer|en idé|hej glød)[.!? ]*$/i.test(first) && messages.length===1))
      return 'Hvad vil du gerne finde på? Skriv fx, hvem idéen er til, eller én ting du gerne vil gøre lettere.';
    if(/medicindosis|hvilken medicin|diagnostic[eé]r|har jeg adhd|dosering|medicin skal|behandl[e]? (mig|min|adhd)|symptomer (har|på)|skal jeg tage (medicin|piller)|stopp?e med medicin/.test(q))
      return 'Jeg kan hjælpe med idéer og formuleringer. Tal med din læge om symptomer, behandling eller medicin. Hvis du vil, kan vi finde en enkel måde at skrive dine spørgsmål ned på.';
    const sel=theme.options.find(o=>o[0]===concept);
    const round=previous.length;
    const option=sel || theme.options[mode===1?2:0];
    const [title,idea,firstAction,check]=option;
    const subject=choice?named(choice):theme.label;
    const prefix=choice && theme.names.includes(choice) ? 'Brug '+named(choice)+' som arbejdstitel til '+theme.label+'.'+(concept?' Behold idéen fra '+named(concept)+'.':'') : '';
    const budget=free ? theme.free : '';
    const forWho=who?' for '+who:'';
    const special=theme.label==='hverdagsrutinen' && details==='morgen' ? 'Læg nøglerne ved tasken aftenen før. Når tasken flyttes, er det tegn til at tjekke nøglerne.' :
      theme.label==='hverdagsrutinen' && details==='aften' ? 'Brug det øjeblik, du sætter telefonen til opladning, til at lægge én ting frem til i morgen.' : '';
    const timeLabel=minutes?minutes+' min.':'10 min.';
    const join=(...parts)=>parts.filter(Boolean).join('\n\n');
    const preferred = proposals => proposals.find(text=>!previous.includes(text)) || proposals[round%proposals.length];
    const action = special || firstAction;
    const chosen = choice ? named(choice) : named(title);
    const test=join('Prøv '+subject+forWho+' i en lille runde på '+timeLabel, action+' Vis forsøget til én person uden at forklare, hvad der skal ske.',check+' Notér det første sted, personen tøver. Ændr kun den del, før du prøver igen.',budget);
    const pastAction=previous.some(p=>p.includes(action));
    const askedNames=/\b(navn|navne|navnet|navngiv|navneforslag|hedde|kalde|døbe|titel|titler)\b/.test(q) && !/(forslag|navn|titel)\s*(nr\.?\s*)?\d/.test(q);
    const namesAgain=previous.some(p=>p.includes(theme.names[0])&&p.includes(theme.names[1]));
    const newIdeas=/andre (idéer|ideer|forslag)|flere (idéer|ideer|forslag)|noget andet|helt anderledes|anden vinkel|nyt forslag/.test(q);
    if((askedNames && !picked) || (/^flere/.test(q)&&previous.at(-1)?.includes('navne'))) {
      const names=namesAgain ? theme.names.slice(3) : theme.names.slice(0,3);
      return join('Tre '+(namesAgain?'andre ':'')+'navne til '+theme.label+forWho,numbered(names),
        'Prøv at sige “Vi ses til '+names[1]+'” højt. Hvilket navn kan en anden huske lidt senere? Tjek, om navnet er ledigt, før du bruger det.');
    }
    if(/invit[eé]r|invitere|invitation|indbyd|skriv (?:en )?(sms|besked|opslag)|teksten til/.test(q)) {
      const welcome='Hej! Har du lyst til at prøve '+chosen+' med mig?';
      const basis=({
        'Rutebørsen':'Tegn din yndlingsrute på kortet, og tag en andens genvej med hjem.',
        'Den korte kaffetur':'Vi mødes til kaffe og vælger en kort fælles cykeltur, der ender ved caféen.',
        'En cykel fortæller':'Tag historien om din første cykel med. Vi bytter historier over en kop kaffe.',
        'Byt halvvejs':'Vi starter hver en tegning. Når sangen slutter, bytter vi og gør hinandens tegninger færdige.',
        'Det skæve benspænd':'Vi trækker en skæv tegneregel fra en bunke kort. Du behøver ingen erfaring.'
      })[title] || theme.invite;
      return preferred([
        join(welcome,basis+(minutes?' Vi sætter '+timeLabel+' af.':'')+(free?' Det koster ikke noget at være med.':''),'Vi mødes [dag] kl. [tid] ved [sted]. Giv mig gerne besked, hvis du vil med.'),
        join('Vil du være min første gæst til '+chosen+'?',theme.invite,'[Dag] · [sted] · '+timeLabel+(free?' · Gratis':''),'Et ja eller nej er helt fint.')
      ]);
    }
    if(/målgruppe|hvem (er|vil|skal|kan)|til hvem|hvem henvender|hvem kunne/.test(q)){
      return who?join('Du nævnte '+who+'.', 'Find én, der netop har været i situationen. Spørg “Hvordan gjorde du sidst, og hvad tog mest tid?”', 'Vis så '+subject+' som en enkel skitse. '+check)
        :join('Tre mulige målgrupper for '+subject,numbered(theme.who),'Start med den gruppe, du kan tale med i dag. Spørg, hvordan de løste det sidst, før du viser din idé.');
    }
    if(/\b(test|afprøv|prøve|teste|afprøve|pilot|prøver|tester|valider|feedback)\b/.test(q) && !(round===0 && /vil (?:gerne )?prøve/.test(q))){
      return preferred([test,join('Prøv en sammenligning for '+subject+'.','Vis to udgaver med kun én forskel. Lad en ny person vælge og vis dig hvorfor.',check,budget)]);
    }
    if(/modspil|kriti|udfordr|risik|svaghed|gå galt|djævlens/.test(q) || mode===2 && !/minutter|budget|gratis|uden penge|første skridt/.test(q)){
      return preferred([
        join('Min tvivl om '+subject+forWho,theme.trap,'Prøv at modbevise idéen i en lille test. '+check,budget),
        join('Prøv at fjerne det mest krævende ved '+subject+'.','Ville nogen stadig vælge det frem for det, de gør i dag? Spørg om deres sidste konkrete erfaring.',action+' Se, om nogen efterspørger resten.')
      ]);
    }
    if(/\b(tid|tidsplan|program|agenda|minutter|minut|kvarter|time|timer)\b|\d+\s*min\b/.test(q) && minutes || /tidsplan|agenda/.test(q)){
      const n=minutes||10;
      if(n<=3) return join('Brug '+timeLabel+' på én ting ved '+subject+'.',action,'Stop dér. Hvad vil du gerne vide, før du fortsætter?');
      const a=Math.max(1,Math.floor(n/5)), c=Math.max(1,Math.floor(n/4)), b=n-a-c;
      return join('En prøve på '+n+' min. med '+subject+forWho,
        [a+' min. · '+action,b+' min. · '+idea,c+' min. · '+check+' Skriv den næste ændring ned.'].join('\n'),budget);
    }
    if(free && /penge|gratis|budget|udgift|koste|billig|0 kr/.test(q)){
      return preferred([join('Prøv '+subject+forWho+' uden at købe noget.',budget,action,'Vent med at bruge penge, til du har et svar på dette spørgsmål. '+check),
        join('Skær '+subject+' ned til én gratis prøve.',idea,'Lån det, du mangler, eller vis det på papir. Spørg bagefter, hvad deltageren ville vælge at gentage.')]);
    }
    if(/første skridt|hvor (skal jeg )?starte|kom(me)? i gang|starter jeg|gør jeg nu|gøre først/.test(q)||mode===3){
      return preferred([join('Første skridt til '+subject+' · '+timeLabel,action,'Du er færdig for nu, når du har noget, du kan vise. '+check,budget),
        join('Gå et trin videre med '+subject+'.',idea,'Vis én person det, du lige lavede. Bed dem pege på den del, de ville bruge først.')]);
    }
    if(newIdeas||mode===1){
      const wild = [
        ['Byt roller','Lad en ny deltager styre '+subject+' i fem minutter. Du må kun stille spørgsmål.'],
        ['Uden ord','Gør '+subject+' forståelig med tre tegn og én genstand. '+action],
        ['Start ved slutningen','Lad gæsten få resultatet først og gætte, hvordan I nåede dertil. '+check]
      ];
      return preferred([
        join('Et skævt forsøg med '+subject+forWho,named(theme.options[2][0])+' · '+theme.options[2][1],theme.options[2][2]+' Giv en anden lov til at vende reglen på hovedet.',budget),
        join('Tre andre greb til '+subject,numbered(wild.map(([name,detail])=>name+' · '+detail)),budget)
      ]);
    }
    if(choice || round>0 && !/forslag|muligheder|idéer|ideer/.test(q)) {
      const heading=prefix||'Byg videre på '+chosen+forWho+'.';
      const audience=theme.who.includes(choice)?'Prøv denne retning sammen med '+choice+'.':heading;
      return preferred([join(audience,idea,action,check,budget),
        join('Næste runde med '+subject+forWho, pastAction?'Tag din første skitse frem, og lad en anden vælge, hvad der skal blive.':action,
          'Sæt en grænse på '+timeLabel+' Skær derefter én ting væk. Hvad savner du med det samme?',budget),
        join('En alternativ retning for '+subject,theme.options[1][1],theme.options[1][3],budget)]);
    }
    return join('Tre retninger til '+theme.label+forWho,numbered(theme.options.map(([name,detail])=>name+' · '+detail)),
      special||'Hvilken vil du prøve først? Du kan fx skrive “Byg videre på forslag 2”.',budget);
  };
})();
