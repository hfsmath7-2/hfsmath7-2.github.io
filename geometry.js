const links = ['רביע ראשון','רביע שני','רביע שלישי','רביע רביעי','על ציר x','על ציר y','ראשית הצירים'];
function quadrant(x,y) {
  if (!x && !y) return 6;
  if (!y) return 4;
  if (!x) return 5;
  return x>0 ? (y>0?0:3) : (y>0?1:2);
}
function walk(x,y) {
  return [(x?'מתחילים בראשית ונעים '+Math.abs(x)+' יחידות '+(x>0?'ימינה.':'שמאלה.'):'שיעור ה-x הוא אפס ולכן נשארים על ציר ה-y.'),
    (y?'נעים '+Math.abs(y)+' יחידות '+(y>0?'למעלה.':'למטה.'):'שיעור ה-y הוא אפס ולכן נשארים על ציר ה-x.')];
}
function pairQ(title,diagram,x,y,steps,name='') {
  return {title,diagram,fields:['x','y'],values:[x,y],steps,end:math(name+xy(x,y))};
}
function randomPoint() { return [int(1,5)*pick([-1,1]),int(1,5)*pick([-1,1])]; }
function readPoint() {
  const [x,y]=randomPoint();
  return pairQ('מהם שיעורי הנקודה P המסומנת במערכת הצירים?',coordGrid({points:[['P',x,y]]}),x,y,[
    'קוראים תחילה את השיעור האופקי. P נמצאת '+Math.abs(x)+' יחידות '+(x>0?'ימינה':'שמאלה')+' מציר ה-y, ולכן '+math('x = '+fmt(x))+'.',
    'קוראים את השיעור האנכי. P נמצאת '+Math.abs(y)+' יחידות '+(y>0?'מעל':'מתחת')+' לציר ה-x, ולכן '+math('y = '+fmt(y))+'.'],'P');
}
function plotPoint() {
  const [x,y]=randomPoint();
  return {...pairQ('סמנו ברשת את הנקודה '+math('A'+xy(x,y))+'.',
    coordGrid({interactive:true}),x,y,walk(x,y),'A'),plot:true};
}
function whichQuadrant() {
  let [x,y]=randomPoint();
  const mode=int(1,10);
  if (mode<=2) x=0;
  if (mode===3||mode===1) y=0;
  const index=quadrant(x,y);
  const reason=!x&&!y?'שני השיעורים הם אפס, ולכן זו נקודת המפגש של הצירים.':
    !x?'שיעור ה-x הוא אפס ולכן הנקודה על הציר האנכי.':!y?'שיעור ה-y הוא אפס ולכן הנקודה על הציר האופקי.':
    'שיעור ה-x '+signWord(x)+' ושיעור ה-y '+signWord(y)+'. לכן הנקודה '+(x>0?'מימין':'משמאל')+' לציר ה-y ו'+(y>0?'מעל':'מתחת')+' לציר ה-x.';
  return selectQ('היכן נמצאת הנקודה '+math('M'+xy(x,y))+'?',links,index,[reason,'לכן המיקום המתאים הוא '+links[index]+'.']);
}
function axisPoint() {
  const vertical=pick([true,false]), n=signed(5), x=vertical?0:n, y=vertical?n:0;
  return pairQ('T מסומנת על אחד הצירים. הנקודה S נמצאת באותו מרחק מהראשית, על אותו ציר ובצד השני של הראשית. מהם שיעורי S?',
    coordGrid({points:[['T',-x,-y]]}),x,y,[
      'קוראים את הנקודה '+math('T'+xy(-x,-y))+'.',
      'במעבר לצד השני של הראשית, השיעור שעל הציר מתחלף למספר הנגדי לו, '+math(fmt(n))+'. השיעור האחר נשאר אפס.'],'S');
}
function missingCoord() {
  const [x,y]=randomPoint(), wantX=pick([true,false]), n=wantX?x:y;
  const points=[['P',x,-y],['Q',-x,y]];
  return {...numQ('הנקודה D נמצאת על אותו קו אנכי כמו P ועל אותו קו אופקי כמו Q. השלימו את השיעור החסר של D.',
    math('D('+ (wantX?'□, '+fmt(y):fmt(x)+', □')+')'),n,[
      'לנקודות על אותו קו אנכי יש אותו שיעור x. קוראים את שיעור ה-x של P ומקבלים '+math('x = '+fmt(x))+'.',
      'לנקודות על אותו קו אופקי יש אותו שיעור y. קוראים את שיעור ה-y של Q ומקבלים '+math('y = '+fmt(y))+'.'],math('D'+xy(x,y))),
    diagram:coordGrid({points})};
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
    'כדי להימצא בין הקודקודים צריך להתקיים גם '+math(fmt(r.b)+' < y < '+fmt(r.t))+'.',
    'הנקודה '+math(xy(edge,y))+' מקיימת את שני התנאים.']),diagram:coordGrid({rectangle:r.rectangle,points:r.points})};
}
function fourthCorner() {
  const r=rectData(), index=int(0,3), [name,x,y]=r.points[index];
  const known=r.points.filter(p=>p[0]!==name);
  const vertical=known.find(p=>p[1]===x), horizontal=known.find(p=>p[2]===y);
  const labels=Object.fromEntries(known.map(([n,a,b])=>[n,xy(a,b)]));
  return pairQ('צלעות המלבן מקבילות לצירים. לפי שלושת הקודקודים הנתונים בסרטוט, מצאו את שיעורי '+math(name)+'.',
    coordGrid({rectangle:r.rectangle,points:r.points,vertexLabels:labels}),x,y,['בצלע אנכית שיעור ה-x קבוע ובצלע אופקית שיעור ה-y קבוע.',
      'הצלע בין '+name+' ל-'+vertical[0]+' אנכית, ולכן לשני הקודקודים אותו שיעור x, כלומר '+math('x = '+fmt(x))+'.',
      'הצלע בין '+name+' ל-'+horizontal[0]+' אופקית, ולכן לשני הקודקודים אותו שיעור y, כלומר '+math('y = '+fmt(y))+'.'],name);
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
      'הצלע '+math(side)+' '+(horizontal?'אופקית':'אנכית')+', ולכן שיעור ה-'+fixedAxis+' נשאר '+math(fmt(horizontal?y0:x0))+'.',
      'כדי להגיע מ-'+from+' ל-'+to+' נעים '+length+' יחידות '+direction+'. '+(change>0?'מוסיפים את האורך לשיעור':'מחסרים את האורך משיעור')+' ה-'+axis+' של '+from+'.',
      calc(fmt(horizontal?x0:y0)+addTerm(change),horizontal?x:y)
    ],to);
}
function oppositeFromLength() {
  const r=rectData(), widthGiven=pick([true,false]), side=widthGiven?'AB':'AD';
  const perimeter=2*(r.w+r.h), known=widthGiven?r.w:r.h, other=widthGiven?r.h:r.w;
  const vertexLabels={A:xy(r.l,r.t),C:xy('?','?')};
  return pairQ('היקף המלבן הוא '+perimeter+' יחידות. אורך הצלע '+math(side)+' מסומן בסרטוט. צלעות המלבן מקבילות לצירים. מצאו את שיעורי הקודקוד הנגדי ל-A.',
    coordGrid({rectangle:r.rectangle,points:r.points,vertexLabels,side}),r.r,r.b,[
      'מחצית ההיקף שווה לסכום אורכי שתי צלעות סמוכות. '+calc(perimeter+' : 2',r.w+r.h)+'.',
      'מחסרים ממחצית ההיקף את אורך הצלע הנתונה. '+calc((r.w+r.h)+' − '+known,other)+'.',
      'מ-A ל-C מתקדמים '+r.w+' יחידות ימינה ו-'+r.h+' למטה. לכן '+calc('x = '+fmt(r.l)+' + '+r.w,r.r)+' וגם '+calc('y = '+r.t+' − '+r.h,r.b)+'.'],'C');
}
function measureRect() {
  const r=rectData(), perimeter=2*(r.w+r.h), area=r.w*r.h;
  return {title:'צלעות המלבן ABCD מקבילות לצירים. חשבו את ההיקף ואת השטח לפי השיעורים שבסרטוט.',
    diagram:coordGrid({rectangle:r.rectangle,points:r.points}),fields:['היקף (יחידות אורך)','שטח (יחידות שטח)'],values:[perimeter,area],
    steps:['אורך AB הוא ההפרש בין שיעורי ה-x. '+calc(r.r+' − '+after(r.l),r.w)+'.',
      'אורך BC הוא ההפרש בין שיעורי ה-y. '+calc(r.t+' − '+after(r.b),r.h)+'.',
      'מחברים את אורכי ארבע הצלעות. '+calc('2 · ('+r.w+' + '+r.h+')',perimeter)+'.',
      'כופלים את אורך המלבן ברוחבו. '+calc(times(r.w,r.h),area)+'.'],
    end:'ההיקף הוא '+perimeter+' יחידות אורך והשטח הוא '+area+' יחידות שטח.'};
}
function partArea(right=pick([true,false])) {
  const r=rectData(), width=right?r.r:-r.l, area=width*r.h;
  return {...numQ('ציר ה-y מחלק את המלבן לשני חלקים. מה שטח החלק שנמצא '+(right?'מימין':'משמאל')+' לציר ה-y?',null,area,[
    'רוחב החלק המבוקש הוא המרחק בין ציר ה-y, שבו '+math('x = 0')+', לבין הצלע '+(right?'הימנית':'השמאלית')+'. לכן הרוחב הוא '+(right?calc(r.r+' − 0',width):calc('0 − '+after(r.l),width))+'.',
    'גובה החלק שווה לגובה המלבן. '+calc(r.t+' − '+after(r.b),r.h)+'.',
    'כופלים את הרוחב בגובה. '+calc(times(width,r.h),area)+'.'],area+' יחידות שטח.'),diagram:coordGrid({rectangle:r.rectangle,points:r.points})};
}
function segmentLength() {
  const vertical=pick([true,false]), a=-int(1,5), b=int(1,5), fixed=signed(5);
  const p=vertical?[fixed,a]:[a,fixed], q=vertical?[fixed,b]:[b,fixed];
  return {...numQ('חשבו את אורך הקטע '+math('PQ')+'.',null,b-a,[
    'שיעורי ה-'+(vertical?'x':'y')+' שווים, ולכן הקטע '+(vertical?'אנכי.':'אופקי.'),
    'מחסרים את שיעור ה-'+(vertical?'y':'x')+' הקטן מהגדול. '+calc(b+' − '+after(a),b-a)+'.'],(b-a)+' יחידות אורך.'),
    diagram:coordGrid({points:[['P',...p],['Q',...q]],segment:[...p,...q],description:'קטע שקצותיו P'+xy(...p)+' ו-Q'+xy(...q)})};
}
const angleName = s => math('∡'+s);
const deg = n => math(n+'°');
const degreesCalc = (expr,n) => math(expr+' = '+n+'°');
const fullTurn = () => pick([-12,0,10,17]); 

