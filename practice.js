'use strict';
const banks = {...signedBanks,...geometryBanks};
const screen = document.getElementById('screen');
const params = new URLSearchParams(location.search);
const selectedExam = params.get('exam');
const selectedTopic = selectedExam==='mixed' ? params.get('topic') : null;
const singleTopics = ['add','multiply','line','angles'];
const pools = practiceEndlessPools(banks);
const topics = singleTopics.includes(selectedTopic) ? [selectedTopic] : Object.keys(pools);
const legacyPools = Object.fromEntries(Object.entries(banks).map(([key,bank])=>[key,bank[1]]));
const storageKey = 'hfsmath7-2.practice.v1.' + selectedExam +
  (singleTopics.includes(selectedTopic) ? '.'+selectedTopic : '');
let round = [], current = 0, score = 0, checked = false, mixed = null, examIndex = 0;
let session, nextDeck;

function examURL(exam,topic) {
  const url = new URL(location.href);
  url.search = ''; url.hash = '';
  if (exam) url.searchParams.set('exam', exam);
  if (exam==='mixed' && topic) url.searchParams.set('topic',topic);
  return url.href;
}
function emptyDeck(seed=(Math.random()*4294967296)>>>0) {
  return {version:2, seed, topics:[], queues:{}, seen:{}};
}
function validDeck(d) {
  if (!d || (d.version!==2 && !(d.version===undefined && selectedTopic==='all'))) return false;
  const deckPools=d.version===2 ? pools : legacyPools;
  const eligible=d.version===2 ? topics : Object.keys(legacyPools);
  if (!Number.isInteger(d.seed) || d.seed !== (d.seed >>> 0) || !Array.isArray(d.topics)
    || d.topics.length > eligible.length || !d.topics.every(k=>eligible.includes(k)) || !d.queues || !d.seen) return false;
  return eligible.every(k=>{
    const queue=d.queues[k] || [], seen=d.seen[k] || [];
    return Array.isArray(queue) && queue.length<=deckPools[k].length
      && queue.every(i=>Number.isInteger(i) && i>=0 && i<deckPools[k].length)
      && Array.isArray(seen) && seen.length<=40 && seen.every(i=>Number.isInteger(i));
  });
}
function getSaved() {
  try {
    const s=JSON.parse(localStorage.getItem(storageKey));
    if (!s || !Number.isSafeInteger(s.index) || s.index<0 || !Number.isSafeInteger(s.score)
      || s.score<0 || s.score>s.index+1
      || (s.answer!==null && (!Array.isArray(s.answer) || s.answer.length>16 || !s.answer.every(Number.isSafeInteger)))
      || (selectedExam==='mixed' ? !validDeck(s.deck) : s.index>9)) return null;
    return s;
  } catch { return null; }
}
function saveLocal() {
  try { localStorage.setItem(storageKey,JSON.stringify(session)); }
  catch { const note=document.getElementById('sync-note'); if(note) note.textContent='השמירה בדפדפן אינה זמינה. אפשר להמשיך לפתור כרגיל.'; }
}
function startExercise(again=false) {
  session=(!again && getSaved()) || {index:0,score:0,answer:null,...(selectedExam==='mixed'?{deck:emptyDeck()}:{})};
  score=session.score;
  document.getElementById('picker').hidden=true;
  document.getElementById('exercise').hidden=false;
  if (selectedExam==='mixed') {
    mixed={asked:session.index+1};
    drawMixed();
  } else {
    mixed=null;
    examIndex=Number(selectedExam)-1;
    round=buildExam(examIndex);
    current=session.index;
  }
  saveLocal();
  showQuestion();
}
function drawMixed() {
  const d=JSON.parse(JSON.stringify(session.deck));
  const previous=questionRandom;
  questionRandom=()=>{d.seed=(Math.imul(1664525,d.seed)+1013904223)>>>0;return d.seed/4294967296;};
  try {
    // A saved round from before the chooser must reproduce its on-screen question and feedback.
    const legacy=d.version===undefined;
    if (!d.topics.length) d.topics=shuffle(legacy ? Object.keys(legacyPools) : topics);
    const topic=d.topics.pop(), templates=(legacy ? legacyPools : pools)[topic];
    if (!d.queues[topic]?.length) d.queues[topic]=shuffle(templates.map((_,i)=>i));
    const make=templates[d.queues[topic].pop()], seen=d.seen[topic]||[];
    let q, fingerprint;
    for (let attempt=0;attempt<80;attempt++) {
      q=make();
      const raw=JSON.stringify([q.title,q.expression,q.diagram,q.options,q.values]);
      fingerprint=2166136261;
      for (let i=0;i<raw.length;i++) fingerprint=Math.imul(fingerprint^raw.charCodeAt(i),16777619)>>>0;
      if (!seen.includes(fingerprint)) break;
    }
    d.seen[topic]=[...seen,fingerprint].slice(-40);
    nextDeck=legacy ? emptyDeck(d.seed) : d;
    round=[{...q,topic}];
    current=0;
    mixed.asked=session.index+1;
  } finally { questionRandom=previous; }
}
function nextQuestion() {
  session.index++;
  session.answer=null;
  if (mixed) {
    session.deck=nextDeck;
    drawMixed();
  } else current=session.index;
  saveLocal();
  showQuestion();
}
function bindSummaryActions() {
  document.getElementById('choose-exam').href=examURL();
  document.getElementById('again').onclick=()=>startExercise(true);
}
function focusHeading() {
  const h=screen.querySelector('h2');
  h.tabIndex=-1;
  h.focus({preventScroll:true});
  window.scrollTo(0,0);
}
function fieldsMarkup(q) {
  if(!q.fields || q.plot) return '';
  const inputs=q.fields.map((name,i)=>'<label>'+name+'<input type="text" dir="ltr" name="n'+i+'" autocomplete="off" spellcheck="false" maxlength="13"></label>').join('');
  const isPair=q.fields[0]==='x';
  return '<div id="numeric">'+
    '<div class="fields"'+(isPair?' dir="ltr"':'')+'>'+inputs+'</div></div>';
}
function optionsMarkup(q) {
  if(!q.options) return '';
  return '<div class="opts">'+q.options.map((s,i)=>'<label class="opt"><input type="'+(q.multiple?'checkbox':'radio')+'" name="choice" value="'+i+'"><span>'+s+'</span></label>').join('')+'</div>';
}
function showQuestion() {
  checked=false;
  const q=round[current];
  const bars=round.map((_,i)=>'<i class="'+(i<current?'past':i===current?'here':'')+'"></i>').join('');
  const trail=mixed ? ('תרגול אינסופי'+(selectedTopic==='all'?' בכל הנושאים':'')+' · '+practiceTopicLabels[q.topic])
    : 'מבחן תרגול '+(examIndex+1)+' · '+topicNames[q.topic];
  const progress=mixed?'שאלה '+mixed.asked:'שאלה '+(current+1)+' מתוך '+round.length;
  screen.innerHTML='<div class="trail"><span>'+trail+'</span><a class="link" id="home">'+(mixed?'בחירת תרגול':'חזרה למסך הפתיחה')+'</a><button class="link restart" id="restart" type="button">התחלה מחדש</button></div><article class="sheet">'+
    '<div class="progress"><span>'+progress+'</span>'+(mixed?'':'<span aria-hidden="true" class="bars">'+bars+'</span>')+'</div>'+
    '<h2 id="prompt">'+q.title+'</h2>'+(q.expression?'<div class="expression">'+q.expression+'</div>':'')+(q.diagram||'')+
    '<form id="answer-form" novalidate><fieldset aria-labelledby="prompt">'+(q.plot?'<p class="hint" id="plot-hint">סמנו נקודה בלחיצה על מפגש קווי הרשת. במקלדת אפשר להזיז את הסימון בעזרת החצים.</p>':'')+
    optionsMarkup(q)+fieldsMarkup(q)+'</fieldset><p class="error" role="status" id="validation"></p><button type="submit" class="act">בדיקה</button></form>'+
    '<div id="result"></div></article>';
  const form=document.getElementById('answer-form');
  if (Number.isInteger(q.fieldsForChoice)) {
    const panel=form.querySelector('#numeric');
    const reflectChoice=()=>{
      const picked=form.querySelector('[name=choice]:checked');
      panel.hidden=!picked || Number(picked.value)!==q.fieldsForChoice;
      for (const input of panel.querySelectorAll('input')) input.disabled=panel.hidden;
    };
    form.addEventListener('change',reflectChoice);
    reflectChoice();
  }
  document.getElementById('home').href=mixed ? examURL('mixed') : examURL();
  document.getElementById('restart').onclick=()=>{
    if ((session.index===0 && !session.answer) || window.confirm('להתחיל מחדש ולמחוק את ההתקדמות בתרגול הזה בדפדפן?')) startExercise(true);
  };
  form.addEventListener('input',()=>{document.getElementById('validation').textContent='';});
  const getPoint=q.plot?setupPlot():null;
  form.onsubmit=event=>{event.preventDefault();checkAnswer(q,form,getPoint?.());};
  focusHeading();
  if (session.answer!==null) restoreFeedback(q,form);
}
function integerValue(raw) {
  const s=raw.trim().replaceAll('−','-');
  if(!/^[+-]?\d+$/.test(s)) return null;
  const n=Number(s);
  return Number.isSafeInteger(n)?n:null;
}
function placeMarker(x,y,correct=false) {
  const marker=document.getElementById('placed-point');
  if(!marker) return;
  marker.innerHTML='';
  if(!Number.isInteger(x)||!Number.isInteger(y)||Math.abs(x)>6||Math.abs(y)>6) return;
  const sx=gridOrigin+gridUnit*x, sy=gridOrigin-gridUnit*y;
  marker.innerHTML=dot(sx,sy,correct?'#13734a':'#a43550',5.5)+label(sx+8,sy-6,'A',16,'start');
}
function setupPlot() {
  const svg=screen.querySelector('[data-board]');
  const boardDescription=svg.getAttribute('aria-label');
  svg.setAttribute('tabindex','0');
  svg.setAttribute('role','application');
  svg.setAttribute('aria-describedby','plot-hint');
  let point=null;
  function mark(x,y) {
    if(checked || Math.abs(x)>6 || Math.abs(y)>6) return;
    point=[x,y];
    placeMarker(x,y);
    svg.setAttribute('aria-label',boardDescription+'. הנקודה שסומנה היא '+xy(x,y));
    document.getElementById('validation').textContent='';
  }
  svg.addEventListener('click',event=>{
    const p=new DOMPoint(event.clientX,event.clientY).matrixTransform(svg.getScreenCTM().inverse());
    mark(Math.round((p.x-gridOrigin)/gridUnit),Math.round((gridOrigin-p.y)/gridUnit));
  });
  const directions={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]};
  svg.addEventListener('keydown',event=>{
    const delta=directions[event.key];
    if(checked || !delta) return;
    event.preventDefault();
    const [x,y]=point||[0,0];
    mark(x+delta[0],y+delta[1]);
  });
  return ()=>point;
}
function readAnswer(q,form,point) {
  if(q.plot) return point?{answer:point}:{error:'סמנו נקודה על הרשת לפני הבדיקה.',focus:screen.querySelector('[data-board]')};
  const choices=[...form.querySelectorAll('[name=choice]:checked')].map(el=>Number(el.value));
  if(q.options&&!choices.length) return {error:q.multiple?'בחרו לפחות נקודה אחת לפני הבדיקה.':'בחרו תשובה לפני הבדיקה.',focus:form.querySelector('[name=choice]')};
  const values=[];
  if(q.fields && (!Number.isInteger(q.fieldsForChoice) || choices.includes(q.fieldsForChoice))) {
    for(let i=0;i<q.fields.length;i++) {
      const el=form.elements['n'+i], n=integerValue(el.value);
      if(n===null) return {error:el.value.trim()?'יש להזין מספר שלם בשדה המסומן.':'השלימו את התשובה לפני הבדיקה.',focus:el};
      values.push(n);
    }
  }
  return {answer:[...choices,...values]};
}
function isRight(q,answer) {
  if(q.accept) return q.accept(answer);
  const expected=q.options?(q.multiple?q.correct:[q.correct,...(q.values||[])]):q.values;
  return expected.length===answer.length && expected.every((v,i)=>v===answer[i]);
}
function checkAnswer(q,form,point) {
  if(checked) return;
  const read=readAnswer(q,form,point);
  if(read.error) {
    document.getElementById('validation').textContent=read.error;
    read.focus.focus();
    return;
  }
  checked=true;
  const good=isRight(q,read.answer);
  if(good) score++;
  session.answer=read.answer;
  session.score=score;
  saveLocal();
  form.querySelector('fieldset').disabled=true;
  form.querySelector('[type=submit]').hidden=true;
  showFeedback(q,read.answer,good);
}
function restoreFeedback(q,form) {
  const answer=session.answer;
  let offset=0;
  if(q.options) {
    const picks=q.multiple?answer:answer.slice(0,1);
    for(const el of form.querySelectorAll('[name=choice]')) el.checked=picks.includes(Number(el.value));
    offset=picks.length;
    if (Number.isInteger(q.fieldsForChoice)) form.dispatchEvent(new Event('change'));
  }
  if(q.fields && !q.plot) for(let i=0;i<q.fields.length;i++) {
    const v=answer[i+offset];
    if (Number.isSafeInteger(v)) form.elements['n'+i].value=String(v);
  }
  checked=true;
  form.querySelector('fieldset').disabled=true;
  form.querySelector('[type=submit]').hidden=true;
  showFeedback(q,answer,isRight(q,answer));
}
function showFeedback(q,answer,good) {
  const steps=typeof q.steps==='function'?q.steps(answer):q.steps;
  const end=typeof q.end==='function'?q.end(answer):q.end;
  const result=document.getElementById('result');
  const hasNext=Boolean(mixed)||current+1<round.length;
  result.innerHTML='<section class="feedback"><h3 tabindex="-1" class="verdict '+(good?'':'incorrect')+'">'+(good?'תשובה נכונה':'התשובה אינה נכונה')+'</h3>'+
    '<h3>דרך הפתרון</h3><ol class="steps">'+steps.map(s=>'<li>'+s+'</li>').join('')+'</ol><p class="answer">'+end+'</p></section>'+
    (hasNext?'<button class="act secondary" id="next">לשאלה הבאה</button>':'<section class="summary"><h3>עניתם נכון על '+score+' מתוך '+round.length+' שאלות</h3><div class="actions"><a class="act" id="choose-exam">בחירת מבחן נוסף</a><button class="act secondary" id="again">פתרון חוזר של מבחן זה</button></div></section>');
  if(q.plot) {
    placeMarker(...q.values,true);
    const svg=screen.querySelector('[data-board]');
    svg.setAttribute('tabindex','-1');
    svg.setAttribute('role','img');
    svg.removeAttribute('aria-describedby');
    svg.setAttribute('aria-label','מערכת צירים עם הפתרון '+xy(...q.values));
  }
  if(hasNext) document.getElementById('next').onclick=nextQuestion;
  else bindSummaryActions();
  result.querySelector('.verdict').focus();
}

if (selectedExam==='mixed' && selectedTopic!=='all' && !singleTopics.includes(selectedTopic)) {
  const id=selectedTopic==='choose'?'endless-topics':'endless-picker';
  document.getElementById('picker').hidden=true;
  const menu=document.getElementById(id);
  menu.hidden=false;
  document.title=menu.querySelector('h1').textContent+' | הכנה למבחן 2';
} else if (/^(?:[1-6]|mixed)$/.test(selectedExam || '')) {
  startExercise();
} else {
  document.getElementById('exercise').hidden=true;
  document.getElementById('picker').hidden=false;
}
