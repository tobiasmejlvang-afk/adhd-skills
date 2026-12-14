// Original conversation prompts. No clinical instrument, scoring or persistence.
(() => {
  'use strict';
  const links = {
    test:'https://www.nordiskpsykiatri.dk/vidensbank/adhd-screening',
    adult: 'https://www.sundhed.dk/borger/patienthaandbogen/psyke-hos-boern/sygdomme/adhd/adhd-hos-voksne/',
    guidance: 'https://www.sundhed.dk/sundhedsfaglig/kvalitet/kliniske-retningslinjer/selskaber/dmpg-adhd/udredning-af-adhd-hos-voksne-i-speciallaegepraksis/',
    young: 'https://www.sundhed.dk/borger/patienthaandbogen/psyke-hos-boern/sygdomme/adhd/adhd-hvornaar-boer-man-soege-hjaelp/',
    form: 'https://www.sundhed.dk/content/cms/69/139669_asrs_dansk.pdf'
  };
  const prompts = [
    {
      title: 'Hvad genkender du hos dig selv?',
      hint: 'Tænk på de seneste måneder.',
      summary: 'Det oplever jeg',
      choices: [
        'Jeg mister tråden i samtaler.',
        'Jeg går i stå, når jeg skal i gang med en opgave.',
        'Jeg har svært ved at holde styr på tiden.',
        'Jeg mærker uro, når jeg skal sidde stille.',
        'Jeg reagerer, før jeg når at tænke mig om.'
      ],
      examples: [
        'Tænk på en samtale, hvor du mistede tråden. Hvad gik du glip af?',
        'Vælg en konkret opgave. Hvad skete der, da du skulle i gang?',
        'Tænk på en dag, hvor tiden løb fra dig. Hvad betød det for dine planer?',
        'Beskriv en situation, hvor du mærkede uro. Hvad gjorde du bagefter?',
        'Tænk på en hurtig reaktion. Hvordan påvirkede den dig eller andre?'
      ]
    },
    {
      title: 'Hvor lægger du mærke til det?',
      hint: 'Det kan være forskelligt fra sted til sted.',
      summary: 'Her lægger jeg mærke til det',
      choices: ['Derhjemme', 'På arbejde', 'På min uddannelse', 'Sammen med andre', 'I min fritid']
    },
    {
      title: 'Hvad betyder det i din hverdag?',
      hint: 'Tænk også på den energi, du bruger på at få tingene til at fungere.',
      summary: 'Sådan påvirker det mig',
      choices: [
        'Jeg kommer for sent eller glemmer aftaler.',
        'Jeg bruger mange kræfter på at følge med.',
        'Jeg får ikke gjort det, jeg havde planlagt.',
        'Der opstår misforståelser eller konflikter.',
        'Det påvirker mig kun lidt.'
      ],
      exclusive: 4
    },
    {
      title: 'Hvornår husker du det fra?',
      hint: 'Det er helt i orden, hvis du er usikker.',
      summary: 'Så langt tilbage husker jeg det',
      single: true,
      choices: ['Fra barndommen', 'Fra teenageårene', 'Fra voksenlivet', 'Det kan jeg ikke huske']
    },
    {
      title: 'Hvad vil du spørge lægen om?',
      hint: 'Vælg det, du gerne vil tale om først.',
      summary: 'Mine spørgsmål',
      choices: [
        'Hvad kan forklare det, jeg oplever?',
        'Kan min søvn eller trivsel spille ind?',
        'Hvad kan hjælpe mig i hverdagen?',
        'Vil det give mening at blive undersøgt for ADHD?'
      ]
    }
  ];

  window.initScreening = function initScreening(api) {
    const root = document.getElementById('screening');
    const icon = (name,size=20) => api.icon(name,size);
    const btn = (op,label,style='',glyph='') =>
      `<button type="button" class="${style}" data-sc="${op}">${glyph?icon(glyph,18):''}${label}</button>`;
    const link = (url,text) => `<a href="${url}" rel="noreferrer noopener" referrerpolicy="no-referrer" target="_blank">${text}${icon('chevron-right',17)}</a>`;
    const seal = name => `<div class="sc-emblem" aria-hidden="true">${icon(name,37)}</div>`;
    const end = () => btn('clear','Ryd svar','sc-clear','eraser');
    root.innerHTML = `
      <h1 class="page-title">Har jeg ADHD?</h1>
      <p class="intro"></p>
      <div class="sc-shell">
        <div class="panel sc-page"></div>
        <p class="sc-private">${icon('info',17)}<span>Pusterum gemmer eller sender ingen svar. Dine valg forsvinder, når du forlader denne del af appen.</span></p>
      </div>`;
    const panel = root.querySelector('.sc-page'), intro = root.querySelector('.intro');
    let responses = [], step = -1;
    function render(kicker, content, moveFocus=true) {
      intro.textContent = kicker;
      panel.innerHTML = content;
      const heading = panel.querySelector('h2');
      heading.tabIndex = -1;
      if (moveFocus && !root.hidden) {
        window.scrollTo(0,0);
        heading.focus({preventScroll:true});
      }
    }
    function clear(moveFocus=false) {
      for (const choices of responses) choices.clear();
      responses = [];
      step = -1;
      render('Få hjælp til at sætte ord på din hverdag.',`
        <div class="sc-welcome">
          ${seal('brain')}
          <h2>Hvor gammel er du?</h2>
          <p>Som voksen kan du vælge en ASRS-selvtest eller få hjælp til en lægesamtale. Er du under 18, får du hjælp til at tale med en voksen.</p>
          <div class="sc-age">
            ${btn('adult','Jeg er fyldt 18 år','sc-raised')}
            ${btn('young','Jeg er under 18 år','sc-raised')}
          </div>
          <p class="sc-caution">Hverken en selvtest eller Pusterum kan afgøre, om du har ADHD.</p>
        </div>`,moveFocus);
    }
    function adult() {
      render('Værktøjer til voksne',`
        <h2>Hvad vil du gerne gøre?</h2>
        <div class="sc-more">
          <h3>Tag en ASRS-selvtest</h3>
          <p>ASRS v1.1 handler om typiske tegn på ADHD hos voksne. Du kan tage testen på en privat kliniks hjemmeside eller åbne skemaet som PDF.</p>
          ${link(links.test,'Start selvtest hos Nordisk Psykiatri')}
          ${link(links.form,'Dansk ASRS v1.1 på sundhed.dk (PDF)')}
          <p class="sc-caution">Begge links åbner en anden side med egne privatlivsvilkår. Pusterum modtager ikke resultatet. Tal med din læge, hvis du er bekymret, uanset resultatet.</p>
        </div>
        <div class="sc-more">
          <h3>Forbered en samtale med lægen</h3>
          <p>Besvar fem frivillige spørgsmål her i Pusterum. Du får et personligt oplæg uden point eller diagnose.</p>
          <div class="sc-actions">${responses.length ? btn('clear','Ryd svar','sc-back','eraser') : btn('clear','Tilbage','sc-back','undo-2')}${btn('start',responses.length?'Fortsæt':'Begynd her','primary','chevron-right')}</div>
        </div>`);
    }
    function young() {
      render('Du kan få hjælp, selvom du er i tvivl.',`
        <div class="sc-young">
          ${seal('sprout')}
          <h2>Tal med en voksen, du stoler på</h2>
          <p>Det kan være en forælder, en lærer eller en anden, du er tryg ved. Fortæl om en situation, der var svær for dig.</p>
          <blockquote>“Når læreren giver flere beskeder på én gang, glemmer jeg nogle gange, hvad jeg skal gøre først. Vil du hjælpe mig med at finde ud af, hvad jeg kan prøve?”</blockquote>
          <p>Du kan også tale med din læge. Hvis det er svært i skolen, kan en lærer hjælpe med at få kontakt til kommunens rådgivning for børn og unge (PPR).</p>
          ${link(links.young,'Hvornår kan man søge hjælp? · sundhed.dk')}
          ${btn('clear','Tilbage','sc-raised','undo-2')}
        </div>`);
    }
    function showStep(index) {
      if (index < 0) { step=-1;adult();return; }
      if (index === prompts.length) { summary(); return; }
      step = index;
      const q = prompts[index];
      render('Uformel refleksion for voksne',`
        <div class="sc-progress">
          <span>Spørgsmål ${index+1} af ${prompts.length}</span>
          ${end()}
        </div>
        <div class="sc-track" aria-hidden="true">${prompts.map((_,i)=>`<i class="${i<=index?'sc-lit':''}"></i>`).join('')}</div>
        <h2 id="sc-heading">${q.title}</h2>
        <p id="sc-hint">${q.hint} ${q.single ? 'Vælg ét svar.' : 'Vælg gerne flere.'}</p>
        <div class="sc-answers" role="group" aria-labelledby="sc-heading" aria-describedby="sc-hint">
          ${q.choices.map((choice,i)=>`<button type="button" data-choice="${i}" aria-pressed="${responses[index].has(i)}" class="sc-raised">
            <span class="sc-mark">${icon('check',15)}</span><span>${choice}</span></button>`).join('')}
        </div>
        <div class="sc-actions">
          ${btn('back','Tilbage','sc-back','undo-2')}
          ${btn('next',index===prompts.length-1 ? 'Se mit oplæg' : 'Næste','primary','chevron-right')}
        </div>
        <p class="sc-optional">Du kan gå videre uden at vælge.</p>
        ${index === 0 ? `<div class="sc-more"><details>
          <summary>Leder du efter ASRS?</summary>
          <p>Her bruger du Pusterums egne spørgsmål. Det separate ASRS-skema kan du gennemgå med din læge.</p>
          ${link(links.form,'Dansk ASRS v1.1 på sundhed.dk (PDF)')}
        </details></div>` : ''}`);
    }
    function choose(index) {
      const group = responses[step], q = prompts[step];
      if (group.has(index)) group.delete(index);
      else {
        if (q.single || q.exclusive === index) group.clear();
        if (q.exclusive !== undefined) group.delete(q.exclusive);
        group.add(index);
      }
      panel.querySelectorAll('[data-choice]').forEach(button=>{
        button.setAttribute('aria-pressed',String(group.has(Number(button.dataset.choice))));
      });
    }
    function summary() {
      step = prompts.length;
      const items = prompts.map((q,i) => {
        const selected = Array.from(responses[i],index=>q.choices[index]);
        if (!selected.length) return '';
        return `<div><dt>${q.summary}</dt><dd>${i===1 ? selected.join(' · ') : selected.join(' ')}</dd></div>`;
      }).join('');
      const firstExample = Array.from(responses[0])[0];
      const tip = prompts[0].examples[firstExample] ||
        'Vælg en situation, du gerne vil forstå bedre. Hvad skete der, og hvad betød det for dig?';
      render('Uformel refleksion for voksne',`
        <div class="sc-summary">
          <h2>Mit oplæg til lægen</h2>
          <p>Tal med din egen læge, hvis det bekymrer dig eller påvirker din hverdag. En faglig vurdering ser også på andre mulige årsager, fx søvnproblemer eller angst.</p>
          <p class="sc-caution">Dine svar kan hverken bekræfte eller udelukke ADHD.</p>
          ${items ? `<dl>${items}</dl>` : `<blockquote>“Jeg tænker på, om jeg kan have ADHD. Kan vi tale om, hvad jeg oplever i hverdagen?”</blockquote>`}
          <div class="sc-actions">
            ${btn('back','Ret svar','sc-raised','pencil')}${btn('clear','Ryd svar','primary','eraser')}
          </div>
          <h3>Giv et konkret eksempel</h3>
          <p>${tip} Fortæl også, om du genkender det fra barndommen, og om det er forskelligt hjemme, på arbejde eller under uddannelse.</p>
          <div class="sc-more">
            <h3>Vil du bruge et spørgeskema?</h3>
            <p>ASRS v1.1 er et særskilt skema til voksne. Du kan gennemgå det med din læge.</p>
            ${link(links.form,'Dansk ASRS v1.1 på sundhed.dk (PDF)')}
            <details><summary>Kilder og mere viden</summary>
              ${link(links.adult,'Patienthåndbogen · ADHD hos voksne')}
              ${link(links.guidance,'Klinisk retningslinje · Udredning af voksne')}
            </details>
          </div>
        </div>`);
    }
    panel.addEventListener('click',event=>{
      const b = event.target.closest('button');
      if (!b) return;
      if (b.hasAttribute('data-choice')) {
        choose(Number(b.dataset.choice));return;
      }
      switch(b.dataset.sc) {
        case 'young': young();break;
        case 'adult': adult();break;
        case 'start': if (!responses.length) responses=prompts.map(()=>new Set());showStep(0);break;
        case 'next': showStep(step+1);break;
        case 'back': showStep(step-1);break;
        case 'clear': clear(true);break;
      }
    });
    // Replace both memory and the displayed panel before a back/forward cache snapshot.
    window.addEventListener('pagehide',()=>clear());
    clear();
    return {enter(){clear();},leave(){clear();}};
  };
})();
