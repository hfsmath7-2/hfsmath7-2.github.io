'use strict';

const practiceTopicLabels = Object.freeze({
  add: 'חיבור וחיסור',
  multiply: 'כפל וחילוק',
  line: 'ציר המספרים',
  angles: 'זוויות',
  coords: 'מערכת הצירים'
});

function practiceEndlessPools(banks) {
  // The existing fixed exams and saved sessions keep their original arrays.
  const lineSigns = [differenceSignOnLine, sumSignOnLine];
  return {
    add: banks.add.flat().filter(make => !lineSigns.includes(make)),
    multiply: banks.multiply.flat(),
    line: [lineReadPoint, lineDistance, lineTravel, lineOpposite, lineOrdering, ...lineSigns],
    angles: banks.angles.flat(),
    coords: banks.coords[1].slice()
  };
}

function practiceLineScale() {
  return {step: pick([1, 2, 3, 4, 5]), anchor: pick([2, 3, 4])};
}

function lineIntervals(count) {
  return count === 1 ? 'מרווח אחד' : count + ' מרווחים';
}

function lineDirection(signedCount) {
  return signedCount < 0 ? 'שמאלה' : 'ימינה';
}

function lineUnits(n) {
  return n === 1 ? 'יחידה אחת' : n + ' יחידות';
}

function lineScaleStep({anchor, step}) {
  return 'בין אפס ל־' + math(fmt(anchor * step)) + ' יש ' + lineIntervals(anchor) +
    ' שווים. מחלקים את המרחק במספר המרווחים ומקבלים ' +
    math((anchor * step) + ' : ' + anchor + ' = ' + step) + '. לכן כל מרווח מייצג ' + lineUnits(step) + '.';
}

function lineReadStep(name, index, step) {
  if (index === 0) return 'הנקודה ' + math(name) + ' נמצאת באפס.';
  return 'כדי להגיע מאפס אל ' + math(name) + ' נעים ' + lineIntervals(Math.abs(index)) +
    ' ' + lineDirection(index) + '. המספר בנקודה זו הוא ' + math(fmt(index * step)) + '.';
}

function practiceNumberLine({step, anchor}, marks) {
  const X = i => 182 + 31 * i, y = 39;
  let image = line(8, y, 354, y) +
    '<path d="M356 39l-8 -4v8z" fill="#243d54"/>';
  const positions = new Set([-anchor, 0, anchor]);
  for (let i = -5; i <= 5; i++) {
    const height = positions.has(i) ? 6 : 4;
    image += line(X(i), y-height, X(i), y+height, '#243d54', 1.6);
    if (positions.has(i)) image += label(X(i), y+24, fmt(i*step), 17);
  }
  const desc = ['ציר מספרים עם שנתות שוות. המספרים גדלים ימינה.',
    'אפס מסומן באמצע. במרחק ' + lineIntervals(anchor) + ' מימין לאפס רשום ' + fmt(anchor*step) +
    ', ובאותו מרחק משמאל לאפס רשום ' + fmt(-anchor*step) + '.'];
  for (const [name, i] of marks) {
    image += dot(X(i), y, '#196753', 4.5) + label(X(i), y-12, name, 18);
    desc.push(i === 0 ? 'הנקודה ' + name + ' מסומנת באפס.' :
      'מאפס עד הנקודה ' + name + ' יש ' + lineIntervals(Math.abs(i)) + ' ' + lineDirection(i) + '.');
  }
  return frame(364, 75, desc.join(' '), image);
}

const practiceLineSlots = [-5,-4,-3,-2,-1,0,1,2,3,4,5];

function lineReadPoint() {
  const scale = practiceLineScale(), name = pick(['P','A','T']);
  const i = pick(practiceLineSlots.filter(i => i !== 0 && Math.abs(i) !== scale.anchor));
  return {...numQ('איזה מספר מייצגת הנקודה ' + math(name) + ' על הציר?', null, i*scale.step,
    [lineScaleStep(scale), lineReadStep(name, i, scale.step)]),
    diagram: practiceNumberLine(scale, [[name,i]])};
}

