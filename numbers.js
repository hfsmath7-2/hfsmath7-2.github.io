const pos = n => int(2, n);
const signed = n => pick([-1, 1]) * pos(n);
const after = n => n < 0 ? '(' + fmt(n) + ')' : fmt(n);
const addTerm = n => n < 0 ? ' − ' + fmt(-n) : ' + ' + n;
const signWord = n => n > 0 ? 'חיובי' : n < 0 ? 'שלילי' : 'אפס';
const times = (a, b) => fmt(a) + ' · ' + after(b);
const divide = (a, b) => fmt(a) + ' : ' + after(b);
const calc = (s, n) => math(s + ' = ' + fmt(n));
const numQ = (title, expression, value, steps, end = math(fmt(value))) => ({
  title, expression, fields: ['תשובה'], values: [value], steps, end
});
const selectQ = (title, options, correct, steps, end) => ({
  title, options, correct, steps, end: end ?? options[correct]
});
const signRule = (a,b,op) => 'לשני המספרים סימנים ' + (Math.sign(a) === Math.sign(b) ? 'זהים' : 'שונים') +
  ', ולכן ' + (op === '·' ? 'המכפלה ' : 'המנה ') + (a*b>0 ? 'חיובית.' : 'שלילית.');
function additionReason(a,b) {
  if (!a || !b) return 'חיבור אפס משאיר את המספר האחר בערכו.';
  if (Math.sign(a) === Math.sign(b)) return 'המחוברים שווי סימן. מחברים את הערכים המוחלטים ושומרים על הסימן המשותף.';
  if (a === -b) return 'המחוברים הם מספרים נגדיים, ולכן סכומם אפס.';
  const large = Math.abs(a) > Math.abs(b) ? a : b;
  return 'הסימנים שונים. מחסרים את הערך המוחלט הקטן מהגדול ומקבלים ' +
    calc(Math.max(Math.abs(a),Math.abs(b)) + ' − ' + Math.min(Math.abs(a),Math.abs(b)), Math.abs(a+b)) +
    '. לתוצאה נותנים את הסימן של ' + math(fmt(large)) + ', שערכו המוחלט גדול יותר.';
}
function basicSum() {
  const a=-int(14,23), b=pos(20);
  const e=fmt(a)+addTerm(b);
  return numQ('חשבו את ערך הביטוי.',math(e),a+b,[additionReason(a,b),calc(e,a+b)]);
}
function subtractNegative() {
  const a=signed(19), b=int(6,11), e=fmt(a)+' − '+after(-b);
  return numQ('חשבו את ההפרש.',math(e),a+b,['חיסור מספר שלילי שקול לחיבור המספר הנגדי לו.',math(e+' = '+fmt(a)+' + '+b),additionReason(a,b),calc(fmt(a)+' + '+b,a+b)]);
}

