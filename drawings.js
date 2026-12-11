const fmt = n => String(n).replace(/^-/, '−');
const math = s => '<bdi class="math" dir="ltr">' + s + '</bdi>';
const xy = (x, y) => '(' + fmt(x) + ', ' + fmt(y) + ')';
let questionRandom = () => Math.random();
const int = (lo, hi) => lo + Math.floor(questionRandom() * (hi - lo + 1));
const pick = items => items[int(0, items.length - 1)];
function shuffle(items) {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = int(0, i);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function line(x1, y1, x2, y2, color = '#243d54', width = 2, more = '') {
  return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + color + '" stroke-width="' + width + '" ' + more + '/>';
}
function label(x, y, value, size = 16, anchor = 'middle') {
  return '<text x="' + x + '" y="' + y + '" font-size="' + size + '" text-anchor="' + anchor + '">' + value + '</text>';
}
function dot(x, y, color = '#a43550', r = 4) {
  return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + color + '"/>';
}
function frame(w, h, description, content, attributes = '', origin = [0,0]) {
  return '<div class="figure"><svg xmlns="http://www.w3.org/2000/svg" viewBox="' + [...origin,w,h].join(' ') + '" role="img" aria-label="' + description + '" ' + attributes + '>' + content + '</svg></div>';
}
function comparisonLines(rows) {
  const x=n=>174+20*n;
  const descriptions=[];
  const drawing=rows.map(([a,b],index)=>{
    const y=30+index*61;
    let row=line(12,y,336,y)+'<path d="M338 '+y+'l-8 -4v8z" fill="#243d54"/>';
    row+=line(x(0),y-5,x(0),y+5)+label(x(0),y+21,'0',15);
    for(const [name,n] of [['A',a],['B',b]]) row+=dot(x(n),y)+label(x(n),y-10,name,18);
    if(rows.length>1) row+=label(373,y+5,index+1,19);
    const [left,right]=a<b?['A','B']:['B','A'];
    const distances=Math.abs(a)===Math.abs(b)?'שתיהן באותו מרחק מאפס':(Math.abs(a)>Math.abs(b)?'A':'B')+' רחוקה יותר מאפס';
    descriptions.push('בציר '+(index+1)+', '+left+' משמאל לאפס ו-'+right+' מימין לאפס. '+distances+'.');
    return '<g>'+row+'</g>';
  }).join('');
  return frame(400,rows.length*61,descriptions.join(' '),drawing);
}
// Coordinates have a shared transform for drawing and touch hit testing.
const gridOrigin = 160, gridUnit = 21;
function coordGrid({points = [], rectangle, vertexLabels, side, interiorPoint, interactive = false, description = 'מערכת צירים', segment, extraSegments = [], plain = false, scale = 1} = {}) {
  const X = x => gridOrigin + gridUnit * x, Y = y => gridOrigin - gridUnit * y;
  const axes = line(20, Y(0), 302, Y(0)) + line(X(0), 300, X(0), 18)
    + '<path fill="#243d54" d="M304 160l-8 -4v8z M160 14l-4 8h8z"/>' + label(310, 156, 'x', 15) + label(172, 15, 'y', 15);
  if (segment || rectangle || plain) {
    let drawing = axes;
    if (rectangle) {
      const [l,b,r,t] = rectangle;
      drawing = '<rect x="' + X(l) + '" y="' + Y(t) + '" width="' + (r-l)*gridUnit + '" height="' + (t-b)*gridUnit + '" fill="#64bea8" fill-opacity=".22" stroke="#207666" stroke-width="2.5"/>' + axes;
      description = 'מלבן ABCD שצלעותיו מקבילות לצירים';
      if (side) {
        const horizontal = side === 'AB' || side === 'CD';
        const length = horizontal ? r-l : t-b;
        // Place the length alongside its side, clear of the axes and corner labels.
        if (horizontal) {
          const x = Math.abs(l) >= r ? l/2 : r/2;
          drawing += label(X(x), side === 'AB' ? Y(t)-8 : Y(b)+19, length, 18);
        } else {
          const y = Math.abs(b) >= t ? b/2 : t/2;
          drawing += label(side === 'AD' ? X(l)-8 : X(r)+8, Y(y)+5, length, 18, side === 'AD' ? 'end' : 'start');
        }
        description += '. אורך הצלע '+side+' הוא '+length+' יחידות';
      }
      description += '. הקודקודים מהפינה השמאלית העליונה בכיוון השעון';
    } else if (segment) {
      for (const [px,py,qx,qy] of [segment,...extraSegments]) {
        drawing += line(X(px),Y(py),X(qx),Y(qy),'#206953',3);
      }
    }
    for (const [name, x, y] of points) {
      const caption = name + (vertexLabels ? vertexLabels[name] || '' : xy(x,y));
      const offsetX = x < 0 ? -8 : 8;
      const offsetY = y < 0 ? 17 : -7;
      drawing += dot(X(x), Y(y)) + label(X(x) + offsetX, Y(y) + offsetY, caption, 19, x < 0 ? 'end' : 'start');
      if (rectangle || plain || extraSegments.length) description += ', '+caption;
    }
    if (interiorPoint) {
      const [x,y] = interiorPoint;
      const caption='P'+xy(x,y);
      const tx=X(x)+(x<0?7:-7), ty=Y(y)+(y>0?-8:19);
      drawing+=dot(X(x),Y(y),'#183d70')+label(tx,ty,caption,15,x<0?'start':'end');
      description+='. נקודת היציאה '+caption;
    }
    return frame(400, 320, description, drawing, '', [-40, 0]);
  }
  let drawing = '';
  for (let k = -6; k <= 6; k++) {
    drawing += line(X(k), Y(-6), X(k), Y(6), '#cfdae0', 1);
    drawing += line(X(-6), Y(k), X(6), Y(k), '#cfdae0', 1);
  }
  drawing += axes;
  for (let k = -6; k <= 6; k++) {
    drawing += line(X(k), Y(0)-3, X(k), Y(0)+3, '#243d54', 1) + line(X(0)-3, Y(k), X(0)+3, Y(k), '#243d54', 1);
    if (k && k % 2 === 0) drawing += label(X(k), Y(0)+14, fmt(k*scale), 11) + label(X(0)-5, Y(k)+4, fmt(k*scale), 11, 'end');
  }
  drawing += label(X(0)-5, Y(0)+13, '0', 11, 'end');
  for (const [name, x, y] of points) drawing += dot(X(x), Y(y)) + label(X(x)+7, Y(y)-7, name, 15, 'start');
  if (interactive) drawing += '<g id="placed-point" aria-hidden="true"></g>';
  return frame(320, 320, description, drawing, interactive ? 'data-board="1"' : '');
}
// Angles are measured counterclockwise from the rightward horizontal ray.
function angles(rays, arcs, {vertex = 'O', rotation = 0, arcNames = [], description = 'סרטוט זוויות', center = [194, 143]} = {}) {
  const [cx, cy] = center;
  function at(degree, radius) {
    const rad = (degree + rotation) * Math.PI / 180;
    return [cx + radius * Math.cos(rad), cy - radius * Math.sin(rad)];
  }
  const corners=[[cx,cy+17], ...rays.map(([name,degree])=>at(degree,name?119:102))];
  const directions=rays.map(([,degree])=>{
    const rad=(degree+rotation)*Math.PI/180;
    return [Math.cos(rad),-Math.sin(rad)];
  });
  const marks=[];
  let drawing = '', curves = '', captions = '', key = '';
  arcs.forEach(([from,to,mark,radius],i)=>{
    radius ??= i===0?46:68;
    const color=['#11695e','#793c86','#94450d'][i];
    const [x1,y1]=at(from,radius), [x2,y2]=at(to,radius);
    const arc=' A'+radius+' '+radius+' 0 '+(to-from>180?1:0)+' 0 '+x2+' '+y2;
    drawing+='<path d="M'+cx+' '+cy+' L'+x1+' '+y1+arc+' Z" fill="'+color+'" fill-opacity=".075"/>';
    curves+='<path class="angle-arc" d="M'+x1+' '+y1+arc+'" fill="none" stroke="'+color+'" stroke-width="2.8"/>';
    for(let j=0;j<=8;j++) corners.push(at(from+(to-from)*j/8,radius));
    // Place the label near its arc, inside the sector and clear of any bisector.
    const halfWidth=mark.length*4.5+1;
    let best=-Infinity, position;
    for(const fraction of [.5,.4,.6,.3,.7,.24,.76]) for(const distance of [radius-14,radius+15]) {
      const [x,y]=at(from+(to-from)*fraction,distance);
      let clearance=30;
      for(const [dx,dy] of directions) {
        if((x-cx)*dx+(y-cy)*dy<=0) continue;
        const gap=Math.abs((x-cx)*dy-(y-cy)*dx)-halfWidth*Math.abs(dy)-9*Math.abs(dx);
        clearance=Math.min(clearance,gap);
      }
      for(const other of marks) clearance=Math.min(clearance,Math.max(Math.abs(x-other.x)-other.halfWidth-halfWidth,Math.abs(y-other.y)-18));
      const score=Math.min(clearance,8)-Math.abs(fraction-.5)*4-(distance>radius ? 0.5 : 0);
      if(score>best){best=score;position=[x,y];}
    }
    const [x,y]=position;
    marks.push({x,y,halfWidth});
    corners.push([x-halfWidth,y-10],[x+halfWidth,y+10]);
    captions+='<text x="'+x+'" y="'+(y+5)+'" text-anchor="middle" font-size="16" font-weight="700" style="fill:'+color+';paint-order:stroke;stroke:#fffdf5;stroke-width:2">'+mark+'</text>';
    if(arcNames[i]){
      key+='<span style="color:'+color+'">'+math('∡'+arcNames[i]+' = '+mark)+'</span>';
      description+='. הקשת של ∡'+arcNames[i]+' מסומנת '+mark;
    }
  });
  for (const [name, degree, dashed] of rays) {
    const [x,y] = at(degree, 102), [tx,ty] = at(degree, 119);
    drawing += line(cx,cy,x,y,'#243d54',2.3, dashed ? 'stroke-dasharray="5 4"' : '');
    if (name) drawing += label(tx,ty+5,name,15);
  }
  drawing += curves + captions + dot(cx, cy, '#243d54', 2.8);
  if (vertex) {
    // Keep the vertex letter between rays, even when the whole diagram is rotated.
    const candidates=Array.from({length:16},(_,i)=>at(i*22.5-45,17));
    const clearance=([x,y])=>Math.min(...directions.map(([dx,dy])=>{
      const along=(x-cx)*dx+(y-cy)*dy;
      return along>0?Math.abs((x-cx)*dy-(y-cy)*dx):17;
    }));
    const [tx,ty]=candidates.reduce((best,p)=>clearance(p)>clearance(best)+0.1?p:best);
    drawing+=label(tx,ty+5,vertex,15);
    corners.push([tx-7,ty-8],[tx+7,ty+8]);
  }
  const xs=corners.map(([x])=>x), ys=corners.map(([,y])=>y);
  const left=Math.min(...xs), right=Math.max(...xs), top=Math.min(...ys)-20;
  const width=Math.max(275,right-left+52), height=Math.max(115,Math.max(...ys)-top+22);
  return frame(width,height,description,drawing,'',[(left+right-width)/2,top])+
    (key?'<div class="angle-key" dir="ltr" aria-label="סימוני הקשתות">'+key+'</div>':'');
}
