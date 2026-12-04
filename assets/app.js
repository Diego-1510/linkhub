
(() => {
  const menuButton=document.getElementById('menuButton');
  const navLinks=document.getElementById('navLinks');
  if(menuButton&&navLinks){menuButton.addEventListener('click',()=>{const open=navLinks.classList.toggle('open');menuButton.setAttribute('aria-expanded',String(open));});}
  if(navLinks) navLinks.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>navLinks.classList.remove('open')));

  // Image fallback: if a remote image is unavailable, replace it with a styled city initial tile.
  document.querySelectorAll('img[data-fallback-label]').forEach(img=>{
    img.addEventListener('error',()=>{
      const fallback=document.createElement('div');
      fallback.className='lh-photo-fallback';
      fallback.setAttribute('role','img');
      fallback.setAttribute('aria-label',img.alt||'Location image unavailable');
      fallback.textContent=img.dataset.fallbackLabel||'LH';
      img.replaceWith(fallback);
    },{once:true});
  });

  const cities=[
    {name:'Madrid',country:'Spain',lat:40.4168,lon:-3.7038,photo:'photo-1533105079780-92b9be482077'},
    {name:'Barcelona',country:'Spain',lat:41.3874,lon:2.1686,photo:'photo-1583422409516-2895a77efded'},
    {name:'Valencia',country:'Spain',lat:39.4699,lon:-0.3763,photo:'photo-1539037116277-4db20889f2d4'},
    {name:'Seville',country:'Spain',lat:37.3891,lon:-5.9845,photo:'photo-1559386484-97dfc0e15539'},
    {name:'Zaragoza',country:'Spain',lat:41.6488,lon:-0.8891,photo:'photo-1509840841025-9088ba78a826'},
    {name:'Malaga',country:'Spain',lat:36.7213,lon:-4.4214,photo:'photo-1515443961218-a51367888e4b'},
    {name:'Luxembourg City',country:'Luxembourg',lat:49.6116,lon:6.1319,photo:'photo-1511818966892-d7d671e672a2'},
    {name:'Esch-sur-Alzette',country:'Luxembourg',lat:49.4958,lon:5.9806,photo:'photo-1519608487953-e999c86e7455'},
    {name:'Differdange',country:'Luxembourg',lat:49.5242,lon:5.8914,photo:'photo-1518005020951-eccb494ad742'},
    {name:'Dudelange',country:'Luxembourg',lat:49.4806,lon:6.0875,photo:'photo-1511818966892-d7d671e672a2'}
  ];
  const photoUrl=id=>`https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=82`;
  const modal=document.getElementById('lh-detail');
  function openCity(city){
    if(!modal)return;
    const img=document.getElementById('lh-detail-img');
    const title=document.getElementById('lh-detail-title');
    const copy=document.getElementById('lh-detail-text');
    const mapLink=document.getElementById('lh-detail-maplink');
    if(title)title.textContent=city.name+' LinkHub';
    if(copy)copy.textContent=`Proposed learning hub in ${city.name}, ${city.country}. This is a planned location, not a confirmed operating campus. Programme availability, facilities and local approvals would need to be established.`;
    if(img){img.onerror=()=>{img.style.display='none';};img.style.display='block';img.src=photoUrl(city.photo);img.alt='View of '+city.name;}
    if(mapLink)mapLink.href=`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(city.name+', '+city.country)}`;
    modal.classList.add('is-open');modal.setAttribute('aria-hidden','false');
  }
  function closeCity(){if(modal){modal.classList.remove('is-open');modal.setAttribute('aria-hidden','true');}}
  const close=document.getElementById('lh-detail-close');if(close)close.addEventListener('click',closeCity);
  if(modal)modal.addEventListener('click',e=>{if(e.target===modal)closeCity();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')closeCity();});

  // Dependency-free location map: clickable markers plotted from city coordinates.
  const map=document.getElementById('lh-map');
  if(map){
    map.innerHTML='<h3 class="lh-map-title">Explore our proposed hub locations</h3><p class="lh-map-subtitle">An interactive location overview of Spain and Luxembourg — no external map service required</p><div class="lh-map-inner" role="group" aria-label="Schematic map of proposed LinkHub locations"></div><div class="lh-map-legend"><span>● Spain</span><span>● Luxembourg</span><span>Select a marker to view hub details</span></div>';
    const canvas=map.querySelector('.lh-map-inner');
    // Project longitude/latitude into a Europe-focused schematic map viewport.
    cities.forEach(city=>{
      const x=7+((city.lon+11)/29)*86;
      const y=10+((53-city.lat)/20)*78;
      const marker=document.createElement('button');marker.type='button';marker.className='lh-map-marker';
      marker.style.left=x+'%';marker.style.top=y+'%';marker.setAttribute('aria-label','Open '+city.name+' hub details');
      const label=document.createElement('span');label.textContent=city.name;marker.appendChild(label);
      marker.addEventListener('click',()=>openCity(city));canvas.appendChild(marker);
    });
  }
  // Add real photos to hub cards; if a remote photo fails, the JS fallback keeps the layout intact.
  const hubList=document.getElementById('hubList');
  if(hubList){
    cities.forEach(city=>{
      const card=[...hubList.querySelectorAll('.hub-card')].find(el=>(el.dataset.city||'').toLowerCase()===city.name.toLowerCase());
      if(!card)return;
      if(!card.querySelector('.lh-hub-photo')){
        const img=document.createElement('img');img.className='lh-hub-photo';img.loading='lazy';img.decoding='async';img.alt='View of '+city.name;img.dataset.fallbackLabel=city.name.slice(0,1);img.src=photoUrl(city.photo);
        const heading=card.querySelector('h3');card.insertBefore(img,heading||card.firstChild);
      }
      card.setAttribute('tabindex','0');card.setAttribute('role','button');
      card.addEventListener('click',()=>openCity(city));
      card.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openCity(city);}});
    });
  }

  // Hub search and filters retained from V3.
  const search=document.getElementById('hubSearch'),country=document.getElementById('countryFilter'),subject=document.getElementById('subjectFilter');
  const cards=[...document.querySelectorAll('.hub-card')],empty=document.getElementById('hubEmpty');
  function filterHubs(){if(!search||!country||!subject)return;const q=search.value.trim().toLowerCase(),c=country.value,s=subject.value.toLowerCase();let shown=0;cards.forEach(card=>{const city=(card.dataset.city||'').toLowerCase(),subjects=(card.dataset.subject||'').toLowerCase();const ok=(city.includes(q)||subjects.includes(q))&&(c==='all'||card.dataset.country===c)&&(s==='all'||subjects.includes(s));card.classList.toggle('hidden',!ok);if(ok)shown++;});if(empty)empty.classList.toggle('hidden',shown!==0);}
  if(search)search.addEventListener('input',filterHubs);if(country)country.addEventListener('change',filterHubs);if(subject)subject.addEventListener('change',filterHubs);

  // Original budget calculator and prototype contact form.
  const studentCount=document.getElementById('studentCount'),studentNumber=document.getElementById('studentNumber'),budgetResult=document.getElementById('budgetResult');
  function updateCalculator(){if(!studentCount||!studentNumber||!budgetResult)return;const count=Number(studentCount.value);studentNumber.textContent=count.toLocaleString('en-GB');budgetResult.textContent=(count*5000).toLocaleString('en-GB',{style:'currency',currency:'GBP',maximumFractionDigits:0});}
  if(studentCount){studentCount.addEventListener('input',updateCalculator);updateCalculator();}
  const form=document.getElementById('contactForm');if(form)form.addEventListener('submit',e=>{e.preventDefault();const msg=document.getElementById('formMessage');if(msg)msg.textContent='Thank you. This is a demonstration form and has not sent or stored your message.';});
})();
