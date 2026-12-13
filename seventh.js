'use strict';

// One saved answer per question, using the existing list of integers.
// A point occupies two slots. Multiple selections occupy one bit per option.
function seventhResults(parts, answer) {
  let offset = 0;
  const checks = parts.map(part => {
    const width = part.pair ? 2 : 1;
    const values = answer.slice(offset, offset + width);
    offset += width;
    return part.accept ? part.accept(...values) :
      part.pair ? values.every((n,i) => part.key[i] === n) : values[0] === part.key;
  });
  return offset === answer.length ? checks : [];
}
const seventhLetters = 'אבגדהוזחט';
function seventhMarkup(q) {
  let slot = 0;
  return '<div class="paper-seven">' + q.parts.map((part, i) => {
    const name = 'part' + i;
    let body = '';
    if (part.choices) {
      const type = part.many ? 'checkbox' : 'radio';
      body = '<div class="opts' + (part.many && part.choices.length===6 ? ' axis-set' : '') + '">' +
        part.choices.map((option,j) => '<label class="opt"><input type="' + type +
          '" name="' + name + '" value="' + j + '"><span>' + option + '</span></label>').join('') + '</div>';
    } else {
      const fields = part.pair ? ['x','y'] : [part.unit || 'תשובה'];
      const signed = part.pair || part.signed;
      body = '<div class="fields" dir="ltr">' + fields.map(caption => {
        const id = 'n' + slot++;
        return '<div class="field"><label dir="rtl" for="' + id + '">' + caption +
          '</label><div class="entry">' + (signed ? '<button type="button" class="sign" data-field="' + id +
          '" aria-label="החלפת סימן ' + caption + '">±</button>' : '') +
          '<input name="' + id + '" id="' + id +
          '" type="text" dir="ltr" inputmode="numeric" maxlength="10" autocomplete="off" spellcheck="false"></div></div>';
      }).join('') + '</div>';
    }
    return '<fieldset class="subquestion" id="' + name + '"><legend>' + seventhLetters[i] + '. ' +
      part.label + '</legend>' + body + '<div class="part-mark"></div></fieldset>';
  }).join('') + '</div>';
}
function readSeventhAnswer(q,form) {
  const answer = [];
  for (const [i, part] of q.parts.entries()) {
    const items = Array.from(form.querySelectorAll('#part' + i + ' input'));
    const prefix = 'סעיף ' + seventhLetters[i] + ' - ';
    if (part.choices) {
      const selected = items.filter(input => input.checked).map(input => Number(input.value));
      if (!selected.length) return {focus:items[0], error:prefix + 'בחרו תשובה לפני הבדיקה.'};
      answer.push(part.many ? selected.reduce((mask,n) => mask | (1 << n), 0) : selected[0]);
    } else {
      for (const input of items) {
        const n = integerValue(input.value);
        if (n === null) return {focus:input, error:prefix + (input.value.trim() ? 'יש להזין מספר שלם.' : 'השלימו את התשובה.')};
        answer.push(n);
      }
    }
  }
  return {answer};
}
function markSeventhParts(q,answer) {
  const checks = seventhResults(q.parts,answer);
  checks.forEach((right,i) => {
    const row = document.getElementById('part' + i);
    row.classList.add(right ? 'part-good' : 'part-wrong');
    row.querySelector('.part-mark').textContent = right ? '✓ נכון' : '✗ בדקו את הסעיף בפתרון';
    const part = q.parts[i];
    if (part.choices) {
      row.querySelectorAll('input').forEach((input,j) => {
        const correct = part.many ? (part.key & (1 << j)) !== 0 : part.key === j;
        if (!correct && !input.checked) return;
        const option = input.closest('.opt');
        option.classList.add(correct ? 'right-choice' : 'wrong-choice');
        const mark = document.createElement('b');
        mark.textContent = correct ? '✓' : '×';
        mark.setAttribute('aria-label',correct ? 'אפשרות נכונה' : 'אפשרות שגויה');
        option.append(mark);
      });
    }
  });
}

