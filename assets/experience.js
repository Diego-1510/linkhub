'use strict';
(() => {
  if (window.LinkHubExperience) return;
  const $ = id => document.getElementById(id);
  const all = selector => [...document.querySelectorAll(selector)];
  const t = text => { try { return window.LinkHubI18n?.t?.(text) || text; } catch (_) { return text; } };
  const escape = text => String(text).replace(/[&<>"']/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]));
  const e = text => escape(t(text));
  const money = amount => new Intl.NumberFormat('en-GB', {style:'currency',currency:'GBP',maximumFractionDigits:0}).format(amount);
  const number = amount => new Intl.NumberFormat('en-GB', {maximumFractionDigits:0}).format(amount);
  const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const fallbackCities = [
    ['madrid','Madrid','Spain'],['barcelona','Barcelona','Spain'],['valencia','Valencia','Spain'],['seville','Seville','Spain'],['zaragoza','Zaragoza','Spain'],['malaga','Málaga','Spain'],
    ['luxembourg-city','Luxembourg City','Luxembourg'],['esch-sur-alzette','Esch-sur-Alzette','Luxembourg'],['differdange','Differdange','Luxembourg'],['dudelange','Dudelange','Luxembourg']
  ].map(([id,name,country]) => ({id,name,country,focus:'A proposed place to learn and progress.',subjects:[]}));
  const cities = Array.isArray(window.LINKHUB_CITIES) && window.LINKHUB_CITIES.length ? window.LINKHUB_CITIES : fallbackCities;
  const rooms = [
    {id:'arrival',label:'Arrival & welcome',title:'A welcoming first step.',description:'A calm place to ask questions, meet a learning guide and work out what support would make starting easier.',features:['A personal welcome and a clear orientation','Help with timetables, devices and learning plans','Plain-language information and multilingual guidance'],purpose:'Knowing where to go and who can help can turn an uncertain first visit into a next step.'},
    {id:'quiet',label:'Quiet study',title:'Room to concentrate.',description:'A quieter setting for reading, revising and working independently, with support nearby when a learner needs it.',features:['Individual desks and low-distraction seating','Printed learning packs alongside digital resources','Adjustable lighting and agreed quiet hours'],purpose:'A peaceful place to study should be available even when home is busy, noisy or short on space.'},
    {id:'collaboration',label:'Collaboration',title:'Learn with other people.',description:'Flexible tables bring small groups together to discuss ideas, explain their thinking and turn a lesson into a shared project.',features:['Small-group workshops and peer practice','Project tables, writable surfaces and presentation space','Teacher guidance with time to practise independently'],purpose:'Working with others can build confidence, communication and a sense of belonging.'},
    {id:'digital',label:'Digital lab',title:'Devices, and help using them.',description:'Shared computers and guided practice would help learners access study materials and build practical digital skills.',features:['Computers, connectivity and a proposed device-loan desk','Practice with research, documents and digital projects','Accessible software and help evaluating information'],purpose:'Having a device and knowing how to use it are different challenges. The proposal addresses both.'},
    {id:'mentoring',label:'Mentoring',title:'Someone who knows your progress.',description:'A more private space for regular teacher reviews, honest questions and planning the next stage of a learner’s journey.',features:['Agreed learning goals and progress reviews','Portfolio feedback and employment-readiness discussions','Clear routes to specialist support and assessment appeals'],purpose:'A trusted person can help a learner stay engaged, adapt their plan and recognise the progress they are making.'},
    {id:'access',label:'Accessible amenities',title:'Access built into the plan.',description:'The whole hub would be assessed for access, comfort and dignity before a location could open.',features:['Step-free routes and accessible toilets','Clear signage, rest space and adjustable furniture','Individual adjustments shaped with learners'],purpose:'Accessibility is part of every room. An illustration is not a substitute for checking a real building with the people who will use it.'}
  ];
  let roomIndex = 0;
  let selectedCity = cities[0];
  const tour = document.querySelector('[data-virtual-tour]');

  function populateTourCities(preferred) {
    if (!tour) return;
    const choices = cities.filter(city => city.country === $('tourCountry').value);
    $('tourCity').replaceChildren(...choices.map(city => {
      const option = document.createElement('option'); option.value = city.id; option.textContent = t(city.name); return option;
    }));
    selectedCity = choices.find(city => city.id === preferred) || choices[0];
    if (!selectedCity) return;
    $('tourCity').value = selectedCity.id;
    renderTour(false);
  }

  function renderTour(announce = true) {
    if (!tour || !selectedCity) return;
    const room = rooms[roomIndex];
    const photo = $('tourCityPhoto');
    const imagePath = `assets/images/${selectedCity.id}.jpg`;
    if (photo.getAttribute('src') !== imagePath) photo.src = imagePath;
    photo.alt = t(selectedCity.name) + ' · ' + t('City photograph, not LinkHub premises');
    photo.style.objectPosition = selectedCity.id === 'malaga' ? '50% 75%' : selectedCity.id === 'barcelona' ? '50% 70%' : '50% 50%';
    $('tourCityCaption').textContent = t(selectedCity.name) + ' · ' + t('City photograph');
    $('tourCityFocus').textContent = t(selectedCity.focus || 'A proposed place to learn and progress.');
    $('tourCitySubjects').textContent = (selectedCity.subjects || []).map(t).join(' · ');
    $('tourRoomLabel').textContent = t(room.label);
    $('tourRoomTitle').textContent = t(room.title);
    $('tourRoomDescription').textContent = t(room.description);
    $('tourRoomPurpose').textContent = t(room.purpose);
    $('tourStep').textContent = `${roomIndex + 1} / ${rooms.length}`;
    $('tourProgress').value = roomIndex + 1;
    $('tourProgress').setAttribute('aria-valuetext', `${roomIndex + 1} / ${rooms.length}: ${t(room.label)}`);
    $('tourRoomFeatures').replaceChildren(...room.features.map(text => {const li = document.createElement('li'); li.textContent = t(text); return li;}));
    all('[data-tour-room]').forEach(button => {
      const active = button.dataset.tourRoom === room.id;
      button.setAttribute('aria-pressed', String(active));
      const label = rooms.find(item => item.id === button.dataset.tourRoom)?.label;
      if (label) {button.querySelector('span:nth-child(2)').textContent = t(label); button.setAttribute('aria-label', t(label));}
    });
    $('tourPrevious').disabled = roomIndex === 0;
    $('tourNext').disabled = roomIndex === rooms.length - 1;
    $('tourPrevious').textContent = t('Previous room');
    $('tourNext').textContent = t('Next room');
    if (announce) $('tourAnnouncement').textContent = t(selectedCity.name) + ' · ' + t(room.label) + ` · ${roomIndex + 1} / ${rooms.length}`;
  }

  function selectTour(cityId, chosenRoom = 0, scroll = false) {
    if (!tour) return false;
    const city = cities.find(item => item.id === cityId);
    if (city) {$('tourCountry').value = city.country; populateTourCities(city.id);}
    const requested = typeof chosenRoom === 'string' ? rooms.findIndex(room => room.id === chosenRoom) : Number(chosenRoom);
    roomIndex = Number.isFinite(requested) && requested >= 0 ? Math.min(requested, rooms.length - 1) : 0;
    renderTour();
    if (scroll) { $('virtual-tour').scrollIntoView({block:'start',behavior:reduceMotion() ? 'auto' : 'smooth'}); }
    return true;
  }

  if (tour) {
    const initialCity = new URLSearchParams(location.search).get('tour');
    const chosen = cities.find(city => city.id === initialCity) || cities[0];
    $('tourCountry').value = chosen.country;
    populateTourCities(chosen.id);
    $('tourCountry').addEventListener('change', () => {populateTourCities(); renderTour();});
    $('tourCity').addEventListener('change', () => {selectedCity = cities.find(city => city.id === $('tourCity').value); renderTour();});
    all('[data-tour-room]').forEach(button => {
      button.addEventListener('click', () => {roomIndex = rooms.findIndex(room => room.id === button.dataset.tourRoom); renderTour();});
      button.addEventListener('keydown', event => {
        let next = rooms.findIndex(room => room.id === button.dataset.tourRoom);
        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (next + 1) % rooms.length;
        else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (next + rooms.length - 1) % rooms.length;
        else if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = rooms.length - 1;
        else return;
        event.preventDefault(); roomIndex = next; renderTour();
        document.querySelector(`[data-tour-room="${rooms[next].id}"]`).focus();
      });
    });
    $('tourPrevious').addEventListener('click', () => {roomIndex = Math.max(0,roomIndex - 1); renderTour();});
    $('tourNext').addEventListener('click', () => {roomIndex = Math.min(rooms.length - 1,roomIndex + 1); renderTour();});
  }

  const slideTitles = [
    'Education within reach.','The barriers are real.','Support the whole learner.','Ten places. One shared purpose.','A pathway built around progress.',
    'See the idea working.','Recognise the whole journey.','Make the assumptions visible.','Measure what changes.','Start small. Make it count.'
  ];
  const speakerNotes = [
    'Open with the question: what stops someone with potential from getting the education they need? Introduce LinkHub as a proposed network of local spaces, independent study and personal guidance.',
    'These figures describe different groups and different skills. Do not rank Spain against Luxembourg using them. Spain’s figure concerns 18–24-year-olds; Luxembourg’s concerns eighth-graders. Neither is a LinkHub result.',
    'Use a concrete example: a learner may need a device, a quieter room and a flexible session at the same time. The idea is to coordinate practical support around that person.',
    'Spain is part of the original concept. The network includes six Spanish cities and four Luxembourg cities. These are candidate locations, not operating hubs or promised opening dates.',
    'The proposed full programme lasts two to five years. A teacher would agree the starting point and review progress. Qualifications, recognition and a real delivery model would need to be established before launch.',
    'Choose one demonstration rather than rushing through all of them. Try a short lesson and its quiz, explore a hub room, or change the completion rate in the cost simulator. The website can run locally without external image services.',
    'The original reward is £5,000 once, after the full programme and teacher assessment of commitment, progress and readiness for employment. It is not annual support. Funding is proposed. Starting-cost support needs its own budget.',
    'If this presentation is opened on the impact page, the figures follow the valid calculator inputs. Otherwise this is the 100-learner pilot preset. Every entrant incurs the full-duration teaching and support costs. No inflation, financing costs or return forecast is included.',
    'Agree a baseline and evaluation plan before starting. Count access and learning as well as completion. Follow up at six months and compare actual costs with relevant alternatives. No student outcomes have been achieved yet.',
    'Finish with a practical next step: consult learners and existing providers, choose one viable site, secure the funding and approvals, then test the idea. Expansion depends on evidence, local demand and delivery quality.'
  ];
  let slideIndex = 0, notesOpen = false, presentationOpener = null, savedOverflow = '', printState = null;
  try {const saved = Number(sessionStorage.getItem('linkhub.presentation.slide')); if (Number.isInteger(saved) && saved >= 0 && saved < slideTitles.length) slideIndex = saved;} catch (_) {}
  const dialog = $('linkhubPresentation');
  const pill = text => `<span class="lh-slide-pill">${e(text)}</span>`;
  const image = (city,alt,caption,extra='') => `<figure class="lh-slide-photo ${extra}"><img src="assets/images/${city}.jpg" alt="${e(alt)}"><figcaption>${e(caption)}</figcaption></figure>`;
  const heading = (eyebrow,title,description='') => `<div class="lh-slide-heading"><p class="eyebrow">${e(eyebrow)}</p><h2 id="presentationTitle">${e(title)}</h2>${description?`<p class="lh-slide-intro">${e(description)}</p>`:''}</div>`;
  const link = (href,label) => `<a class="lh-slide-link" href="${href}" data-presentation-link>${e(label)}</a>`;

  function currentScenario() {
    const defaults = {studentCount:100,completionRate:75,annualCost:4000,programmeYears:3,accessCost:600,setupCost:150000,rewardEligibility:100,contingencyRate:10};
    const inputs = Object.keys(defaults).map($);
    const fromCalculator = inputs.every(input => input && input.value !== '' && input.checkValidity() && Number.isFinite(Number(input.value)));
    const values = fromCalculator ? Object.fromEntries(Object.keys(defaults).map(key => [key,Number($(key).value)])) : defaults;
    const graduates = Math.round(values.studentCount * values.completionRate / 100);
    const recipients = Math.round(graduates * values.rewardEligibility / 100);
    const teaching = values.studentCount * values.annualCost * values.programmeYears;
    const support = values.studentCount * values.accessCost * values.programmeYears;
    const rewards = recipients * 5000;
    const subtotal = teaching + support + rewards + values.setupCost;
    const contingency = subtotal * values.contingencyRate / 100;
    return {...values,fromCalculator,graduates,recipients,teaching,support,rewards,contingency,total:subtotal+contingency};
  }

  function slideMarkup(index, forPrint = false) {
    let markup = '';
    if (index === 0) markup = `<div class="lh-slide-cover"><div>${heading('Spain & Luxembourg',slideTitles[index],'Your background shouldn’t determine your future.')}<p class="lh-slide-cover-copy">${e('Local spaces. Flexible learning. People who help you progress.')}</p><div class="lh-slide-pills">${pill('10 proposed locations')}${pill('2–5-year pathways')}${pill('A working prototype')}</div></div><div class="lh-slide-cover-photos">${image('luxembourg-city','Luxembourg City and the Alzette river','Luxembourg City')}${image('madrid','Madrid skyline at dusk','Madrid')}</div></div>`;
    if (index === 1) markup = `${heading('National evidence · different indicators',slideTitles[index])}<div class="lh-slide-stat-grid"><article><span class="lh-slide-stat">13.0%</span><h3>${e('Spain · 2024')}</h3><p>${e('18–24-year-olds with at most lower secondary education and no education or training in the preceding four weeks.')}</p><a href="https://op.europa.eu/webpub/eac/education-and-training-monitor/en/country-reports/spain.html" target="_blank" rel="noopener">${e('European Commission · 2025 report')}</a></article><article><span class="lh-slide-stat">44%</span><h3>${e('Luxembourg · 2023')}</h3><p>${e('Eighth-graders below ICILS Level 2 in computer and information literacy.')}</p><a href="https://op.europa.eu/webpub/eac/education-and-training-monitor/en/country-reports/luxembourg.html" target="_blank" rel="noopener">${e('European Commission · 2025 report')}</a></article></div><p class="lh-slide-footnote">${e('Different measures, not a country ranking. These are national statistics, not LinkHub outcomes.')}</p>`;
    if (index === 2) {
      const pairs = [['Money','Affordable learning, device loans and needs-based access support.'],['Distance','Local hubs near public transport and materials for study between visits.'],['Digital access','Shared computers and practical guidance, not just a connection.'],['Language','Multilingual guidance, language workshops and clear materials.'],['Time','Flexible sessions and a study plan that can adapt.'],['Access & confidence','Accessible spaces, individual adjustments and a trusted mentor.']];
      markup = `${heading('Six barriers · one coordinated response',slideTitles[index])}<div class="lh-slide-barriers">${pairs.map(([title,text])=>`<article><h3>${e(title)}</h3><p>${e(text)}</p></article>`).join('')}</div>`;
    }
    if (index === 3) markup = `${heading('The proposed network',slideTitles[index])}<div class="lh-slide-countries"><article>${image('madrid','Madrid skyline at dusk','Spain')}<h3>${e('6 cities in Spain')}</h3><p>${e('Madrid · Barcelona · Valencia · Seville · Zaragoza · Málaga')}</p></article><article>${image('luxembourg-city','Luxembourg City and the Alzette river','Luxembourg')}<h3>${e('4 cities in Luxembourg')}</h3><p>${e('Luxembourg City · Esch-sur-Alzette · Differdange · Dudelange')}</p></article></div><p class="lh-slide-footnote">${e('Candidate cities, not confirmed campuses. City photographs show places, not LinkHub buildings.')} ${link('about.html#photo-credits','Photo credits')}</p>`;
    if (index === 4) {
      const steps = [['Start','Agree a starting point, goals and support.'],['Learn','Build subject knowledge with teaching and practice.'],['Create','Apply skills in projects and a personal portfolio.'],['Review','Assess progress and prepare for employment or further study.']];
      markup = `${heading('A proposed 2–5-year programme',slideTitles[index])}<div class="lh-slide-pathway">${steps.map(([title,text])=>`<article><span class="lh-pathway-marker" aria-hidden="true"></span><h3>${e(title)}</h3><p>${e(text)}</p></article>`).join('')}</div><blockquote>${e('A flexible pace. Clear expectations. A teacher alongside you.')}</blockquote><p class="lh-slide-footnote">${e('Duration depends on the pathway and progress. Course recognition and delivery arrangements must be established before launch.')}</p>`;
    }
    if (index === 5) {
      const demos = [['learning.html#study-studio','Try a lesson','Learn a concept, answer a quiz and get feedback.'],['hubs.html#virtual-tour','Tour a proposed hub','Explore how the six spaces could support a learner.'],['programme.html','Build a pathway','Connect interests and circumstances to a possible route.'],['impact.html#investment','Explore the budget','Change the inputs and inspect the cost assumptions.']];
      markup = `${heading('A working demonstration',slideTitles[index],'Choose a feature to explore, then reopen the presentation to continue.')}<div class="lh-slide-demos">${demos.map(([href,title,text])=>`<a href="${href}" data-presentation-link><h3>${e(title)}</h3><p>${e(text)}</p><span>${e('Open demonstration')}</span></a>`).join('')}</div><p class="lh-slide-footnote">${e('Learning activities and planning tools demonstrate the idea. They do not enrol a student or issue a recognised qualification.')}</p>`;
    }
    if (index === 6) markup = `${heading('The original commitment reward',slideTitles[index])}<div class="lh-slide-reward"><div><strong>£5,000</strong><span>${e('Once, after the full programme.')}</span></div><div><h3>${e('Completion and teacher assessment')}</h3><p>${e('The proposed reward recognises commitment, progress and readiness for employment after two to five years.')}</p><p>${e('A clear assessment process and an appeal route would help keep decisions fair.')}</p><p class="lh-slide-footnote">${e('Funding is proposed. This is not an annual payment or support for immediate study costs. It does not guarantee a job.')}</p></div></div>${link('support.html','Read the reward proposal')}`;
    if (index === 7) {
      const s = currentScenario();
      const rows = [['Teaching & operations',s.teaching],['Access support',s.support],['One-off rewards',s.rewards],['Setup',s.setupCost],['Contingency',s.contingency]];
      markup = `${heading(s.fromCalculator?'Current calculator scenario':'Illustrative 100-learner pilot',slideTitles[index])}<div class="lh-slide-budget"><div><span class="lh-slide-budget-total">${money(s.total)}</span><p>${e('Total estimated cohort investment')}</p><div class="lh-slide-budget-facts"><span><strong>${number(s.studentCount)}</strong>${e('entrants')}</span><span><strong>${s.programmeYears}</strong>${e('years')}</span><span><strong>${number(s.graduates)}</strong>${e('expected graduates')}</span></div><p class="lh-slide-budget-assumptions">${e('Annual teaching & operations')}: ${money(s.annualCost)}. ${e('Annual access support')}: ${money(s.accessCost)}. ${e('Per entrant, per year.')}</p><p class="lh-slide-budget-assumptions">${e('Completion assumption')}: ${s.completionRate}%. ${e('Reward eligibility among graduates')}: ${s.rewardEligibility}%. ${e('Contingency')}: ${s.contingencyRate}%.</p></div><dl>${rows.map(([label,amount])=>`<div><dt>${e(label)}</dt><dd>${money(amount)}</dd></div>`).join('')}</dl></div><p class="lh-slide-footnote">${e('Full-duration costs for every entrant. Pounds preserve the original reward proposal; local euro budgets would need separate costing. No secured funding or return forecast.')} ${link('impact.html#investment','Open the investment simulator')}</p>`;
    }
    if (index === 8) {
      const measures = [['Access','Can learners attend and use the support?','At entry and after the first term'],['Learning','What improves against a starting baseline?','Each term and at completion'],['Progression','What happens in work, education or training?','At exit and six months later'],['Value','What does each learner and completion cost?','Annual and independent review']];
      markup = `${heading('A plan for accountable progress',slideTitles[index])}<div class="lh-slide-measures">${measures.map(([title,question,when])=>`<article><h3>${e(title)}</h3><p>${e(question)}</p><span>${e(when)}</span></article>`).join('')}</div><p class="lh-slide-footnote">${e('Record who benefits and who still faces barriers. Compare with existing services. No LinkHub outcomes are claimed.')}</p>`;
    }
    if (index === 9) markup = `<div class="lh-slide-closing">${heading('From a proposal to a careful pilot',slideTitles[index],'Bring learners, teachers and existing providers into the design.')}<ul><li>${e('Understand local demand and the support already available.')}</li><li>${e('Choose one viable site and secure funding and approvals.')}</li><li>${e('Test access, learning and costs before expanding.')}</li></ul><p class="lh-slide-last-word">${e('Opportunity should be something people can reach.')}</p><div class="lh-slide-pills">${link('hubs.html#virtual-tour','Explore the hubs')}${link('impact.html#investment','Examine the costs')}<button type="button" class="lh-slide-link" data-close-presentation>${e('Return to the website')}</button></div></div>`;
    return `<section class="lh-slide lh-slide-${index + 1}" data-slide-number="${index + 1}">${forPrint?markup.replace(/id="presentationTitle"/g,''):markup}</section>`;
  }

  function renderPresentation(announce = true) {
    if (!dialog) return;
    try {sessionStorage.setItem('linkhub.presentation.slide', String(slideIndex));} catch (_) {}
    $('presentationStage').innerHTML = slideMarkup(slideIndex);
    $('presentationCounter').textContent = `${slideIndex + 1} / ${slideTitles.length}`;
    $('presentationProgress').value = slideIndex + 1;
    $('presentationProgress').max = slideTitles.length;
    $('presentationProgress').setAttribute('aria-valuetext', `${slideIndex + 1} / ${slideTitles.length}: ${t(slideTitles[slideIndex])}`);
    $('presentationPrevious').disabled = slideIndex === 0;
    $('presentationNext').disabled = slideIndex === slideTitles.length - 1;
    $('presentationPrevious').textContent = t('Previous');
    $('presentationNext').textContent = t('Next');
    $('presentationNotesText').textContent = t(speakerNotes[slideIndex]);
    $('presentationNotes').hidden = !notesOpen;
    $('presentationNotesToggle').setAttribute('aria-pressed',String(notesOpen));
    $('presentationNotesToggle').textContent = t('Speaker notes');
    $('presentationPrint').textContent = t('Print all slides');
    $('presentationClose').setAttribute('aria-label',t('Close presentation'));
    $('presentationDots').replaceChildren(...slideTitles.map((title,index) => {
      const button = document.createElement('button'); button.type = 'button'; button.className = 'lh-slide-dot';
      button.setAttribute('aria-label', `${index + 1}: ${t(title)}`); button.title = `${index + 1}: ${t(title)}`;
      if (index === slideIndex) button.setAttribute('aria-current','step');
      button.innerHTML = '<span aria-hidden="true"></span>';
      button.addEventListener('click', () => {slideIndex = index; renderPresentation(); $('presentationStage').focus({preventScroll:true});});
      return button;
    }));
    $('presentationStage').scrollTop = 0;
    if (announce) $('presentationAnnouncement').textContent = `${slideIndex + 1} / ${slideTitles.length} · ${t(slideTitles[slideIndex])}`;
  }

  function openPresentation(index, opener) {
    if (!dialog) return false;
    if (Number.isFinite(Number(index))) slideIndex = Math.min(slideTitles.length - 1,Math.max(0,Math.floor(Number(index))));
    presentationOpener = opener || document.activeElement;
    renderPresentation();
    if (!dialog.open) {savedOverflow = document.body.style.overflow; dialog.showModal(); document.body.style.overflow = 'hidden';}
    $('presentationStage').focus({preventScroll:true});
    return true;
  }

  function finishPrint() {
    if (!printState) return;
    const state = printState; printState = null;
    state.node.remove(); document.body.classList.remove('lh-printing-deck');
    if (state.reopen && dialog) {dialog.showModal(); document.body.style.overflow = 'hidden'; $('presentationPrint').focus({preventScroll:true});}
    else document.body.style.overflow = savedOverflow;
  }

  function printPresentation() {
    if (printState) return;
    const node = document.createElement('div'); node.className = 'lh-print-deck';
    node.innerHTML = slideTitles.map((title,index)=>`<article class="lh-print-slide"><header><span>LinkHub · ${e('Spain & Luxembourg')}</span><span>${index + 1} / ${slideTitles.length}</span></header>${slideMarkup(index,true)}${notesOpen?`<aside><strong>${e('Speaker notes')}</strong><p>${e(speakerNotes[index])}</p></aside>`:''}<footer>${e('An education concept and working prototype. Locations, funding and qualifications are proposed.')}</footer></article>`).join('');
    printState = {node,reopen:Boolean(dialog?.open)};
    document.body.appendChild(node); document.body.classList.add('lh-printing-deck');
    if (dialog?.open) dialog.close();
    document.body.style.overflow = '';
    requestAnimationFrame(() => {try {window.print();} catch (_) {finishPrint();}});
  }

  if (dialog) {
    $('presentationPrevious').addEventListener('click',()=>{slideIndex=Math.max(0,slideIndex-1);renderPresentation();});
    $('presentationNext').addEventListener('click',()=>{slideIndex=Math.min(slideTitles.length-1,slideIndex+1);renderPresentation();});
    $('presentationClose').addEventListener('click',()=>dialog.close());
    $('presentationNotesToggle').addEventListener('click',()=>{notesOpen=!notesOpen;$('presentationNotes').hidden=!notesOpen;$('presentationNotesToggle').setAttribute('aria-pressed',String(notesOpen));});
    $('presentationPrint').addEventListener('click',printPresentation);
    dialog.addEventListener('close',()=>{if(printState)return;document.body.style.overflow=savedOverflow;if(presentationOpener?.isConnected)presentationOpener.focus({preventScroll:true});});
    dialog.addEventListener('click',event=>{
      if(event.target.closest('[data-close-presentation]')) dialog.close();
      if(event.target.closest('[data-presentation-link]')) dialog.close();
      if(event.target===dialog){const bounds=dialog.getBoundingClientRect();if(event.clientX<bounds.left||event.clientX>bounds.right||event.clientY<bounds.top||event.clientY>bounds.bottom)dialog.close();}
    });
    dialog.addEventListener('keydown',event=>{
      if(event.altKey||event.ctrlKey||event.metaKey||event.target.matches('input,textarea,select,[contenteditable=true]'))return;
      let next=slideIndex;
      if(event.key==='ArrowRight'||event.key==='PageDown')next++;
      else if(event.key==='ArrowLeft'||event.key==='PageUp')next--;
      else if(event.key==='Home')next=0;
      else if(event.key==='End')next=slideTitles.length-1;
      else if(event.key===' '&&!event.target.closest('button,a'))next++;
      else return;
      event.preventDefault();slideIndex=Math.min(slideTitles.length-1,Math.max(0,next));renderPresentation();
    });
    window.addEventListener('afterprint',finishPrint);
    const printMedia=window.matchMedia('print');
    if(printMedia.addEventListener)printMedia.addEventListener('change',event=>{if(!event.matches)finishPrint();});
    renderPresentation(false);
  }

  document.addEventListener('click',event=>{
    const opener=event.target.closest('[data-open-presentation]');
    if(opener){event.preventDefault();const requested=opener.hasAttribute('data-presentation-slide')?Number(opener.dataset.presentationSlide)-1:undefined;openPresentation(requested,opener);}
    const tourOpener=event.target.closest('[data-open-tour]');
    if(tourOpener&&tour){event.preventDefault();const openDialog=document.querySelector('dialog[open]');if(openDialog&&openDialog!==dialog)openDialog.close();selectTour(tourOpener.dataset.openTour,0,true);$('tourCity').focus({preventScroll:true});}
  });
  ['linkhub:language','linkhub:languagechange','linkhub-language-change'].forEach(eventName=>document.addEventListener(eventName,()=>{if(tour)populateTourCities(selectedCity?.id);if(dialog)renderPresentation(false);}));
  window.LinkHubExperience={openPresentation,selectTour,printPresentation,refresh:()=>{if(tour)populateTourCities(selectedCity?.id);renderPresentation(false);}};
})();