function basicDifference() {
  const a=pos(15), b=a+pos(12);
  return numQ('חשבו את ערך הביטוי.',math(fmt(a)+' − '+b),a-b,[
    'מחסרים מספר גדול ממספר קטן, ולכן ההפרש שלילי. המרחק בין המספרים הוא '+calc(b+' − '+a,b-a)+'.',calc(a+' − '+b,a-b)]);
}
function mixedCalculation(count, negativeSubtrahend=false) {
  const magnitude=pick([int(2,5),int(10,14)]);
  const start=pick([-magnitude,magnitude]);
  const operators=shuffle(count===3?['+','−']:['+','−',pick(['+','−'])]);
  const negativeIndex=negativeSubtrahend?operators.indexOf('−'):-1;
  const terms=operators.map((operator,i)=>{
    const operand=int(2,15)*(i===negativeIndex?-1:1);
    return {operator, operand, change:operator==='+'?operand:-operand};
  });
  const expression=fmt(start)+terms.map(t=>' '+t.operator+' '+after(t.operand)).join('');
  const steps=[];
  if(negativeSubtrahend){
    const simplified=fmt(start)+terms.map(t=>addTerm(t.change)).join('');
    steps.push('חיסור מספר שלילי שקול לחיבור המספר הנגדי לו. '+math(expression+' = '+simplified)+'.');
  }
  steps.push('לחיבור ולחיסור אותה קדימות. מחשבים משמאל לימין.');
  let total=start;
  for(const {change} of terms){
    const next=total+change;
    steps.push(calc(fmt(total)+addTerm(change),next));
    total=next;
  }
  return numQ('חשבו את ערך הביטוי.',math(expression),total,steps);
}
function compareScores() {
  const start=-int(4,15), gain=int(5,13), loss=int(2,7), other=start+gain-loss-int(2,12);
  const final=start+gain-loss, gap=final-other;
  return numQ('נועה התחילה סיבוב עם '+math(fmt(start))+' נקודות, קיבלה '+gain+' נקודות ולאחר מכן איבדה '+loss+'. אורי סיים עם '+math(fmt(other))+' נקודות. כמה נקודות חסרות לאורי כדי להשתוות לנועה?',null,gap,[
    'אחרי הזכייה יש לנועה '+calc(fmt(start)+' + '+gain,start+gain)+' נקודות.',
    'לאחר ההפסד נותרות לה '+calc(fmt(start+gain)+' − '+loss,final)+' נקודות.',
    'מחסרים מהניקוד הסופי של נועה את הניקוד של אורי. '+calc(fmt(final)+' − '+after(other),gap)],'לאורי חסרות '+gap+' נקודות.');
}
function oppositeSidePoints(sumSign,aOnRight) {
  const near=int(2,4), far=int(near+2,7);
  const positive=sumSign>0?far:near;
  const negative=sumSign<0?-far:-near;
  return aOnRight?[positive,negative]:[negative,positive];
}
function differenceSignOnLine() {
  const [a,b]=oppositeSidePoints(pick([-1,0,1]),pick([false,true]));
  const reverse=pick([false,true]);
  const [first,second]=reverse?['B','A']:['A','B'];
  const negative=reverse?b<a:a<b;
  const expression=math(first+' − '+second);
  return {...selectQ('לפי סדר הנקודות על הציר, האם ההפרש '+expression+' שלילי?', ['כן','לא'],negative?0:1,[
    'הנקודה '+first+' נמצאת '+(negative?'משמאל':'מימין')+' ל-'+second+', ולכן '+math(first+(negative?' &lt; ':' &gt; ')+second)+'.',
    negative?'כאשר מחסרים מספר גדול ממספר קטן ממנו, ההפרש שלילי.':'כאשר מחסרים מספר קטן ממספר גדול ממנו, ההפרש חיובי.'
  ],expression+' '+(negative?'שלילי.':'חיובי.')),diagram:comparisonLines([[a,b]])};
}
function sumSignOnLine() {
  const [a,b]=oppositeSidePoints(pick([-1,0,1]),pick([false,true]));
  const sign=Math.sign(a+b), options=shuffle(['חיובי','שלילי','אפס']);
  const reason=sign===0?'שתי הנקודות נמצאות באותו מרחק מאפס. המספרים נגדיים ולכן סכומם אפס.':
    'הנקודה '+(Math.abs(a)>Math.abs(b)?'A':'B')+' רחוקה יותר מאפס. היא נמצאת '+(sign>0?'מימין':'משמאל')+' לאפס, ולכן הסכום '+signWord(sign)+'.';
  return {...selectQ('לפי הסרטוט, האם הסכום '+math('A + B')+' חיובי, שלילי או אפס?',options,options.indexOf(signWord(sign)),[
    'הנקודות נמצאות משני צדי האפס. כדי לקבוע את סימן הסכום משווים את המרחקים שלהן מאפס.',reason
  ]),diagram:comparisonLines([[a,b]])};
}
function extremeSum(isGreater=pick([true,false])) {
  const a=-pos(19), limit=int(1,7);
  const boundary=limit-a, answer=boundary+(isGreater?1:-1);
  const extreme=isGreater?'הקטן ביותר':'הגדול ביותר';
  const comparison=isGreater?'&gt;':'&lt;';
  return numQ('מהו המספר השלם '+extreme+' שמתאים למשבצת?',
    math(fmt(a)+' + □ '+comparison+' '+limit),answer,[
      'מוצאים תחילה איזה מספר במשבצת ייתן שוויון. '+calc(limit+' − '+after(a),boundary)+'.',
      'אם נציב '+math(fmt(boundary))+', נקבל '+calc(fmt(a)+addTerm(boundary),limit)+'. דרושה תוצאה '+(isGreater?'גדולה':'קטנה')+' מ-'+math(fmt(limit))+'.',
      'לכן בוחרים את המספר השלם '+(isGreater?'הבא אחרי':'שלפני')+' '+math(fmt(boundary))+'. '+calc(fmt(boundary)+addTerm(isGreater?1:-1),answer)+'.',
      'בודקים בהצבה. '+math(fmt(a)+addTerm(answer)+' = '+fmt(a+answer)+' '+comparison+' '+fmt(limit))+'.'
    ],'המספר השלם '+extreme+' שמתאים הוא '+math(fmt(answer))+'.');
}
function greatestExpression() {
  const a=int(3,9), b=int(17,25);
  const entries=shuffle([[fmt(-a)+' + '+b,b-a],[a+' − '+b,a-b],[fmt(-a)+' − '+b,-a-b]]);
  const correct=entries.findIndex(([,value])=>value===b-a);
  return selectQ('לאיזה ביטוי יש הערך הגדול ביותר?',entries.map(([expr])=>math(expr)),correct,[
    ...entries.map(([expr,value])=>calc(expr,value)),
    'רק '+math(fmt(b-a))+' חיובי. כל מספר חיובי גדול מכל מספר שלילי, ולכן הביטוי שערכו '+math(fmt(b-a))+' הוא הגדול ביותר.']);
}
function missingOperation() {
  const a=signed(22), b=-int(15,22), add=pick([true,false]), result=add?a+b:a-b;
  return {...selectQ('איזו פעולה משלימה את השוויון?', ['חיבור','חיסור'],add?0:1,[
    'בודקים כיצד משתנה המספר הראשון. חיבור מספר שלילי מקטין אותו, וחיסור מספר שלילי מגדיל אותו.',
    'בחיבור מתקבל '+calc(fmt(a)+addTerm(b),a+b)+'. בחיסור מתקבל '+calc(fmt(a)+' − '+after(b),a-b)+'.',
    'התוצאה המבוקשת היא '+math(fmt(result))+', ולכן בוחרים ב'+(add?'חיבור.':'חיסור.')]),
    expression:math(fmt(a)+' □ '+after(b)+' = '+fmt(result))};
}
function purchaseOnCredit() {
  const debt=10*int(4,27), price=10*int(3,19), balance=-debt-price;
  return numQ('היתרה בחשבון של יעל היא '+math(fmt(-debt))+' שקלים. יעל שילמה מהחשבון '+price+' שקלים עבור תיק. מה היתרה אחרי התשלום?',null,balance,[
    'יתרת הפתיחה שלילית כי החשבון בחוב. התשלום מגדיל את החוב, ולכן מחסרים את מחיר התיק מהיתרה.',
    calc(fmt(-debt)+' − '+price,balance),'גודל החוב כעת הוא '+(-balance)+' שקלים, ולכן היתרה שלילית.'],math(fmt(balance))+' שקלים.');
}

