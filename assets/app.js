'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const all = selector => [...document.querySelectorAll(selector)];
  const cities = Array.isArray(window.LINKHUB_CITIES) ? window.LINKHUB_CITIES : [];
  const formatMoney = n => new Intl.NumberFormat('en-GB', {style:'currency',currency:'GBP',maximumFractionDigits:0}).format(n);
  const formatNumber = n => new Intl.NumberFormat('en-GB', {maximumFractionDigits:0}).format(n);
  const translate = text => window.LinkHubI18n?.t(text)||text;
  const normalize = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const menu = $('menuToggle'), nav = $('mainNav');
  function closeMenu() { if (menu && nav) { menu.setAttribute('aria-expanded','false'); nav.classList.remove('is-open'); } }
  if(menu && nav) {
    menu.addEventListener('click', () => { const opened=menu.getAttribute('aria-expanded')!=='true'; menu.setAttribute('aria-expanded',String(opened)); nav.classList.toggle('is-open',opened); });
    nav.querySelectorAll('a').forEach(link=>link.addEventListener('click',closeMenu));
    document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){closeMenu();menu.focus();} });
    const wide=window.matchMedia('(min-width:981px)');
    wide.addEventListener('change',e=>{if(e.matches)closeMenu();});
  }
  const reading=$('readingToggle');
  if(reading){
    let large=false;
    try { large=localStorage.getItem('linkhub-large-text')==='true'; } catch(_) {}
    const apply=()=>{document.documentElement.classList.toggle('larger-reading',large);reading.setAttribute('aria-pressed',String(large));reading.textContent=large?'Standard reading text':'Larger reading text';};
    apply();
    reading.addEventListener('click',()=>{large=!large;apply();try{localStorage.setItem('linkhub-large-text',String(large));}catch(_){} });
  }

  const barriers={
    money:['Financial barriers','A tight budget shouldn’t close the door.','The proposal combines free or subsidised learning with device loans and needs-based support during study, subject to funding.','Help with immediate costs makes starting possible. The separate £5,000 completion reward recognises commitment after the full programme.','support.html','Explore the support'],
    distance:['Geographical barriers','An opportunity needs to be within reach.','We propose local hubs near public transport, with flexible sessions and downloadable materials for study between visits.','Site selection would consider journey times and accessibility. A map pin alone does not make a learning space reachable.','hubs.html','Explore the locations'],
    digital:['Digital barriers','A device is only part of the answer.','Shared computers, device loans and guided practice would help learners access resources and develop digital confidence.','Students can practise searching, evaluating information and using technology with a teacher nearby.','learning.html','Try independent learning'],
    language:['Language barriers','Understand the lesson. Find your voice.','Multilingual guidance, language workshops and clear learning materials would help students participate with confidence.','The language of a lesson should not hide a learner’s ideas or potential. Support would reflect local needs.','teachers.html','Explore teaching and guidance'],
    time:['Time and caring responsibilities','Learning needs room in real life.','Flexible sessions, an agreed study plan and supported independent learning would help balance education with other responsibilities.','Regular reviews could adjust the plan when circumstances change, while preserving clear learning goals.','programme.html','See the programme'],
    confidence:['Social and accessibility barriers','Belonging is part of learning.','Welcoming spaces, accessible materials, individual adjustments and a trusted mentor would help learners ask questions and stay engaged.','Ask what support someone needs. Make progress visible and create a route to raise concerns without fear.','teachers.html','Meet the teaching approach']
  };
  all('[data-barrier]').forEach(button=>button.addEventListener('click',()=>{
    const data=barriers[button.dataset.barrier]; if(!data)return;
    all('[data-barrier]').forEach(item=>item.setAttribute('aria-pressed',String(item===button)));
    ['barrierLabel','barrierTitle','barrierText','barrierOutcome'].forEach((id,index)=>{$(id).textContent=data[index];});
    $('barrierLink').href=data[4];$('barrierLink').textContent=data[5];
  }));

  const hubDialog=$('hubDialog'); let opener=null;
  function openHub(id,eventSource){
    const city=cities.find(item=>item.id===id);if(!city||!hubDialog)return;
    opener=eventSource||document.activeElement;
    $('hubDialogImage').src=`assets/images/${city.id}.jpg`;
    $('hubDialogImage').alt=`City photograph of ${city.name}; a proposed LinkHub location`;
    $('hubDialogCountry').textContent=`${city.country} · proposed location`;
    $('hubDialogTitle').textContent=city.name;
    $('hubDialogDescription').textContent=city.description;
    $('hubDialogFacilities').textContent=city.facility;
    $('hubDialogSubjects').replaceChildren(...city.subjects.map(s=>{const span=document.createElement('span');span.textContent=s;return span;}));
    $('hubDialogMapLink').href=`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(city.name+', '+city.country)}`;
    hubDialog.showModal();document.body.style.overflow='hidden';
  }
  if(hubDialog){
    all('[data-open-hub]').forEach(button=>button.addEventListener('click',()=>openHub(button.dataset.openHub,button)));
    $('closeHubDialog').addEventListener('click',()=>hubDialog.close());
    hubDialog.addEventListener('click',e=>{if(e.target===hubDialog){const r=hubDialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)hubDialog.close();}});
    hubDialog.addEventListener('close',()=>{document.body.style.overflow='';if(opener&&opener.isConnected)opener.focus();});
  }
  const map=$('networkMap');let mapCountry='Spain';
  const placements={
    'madrid':[49,45],'barcelona':[84,33],'valencia':[70,60],'seville':[27,73],'zaragoza':[66,25],'malaga':[42,84],
    'luxembourg-city':[69,24],'esch-sur-alzette':[40,73],'differdange':[20,54],'dudelange':[72,86]
  };
  function renderMap(country){
    if(!map)return;
    mapCountry=country;
    $('mapCountryTitle').textContent=country;
    all('[data-map-country]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mapCountry===country)));
    const svgNS='http://www.w3.org/2000/svg';
    const svg=document.createElementNS(svgNS,'svg');svg.classList.add('map-outline');svg.setAttribute('viewBox','0 0 540 330');svg.setAttribute('aria-hidden','true');svg.setAttribute('preserveAspectRatio','none');
    const path=document.createElementNS(svgNS,'path');
    path.setAttribute('d',country==='Spain'?'M60 57 112 39 186 45 252 54 316 64 382 72 456 89 485 119 452 145 412 187 371 219 337 268 285 296 222 292 160 275 119 247 128 193 111 164 112 116 68 111Z':'M304 29 351 50 346 83 389 101 383 130 423 146 417 183 453 214 437 258 396 279 339 282 297 301 246 276 200 285 166 251 129 240 152 215 138 185 162 169 184 124 220 107 234 68 268 60Z');
    path.setAttribute('fill','#d0ddcf');path.setAttribute('stroke','#a2b9a6');path.setAttribute('stroke-width','1.3');svg.appendChild(path);
    const north=document.createElement('span');north.className='north-mark';north.setAttribute('aria-hidden','true');north.textContent='N';
    map.replaceChildren(svg,north);
    cities.filter(c=>c.country===country).forEach(city=>{
      const b=document.createElement('button');b.type='button';b.className='map-marker';b.style.left=placements[city.id][0]+'%';b.style.top=placements[city.id][1]+'%';b.setAttribute('aria-label',`Explore proposed hub in ${city.name}`);
      const dot=document.createElement('span');dot.className='map-dot';dot.setAttribute('aria-hidden','true');
      const label=document.createElement('span');label.className='map-label';label.textContent=city.name;
      b.append(dot,label);b.addEventListener('click',()=>openHub(city.id,b));map.appendChild(b);
    });
  }
  if(map){
    let filter='all';
    const search=$('hubSearch'),subject=$('subjectFilter'),cards=all('.hub-card');
    function filterHubs(){
      const query=normalize(search.value.trim()),selected=subject.value;
      let count=0;
      cards.forEach(card=>{const city=cities.find(c=>c.id===card.dataset.hub);const show=city&&(filter==='all'||city.country===filter)&&(selected==='all'||city.subjects.includes(selected))&&normalize([city.name,city.country,...city.subjects,translate(city.name),translate(city.country),...city.subjects.map(translate),card.querySelector('.tags')?.textContent||'',card.querySelector('h3')?.textContent||'',card.querySelector('.photo-tag')?.textContent||''].join(' ')).includes(query);card.hidden=!show;if(show)count++;});
      $('hubCount').textContent=`${count} proposed ${count===1?'hub':'hubs'}${filter==='all'?'':' in '+filter}`;
      $('hubEmpty').hidden=count!==0;
      all('[data-country-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.countryFilter===filter)));
    }
    all('[data-country-filter]').forEach(b=>b.addEventListener('click',()=>{filter=b.dataset.countryFilter;if(filter!=='all')renderMap(filter);filterHubs();}));
    all('[data-map-country]').forEach(b=>b.addEventListener('click',()=>renderMap(b.dataset.mapCountry)));
    window.addEventListener('linkhub:language',filterHubs);
    search.addEventListener('input',filterHubs);subject.addEventListener('change',filterHubs);
    $('resetHubs').addEventListener('click',()=>{filter='all';search.value='';subject.value='all';filterHubs();search.focus();});
    const param=new URLSearchParams(location.search).get('country');
    if(['Spain','Luxembourg'].includes(param))filter=param;
    renderMap(filter==='all'?'Spain':filter);filterHubs();
  }

  function downloadText(filename,text,type='text/plain;charset=utf-8'){
    if(filename==='LinkHub-investment-scenario.txt')text=text.split('\n').map(translate).join('\n');
    const blob=new Blob([text],{type});const url=URL.createObjectURL(blob);const link=document.createElement('a');link.href=url;link.download=filename;document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
  }
  if($('investmentCalculator')){
    const ids=['studentCount','completionRate','annualCost','programmeYears','accessCost','setupCost','rewardEligibility','contingencyRate'];
    const defaults={studentCount:1000,completionRate:75,annualCost:4000,programmeYears:3,accessCost:600,setupCost:250000,rewardEligibility:100,contingencyRate:10};
    let scenario=null;
    function calculate(){
      const inputs=ids.map($),valid=inputs.every(i=>i.checkValidity()&&Number.isFinite(Number(i.value)));
      $('studentCountValue').textContent=formatNumber(Number($('studentCount').value));
      $('completionRateValue').textContent=$('completionRate').value+'%';
      $('annualCostValue').textContent=formatMoney(Number($('annualCost').value))+' per learner';
      $('programmeYearsValue').textContent=$('programmeYears').value+' years';
      $('calcError').hidden=valid;$('exportScenario').disabled=!valid;
      if(!valid){$('calcError').textContent='Enter valid values within the limits shown. Support and setup must be non-negative; reward eligibility is 0–100% and contingency is 0–50%.';$('totalInvestment').textContent='—';$('expectedGraduates').textContent='—';$('costPerGraduate').textContent='—';$('costBar').replaceChildren();$('costBreakdown').replaceChildren();scenario=null;return;}
      const values=Object.fromEntries(ids.map(id=>[id,Number($(id).value)]));
      const n=values.studentCount,y=values.programmeYears,graduates=Math.round(n*values.completionRate/100),qualifying=Math.round(graduates*values.rewardEligibility/100);
      const teaching=n*values.annualCost*y,support=n*values.accessCost*y,rewards=qualifying*5000,setup=values.setupCost,subtotal=teaching+support+rewards+setup,contingency=subtotal*values.contingencyRate/100,total=subtotal+contingency;
      const rows=[['Teaching & operations',teaching,'teaching'],['Access support',support,'support'],['Completion rewards',rewards,'rewards'],['One-off setup',setup,'setup'],['Contingency',contingency,'contingency']];
      $('totalInvestment').textContent=formatMoney(total);$('investmentPeriod').textContent=`Across ${y} years, including ${values.contingencyRate}% contingency`;
      $('expectedGraduates').textContent=formatNumber(graduates);$('costPerGraduate').textContent=graduates?formatMoney(total/graduates):'—';
      $('calcStatus').textContent=graduates?`${formatNumber(qualifying)} expected qualifying learners × £5,000 once. Headcounts are rounded; funding is not secured.`:'No expected graduates in this scenario. Costs still accrue; cost per graduate is undefined.';
      $('costBar').replaceChildren(...rows.map(([label,amount,kind])=>{const s=document.createElement('span');s.className='cost-'+kind;s.style.width=(total?100*amount/total:0)+'%';s.title=label+': '+formatMoney(amount);return s;}));
      $('costBar').setAttribute('aria-label',rows.map(([label,amount])=>label+': '+formatMoney(amount)).join('; '));
      $('costBreakdown').replaceChildren(...rows.map(([label,amount,kind])=>{const li=document.createElement('li'),left=document.createElement('span'),right=document.createElement('span'),swatch=document.createElement('i');swatch.className='swatch cost-'+kind;swatch.setAttribute('aria-hidden','true');left.append(swatch,document.createTextNode(label));right.textContent=formatMoney(amount);li.append(left,right);return li;}));
      scenario={values,graduates,qualifying,teaching,support,rewards,setup,contingency,total};
    }
    ids.forEach(id=>$(id).addEventListener('input',calculate));
    function setPreset(pilot){const data={...defaults,...(pilot?{studentCount:100,setupCost:150000}:{})};Object.entries(data).forEach(([id,value])=>{$(id).value=String(value);});calculate();}
    $('resetScenario').addEventListener('click',()=>setPreset(false));$('networkPreset').addEventListener('click',()=>setPreset(false));$('pilotPreset').addEventListener('click',()=>setPreset(true));
    $('exportScenario').addEventListener('click',()=>{
      if(!scenario)return;const s=scenario,v=s.values;
      const text=['LINKHUB — ILLUSTRATIVE COHORT SCENARIO','All monetary amounts are GBP. No exchange conversion or secured funding.','',`Entrants: ${v.studentCount}`,`Expected completion: ${v.completionRate}%`,`Duration: ${v.programmeYears} years`,`Annual teaching/operations per entrant: ${formatMoney(v.annualCost)}`,`Annual access support per entrant: ${formatMoney(v.accessCost)}`,`Setup: ${formatMoney(v.setupCost)}`,`Reward eligibility among graduates: ${v.rewardEligibility}%`,`Contingency: ${v.contingencyRate}%`,'',`Expected graduates: ${s.graduates}`,`Expected reward recipients: ${s.qualifying}`,`Teaching and operations: ${formatMoney(s.teaching)}`,`Access support: ${formatMoney(s.support)}`,`One-off rewards: ${formatMoney(s.rewards)}`,`Setup: ${formatMoney(s.setup)}`,`Contingency: ${formatMoney(s.contingency)}`,`TOTAL: ${formatMoney(s.total)}`,`Cost per expected graduate: ${s.graduates?formatMoney(s.total/s.graduates):'Undefined (zero graduates)'}`,'','Assumes all entrants incur costs for the full duration. Expected headcounts are rounded. Reward is £5,000 once after the complete programme and teacher assessment. Excludes inflation, financing costs, attrition savings and benefit/return forecasts. Setup is an assumption, not a quote.'].join('\n');
      downloadText('LinkHub-investment-scenario.txt',text);
    });calculate();
  }
  const contact=$('contactForm');
  if(contact){let draft='';contact.addEventListener('submit',e=>{e.preventDefault();if(!contact.reportValidity())return;const name=$('contactName').value.trim(),message=$('contactMessage').value.trim();if(!message){$('contactMessage').setCustomValidity(translate('Please add a message.'));$('contactMessage').reportValidity();return;}draft=[translate('LINKHUB — ENQUIRY DRAFT (NOT SENT)'),'',`${translate('Name')}: ${name||translate('Not provided')}`,`${translate('Perspective')}: ${translate($('contactRole').value)}`,`${translate('City')}: ${translate($('contactCity').value)}`,`${translate('Topic')}: ${translate($('contactTopic').value)}`,'',message,'',translate('This is a local draft prepared in the LinkHub prototype. It has not been sent.')].join('\n');$('draftText').textContent=draft;$('draftPreview').hidden=false;$('draftPreview').scrollIntoView({block:'nearest',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});});
    $('contactMessage').addEventListener('input',()=>{$('contactMessage').setCustomValidity('');});
    $('downloadDraft').addEventListener('click',()=>{if(draft)downloadText('LinkHub-enquiry-draft.txt',draft);});
  }
})();
