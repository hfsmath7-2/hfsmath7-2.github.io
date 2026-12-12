const quadrantNames = ['ראשון','שני','שלישי','רביעי'];
const links = [...quadrantNames.map(name=>'רביע '+name),'על ציר x בלבד','על ציר y בלבד','ראשית הצירים'];
function quadrant(x,y) {
  if (!x && !y) return 6;
  if (!y) return 4;
  if (!x) return 5;
  return x>0 ? (y>0?0:3) : (y>0?1:2);
}
function gridUnits(n) {
  return Math.abs(n)===1?'יחידה אחת':Math.abs(n)+' יחידות';
}
function walk(x,y) {
  const horizontal=gridUnits(x)+' '+(x>0?'ימינה':'שמאלה');
  const vertical=gridUnits(y)+' '+(y>0?'למעלה':'למטה');
  if(!x) return [math('x = 0')+', ולכן נעים מהראשית על ציר ה־'+math('y')+' '+vertical+'.'];
  if(!y) return [math('y = 0')+', ולכן נעים מהראשית על ציר ה־'+math('x')+' '+horizontal+'.'];
  return ['מתחילים בראשית. לפי '+math('x = '+fmt(x))+' נעים '+horizontal+'.',
    'משם נעים '+vertical+' לפי '+math('y = '+fmt(y))+'.'];
}
function pairQ(title,diagram,x,y,steps,name='') {
  return {title,diagram,fields:['x','y'],values:[x,y],steps,end:math(name+xy(x,y))};
}
function randomPoint() { return [int(1,5)*pick([-1,1]),int(1,5)*pick([-1,1])]; }
function readGridPoint([x,y],numbered) {
  const steps=!x&&!y?['הנקודה במפגש הצירים. שני השיעורים שלה שווים לאפס.']:[
    x?'הנקודה נמצאת '+gridUnits(x)+' '+(x>0?'מימין':'משמאל')+' לציר ה־'+math('y')+', ולכן '+math('x = '+fmt(x))+'.':
      'הנקודה נמצאת על הציר האנכי, ולכן '+math('x = 0')+'.',
    y?'הנקודה נמצאת '+gridUnits(y)+' '+(y>0?'מעל':'מתחת')+' לציר ה־'+math('x')+', ולכן '+math('y = '+fmt(y))+'.':
      'הנקודה נמצאת על הציר האופקי, ולכן '+math('y = 0')+'.'
  ];
  return pairQ('מהם שיעורי הנקודה '+math('P')+'? אורך הצלע של כל משבצת הוא יחידה אחת.',
    coordGrid({points:[['P',x,y]],numbered}),x,y,steps,'P');
}
function readPoint() { return readGridPoint(randomPoint(),true); }
function randomAxisPoint() {
  const n=int(1,5)*pick([-1,1]);
  return pick([[n,0],[0,n]]);
}
function readAxisPoint() { return readGridPoint(int(1,5)===1?[0,0]:randomAxisPoint(),false); }
function plotGridPoint([x,y]) {
  return {...pairQ('סמנו ברשת את הנקודה '+math('A'+xy(x,y))+'.',
    coordGrid({interactive:true}),x,y,walk(x,y),'A'),plot:true};
}
function plotPoint() { return plotGridPoint(randomPoint()); }
function plotAxisPoint() { return plotGridPoint(randomAxisPoint()); }
function whichQuadrant() {
  let [x,y]=randomPoint();
  const mode=int(1,10);
  if (mode<=2) x=0;
  if (mode===3||mode===1) y=0;
  const index=quadrant(x,y);
  const reason=!x&&!y?'שני השיעורים הם אפס, ולכן זו נקודת המפגש של הצירים.':
    !x?math('x = 0')+', ולכן הנקודה על הציר האנכי.':!y?math('y = 0')+', ולכן הנקודה על הציר האופקי.':
    math('x')+' '+signWord(x)+', לכן הנקודה '+(x>0?'מימין':'משמאל')+' לציר ה־'+math('y')+'. '+
    math('y')+' '+signWord(y)+', לכן היא '+(y>0?'מעל':'מתחת')+' לציר ה־'+math('x')+'.';
  return selectQ('היכן נמצאת הנקודה '+math('M'+xy(x,y))+'?',links,index,[reason]);
}
function axisPoint() {
  const vertical=pick([true,false]), n=signed(5), x=vertical?0:n, y=vertical?n:0;
  return pairQ('T מסומנת על אחד הצירים. הנקודה S נמצאת באותו מרחק מהראשית, על אותו ציר ובצד השני של הראשית. מהם שיעורי S?',
    coordGrid({points:[['T',-x,-y]]}),x,y,[
      'בסרטוט רואים ש־'+math('T'+xy(-x,-y))+'.',
      'בצד השני של הראשית מחליפים את '+math(fmt(-n))+' במספר הנגדי לו, '+math(fmt(n))+'. האפס נשאר במקומו.'],'S');
}
function meetingDiagram(points,name,x,y) {
  return coordGrid({points:[...points,[name,x,y]],numbered:false,
    guides:[[x,points[0][2],x,y],[points[1][1],y,x,y]]});
}
function missingCoord() {
  const [x,y]=randomPoint(), wantX=pick([true,false]), n=wantX?x:y;
  const points=[['P',x,-y],['Q',-x,y]];
  return {...numQ('הנקודה D נמצאת על אותו קו אנכי כמו P ועל אותו קו אופקי כמו Q. השלימו את השיעור החסר של D.',
    math('D('+ (wantX?'□, '+fmt(y):fmt(x)+', □')+')'),n,[
      wantX?'לאורך הקו האנכי דרך '+math('P')+' ערך ה־'+math('x')+' קבוע, ולכן גם ב־'+math('D')+' מתקיים '+math('x = '+fmt(x))+'.':
        'לאורך הקו האופקי דרך '+math('Q')+' ערך ה־'+math('y')+' קבוע, ולכן גם ב־'+math('D')+' מתקיים '+math('y = '+fmt(y))+'.'],math('D'+xy(x,y))),
    diagram:coordGrid({points}),solutionDiagram:meetingDiagram(points,'D',x,y)};
}
function combineCoordinates() {
  const [x,rawY]=randomPoint(), [vertical,horizontal]=shuffle(['K','L']);
  const y=Math.abs(x)===Math.abs(rawY) ? -Math.sign(rawY)*(Math.abs(x)%5+1) : rawY;
  const points=[[vertical,x,-Math.sign(y)*int(2,5)],[horizontal,-Math.sign(x)*int(2,5),y]];
  const region=quadrant(x,y);
  return {
    title:'דרך '+math(vertical)+' עובר קו אנכי ודרך '+math(horizontal)+' עובר קו אופקי. באיזה רביע הקווים נפגשים ומהם שיעורי נקודת המפגש '+math('M')+'? כל משבצת מייצגת יחידה אחת בכל כיוון.',
    diagram:coordGrid({points,numbered:false}),solutionDiagram:meetingDiagram(points,'M',x,y),
    options:links.slice(0,4),correct:region,fields:['x','y'],values:[x,y],
    steps:[
      'לאורך הקו האנכי דרך '+math(vertical)+' נשמר '+math('x = '+fmt(x))+'.',
      'לאורך הקו האופקי דרך '+math(horizontal)+' נשמר '+math('y = '+fmt(y))+'.',
      'נקודת המפגש '+(x>0?'מימין':'משמאל')+' לציר ה־'+math('y')+' ו'+(y>0?'מעל':'מתחת')+' לציר ה־'+math('x')+'.'
    ],end:math('M'+xy(x,y))+' נמצאת ברביע ה'+quadrantNames[region]+'.'
  };
}
function rectData() {
  const l=-int(2,5), r=int(2,5), b=-int(2,5), t=int(2,5);
  return {l,r,b,t,w:r-l,h:t-b,rectangle:[l,b,r,t],points:[['A',l,t],['B',r,t],['C',r,b],['D',l,b]]};
}
function withinRect() {
  const r=rectData(), right=pick([true,false]), edge=right?r.r:r.l;
  const y=int(r.b+1,r.t-1)+0.5;
  const candidates=shuffle([[edge,y],[edge,y<0?r.b-0.5:r.t+0.5],[edge+(right?-1:1),y],[right?r.l:r.r,y]]);
  const correct=candidates.findIndex(([x,v])=>x===edge&&v===y);
  const side=right?'הימנית':'השמאלית';
  return {...selectQ('איזו נקודה נמצאת על הצלע '+side+' של המלבן בין שני קצותיה?',candidates.map(p=>math(xy(...p))),correct,[
    'בכל נקודה על הצלע '+side+' מתקיים '+math('x = '+fmt(edge))+'.',
    'בין הקודקודים מתקיים גם '+math(fmt(r.b)+' &lt; y &lt; '+fmt(r.t))+'.']),diagram:coordGrid({rectangle:r.rectangle,points:r.points})};
}
function insideRect() {
  const r=rectData(), {l,b,t,r:right}=r;
  const middle=int(l+1,right-1), height=int(b+1,t-1);
  const interior=shuffle([[l+0.5,height],[middle,t-0.5],[middle,height]]);
  const exterior=shuffle([[right+0.5,height],[middle,b-0.5],[l-1,t-1]]);
  const count=int(1,3);
  const points=shuffle([...interior.slice(0,count),...exterior.slice(0,4-count),pick([[middle,t],[l,height]])]);
  const options=points.map(p=>math(xy(...p)));
  const marks=points.map(([x,y])=>[x,y,l<x && x<right && b<y && y<t]);
  const correct=marks.flatMap(([, ,inside],i)=>inside?[i]:[]);
  return {
    title:'על מפה מסומן מגרש מלבני. סמנו את כל הנקודות שבתוך המגרש. אל תכללו נקודות שעל הגדר המקיפה אותו.',
    diagram:coordGrid({rectangle:r.rectangle,points:r.points}),multiple:true,options,correct,
    solutionDiagram:coordGrid({rectangle:r.rectangle,points:r.points,marks}),
    steps:['בין הצלעות האנכיות מתקיים '+math(fmt(l)+' &lt; x &lt; '+right)+'.',
      'בין הצלעות האופקיות מתקיים '+math(fmt(b)+' &lt; y &lt; '+t)+'.',
      'בעיגול מסומנות נקודות שמקיימות את שני התנאים. באיקס מסומנות נקודות על הגדר או מחוץ לה.'],
    end:'בתוך המגרש '+correct.map(i=>options[i]).join(', ')+'.'
  };
}
function axisCrossing() {
  const r=rectData(), vertical=pick([true,false]);
  const axis=vertical?'y':'x', zero=vertical?'x':'y';
  const intersections=vertical?[[0,r.b],[0,r.t]]:[[r.l,0],[r.r,0]];
  const choices=intersections.map(p=>math(xy(...p)));
  return {
    title:'ציר ה־'+math(axis)+' חותך שתי צלעות של המלבן שבסרטוט. כתבו את שיעורי אחת מנקודות החיתוך, לבחירתכם.',
    diagram:coordGrid({rectangle:r.rectangle,points:r.points}),fields:['x','y'],values:intersections[0],
    solutionDiagram:coordGrid({rectangle:r.rectangle,points:r.points,marks:intersections}),
    accept:answer=>answer.length===2 && intersections.some(([x,y])=>x===answer[0] && y===answer[1]),
    steps:['בכל נקודה על ציר ה־'+math(axis)+' מתקיים '+math(zero+' = 0')+'.',
      'את שיעור ה־'+math(axis)+' קוראים מהקודקודים של שתי הצלעות ה'+(vertical?'אופקיות':'אנכיות')+'. מתקבלים '+math(fmt(vertical?r.b:r.l))+' ו־'+math(fmt(vertical?r.t:r.r))+'.'],
    end:'אפשר לכתוב '+choices[0]+' או '+choices[1]+'.'
  };
}
function fourthCorner() {
  const r=rectData(), index=int(0,3), [name,x,y]=r.points[index];
  const known=r.points.filter(p=>p[0]!==name);
  const vertical=known.find(p=>p[1]===x), horizontal=known.find(p=>p[2]===y);
  const labels=Object.fromEntries(known.map(([n,a,b])=>[n,xy(a,b)]));
  return pairQ('צלעות המלבן מקבילות לצירים. לפי שלושת הקודקודים הנתונים בסרטוט, מצאו את שיעורי '+math(name)+'.',
    coordGrid({rectangle:r.rectangle,points:r.points,vertexLabels:labels}),x,y,[
      'הצלע '+math(name+vertical[0])+' אנכית, לכן בשני קצותיה '+math('x = '+fmt(x))+'.',
      'הצלע '+math(name+horizontal[0])+' אופקית, לכן בשני קצותיה '+math('y = '+fmt(y))+'.'],name);
}
function cornerFromLength() {
  const r=rectData(), horizontal=pick([true,false]), start=int(0,3);
  const finish=(horizontal?[1,0,3,2]:[3,2,1,0])[start];
  const [from,x0,y0]=r.points[start], [to,x,y]=r.points[finish];
  const side=[from,to].sort().join('');
  const length=horizontal?r.w:r.h, change=horizontal?x-x0:y-y0;
  const axis=horizontal?'x':'y', fixedAxis=horizontal?'y':'x';
  const direction=horizontal?(change>0?'ימינה':'שמאלה'):(change>0?'למעלה':'למטה');
  const vertexLabels={[from]:xy(x0,y0),[to]:xy('?','?')};
  return pairQ('צלעות המלבן מקבילות לצירים. אורך הצלע '+math(side)+' מסומן ביחידות אורך. השלימו את שיעורי '+math(to)+'.',
    coordGrid({rectangle:r.rectangle,points:r.points,vertexLabels,side}),x,y,[
      'הצלע '+math(side)+' '+(horizontal?'אופקית':'אנכית')+', לכן בשני קצותיה '+math(fixedAxis+' = '+fmt(horizontal?y0:x0))+'.',
      'מ־'+math(from)+' נעים '+length+' יחידות '+direction+'. לכן '+calc(axis+' = '+fmt(horizontal?x0:y0)+addTerm(change),horizontal?x:y)+'.'
    ],to);
}
function oppositeFromLength() {
  const r=rectData(), widthGiven=pick([true,false]), side=widthGiven?'AB':'AD';
  const perimeter=2*(r.w+r.h), known=widthGiven?r.w:r.h, other=widthGiven?r.h:r.w;
  const vertexLabels={A:xy(r.l,r.t),C:xy('?','?')};
  return pairQ('היקף המלבן הוא '+perimeter+' יחידות. אורך הצלע '+math(side)+' מסומן בסרטוט. צלעות המלבן מקבילות לצירים. מצאו את שיעורי הקודקוד הנגדי ל-A.',
    coordGrid({rectangle:r.rectangle,points:r.points,vertexLabels,side}),r.r,r.b,[
      'סכום אורכי שתי צלעות סמוכות הוא חצי מההיקף, '+calc(perimeter+' : 2',r.w+r.h)+'.',
      'מחסרים את אורך הצלע הנתונה ומקבלים '+calc((widthGiven?'AD':'AB')+' = '+(r.w+r.h)+' − '+known,other)+'.',
      'מ־'+math('A')+' נעים ימינה ולמטה. לכן '+calc('x = '+fmt(r.l)+' + '+r.w,r.r)+' וגם '+calc('y = '+r.t+' − '+r.h,r.b)+'.'],'C');
}
function measureRect() {
  let r=rectData();
  while(r.w===r.h) r=rectData();
  const perimeter=2*(r.w+r.h), area=r.w*r.h;
  return {title:'צלעות המלבן ABCD מקבילות לצירים. חשבו את ההיקף ואת השטח לפי השיעורים שבסרטוט.',
    diagram:coordGrid({rectangle:r.rectangle,points:r.points}),fields:['היקף (יחידות אורך)','שטח (יחידות שטח)'],values:[perimeter,area],
    steps:['מחסרים את שיעורי ה־'+math('x')+' לרוחב ואת שיעורי ה־'+math('y')+' לגובה. '+calc('AB = '+r.r+' − '+after(r.l),r.w)+', '+calc('BC = '+r.t+' − '+after(r.b),r.h)+'.',
      'להיקף מחברים את אורכי ארבע הצלעות. '+calc('2 · ('+r.w+' + '+r.h+')',perimeter)+'.',
      'לשטח כופלים רוחב בגובה. '+calc(times(r.w,r.h),area)+'.'],
    end:'ההיקף הוא '+perimeter+' יחידות אורך והשטח הוא '+area+' יחידות שטח.'};
}
function partArea(right=pick([true,false])) {
  const r=rectData(), width=right?r.r:-r.l, area=width*r.h;
  return {...numQ('ציר ה-y מחלק את המלבן לשני חלקים. מה שטח החלק שנמצא '+(right?'מימין':'משמאל')+' לציר ה-y?',null,area,[
    'מודדים את הרוחב מציר ה־'+math('y')+' עד הצלע '+(right?'הימנית':'השמאלית')+'. '+(right?calc(r.r+' − 0',width):calc('0 − '+after(r.l),width))+'.',
    'גובה החלק שווה לגובה המלבן. '+calc(r.t+' − '+after(r.b),r.h)+'.',
    'כופלים את הרוחב בגובה. '+calc(times(width,r.h),area)+'.'],area+' יחידות שטח.'),diagram:coordGrid({rectangle:r.rectangle,points:r.points})};
}
function segmentLength() {
  const vertical=pick([true,false]), a=-int(1,5), b=int(1,5), fixed=signed(5);
  const p=vertical?[fixed,a]:[a,fixed], q=vertical?[fixed,b]:[b,fixed];
  return {...numQ('חשבו את אורך הקטע '+math('PQ')+'.',null,b-a,[
    'הקטע '+(vertical?'אנכי':'אופקי')+', לכן מחסרים את שיעורי ה־'+math(vertical?'y':'x')+', הקטן מהגדול. '+calc(b+' − '+after(a),b-a)+'.'],(b-a)+' יחידות אורך.'),
    diagram:coordGrid({points:[['P',...p],['Q',...q]],segment:[...p,...q],description:'קטע שקצותיו P'+xy(...p)+' ו-Q'+xy(...q)})};
}
const angleName = s => math('∡'+s);
const deg = n => math(n+'°');
const degreesCalc = (expr,n) => math(expr+' = '+n+'°');
const fullTurn = () => pick([-12,0,10,17]); 