function signedFactors(firstMax,secondMax) {
  const [firstSign,secondSign]=pick([[-1,1],[1,-1],[-1,-1]]);
  return [firstSign*pos(firstMax),secondSign*int(5,secondMax)];
}
function product([a,b]=signedFactors(12,12)) {
  const v=a*b;
  return numQ('חשבו את המכפלה.',math(times(a,b)),v,[signRule(a,b,'·'),'כופלים את הערכים המוחלטים. '+calc(times(Math.abs(a),Math.abs(b)),Math.abs(v)),calc(times(a,b),v)]);
}
function quotient([b,n]=signedFactors(10,11)) {
  const a=n*b;
  return numQ('חשבו את המנה.',math(divide(a,b)),n,[signRule(a,b,':'),'מחלקים את הערכים המוחלטים. '+calc(divide(Math.abs(a),Math.abs(b)),Math.abs(n)),calc(divide(a,b),n)]);
}
function factor(missingFirst=pick([false,true]), [a,b]=signedFactors(10,9)) {
  const expression=missingFirst?'□ · '+after(a):fmt(a)+' · □';
  const check=missingFirst?times(b,a):times(a,b);
  return numQ('מהו הגורם החסר?',math(expression+' = '+fmt(a*b)),b,['מחלקים את המכפלה בגורם הידוע.',signRule(a*b,a,':'),calc(divide(a*b,a),b),'בדיקה בהצבה. '+calc(check,a*b)]);
}
function dividend() {
  const [b,n]=signedFactors(10,12);
  return numQ('מצאו את המספר החסר.',math('□ : '+after(b)+' = '+fmt(n)),n*b,['כופלים את המנה במחלק כדי למצוא את המחולק.',signRule(n,b,'·'),calc(times(n,b),n*b),'בדיקה. '+calc(divide(n*b,b),n)]);
}
function divisor([b,n]=signedFactors(12,12)) {
  return numQ('איזה מחלק משלים את השוויון?',math(fmt(n*b)+' : □ = '+fmt(n)),b,[
    'המחלק כפול המנה שווה למחולק. לכן מחלקים את המחולק במנה כדי למצוא את המחלק.',
    calc(divide(n*b,n),b),'בודקים בהצבה. '+calc(divide(n*b,b),n)]);
}
function tensProduct() {
  const [a,b]=signedFactors(9,9);
  return product([a,b*pick([10,100])]);
}
function divideByNegativeOne() {
  return quotient([-1,signed(45)]);
}
function missingTensFactor() {
  const [a,b]=signedFactors(9,9);
  return factor(pick([true,false]),[a,b*10]);
}
function unitQuotientDivisor() {
  return divisor([signed(32),-1]);
}
const signedBanks = {
  add:[[basicSum,()=>pick([basicDifference,subtractNegative])(),()=>mixedCalculation(3),()=>mixedCalculation(4),()=>mixedCalculation(4,true)],
       [greatestExpression,missingOperation,purchaseOnCredit,compareScores,extremeSum,differenceSignOnLine,sumSignOnLine]],
  multiply:[[product,quotient,tensProduct,divideByNegativeOne,()=>pick([product,quotient])()],
            [()=>factor(true),()=>factor(false),dividend,divisor,missingTensFactor,unitQuotientDivisor]]
};
