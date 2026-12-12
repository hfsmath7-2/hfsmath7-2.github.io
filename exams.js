const topicNames = {
  add:'חיבור וחיסור מספרים מכוונים',
  multiply:'כפל וחילוק מספרים מכוונים',
  coords:'מערכת הצירים',
  angles:'זוויות'
};

// Each paper has its own sequence of skills and fixed question data.
const examForms = [
  [
    ['add',()=>mixedCalculation(3)], ['multiply',smallProduct], ['coords',readPoint], ['angles',rayPairRelation],
    ['add',purchaseOnCredit], ['multiply',smallQuotient], ['coords',cornerFromLength],
    ['angles',halfThenSupplement], ['add',sumSignOnLine], ['coords',insideRect]
  ],[
    ['multiply',quotient], ['add',subtractNegative], ['angles',straightAngleType], ['coords',plotPoint],
    ['coords',segmentLength], ['multiply',()=>productClaim(false)], ['angles',bisectOpposite],
    ['coords',combineCoordinates], ['add',robotBounds], ['coords',fourthCorner]
  ],[
    ['add',()=>mixedCalculation(4)], ['multiply',product], ['coords',whichQuadrant], ['angles',remainingOnLine],
    ['coords',()=>readGridPoint([0,0],false)], ['multiply',divisor], ['add',()=>sumClaim(true)],
    ['angles',identifyAndFindAdjacent], ['multiply',smallQuotient], ['coords',measureRect]
  ],[
    ['multiply',divideByNegativeOne], ['add',basicSum], ['angles',classifyAndCalculate], ['coords',axisPoint],
    ['add',compareScores], ['multiply',()=>factor(false)], ['coords',axisCrossing],
    ['angles',findBisectedAngle], ['add',()=>sumClaim(false)], ['coords',segmentComparison]
  ],[
    ['add',()=>mixedCalculation(4,true)], ['multiply',smallProduct], ['coords',pointFromCards], ['angles',rightRemainderBisected],
    ['multiply',()=>productClaim(true)], ['add',differenceSignOnLine], ['coords',missingCoord],
    ['angles',()=>verticalSum(true)], ['coords',withinRect], ['coords',oppositeFromLength]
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

function makeSixthPaper() {
  const station = (name, x, y) => math(name + xy(x, y));
  function walkingLine(move) {
    let ink = line(8, 20, 356, 20) + '<path fill="#243d54" d="M359 20l-7 -4v8z"/>';
    for (let n=-8; n<=8; n++) {
      const x=182+20*n, tick=n%2 === 0 ? 4.5 : 2.5;
      ink+=line(x,20-tick,x,20+tick,'#243d54',1.5);
      if (n%2 === 0) ink+=label(x,44,fmt(n),14);
    }
    if (!move) return frame(368,54,'ציר המספרים. המרחק בין שנתות סמוכות הוא יחידה אחת.',ink);
    const [a,b]=walkRefutes(move)?move:[-5,-1];
    if (a < -8) return '';
    const x=182+20*a, y=182+20*b;
    ink+=dot(x,20,'#196753')+dot(y,20,'#196753')+
      line(x,16,x,-6,'#196753')+line(x,-6,y,-6,'#196753',3)+
      '<path d="M'+y+' -6l-9 -5v10z" fill="#196753"/>'+line(y,0,y,16,'#196753',1.5,'stroke-dasharray="3 2"')+
      label(x,-14,fmt(a),16)+label(y,-14,fmt(b),16);
    return frame(368,87,'ארבע יחידות ימינה מ־'+fmt(a)+' עד '+fmt(b),ink,'',[0,-34]);
  }
  function walkRefutes(answer) {
    if (answer.length!==2 || !answer.every(Number.isSafeInteger)) return false;
    const [start,finish]=answer;
    return finish===start+4 && Math.abs(finish)<=Math.abs(start);
  }
  function walkFeedback(answer) {
    const [start,finish]=answer;
    if (!walkRefutes(answer)) return [
      finish!==start+4?'ארבע יחידות ימינה מ־'+math(fmt(start))+' מובילות ל־'+math(fmt(start+4))+'.':
        'בדוגמה שלכם המרחק מאפס גדל, ולכן היא מתאימה לטענה של תמר.',
      'דוגמה נגדית היא '+math('−5 + 4 = −1')+'. המרחק מאפס קטן מ־5 ל־1.'];
    const a=Math.abs(start), b=Math.abs(finish);
    return ['נעתם ארבע יחידות ימינה, כי '+calc(fmt(start)+' + 4',finish)+'.',
      a===b?'בשני המקרים המרחק מאפס הוא '+math(a)+'.':'המרחק מאפס קטן מ־'+math(a)+' ל־'+math(b)+'.'];
  }
  function robotRouteOnGrid() {
    const ink=line(14,102,255,102)+line(145,178,145,14)+label(264,106,'x')+label(144,11,'y')+
      line(70,52,192,52,'#196753',3)+line(195,52,195,148,'#196753',3)+
      '<path d="M195 52l-10 -6v12z M195 152l-6 -10h12z" fill="#196753"/>'+
      dot(70,52)+dot(195,152)+label(60,38,'P(−3, 2)')+label(200,174,'B(2, −2)')+
      label(113,44,'5',18)+label(209,86,'4',18);
    return frame(278,187,'מהנקודה P מתקדמים חמש יחידות ימינה ואז ארבע יחידות למטה עד B.',ink);
  }
  function tileCount() {
    let ink='';
    for(let i=0;i<7;i++) for(let j=0;j<5;j++) {
      const color=i===0 && j===4?'#f8bd64':i===0?'#a3c9ed':j===4?'#9cdcc8':'#f9fbfc';
      ink+='<rect x="'+(40+i*30)+'" y="'+(28+j*30)+'" width="30" height="30" fill="'+color+'" stroke="#36516a"/>';
    }
    ink+=label(145,19,'7',18)+label(23,108,'5',18)+label(55,169,'1',16);
    return frame(272,189,'שבעה אריחים בשורה וחמישה בעמודה. האריח המשותף מסומן בספרה אחת.',ink);
  }
  function midpoint() {
    let ink=line(114,22,114,178,'#196753',3);
    for(const [y,caption] of [[22,'Q(3, 2)'],[100,'M(3, −1)'],[178,'P(3, −4)']]) {
      ink+=dot(114,y)+label(128,y+5,caption,17,'start');
    }
    for(const y of [61,139]) ink+=line(107,y,121,y,'#196753',2.5)+label(92,y+6,'3',18);
    return frame(280,200,'הנקודה M מחלקת את הקטע האנכי לשני קטעים באורך שלוש יחידות כל אחד.',ink);
  }
  const corners = (l,b,r,t) => [['A',l,t],['B',r,t],['C',r,b],['D',l,b]];
  return [
    {
      topic:'add', title:'חשבו את ערך הביטוי.', expression:math('−7 − (−12) + 4'),
      fields:['תשובה'], values:[9],
      steps:['חיסור של '+math('−12')+' שקול לחיבור של '+math('12')+'.',
        math('−7 + 12 = 5')], end:math('5 + 4 = 9')
    },
    {
      topic:'multiply', title:'חשבו את המכפלה ואת המנה.',
      fields:[math('−6 · 4'),math('−24 : (−6)')], values:[-24,4],
      steps:['הסימנים שונים, לכן המכפלה שלילית. '+math('−6 · 4 = −24')+'.',
        'שני המספרים שליליים, לכן המנה חיובית. '+math('−24 : (−6) = 4')+'.']
    },
    {
      topic:'coords',title:'סמנו ברשת את הנקודה ' + station('A',-3,0) + '.',
      diagram:coordGrid({interactive:true}),plot:true,fields:['x','y'],values:[-3,0],
      steps:['מהראשית נעים 3 יחידות שמאלה, כי '+math('x = −3')+'.',
        'נשארים על הציר האופקי, כי '+math('y = 0')+'.']
    },
    {
      topic:'add',title:'בחידון בן שני סבבים הרוויחה שירי 8 נקודות בסבב הראשון. בסוף החידון היו לה 3 נקודות פחות משהיו לה בתחילתו. מה היה השינוי בניקוד שלה בסבב השני? כתבו מספר מכוון.',
      fields:['השינוי בניקוד בסבב השני'],values:[-11],
      steps:['הפסד של 8 נקודות מחזיר את שירי לניקוד ההתחלתי.',
        'היא סיימה 3 נקודות מתחתיו, לכן הפסידה עוד 3 נקודות.'],
      end:'השינוי בסבב השני הוא '+math('−8 − 3 = −11')+' נקודות.'
    },
    {
      topic:'coords',title:'רובוט יוצא מהנקודה ' + math('P') + ' ונע תחילה ימינה ואחר כך למטה עד לנקודה ' + math('B') + '. אורך כל צעד הוא יחידה אחת. כמה צעדים הוא עושה בכל כיוון?',
      diagram:coordGrid({plain:true,points:[['P',-3,2],['B',2,-2]],description:'מערכת צירים ובה נקודת המוצא ונקודת היעד של הרובוט'}),
      fields:['צעדים ימינה','צעדים למטה'],values:[5,4],
      solutionDiagram:robotRouteOnGrid(),
      steps:['מספר הצעדים ימינה הוא ההפרש בין שיעורי ה־'+math('x')+'. '+math('2 − (−3) = 5')+'.',
        'כדי לרדת מ־'+math('y = 2')+' ל־'+math('y = −2')+' צריך לרדת 4 צעדים.']
    },
    {
      topic:'add',title:'תמר טוענת שתזוזה של 4 יחידות ימינה על ציר המספרים תמיד מגדילה את המרחק מהאפס. הראו בעזרת דוגמה אחת שתמר טועה. באיזה מספר שלם התחלתם ובאיזה מספר סיימתם?',
      diagram:walkingLine(), fields:['מספר ההתחלה','מספר הסיום'],
      accept:walkRefutes, steps:walkFeedback, solutionDiagram:walkingLine,
      end:'מספיקה דוגמה אחת שבה המרחק מאפס לא גדל.'
    },
    {
      topic:'angles',title:'הזווית ' + math('∡KON') + ' היא בת ' + math('113°') + '. הקרניים ' + math('OL') + ' ו־' + math('OM') + ' מחלקות אותה לשלוש זוויות. מה גודל הזווית האמצעית ' + math('∡LOM') + '?',
      diagram:angles([['K',0],['L',33],['M',71],['N',113]],[[0,33,'33°',65],[33,71,'?',40],[71,113,'42°',67]],
        {vertex:'O',arcNames:['KOL','LOM','MON'],description:'ארבע קרניים יוצאות מהקודקוד O. סדר הקרניים בתוך הזווית KON הוא OK, OL, OM, ON.'}),
      fields:['גודל הזווית ' + math('∡LOM') + ' במעלות'],values:[38],
      steps:['מחברים את שתי הזוויות שבצדדים. '+math('33° + 42° = 75°')+'.',
        'מחסרים את הסכום מגודל הזווית כולה.'],
      end:math('∡LOM = 113° − 75° = 38°')
    },
    {
      topic:'coords',title:'מרצפים את המלבן שבסרטוט באריחים ריבועיים. אורך הצלע של כל אריח הוא יחידה אחת. צובעים את כל האריחים בשורה התחתונה ואת כל האריחים בעמודה השמאלית. כמה אריחים שונים נצבעו?',
      diagram:coordGrid({rectangle:[-4,-2,3,3],points:corners(-4,-2,3,3)}),
      fields:['מספר האריחים שנצבעו'],values:[11],
      solutionDiagram:tileCount(),
      steps:['בשורה יש '+math('3 − (−4) = 7')+' אריחים ובעמודה יש '+math('3 − (−2) = 5')+'.',
        'האריח שבפינה שייך לשתיהן. מחסרים 1 כדי לספור אותו פעם אחת.'],
      end:'נצבעו ' + math('7 + 5 − 1 = 11') + ' אריחים שונים.'
    },
    {
      topic:'coords',title:'בסרטוט מסומנות שתי נקודות על הקטע האנכי ' + math('PQ') + '. הנקודה ' + math('P') + ' היא אחד מקצות הקטע, והנקודה ' + math('M') + ' היא אמצעו. מהו שיעור ה־' + math('y') + ' של הקצה השני ' + math('Q') + ', ומה אורך הקטע ' + math('PQ') + '?',
      diagram:coordGrid({points:[['P',3,-4],['M',3,-1]],description:'רשת צירים. מסומנות הנקודות P(3, −4) ו־M(3, −1).'}),
      fields:['שיעור ה־' + math('y') + ' של ' + math('Q'),'אורך הקטע ' + math('PQ') + ' ביחידות'],values:[2,6],
      solutionDiagram:midpoint(),
      steps:['מ־'+math('P')+' עד האמצע '+math('M')+' עולים 3 יחידות.',
        'עולים עוד 3 יחידות עד '+math('Q')+', ולכן '+math('y = −1 + 3 = 2')+'.'],
      end:'אורך הקטע כולו הוא '+math('3 + 3 = 6')+' יחידות.'
    },
    {
      topic:'angles',title:'נועה ניסתה לחצות את הזווית ' + math('∡AOC') + ' בעזרת הקרן ' + math('OB') + '. היא מדדה את שתי הזוויות שקיבלה ורשמה את התוצאות בסרטוט. לכיוון איזו שוק ובכמה מעלות עליה לסובב את ' + math('OB') + ' כדי שהקרן תחצה את הזווית?',
      diagram:angles([['A',12],['B',43,true],['C',88]],[[12,43,'31°',64],[43,88,'45°',61]],
        {vertex:'O',arcNames:['AOB','BOC'],description:'הקרן OB נמצאת בתוך הזווית AOC, בין השוקיים OA ו־OC.'}),
      options:['לכיוון ' + math('OA'),'לכיוון ' + math('OC')],correct:1,
      fields:['בכמה מעלות יש לסובב את הקרן?'],values:[7],
      solutionDiagram:angles([['A',12],['B',50,true],['C',88]],[[12,50,'38°',65],[50,88,'38°',65]],
        {description:'לאחר הסיבוב הקרן OB חוצה את הזווית AOC לשתי זוויות בנות 38 מעלות.'}),
      steps:['כל מחצית צריכה להיות בת '+math('(31° + 45°) : 2 = 38°')+'.',
        'כדי להגדיל את '+math('∡AOB')+' מסובבים את '+math('OB')+' לכיוון '+math('OC')+'.'],
      end:'יש לסובב את הקרן ב־'+math('38° − 31° = 7°')+'.'
    }
  ];
}