function halfThenSupplement() {
  const half=int(27,43), whole=2*half, other=180-whole;
  return {...numQ('הנקודות M, O ו-N נמצאות על ישר אחד. הקרן OT חוצה את '+angleName('MOK')+'. לפי הזווית הנתונה בסרטוט, חשבו את '+angleName('KON')+'.',null,other,[
    'הקרן OT חוצה את '+angleName('MOK')+', ולכן '+math('∡MOT = ∡TOK = '+half+'°')+'.',
    'מחברים את שני החלקים השווים. '+degreesCalc('∡MOK = '+half+'° + '+half+'°',whole)+'.',
    'הזוויות '+angleName('MOK')+' ו-'+angleName('KON')+' צמודות על הישר MN. '+degreesCalc('∡KON = 180° − '+whole+'°',other)+'.'],math('∡KON = '+other+'°')),
    diagram:angles([['M',0],['T',half,true],['K',whole],['N',180]],[[0,half,half+'°'],[whole,180,'?']],{rotation:fullTurn(),arcNames:['MOT','KON']})};
}
function bisectOpposite() {
  const half=int(39,65), whole=2*half;
  return {...numQ('הישרים AC ו-BD נחתכים בנקודה O. הקרן OK חוצה את '+angleName('COD')+'. השתמשו בגודל '+angleName('AOB')+' המסומן בסרטוט כדי לחשב את '+angleName('KOD')+'.',null,half,[
    'הזוויות '+angleName('COD')+' ו-'+angleName('AOB')+' קודקודיות, ולכן '+math('∡COD = ∡AOB = '+whole+'°')+'.',
    'הקרן OK מחלקת את '+angleName('COD')+' לשתי זוויות שוות. '+degreesCalc('∡KOD = '+whole+'° : 2',half)+'.'],math('∡KOD = '+half+'°')),
    diagram:angles([['A',0],['B',whole],['C',180],['K',180+half,true],['D',180+whole]],[[0,whole,whole+'°'],[180+half,180+whole,'?']],{rotation:fullTurn(),arcNames:['AOB','KOD']})};
}
function rightRemainderBisected() {
  const half=int(18,32), remainder=2*half, given=90-remainder;
  return {...numQ('הקרניים OP ו-OR מאונכות. הקרן OT חוצה את '+angleName('QOR')+'. לפי גודל '+angleName('POQ')+' המסומן בסרטוט, חשבו את '+angleName('QOT')+'.',null,half,[
    'הזוויות '+angleName('POQ')+' ו-'+angleName('QOR')+' מרכיבות את הזווית הישרה '+angleName('POR')+'. לכן '+degreesCalc('∡QOR = 90° − '+given+'°',remainder)+'.',
    'הקרן OT חוצה את הזווית שמצאנו, ולכן '+degreesCalc('∡QOT = '+remainder+'° : 2',half)+'.'],math('∡QOT = '+half+'°')),
    diagram:angles([['P',0],['Q',given],['T',given+half,true],['R',90]],[[0,given,given+'°'],[given,given+half,'?']],{rotation:fullTurn(),arcNames:['POQ','QOT']})};
}
function rightBisector() {
  const half=int(17,32), whole=2*half, answer=90-whole;
  const steps=['הקרן OE חוצה את '+angleName('DOC')+', ולכן '+degreesCalc('∡DOC = '+half+'° + '+half+'°',whole)+'.',
    'הזווית '+angleName('AOC')+' ישרה. מחסרים ממנה את '+angleName('DOC')+' ומקבלים '+degreesCalc('∡AOD = 90° − '+whole+'°',answer)+'.'];
  return {...numQ('הקרניים OA ו-OC מאונכות. בתוך הזווית הישרה, OE חוצה את '+angleName('DOC')+'. נתון '+math('∡EOC = '+half+'°')+'. חשבו את '+angleName('AOD')+'.',null,answer,steps,deg(answer)),
    diagram:angles([['C',0],['E',half,true],['D',whole],['A',90]],[[0,half,half+'°',70],[whole,90,'?',50]],{rotation:fullTurn(),arcNames:['EOC','AOD']})};
}
function verticalSum(useBOC=pick([true,false])) {
  const half=int(34,80), total=2*half, answer=180-half;
  const target=useBOC?'BOC':'AOD';
  const targetArc=useBOC?[half,180,'?',66]:[180+half,360,'?',66];
  const steps=[
    'הזוויות '+angleName('AOB')+' ו-'+angleName('COD')+' קודקודיות ולכן שוות. מחלקים את סכומן בשתיים. '+degreesCalc('∡COD = '+total+'° : 2',half)+'.',
    'הזוויות '+angleName('COD')+' ו-'+angleName(target)+' צמודות, ולכן סכומן '+deg(180)+'. '+degreesCalc('∡'+target+' = 180° − '+half+'°',answer)+'.'
  ];
  return {...numQ('הישרים AC ו-BD נחתכים בנקודה O. סכום הזוויות '+angleName('AOB')+' ו-'+angleName('COD')+' הוא '+deg(total)+'. חשבו את '+angleName(target)+'.',null,answer,steps,math('∡'+target+' = '+answer+'°')),
    diagram:angles([['A',0],['B',half],['C',180],['D',180+half]],[[0,half,'α',46],targetArc,[180,180+half,'β',54]],{rotation:fullTurn(),arcNames:['AOB',target,'COD']})};
}
function twiceBisected() {
  const q=int(18,39), n=4*q;
  return {...numQ('נתון '+math('∡AOB = '+n+'°')+'. הקרן OD חוצה את '+angleName('AOB')+', והקרן OE חוצה את '+angleName('AOD')+'. חשבו את '+angleName('AOE')+'.',null,q,[
    'בחצייה הראשונה מתקבל '+degreesCalc('∡AOD = '+n+'° : 2',2*q)+'.',
    'בחצייה השנייה מחלקים את '+angleName('AOD')+' לשני חלקים שווים. '+degreesCalc('∡AOE = '+(2*q)+'° : 2',q)+'.'],math('∡AOE = '+q+'°')),
    diagram:angles([['A',0],['E',q,true],['D',2*q],['B',n]],[[0,n,n+'°',86],[0,q,'?',47]],{rotation:fullTurn(),arcNames:['AOB','AOE']})};
}
function perpendicular() {
  const n=int(30,64), v=180-(90-n);
  return {...numQ('הישרים AB ו-CD נחתכים ב-O. הקרן OE מאונכת לישר AB. נתון '+math('∡EOC = '+n+'°')+'. חשבו את '+angleName('BOD')+'.',null,v,[
    'הקרן OE מאונכת ל-OB, ולכן '+math('∡EOB = 90°')+'.',
    'מחסרים את הזווית הנתונה. '+degreesCalc('∡COB = 90° − '+n+'°',90-n)+'.',
    'הזוויות '+angleName('COB')+' ו-'+angleName('BOD')+' צמודות על הישר CD. '+degreesCalc('∡BOD = 180° − '+(90-n)+'°',v)+'.'],math('∡BOD = '+v+'°')),
    diagram:angles([['B',0],['E',90],['A',180],['C',90-n],['D',270-n]],[[90-n,90,n+'°'],[270-n,360,'?']],{rotation:0,arcNames:['EOC','BOD']})};
}
function largeAdjacent() {
  const diff=2*int(12,44), small=(180-diff)/2, big=180-small;
  return {...numQ('שתי הזוויות המסומנות צמודות. הזווית '+math('β')+' גדולה מהזווית '+math('α')+' ב-'+deg(diff)+'. מה גודלה של '+math('β')+'?',null,big,[
    'סכום הזוויות הצמודות הוא '+deg(180)+'. אם נפחית מהסכום את ההפרש, יישאר פעמיים גודל הזווית הקטנה.',
    degreesCalc('180° − '+diff+'°',2*small),degreesCalc('α = '+(2*small)+'° : 2',small),
    'מחזירים את ההפרש כדי למצוא את הזווית הגדולה. '+degreesCalc('β = '+small+'° + '+diff+'°',big)],math('β = '+big+'°')),
    diagram:angles([['',0],['',small],['',180]],[[0,small,'α'],[small,180,'β']],{rotation:fullTurn(),vertex:''})};
}
function classifyAndCalculate() {
  const half=int(23,39), whole=2*half, vertical=pick([true,false]);
  const target=vertical?'COD':'BOC', answer=vertical?whole:180-whole;
  const relation=vertical?'קודקודיות':'צמודות';
  const targetArc=vertical?[180,180+whole,'?',64]:[whole,180,'?',64];
  const reason=vertical?
    'הקרניים OC ו-OD הן המשכי הקרניים OA ו-OB בהתאמה. הזוויות קודקודיות ולכן שוות. '+math('∡COD = ∡AOB = '+answer+'°')+'.':
    'השוק OB משותפת, ו-OA ו-OC הן קרניים מנוגדות. הזוויות צמודות ולכן סכומן '+deg(180)+'. '+degreesCalc('∡BOC = 180° − '+whole+'°',answer)+'.';
  return {title:'הישרים AC ו-BD נחתכים בנקודה O. הקרן OE חוצה את '+angleName('AOB')+'. מה הקשר בין '+angleName('AOB')+' ל-'+angleName(target)+' ומה גודל '+angleName(target)+'?',
    diagram:angles([['A',0],['E',half,true],['B',whole],['C',180],['D',180+whole]],
      [[0,half,half+'°',46],[0,whole,'α',85],targetArc],{rotation:fullTurn(),arcNames:['AOE','AOB',target]}),
    options:['זוויות קודקודיות','זוויות צמודות'],correct:vertical?0:1,fields:['גודל '+angleName(target)+' במעלות'],values:[answer],
    steps:['חוצה הזווית יוצר שתי זוויות שוות. לכן '+math('∡AOE = ∡EOB = '+half+'°')+'.',
      'מחברים את שני החלקים ומקבלים '+degreesCalc('∡AOB = '+half+'° + '+half+'°',whole)+'.',reason],
    end:'הזוויות '+relation+', וגודל '+angleName(target)+' הוא '+deg(answer)+'.'};
}
function scaledAxisDistance() {
  const scale=pick([2,5,10]), [x,y]=randomPoint(), toY=pick([true,false]);
  const cells=Math.abs(toY?x:y), distance=cells*scale;
  return {...numQ('מה המרחק של הנקודה M מציר ה-'+(toY?'y':'x')+' ביחידות אורך? היעזרו במספרים שעל הצירים.',null,distance,[
    'בין ראשית הצירים לשנתה המסומנת '+(scale*2)+' יש שתי משבצות. כל משבצת מייצגת '+calc((2*scale)+' : 2',scale)+' יחידות.',
    'מודדים '+(toY?'אופקית עד ציר ה-y':'אנכית עד ציר ה-x')+' וסופרים '+cells+' משבצות.',
    'כופלים במספר היחידות למשבצת. '+calc(times(cells,scale),distance)+'.'],distance+' יחידות אורך.'),
    diagram:coordGrid({points:[['M',x,y]],scale,description:'רשת ובה M'+xy(scale*x,scale*y)})};
}
function pointFromCards() {
  const small=int(1,3), large=int(small+1,5);
  const x=pick([-large,large]), y=pick([-small,small]), region=links[quadrant(x,y)];
  const cards=shuffle([-large,-small,small,large]);
  return {...pairQ('בחרו שני קלפים בעלי ערכים מוחלטים שונים וסמנו בעזרתם את A ב'+region+'. המרחק של A מציר ה-y גדול מהמרחק שלה מציר ה-x.',
    coordGrid({interactive:true}),x,y,[
      'המרחק מציר ה-y הוא הערך המוחלט של x. הוא הגדול מבין שני המרחקים, ולכן הערך המוחלט של x הוא '+large+' ושל y הוא '+small+'.',
      'ב'+region+' שיעור ה-x '+signWord(x)+' ושיעור ה-y '+signWord(y)+'. בוחרים את שני הקלפים המתאימים.',
      ...walk(x,y)],'A'),expression:math(cards.map(fmt).join(',  ')),plot:true};
}
function parallelPair() {
  const left=-int(2,4), right=int(2,4), top=int(2,4), bottom=-int(2,4), horizontal=pick([true,false]);
  const points=[['P',left,top],['Q',right,top],['R',right,bottom]];
  const options=shuffle(['PQ','QR','PR']), answer=horizontal?'PQ':'QR';
  return {...selectQ('איזה זוג נקודות אפשר לחבר כדי לקבל קטע המקביל לציר ה-'+(horizontal?'x':'y')+'?',options.map(math),options.indexOf(answer),[
    'בקטע '+(horizontal?'אופקי לשתי הנקודות אותו שיעור y.':'אנכי לשתי הנקודות אותו שיעור x.'),
    'לפי השיעורים שבסרטוט, לנקודות '+math(answer[0])+' ו-'+math(answer[1])+' אותו שיעור '+math(horizontal?'y = '+top:'x = '+right)+'.',
    'לכן הקטע '+math(answer)+' מקביל לציר המבוקש.']),diagram:coordGrid({points,plain:true})};
}
function segmentComparison() {
  const l=-int(2,3), r=int(2,4), change=int(1,2), top=int(2,4), bottom=-int(2,4), longer=pick([true,false]);
  const x=longer?l-change:l+change, y=longer?l:l-change;
  const points=[['A',x,top],['B',r,top],['C',y,bottom],['D',r,bottom]];
  const first=r-x, second=r-y, gap=Math.abs(first-second);
  return {...numQ('הקטעים AB ו-CD מקבילים לציר ה-x. בכמה יחידות הקטע הארוך גדול מהקטע הקצר?',null,gap,[
    'בקטע אופקי מחסרים את שיעור ה-x השמאלי מהימני. אורך AB הוא '+calc(r+' − '+after(x),first)+' יחידות.',
    'באותה דרך אורך CD הוא '+calc(r+' − '+after(y),second)+' יחידות.',
    'הקטע הארוך הוא '+math(first>second?'AB':'CD')+'. מחסרים את האורך הקצר מהארוך. '+calc(Math.max(first,second)+' − '+Math.min(first,second),gap)+'.'],gap+' יחידות אורך.'),
    diagram:coordGrid({points,segment:[x,top,r,top],extraSegments:[[y,bottom,r,bottom]],description:'שני קטעים אופקיים'})};
}
function endpointsFromDistance() {
  const horizontal=pick([true,false]), [x,y]=randomPoint(), length=int(2,7), fixed=horizontal?y:x, start=horizontal?x:y;
  const lo=start-length, hi=start+length, axis=horizontal?'x':'y';
  return {title:'מהנקודה P יוצא קטע '+(horizontal?'אופקי':'אנכי')+' באורך '+length+' יחידות. כתבו את שתי האפשרויות לשיעור ה-'+axis+' של הקצה השני.',
    diagram:coordGrid({points:[['P',x,y]],plain:true}),fields:['אפשרות ראשונה','אפשרות שנייה'],values:[lo,hi],
    accept:([a,b])=>(a===lo&&b===hi)||(a===hi&&b===lo),
    steps:['בקטע '+(horizontal?'אופקי שיעור ה-y':'אנכי שיעור ה-x')+' קבוע ושווה ל-'+math(fmt(fixed))+'. השיעור המשתנה בתחילת הקטע הוא '+math(fmt(start))+'.',
      'מתקדמים '+length+' יחידות '+(horizontal?'שמאלה או ימינה.':'למטה או למעלה.'),
      'בכיוון השלילי מתקבל '+calc(fmt(start)+' − '+length,lo)+'. בכיוון החיובי מתקבל '+calc(fmt(start)+' + '+length,hi)+'.'],
    end:math(fmt(lo))+' או '+math(fmt(hi))+'.'};
}
function squareFromArea() {
  const l=-int(2,4), b=-int(2,4), side=int(Math.max(-l,-b)+1,7), r=l+side, t=b+side;
  const points=[['A',l,t],['B',r,t],['C',r,b],['D',l,b]], start=int(0,3);
  const [from,x0,y0]=points[start], [to,x,y]=points[(start+2)%4];
  const vertexLabels={[from]:xy(x0,y0),[to]:xy('?','?')};
  return pairQ('שטח הריבוע ABCD הוא '+side*side+' יחידות שטח וצלעותיו מקבילות לצירים. מצאו את שיעורי הקודקוד '+math(to)+'.',
    coordGrid({rectangle:[l,b,r,t],points,vertexLabels}),x,y,[
      'שטח ריבוע הוא אורך הצלע כפול עצמו. מכיוון ש-'+calc(times(side,side),side*side)+', אורך הצלע הוא '+side+' יחידות.',
      'מ-'+from+' ל-'+to+' נעים צלע אחת '+(x>x0?'ימינה':'שמאלה')+' וצלע אחת '+(y>y0?'למעלה':'למטה')+'.',
      'מחשבים כל שיעור בנפרד. '+calc('x = '+fmt(x0)+addTerm(x-x0),x)+' וגם '+calc('y = '+fmt(y0)+addTerm(y-y0),y)+'.'],to);
}
function equalPerimeterAreas() {
  const a=int(2,4), b=pick([2,3,4,5].filter(n=>n!==a)), w=2*a, h=2*b, side=a+b;
  const points=[['A',-a,b],['B',a,b],['C',a,-b],['D',-a,-b]];
  const gap=side*side-w*h;
  return {...numQ('לריבוע ולמלבן שבסרטוט יש אותו היקף. בכמה יחידות שטח גדול שטח הריבוע משטח המלבן?',null,gap,[
      'לפי השיעורים המסומנים, רוחב המלבן הוא '+calc(a+' − '+after(-a),w)+' וגובהו '+calc(b+' − '+after(-b),h)+'.',
      'היקף המלבן הוא '+calc('2 · ('+w+' + '+h+')',4*side)+'. מחלקים את ההיקף המשותף בארבע ומקבלים שאורך צלע הריבוע הוא '+calc((4*side)+' : 4',side)+'.',
      'שטח הריבוע הוא '+calc(times(side,side),side*side)+' ושטח המלבן הוא '+calc(times(w,h),w*h)+'. ההפרש הוא '+calc((side*side)+' − '+w*h,gap)+'.'],gap+' יחידות שטח.'),
    diagram:coordGrid({rectangle:[-a,-b,a,b],points})};
}
function identifyAndFindAdjacent() {
  const [first,middle,last,end]=shuffle(['K','L','M','N']), half=int(24,58);
  const options=shuffle([first,middle,last,end].map(n=>'O'+n));
  const whole=first+'O'+last, firstHalf=first+'O'+middle, secondHalf=middle+'O'+last, adjacent=last+'O'+end;
  const exterior=180-2*half;
  return {title:'הנקודות '+first+', O ו-'+end+' נמצאות על ישר אחד. לפי שתי הזוויות השוות בסרטוט, בחרו את חוצה הזווית '+angleName(whole)+' וחשבו את '+angleName(adjacent)+'.',
    options:options.map(math),correct:options.indexOf('O'+middle),fields:['גודל '+angleName(adjacent)+' במעלות'],values:[exterior],
    steps:['הזוויות '+angleName(firstHalf)+' ו-'+angleName(secondHalf)+' שוות ל-'+deg(half)+'. הקרן המשותפת '+math('O'+middle)+' מחלקת את '+angleName(whole)+' לשני חלקים שווים ולכן היא חוצה הזווית.',
      'מחברים את שני החלקים. '+degreesCalc('∡'+whole+' = '+half+'° + '+half+'°',2*half)+'.',
      'הזווית המבוקשת צמודה לזווית שמצאנו. '+degreesCalc('∡'+adjacent+' = 180° − '+(2*half)+'°',exterior)+'.'],
    end:'חוצה הזווית הוא '+math('O'+middle)+', וגודל '+angleName(adjacent)+' הוא '+deg(exterior)+'.',
    diagram:angles([[first,0],[middle,half],[last,2*half],[end,180]],[[0,half,half+'°',50],[half,2*half,half+'°',69],[2*half,180,'?',83]],{rotation:fullTurn(),arcNames:[firstHalf,secondHalf,adjacent]})};
}
function remainingOnLine() {
  const a=int(27,46), b=int(52,77), total=a+b, remaining=180-total;
  return {...numQ('הנקודות M, O ו-N נמצאות על ישר אחד. הקרניים OK ו-OL מחלקות את הזווית השטוחה לשלושה חלקים. חשבו את '+angleName('LON')+' לפי שתי המידות שבסרטוט.',null,remaining,[
    'מחברים את שתי הזוויות הנתונות כדי למצוא איזה חלק מהזווית השטוחה הן תופסות. '+degreesCalc('∡MOL = '+a+'° + '+b+'°',total)+'.',
    'הזוויות '+angleName('MOL')+' ו-'+angleName('LON')+' צמודות, ולכן '+degreesCalc('∡LON = 180° − '+total+'°',remaining)+'.'],math('∡LON = '+remaining+'°')),
    diagram:angles([['M',0],['K',a],['L',total],['N',180]],[[0,a,a+'°',48],[a,total,b+'°',65],[total,180,'?',81]],{rotation:fullTurn(),arcNames:['MOK','KOL','LON']})};
}
function adjacentBisectors() {
  const h=int(22,46), nextHalf=90-h;
  return {...numQ('A, O ו-C נמצאות על ישר אחד. OE חוצה את '+angleName('AOB')+' ו-OF חוצה את '+angleName('BOC')+'. מה גודל הזווית שבין שני החוצים?',null,90,[
    'לפי הקשת הנתונה, מחצית '+angleName('AOB')+' היא '+deg(h)+'. לכן '+degreesCalc('∡AOB = '+h+'° + '+h+'°',2*h)+'.',
    'הזוויות צמודות. לכן '+degreesCalc('∡BOC = 180° − '+(2*h)+'°',2*nextHalf)+'. החוצה OF מחלק אותה לשניים, ולכן '+degreesCalc('∡BOF = '+(2*nextHalf)+'° : 2',nextHalf)+'.',
    'הזווית שבין החוצים מורכבת מ-'+angleName('EOB')+' ומ-'+angleName('BOF')+'. מחברים. '+degreesCalc('∡EOF = '+h+'° + '+nextHalf+'°',90)+'.'],math('∡EOF = 90°')),
    diagram:angles([['A',0],['E',h,true],['B',2*h],['F',h+90,true],['C',180]],[[0,h,h+'°',52],[h,h+90,'?',81]],{rotation:fullTurn(),arcNames:['AOE','EOF']})};
}
function oppositeRemainder() {
  const whole=int(92,135), part=int(28,51), rest=whole-part;
  return {...numQ('הישרים AC ו-BD נחתכים בנקודה O. הקרן OK עוברת בתוך '+angleName('COD')+'. חשבו את '+angleName('KOD')+' לפי שתי המידות שבסרטוט.',null,rest,[
    'הזוויות '+angleName('COD')+' ו-'+angleName('AOB')+' קודקודיות ולכן שוות. מכאן '+math('∡COD = '+whole+'°')+'.',
    'OK מחלקת את '+angleName('COD')+' לשני חלקים. מחסרים את החלק הנתון מן הזווית השלמה. '+degreesCalc('∡KOD = '+whole+'° − '+part+'°',rest)+'.'],math('∡KOD = '+rest+'°')),
    diagram:angles([['A',0],['B',whole],['C',180],['K',180+part],['D',180+whole]],[[0,whole,whole+'°',68],[180,180+part,part+'°',50],[180+part,180+whole,'?',82]],{rotation:fullTurn(),arcNames:['AOB','COK','KOD']})};
}
function compareAnglePairs() {
  const a=int(50,76), b=int(26,44);
  const first=angles([['A',0],['B',a],['C',180]],[[0,a,'α'],[a,180,(180-a)+'°']],{arcNames:['AOB','BOC']});
  const second=angles([['D',0],['E',180-b],['F',180]],[[0,180-b,(180-b)+'°'],[180-b,180,'β']],{vertex:'P',arcNames:['DPE','EPF']});
  return {...numQ('בכל אחד מהסרטוטים מסומנות שתי זוויות צמודות. בכמה מעלות α גדולה מ-β?',null,a-b,[
    'בסרטוט שקודקודו O הזוויות יוצרות זווית שטוחה. לכן '+degreesCalc('α = 180° − '+(180-a)+'°',a)+'.',
    'גם בסרטוט שקודקודו P סכום הזוויות הוא '+deg(180)+'. לכן '+degreesCalc('β = 180° − '+(180-b)+'°',b)+'.',
    'מחסרים את גודל β מגודל α. '+degreesCalc(a+'° − '+b+'°',a-b)+'.'],deg(a-b)),
    diagram:'<div class="angle-pair"><div>'+first+'</div><div>'+second+'</div></div>'};
}
const geometryBanks={
  coords:[[readPoint,plotPoint,whichQuadrant,axisPoint,missingCoord,scaledAxisDistance,pointFromCards,parallelPair],[withinRect,fourthCorner,measureRect,partArea,segmentLength,cornerFromLength,oppositeFromLength,segmentComparison,endpointsFromDistance,squareFromArea,equalPerimeterAreas]],
  angles:[[],[classifyAndCalculate,rightBisector,verticalSum,twiceBisected,perpendicular,largeAdjacent,halfThenSupplement,bisectOpposite,rightRemainderBisected,identifyAndFindAdjacent,remainingOnLine,adjacentBisectors,oppositeRemainder,compareAnglePairs]]
};
