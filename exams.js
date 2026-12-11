const topicNames = {
  add:'חיבור וחיסור מספרים מכוונים',
  multiply:'כפל וחילוק מספרים מכוונים',
  coords:'מערכת הצירים',
  angles:'זוויות'
};

// Each paper has its own sequence of skills and fixed question data.
const examForms = [
  [
    ['add',()=>mixedCalculation(3)], ['multiply',product], ['coords',readPoint], ['angles',halfThenSupplement],
    ['add',purchaseOnCredit], ['multiply',()=>factor(true)], ['coords',cornerFromLength],
    ['angles',()=>verticalSum(true)], ['add',sumSignOnLine], ['coords',withinRect]
  ],[
    ['multiply',quotient], ['add',subtractNegative], ['angles',compareAnglePairs], ['coords',plotPoint],
    ['add',greatestExpression], ['multiply',dividend], ['angles',bisectOpposite],
    ['coords',segmentLength], ['add',()=>extremeSum(true)], ['angles',rightBisector]
  ],[
    ['add',()=>mixedCalculation(4)], ['multiply',tensProduct], ['coords',whichQuadrant], ['angles',remainingOnLine],
    ['coords',missingCoord], ['multiply',divisor], ['add',missingOperation],
    ['angles',identifyAndFindAdjacent], ['multiply',missingTensFactor], ['coords',fourthCorner]
  ],[
    ['multiply',divideByNegativeOne], ['add',basicSum], ['angles',classifyAndCalculate], ['coords',axisPoint],
    ['add',compareScores], ['multiply',()=>factor(false)], ['coords',segmentComparison],
    ['angles',perpendicular], ['add',()=>extremeSum(false)], ['angles',oppositeRemainder]
  ],[
    ['add',()=>mixedCalculation(4,true)], ['multiply',product], ['coords',plotPoint], ['angles',rightRemainderBisected],
    ['multiply',quotient], ['add',differenceSignOnLine], ['coords',cornerFromLength],
    ['angles',twiceBisected], ['multiply',unitQuotientDivisor], ['coords',measureRect]
  ]
];
function buildExam(index) {
  let seed=17191+1009*index;
  const previous=questionRandom;
  questionRandom=()=>{
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    return seed/4294967296;
  };
  try {
    if (index === 5) return makeSixthPaper();
    return examForms[index].map(([topic,make])=>({...make(),topic}));
  } finally {
    questionRandom=previous;
  }
}

