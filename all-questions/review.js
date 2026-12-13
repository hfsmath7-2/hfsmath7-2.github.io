'use strict';
// Read the same question banks as the student site. This page has no session or storage.
(() => {
  const byId=id=>document.getElementById(id);
  const papers=byId('papers'), buttons=byId('exams'), topic=byId('topic'), query=byId('query');
  const groups=[], all=[], labels=practiceTopicLabels;
  const icons={
    link:'M10 13a5 5 0 0 0 7 .5l3-3a5 5 0 0 0-7-7l-1.5 1.5 M14 11a5 5 0 0 0-7-.5l-3 3a5 5 0 0 0 7 7l1.5-1.5',
    arrow:'m9 5 7 7-7 7'
  };
  const icon=name=>'<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path d="'+icons[name]+'"/></svg>';
  const fixed=Array.from({length:6},(_,i)=>buildExam(i)).concat([makeSeventhPaper()]);
  const nFixed=fixed.reduce((n,p)=>n+p.length,0);
  const nEndless=Object.values(practiceGroups).reduce((n,g)=>n+g.flat().length,0);
  byId('intro').textContent=nFixed+' שאלות משבעת המבחנים ודוגמה אחת מכל אחת מ־'+nEndless+' התבניות בתרגול האינסופי. אפשר לפתוח פתרון לכל שאלה בנפרד.';
  const sourceOptions=['',...fixed.map((_,i)=>String(i+1)),'mixed'];
  const params=new URLSearchParams(location.search);
  let source=sourceOptions.includes(params.get('exam'))?params.get('exam'):'';
  for(const id of sourceOptions) {
    const button=document.createElement('button');
    button.type='button';
    button.dataset.source=id;
    button.textContent=id==='mixed'?'אינסופי':id||'הכול';
    if(id && id!=='mixed') button.setAttribute('aria-label','מבחן '+id);
    button.onclick=()=>{source=id;refresh(true)};
    buttons.append(button);
  }
  for(const [value,label] of Object.entries(labels))topic.add(new Option(label,value));
  if(Object.hasOwn(labels,params.get('topic')))topic.value=params.get('topic');
  query.value=params.get('q')||'';
  const norm=s=>s.toLowerCase().replace(/[\u0591-\u05c7]/g,'').replaceAll('−','-').replace(/[·×]/g,'*').replace(/[\s־״׳"']/g,'');
  const choices=items=>items?'<ul class="choices">'+items.map(t=>'<li>'+t+'</li>').join('')+'</ul>':'';
  function body(q) {
    let out='<div class="prompt">'+q.title+'</div>';
    if(q.expression)out+='<div class="expression" dir="ltr">'+q.expression+'</div>';
    if(q.parts) {
      out+='<ol class="parts">'+q.parts.map((p,i)=>'<li><b>'+seventhLetters[i]+'.</b><div>'+p.label+choices(p.choices)+'</div></li>').join('')+'</ol>';
    } else {
      out+=choices(q.options);
      if(!q.plot && q.fields && q.fields[0]!=='x' && q.fields[0]!=='תשובה') {
        out+='<div class="lines">'+q.fields.map(t=>'<span>'+t+' <i></i></span>').join('')+'</div>';
      }
    }
    return out;
  }
  function solution(q) {
    const example=q.options?(q.multiple?q.correct:[q.correct,...(q.values||[])]):q.values||[-5,-1];
    return solutionMarkup(q,example).replace('<h3>דרך הפתרון</h3>','');
  }
  function addSection(sourceId,sectionId,title,items,href) {
    const section=document.createElement('section');
    section.id=sectionId;
    section.innerHTML='<div class="section-title"><h2>'+title+'</h2><a href="'+href+'">לתרגול <span aria-hidden="true">←</span></a></div>';
    const rows=[];
    items.forEach((q,i)=>{
      const number=i+1;
      const row=document.createElement('article');
      row.id=sectionId+'-q'+number;
      const name=(sourceId==='mixed'?'דוגמה ':'שאלה ')+number;
      const diagram=(q.diagram||'').replaceAll(' id="placed-point"','').replaceAll(' data-board="1"','');
      const tag=sourceId==='7'?q.heading:labels[q.topic];
      row.innerHTML='<div class="rowhead"><h3>'+name+'</h3><span>'+tag+'</span>'+
        '<a href="#'+row.id+'" title="קישור ישיר לשאלה" aria-label="קישור ישיר אל '+title+', '+name+'">'+icon('link')+'</a></div>'+
        '<div class="content'+(diagram?' illustrated':'')+(diagram.includes('angle-pair')?' double':'')+'"><div class="copy">'+body(q)+'</div>'+
        (diagram?'<div class="visual">'+diagram+'</div>':'')+'</div>'+
        '<details><summary>'+icon('arrow')+'דרך הפתרון</summary></details>';
      const details=row.querySelector('details');
      details.addEventListener('toggle',()=>{
        if(details.open&&!details.querySelector('.solution'))details.insertAdjacentHTML('beforeend',solution(q));
      });
      const entry={row,topic:q.topic,text:norm([title,name,tag,topicNames[q.topic],row.querySelector('.content').textContent].join(' '))};
      all.push(entry);rows.push(entry);
      section.append(row);
    });
    groups.push({section,sourceId,rows});
    papers.append(section);
  }
  fixed.forEach((items,i)=>addSection(String(i+1),'exam-'+(i+1),'מבחן תרגול '+(i+1),items,'../?exam='+(i+1)));
  for(const [key,bank] of Object.entries(practiceGroups)) {
    const items=bank.flat().map((make,i)=>({...withPracticeSeed(170+i,i,make),topic:key}));
    addSection('mixed','mixed-'+key,'תרגול אינסופי · '+labels[key],items,'../?exam=mixed&topic='+key);
  }
  const bar=document.querySelector('aside');
  function refresh(update) {
    const words=query.value.trim().split(/\s+/).map(norm);
    let shown=0;
    for(const button of buttons.children)button.setAttribute('aria-pressed',String(source===button.dataset.source));
    for(const {section,sourceId,rows} of groups) {
      const active=!source||source===sourceId;
      let number=0;
      for(const entry of rows) {
        entry.row.hidden=!active || (topic.value!==''&&topic.value!==entry.topic)||!words.every(w=>entry.text.includes(w));
        if(!entry.row.hidden)number++;
      }
      section.hidden=number===0;
      shown+=number;
    }
    byId('total').textContent='מוצגות '+shown+' מתוך '+all.length+' שאלות';
    byId('empty').hidden=shown>0;
    byId('reset').hidden=!(source||topic.value||query.value);
    if(update) {
      const url=new URL(location.href);
      url.search='';url.hash='';
      if(source)url.searchParams.set('exam',source);
      if(topic.value)url.searchParams.set('topic',topic.value);
      if(query.value.trim())url.searchParams.set('q',query.value.trim());
      if(location.protocol!=='file:')history.replaceState(null,'',url);
      if(bar.getBoundingClientRect().top<=1)window.scrollTo(0,document.querySelector('header').offsetHeight);
    }
  }
  topic.onchange=query.oninput=()=>refresh(true);
  byId('reset').onclick=()=>{source='';topic.value='';query.value='';refresh(true)};
  byId('print').onclick=()=>window.print();
  refresh(false);
  const target=byId(location.hash.slice(1));
  if(target && target.closest('#papers'))requestAnimationFrame(()=>target.scrollIntoView());
})();
