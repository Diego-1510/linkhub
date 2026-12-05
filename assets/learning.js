/* LinkHub learning studio. All teaching examples and interactions run locally. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  if (!$('learn-subject')) return;
  const T = text => window.LinkHubI18n?.t?.(text)||text;
  const subjectNames = {economics:'Economics',mathematics:'Mathematics',business:'Business',english:'English',computing:'Computing',biology:'Biology'};
  const lesson = (id, subject, title, minutes, intro, points, example, reflection, answer, simple) => ({id,subject,title,minutes,intro,points,example,reflection,answer,simple});
  const lessons = [
    lesson('eco-scarcity','economics','Scarcity & choice',6,
      'Every choice uses resources that could have been used another way. Economics helps us understand those choices.',
      [['Scarcity','People have many wants, but time, money, labour and materials are limited. Scarcity means we cannot satisfy every want at once.'],['Opportunity cost','The opportunity cost of a choice is the next-best alternative you give up. It is not the sum of every possible alternative.'],['Apply the idea','Identify the decision, list the realistic alternatives and explain which next-best option is forgone.']],
      'You have one free hour. Your favourite option is practising maths; your next-best option is playing football. If you choose maths, the opportunity cost is that hour of football.',
      'A council chooses a library instead of its next-best option, a park. What is the opportunity cost?',
      'The park and the benefits it would have provided are the opportunity cost. The money spent is a financial cost, but opportunity cost describes the alternative forgone.',
      'You cannot do everything with the resources you have. Choosing one thing means giving up the next-best thing.'),
    lesson('eco-human-capital','economics','Education & human capital',7,
      'Learning can build the skills and knowledge people use to contribute at work and in their communities.',
      [['Human capital','Human capital includes people’s knowledge, skills and experience. A computer is physical capital; the ability to use it effectively is human capital.'],['Wider benefits','A positive externality is a benefit to a third party outside a transaction that is not fully reflected in its price. Education may create such benefits when learners share useful knowledge with their wider community.'],['Think critically','Education takes time and resources. Better skills can improve opportunities, but they do not guarantee a job or a particular income. We should compare benefits with costs.']],
      'A learner develops skills for assessing information and later helps a community group evaluate a local proposal. Their skills are human capital; an uncompensated benefit to other residents would illustrate a possible positive externality.',
      'Why might a government support education even when learners benefit personally?',
      'There may be benefits to other people, and some learners face barriers such as cost or missing information. Public support could help, but its cost and effectiveness still need to be evaluated.',
      'Human capital is what people know and can do. Education can build it, although results depend on the quality of learning and the opportunities available.'),
    lesson('math-percentages','mathematics','Percentages in everyday life',6,
      'A percentage describes a part out of one hundred. It is a useful way to compare amounts of different sizes.',
      [['Find a percentage','Convert the percentage to a decimal and multiply. For example, 25% of 80 is 0.25 × 80 = 20.'],['Percentage change','Divide the change by the original amount, then multiply by 100. An increase from 40 to 50 is (10 ÷ 40) × 100 = 25%.'],['Choose the correct base','An increase of 20% followed by a decrease of 20% does not return to the starting amount, because the second percentage uses a different base.']],
      'A €60 course book has a 15% discount. The discount is 0.15 × €60 = €9, so the new price is €51.',
      'A group grows from 50 to 60 learners. What is the percentage increase?',
      'The increase is 10 learners. Divide 10 by the original 50, then multiply by 100: the increase is 20%.',
      '“Per cent” means “out of 100”. To find 10% of a number, divide it by 10. To find 25%, divide it by 4.'),
    lesson('math-data','mathematics','Reading data carefully',7,
      'A number becomes useful when we know what it measures, who it describes and when it was collected.',
      [['Mean and median','The mean is the total divided by the number of values. The median is the middle value after the values are put in order. With an even number of values, average the two middle values.'],['Check the comparison','Compare like with like: the same measure, age group, period and method. A dropout rate and an early-leaver rate may use different definitions.'],['Patterns are not proof','A relationship between two measures does not by itself prove that one caused the other. Other factors or selection effects may explain the pattern.']],
      'For study times of 10, 15, 20, 25 and 90 minutes, the mean is 32 minutes and the median is 20. The 90-minute session pulls the mean upwards.',
      'Find the median of 4, 8, 8, 10 and 25.',
      'The values are already in order. The middle (third) value is 8, so the median is 8.',
      'Before trusting a statistic, ask: What does it measure? Who is included? What year is it from? Is the comparison fair?'),
    lesson('biz-costs','business','Costs, revenue & profit',7,
      'A useful business idea needs a clear explanation of what it costs to provide and how those costs will be covered.',
      [['Revenue','Revenue is money earned from sales before costs are deducted. If 20 items sell for €5 each, revenue is €100.'],['Costs','Fixed costs do not change with output within a given period and capacity range, such as a monthly room rental. Variable costs change with output, such as materials per item.'],['Profit','Profit equals total revenue minus total costs. A positive sales figure does not automatically mean a profit.']],
      'A small project sells 40 notebooks at €4 each: €160 revenue. Materials cost €80 and other costs are €30. Profit is €160 − €110 = €50.',
      'A project has €240 revenue and €275 total costs. What is the result?',
      '€240 − €275 = −€35. The project makes a €35 loss for that period.',
      'Revenue is money coming in from sales. Costs are what you spend. Profit is what is left after subtracting all the costs.'),
    lesson('biz-needs','business','Design around a real need',6,
      'A strong proposal starts by understanding the people it is meant to help, rather than assuming what they want.',
      [['Listen first','Ask open questions about people’s current experience. “What makes studying difficult?” is more useful than “Would you like our brilliant app?”'],['Value proposition','Explain who a service is for, what problem it addresses and why its approach helps. Focus on a specific need, not a long list of features.'],['Test a small version','A pilot can reveal what people actually use, where they struggle and what delivery costs. Feedback should lead to changes before expansion.']],
      'If learners have unreliable internet, adding more video may make access harder. Downloadable notes, device loans and a local study space may address the need more directly.',
      'Which question is less leading: “Do you love our new planner?” or “How do you plan your study time now?”',
      '“How do you plan your study time now?” invites an open answer about the person’s experience without suggesting a preferred response.',
      'Start with the problem people experience. Test a small solution, listen to feedback and improve it.'),
    lesson('eng-argument','english','Build a convincing argument',6,
      'A clear argument connects a claim to relevant evidence and explains why that evidence supports the point.',
      [['Make one clear point','State the idea precisely. A focused claim is easier to assess than a sweeping statement such as “technology fixes education”.'],['Use evidence','Support the claim with a suitable example, observation or reliable source. Identify the source and date when using a statistic.'],['Explain and qualify','Explain the link between the evidence and your claim. Consider limits or a reasonable counterargument instead of pretending the evidence proves everything.']],
      'Claim: quiet study spaces may help learners without suitable space at home. Explanation: they provide a place to concentrate. Qualification: opening hours and travel still affect access.',
      'What is missing from this argument: “Our plan will work because it is a good idea”?',
      'It repeats the claim without evidence or explanation. A stronger argument would show which barrier the plan addresses, explain how, and describe evidence needed to test it.',
      'Say what you think, show the evidence, then explain the connection. Acknowledge what the evidence cannot establish.'),
    lesson('eng-sources','english','Read a source critically',7,
      'Critical reading means asking useful questions about a source, not automatically accepting or dismissing it.',
      [['Check the origin','Who produced the information? What relevant expertise or access to evidence do they have? Can you find the original study or dataset?'],['Separate claim and evidence','Notice which statements report findings and which are opinions or predictions. A confident tone is not evidence.'],['Use your own words','A good summary keeps the original meaning while using your own wording. Credit the source and avoid removing qualifications that change the claim.']],
      'A headline says a programme “transformed every learner’s future”. Check the actual results: how many learners took part, what was measured, and whether anyone was excluded from the report.',
      'Why should you read beyond the headline of a report?',
      'Headlines compress information. The report may contain important definitions, limitations, methods or uncertainty that the headline leaves out.',
      'Ask who wrote it, what evidence they used and what they left uncertain. Check the original source when you can.'),
    lesson('comp-algorithms','computing','Think in algorithms',6,
      'An algorithm is a set of instructions for solving a problem. Clear instructions make a task easier to repeat and check.',
      [['Sequence','Some steps must happen in order. To average three numbers, first add them and then divide the total by three.'],['Selection','A decision chooses between actions. For example: if a quiz answer is correct, add a point; otherwise, show an explanation.'],['Iteration','A repeated step is a loop. You might repeat a check for every answer in a quiz rather than writing each check separately.']],
      'A simple study routine is an algorithm: choose a topic, read a short explanation, answer a question, check the answer, and repeat if you need more practice.',
      'Which part of “if the room is full, use the next room” is a selection?',
      'The condition “if the room is full” decides which action to take. That choice between actions is selection.',
      'An algorithm is a clear recipe for a task. It can put steps in order, make decisions and repeat actions.'),
    lesson('comp-data','computing','Data & digital judgement',7,
      'Digital confidence includes knowing what you share, how information is stored and when a result needs checking.',
      [['Personal information','Names, contact details and other information about an identifiable person need careful handling. Share only what is needed and use trustworthy services.'],['Local and online storage','Data saved in a browser usually stays on that device and browser profile. It may disappear when browser data is cleared. Online storage requires a service and appropriate access controls.'],['Check generated answers','Automated tools can produce plausible mistakes. Compare important answers with reliable sources and ask a teacher when you are unsure.']],
      'In visitor mode, the learning studio keeps activity IDs and quiz scores in this browser when possible. My LinkHub can also hold your profile, drafts and study plan. If you choose a connected account, those records can sync to its service; a visitor profile alone is not a secure account.',
      'If you clear browser data, what might happen to a locally saved study record?',
      'The saved record may be deleted. Browser-local progress is convenient for practice, but it should not be the only copy of an important record.',
      'Know where your information goes. Local storage belongs to this browser; it is not automatically shared across devices.'),
    lesson('bio-cells','biology','Cells: the building blocks',6,
      'Cells are the basic units of living organisms. Their structures help them carry out the processes needed for life.',
      [['Cell membrane','The cell membrane controls the movement of substances into and out of a cell. It separates the cell’s contents from its surroundings.'],['Animal and plant cells','Typical animal and plant cells contain a nucleus, cytoplasm and a cell membrane. Plant cells also have a cellulose cell wall; many have chloroplasts and a large permanent vacuole.'],['Structure and function','Different cells have adaptations for different jobs. A root hair cell has a long extension that increases its surface area for absorption.']],
      'A leaf cell with chloroplasts can absorb light for photosynthesis. A root hair cell usually has no chloroplasts because it works underground, where little light reaches it.',
      'Which structure controls what moves into and out of a cell?',
      'The cell membrane controls the movement of substances into and out of the cell.',
      'A cell is a tiny living unit. Its parts do different jobs, and its shape can help it do its particular job.'),
    lesson('bio-ecosystems','biology','Connections in an ecosystem',7,
      'An ecosystem includes living organisms and the non-living environment they interact with.',
      [['Producers and consumers','Producers, such as green plants, use light energy to make food through photosynthesis. Consumers obtain energy by eating other organisms.'],['Food chains and webs','Arrows in a food chain show the direction in which energy is transferred. A food web connects multiple feeding relationships.'],['Interdependence','Changes to one population can affect others. The outcome depends on the wider food web and factors such as habitat, disease and competition.']],
      'In the chain grass → rabbit → fox, energy passes from grass to rabbits and then to foxes. Less grass could affect rabbits and the predators that depend on them.',
      'In grass → rabbit, what does the arrow represent?',
      'It shows energy being transferred from the grass to the rabbit when the rabbit eats the grass.',
      'Living things depend on one another and their surroundings. Food webs show some of those connections.')
  ];
  const question = (text, options, correct, why) => ({text,options,correct,why});
  const quizzes = {
    economics:[
      question('What is opportunity cost?',['The next-best alternative forgone','Every possible alternative added together','Only the money paid'],0,'Opportunity cost is the value of the next-best alternative that you give up when making a choice.'),
      question('Which is an example of human capital?',['A school building','A learner’s programming skills','A desk'],1,'Human capital is people’s knowledge, skills and experience. Buildings and equipment are physical capital.'),
      question('Why does scarcity require choices?',['Every resource is free','Wants are always identical','Resources are limited relative to wants'],2,'Because resources are limited, using them for one purpose can prevent another use.'),
      question('Which statement about education is most careful?',['It guarantees a high-paying job','It can build skills, but its costs and outcomes need evaluation','It has no opportunity cost'],1,'Education can improve skills and opportunities, but jobs, incomes and wider benefits are not guaranteed.')
    ],
    mathematics:[
      question('What is 25% of 80?',['20','25','40'],0,'25% is one quarter. 80 ÷ 4 = 20.'),
      question('A number increases from 50 to 60. What is the percentage increase?',['10%','20%','60%'],1,'The increase is 10. Divide by the original 50: 10 ÷ 50 × 100 = 20%.'),
      question('What is the median of 4, 8, 8, 10 and 25?',['11','10','8'],2,'The middle value in the ordered list is 8.'),
      question('Two measures rise together. What can we conclude from that alone?',['One definitely caused the other','There is a relationship, but causation is not established','The numbers must be wrong'],1,'A relationship can be real without showing cause and effect. Other factors may explain it.')
    ],
    business:[
      question('A project sells 30 items for €5 each. What is its revenue?',['€35','€150','€25'],1,'Revenue is price × quantity sold: €5 × 30 = €150.'),
      question('Revenue is €160 and total costs are €110. What is profit?',['€50','€110','€270'],0,'Profit = revenue − total costs, so €160 − €110 = €50.'),
      question('Which question is best for understanding a learner’s needs?',['You love our idea, right?','Would you call our idea perfect?','What makes studying difficult for you?'],2,'An open question invites the person’s own account without suggesting the desired answer.'),
      question('What is a useful purpose of a pilot?',['To prove success before collecting evidence','To learn about usage, costs and problems before expansion','To remove the need for feedback'],1,'A pilot lets you test assumptions and improve the service using evidence.')
    ],
    english:[
      question('What makes an argument stronger?',['A confident claim alone','A claim supported by relevant evidence and explanation','Repeating the claim more often'],1,'Evidence supports the claim, and the explanation makes the link clear.'),
      question('Why check the original source of a statistic?',['To confirm its measure, date and context','To avoid mentioning where it came from','To remove all qualifications'],0,'The original source helps you understand what the statistic actually measures and its limitations.'),
      question('Which is a careful way to summarise a report?',['Copy its words without credit','Keep only the most dramatic sentence','Preserve the meaning in your own words and credit the source'],2,'A summary should retain the meaning and relevant qualifications, with attribution.'),
      question('What should a fair argument do with a reasonable counterargument?',['Hide it','Consider it and explain the response','Treat it as proof that no conclusion is possible'],1,'Considering a counterargument can clarify the strengths and limits of your position.')
    ],
    computing:[
      question('What is an algorithm?',['A clear set of instructions for a task','Any physical computer part','Only a picture on a screen'],0,'An algorithm describes steps for solving a problem or completing a task.'),
      question('Which instruction uses selection?',['Repeat five times','If the answer is correct, add a point','Add the numbers in order'],1,'Selection uses a condition to decide which action to take.'),
      question('What may happen when browser data is cleared?',['Local progress is always copied to every device','The internet stops existing','Browser-local progress may be deleted'],2,'Local storage can be removed with browser data. It is not a permanent official record.'),
      question('How should an important automated answer be treated?',['Assume it is always correct','Check it against reliable information','Trust it only because it sounds confident'],1,'Automated tools can make plausible errors. Important answers need checking.')
    ],
    biology:[
      question('Which structure controls movement into and out of a cell?',['The cell membrane','The food web','The habitat'],0,'The cell membrane controls the movement of substances across the cell boundary.'),
      question('Why does a root hair cell have a long extension?',['To make it a predator','To increase its surface area for absorption','To avoid all contact with soil'],1,'The extension provides a larger surface area for absorbing water and mineral ions.'),
      question('In grass → rabbit, what does the arrow show?',['The rabbit moving towards the grass','The age of the grass','Energy transferred from grass to rabbit'],2,'Food-chain arrows show the direction of energy transfer when one organism is eaten by another.'),
      question('Which is a producer in a typical grassland food web?',['A fox','Grass','A rabbit'],1,'Grass uses light energy to make food through photosynthesis, so it is a producer.')
    ]
  };
  const storageKey = 'linkhub-v6-learning-v1';
  let state = {completed:[],best:{}};
  let persistent = true;
  try {
    let raw = null;
    // A damaged saved value should reset progress, not disable otherwise available storage.
    try {raw = JSON.parse(localStorage.getItem(storageKey) || 'null');} catch (error) {
      if (!(error instanceof SyntaxError)) throw error;
    }
    if (raw && Array.isArray(raw.completed)) state.completed = [...new Set(raw.completed.filter(id => lessons.some(item => item.id === id)))];
    if (raw && raw.best && typeof raw.best === 'object') {
      Object.keys(subjectNames).forEach(key => {if (Number.isInteger(raw.best[key]) && raw.best[key] >= 0 && raw.best[key] <= 4) state.best[key] = raw.best[key];});
    }
    localStorage.setItem(storageKey, JSON.stringify(state));
  } catch (_) {persistent = false;}
  let activeLesson = lessons[0];
  const make = (tag, text, className) => {const node=document.createElement(tag);if(text!==undefined)node.textContent=text;if(className)node.className=className;return node;};
  const notifyProgress = () => window.dispatchEvent(new CustomEvent('linkhub:learning-progress',{detail:{completed:[...state.completed],best:{...state.best}}}));
  const save = (notify=true,persistState=true) => {if(persistState&&persistent){try{localStorage.setItem(storageKey,JSON.stringify(state));}catch(_){persistent=false;}}updateProgress();if(notify)notifyProgress();};
  function updateProgress() {
    $('learn-completed-count').textContent = `${state.completed.length} / ${lessons.length}`;
    $('learn-quiz-count').textContent = `${Object.keys(state.best).length} / ${Object.keys(subjectNames).length}`;
    $('learn-storage-note').textContent = window.LinkHubPortal?.isConnected?.() ? 'Practice progress is available in My LinkHub and can sync with your connected account. It is not an official student record.' : persistent ? 'Progress is saved in this browser. My LinkHub can back it up or sync through a connected account. It is not an official student record.' : 'Browser storage is unavailable. You can still use every tool; use My LinkHub to download a backup before leaving.';
  }
  function renderLessonList() {
    const list=$('learn-lesson-list');list.replaceChildren();
    lessons.filter(item=>item.subject===$('learn-subject').value).forEach(item=>{
      const button=make('button',undefined,'learn-lesson-button');button.type='button';button.setAttribute('aria-current',String(item.id===activeLesson.id));
      button.append(make('strong',item.title),make('span',`${item.minutes} min${state.completed.includes(item.id)?' · Completed':''}`));
      button.addEventListener('click',()=>selectLesson(item,true));list.append(button);
    });
  }
  function selectLesson(item, focus=false) {
    activeLesson=item;$('learn-subject').value=item.subject;
    $('learn-lesson-subject').textContent=subjectNames[item.subject];$('learn-lesson-time').textContent=`${item.minutes} minute lesson`;
    $('learn-lesson-title').textContent=item.title;$('learn-lesson-intro').textContent=item.intro;
    const body=$('learn-lesson-body');body.replaceChildren();item.points.forEach(([heading,copy])=>body.append(make('h4',heading),make('p',copy)));
    $('learn-lesson-example').textContent=item.example;
    $('learn-reflection-question').textContent=item.reflection;$('learn-reflection-answer').textContent=item.answer;
    $('learn-reflection-question').parentElement.open=false;
    const done=state.completed.includes(item.id);$('learn-complete').disabled=done;$('learn-complete').textContent=done?'Lesson completed':'Mark lesson complete';
    $('learn-lesson-status').textContent=done?'You marked this lesson complete. You can revisit it any time.':'';
    renderLessonList();if(focus)$('learn-lesson-title').focus();
  }
  $('learn-subject').addEventListener('change',()=>selectLesson(lessons.find(item=>item.subject===$('learn-subject').value)));
  $('learn-complete').addEventListener('click',()=>{if(!state.completed.includes(activeLesson.id))state.completed.push(activeLesson.id);save();selectLesson(activeLesson);$('learn-lesson-status').textContent='Lesson complete. Try explaining the main idea without looking at your notes.';});
  $('learn-next-lesson').addEventListener('click',()=>selectLesson(lessons[(lessons.indexOf(activeLesson)+1)%lessons.length],true));

  // Prepared study responses. No remote AI service, account or data transfer.
  const helperKeywords = [
    ['eco-scarcity',['scarcity','opportunity cost','resources']],['eco-human-capital',['human capital','externalit','spillover']],
    ['math-percentages',['percent','discount']],['math-data',['median','mean','average','correlation','statistic']],
    ['biz-costs',['profit','revenue','fixed cost','variable cost']],['biz-needs',['pilot','value proposition','customer','business need']],
    ['eng-argument',['argument','claim','counterargument']],['eng-sources',['source','headline','summar','evidence']],
    ['comp-algorithms',['algorithm','iteration','selection','loop']],['comp-data',['storage','privacy','personal data','automated']],
    ['bio-cells',['cell','membrane','chloroplast','root hair']],['bio-ecosystems',['ecosystem','food chain','food web','producer','consumer']]
  ];
  function helperResponse(input) {
    const q=(window.LinkHubI18n?.normalizePrompt?.(input)||input).toLowerCase();const found=helperKeywords.find(([,keys])=>keys.some(key=>q.includes(key)));
    const target=found?lessons.find(item=>item.id===found[0]):activeLesson;
    if(/plan|schedule|routine/.test(q))return 'Try a short cycle: recap one idea, practise a question, then explain the answer without your notes. Use “Plan your week” below to turn your available time into a downloadable schedule.';
    if(/example/.test(q))return `${subjectNames[target.subject]} example: ${target.example} Now try changing one detail and explaining whether the outcome changes.`;
    if(/practi[cs]e|test|quiz/.test(q))return `Try this: ${target.reflection} Think through your answer before opening the lesson’s “Try it yourself” explanation. The four-question ${subjectNames[target.subject].toLowerCase()} quiz below is another way to check your understanding.`;
    if(/simple|explain|what|define|meaning|help/.test(q)||found)return `${target.title}: ${target.simple} ${target.points[0][1]} For a worked example, choose “Show an example”.`;
    return `I have prepared guidance for the lessons in this studio rather than open-ended AI answers. Your current topic is “${activeLesson.title}”. Try “Explain it simply”, “Show an example” or ask about scarcity, percentages, profit, arguments, algorithms or cells.`;
  }
  function askHelper(value) {
    const questionText=value.trim();if(!questionText)return;
    const log=$('learn-conversation'),userMessage=make('p',`${T('You')}: ${questionText}`,'learn-user-message');userMessage.setAttribute('data-no-translate','');
    log.append(userMessage,make('p',helperResponse(questionText),'learn-helper-message'));
    while(log.children.length>12)log.firstElementChild.remove();log.scrollTop=log.scrollHeight;$('learn-helper-input').value='';
  }
  $('learn-helper-form').addEventListener('submit',event=>{event.preventDefault();askHelper($('learn-helper-input').value);});
  document.querySelectorAll('[data-learn-prompt]').forEach(button=>button.addEventListener('click',()=>askHelper(button.dataset.learnPrompt)));

  let quizSubject='economics', quizIndex=0, quizScore=0, answered=false;
  function updateBest() {$('learn-quiz-best').textContent=Object.hasOwn(state.best,quizSubject)?`Your best score: ${state.best[quizSubject]} / 4.`:'Your best score will appear here after you complete this quiz.';}
  function startQuiz() {quizSubject=$('learn-quiz-subject').value;quizIndex=0;quizScore=0;answered=false;updateBest();renderQuiz();}
  function renderQuiz() {
    const q=quizzes[quizSubject][quizIndex];answered=false;
    $('learn-quiz-position').textContent=`Question ${quizIndex+1} of 4`;$('learn-quiz-score').textContent=`${quizScore} correct`;
    $('learn-quiz-progress').value=quizIndex;$('learn-quiz-question').textContent=q.text;
    $('learn-quiz-feedback').textContent='';$('learn-quiz-feedback').className='learn-quiz-feedback';$('learn-quiz-next').hidden=true;$('learn-quiz-retry').hidden=true;
    const options=$('learn-quiz-options');options.replaceChildren();
    q.options.forEach((text,index)=>{const button=make('button',text,'learn-quiz-option');button.type='button';button.addEventListener('click',()=>answerQuiz(index));options.append(button);});
  }
  function answerQuiz(index) {
    if(answered)return;answered=true;const q=quizzes[quizSubject][quizIndex],correct=index===q.correct;if(correct)quizScore++;
    [...$('learn-quiz-options').children].forEach((button,i)=>{button.disabled=true;if(i===q.correct){button.classList.add('is-correct');button.textContent=`Correct answer: ${q.options[i]}`;}else if(i===index){button.classList.add('is-wrong');button.textContent=`Your answer: ${q.options[i]}`;}});
    $('learn-quiz-feedback').textContent=`${correct?'That’s right.':'A useful one to revisit.'} ${q.why}`;
    $('learn-quiz-feedback').className=`learn-quiz-feedback ${correct?'is-correct':'is-wrong'}`;
    $('learn-quiz-score').textContent=`${quizScore} correct`;$('learn-quiz-progress').value=quizIndex+1;
    $('learn-quiz-next').textContent=quizIndex===3?'See my result':'Next question';$('learn-quiz-next').hidden=false;
  }
  $('learn-quiz-next').addEventListener('click',()=>{
    if(!answered)return;
    if(quizIndex<3){quizIndex++;renderQuiz();$('learn-quiz-question').focus();return;}
    state.best[quizSubject]=Math.max(state.best[quizSubject]??0,quizScore);save();updateBest();
    $('learn-quiz-question').textContent=`${quizScore} / 4 — ${quizScore===4?'A strong start.':'Keep building your understanding.'}`;
    $('learn-quiz-position').textContent=`${subjectNames[quizSubject]} quiz complete`;$('learn-quiz-options').replaceChildren();
    $('learn-quiz-feedback').textContent=quizScore===4?'You answered every question correctly. Try explaining the ideas in your own words or applying them to a new example.':'Revisit the two lessons above, then try the quiz again. Your best score is kept when browser storage is available.';
    $('learn-quiz-feedback').className='learn-quiz-feedback';$('learn-quiz-next').hidden=true;$('learn-quiz-retry').hidden=false;$('learn-quiz-question').focus();
  });
  $('learn-quiz-subject').addEventListener('change',startQuiz);$('learn-quiz-retry').addEventListener('click',startQuiz);

  let currentPlan=[],currentPlanMeta=null;
  const planStorageKey='linkhub-v7-plan-v1';
  const daySets={2:['Tuesday','Friday'],3:['Monday','Wednesday','Friday'],4:['Monday','Tuesday','Thursday','Saturday'],5:['Monday','Tuesday','Wednesday','Thursday','Friday'],6:['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],7:['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday']};
  function buildPlan(hours,dayCount,subjects) {
    const minutes=Math.round(hours*60),days=daySets[dayCount];
    // At least one session per chosen subject/day; split longer allocations into manageable blocks.
    const sessionCount=Math.max(days.length,subjects.length,Math.ceil(minutes/50));
    const base=Math.floor(minutes/sessionCount),extra=minutes%sessionCount;
    const daily=days.map(()=>[]);let subjectIndex=0;
    for(let i=0;i<sessionCount;i++) {
      const subject=subjects[subjectIndex++%subjects.length];const choices=lessons.filter(item=>item.subject===subject);
      const focus=choices[Math.floor(i/subjects.length)%choices.length].title;
      daily[i%days.length].push({day:days[i%days.length],subject,focus,minutes:base+(i<extra?1:0)});
    }
    return daily.flat();
  }
  function renderPlan(plan,focus=false){
    currentPlanMeta=plan;currentPlan=plan?plan.rows:[];
    const body=$('learn-plan-rows');body.replaceChildren();
    if(!plan){$('learn-plan-empty').hidden=false;$('learn-plan-result').hidden=true;return;}
    currentPlan.forEach(item=>{const row=make('tr'),topic=make('td',subjectNames[item.subject]);topic.append(make('span',item.focus));row.append(make('td',item.day),topic,make('td',`${item.minutes} min`));body.append(row);});
    $('learn-hours').value=String(plan.hours);$('learn-days').value=String(plan.days);
    document.querySelectorAll('input[name="learn-plan-subject"]').forEach(input=>{input.checked=plan.subjects.includes(input.value);});
    $('learn-plan-summary').textContent=`${plan.hours} ${plan.hours===1?'hour':'hours'}, ${plan.days} days, one clear plan.`;
    $('learn-plan-empty').hidden=true;$('learn-plan-result').hidden=false;if(focus)$('learn-plan-summary').focus();
  }
  function validPlan(plan){
    if(plan===null)return null;
    if(!plan||typeof plan!=='object'||!Number.isFinite(plan.hours)||plan.hours<1||plan.hours>20||Math.round(plan.hours*2)!==plan.hours*2||!daySets[plan.days]||!Array.isArray(plan.subjects)||!plan.subjects.length||plan.subjects.length>6||!plan.subjects.every(key=>Object.hasOwn(subjectNames,key))||new Set(plan.subjects).size!==plan.subjects.length||!Array.isArray(plan.rows)||plan.rows.length>60||typeof plan.savedAt!=='string'||!Number.isFinite(Date.parse(plan.savedAt)))return null;
    const days=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
    if(!plan.rows.every(row=>row&&typeof row==='object'&&days.includes(row.day)&&plan.subjects.includes(row.subject)&&typeof row.focus==='string'&&row.focus.length>0&&row.focus.length<=160&&Number.isInteger(row.minutes)&&row.minutes>=1&&row.minutes<=50)||plan.rows.reduce((sum,row)=>sum+row.minutes,0)!==Math.round(plan.hours*60)||new Set(plan.rows.map(row=>row.day)).size!==plan.days||new Set(plan.rows.map(row=>row.subject)).size!==plan.subjects.length)return null;
    return{hours:plan.hours,days:plan.days,subjects:[...plan.subjects],rows:plan.rows.map(row=>({day:row.day,subject:row.subject,focus:row.focus,minutes:row.minutes})),savedAt:new Date(plan.savedAt).toISOString()};
  }
  function replacePlan(plan,{notify=true,persist:persistState=true}={}){
    const validated=validPlan(plan);if(plan!==null&&!validated)throw new Error('Invalid study plan.');renderPlan(validated);
    if(persistState){try{if(validated)localStorage.setItem(planStorageKey,JSON.stringify(validated));else localStorage.removeItem(planStorageKey);}catch(_){}}
    if(notify)window.dispatchEvent(new CustomEvent('linkhub:study-plan',{detail:validated}));
  }
  $('learn-planner-form').addEventListener('submit',event=>{
    event.preventDefault();const hours=Number($('learn-hours').value),days=Number($('learn-days').value);
    const subjects=[...document.querySelectorAll('input[name="learn-plan-subject"]:checked')].map(item=>item.value).filter(key=>Object.hasOwn(subjectNames,key));
    if(!Number.isFinite(hours)||hours<1||hours>20||!daySets[days]){$('learn-plan-error').textContent='Choose 1–20 hours and between 2 and 7 study days.';return;}
    if(!subjects.length){$('learn-plan-error').textContent='Select at least one subject to build your plan.';return;}
    $('learn-plan-error').textContent='';
    replacePlan({hours,days,subjects,rows:buildPlan(hours,days,subjects),savedAt:new Date().toISOString()});$('learn-plan-summary').focus();
  });
  $('learn-download-plan').addEventListener('click',()=>{
    if(!currentPlan.length)return;
    const total=currentPlan.reduce((sum,item)=>sum+item.minutes,0);
    const lines=[T('LINKHUB — MY WEEKLY STUDY PLAN'),`${T('Total study time')}: ${total} ${T('minutes')}`,'',...currentPlan.map(item=>`${T(item.day)}: ${T(subjectNames[item.subject])} — ${T(item.focus)} (${item.minutes} ${T('minutes')})`),'',T('For each session: recap, practise, then recall one key idea without notes.'),T('Take breaks between sessions. Adjust the plan if your week changes.'),'',T('Illustrative self-study plan. This is not a formal LinkHub enrolment or qualification.')];
    const blob=new Blob([lines.join('\r\n')],{type:'text/plain;charset=utf-8'}),url=URL.createObjectURL(blob),anchor=make('a');
    anchor.href=url;anchor.download='LinkHub-My-Study-Plan.txt';document.body.append(anchor);anchor.click();anchor.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  });

  const pathways={
    technology:{name:'Technology & digital problem solving',skills:'digital confidence, mathematics and logical thinking',projects:'build a simple website, analyse a small dataset and document how your solution works',directions:'Explore further study in computing or pathways towards digital support and junior technical roles. Entry requirements vary.'},
    enterprise:{name:'Business & enterprise',skills:'numeracy, communication and economic understanding',projects:'research a real need, design a small service and prepare a transparent budget',directions:'Explore further study in business or pathways towards administration, enterprise and business support. Entry requirements vary.'},
    people:{name:'Communication & community',skills:'language, clear communication and collaborative problem solving',projects:'plan an accessible community activity and practise writing, teamwork and presentations',directions:'Explore further study in languages or social subjects and pathways towards community or customer support. Regulated professions require their own qualifications.'},
    science:{name:'Science & the environment',skills:'mathematics, scientific reasoning and careful observation',projects:'investigate a local environmental question and present evidence with its limitations',directions:'Explore further study in science or pathways towards technical and environmental support. Specific roles may require recognised qualifications.'}
  };
  $('learn-pathway-form').addEventListener('submit',event=>{
    event.preventDefault();const route=pathways[$('learn-interest').value],start=$('learn-starting-point').value;if(!route)return;
    const duration={foundation:'4–5 years',developing:'3–4 years',confident:'2–3 years'}[start]||'2–5 years';
    $('learn-pathway-name').textContent=route.name;$('learn-pathway-duration').textContent=`Example duration: ${duration}. A teacher’s assessment would set the actual route and pace.`;
    const stages=$('learn-pathway-stages');stages.replaceChildren();
    [`Build a foundation in ${route.skills}.`,`Apply it: ${route.projects}.`,'Review a portfolio with a teacher, strengthen gaps and plan your next step into recognised further study or work.'].forEach(text=>stages.append(make('li',text)));
    $('learn-pathway-directions').textContent=route.directions;$('learn-pathway-result').hidden=false;$('learn-pathway-name').focus();
  });
  window.LinkHubLearning=Object.freeze({
    getProgress:()=>({completed:[...state.completed],best:{...state.best}}),
    replaceProgress:(value,{notify=true,persist:persistState=true}={})=>{
      if(!value||typeof value!=='object'||!Array.isArray(value.completed)||!value.best||typeof value.best!=='object')throw new Error('Invalid learning progress.');
      const completed=[...new Set(value.completed.filter(id=>lessons.some(item=>item.id===id)))],best={};
      Object.keys(subjectNames).forEach(key=>{if(Number.isInteger(value.best[key])&&value.best[key]>=0&&value.best[key]<=4)best[key]=value.best[key];});
      state={completed,best};save(notify,persistState);selectLesson(activeLesson);updateBest();
    },
    getPlan:()=>currentPlanMeta?JSON.parse(JSON.stringify(currentPlanMeta)):null,
    replacePlan
  });
  window.addEventListener('linkhub:portal-connection',updateProgress);
  updateProgress();selectLesson(activeLesson);startQuiz();
  try{const savedPlan=JSON.parse(localStorage.getItem(planStorageKey)||'null');if(savedPlan)replacePlan(savedPlan,{notify:false});}catch(_){}
})();