function lineDistance() {
  const scale = practiceLineScale(), [a,b] = shuffle(practiceLineSlots).slice(0,2);
  const gap = Math.abs(a-b), distance = gap * scale.step;
  return {...numQ('מה המרחק ביחידות בין הנקודות ' + math('A') + ' ו־' + math('B') + '?', null, distance,
    [lineScaleStep(scale), 'בין שתי הנקודות יש ' + lineIntervals(gap) +
     '. כופלים את מספר המרווחים באורך כל מרווח ומקבלים ' + math(gap + ' · ' + scale.step + ' = ' + distance) + '.'],
     'המרחק בין הנקודות הוא ' + lineUnits(distance) + '.'),
    diagram: practiceNumberLine(scale, [['A',a],['B',b]])};
}

function lineTravel() {
  const scale = practiceLineScale(), start = pick(practiceLineSlots.filter(i=>Math.abs(i)<5));
  const finish = pick(practiceLineSlots.filter(i=>i !== start && Math.abs(i-start)<=4));
  const change = (finish-start)*scale.step, first = start*scale.step, last = finish*scale.step;
  const distance = Math.abs(change);
  const move = lineUnits(distance) + ' ' + lineDirection(change);
  return {...numQ('מתחילים בנקודה ' + math('P') + ' ונעים ' + move + '. לאיזה מספר מגיעים?', null, last,
    [lineScaleStep(scale), lineReadStep('P',start,scale.step),
     'בתנועה ' + lineDirection(change) + (change<0 ? ' מחסרים את המרחק ממספר ההתחלה. ' :
       ' מוסיפים את המרחק למספר ההתחלה. ') + calc(fmt(first)+addTerm(change),last) + '.']),
    diagram: practiceNumberLine(scale, [['P',start]])};
}

function lineOpposite() {
  const scale = practiceLineScale(), a = pick(practiceLineSlots.filter(i => i !== 0));
  const distractors = shuffle(practiceLineSlots.filter(i => i !== a && i !== -a)).slice(0,2);
  const candidates = shuffle([-a,...distractors]), names = ['B','C','D'];
  const marks = [['A',a], ...names.map((name, j)=>[name,candidates[j]])];
  const answer = candidates.indexOf(-a), name = names[answer];
  return {...selectQ('איזו נקודה מייצגת את המספר הנגדי למספר שמייצגת ' + math('A') + '?',
    names.map(math),answer,
    ['מספרים נגדיים נמצאים באותו מרחק מאפס, משני צדדיו.',
     'כדי להגיע מאפס ל־' + math('A') + ' עוברים ' + lineIntervals(Math.abs(a)) + ' ' + lineDirection(a) +
     '. אם עוברים מאפס את אותו המרחק ' + lineDirection(-a) + ', מגיעים ל־' + math(name) + '.']),
    diagram: practiceNumberLine(scale, marks)};
}

function lineOrdering() {
  const scale = practiceLineScale(), slots = shuffle(practiceLineSlots).slice(0,3);
  const marks = ['P','M','T'].map((name,j) => [name,slots[j]]);
  const order = [...marks].sort((a,b) => a[1]-b[1]).map(([name])=>name);
  const [a,b,c] = order;
  const expr = names => math(names.join(' &lt; '));
  const options = shuffle([expr(order),expr([c,b,a]),expr([a,c,b])]);
  return {...selectQ('איזה אי־שוויון מתאר את סדר המספרים שמייצגות הנקודות על הציר?',options,options.indexOf(expr(order)),
    ['המספרים על הציר גדלים משמאל לימין.',
     'משמאל מסומנת ' + math(a) + ', אחריה ' + math(b) + ' ומימין ' + math(c) + '. לכן ' + expr(order) + '.']),
    diagram: practiceNumberLine(scale, marks)};
}