// BEGIN practice-test-2 fixed paper 6
// Adapted to the existing student-facing interface and deterministic fixed papers.
function makeSixthPaper() {
  const station = (name, x, y) => math(name + xy(x, y));
  function walkingLine() {
    let ink = line(8, 20, 356, 20) + '<path fill="#243d54" d="M359 20l-7 -4v8z"/>';
    for (let n=-8; n<=8; n++) {
      const x=182+20*n, tick=n%2 === 0 ? 4.5 : 2.5;
      ink+=line(x,20-tick,x,20+tick,'#243d54',1.5);
      if (n%2 === 0) ink+=label(x,44,fmt(n),14);
    }
    return frame(368,54,'ציר המספרים. השנתות במרחק יחידה זו מזו והמספרים גדלים ימינה.',ink);
  }
  function walkRefutes(answer) {
    if (answer.length!==2 || !answer.every(Number.isSafeInteger)) return false;
    const [start,finish]=answer;
    return finish===start+4 && Math.abs(finish)<=Math.abs(start);
  }
  function walkFeedback(answer) {
    const [start,finish]=answer;
    if (finish!==start+4) return [
      'כדי לזוז ארבע יחידות ימינה, מוסיפים 4 למספר ההתחלה. אם מתחילים ב־'+math(fmt(start))+
      ', מגיעים ל־'+math(fmt(start+4))+'.',
      'לדוגמה, אפשר להתחיל ב־'+math('−5')+' ולסיים ב־'+math('−1')+'. המרחק מהאפס קטן מ־5 יחידות ליחידה אחת.'];
    const a=Math.abs(start), b=Math.abs(finish);
    const steps=['זזתם ארבע יחידות ימינה, כי '+math(fmt(start)+' + 4 = '+fmt(finish))+'.',
      'המרחק מהאפס בתחילת ההליכה הוא '+math(fmt(a))+', ובסופה הוא '+math(fmt(b))+'.'];
    if (b===a) steps.push('המרחק נשאר שווה. גם כך הדוגמה מפריכה את הטענה שהוא תמיד גדל.');
    else if (b<a) steps.push('המרחק קטן, ולכן זו דוגמה נגדית.');
    else steps.push('במקרה הזה המרחק גדל, כפי שתמר טענה. דוגמה נגדית מתקבלת למשל בהליכה מ־'+
      math('−5')+' ל־'+math('−1')+', שמקטינה את המרחק מהאפס.');
    return steps;
  }
  const corners = (l,b,r,t) => [['A',l,t],['B',r,t],['C',r,b],['D',l,b]];
  return [
    {
      topic:'add', title:'חשבו את ערך הביטוי.', expression:math('−7 − (−12) + 4'),
      fields:['תשובה'], values:[9],
      steps:['מחסרים מספר שלילי, ולכן מוסיפים את המספר הנגדי לו.',
        math('−7 + 12 = 5'),math('5 + 4 = 9')], end:math('9')
    },
    {
      topic:'multiply', title:'חשבו את המכפלה ואת המנה.',
      fields:[math('−6 · 4'),math('−24 : (−6)')], values:[-24,4],
      steps:['במכפלה הגורמים שונים בסימנם. מקבלים ' + math('−6 · 4 = −24') + '.',
        'בחילוק, המחולק והמחלק שליליים ולכן המנה חיובית. ' + math('24 : 6 = 4') + '.'],
      end:'המכפלה היא ' + math('−24') + ' והמנה היא ' + math('4') + '.'
    },
    {
      topic:'coords',title:'סמנו ברשת את הנקודה ' + station('A',-3,0) + '.',
      diagram:coordGrid({interactive:true}),plot:true,fields:['x','y'],values:[-3,0],
      steps:['מתחילים בראשית ונעים שלוש יחידות שמאלה.','שיעור ה־' + math('y') +
        ' הוא אפס, ולכן נשארים על הציר האופקי.'],end:station('A',-3,0)
    },
    {
      topic:'add',title:'בחידון בן שני סבבים הרוויחה שירי 8 נקודות בסבב הראשון. בסוף החידון היו לה 3 נקודות פחות משהיו לה בתחילתו. מה היה השינוי בניקוד שלה בסבב השני? כתבו מספר מכוון.',
      fields:['השינוי בניקוד בסבב השני'],values:[-11],
      steps:['בסבב הראשון נוספו לשירי 8 נקודות. כדי לחזור לניקוד ההתחלתי עליה להפסיד 8 נקודות.',
        'כדי לסיים עם 3 נקודות פחות מהניקוד ההתחלתי עליה להפסיד עוד 3 נקודות. בסך הכול הפסידה ' + math('8 + 3 = 11') + ' נקודות בסבב השני.',
        'בודקים את השינוי בשני הסבבים יחד בעזרת החישוב ' + math('8 + (−11) = −3') + '.'],
      end:'השינוי בניקוד בסבב השני היה ' + math('−11') + ' נקודות.'
    },
    {
      topic:'coords',title:'רובוט יוצא מהנקודה ' + math('P') + ' ונע תחילה ימינה ואחר כך למטה עד לנקודה ' + math('B') + '. אורך כל צעד הוא יחידה אחת. כמה צעדים הוא עושה בכל כיוון?',
      diagram:coordGrid({plain:true,points:[['P',-3,2],['B',2,-2]],description:'מערכת צירים ובה נקודת המוצא ונקודת היעד של הרובוט'}),
      fields:['צעדים ימינה','צעדים למטה'],values:[5,4],
      steps:['שיעור ה־' + math('x') + ' גדל מ־' + math('−3') + ' ל־' + math('2') + '. ההפרש הוא ' + math('2 − (−3) = 5') + ', ולכן הרובוט נע 5 צעדים ימינה.',
        'שיעור ה־' + math('y') + ' ירד מ־' + math('2') + ' ל־' + math('−2') + '. השינוי הוא ' + math('−2 − 2 = −4') + ', כלומר הרובוט נע 4 צעדים למטה.'],
      end:'הרובוט הולך 5 צעדים ימינה ו־4 צעדים למטה.'
    },
    {
      topic:'add',title:'תמר טוענת שתזוזה של 4 יחידות ימינה על ציר המספרים תמיד מגדילה את המרחק מהאפס. הראו בעזרת דוגמה אחת שתמר טועה. באיזה מספר שלם התחלתם ובאיזה מספר סיימתם?',
      diagram:walkingLine(), fields:['מספר ההתחלה','מספר הסיום'],
      accept:walkRefutes, steps:walkFeedback,
      end:answer=>walkRefutes(answer) ? 'הדוגמה שלכם מפריכה את הטענה.' : 'די בדוגמה אחת שבה המרחק מהאפס קטן או נשאר שווה.'
    },
    {
      topic:'angles',title:'הזווית ' + math('∡KON') + ' היא בת ' + math('113°') + '. הקרניים ' + math('OL') + ' ו־' + math('OM') + ' מחלקות אותה לשלוש זוויות. מה גודל הזווית האמצעית ' + math('∡LOM') + '?',
      diagram:angles([['K',0],['L',33],['M',71],['N',113]],[[0,33,'33°',65],[33,71,'?',40],[71,113,'42°',67]],
        {vertex:'O',arcNames:['KOL','LOM','MON'],description:'ארבע קרניים יוצאות מהקודקוד O. סדר הקרניים בתוך הזווית KON הוא OK, OL, OM, ON.'}),
      fields:['גודל הזווית ' + math('∡LOM') + ' במעלות'],values:[38],
      steps:['שתי הזוויות שמשני צדי ' + math('∡LOM') + ' הן בנות ' + math('33°') + ' ו־' + math('42°') + '. סכומן הוא ' + math('33° + 42° = 75°') + '.',
        'שלוש הזוויות יחד מרכיבות את ' + math('∡KON') + '. לזווית האמצעית נשארו ' + math('113° − 75° = 38°') + '.'],
      end:math('∡LOM = 38°')
    },
    {
      topic:'coords',title:'מרצפים את המלבן שבסרטוט באריחים ריבועיים. אורך הצלע של כל אריח הוא יחידה אחת. צובעים את כל האריחים בשורה התחתונה ואת כל האריחים בעמודה השמאלית. כמה אריחים שונים נצבעו?',
      diagram:coordGrid({rectangle:[-4,-2,3,3],points:corners(-4,-2,3,3)}),
      fields:['מספר האריחים שנצבעו'],values:[11],
      steps:['השורה התחתונה נמשכת מ־' + math('x = −4') + ' עד ' + math('x = 3') + ', ולכן יש בה ' + math('3 − (−4) = 7') + ' אריחים.',
        'העמודה השמאלית נמשכת מ־' + math('y = −2') + ' עד ' + math('y = 3') + ', ולכן יש בה ' + math('3 − (−2) = 5') + ' אריחים.',
        'האריח בפינה השמאלית התחתונה שייך גם לשורה וגם לעמודה. בחיבור שני המספרים הוא נספר פעמיים, ולכן מחסירים אחד.'],
      end:'נצבעו ' + math('7 + 5 − 1 = 11') + ' אריחים שונים.'
    },
    {
      topic:'coords',title:'בסרטוט מסומנות שתי נקודות על הקטע האנכי ' + math('PQ') + '. הנקודה ' + math('P') + ' היא אחד מקצות הקטע, והנקודה ' + math('M') + ' היא אמצעו. מהו שיעור ה־' + math('y') + ' של הקצה השני ' + math('Q') + ', ומה אורך הקטע ' + math('PQ') + '?',
      diagram:coordGrid({points:[['P',3,-4],['M',3,-1]],description:'רשת צירים. מסומנות הנקודות P(3, −4) ו־M(3, −1).'}),
      fields:['שיעור ה־' + math('y') + ' של ' + math('Q'),'אורך הקטע ' + math('PQ') + ' ביחידות'],values:[2,6],
      steps:['מהנקודה ' + math('P') + ' עולים שלוש משבצות עד ' + math('M') + '.',
        'כדי להגיע מהאמצע לקצה השני עולים עוד שלוש משבצות. לכן שיעור ה־' + math('y') + ' של ' + math('Q') + ' הוא ' + math('−1 + 3 = 2') + '.',
        'שני חצאי הקטע באותו אורך. אורכו של הקטע השלם הוא ' + math('3 + 3 = 6') + ' יחידות.'],
      end:'שיעור ה־' + math('y') + ' של ' + math('Q') + ' הוא 2, ואורך ' + math('PQ') + ' הוא 6 יחידות.'
    },
    {
      topic:'angles',title:'נועה ניסתה לחצות את הזווית ' + math('∡AOC') + ' בעזרת הקרן ' + math('OB') + '. היא מדדה את שתי הזוויות שקיבלה ורשמה את התוצאות בסרטוט. לכיוון איזו שוק ובכמה מעלות עליה לסובב את ' + math('OB') + ' כדי שהקרן תחצה את הזווית?',
      diagram:angles([['A',12],['B',43,true],['C',88]],[[12,43,'31°',64],[43,88,'45°',61]],
        {vertex:'O',arcNames:['AOB','BOC'],description:'הקרן OB נמצאת בתוך הזווית AOC, בין השוקיים OA ו־OC.'}),
      options:['לכיוון ' + math('OA'),'לכיוון ' + math('OC')],correct:1,
      fields:['בכמה מעלות יש לסובב את הקרן?'],values:[7],
      steps:['הזווית כולה היא בת ' + math('31° + 45° = 76°') + '. חוצה זווית יחלק אותה לשתי זוויות בנות ' + math('38°') + '.',
        'כדי להגדיל את ' + math('∡AOB') + ' מ־' + math('31°') + ' ל־' + math('38°') + ', מסובבים את ' + math('OB') + ' לכיוון ' + math('OC') + ' ב־' + math('7°') + '. כך גם ' + math('∡BOC') + ' קטנה מ־' + math('45°') + ' ל־' + math('38°') + '.'],
      end:'יש לסובב את ' + math('OB') + ' לכיוון ' + math('OC') + ' ב־' + math('7°') + '.'
    }
  ];
}
// END practice-test-2 fixed paper 6
