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
const signRule = (a,b,op) => 'הסימנים ' + (a*b>0 ? 'זהים' : 'שונים') +
  ', לכן ' + (op === '·' ? 'המכפלה ' : 'המנה ') + (a*b>0 ? 'חיובית.' : 'שלילית.');
function additionReason(a,b) {
  if (!a || !b) return 'חיבור אפס אינו משנה את המספר.';
  if (Math.sign(a) === Math.sign(b)) return 'לשני המספרים אותו סימן. מחברים את הערכים המוחלטים ושומרים על הסימן.';
  if (a === -b) return 'המספרים נגדיים, ולכן הם מבטלים זה את זה.';
  const large = Math.abs(a) > Math.abs(b) ? a : b;
  return 'הסימנים שונים. מחסרים את הערך המוחלט הקטן מהגדול. ' +
    calc(Math.max(Math.abs(a),Math.abs(b)) + ' − ' + Math.min(Math.abs(a),Math.abs(b)), Math.abs(a+b)) +
    '. שומרים על הסימן של ' + math(fmt(large)) + ', הרחוק יותר מאפס.';
}
function basicSum() {
  const a=-int(3,19), b=pos(20);
  const e=fmt(a)+addTerm(b);
  return numQ('חשבו את ערך הביטוי.',math(e),a+b,[additionReason(a,b)],calc(e,a+b));
}
function subtractNegative() {
  const a=signed(19), b=int(6,11), e=fmt(a)+' − '+after(-b);
  return numQ('חשבו את ההפרש.',math(e),a+b,[
    'במקום לחסר את '+math(fmt(-b))+' מוסיפים '+math(b)+'. '+math(e+' = '+fmt(a)+' + '+b),
    additionReason(a,b)
  ],calc(fmt(a)+' + '+b,a+b));
}

function basicDifference() {
  const a=pos(15), b=a+pos(12);
  return numQ('חשבו את ערך הביטוי.',math(fmt(a)+' − '+b),a-b,[
    'מחסרים מספר גדול ממספר קטן, לכן ההפרש שלילי.',
    'המרחק בין המספרים הוא '+calc(b+' − '+a,b-a)+'.'
  ],calc(a+' − '+b,a-b));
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
  const steps=['מחשבים משמאל לימין.'];
  if(negativeSubtrahend) {
    const t=terms[negativeIndex];
    steps[0]='במקום לחסר את '+math(fmt(t.operand))+' מוסיפים '+t.change+'. '+steps[0];
  }
  let total=start;
  for(const {change} of terms){
    const next=total+change;
    steps.push(calc(fmt(total)+addTerm(change),next));
    total=next;
  }
  const end=steps.pop();
  return numQ('חשבו את ערך הביטוי.',math(expression),total,steps,end);
}
function compareScores() {
  const start=-int(4,15), gain=int(5,13), loss=int(2,7), other=start+gain-loss-int(2,12);
  const final=start+gain-loss, gap=final-other;
  return numQ('נועה התחילה סיבוב עם '+math(fmt(start))+' נקודות, קיבלה '+gain+' נקודות ולאחר מכן איבדה '+loss+' נקודות. אורי סיים עם '+math(fmt(other))+' נקודות. כמה נקודות חסרות לאורי כדי להשתוות לנועה?',null,gap,[
    'הניקוד של נועה בסוף הסיבוב הוא '+calc(fmt(start)+' + '+gain+' − '+loss,final)+'.',
    'מחסרים ממנו את הניקוד של אורי ומקבלים '+calc(fmt(final)+' − '+after(other),gap)+'.'
  ],'לאורי חסרות '+gap+' נקודות.');
}

function robotPath(turn,left,right) {
  const x=n=>22+(n-turn)*310/(right-turn), y=34, ink='#166757';
  let drawing=line(5,y,350,y)+'<path d="M352 34l-8 -4v8z" fill="#243d54"/>';
  for (let n=turn;n<=right;n++) {
    const px=x(n);
    if (n===turn) drawing+='<path d="M15 23h14l-7 12z" fill="#a43550"/>';
    else if (n===left || n===right)
      drawing+='<circle cx="'+px+'" cy="'+y+'" r="5" fill="white" stroke="'+ink+'" stroke-width="2.5"/>';
    else if (n>left) drawing+=dot(px,y,ink,4.7);
    else drawing+=line(px,y-4,px,y+4,'#243d54',1.5);
    if (n===turn || n===left+1 || n===right-1) drawing+=label(px,17,fmt(n),17);
    if (n===left || n===0 || n===right) drawing+=label(px,58,fmt(n),17);
  }
  return frame(358,65,'נקודת הפנייה היא '+fmt(turn)+'. היעדים האפשריים הם כל המספרים השלמים מ־'+
    fmt(left+1)+' עד '+fmt(right-1)+'. הקצוות '+fmt(left)+' ו־'+fmt(right)+' אינם נכללים.',drawing);
}