function rayPairRelation() {
  const [a,b,c,d,k]=shuffle(['H','K','L','M','T']), turn=int(48,86), extra=turn+int(35,54);
  const name=(x,y)=>x+'V'+y, ray=x=>math('V'+x);
  const vertical=0, adjacent=1, neither=2, relation=pick([vertical,adjacent,neither]);
  let first=[0,turn,'α',54], second, firstName=name(a,b), secondName, reason;
  if(relation===vertical) {
    second=[180,180+turn,'β',54];
    secondName=name(c,d);
    reason='יש שני זוגות של קרניים מנוגדות. '+ray(a)+' מול '+ray(c)+', ו־'+ray(b)+' מול '+ray(d)+'.';
  } else if(relation===adjacent) {
    second=[turn,180,'β',75];
    secondName=name(b,c);
    reason='השוק '+ray(b)+' משותפת. השוקיים '+ray(a)+' ו־'+ray(c)+' יוצרות יחד ישר.';
  } else if(pick([true,false])) {
    second=[turn,extra,'β',60];
    secondName=name(b,k);
    reason='השוק '+ray(b)+' משותפת, לכן הזוויות אינן קודקודיות. '+ray(a)+' ו־'+ray(k)+' אינן יוצרות ישר, לכן הזוויות אינן צמודות.';
  } else {
    first=[180,180+turn,'α',54];
    firstName=name(c,d);
    second=[turn,extra,'β',60];
    secondName=name(b,k);
    reason='אין שוק משותפת, לכן הזוויות אינן צמודות. '+ray(c)+' ו־'+ray(k)+' אינן קרניים מנוגדות, לכן הזוויות אינן קודקודיות.';
  }
  const options=['זוויות קודקודיות','זוויות צמודות','לא צמודות ולא קודקודיות'];
  return {...selectQ('הישרים '+math(a+c)+' ו־'+math(b+d)+' נחתכים בנקודה '+math('V')+'. הקרן '+ray(k)+' נמצאת בתוך '+angleName(name(b,c))+'. מה הקשר בין '+angleName(firstName)+' ל־'+angleName(secondName)+'?',
    options,relation,[reason],options[relation]+'.'),
    diagram:angles([[a,0],[b,turn],[k,extra],[c,180],[d,180+turn]],[first,second],
      {vertex:'V',rotation:int(12,70),arcNames:[firstName,secondName]})};
}
function findBisectedAngle() {
  const [a,b,c,d]=shuffle(['S','R','L','T']), half=int(25,44), part=int(48,65);
  const total=2*half+part, left=pick([true,false]);
  const whole=a+'P'+d, middle=left?b:c, bisected=left?a+'P'+c:b+'P'+d;
  const pair=left?[a+'P'+b,b+'P'+c]:[b+'P'+c,c+'P'+d], extra=left?c+'P'+d:a+'P'+b;
  const start=left?0:part, end=start+2*half;
  const rays=[[a,0],[b,left?half:part],[c,left?end:part+half],[d,total]];
  const arcs=[[start,start+half,'=',52],[start+half,end,'=',52],[left?end:0,left?total:part,part+'°',65]];
  const options=shuffle([whole,a+'P'+c,b+'P'+d]);
  return {title:'נתון '+math('∡'+whole+' = '+total+'°')+'. הקשתות המסומנות בקו מציינות זוויות שוות. איזו זווית חוצה הקרן '+math('P'+middle)+'? מה גודלו של כל אחד משני החלקים השווים?',
    options:options.map(angleName),correct:options.indexOf(bisected),fields:['גודל כל חלק במעלות'],values:[half],
    diagram:angles(rays,arcs,{vertex:'P',rotation:fullTurn(),arcNames:[...pair,extra]}),
    steps:['שתי הזוויות המסומנות בקו מרכיבות יחד את '+angleName(bisected)+'.',
      'מחסרים את '+angleName(extra)+' מהזווית כולה. '+degreesCalc(total+'° − '+part+'°',2*half)+'.',
      'שני החלקים שווים, לכן מחלקים בשתיים. '+degreesCalc((2*half)+'° : 2',half)+'.'],
    end:'הקרן '+math('P'+middle)+' חוצה את '+angleName(bisected)+' לשתי זוויות בנות '+deg(half)+' כל אחת.'};
}
function straightAngleType() {
  const names=pick([['γ','δ'],['∡KRT','∡TRM'],['∡AOB','∡BOC']]);
  const [first,second]=shuffle(names).map(math);
  const smaller=0, equal=1, bigger=2, kind=pick([smaller,equal,bigger]);
  const relation=['קטנה מ־','שווה ל־','גדולה מ־'][kind];
  const options=['זווית חדה','זווית ישרה','זווית קהה'];
  const askFirst=pick([true,false]), target=askFirst?first:second, answer=askFirst?kind:2-kind;
  const explanation=kind===equal ?
    'הזוויות שוות, לכן כל אחת מהן בת '+degreesCalc('180° : 2',90)+'.' :
    'מחצית הסכום היא '+deg(90)+'. '+target+' היא '+(answer===smaller?'הקטנה מבין השתיים, לכן גודלה קטן':'הגדולה מבין השתיים, לכן גודלה גדול')+' מ־'+deg(90)+'.';
  const turn=[60,90,120][first===math(names[0])?kind:2-kind];
  const letters=names[0].startsWith('∡');
  const rays=letters?[names[0][1],names[0][3],names[1][3]]:['','',''];
  const example=angles([[rays[0],0],[rays[1],turn],[rays[2],180]],
    [[0,turn,letters?turn+'°':names[0],58],[turn,180,letters?(180-turn)+'°':names[1],58]],
    {vertex:letters?names[0][2]:'',description:'דוגמה לזוויות צמודות. '+names[0]+' בת '+turn+'° ו־'+names[1]+' בת '+(180-turn)+'°.'});
  return {...selectQ('הזוויות '+first+' ו־'+second+' צמודות. ידוע ש־'+first+' '+relation+second+'. מאיזה סוג הזווית '+target+'?',
    options,answer,['סכום הזוויות הצמודות הוא '+deg(180)+'.',explanation],target+' היא '+options[answer]+'.'),
    solutionDiagram:'<div class="angle-key">דוגמה לזוויות צמודות</div>'+example};
}
function halfThenSupplement() {
  const half=int(27,43), whole=2*half, other=180-whole;
  return {...numQ('הנקודה '+math('O')+' נמצאת על הקטע '+math('MN')+'. הקרן '+math('OT')+' חוצה את '+angleName('MOK')+'. לפי הזווית הנתונה בסרטוט, חשבו את '+angleName('KON')+'.',null,other,[
    'חוצה הזווית יוצר שני חלקים שווים. '+degreesCalc('∡MOK = '+half+'° + '+half+'°',whole)+'.',
    'הזווית הצמודה משלימה ל־'+deg(180)+'. '+degreesCalc('180° − '+whole+'°',other)+'.'],math('∡KON = '+other+'°')),
    diagram:angles([['M',0],['T',half,true],['K',whole],['N',180]],[[0,half,half+'°'],[whole,180,'?']],{rotation:fullTurn(),arcNames:['MOT','KON']})};
}
function bisectOpposite() {
  const half=int(39,65), whole=2*half;
  return {...numQ('הישרים '+math('AC')+' ו־'+math('BD')+' נחתכים בנקודה '+math('O')+'. הקרן '+math('OK')+' חוצה את '+angleName('COD')+'. השתמשו בגודל '+angleName('AOB')+' המסומן בסרטוט כדי לחשב את '+angleName('KOD')+'.',null,half,[
    'זוויות קודקודיות שוות, לכן '+math('∡COD = ∡AOB = '+whole+'°')+'.',
    'הקרן '+math('OK')+' חוצה את '+angleName('COD')+'. '+degreesCalc(whole+'° : 2',half)+'.'],math('∡KOD = '+half+'°')),
    diagram:angles([['A',0],['B',whole],['C',180],['K',180+half,true],['D',180+whole]],[[0,whole,whole+'°'],[180+half,180+whole,'?']],{rotation:fullTurn(),arcNames:['AOB','KOD']})};
}
function rightRemainderBisected() {
  const half=int(18,32), remainder=2*half, given=90-remainder;
  return {...numQ('הקרניים '+math('OP')+' ו־'+math('OR')+' מאונכות זו לזו. הקרן '+math('OT')+' חוצה את '+angleName('QOR')+'. לפי גודל '+angleName('POQ')+' המסומן בסרטוט, חשבו את '+angleName('QOT')+'.',null,half,[
    'מחסרים מהזווית הישרה את החלק הנתון. '+degreesCalc('∡QOR = 90° − '+given+'°',remainder)+'.',
    'הקרן '+math('OT')+' חוצה את מה שנותר. '+degreesCalc(remainder+'° : 2',half)+'.'],math('∡QOT = '+half+'°')),
    diagram:angles([['P',0],['Q',given],['T',given+half,true],['R',90]],[[0,given,given+'°'],[given,given+half,'?']],{rotation:fullTurn(),arcNames:['POQ','QOT']})};
}
function rightBisector() {
  const half=int(17,32), whole=2*half, answer=90-whole;
  const steps=['מחברים את שני החצאים. '+degreesCalc('∡DOC = '+half+'° + '+half+'°',whole)+'.',
    'מחסרים את '+angleName('DOC')+' מהזווית הישרה. '+degreesCalc('90° − '+whole+'°',answer)+'.'];
  return {...numQ('הקרניים '+math('OA')+' ו־'+math('OC')+' מאונכות זו לזו. הקרן '+math('OE')+' חוצה את '+angleName('DOC')+'. נתון '+math('∡EOC = '+half+'°')+'. חשבו את '+angleName('AOD')+'.',null,answer,steps,deg(answer)),
    diagram:angles([['C',0],['E',half,true],['D',whole],['A',90]],[[0,half,half+'°',70],[whole,90,'?',50]],{rotation:fullTurn(),arcNames:['EOC','AOD']})};
}
function verticalSum(useBOC=pick([true,false])) {
  const half=int(34,80), total=2*half, answer=180-half;
  const target=useBOC?'BOC':'AOD';
  const targetArc=useBOC?[half,180,'?',66]:[180+half,360,'?',66];
  const steps=[
    'זוויות קודקודיות שוות, לכן כל אחת היא חצי מהסכום. '+degreesCalc('∡COD = '+total+'° : 2',half)+'.',
    'הזווית הצמודה משלימה ל־'+deg(180)+'. '+degreesCalc('180° − '+half+'°',answer)+'.'
  ];
  return {...numQ('הישרים AC ו-BD נחתכים בנקודה O. סכום הזוויות '+angleName('AOB')+' ו-'+angleName('COD')+' הוא '+deg(total)+'. חשבו את '+angleName(target)+'.',null,answer,steps,math('∡'+target+' = '+answer+'°')),
    diagram:angles([['A',0],['B',half],['C',180],['D',180+half]],[[0,half,'α',46],targetArc,[180,180+half,'β',54]],{rotation:fullTurn(),arcNames:['AOB',target,'COD']})};
}
function twiceBisected() {
  const q=int(18,39), n=4*q;
  return {...numQ('נתון '+math('∡AOB = '+n+'°')+'. הקרן OD חוצה את '+angleName('AOB')+', והקרן OE חוצה את '+angleName('AOD')+'. חשבו את '+angleName('AOE')+'.',null,q,[
    'הקרן '+math('OD')+' חוצה את '+angleName('AOB')+'. '+degreesCalc('∡AOD = '+n+'° : 2',2*q)+'.',
    'הקרן '+math('OE')+' חוצה את '+angleName('AOD')+'. '+degreesCalc((2*q)+'° : 2',q)+'.'],math('∡AOE = '+q+'°')),
    diagram:angles([['A',0],['E',q,true],['D',2*q,true],['B',n]],[[0,n,n+'°',86],[0,q,'?',47]],{rotation:fullTurn(),arcNames:['AOB','AOE']})};
}
function perpendicular() {
  const n=int(30,64), v=180-(90-n);
  return {...numQ('הישרים '+math('AB')+' ו־'+math('CD')+' נחתכים בנקודה '+math('O')+'. הקרן '+math('OE')+' מאונכת לישר '+math('AB')+'. נתון '+math('∡EOC = '+n+'°')+'. חשבו את '+angleName('BOD')+'.',null,v,[
    'מחסרים את '+angleName('EOC')+' מהזווית הישרה '+angleName('EOB')+'. '+degreesCalc('∡COB = 90° − '+n+'°',90-n)+'.',
    'הזווית הצמודה משלימה ל־'+deg(180)+'. '+degreesCalc('180° − '+(90-n)+'°',v)+'.'],math('∡BOD = '+v+'°')),
    diagram:angles([['B',0],['E',90],['A',180],['C',90-n],['D',270-n]],[[90-n,90,n+'°'],[270-n,360,'?']],{rotation:0,arcNames:['EOC','BOD']})};
}
function largeAdjacent() {
  const diff=2*int(12,44), small=(180-diff)/2, big=180-small;
  return {...numQ('שתי הזוויות המסומנות צמודות. הזווית '+math('β')+' גדולה מהזווית '+math('α')+' ב-'+deg(diff)+'. מה גודלה של '+math('β')+'?',null,big,[
    'מחסרים את ההפרש מסכום הזוויות הצמודות. נשאר פעמיים גודלה של '+math('α')+'. '+degreesCalc('180° − '+diff+'°',2*small)+'.',
    'מחלקים בשתיים. '+degreesCalc('α = '+(2*small)+'° : 2',small)+'.',
    'מוסיפים את ההפרש כדי למצוא את '+math('β')+'. '+degreesCalc(small+'° + '+diff+'°',big)+'.'],math('β = '+big+'°')),
    diagram:angles([['',0],['',small],['',180]],[[0,small,'α'],[small,180,'β']],{rotation:fullTurn(),vertex:'',description:'זווית שטוחה מחולקת לשתי זוויות צמודות, α ו־β.'})};
}
function classifyAndCalculate() {
  const half=int(23,39), whole=2*half, vertical=pick([true,false]);
  const target=vertical?'COD':'BOC', answer=vertical?whole:180-whole;
  const relation=vertical?'קודקודיות':'צמודות';
  const targetArc=vertical?[180,180+whole,'?',64]:[whole,180,'?',64];
  const reason=vertical?
    'שתי השוקיים ממשיכות מעבר לקודקוד. הזוויות קודקודיות ולכן '+math('∡COD = ∡AOB')+'.':
    'השוק '+math('OB')+' משותפת ו־'+math('AC')+' הוא ישר. הזוויות צמודות, לכן '+degreesCalc('∡BOC = 180° − '+whole+'°',answer)+'.';
  return {title:'הישרים AC ו-BD נחתכים בנקודה O. הקרן OE חוצה את '+angleName('AOB')+'. מה הקשר בין '+angleName('AOB')+' ל-'+angleName(target)+' ומה גודל '+angleName(target)+'?',
    diagram:angles([['A',0],['E',half,true],['B',whole],['C',180],['D',180+whole]],
      [[0,half,half+'°',56],targetArc],{rotation:fullTurn(),arcNames:['AOE',target]}),
    options:['זוויות קודקודיות','זוויות צמודות'],correct:vertical?0:1,fields:['גודל '+angleName(target)+' במעלות'],values:[answer],
    steps:['חוצה הזווית יוצר שני חלקים שווים. '+degreesCalc('∡AOB = '+half+'° + '+half+'°',whole)+'.',reason],
    end:'הזוויות '+relation+', וגודל '+angleName(target)+' הוא '+deg(answer)+'.'};
}
function scaledAxisDistance() {
  const scale=pick([2,5,10]), [x,y]=randomPoint(), toY=pick([true,false]);
  const cells=Math.abs(toY?x:y), distance=cells*scale;
  return {...numQ('מה המרחק של הנקודה M מציר ה-'+(toY?'y':'x')+' ביחידות אורך? היעזרו במספרים שעל הצירים.',null,distance,[
    'בין 0 ל־'+(scale*2)+' יש שתי משבצות. כל משבצת מייצגת '+calc((2*scale)+' : 2',scale)+' יחידות.',
    'סופרים '+(toY?'אופקית':'אנכית')+' עד הציר ומקבלים '+(cells===1?'משבצת אחת':cells+' משבצות')+'. המרחק הוא '+calc(times(cells,scale),distance)+'.'],distance+' יחידות אורך.'),
    diagram:coordGrid({points:[['M',x,y]],scale,description:'רשת ובה M'+xy(scale*x,scale*y)}),
    solutionDiagram:coordGrid({points:[['M',x,y]],scale,guides:[[x,y,toY?0:x,toY?y:0]],
      description:'הקו המקווקו מראה את המרחק מהנקודה M לציר '+(toY?'y':'x')+'.'})};
}
function pointFromCards() {
  const small=int(1,3), large=int(small+1,5);
  const x=pick([-large,large]), y=pick([-small,small]), region='רביע ה'+quadrantNames[quadrant(x,y)];
  const cards=shuffle([-large,-small,small,large]);
  return {...pairQ('בחרו שני קלפים בעלי ערכים מוחלטים שונים וסמנו בעזרתם את A ב'+region+'. המרחק של A מציר ה-y גדול מהמרחק שלה מציר ה-x.',
    coordGrid({interactive:true}),x,y,[
      'המרחק מציר ה־'+math('y')+' הוא '+math('|x|')+' והוא הגדול יותר. לכן '+math('|x| = '+large)+' ו־'+math('|y| = '+small)+'.',
      'ב'+region+' שיעור ה־'+math('x')+' '+signWord(x)+' ושיעור ה־'+math('y')+' '+signWord(y)+'.',
      'מהראשית נעים '+gridUnits(x)+' '+(x>0?'ימינה':'שמאלה')+' ואז '+gridUnits(y)+' '+(y>0?'למעלה':'למטה')+'.'],'A'),expression:math(cards.map(fmt).join(',  ')),plot:true};
}
function parallelPair() {
  const left=-int(2,4), right=int(2,4), top=int(2,4), bottom=-int(2,4), horizontal=pick([true,false]);
  const points=[['P',left,top],['Q',right,top],['R',right,bottom]];
  const options=shuffle(['PQ','QR','PR']), answer=horizontal?'PQ':'QR';
  return {...selectQ('איזה זוג נקודות אפשר לחבר כדי לקבל קטע המקביל לציר ה-'+(horizontal?'x':'y')+'?',options.map(math),options.indexOf(answer),[
    'בקטע '+(horizontal?'אופקי ערך ה־'+math('y'):'אנכי ערך ה־'+math('x'))+' קבוע.',
    'בנקודות '+math(answer[0])+' ו־'+math(answer[1])+' מתקיים '+math(horizontal?'y = '+top:'x = '+right)+'.']),diagram:coordGrid({points,plain:true})};
}
function segmentComparison() {
  const l=-int(2,3), r=int(2,4), change=int(1,2), top=int(2,4), bottom=-int(2,4), longer=pick([true,false]);
  const x=longer?l-change:l+change, y=longer?l:l-change;
  const points=[['A',x,top],['B',r,top],['C',y,bottom],['D',r,bottom]];
  const first=r-x, second=r-y, gap=Math.abs(first-second);
  return {...numQ('הקטעים AB ו-CD מקבילים לציר ה-x. מה ההפרש בין אורך הקטע הארוך לאורך הקטע הקצר?',null,gap,[
    'מחסרים את שיעור ה־'+math('x')+' השמאלי מהימני. '+calc('AB = '+r+' − '+after(x),first)+' וגם '+calc('CD = '+r+' − '+after(y),second)+'.',
    'מחסרים את האורך הקצר מהארוך. '+calc(Math.max(first,second)+' − '+Math.min(first,second),gap)+'.'],gridUnits(gap)+'.'),
    diagram:coordGrid({points,segment:[x,top,r,top],extraSegments:[[y,bottom,r,bottom]],description:'שני קטעים אופקיים'})};
}
function endpointsFromDistance() {
  const horizontal=pick([true,false]), [x,y]=randomPoint(), length=int(2,7), start=horizontal?x:y;
  const lo=start-length, hi=start+length, axis=horizontal?'x':'y';
  return {title:'מהנקודה P יוצא קטע '+(horizontal?'אופקי':'אנכי')+' באורך '+length+' יחידות. כתבו את שתי האפשרויות לשיעור ה-'+axis+' של הקצה השני.',
    diagram:coordGrid({points:[['P',x,y]],plain:true}),fields:['אפשרות ראשונה','אפשרות שנייה'],values:[lo,hi],
    accept:([a,b])=>(a===lo&&b===hi)||(a===hi&&b===lo),
    steps:['בנקודה '+math('P')+' מתקיים '+math(axis+' = '+fmt(start))+'. אפשר לנוע '+length+' יחידות לכל אחד משני הכיוונים.',
      'כשנעים '+(horizontal?'שמאלה':'למטה')+' מחסרים. '+calc(fmt(start)+' − '+length,lo)+'.',
      'כשנעים '+(horizontal?'ימינה':'למעלה')+' מוסיפים. '+calc(fmt(start)+' + '+length,hi)+'.'],
    end:math(fmt(lo))+' ו־'+math(fmt(hi))+'.'};
}
function squareFromArea() {
  const l=-int(2,4), b=-int(2,4), side=int(Math.max(-l,-b)+1,7), r=l+side, t=b+side;
  const points=[['A',l,t],['B',r,t],['C',r,b],['D',l,b]], start=int(0,3);
  const [from,x0,y0]=points[start], [to,x,y]=points[(start+2)%4];
  const vertexLabels={[from]:xy(x0,y0),[to]:xy('?','?')};
  return pairQ('שטח הריבוע ABCD הוא '+side*side+' יחידות שטח וצלעותיו מקבילות לצירים. מצאו את שיעורי הקודקוד '+math(to)+'.',
    coordGrid({rectangle:[l,b,r,t],points,vertexLabels}),x,y,[
      'מכיוון ש־'+calc(times(side,side),side*side)+', אורך צלע הריבוע הוא '+side+' יחידות.',
      'מ־'+math(from)+' נעים '+side+' יחידות '+(x>x0?'ימינה':'שמאלה')+', לכן '+calc('x = '+fmt(x0)+addTerm(x-x0),x)+'.',
      'משם נעים '+side+' יחידות '+(y>y0?'למעלה':'למטה')+', לכן '+calc('y = '+fmt(y0)+addTerm(y-y0),y)+'.'],to);
}
function equalPerimeterAreas() {
  const a=int(2,4), b=pick([2,3,4,5].filter(n=>n!==a)), w=2*a, h=2*b, side=a+b;
  const points=[['A',-a,b],['B',a,b],['C',a,-b],['D',-a,-b]];
  const gap=side*side-w*h;
  return {...numQ('לריבוע ולמלבן שבסרטוט יש אותו היקף. בכמה יחידות שטח גדול שטח הריבוע משטח המלבן?',null,gap,[
      'רוחב המלבן הוא '+calc(a+' − '+after(-a),w)+' וגובהו '+calc(b+' − '+after(-b),h)+'.',
      'ההיקף המשותף הוא '+calc('2 · ('+w+' + '+h+')',4*side)+'. אורך צלע הריבוע הוא '+calc((4*side)+' : 4',side)+'.',
      'מחסרים משטח הריבוע את שטח המלבן. '+math(times(side,side)+' − '+times(w,h)+' = '+side*side+' − '+w*h+' = '+gap)+'.'],gap===1?'יחידת שטח אחת.':gap+' יחידות שטח.'),
    diagram:coordGrid({rectangle:[-a,-b,a,b],points})};
}
function identifyAndFindAdjacent() {
  const [first,middle,last,end]=shuffle(['K','L','M','N']), half=int(24,58);
  const options=shuffle([first,middle,last,end].map(n=>'O'+n));
  const whole=first+'O'+last, firstHalf=first+'O'+middle, secondHalf=middle+'O'+last, adjacent=last+'O'+end;
  const exterior=180-2*half;
  return {title:'הנקודה '+math('O')+' נמצאת על הקטע '+math(first+end)+'. לפי שתי הזוויות השוות בסרטוט, בחרו את חוצה הזווית '+angleName(whole)+' וחשבו את '+angleName(adjacent)+'.',
    options:options.map(math),correct:options.indexOf('O'+middle),fields:['גודל '+angleName(adjacent)+' במעלות'],values:[exterior],
    steps:['הקרן '+math('O'+middle)+' מפרידה בין שתי הזוויות השוות, ולכן היא חוצה את '+angleName(whole)+'.',
      'מחברים את שני החצאים. '+degreesCalc('∡'+whole+' = '+half+'° + '+half+'°',2*half)+'.',
      'הזווית הצמודה משלימה ל־'+deg(180)+'. '+degreesCalc('180° − '+(2*half)+'°',exterior)+'.'],
    end:'חוצה הזווית הוא '+math('O'+middle)+', וגודל '+angleName(adjacent)+' הוא '+deg(exterior)+'.',
    diagram:angles([[first,0],[middle,half],[last,2*half],[end,180]],[[0,half,half+'°',50],[half,2*half,half+'°',69],[2*half,180,'?',83]],{rotation:fullTurn(),arcNames:[firstHalf,secondHalf,adjacent]})};
}
function remainingOnLine() {
  const a=int(27,46), b=int(52,77), total=a+b, remaining=180-total;
  return {...numQ('הקרניים '+math('OK')+' ו־'+math('OL')+' מחלקות את הזווית השטוחה '+angleName('MON')+' לשלושה חלקים. חשבו את '+angleName('LON')+' לפי שתי המידות שבסרטוט.',null,remaining,[
    'מחברים את שתי הזוויות הנתונות. '+degreesCalc('∡MOL = '+a+'° + '+b+'°',total)+'.',
    'מחסרים את הסכום מהזווית השטוחה. '+degreesCalc('180° − '+total+'°',remaining)+'.'],math('∡LON = '+remaining+'°')),
    diagram:angles([['M',0],['K',a],['L',total],['N',180]],[[0,a,a+'°',48],[a,total,b+'°',65],[total,180,'?',81]],{rotation:fullTurn(),arcNames:['MOK','KOL','LON']})};
}
function adjacentBisectors() {
  const h=int(22,46);
  return {...numQ('הנקודה '+math('O')+' נמצאת על הקטע '+math('AC')+'. הקרן '+math('OE')+' חוצה את '+angleName('AOB')+' והקרן '+math('OF')+' חוצה את '+angleName('BOC')+'. מה גודל הזווית שבין שני החוצים?',null,90,[
    'הזוויות '+angleName('AOB')+' ו־'+angleName('BOC')+' צמודות, לכן סכומן '+deg(180)+'.',
    'בין החוצים נמצאת מחצית מכל זווית. יחד הן מחצית מהסכום. '+degreesCalc('180° : 2',90)+'.'],math('∡EOF = 90°')),
    diagram:angles([['A',0],['E',h,true],['B',2*h],['F',h+90,true],['C',180]],[[0,h,h+'°',52],[h,h+90,'?',81]],{rotation:fullTurn(),arcNames:['AOE','EOF']})};
}
function oppositeRemainder() {
  const whole=int(92,135), part=int(28,51), rest=whole-part;
  return {...numQ('הישרים AC ו-BD נחתכים בנקודה O. הקרן OK עוברת בתוך '+angleName('COD')+'. חשבו את '+angleName('KOD')+' לפי שתי המידות שבסרטוט.',null,rest,[
    'זוויות קודקודיות שוות, לכן '+math('∡COD = ∡AOB = '+whole+'°')+'.',
    'מחסרים את '+angleName('COK')+' מתוך '+angleName('COD')+'. '+degreesCalc(whole+'° − '+part+'°',rest)+'.'],math('∡KOD = '+rest+'°')),
    diagram:angles([['A',0],['B',whole],['C',180],['K',180+part],['D',180+whole]],[[0,whole,whole+'°',68],[180,180+part,part+'°',50],[180+part,180+whole,'?',82]],{rotation:fullTurn(),arcNames:['AOB','COK','KOD']})};
}
function compareAnglePairs() {
  const a=int(50,76), b=int(26,44);
  const first=angles([['A',0],['B',a],['C',180]],[[0,a,'α'],[a,180,(180-a)+'°']],{arcNames:['AOB','BOC']});
  const second=angles([['D',0],['E',180-b],['F',180]],[[0,180-b,(180-b)+'°'],[180-b,180,'β']],{vertex:'P',arcNames:['DPE','EPF']});
  return {...numQ('בכל אחד מהסרטוטים מסומנות שתי זוויות צמודות. בכמה מעלות '+math('α')+' גדולה מ־'+math('β')+'?',null,a-b,[
    'בכל סרטוט הזוויות הצמודות משלימות ל־'+deg(180)+'. בקודקוד '+math('O')+' מקבלים '+degreesCalc('α = 180° − '+(180-a)+'°',a)+'.',
    'בקודקוד '+math('P')+' מקבלים '+degreesCalc('β = 180° − '+(180-b)+'°',b)+'.',
    'מחשבים את ההפרש. '+degreesCalc(a+'° − '+b+'°',a-b)+'.'],deg(a-b)),
    diagram:'<div class="angle-pair"><div>'+first+'</div><div>'+second+'</div></div>'};
}
