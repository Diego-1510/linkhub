/* My LinkHub: a local-first learning workspace with an optional authenticated service adapter. */
(() => {
  'use strict';
  const STORE_KEY='linkhub-v7-portal-v1', LEARNING_KEY='linkhub-v6-learning-v1', PLAN_KEY='linkhub-v7-plan-v1';
  const MAX_IMPORT_BYTES=250000;
  const cities={madrid:'Madrid',barcelona:'Barcelona',valencia:'Valencia',seville:'Seville',zaragoza:'Zaragoza',malaga:'Málaga','luxembourg-city':'Luxembourg City','esch-sur-alzette':'Esch-sur-Alzette',differdange:'Differdange',dudelange:'Dudelange'};
  const subjects={economics:'Economics',mathematics:'Mathematics',business:'Business',english:'English',computing:'Computing',biology:'Biology'};
  const lessonSubjects={'eco-scarcity':'economics','eco-human-capital':'economics','math-percentages':'mathematics','math-data':'mathematics','biz-costs':'business','biz-needs':'business','eng-argument':'english','eng-sources':'english','comp-algorithms':'computing','comp-data':'computing','bio-cells':'biology','bio-ecosystems':'biology'};
  const pathways={technology:'Technology & digital skills',enterprise:'Business & enterprise',communication:'Languages & communication',science:'Science & the environment',foundations:'Build my foundations',exploring:'Still exploring'};
  const supportNames={device:'Access to a device',internet:'Reliable internet','study-space':'A quiet study space',language:'Language support','flexible-hours':'Flexible hours',mentoring:'Guidance from a mentor',accessibility:'A conversation about access'};
  const topics={learning:'Learning support',pathway:'Choosing a pathway','study-plan':'Building a study routine',access:'Access and support'};
  const recipients={'learning-team':'Learning team','support-team':'Support team','programme-team':'Programme enquiries'};
  const timeNames={morning:'Morning',afternoon:'Afternoon',evening:'Evening',flexible:'Flexible'};
  const formats={online:'Online',hub:'At a proposed hub, when available',either:'Either'};
  const weekdays=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
  const own=(object,key)=>Object.prototype.hasOwnProperty.call(object,key);
  const record=value=>Boolean(value)&&typeof value==='object'&&!Array.isArray(value);
  const copy=value=>JSON.parse(JSON.stringify(value));
  const now=()=>new Date().toISOString();
  const t=text=>window.LinkHubI18n?.t?.(text)||text;
  const format=(template,values={})=>t(template).replace(/\{([a-zA-Z]+)\}/g,(_,key)=>String(values[key]??''));
  const fail=label=>{throw new Error(format('Invalid {field} in the saved data.',{field:t(label)}));};
  const cleanString=(value,max,label,required=false)=>{
    if(typeof value!=='string')fail(label);
    const text=value.normalize('NFC').trim();
    if(text.length>max||/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(text)||(required&&!text))fail(label);
    return text;
  };
  const enumValue=(value,allowed,label,optional=false)=>{
    if(optional&&value==='')return '';
    if(typeof value!=='string'||!allowed.includes(value))fail(label);return value;
  };
  const bounded=(value,min,max,label,integer=false)=>{if(typeof value!=='number'||!Number.isFinite(value)||value<min||value>max||(integer&&!Number.isInteger(value)))fail(label);return value;};
  const iso=(value,label)=>{
    if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/.test(value)||!Number.isFinite(Date.parse(value)))fail(label);
    const expected=value.includes('.')?value.replace(/\.(\d{1,3})Z$/,(_,fraction)=>`.${fraction.padEnd(3,'0')}Z`):value.replace(/Z$/,'.000Z');
    const canonical=new Date(value).toISOString();if(canonical!==expected)fail(label);return canonical;
  };
  const dateOnly=value=>{if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value)||!Number.isFinite(Date.parse(`${value}T12:00:00Z`))||new Date(`${value}T12:00:00Z`).toISOString().slice(0,10)!==value)fail('preferred date');return value;};
  const identifier=(value,label)=>{const text=cleanString(value,100,label,true);if(!/^[a-zA-Z0-9._:-]+$/.test(text))fail(label);return text;};
  const array=(value,max,label)=>{if(!Array.isArray(value)||value.length>max)fail(label);return value;};
  function emptyState(){return{schemaVersion:1,ownerId:null,updatedAt:now(),profile:{name:'',city:'',goal:'',updatedAt:'1970-01-01T00:00:00.000Z'},application:null,sessions:[],messages:[],learning:{completed:[],best:{}},plan:null};}
  function validateLearning(value){
    if(!record(value))fail('learning progress');
    const selected=new Set(array(value.completed,24,'completed lessons').map(id=>enumValue(id,Object.keys(lessonSubjects),'lesson ID')));
    const completed=Object.keys(lessonSubjects).filter(id=>selected.has(id));
    if(!record(value.best)||Object.keys(value.best).length>6)fail('quiz scores');const best={};
    Object.keys(value.best).forEach(key=>{enumValue(key,Object.keys(subjects),'quiz subject');best[key]=bounded(value.best[key],0,4,'quiz score',true);});
    return{completed,best};
  }
  function validatePlan(value){
    if(value===null)return null;if(!record(value))fail('study plan');
    const hours=bounded(value.hours,1,20,'study hours'),days=bounded(value.days,2,7,'study days',true);
    if(Math.round(hours*2)!==hours*2)fail('study-hour increment');
    const chosen=[...new Set(array(value.subjects,6,'plan subjects').map(key=>enumValue(key,Object.keys(subjects),'plan subject')))];if(!chosen.length)fail('plan subjects');
    const rows=array(value.rows,60,'plan sessions').map(item=>{if(!record(item))fail('plan session');return{day:enumValue(item.day,weekdays,'plan day'),subject:enumValue(item.subject,chosen,'plan subject'),focus:cleanString(item.focus,160,'plan focus',true),minutes:bounded(item.minutes,1,50,'session minutes',true)};});
    if(rows.reduce((sum,item)=>sum+item.minutes,0)!==Math.round(hours*60)||new Set(rows.map(item=>item.day)).size!==days||new Set(rows.map(item=>item.subject)).size!==chosen.length)fail('plan totals');
    return{hours,days,subjects:chosen,rows,savedAt:iso(value.savedAt,'plan date')};
  }
  const statusValue=(value,imported)=>{enumValue(value,['draft','submitted','unverified'],'delivery status');return imported&&value!=='draft'?'unverified':value;};
  function metadata(value,imported){return{id:identifier(value.id,'draft ID'),status:statusValue(value.status,imported),remoteId:!imported&&value.remoteId!==null&&value.remoteId!==undefined?identifier(value.remoteId,'service ID'):null,updatedAt:iso(value.updatedAt,'draft date')};}
  function validateApplication(value,imported=false){
    if(value===null)return null;if(!record(value))fail('application');
    return{...metadata(value,imported),name:cleanString(value.name,80,'applicant name'),city:enumValue(value.city,Object.keys(cities),'application city'),pathway:enumValue(value.pathway,Object.keys(pathways),'learning direction'),weeklyHours:bounded(value.weeklyHours,1,40,'available hours',true),goals:cleanString(value.goals,2000,'learning goals',true),support:[...new Set(array(value.support,7,'support preferences').map(key=>enumValue(key,Object.keys(supportNames),'support preference')))]};
  }
  function validateSession(value,imported=false){
    if(!record(value))fail('session request');
    return{...metadata(value,imported),city:enumValue(value.city,Object.keys(cities),'session city'),topic:enumValue(value.topic,Object.keys(topics),'session topic'),preferredDate:dateOnly(value.preferredDate),timeWindow:enumValue(value.timeWindow,Object.keys(timeNames),'time preference'),format:enumValue(value.format,Object.keys(formats),'session format'),notes:cleanString(value.notes,2000,'session notes')};
  }
  function validateMessage(value,imported=false){
    if(!record(value))fail('message');
    return{...metadata(value,imported),recipient:enumValue(value.recipient,Object.keys(recipients),'message recipient'),subject:cleanString(value.subject,120,'message subject',true),body:cleanString(value.body,2000,'message body',true)};
  }
  function validateState(value,{imported=false}={}){
    if(!record(value)||value.schemaVersion!==1)fail('backup version');
    if(!record(value.profile))fail('visitor profile');
    const profile={name:cleanString(value.profile.name,80,'profile name'),city:enumValue(value.profile.city,Object.keys(cities),'profile city',true),goal:cleanString(value.profile.goal,500,'profile goal'),updatedAt:iso(value.profile.updatedAt,'profile date')};
    const sessions=array(value.sessions,20,'session requests').map(item=>validateSession(item,imported));
    const messages=array(value.messages,20,'messages').map(item=>validateMessage(item,imported));
    if(new Set(sessions.map(item=>item.id)).size!==sessions.length||new Set(messages.map(item=>item.id)).size!==messages.length)fail('duplicate draft IDs');
    return{schemaVersion:1,ownerId:imported||value.ownerId===null||value.ownerId===undefined?null:identifier(value.ownerId,'account ID'),updatedAt:iso(value.updatedAt,'workspace date'),profile,application:validateApplication(value.application,imported),sessions,messages,learning:validateLearning(value.learning),plan:validatePlan(value.plan)};
  }
  function parseBackup(text){
    if(typeof text!=='string'||new TextEncoder().encode(text).length>MAX_IMPORT_BYTES)fail('backup size');
    let envelope;try{envelope=JSON.parse(text);}catch(_){throw new Error('This file is not valid JSON. Choose a LinkHub backup file.');}
    if(!record(envelope)||envelope.format!=='LinkHub learner backup'||envelope.version!==1)throw new Error('This is not a supported LinkHub learner backup.');
    return validateState(envelope.data,{imported:true});
  }
  const newer=(a,b,key='updatedAt')=>!a?b:!b?a:Date.parse(a[key])>=Date.parse(b[key])?a:b;
  function mergeStates(local,remote){
    const left=validateState(local),right=validateState(remote),merged=copy(newer(left,right));
    if(left.ownerId&&right.ownerId&&left.ownerId!==right.ownerId)throw new Error('Workspaces from different accounts cannot be merged.');
    merged.ownerId=left.ownerId||right.ownerId;
    merged.profile=copy(newer(left.profile,right.profile));merged.application=copy(newer(left.application,right.application));
    for(const key of ['sessions','messages']){const indexed=new Map();[...left[key],...right[key]].forEach(item=>indexed.set(item.id,newer(indexed.get(item.id),item)));merged[key]=[...indexed.values()].sort((a,b)=>Date.parse(b.updatedAt)-Date.parse(a.updatedAt)).slice(0,20);}
    merged.learning={completed:[...new Set([...left.learning.completed,...right.learning.completed])],best:{}};
    for(const subject of Object.keys(subjects)){const scores=[left.learning.best[subject],right.learning.best[subject]].filter(Number.isInteger);if(scores.length)merged.learning.best[subject]=Math.max(...scores);}
    merged.plan=copy(newer(left.plan,right.plan,'savedAt'));return validateState(merged);
  }
  const escapeHTML=value=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  function recordData(state,name,issuedAt=now()){
    const valid=validateState(state);const learner=cleanString(name,80,'record name')||'A LinkHub learner';
    return{learner,issuedAt:iso(issuedAt,'record date'),reference:`LH-PRACTICE-${issuedAt.replace(/\D/g,'').slice(0,14)}`,completed:valid.learning.completed.length,quizzes:Object.keys(valid.learning.best).length,subjects:Object.keys(subjects).map(key=>({key,name:subjects[key],completed:valid.learning.completed.filter(id=>lessonSubjects[id]===key).length,best:own(valid.learning.best,key)?valid.learning.best[key]:null}))};
  }
  function recordHTML(data){
    // Every dynamic field is escaped, including names. No scripts or external resources are emitted.
    const rows=data.subjects.map(item=>`<div><strong>${escapeHTML(t(item.name))}</strong><span>${escapeHTML(format('{count} / 2 lessons',{count:item.completed}))}</span><span>${escapeHTML(item.best===null?t('Quiz not attempted'):format('Best quiz: {score} / 4',{score:item.best}))}</span></div>`).join('');
    const disclaimer=t('Self-reported lesson activity and practice quiz scores. This is not an accredited qualification, confirmation of completing the LinkHub programme, or evidence of eligibility for the £5,000 commitment reward.');
    return `<!doctype html><html lang="${escapeHTML(document.documentElement.lang||'en')}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHTML(t('LinkHub learning studio record'))}</title><style>body{margin:0;padding:24px;background:#ecefe8;color:#132f43;font-family:Arial,sans-serif;line-height:1.6}.sheet{box-sizing:border-box;max-width:980px;margin:auto;padding:55px 45px;background:#fffdf6;border:2px solid #b58a48;outline:1px solid #c8b58c;outline-offset:-10px;text-align:center}.brand{font:32px Georgia,serif;letter-spacing:-2px}.brand span{color:#9e793d}.kicker{font-size:11px;text-transform:uppercase;letter-spacing:3px;margin:12px 0 34px;color:#846a3e}h1{font:42px/1.2 Georgia,serif;margin:0 0 20px}.intro{font-size:14px;color:#64756c}.name{font:34px/1.3 Georgia,serif;overflow-wrap:anywhere;margin:12px 0 22px}.summary{font-size:15px}.subjects{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px;border-top:1px solid #d6cdb9;border-bottom:1px solid #d6cdb9;padding:24px 0;margin:28px 0}.subjects strong,.subjects span{display:block;font-size:13px}.subjects strong{font-size:14px;margin-bottom:3px}.foot{display:flex;justify-content:space-between;gap:15px;font-size:11px;color:#607268}.note{font-size:11px;max-width:720px;margin:25px auto 0;color:#607268}@media(max-width:600px){body{padding:10px}.sheet{padding:35px 20px}h1{font-size:30px}.name{font-size:27px}.subjects{grid-template-columns:1fr 1fr}.foot{flex-direction:column}}@media print{body{padding:0;background:white}.sheet{max-width:none;padding:18mm 12mm;break-inside:avoid;-webkit-print-color-adjust:exact;print-color-adjust:exact}}</style></head><body><main class="sheet"><div class="brand">Link<span>Hub</span></div><p class="kicker">${escapeHTML(t('Curiosity · practice · progress'))}</p><h1>${escapeHTML(t('Learning studio record'))}</h1><p class="intro">${escapeHTML(t('A personal record of practice for'))}</p><p class="name">${escapeHTML(data.learner)}</p><p class="summary">${escapeHTML(format('Lessons marked complete: {completed}. Subject quizzes attempted: {quizzes}.',{completed:data.completed,quizzes:data.quizzes}))}</p><div class="subjects">${rows}</div><div class="foot"><span>${escapeHTML(new Date(data.issuedAt).toLocaleDateString(document.documentElement.lang||'en',{year:'numeric',month:'long',day:'numeric'}))}</span><span>${escapeHTML(data.reference)}</span></div><p class="note">${escapeHTML(disclaimer)}</p></main></body></html>`;
  }
  window.LinkHubPortalLogic=Object.freeze({emptyState,validateState,validateLearning,validatePlan,parseBackup,mergeStates,recordData,recordHTML,escapeHTML,keys:{portal:STORE_KEY,learning:LEARNING_KEY,plan:PLAN_KEY},schemaVersion:1});
  const $=id=>document.getElementById(id);if(!$('my-linkhub'))return;
  const make=(tag,text,className)=>{const element=document.createElement(tag);if(text!==undefined)element.textContent=text;if(className)element.className=className;return element;};
  const translated=(tag,text,className)=>make(tag,t(text),className);
  const put=(id,text)=>{$(id).textContent=text;};
  const uid=prefix=>`${prefix}-${globalThis.crypto?.randomUUID?.()||`${Date.now().toString(36)}-${Math.random().toString(36).slice(2,12)}`}`;
  const localDate=()=>{const d=new Date();return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;};
  const showDate=value=>new Date(value).toLocaleDateString(document.documentElement.lang||'en',{year:'numeric',month:'short',day:'numeric'});
  let state=emptyState(),storageAvailable=true,adapter=null,session=null,remoteVersion=null,syncTimer=null,syncInFlight=null,syncQueued=false,syncPaused=false,connectionEpoch=0;
  let currentRecord=null,confirmation=null,restoring=false,lockedOwnerState=null;
  function notify(message,error=false){put('portal-status',t(message));$('portal-status').classList.toggle('is-error',error);}
  try{const saved=localStorage.getItem(STORE_KEY);if(saved){try{state=validateState(JSON.parse(saved));}catch(_){notify('The saved workspace could not be read. You can start again or restore a valid backup.',true);}}}catch(_){storageAvailable=false;notify('Browser storage is unavailable. Your workspace will last for this visit; download a backup before leaving.',true);}
  // Hosted pages never render account-owned cached data before /me confirms its owner.
  if(window.LINKHUB_CONFIG?.hosted&&state.ownerId){lockedOwnerState=state;state=emptyState();pushLearning({writeStorage:false});}
  function combineLearning(left,right){const best={};for(const key of Object.keys(subjects)){const scores=[left.best[key],right.best[key]].filter(Number.isInteger);if(scores.length)best[key]=Math.max(...scores);}return validateLearning({completed:[...new Set([...left.completed,...right.completed])],best});}
  function pullLearning(){
    try{const incoming=window.LinkHubLearning?.getProgress?.()||JSON.parse(localStorage.getItem(LEARNING_KEY)||'null');if(incoming)state.learning=combineLearning(state.learning,validateLearning(incoming));}catch(_){}
    try{const incoming=window.LinkHubLearning?.getPlan?.()||JSON.parse(localStorage.getItem(PLAN_KEY)||'null');if(incoming)state.plan=copy(newer(state.plan,validatePlan(incoming),'savedAt'));}catch(_){}
  }
  function pushLearning({writeStorage=true}={}){
    restoring=true;
    try{window.LinkHubLearning?.replaceProgress?.(copy(state.learning),{notify:false,persist:writeStorage});window.LinkHubLearning?.replacePlan?.(copy(state.plan),{notify:false,persist:writeStorage});}finally{restoring=false;}
    if(writeStorage){try{localStorage.setItem(LEARNING_KEY,JSON.stringify(state.learning));if(state.plan)localStorage.setItem(PLAN_KEY,JSON.stringify(state.plan));else localStorage.removeItem(PLAN_KEY);}catch(_){storageAvailable=false;}}
  }
  function scrubPrivateFields(){
    $('portal-profile-form').reset();$('portal-application-form').reset();$('portal-session-form').reset();$('portal-message-form').reset();$('portal-record-name').value='';
    currentRecord=null;confirmation=null;if($('portal-confirm-dialog').open)$('portal-confirm-dialog').close();if($('portal-record-dialog').open)$('portal-record-dialog').close();
    put('portal-record-learner',t('A LinkHub learner'));put('portal-record-summary','');put('portal-record-date','');put('portal-record-reference','');$('portal-record-subjects').replaceChildren();
    const conversation=$('learn-conversation');if(conversation)conversation.replaceChildren(translated('p','Choose a lesson and ask about its topic, or try one of the prompts.','learn-helper-message'));
    if($('learn-helper-input'))$('learn-helper-input').value='';
  }
  function disconnectBoundary(message,{dropAdapter=true}={}){
    const owner=state.ownerId||lockedOwnerState?.ownerId,ownedCurrent=Boolean(state.ownerId);
    connectionEpoch++;clearTimeout(syncTimer);syncQueued=false;syncPaused=true;session=null;remoteVersion=null;if(dropAdapter)adapter=null;
    if(owner){
      if(ownedCurrent){state=emptyState();scrubPrivateFields();}
      lockedOwnerState=null;pushLearning({writeStorage:false});
      // Another tab may already have saved a different account or anonymous work.
      // Clear only the old owner's cache, never that newer visitor/account workspace.
      try{const stored=JSON.parse(localStorage.getItem(STORE_KEY)||'null');if(!stored||stored.ownerId===owner){localStorage.removeItem(STORE_KEY);localStorage.removeItem(LEARNING_KEY);localStorage.removeItem(PLAN_KEY);}}catch(_){storageAvailable=false;}
      renderAll({forms:ownedCurrent});
    }else renderConnection();
    window.dispatchEvent(new CustomEvent('linkhub:portal-connection',{detail:{connected:false}}));
    if(message)notify(message);
  }
  function persist({remote=true,stamp=true}={}){
    if(stamp)state.updatedAt=now();
    try{localStorage.setItem(STORE_KEY,JSON.stringify(state));storageAvailable=true;}catch(_){storageAvailable=false;}
    renderOverview();renderRecord();renderConnection();
    if(remote&&session&&adapter&&!syncPaused){clearTimeout(syncTimer);syncTimer=setTimeout(()=>syncRemote().catch(()=>{}),500);}
  }
  function renderConnection(){
    const signed=Boolean(session),canSignIn=Boolean(adapter?.signIn);
    put('portal-mode',signed?t('Connected account'):t('On this device'));
    put('portal-account-note',signed?(syncPaused?t('Account connected. Automatic sync is paused.'):t('Your workspace can sync with this account.')):t('A visitor profile, without creating an account.'));
    $('portal-connect').hidden=signed||!canSignIn;$('portal-sync').hidden=!signed;
    $('portal-app-submit').hidden=!signed||typeof adapter?.submitApplication!=='function';
    $('portal-session-send').hidden=!signed||typeof adapter?.requestSession!=='function';
    $('portal-message-send').hidden=!signed||typeof adapter?.sendMessage!=='function';
    put('portal-storage-explanation',storageAvailable?t('Without a connected account, information is stored in this browser when storage is available. It can disappear if browser data is cleared. A visitor profile is not a secure account; other people using the same browser profile may see it.'):t('Browser storage is unavailable. Your workspace is held in memory for this visit. Download a backup before leaving, or use a connected account when available.'));
  }
  function renderOverview(){
    put('portal-welcome-title',state.profile.name?format('Welcome, {name}.',{name:state.profile.name}):t('Your next chapter starts here.'));
    put('portal-welcome-copy',state.profile.goal?format('Your goal: {goal}',{goal:state.profile.goal}):t('Choose a lesson, build a plan, or tell us what you want to work towards.'));
    put('portal-lessons-count',`${state.learning.completed.length} / 12`);put('portal-quizzes-count',`${Object.keys(state.learning.best).length} / 6`);put('portal-perfect-count',String(Object.values(state.learning.best).filter(score=>score===4).length));
    if(!state.learning.completed.length){put('portal-next-title',t('Start with something that interests you.'));put('portal-next-copy',t('Twelve short lessons are waiting in the learning studio.'));}
    else if(!Object.keys(state.learning.best).length){put('portal-next-title',t('Put one idea into practice.'));put('portal-next-copy',t('Try a subject quiz and use the explanations to strengthen your understanding.'));}
    else if(state.learning.completed.length<12){put('portal-next-title',t('Keep your curiosity moving.'));put('portal-next-copy',format('{count} lessons still to explore. Revisit a familiar subject or try a new one.',{count:12-state.learning.completed.length}));}
    else{put('portal-next-title',t('You have explored every lesson.'));put('portal-next-copy',t('Revisit a challenging topic, improve a quiz score or plan what you would like to study next.'));}
    const plan=state.plan;$('portal-saved-plan').hidden=!plan;
    put('portal-plan-title',plan?format('{hours} hours across {days} days.',{hours:plan.hours,days:plan.days}):t('Make space in your week.'));
    put('portal-plan-copy',plan?format('Saved {date}. Adjust your plan whenever your week changes.',{date:showDate(plan.savedAt)}):t('A plan created in the study planner will appear here automatically.'));
    const rows=$('portal-plan-rows');rows.replaceChildren();if(plan)plan.rows.forEach(item=>{const tr=make('tr');tr.append(translated('td',item.day),make('td',`${t(subjects[item.subject])}: ${t(item.focus)}`),make('td',format('{minutes} min',{minutes:item.minutes})));rows.append(tr);});
  }
  function fillProfile(){$('portal-profile-name').value=state.profile.name;$('portal-profile-city').value=state.profile.city;$('portal-profile-goal').value=state.profile.goal;if(!$('portal-record-name').value)$('portal-record-name').value=state.profile.name;}
  function fillApplication(){const app=state.application;$('portal-app-name').value=app?.name||state.profile.name;$('portal-app-city').value=app?.city||state.profile.city;$('portal-app-pathway').value=app?.pathway||'';$('portal-app-hours').value=String(app?.weeklyHours||5);$('portal-app-goals').value=app?.goals||'';document.querySelectorAll('input[name="portal-support"]').forEach(input=>{input.checked=Boolean(app?.support.includes(input.value));});}
  const statusLabel=value=>t(value==='submitted'?'Submitted to service':value==='unverified'?'Imported · delivery unverified':'Draft · not sent');
  function renderApplication(){
    const app=state.application;put('portal-app-state',app?statusLabel(app.status):t('Not started'));$('portal-app-download').disabled=!app;
    const preview=$('portal-app-preview');preview.replaceChildren();
    if(!app){preview.append(translated('p','Save your answers to see a summary here. You can return and edit them whenever you need.'));put('portal-app-delivery-note',t('Saving or downloading a draft does not send an application.'));return;}
    const dl=make('dl');[[t('City'),cities[app.city]],[t('Direction'),t(pathways[app.pathway])],[t('Time each week'),format('{hours} hours',{hours:app.weeklyHours})],[t('My goals'),app.goals],[t('Support preferences'),app.support.length?app.support.map(key=>t(supportNames[key])).join(', '):t('None selected')]].forEach(([label,value])=>dl.append(make('dt',label),make('dd',value)));preview.append(dl);
    put('portal-app-delivery-note',app.status==='submitted'?t('Your expression of interest was recorded by the connected service. This does not confirm admission or a place at a hub.'):app.status==='unverified'?t('This came from a backup. Delivery is not verified; it has not been sent by this import.'):t('Saving or downloading a draft does not send an application.'));
  }
  function renderOutbox(){
    for(const kind of ['session','message']){
      const list=$(`portal-${kind}-list`),items=state[kind==='session'?'sessions':'messages'];list.replaceChildren();
      if(!items.length){list.append(translated('p',kind==='session'?'Your saved session requests will appear here.':'Your saved messages will appear here.','portal-help'));continue;}
      [...items].sort((a,b)=>Date.parse(b.updatedAt)-Date.parse(a.updatedAt)).forEach(item=>{
        const card=make('article',undefined,'portal-outbox-item');card.append(make('h5',kind==='session'?`${t(topics[item.topic])} · ${cities[item.city]}`:item.subject),make('span',statusLabel(item.status),'portal-state-label'));
        card.append(make('p',kind==='session'?`${item.preferredDate} · ${t(timeNames[item.timeWindow])} · ${t(formats[item.format])}`:t(recipients[item.recipient])));
        const excerpt=kind==='session'?item.notes:item.body;if(excerpt)card.append(make('p',excerpt.length>200?`${excerpt.slice(0,200)}…`:excerpt));
        const actions=make('div',undefined,'portal-action-row'),edit=translated('button',item.status==='submitted'?'Copy to a new draft':'Edit draft','portal-small-button'),download=translated('button','Download','portal-small-button'),remove=translated('button','Remove local copy','portal-small-button');
        [edit,download,remove].forEach(button=>button.type='button');
        edit.addEventListener('click',()=>editDraft(kind,item));download.addEventListener('click',()=>downloadDraft(kind,item));remove.addEventListener('click',()=>confirmAction('Remove this local copy?','The copy shown in this workspace will be removed. This does not withdraw or delete anything already submitted to a service.','Remove copy',()=>{state[kind==='session'?'sessions':'messages']=items.filter(saved=>saved.id!==item.id);persist();renderOutbox();notify('Local copy removed.');}));
        actions.append(edit,download,remove);card.append(actions);list.append(card);
      });
    }
  }
  function renderRecord(){
    const completed=state.learning.completed.length,attempted=Object.keys(state.learning.best).length,perfect=Object.values(state.learning.best).filter(score=>score===4).length;
    const achievements=[['First step','Mark your first lesson complete.',completed>=1,'✓'],['Finding a rhythm','Mark six lessons complete.',completed>=6,'↗'],['Think it through','Complete a practice quiz.',attempted>=1,'?'],['A clear understanding','Score 4 / 4 on a subject quiz.',perfect>=1,'✦']];
    const target=$('portal-achievements');target.replaceChildren();achievements.forEach(([title,description,earned,symbol])=>{const card=make('article',undefined,`portal-achievement${earned?' is-earned':''}`);const icon=make('span',symbol,'portal-achievement-icon');icon.setAttribute('aria-hidden','true');card.append(icon,translated('h4',title),translated('p',description),translated('p',earned?'Achieved in practice':'Your next milestone','portal-achievement-state'));target.append(card);});
    const progress=$('portal-subject-progress');progress.replaceChildren();Object.keys(subjects).forEach(key=>{const done=state.learning.completed.filter(id=>lessonSubjects[id]===key).length,row=make('div',undefined,'portal-subject-row'),left=make('div');left.append(translated('h5',subjects[key]),make('p',own(state.learning.best,key)?format('Best practice quiz: {score} / 4',{score:state.learning.best[key]}):t('Quiz not attempted')));row.append(left,make('strong',`${done} / 2`));progress.append(row);});
  }
  function renderAll({forms=false}={}){renderOverview();renderApplication();renderOutbox();renderRecord();renderConnection();if(forms){fillProfile();fillApplication();}}
  function switchTab(name,focus=false){
    document.querySelectorAll('[data-portal-tab]').forEach(button=>{const active=button.dataset.portalTab===name;button.setAttribute('aria-selected',String(active));button.tabIndex=active?0:-1;$(`portal-panel-${button.dataset.portalTab}`).hidden=!active;if(active&&focus)button.focus();});
  }
  const tabs=[...document.querySelectorAll('[data-portal-tab]')];tabs.forEach((button,index)=>{button.addEventListener('click',()=>switchTab(button.dataset.portalTab));button.addEventListener('keydown',event=>{let next=index;if(event.key==='ArrowRight')next=(index+1)%tabs.length;else if(event.key==='ArrowLeft')next=(index+tabs.length-1)%tabs.length;else if(event.key==='Home')next=0;else if(event.key==='End')next=tabs.length-1;else return;event.preventDefault();switchTab(tabs[next].dataset.portalTab,true);});});
  document.querySelectorAll('[data-portal-cities]').forEach(select=>Object.entries(cities).forEach(([id,label])=>{const option=make('option',label);option.value=id;select.append(option);}));
  $('portal-session-date').min=localDate();
  $('portal-profile-form').addEventListener('submit',event=>{event.preventDefault();try{state.profile={name:cleanString($('portal-profile-name').value,80,'profile name'),city:enumValue($('portal-profile-city').value,Object.keys(cities),'profile city',true),goal:cleanString($('portal-profile-goal').value,500,'profile goal'),updatedAt:now()};persist();$('portal-record-name').value=state.profile.name;notify(storageAvailable?'Profile saved.':'Profile updated for this visit. Download a backup before leaving.');}catch(error){notify(error.message,true);}});
  function collectApplication(){
    if(!$('portal-application-form').reportValidity())return null;
    return validateApplication({id:state.application?.status==='draft'?state.application.id:uid('application'),name:$('portal-app-name').value,city:$('portal-app-city').value,pathway:$('portal-app-pathway').value,weeklyHours:Number($('portal-app-hours').value),goals:$('portal-app-goals').value,support:[...document.querySelectorAll('input[name="portal-support"]:checked')].map(input=>input.value),status:'draft',remoteId:null,updatedAt:now()});
  }
  $('portal-application-form').addEventListener('submit',event=>{event.preventDefault();try{const app=collectApplication();if(!app)return;state.application=app;persist();renderApplication();notify('Application draft saved. It has not been sent.');}catch(error){notify(error.message,true);}});
  function collectSession(){
    if(!$('portal-session-form').reportValidity())return null;
    if($('portal-session-date').value<localDate())throw new Error('Choose today or a future date for a new session request.');
    return validateSession({id:$('portal-session-id').value||uid('session'),city:$('portal-session-city').value,topic:$('portal-session-topic').value,preferredDate:$('portal-session-date').value,timeWindow:$('portal-session-time').value,format:$('portal-session-format').value,notes:$('portal-session-notes').value,status:'draft',remoteId:null,updatedAt:now()});
  }
  function collectMessage(){if(!$('portal-message-form').reportValidity())return null;return validateMessage({id:$('portal-message-id').value||uid('message'),recipient:$('portal-message-recipient').value,subject:$('portal-message-subject').value,body:$('portal-message-body').value,status:'draft',remoteId:null,updatedAt:now()});}
  function upsert(kind,item){const key=kind==='session'?'sessions':'messages',index=state[key].findIndex(saved=>saved.id===item.id);if(index>=0)state[key][index]=item;else{if(state[key].length>=20)throw new Error('This workspace holds up to 20 items of this type. Download and remove a local copy before adding another.');state[key].unshift(item);}$(`portal-${kind}-id`).value=item.id;persist();renderOutbox();}
  $('portal-session-form').addEventListener('submit',event=>{event.preventDefault();try{const item=collectSession();if(!item)return;upsert('session',item);notify('Session request draft saved. No appointment has been booked.');}catch(error){notify(error.message,true);}});
  $('portal-message-form').addEventListener('submit',event=>{event.preventDefault();try{const item=collectMessage();if(!item)return;upsert('message',item);notify('Message draft saved. It has not been sent.');}catch(error){notify(error.message,true);}});
  function editDraft(kind,item){
    const editable=item.status==='draft'||item.status==='unverified';$(`portal-${kind}-id`).value=editable?item.id:'';
    if(kind==='session'){$('portal-session-city').value=item.city;$('portal-session-topic').value=item.topic;$('portal-session-date').value=item.preferredDate;$('portal-session-time').value=item.timeWindow;$('portal-session-format').value=item.format;$('portal-session-notes').value=item.notes;$('portal-session-city').focus();}
    else{$('portal-message-recipient').value=item.recipient;$('portal-message-subject').value=item.subject;$('portal-message-body').value=item.body;$('portal-message-subject').focus();}
    notify(editable?'Draft loaded for editing.':'A new draft has been prepared from the submitted item.');
  }
  function download(name,text,type='text/plain;charset=utf-8'){const url=URL.createObjectURL(new Blob([text],{type})),link=make('a');link.href=url;link.download=name;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);}
  function applicationText(app){return['LINKHUB — EXPRESSION OF INTEREST',statusLabel(app.status),'',`${t('Name')}: ${app.name||t('Not provided')}`,`${t('City')}: ${cities[app.city]}`,`${t('Direction')}: ${t(pathways[app.pathway])}`,`${t('Hours per week')}: ${app.weeklyHours}`,'',t('My goals'),app.goals,'',t('Support preferences'),app.support.length?app.support.map(key=>t(supportNames[key])).join(', '):t('None selected'),'',t('Proposed programme. This document does not confirm admission, a qualification or eligibility for a payment.')].join('\r\n');}
  $('portal-app-download').addEventListener('click',()=>{if(state.application)download('LinkHub-Application-Draft.txt',applicationText(state.application));});
  function downloadDraft(kind,item){const lines=kind==='session'?['LINKHUB — SESSION REQUEST',statusLabel(item.status),'',`${t('City')}: ${cities[item.city]}`,`${t('Topic')}: ${t(topics[item.topic])}`,`${t('Preferred date')}: ${item.preferredDate}`,`${t('Preferred time')}: ${t(timeNames[item.timeWindow])}`,`${t('Format')}: ${t(formats[item.format])}`,'',item.notes,'',t('A preference request, not a confirmed appointment.')]:['LINKHUB — MESSAGE',statusLabel(item.status),'',`${t('To')}: ${t(recipients[item.recipient])}`,`${t('Message subject')}: ${item.subject}`,'',item.body];download(`LinkHub-${kind==='session'?'Session-Request':'Message'}-${item.id.slice(-8)}.txt`,lines.join('\r\n'));}
  $('portal-plan-download').addEventListener('click',()=>{if(!state.plan)return;download('LinkHub-Saved-Study-Plan.txt',['LINKHUB — MY WEEKLY STUDY PLAN',format('{hours} hours across {days} days',{hours:state.plan.hours,days:state.plan.days}),'',...state.plan.rows.map(row=>`${t(row.day)}: ${t(subjects[row.subject])} — ${t(row.focus)} (${row.minutes} ${t('minutes')})`),'',t('Recap, practise, then recall one key idea without notes. Take breaks between sessions.')].join('\r\n'));});
  function confirmAction(title,message,action,callback){confirmation=callback;put('portal-confirm-title',t(title));put('portal-confirm-copy',t(message));put('portal-confirm-yes',t(action));$('portal-confirm-dialog').showModal();}
  $('portal-confirm-no').addEventListener('click',()=>{$('portal-confirm-dialog').close();confirmation=null;});
  $('portal-confirm-yes').addEventListener('click',()=>{const action=confirmation;confirmation=null;$('portal-confirm-dialog').close();if(action)action();});
  $('portal-confirm-dialog').addEventListener('cancel',()=>{confirmation=null;});
  function backupText(){return JSON.stringify({format:'LinkHub learner backup',version:1,exportedAt:now(),data:state},null,2);}
  $('portal-export').addEventListener('click',()=>{pullLearning();download('LinkHub-Learner-Backup.json',backupText(),'application/json;charset=utf-8');notify('Backup prepared. Keep it private if it contains information about you.');});
  $('portal-import').addEventListener('click',()=>$('portal-import-file').click());
  $('portal-import-file').addEventListener('change',async()=>{
    const file=$('portal-import-file').files?.[0];$('portal-import-file').value='';if(!file)return;
    try{if(file.size>MAX_IMPORT_BYTES)throw new Error('This backup is too large. Choose a LinkHub JSON backup smaller than 250 KB.');const incoming=parseBackup(await file.text());
      const summary=format('This backup contains {lessons} completed lessons, {messages} messages and {requests} session requests. It will replace this workspace. Imported delivery claims will be unverified; nothing will be sent.',{lessons:incoming.learning.completed.length,messages:incoming.messages.length,requests:incoming.sessions.length});
      confirmAction('Restore this backup?',summary,'Restore backup',()=>{state=incoming;if(session)state.ownerId=String(session.id);pushLearning();persist();renderAll({forms:true});notify('Backup restored. Imported records have not been sent.');});
    }catch(error){notify(error.message,true);}
  });
  $('portal-reset').addEventListener('click',()=>confirmAction('Reset data on this device?','This removes the visitor profile, drafts, saved plan and practice progress from this browser. Download a backup first if you want to keep them. Connected account data is not deleted; automatic sync will pause.','Reset local data',()=>{
    clearTimeout(syncTimer);syncPaused=true;state=emptyState();pushLearning();try{localStorage.removeItem(STORE_KEY);localStorage.removeItem(LEARNING_KEY);localStorage.removeItem(PLAN_KEY);}catch(_){}
    $('portal-record-name').value='';$('portal-session-form').reset();$('portal-message-form').reset();renderAll({forms:true});notify('Local data reset. Connected account data is unchanged. Choose Sync now to restore it.');
  }));
  const recordDialog=$('portal-record-dialog');document.body.append(recordDialog);
  function showRecord(){
    pullLearning();currentRecord=recordData(state,$('portal-record-name').value);
    put('portal-record-learner',currentRecord.learner);put('portal-record-summary',format('Lessons marked complete: {completed}. Subject quizzes attempted: {quizzes}.',{completed:currentRecord.completed,quizzes:currentRecord.quizzes}));
    const list=$('portal-record-subjects');list.replaceChildren();currentRecord.subjects.forEach(item=>{const p=make('p');p.append(translated('strong',item.name),make('span',format('{count} / 2 lessons',{count:item.completed})),document.createElement('br'),make('span',item.best===null?t('Quiz not attempted'):format('Best quiz: {score} / 4',{score:item.best})));list.append(p);});
    put('portal-record-date',showDate(currentRecord.issuedAt));put('portal-record-reference',currentRecord.reference);recordDialog.showModal();
  }
  $('portal-create-record').addEventListener('click',()=>{try{showRecord();}catch(error){notify(error.message,true);}});
  $('portal-close-record').addEventListener('click',()=>recordDialog.close());recordDialog.addEventListener('close',()=>document.body.classList.remove('portal-printing'));
  $('portal-print-record').addEventListener('click',()=>{document.body.classList.add('portal-printing');window.print();});window.addEventListener('afterprint',()=>document.body.classList.remove('portal-printing'));
  $('portal-download-record').addEventListener('click',()=>{if(currentRecord)download('LinkHub-Learning-Studio-Record.html',recordHTML(currentRecord),'text/html;charset=utf-8');});
  async function syncRemote(){
    if(!adapter||!session||syncPaused)return false;
    if(syncInFlight){syncQueued=true;return syncInFlight;}
    const activeAdapter=adapter,epoch=connectionEpoch,snapshot=copy(state);snapshot.ownerId=String(session.id);
    syncInFlight=(async()=>{try{const result=await activeAdapter.save({data:snapshot,version:remoteVersion});if(epoch!==connectionEpoch)return false;if(result?.version!==undefined)remoteVersion=result.version;notify('Your workspace is synced with your account.');return true;}catch(error){if(epoch===connectionEpoch){
      if(error?.code==='account_changed'){disconnectBoundary('The connected account changed. Account-owned copies have been cleared. Reload to continue.');}
      else if(error?.code==='version_conflict'){syncPaused=true;clearTimeout(syncTimer);renderConnection();notify('Another device updated this account. Choose Sync now to load the latest version and merge your local changes.',true);}
      else notify('Account sync did not finish. Your local workspace is still available; try Sync now when the service is ready.',true);
    }throw error;}finally{syncInFlight=null;if(syncQueued){syncQueued=false;clearTimeout(syncTimer);syncTimer=setTimeout(()=>syncRemote().catch(()=>{}),100);}}})();return syncInFlight;
  }
  async function setAdapter(next){
    connectionEpoch++;const epoch=connectionEpoch;clearTimeout(syncTimer);adapter=next||null;session=null;remoteVersion=null;syncPaused=false;
    if(!adapter){
      if(window.LINKHUB_CONFIG?.hosted&&(state.ownerId||lockedOwnerState?.ownerId))disconnectBoundary('You are signed out. Account-owned copies have been cleared from this device.');
      else{renderConnection();window.dispatchEvent(new CustomEvent('linkhub:portal-connection',{detail:{connected:false}}));}
      return;
    }
    if(window.LINKHUB_CONFIG?.hosted&&state.ownerId){lockedOwnerState=state;state=emptyState();scrubPrivateFields();pushLearning({writeStorage:false});renderAll({forms:true});}
    if(typeof adapter.getSession!=='function'||typeof adapter.load!=='function'||typeof adapter.save!=='function')throw new Error('The portal adapter requires getSession, load and save methods.');
    try{
      const signed=await adapter.getSession();if(epoch!==connectionEpoch)return;
      if(!signed){
        if(window.LINKHUB_CONFIG?.hosted&&(state.ownerId||lockedOwnerState?.ownerId))disconnectBoundary('You are signed out. Account-owned copies have been cleared from this device.',{dropAdapter:false});
        else{renderConnection();window.dispatchEvent(new CustomEvent('linkhub:portal-connection',{detail:{connected:false}}));}
        return;
      }
      if(!record(signed)||(typeof signed.id!=='string'&&typeof signed.id!=='number'))throw new Error('The connected service did not return a valid account.');
      const owner=identifier(String(signed.id),'account ID');
      const payload=await adapter.load();if(epoch!==connectionEpoch)return;
      const remote=payload?.data?validateState(payload.data):null;remoteVersion=payload?.version??null;
      if(remote?.ownerId&&remote.ownerId!==owner)throw new Error('The account response did not match the signed-in user.');
      if(lockedOwnerState){if(lockedOwnerState.ownerId===owner)state=mergeStates(state,lockedOwnerState);lockedOwnerState=null;}
      if(payload?.deleted===true){state=emptyState();notify('This connected workspace was reset. Older local copies have been cleared.');}
      else if(state.ownerId&&state.ownerId!==owner){state=remote||emptyState();notify('A different account is connected. This workspace now shows that account’s data.');}
      else if(remote){state=mergeStates(state,remote);}
      session={...signed,id:owner};state.ownerId=owner;pushLearning();persist({remote:false});renderAll({forms:true});
      window.dispatchEvent(new CustomEvent('linkhub:portal-connection',{detail:{connected:true}}));await syncRemote();
    }catch(error){if(epoch===connectionEpoch){notify(error.message||'The connected workspace could not be loaded.',true);renderConnection();}throw error;}
  }
  async function refreshRemote(){
    if(!adapter)return;const currentAdapter=adapter;return setAdapter(currentAdapter);
  }
  $('portal-connect').addEventListener('click',async()=>{try{await adapter?.signIn?.();}catch(_){notify('Sign-in could not be opened. Please try again from the account link.',true);}});
  $('portal-sync').addEventListener('click',async()=>{try{if(syncPaused){await refreshRemote();}else await syncRemote();}catch(_){}});
  async function sendRemote(kind,item,button){
    if(!session||!adapter)throw new Error('Connect an account before sending.');
    const method=kind==='application'?'submitApplication':kind==='session'?'requestSession':'sendMessage';if(typeof adapter[method]!=='function')throw new Error('This service is not available. Your draft has not been sent.');
    button.disabled=true;const epoch=connectionEpoch;
    try{const receipt=await adapter[method](copy(item));if(epoch!==connectionEpoch)throw new Error('The account changed while sending. Check that account’s records before trying again.');
      if(!receipt||typeof receipt.id!=='string'||!['submitted','received','pending','queued'].includes(receipt.status))throw new Error('Delivery could not be confirmed. Check the connected service before trying again.');
      const submitted={...item,status:'submitted',remoteId:identifier(receipt.id,'service ID'),updatedAt:now()};
      if(kind==='application'){state.application=submitted;renderApplication();}else{upsert(kind,submitted);$(`portal-${kind}-id`).value='';}
      persist();renderOutbox();notify(kind==='session'?'Your session request was recorded. It is not a confirmed appointment.':kind==='application'?'Your expression of interest was recorded. It does not confirm admission.':'Your message was recorded by the connected service. A reply is not guaranteed.');
    }finally{button.disabled=false;}
  }
  $('portal-app-submit').addEventListener('click',()=>{try{const app=collectApplication();if(!app)return;state.application=app;persist();renderApplication();confirmAction('Submit this expression of interest?','Your application details will be sent to the connected LinkHub service. This records interest in the proposed programme and does not confirm admission.','Submit interest',()=>sendRemote('application',app,$('portal-app-submit')).catch(error=>notify(error.message,true)));}catch(error){notify(error.message,true);}});
  for(const kind of ['session','message']){$(`portal-${kind}-send`).addEventListener('click',()=>{try{const item=kind==='session'?collectSession():collectMessage();if(!item)return;upsert(kind,item);confirmAction(kind==='session'?'Send this session request?':'Send this message?',kind==='session'?'Your preferences will be sent to the connected service. A request does not reserve a place or confirm teacher availability.':'Your message will be sent to the selected team through the connected service.','Send',()=>sendRemote(kind,item,$(`portal-${kind}-send`)).catch(error=>notify(error.message,true)));}catch(error){notify(error.message,true);}});}
  window.addEventListener('linkhub:learning-progress',event=>{if(restoring)return;try{state.learning=validateLearning(event.detail);persist();}catch(_){}});
  window.addEventListener('linkhub:study-plan',event=>{if(restoring)return;try{state.plan=validatePlan(event.detail);persist();notify('Your study plan is saved in My LinkHub.');}catch(_){notify('The study plan could not be saved to the workspace.',true);}});
  window.addEventListener('storage',event=>{
    try{
      if(window.LINKHUB_CONFIG?.hosted){
        const incoming=event.key===STORE_KEY&&event.newValue?JSON.parse(event.newValue):JSON.parse(localStorage.getItem(STORE_KEY)||'null');
        if(incoming?.ownerId&&(!session||incoming.ownerId!==String(session.id))){
          if(session&&incoming.ownerId!==String(session.id))disconnectBoundary('The connected account changed. Account-owned copies have been cleared. Reload to continue.');
          return;
        }
        if(lockedOwnerState&&!session)return;
      }
      if(event.key===LEARNING_KEY&&event.newValue){state.learning=combineLearning(state.learning,validateLearning(JSON.parse(event.newValue)));pushLearning();persist();}
      else if(event.key===PLAN_KEY&&event.newValue){state.plan=copy(newer(state.plan,validatePlan(JSON.parse(event.newValue)),'savedAt'));pushLearning();persist();}
      else if(event.key===STORE_KEY&&event.newValue){state=mergeStates(state,validateState(JSON.parse(event.newValue)));pushLearning();renderAll();}
      else if(event.key===STORE_KEY&&event.oldValue&&!event.newValue){clearTimeout(syncTimer);syncPaused=true;state=emptyState();pushLearning();renderAll({forms:true});notify('Local data was reset in another tab. Automatic sync is paused.');}
    }catch(_){/* Ignore corrupt or different-account storage events. */}
  });
  window.addEventListener('linkhub:language',()=>{renderAll();});
  window.addEventListener('linkhub:signing-out',()=>disconnectBoundary('Account-owned copies have been cleared before signing out.'));
  window.addEventListener('linkhub:account-changed',()=>disconnectBoundary('The connected account changed. Account-owned copies have been cleared. Reload to continue.'));
  window.addEventListener('linkhub:account-deleted',()=>{
    // Account deletion is acknowledged by the service before this event is emitted.
    // Invalidate pending connection work and do not upload a fresh empty workspace.
    connectionEpoch++;clearTimeout(syncTimer);syncQueued=false;syncPaused=true;session=null;remoteVersion=null;
    lockedOwnerState=null;state=emptyState();pushLearning();
    try{localStorage.removeItem(STORE_KEY);localStorage.removeItem(LEARNING_KEY);localStorage.removeItem(PLAN_KEY);}catch(_){}
    $('portal-record-name').value='';$('portal-session-form').reset();$('portal-message-form').reset();renderAll({forms:true});
    window.dispatchEvent(new CustomEvent('linkhub:portal-connection',{detail:{connected:false}}));
    notify('Connected workspace data and this device’s local copies have been cleared. Automatic sync is paused.');
  });
  window.LinkHubPortal=Object.freeze({
    setAdapter,sync:syncRemote,refreshRemote,isConnected:()=>Boolean(session),getState:()=>copy(state),exportBackup:backupText,
    validateBackup:parseBackup,
    restoreBackup:(text)=>{const incoming=parseBackup(text);state=incoming;if(session)state.ownerId=String(session.id);pushLearning();persist();renderAll({forms:true});return copy(state);},
    schemaVersion:1
  });
  if(!lockedOwnerState)pullLearning();renderAll({forms:true});
  if(window.LinkHubPortalAdapter)setAdapter(window.LinkHubPortalAdapter).catch(()=>{});
})();