function robotBounds() {
  const left=-int(2,7), right=int(2,8);
  const start=int(left+1,2), back=start-left+int(1,6), turn=start-back;
  const first=left+1, last=right-1, min=first-turn, max=last-turn;
  return {
    title:'רובוט מתחיל במספר '+math(fmt(start))+' על ציר המספרים. הוא צועד '+back+
      ' צעדים שמאלה ואז פונה ימינה. אורך כל צעד הוא יחידה אחת. כדי לזכות בפרס עליו לסיים בין '+math(fmt(left))+
      ' ל־'+math(fmt(right))+', בלי לכלול את הקצוות. כמה צעדים ימינה עליו לצעוד לכל הפחות ולכל היותר?',
    fields:['הכי מעט צעדים','הכי הרבה צעדים'],values:[min,max],
    solutionDiagram:robotPath(turn,left,right),
    steps:[
      'המשולש מסמן את נקודת הפנייה אחרי הצעדים שמאלה. '+calc(fmt(start)+' − '+back,turn),
      'העיגולים הריקים אינם נכללים. אפשר לעצור בכל מספר שלם מ־'+math(fmt(first))+' עד '+math(fmt(last))+'.',
      'מהפנייה ליעד הקרוב יש '+calc(fmt(first)+' − '+after(turn),min)+' צעדים, ולרחוק '+calc(fmt(last)+' − '+after(turn),max)+' צעדים.'
    ],
    end:'לפחות '+min+' צעדים ימינה ולכל היותר '+max+'.'
  };
}

// A sample solution helps explain a false claim, but every valid counterexample counts.
function signClaim({equation,statement,proof,example,check,explain}) {
  const correct=proof?0:1;
  const accept=answer=>answer[0]===correct && (proof ? answer.length===1 :
    answer.length===3 && answer.every(Number.isSafeInteger) && !check(answer[1],answer[2]));
  return {
    title:'שני מספרים שלמים מקיימים '+math(equation)+'. האם '+statement+'? אם לא תמיד, כתבו דוגמה נגדית.',
    options:['נכון תמיד','לא תמיד'],correct,fieldsForChoice:1,fields:[math('A'),math('B')],
    values:proof?[]:example,accept,
    steps(answer) {
      if (proof) return proof;
      if (accept(answer)) return explain(answer[1],answer[2]);
      const note=answer[0]===1?check(answer[1],answer[2])+' ':'';
      return [note+'נבחר למשל '+math('A = '+fmt(example[0]))+' ו־'+math('B = '+fmt(example[1]))+'.',...explain(...example)];
    },
    end:proof?'הטענה נכונה תמיד.':'הטענה אינה נכונה תמיד. די בדוגמה נגדית אחת.'
  };
}

function sumClaim(always=pick([false,true])) {
  const sum=signed(18), sign=Math.sign(sum);
  const matches=n=>Math.sign(n)===sign;
  const opposite=sign>0?'שליליים':'חיוביים';
  return signClaim({
    equation:'A + B = '+fmt(sum),
    statement:always?'לפחות אחד מהם '+signWord(sum):'שניהם '+(sign>0?'חיוביים':'שליליים'),
    proof:always && [
      'אם שני המספרים '+opposite+' או אפס, גם הסכום '+(sign>0?'שלילי':'חיובי')+' או אפס.',
      'הסכום '+math(fmt(sum))+' הוא '+signWord(sum)+', ולכן לפחות אחד המחוברים '+signWord(sum)+'.'
    ],
    example:[-sign,sum+sign],
    check:(a,b)=>a+b!==sum?'הסכום של המספרים שבחרתם אינו '+math(fmt(sum))+'.':
      matches(a)&&matches(b)?'המספרים שבחרתם דווקא מקיימים את הטענה.':'',
    explain:(a,b)=>[
      'הסכום מתאים לנתון. '+calc(fmt(a)+' + '+after(b),sum),
      'עם זאת, '+math((matches(a)?'B = ':'A = ')+fmt(matches(a)?b:a))+' אינו מספר '+signWord(sum)+'.'
    ]
  });
}

