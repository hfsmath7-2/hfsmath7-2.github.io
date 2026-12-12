'use strict';

const practiceTopicLabels = Object.freeze({
  add: 'חיבור וחיסור',
  multiply: 'כפל וחילוק',
  coords: 'מערכת הצירים',
  angles: 'זוויות'
});
const selectableTopics = Object.keys(practiceTopicLabels);

// Shuffle within each group. Start with the core skills before combining several steps.
const practiceGroups = {
  add: [
    [basicSum, subtractNegative, () => mixedCalculation(3), basicDifference],
    [sumSignOnLine, compareScores, () => mixedCalculation(4,true), differenceSignOnLine, robotBounds],
    [missingOperation, greatestExpression, () => mixedCalculation(4), purchaseOnCredit, extremeSum, sumClaim]
  ],
  multiply: [
    [smallProduct, smallQuotient, quotient, product],
    [productClaim, () => factor(true), dividend, divideByNegativeOne, divisor],
    [tensProduct, () => factor(false), unitQuotientDivisor, missingTensFactor]
  ],
  coords: [
    [readPoint, plotPoint, readAxisPoint, plotAxisPoint, whichQuadrant],
    [insideRect, combineCoordinates, axisPoint, cornerFromLength, measureRect, axisCrossing],
    [segmentLength, fourthCorner, missingCoord, withinRect, parallelPair, partArea],
    [segmentComparison, oppositeFromLength, pointFromCards, endpointsFromDistance, scaledAxisDistance, squareFromArea, equalPerimeterAreas]
  ],
  angles: [
    [rayPairRelation, remainingOnLine, straightAngleType, findBisectedAngle],
    [halfThenSupplement, bisectOpposite, verticalSum, identifyAndFindAdjacent, classifyAndCalculate],
    [rightBisector, twiceBisected, perpendicular, oppositeRemainder, rightRemainderBisected],
    [largeAdjacent, adjacentBisectors, compareAnglePairs]
  ]
};

// A separate deterministic stream per block lets either site resume directly at any index.
function withPracticeSeed(seed, block, fn) {
  const previous = questionRandom;
  let state = (seed ^ Math.imul(block + 1, 0x9e3779b9)) >>> 0;
  questionRandom = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let x = Math.imul(state ^ (state >>> 15), state | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
  try { return fn(); } finally { questionRandom = previous; }
}

function practiceQuestion(scope, seed, index) {
  let topic = scope, position = index;
  if (scope === 'all') {
    position = Math.floor(index / selectableTopics.length);
    const order = withPracticeSeed(seed, position, () => shuffle(selectableTopics));
    topic = order[index % order.length];
  }
  const groups = practiceGroups[topic];
  const count = groups.reduce((sum,g) => sum + g.length, 0);
  const cycle = Math.floor(position / count);
  const stream = seed ^ Math.imul(selectableTopics.indexOf(topic) + 1, 0x85ebca6b);
  const deck = withPracticeSeed(stream, cycle, () => groups.flatMap(group => shuffle(group)));
  const make = deck[position % count];
  const slot = groups.flat().indexOf(make);
  // Compare recent versions of this skill without replaying the entire practice history.
  const recent = new Set();
  let question;
  for (let c = Math.max(0, cycle - Math.ceil(40 / count)); c <= cycle; c++) {
    withPracticeSeed(~stream, c * count + slot, () => {
      for (let attempt = 0; attempt < 12; attempt++) {
        question = make();
        const key = JSON.stringify([question.title,question.expression,question.diagram,question.options]);
        if (recent.has(key)) continue;
        recent.add(key);
        break;
      }
    });
  }
  return {...question, topic};
}

// Only render the worked example once the answer is checked.
function solutionMarkup(q, answer) {
  const resolve = part => typeof part === 'function' ? part(answer) : part;
  const steps = resolve(q.steps), end = resolve(q.end);
  const drawing = resolve(q.solutionDiagram);
  const reasoning = steps.length===1 ? '<p>'+steps[0]+'</p>' :
    '<ol class="steps">'+steps.map(s=>'<li>'+s+'</li>').join('')+'</ol>';
  return '<h3>דרך הפתרון</h3><div class="solution">'+
    (drawing ? '<div class="worked-figure">'+drawing+'</div>' : '')+
    '<div>'+reasoning+(end ? '<p class="answer">'+end+'</p>' : '')+'</div></div>';
}