function makeSeventhPaper() {
  const rect={rectangle:[-2,-2,5,4],points:[['A',-2,4],['B',5,4],['C',5,-2],['D',-2,-2]]};
  const fan=[['A',0],['K',43,true],['B',86],['C',180],['D',266]];
  const pair=[['A',132],['M',94],['B',56],['N',28],['C',0]];
  const rays = [['E',0],['M',31,true],['G',62],['F',180],['N',204],['H',242]];
  function twoDrawings() {
    const panel = (name,p,q) => '<div><div class="angle-key">סרטוט ' + name + '</div>' +
      angles([['M',0],['P',p],['N',180],['Q',q]],[],{rotation:-12,vertex:'O'}) + '</div>';
    return '<div class="angle-pair">' + panel('א',70,250) + panel('ב',95,255) + '</div>';
  }
  return [
    {
      "topic": "add",
      "heading": "מספרים שלמים",
      "title": "בביטוי <bdi class=\"math\" dir=\"ltr\">5 − 14 + □</bdi> יש להציב מספר שלם במשבצת כך שהתוצאה תהיה גדולה מ־<bdi class=\"math\" dir=\"ltr\">−3</bdi> וקטנה מ־6.",
      "parts": [
        {
          "label": "אילו מבין המספרים 6 ו־15 מתאימים למשבצת?",
          "choices": [
            "רק 6",
            "רק 15",
            "שניהם",
            "אף אחד מהם"
          ],
          "key": 3
        },
        {
          "label": "מהו המספר הקטן ביותר שמתאים למשבצת?",
          "key": 7,
          "unit": "המספר הקטן ביותר",
          "signed": false
        },
        {
          "label": "כמה מספרים שלמים מתאימים למשבצת?",
          "key": 8,
          "unit": "מספר האפשרויות",
          "signed": false
        }
      ],
      "steps": [
        "מחשבים <bdi class=\"math\" dir=\"ltr\">5 − 14 = −9</bdi>.",
        "בהצבת 6 מקבלים <bdi class=\"math\" dir=\"ltr\">−9 + 6 = −3</bdi>. בהצבת 15 מקבלים <bdi class=\"math\" dir=\"ltr\">−9 + 15 = 6</bdi>. שני הקצוות אינם כלולים בתחום.",
        "התוצאה השלמה הקטנה ביותר היא <bdi class=\"math\" dir=\"ltr\">−2</bdi>. לכן המספר הקטן ביותר המתאים למשבצת הוא <bdi class=\"math\" dir=\"ltr\">−2 − (−9) = 7</bdi>.",
        "התוצאה השלמה הגדולה ביותר היא 5. לכן המספר הגדול ביותר המתאים למשבצת הוא <bdi class=\"math\" dir=\"ltr\">5 − (−9) = 14</bdi>.",
        "כל המספרים השלמים מ־7 עד 14 מתאימים. יש <bdi class=\"math\" dir=\"ltr\">14 − 7 + 1 = 8</bdi> אפשרויות."
      ]
    },
    {
      "topic": "angles",
      "heading": "זוויות צמודות וקודקודיות",
      "title": "הישרים <bdi class=\"math\" dir=\"ltr\">AC</bdi> ו־<bdi class=\"math\" dir=\"ltr\">BD</bdi> נחתכים בנקודה <bdi class=\"math\" dir=\"ltr\">V</bdi>.",
      "parts": [
        {
          "label": "סמנו את כל הזוויות הצמודות ל־<bdi class=\"math\" dir=\"ltr\">∡AVB</bdi>.",
          "many": true,
          "choices": [
            "<bdi class=\"math\" dir=\"ltr\">∡BVC</bdi>",
            "<bdi class=\"math\" dir=\"ltr\">∡CVD</bdi>",
            "<bdi class=\"math\" dir=\"ltr\">∡BVK</bdi>",
            "<bdi class=\"math\" dir=\"ltr\">∡AVD</bdi>",
            "<bdi class=\"math\" dir=\"ltr\">∡AVK</bdi>"
          ],
          "key": 9
        },
        {
          "label": "איזו זווית קודקודית ל־<bdi class=\"math\" dir=\"ltr\">∡BVC</bdi>?",
          "choices": [
            "<bdi class=\"math\" dir=\"ltr\">∡KVC</bdi>",
            "<bdi class=\"math\" dir=\"ltr\">∡AVD</bdi>",
            "<bdi class=\"math\" dir=\"ltr\">∡AVB</bdi>"
          ],
          "key": 1
        },
        {
          "label": "האם הזוויות <bdi class=\"math\" dir=\"ltr\">∡BVK</bdi> ו־<bdi class=\"math\" dir=\"ltr\">∡KVC</bdi> צמודות?",
          "choices": [
            "כן, כי יש להן שוק משותפת",
            "לא, כי השוקיים האחרות אינן יוצרות ישר",
            "לא, כי הן קודקודיות"
          ],
          "key": 1
        }
      ],
      "steps": [
        "הזוויות הצמודות ל־<bdi class=\"math\" dir=\"ltr\">∡AVB</bdi> הן <bdi class=\"math\" dir=\"ltr\">∡BVC</bdi> ו־<bdi class=\"math\" dir=\"ltr\">∡AVD</bdi>. כל אחת מהן משלימה אותה לזווית שטוחה.",
        "הקרניים <bdi class=\"math\" dir=\"ltr\">VB</bdi> ו־<bdi class=\"math\" dir=\"ltr\">VD</bdi> מנוגדות, וכך גם <bdi class=\"math\" dir=\"ltr\">VC</bdi> ו־<bdi class=\"math\" dir=\"ltr\">VA</bdi>. לכן <bdi class=\"math\" dir=\"ltr\">∡AVD</bdi> קודקודית ל־<bdi class=\"math\" dir=\"ltr\">∡BVC</bdi>.",
        "לזוויות <bdi class=\"math\" dir=\"ltr\">∡BVK</bdi> ו־<bdi class=\"math\" dir=\"ltr\">∡KVC</bdi> יש שוק משותפת <bdi class=\"math\" dir=\"ltr\">VK</bdi>, אך <bdi class=\"math\" dir=\"ltr\">VB</bdi> ו־<bdi class=\"math\" dir=\"ltr\">VC</bdi> אינן מנוגדות. לכן הזוויות אינן צמודות."
      ],
      "diagram": angles([['A',0],['B',61],['K',123],['C',180],['D',241]],[],{vertex:'V',rotation:12})
    },
    {
      "topic": "add",
      "heading": "בחירת זוגות מספרים",
      "title": "בכל סעיף סמנו שני מספרים שמקיימים את התנאי. אפשר לבחור באותו מספר בסעיפים שונים.",
      "parts": [
        {
          "label": "שני המספרים נמצאים באותו מרחק מאפס על ציר המספרים.",
          "choices": [
            "<bdi class=\"math\" dir=\"ltr\">−12</bdi>",
            "<bdi class=\"math\" dir=\"ltr\">−7</bdi>",
            "<bdi class=\"math\" dir=\"ltr\">−3</bdi>",
            "<bdi class=\"math\" dir=\"ltr\">4</bdi>",
            "<bdi class=\"math\" dir=\"ltr\">7</bdi>",
            "<bdi class=\"math\" dir=\"ltr\">10</bdi>"
          ],
          "many": true,
          "key": 18
        },
        {
          "label": "המרחק בין שני המספרים על ציר המספרים הוא 13 יחידות.",
          "choices": [
            "<bdi class=\"math\" dir=\"ltr\">−12</bdi>",
            "<bdi class=\"math\" dir=\"ltr\">−7</bdi>",
            "<bdi class=\"math\" dir=\"ltr\">−3</bdi>",
            "<bdi class=\"math\" dir=\"ltr\">4</bdi>",
            "<bdi class=\"math\" dir=\"ltr\">7</bdi>",
            "<bdi class=\"math\" dir=\"ltr\">10</bdi>"
          ],
          "many": true,
          "key": 36
        },
        {
          "label": "סכום שני המספרים שלילי וקרוב ככל האפשר לאפס.",
          "choices": [
            "<bdi class=\"math\" dir=\"ltr\">−12</bdi>",
            "<bdi class=\"math\" dir=\"ltr\">−7</bdi>",
            "<bdi class=\"math\" dir=\"ltr\">−3</bdi>",
            "<bdi class=\"math\" dir=\"ltr\">4</bdi>",
            "<bdi class=\"math\" dir=\"ltr\">7</bdi>",
            "<bdi class=\"math\" dir=\"ltr\">10</bdi>"
          ],
          "many": true,
          "key": 33
        }
      ],
      "steps": [
        "המספרים <bdi class=\"math\" dir=\"ltr\">−7</bdi> ו־<bdi class=\"math\" dir=\"ltr\">7</bdi> נמצאים במרחק 7 יחידות מאפס, משני צדדיו. הם מספרים נגדיים וסכומם אפס.",
        "מ־<bdi class=\"math\" dir=\"ltr\">−3</bdi> עד אפס יש 3 יחידות, ומאפס עד 10 יש עוד 10 יחידות. המרחק הוא <bdi class=\"math\" dir=\"ltr\">10 − (−3) = 13</bdi> יחידות.",
        "המספר השלם השלילי הקרוב ביותר לאפס הוא <bdi class=\"math\" dir=\"ltr\">−1</bdi>. כדי לקבל אותו צריך לחבר ל־<bdi class=\"math\" dir=\"ltr\">−12</bdi>, ל־<bdi class=\"math\" dir=\"ltr\">−7</bdi> או ל־<bdi class=\"math\" dir=\"ltr\">−3</bdi> את 11, 6 או 2 בהתאמה. אף אחד מהם אינו ברשימה.",
        "הסכום הבא הוא <bdi class=\"math\" dir=\"ltr\">−2</bdi>, ואותו אפשר לקבל כי <bdi class=\"math\" dir=\"ltr\">−12 + 10 = −2</bdi>."
      ]
    },
    {
      "topic": "coords",
      "heading": "צלעות המלבן והיקפו",
      "title": "שטח המלבן <bdi class=\"math\" dir=\"ltr\">ABCD</bdi> הוא 42 יחידות שטח. צלעותיו מקבילות לצירים. נתונים <bdi class=\"math\" dir=\"ltr\">D(−2, −2)</bdi> ו־<bdi class=\"math\" dir=\"ltr\">C(5, −2)</bdi>. הציגו את דרך החישוב.",
      "parts": [
        {
          "label": "מה אורך הצלע <bdi class=\"math\" dir=\"ltr\">DC</bdi>?",
          "key": 7,
          "unit": "יחידות אורך",
          "signed": false
        },
        {
          "label": "מה אורך הצלע <bdi class=\"math\" dir=\"ltr\">AD</bdi>?",
          "key": 6,
          "unit": "יחידות אורך",
          "signed": false
        },
        {
          "label": "כתבו את שיעורי הקודקוד <bdi class=\"math\" dir=\"ltr\">A</bdi>.",
          "pair": true,
          "key": [
            -2,
            4
          ]
        },
        {
          "label": "כתבו את שיעורי הקודקוד <bdi class=\"math\" dir=\"ltr\">B</bdi>.",
          "pair": true,
          "key": [
            5,
            4
          ]
        },
        {
          "label": "חשבו את היקף המלבן.",
          "key": 26,
          "unit": "יחידות אורך",
          "signed": false
        }
      ],
      "steps": [
        "הצלע <bdi class=\"math\" dir=\"ltr\">DC</bdi> אופקית. אורכה <bdi class=\"math\" dir=\"ltr\">5 − (−2) = 7</bdi> יחידות.",
        "מחלקים את שטח המלבן באורך הצלע <bdi class=\"math\" dir=\"ltr\">DC</bdi> ומקבלים <bdi class=\"math\" dir=\"ltr\">AD = 42 : 7 = 6</bdi> יחידות.",
        "עולים 6 יחידות מכל אחד מהקודקודים התחתונים. שיעור ה־<bdi class=\"math\" dir=\"ltr\">y</bdi> הוא <bdi class=\"math\" dir=\"ltr\">−2 + 6 = 4</bdi>. שיעורי ה־<bdi class=\"math\" dir=\"ltr\">x</bdi> נשארים קבועים. לכן <bdi class=\"math\" dir=\"ltr\">A(−2, 4)</bdi> ו־<bdi class=\"math\" dir=\"ltr\">B(5, 4)</bdi>.",
        "היקף המלבן הוא <bdi class=\"math\" dir=\"ltr\">2 · (7 + 6) = 26</bdi> יחידות אורך."
      ],
      "diagram": coordGrid({...rect,vertexLabels:{D:xy(-2,-2),C:xy(5,-2)}}),
      "solutionDiagram": coordGrid(rect)
    },
    {
      "topic": "angles",
      "heading": "חוצה זווית",
      "title": "הישרים <bdi class=\"math\" dir=\"ltr\">AC</bdi> ו־<bdi class=\"math\" dir=\"ltr\">BD</bdi> נחתכים ב־<bdi class=\"math\" dir=\"ltr\">O</bdi>. נתון <bdi class=\"math\" dir=\"ltr\">∡BOC = 94°</bdi>. הקרן <bdi class=\"math\" dir=\"ltr\">OK</bdi> חוצה את <bdi class=\"math\" dir=\"ltr\">∡AOB</bdi>. נמקו במחברת את כל שלבי החישוב.",
      "parts": [
        {
          "label": "חשבו את גודל <bdi class=\"math\" dir=\"ltr\">∡COD</bdi>.",
          "key": 86,
          "unit": "מעלות",
          "signed": false
        },
        {
          "label": "חשבו את גודל <bdi class=\"math\" dir=\"ltr\">∡BOK</bdi>.",
          "key": 43,
          "unit": "מעלות",
          "signed": false
        },
        {
          "label": "חשבו את גודל <bdi class=\"math\" dir=\"ltr\">∡KOD</bdi>.",
          "key": 137,
          "unit": "מעלות",
          "signed": false
        },
        {
          "label": "איזה שוויון נכון?",
          "choices": [
            "<bdi class=\"math\" dir=\"ltr\">∡KOD + ∡BOK = 180°</bdi>",
            "<bdi class=\"math\" dir=\"ltr\">∡KOD = ∡COD</bdi>",
            "<bdi class=\"math\" dir=\"ltr\">∡KOD + ∡BOC = 180°</bdi>"
          ],
          "key": 0
        }
      ],
      "steps": [
        "הזוויות <bdi class=\"math\" dir=\"ltr\">∡COD</bdi> ו־<bdi class=\"math\" dir=\"ltr\">∡BOC</bdi> צמודות. לכן <bdi class=\"math\" dir=\"ltr\">∡COD = 180° − 94° = 86°</bdi>.",
        "הזווית הקודקודית לה היא <bdi class=\"math\" dir=\"ltr\">∡AOB</bdi> ולכן גם גודלה <bdi class=\"math\" dir=\"ltr\">86°</bdi>. חוצים ומקבלים <bdi class=\"math\" dir=\"ltr\">∡BOK = 86° : 2 = 43°</bdi>.",
        "הקרניים <bdi class=\"math\" dir=\"ltr\">OB</bdi> ו־<bdi class=\"math\" dir=\"ltr\">OD</bdi> מנוגדות. לכן <bdi class=\"math\" dir=\"ltr\">∡KOD = 180° − 43° = 137°</bdi>.",
        "לבדיקה מחברים את הזוויות הצמודות ומקבלים <bdi class=\"math\" dir=\"ltr\">137° + 43° = 180°</bdi>."
      ],
      "diagram": angles(fan,[[86,180,'94°',72]],{rotation:-20,arcNames:['BOC']}),
      "solutionDiagram": angles(fan,[[180,266,'86°',52],[43,86,'43°',70],[266,403,'137°',88]],{rotation:-20,arcNames:['COD','BOK','KOD']})
    },
    {
      "topic": "angles",
      "heading": "השוואה בין סרטוטים",
      "title": "בשני הסרטוטים <bdi class=\"math\" dir=\"ltr\">MN</bdi> הוא ישר. בסרטוט א גם <bdi class=\"math\" dir=\"ltr\">PQ</bdi> הוא ישר, ובסרטוט ב <bdi class=\"math\" dir=\"ltr\">∡POQ = 160°</bdi>. קבעו באילו סרטוטים מתקיימת כל טענה ונמקו.",
      "parts": [
        {
          "label": "<bdi class=\"math\" dir=\"ltr\">∡MOP</bdi> ו־<bdi class=\"math\" dir=\"ltr\">∡NOQ</bdi> הן זוויות קודקודיות.",
          "choices": [
            "רק בסרטוט א",
            "רק בסרטוט ב",
            "בשני הסרטוטים",
            "באף סרטוט"
          ],
          "key": 0
        },
        {
          "label": "<bdi class=\"math\" dir=\"ltr\">∡MOP</bdi> ו־<bdi class=\"math\" dir=\"ltr\">∡PON</bdi> הן זוויות צמודות.",
          "choices": [
            "רק בסרטוט א",
            "רק בסרטוט ב",
            "בשני הסרטוטים",
            "באף סרטוט"
          ],
          "key": 2
        },
        {
          "label": "<bdi class=\"math\" dir=\"ltr\">∡MOQ</bdi> ו־<bdi class=\"math\" dir=\"ltr\">∡PON</bdi> הן זוויות צמודות.",
          "choices": [
            "רק בסרטוט א",
            "רק בסרטוט ב",
            "בשני הסרטוטים",
            "באף סרטוט"
          ],
          "key": 3
        },
        {
          "label": "לזוויות <bdi class=\"math\" dir=\"ltr\">∡PON</bdi> ו־<bdi class=\"math\" dir=\"ltr\">∡NOQ</bdi> יש שוק משותפת אך הן אינן צמודות.",
          "choices": [
            "רק בסרטוט א",
            "רק בסרטוט ב",
            "בשני הסרטוטים",
            "באף סרטוט"
          ],
          "key": 1
        }
      ],
      "steps": [
        "א. רק בסרטוט א יש שני זוגות של קרניים מנוגדות. בסרטוט ב הזווית בין <bdi class=\"math\" dir=\"ltr\">OP</bdi> ל־<bdi class=\"math\" dir=\"ltr\">OQ</bdi> קטנה מ־<bdi class=\"math\" dir=\"ltr\">180°</bdi>.",
        "ב. בשני הסרטוטים <bdi class=\"math\" dir=\"ltr\">OP</bdi> היא שוק משותפת ויתר השוקיים נמצאות על הישר <bdi class=\"math\" dir=\"ltr\">MN</bdi>.",
        "ג. אין לשתי הזוויות שוק משותפת באף אחד מהסרטוטים.",
        "ד. השוק <bdi class=\"math\" dir=\"ltr\">ON</bdi> משותפת בשני המקרים. רק בסרטוט ב השוקיים האחרות אינן מנוגדות."
      ],
      "diagram": twoDrawings()
    },
    {
      "topic": "coords",
      "heading": "תנועה במערכת הצירים",
      "title": "אורך כל צלע של משבצת הוא יחידה אחת. בכל סעיף מתחילים מחדש בנקודה <bdi class=\"math\" dir=\"ltr\">P</bdi>.",
      "parts": [
        {
          "label": "כתבו את שיעורי הנקודה <bdi class=\"math\" dir=\"ltr\">P</bdi>.",
          "pair": true,
          "key": [
            -2,
            -3
          ]
        },
        {
          "label": "זזים 5 משבצות ימינה ו־4 משבצות למעלה. מהם שיעורי הנקודה <bdi class=\"math\" dir=\"ltr\">Q</bdi> שאליה מגיעים?",
          "pair": true,
          "key": [
            3,
            1
          ]
        },
        {
          "label": "זזים 2 משבצות ימינה ו־5 משבצות למעלה. היכן נמצאת הנקודה <bdi class=\"math\" dir=\"ltr\">R</bdi> שאליה מגיעים?",
          "choices": [
            "על ציר ה־<bdi class=\"math\" dir=\"ltr\">x</bdi>",
            "על ציר ה־<bdi class=\"math\" dir=\"ltr\">y</bdi>",
            "בראשית הצירים",
            "ברביע הראשון"
          ],
          "key": 1
        },
        {
          "label": "מהו המספר הקטן ביותר של משבצות שלמות שיש לזוז ימינה כדי להגיע לרביע הרביעי?",
          "unit": "משבצות",
          "key": 3
        }
      ],
      "steps": [
        "מהראשית זזים 2 משבצות שמאלה ו־3 למטה כדי להגיע ל־<bdi class=\"math\" dir=\"ltr\">P</bdi>. לכן <bdi class=\"math\" dir=\"ltr\">P(−2, −3)</bdi>.",
        "בתנועה ימינה מוסיפים 5 לשיעור הראשון ומקבלים <bdi class=\"math\" dir=\"ltr\">−2 + 5 = 3</bdi>. בתנועה למעלה מוסיפים 4 לשיעור השני ומקבלים <bdi class=\"math\" dir=\"ltr\">−3 + 4 = 1</bdi>. לכן <bdi class=\"math\" dir=\"ltr\">Q(3, 1)</bdi>.",
        "אחרי 2 משבצות ימינה מגיעים לציר ה־<bdi class=\"math\" dir=\"ltr\">y</bdi>. עולים לאורכו 5 משבצות ומגיעים ל־<bdi class=\"math\" dir=\"ltr\">R(0, 2)</bdi>.",
        "אחרי 2 משבצות ימינה נמצאים על הציר עצמו. עוד משבצת אחת ימינה מביאה אותנו לנקודה <bdi class=\"math\" dir=\"ltr\">T(1, −3)</bdi> ברביע הרביעי. בסך הכול זזים 3 משבצות."
      ],
      "diagram": coordGrid({points:[['P',-2,-3]]}),
      "solutionDiagram": coordGrid({points:[['P',-2,-3],['Q',3,1],['R',0,2],['T',1,-3]]})
    },
    {
      "topic": "angles",
      "heading": "זיהוי חוצה זווית",
      "title": "נתון <bdi class=\"math\" dir=\"ltr\">∡APB = 148°</bdi> ו־<bdi class=\"math\" dir=\"ltr\">∡APT = 104°</bdi>. הקשתות המסומנות בקו מציינות זוויות שוות. נמקו את החישובים.",
      "parts": [
        {
          "label": "איזו קרן חוצה איזו זווית?",
          "choices": [
            "<bdi class=\"math\" dir=\"ltr\">PC</bdi> חוצה את <bdi class=\"math\" dir=\"ltr\">∡APT</bdi>",
            "<bdi class=\"math\" dir=\"ltr\">PT</bdi> חוצה את <bdi class=\"math\" dir=\"ltr\">∡APB</bdi>",
            "<bdi class=\"math\" dir=\"ltr\">PT</bdi> חוצה את <bdi class=\"math\" dir=\"ltr\">∡CPB</bdi>"
          ],
          "key": 2
        },
        {
          "label": "חשבו את גודל <bdi class=\"math\" dir=\"ltr\">∡CPB</bdi>.",
          "key": 88,
          "unit": "מעלות",
          "signed": false
        },
        {
          "label": "חשבו את גודל <bdi class=\"math\" dir=\"ltr\">∡APC</bdi>.",
          "key": 60,
          "unit": "מעלות",
          "signed": false
        }
      ],
      "steps": [
        "לפי הסימון <bdi class=\"math\" dir=\"ltr\">∡CPT = ∡TPB</bdi>. לכן הקרן <bdi class=\"math\" dir=\"ltr\">PT</bdi> חוצה את <bdi class=\"math\" dir=\"ltr\">∡CPB</bdi>.",
        "<bdi class=\"math\" dir=\"ltr\">∡TPB = 148° − 104° = 44°</bdi>.",
        "מחברים את שני החלקים השווים. <bdi class=\"math\" dir=\"ltr\">∡CPB = 2 · 44° = 88°</bdi>.",
        "<bdi class=\"math\" dir=\"ltr\">∡APC = 148° − 88° = 60°</bdi>."
      ],
      "diagram": angles([['A',148],['C',88],['T',44],['B',0]],[[44,88,'=',54],[0,44,'=',54],[44,148,'104°',85]],{vertex:'P',rotation:14,arcNames:['CPT','TPB','APT']})
    },
    {
      "topic": "angles",
      "heading": "שני חוצי זוויות",
      "title": "נתון <bdi class=\"math\" dir=\"ltr\">∡AJB = 76°</bdi> ו־<bdi class=\"math\" dir=\"ltr\">∡BJC = 56°</bdi>. הקרן <bdi class=\"math\" dir=\"ltr\">JM</bdi> חוצה את <bdi class=\"math\" dir=\"ltr\">∡AJB</bdi> והקרן <bdi class=\"math\" dir=\"ltr\">JN</bdi> חוצה את <bdi class=\"math\" dir=\"ltr\">∡BJC</bdi>. נמקו את תשובותיכם.",
      "parts": [
        {
          "label": "חשבו את גודל <bdi class=\"math\" dir=\"ltr\">∡MJB</bdi>.",
          "unit": "מעלות",
          "key": 38
        },
        {
          "label": "חשבו את גודל <bdi class=\"math\" dir=\"ltr\">∡BJN</bdi>.",
          "unit": "מעלות",
          "key": 28
        },
        {
          "label": "חשבו את גודל <bdi class=\"math\" dir=\"ltr\">∡MJN</bdi>.",
          "unit": "מעלות",
          "key": 66
        },
        {
          "label": "האם הקרן <bdi class=\"math\" dir=\"ltr\">JB</bdi> חוצה את <bdi class=\"math\" dir=\"ltr\">∡MJN</bdi>? נמקו במחברת.",
          "choices": [
            "כן",
            "לא"
          ],
          "key": 1
        }
      ],
      "steps": [
        "הקרן <bdi class=\"math\" dir=\"ltr\">JM</bdi> מחלקת את <bdi class=\"math\" dir=\"ltr\">∡AJB</bdi> לשתי זוויות שוות. לכן <bdi class=\"math\" dir=\"ltr\">∡MJB = 76° : 2 = 38°</bdi>.",
        "הקרן <bdi class=\"math\" dir=\"ltr\">JN</bdi> מחלקת את <bdi class=\"math\" dir=\"ltr\">∡BJC</bdi> לשתי זוויות שוות. לכן <bdi class=\"math\" dir=\"ltr\">∡BJN = 56° : 2 = 28°</bdi>.",
        "מחברים את שתי הזוויות שבין החוצים ומקבלים <bdi class=\"math\" dir=\"ltr\">∡MJN = 38° + 28° = 66°</bdi>.",
        "הזוויות משני צדי הקרן <bdi class=\"math\" dir=\"ltr\">JB</bdi> שונות בגודלן (<bdi class=\"math\" dir=\"ltr\">38° ≠ 28°</bdi>). לכן היא אינה חוצה את <bdi class=\"math\" dir=\"ltr\">∡MJN</bdi>."
      ],
      "diagram": angles(pair,[],{vertex:'J',rotation:18}),
      "solutionDiagram": angles(pair,[[56,94,'38°',54],[28,56,'28°',54]],{vertex:'J',rotation:18,arcNames:['MJB','BJN']})
    },
    {
      "topic": "angles",
      "heading": "זווית שטוחה",
      "title": "הישרים <bdi class=\"math\" dir=\"ltr\">EF</bdi> ו־<bdi class=\"math\" dir=\"ltr\">GH</bdi> נחתכים בנקודה <bdi class=\"math\" dir=\"ltr\">S</bdi>. הקרן <bdi class=\"math\" dir=\"ltr\">SM</bdi> חוצה את <bdi class=\"math\" dir=\"ltr\">∡ESG</bdi>. נתון <bdi class=\"math\" dir=\"ltr\">∡ESM = 31°</bdi> ו־<bdi class=\"math\" dir=\"ltr\">∡FSN = 24°</bdi>. הציגו את דרך החישוב.",
      "parts": [
        {
          "label": "חשבו את גודל <bdi class=\"math\" dir=\"ltr\">∡FSH</bdi>.",
          "key": 62,
          "unit": "מעלות",
          "signed": false
        },
        {
          "label": "חשבו את גודל <bdi class=\"math\" dir=\"ltr\">∡NSH</bdi>.",
          "key": 38,
          "unit": "מעלות",
          "signed": false
        },
        {
          "label": "חשבו את גודל <bdi class=\"math\" dir=\"ltr\">∡MSN</bdi>.",
          "key": 173,
          "unit": "מעלות",
          "signed": false
        },
        {
          "label": "כמה מעלות יש להוסיף ל־<bdi class=\"math\" dir=\"ltr\">∡MSN</bdi> כדי לקבל זווית שטוחה?",
          "choices": [
            "<bdi class=\"math\" dir=\"ltr\">0°</bdi>",
            "<bdi class=\"math\" dir=\"ltr\">7°</bdi>",
            "<bdi class=\"math\" dir=\"ltr\">14°</bdi>"
          ],
          "key": 1
        }
      ],
      "steps": [
        "הקרן <bdi class=\"math\" dir=\"ltr\">SM</bdi> חוצה את <bdi class=\"math\" dir=\"ltr\">∡ESG</bdi>. לכן <bdi class=\"math\" dir=\"ltr\">∡ESG = 2 · 31° = 62°</bdi>. הזווית <bdi class=\"math\" dir=\"ltr\">∡FSH</bdi> קודקודית לה ושווה לה.",
        "<bdi class=\"math\" dir=\"ltr\">∡NSH = 62° − 24° = 38°</bdi>.",
        "הזוויות <bdi class=\"math\" dir=\"ltr\">∡ESM</bdi> ו־<bdi class=\"math\" dir=\"ltr\">∡MSF</bdi> צמודות. מכאן <bdi class=\"math\" dir=\"ltr\">∡MSF = 180° − 31° = 149°</bdi>.",
        "<bdi class=\"math\" dir=\"ltr\">∡MSN = ∡MSF + ∡FSN = 149° + 24° = 173°</bdi>.",
        "לזווית שטוחה חסרות <bdi class=\"math\" dir=\"ltr\">180° − 173° = 7°</bdi>."
      ],
      "diagram": angles(rays,[[0,31,'31°',75],[180,204,'24°',70]],{vertex:'S',rotation:25,arcNames:['ESM','FSN']}),
      "solutionDiagram": angles(rays,[[180,204,'24°',60],[204,242,'38°',72],[31,180,'149°',78]],{vertex:'S',rotation:25,arcNames:['FSN','NSH','MSF']})
    }
  ].map(q=>({...q,accept(answer) {
    const checks=seventhResults(q.parts,answer);
    return checks.length===q.parts.length && checks.every(Boolean);
  }}));
}