function productClaim(always=pick([false,true])) {
  const small=int(2,6), large=int(small+1,10), productSign=pick([-1,1]), sumSign=pick([-1,1]);
  const result=productSign*small*large;
  const relation=productSign>0?'שווים':'שונים';
  return signClaim({
    equation:'A · B = '+fmt(result),
    statement:always?'הסימנים של שני המספרים '+relation:'הסכום שלהם '+signWord(sumSign),
    proof:always && [
      'המכפלה '+math(fmt(result))+' היא '+(productSign>0?'חיובית.':'שלילית.'),
      'זה קורה רק כשסימני הגורמים '+relation+'.'
    ],
    example:[-sumSign*large,-sumSign*productSign*small],
    check:(a,b)=>a*b!==result?'המכפלה של המספרים שבחרתם אינה '+math(fmt(result))+'.':
      Math.sign(a+b)===sumSign?'הסכום בדוגמה שלכם '+signWord(sumSign)+' כפי שנטען.':'',
    explain:(a,b)=>[
      'המכפלה מתאימה לנתון. '+calc(times(a,b),result),
      'בודקים את הסכום. '+calc(fmt(a)+' + '+after(b),a+b)+'. קיבלנו '+(a+b?'מספר ':'')+signWord(a+b)+'.'
    ]
  });
}
function comparisonPoints() {
  const layout=pick([-2,-1,0,0,1,2]), aOnRight=pick([false,true]);
  const near=int(2,4), far=int(near+2,7);
  const left=layout===2?near:layout<0?-far:-near;
  const right=layout===-2?-near:layout>0?far:near;
  return aOnRight?[right,left]:[left,right];
}
function differenceSignOnLine() {
  const [a,b]=comparisonPoints();
  const reverse=pick([false,true]);
  const [first,second]=reverse?['B','A']:['A','B'];
  const negative=reverse?b<a:a<b;
  const expression=math(first+' − '+second);
  return {...selectQ('לפי סדר הנקודות על הציר, האם ההפרש '+expression+' שלילי?', ['כן','לא'],negative?0:1,[
    math(first)+' '+(negative?'משמאל':'מימין')+' ל־'+math(second)+', לכן '+math(first+(negative?' &lt; ':' &gt; ')+second)+'.',
    negative?'מחסרים מספר גדול ממספר קטן ממנו.':'מחסרים מספר קטן ממספר גדול ממנו.'
  ],expression+' '+(negative?'שלילי.':'חיובי.')),diagram:comparisonLines([[a,b]])};
}
function sumSignOnLine() {
  const [a,b]=comparisonPoints();
  const sign=Math.sign(a+b), options=shuffle(['חיובי','שלילי','אפס']);
  const premise=sign===0?'הנקודות נמצאות באותו מרחק מאפס. ':'הסרטוט מדויק. ';
  const steps=a*b>0 ? [
    'שתי הנקודות '+(sign>0?'מימין':'משמאל')+' לאפס, לכן שני המספרים '+(sign>0?'חיוביים.':'שליליים.'),
    'כשסימני המחוברים זהים, גם לסכום יש אותו סימן.'
  ] : [
    'הסימנים שונים, לכן משווים את המרחקים מאפס.',
    sign===0?'המרחקים שווים. המספרים נגדיים ומבטלים זה את זה.':
      math(Math.abs(a)>Math.abs(b)?'A':'B')+' רחוקה יותר מאפס ונמצאת '+(sign>0?'מימינו':'משמאלו')+'. הסימן שלה קובע את סימן הסכום.'
  ];
  return {...selectQ(premise+'האם הסכום '+math('A + B')+' חיובי, שלילי או אפס?',options,options.indexOf(signWord(sign)),steps),diagram:comparisonLines([[a,b]])};
}
function extremeSum(isGreater=pick([true,false])) {
  const a=-pos(19), limit=int(1,7);
  const boundary=limit-a, answer=boundary+(isGreater?1:-1);
  const extreme=isGreater?'הקטן ביותר':'הגדול ביותר';
  const comparison=isGreater?'&gt;':'&lt;';
  return numQ('מהו המספר השלם '+extreme+' שמתאים למשבצת?',
    math(fmt(a)+' + □ '+comparison+' '+limit),answer,[
      'מוצאים את המספר שנותן שוויון. '+calc(limit+' − '+after(a),boundary),
      'כדי לקבל סכום '+(isGreater?'גדול':'קטן')+' יותר, '+(isGreater?'מוסיפים':'מחסרים')+' יחידה אחת. '+calc(fmt(boundary)+addTerm(isGreater?1:-1),answer),
      'בודקים בהצבה. '+math(fmt(a)+addTerm(answer)+' = '+fmt(a+answer)+' '+comparison+' '+fmt(limit))
    ],'המספר '+extreme+' הוא '+math(fmt(answer))+'.');
}
function greatestExpression() {
  const a=int(3,9), b=int(17,25);
  const entries=shuffle([[fmt(-a)+' + '+b,b-a],[a+' − '+b,a-b],[fmt(-a)+' − '+b,-a-b]]);
  const correct=entries.findIndex(([,value])=>value===b-a);
  return selectQ('לאיזה ביטוי יש הערך הגדול ביותר?',entries.map(([expr])=>math(expr)),correct,
    entries.map(([expr,value])=>calc(expr,value)),
    'רק הערך של '+math(entries[correct][0])+' חיובי, ולכן הוא הגדול ביותר.');
}
function missingOperation() {
  const a=signed(22), b=-int(15,22), add=pick([true,false]), result=add?a+b:a-b;
  return {...selectQ('איזו פעולה משלימה את השוויון?', ['חיבור','חיסור'],add?0:1,[
    'התוצאה '+math(fmt(result))+' '+(add?'קטנה':'גדולה')+' מ־'+math(fmt(a))+'.',
    add?'חיבור מספר שלילי מקטין את המספר הראשון.':'חיסור מספר שלילי מגדיל את המספר הראשון.',
    'בודקים. '+calc(fmt(a)+(add?' + ':' − ')+after(b)+' = '+fmt(a)+addTerm(add?b:-b),result)]),
    expression:math(fmt(a)+' □ '+after(b)+' = '+fmt(result))};
}
function purchaseOnCredit() {
  const debt=10*int(4,27), price=10*int(3,19), balance=-debt-price;
  return numQ('היתרה בחשבון של יעל היא '+math(fmt(-debt))+' שקלים. יעל שילמה מהחשבון '+price+' שקלים עבור תיק. מה היתרה אחרי התשלום?',null,balance,[
    'התשלום מגדיל את החוב. מחסרים את מחיר התיק מהיתרה.',
    calc(fmt(-debt)+' − '+price,balance)],'היתרה היא '+math(fmt(balance))+' שקלים.');
}

function signedFactors(firstMax,secondMax,secondMin=5) {
  const [firstSign,secondSign]=pick([[-1,1],[1,-1],[-1,-1]]);
  return [firstSign*pos(firstMax),secondSign*int(secondMin,secondMax)];
}
function smallProduct() {
  return product(signedFactors(6,4,2));
}
function smallQuotient() {
  return quotient(signedFactors(5,4,2));
}
function product([a,b]=signedFactors(12,12)) {
  const v=a*b;
  return numQ('חשבו את המכפלה.',math(times(a,b)),v,[
    signRule(a,b,'·'),
    'כופלים את הערכים המוחלטים. '+calc(times(Math.abs(a),Math.abs(b)),Math.abs(v))
  ],calc(times(a,b),v));
}
function quotient([b,n]=signedFactors(10,11)) {
  const a=n*b;
  const steps=b===-1?['חילוק ב־'+math('−1')+' נותן את המספר הנגדי.']:[
    signRule(a,b,':'),
    'מחלקים את הערכים המוחלטים. '+calc(divide(Math.abs(a),Math.abs(b)),Math.abs(n))
  ];
  return numQ('חשבו את המנה.',math(divide(a,b)),n,steps,calc(divide(a,b),n));
}
function factor(missingFirst=pick([false,true]), [a,b]=signedFactors(10,9)) {
  const expression=missingFirst?'□ · '+after(a):fmt(a)+' · □';
  const check=missingFirst?times(b,a):times(a,b);
  return numQ('מהו הגורם החסר?',math(expression+' = '+fmt(a*b)),b,[
    'מחלקים את המכפלה בגורם הידוע. '+calc(divide(a*b,a),b),
    'בודקים בכפל. '+calc(check,a*b)
  ],'הגורם החסר הוא '+math(fmt(b))+'.');
}
function dividend() {
  const [b,n]=signedFactors(10,12);
  return numQ('מצאו את המספר החסר.',math('□ : '+after(b)+' = '+fmt(n)),n*b,[
    'כופלים את המנה במחלק. '+calc(times(n,b),n*b),
    'בודקים בחילוק. '+calc(divide(n*b,b),n)
  ],'המחולק הוא '+math(fmt(n*b))+'.');
}
function divisor([b,n]=signedFactors(12,12)) {
  return numQ('איזה מחלק משלים את השוויון?',math(fmt(n*b)+' : □ = '+fmt(n)),b,[
    'מחלקים את המחולק במנה. '+calc(divide(n*b,n),b),
    'בודקים בהצבה. '+calc(divide(n*b,b),n)
  ],'המחלק הוא '+math(fmt(b))+'.');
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
