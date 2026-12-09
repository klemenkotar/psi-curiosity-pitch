/* Editable schematic figures. All illustrations and chart traces are mockups. */
(() => {
  const ink = 'var(--diagram-ink, #354039)', quiet = 'var(--diagram-quiet, #879185)', paper = 'var(--diagram-paper, #f7f7ed)', orange = 'var(--diagram-orange, #bf461e)';
  const line = (x1,y1,x2,y2,stroke=ink,extra='') =>
    `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" ${extra}/>`;
  function path(d,stroke=ink,fill='none',width=2,extra='') {
    return `<path d="${d}" stroke="${stroke}" fill="${fill}" stroke-width="${width}" ${extra}/>`;
  }
  function arrow(x,y,dx,dy,color=orange,width=2.5) {
    const len=Math.hypot(dx,dy),ux=dx/len,uy=dy/len,ex=x+dx,ey=y+dy,head=Math.min(8,len*.34);
    return path(`M${x} ${y}l${dx} ${dy}m${-head*ux+head*.55*uy} ${-head*uy-head*.55*ux}L${ex} ${ey}l${-head*ux-head*.55*uy} ${-head*uy+head*.55*ux}`,color,'none',width);
  }
  function wrap(content,title='',vb='0 0 260 144') {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" ${title?'role="img"':'aria-hidden="true"'} stroke-linecap="round" stroke-linejoin="round">${title?`<title>${title}</title>`:''}${content}</svg>`;
  }
  function drawer(ext,mode='standard') {
    const point=(x,y,z)=>[80+x+y*.57,104-x*.14+y*.32-z];
    const face=(points,fill,stroke='#697569',style='')=>`<polygon points="${points.map(p=>point(...p).join(',')).join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="1.3" ${style}/>`;
    const front=(x1,x2,y,z1,z2,fill,edge)=>face([[x1,y,z1],[x2,y,z1],[x2,y,z2],[x1,y,z2]],fill,edge);
    const depth=mode==='depth', mask=mode==='mask', dark=depth?'#45574f':'#525d54';
    let s=face([[0,-65,0],[0,0,0],[0,0,59],[0,-65,59]],depth?'#869d8e':'var(--metal-side, #acb4a5)');
    s+=face([[0,-65,59],[111,-65,59],[111,0,59],[0,0,59]],depth?'#c1cdbe':'var(--metal-top, #d9ddcf)');
    s+=front(0,111,0,0,59,depth?'#91a693':'var(--metal-front, #bfc6b8)');
    s+=front(4,107,.5,4,54,dark,ink);
    s+=face([[5,0,9],[5,ext,9],[5,ext,47],[5,0,47]],depth?'#b7c9b9':'#a8b29f');
    s+=face([[105,0,9],[105,ext,9],[105,ext,47],[105,0,47]],'#7c897c');
    s+=face([[5,0,38],[105,0,38],[105,ext,38],[5,ext,38]],depth?'#768e80':'#737e72');
    s+=front(3,108,ext,5,49,depth?'#e6eee0':mask?'var(--mask-fill, #edaa78)':'var(--drawer-front, #d1d6c8)',mask?orange:'#657262');
    const [kx,ky]=point(57,ext,27);
    s+=`<path d="M${kx} ${ky-5} l5 2 v10 l-5 -2z" fill="#a34b28"/><ellipse cx="${kx+5}" cy="${ky+2}" rx="5.3" ry="6.1" fill="${depth?'#f5f6eb':'#d65b29'}" stroke="${depth?quiet:'#92401f'}" stroke-width="1.25"/>`;
    return s;
  }
  function gripper(x,y) {
    return `<g transform="translate(${x} ${y}) rotate(13)">${path('M-16 -33h32v16h-32z',ink,'#7e8c80',1.5)}${path('M-13 -17v22l7 4v-5l-3-3v-18m22 0v22l-7 4v-5l3-3v-18',ink,'#56675a',1.4)}</g>`;
  }
  function grid(x,y,w,h,step=10) {
    let marks='';
    for(let i=0;i<=w;i+=step)marks+=line(x+i,y,x+i,y+h,'var(--diagram-grid, #d3d8cb)','stroke-width=".7"');
    for(let j=0;j<=h;j+=step)marks+=line(x,y+j,x+w,y+j,'var(--diagram-grid, #d3d8cb)','stroke-width=".7"');
    return marks;
  }
  const baseGrid=grid(20,12,220,120,12);
  const images={
    box:()=>wrap(
      path('M64 49l80-17 52 18-82 20z',ink,'var(--metal-top, #d9ddcf)',1.5)
      +path('M64 49l50 21v42L64 91z',ink,'var(--metal-side, #acb4a5)',1.5)
      +path('M114 70l82-20v42l-82 20z',ink,'var(--drawer-front, #d1d6c8)',1.5)
      +path('M65 56l49 21 81-21',ink,'none',1.3)
      +gripper(94,44)+arrow(42,75,22,-6),
      'An arm approaching the edge of a closed tabletop box'),
    rgb:()=>wrap(drawer(25),'Schematic image of the open drawer'),
    flow:()=>{let v=baseGrid;for(let x=49;x<213;x+=25)for(let y=34;y<120;y+=22){const moving=x>85&&x<185&&y>58;v+=arrow(x,y,moving?14:3,moving?6:1,moving?orange:quiet,moving?2:1.4)}return wrap(v,'Sparse vectors showing the drawer moving outward')},
    depth:()=>wrap(drawer(25,'depth'),'Relative-depth rendering with the front face nearest'),
    mask:()=>wrap(drawer(25,'mask'),'Segmentation rendering with the drawer face highlighted'),
    action:()=>wrap(baseGrid+path('M25 103h42q8 0 11-7l15-45q3-8 12-8h42q7 0 12 9l18 30q3 6 12 6h44',orange,'none',3)+path('M25 112h80q10 0 16-6l22-21q4-4 10-4h78',ink,'none',2),'Schematic action-token trajectory'),
    predict:()=>wrap(drawer(30)+arrow(173,98,32,12),'Predicted outward motion of the drawer'),
    act:()=>wrap(drawer(13)+gripper(164,77)+arrow(216,42,-28,10),'Gripper approaching the handle'),
    progress:()=>wrap(drawer(21)+line(68,123,210,123,quiet,'stroke-width="1.6"')+line(68,123,147,123,orange,'stroke-width="3"')+path('M68 119v8m142-8v8',quiet)+`<circle cx="147" cy="123" r="4" fill="${orange}"/>`,'Current drawer travel relative to a target'),
    'local-flow':()=>wrap(drawer(23)+path('M136 73h32v29h-32z',orange,'#f0c6a345',1.5,'stroke-dasharray="4 3"')+arrow(149,87,44,14),'Local outward motion vector over the knob'),
    'local-mask':()=>wrap(drawer(23,'mask')+arrow(171,93,31,10),'A masked drawer face with an outward motion cue'),
    'local-depth':()=>wrap(drawer(23,'depth')+path('M121 77l20-3v16l-20 3z',orange,'#fafbed',1.8)+arrow(147,78,26,-19,orange,1.5),'A local target-depth patch on the drawer face'),
    rail:()=>wrap(baseGrid+drawer(38)+path('M45 99l74 23m48-53 65 21',quiet,'none',1.3,'stroke-dasharray="4 4"')+arrow(123,103,76,25)+path('M123 99v9m76 16v8',orange,'none',1.4),'A fitted rail axis constrains the direction of travel'),
    holding:()=>wrap(drawer(36)+gripper(167,80),'The robot holds the partly open drawer'),
    returning:()=>wrap(drawer(12)+arrow(195,106,-41,-15)+gripper(196,60),'The gripper lets go and the drawer moves inward'),
    replan:()=>wrap(drawer(40)+gripper(169,83)+arrow(175,99,27,10),'The robot maintains its grasp against the spring')
  };
  function lesson(kind) {
    let s='';
    if(kind==='imitate'){
      s=path('M6 14h47v33H6z',quiet)+path('M17 23h47v33H17z',quiet,paper)+path('M28 32h47v33H28z',ink,paper)+path('M42 54l8-9 6 4 6-8',orange,'none',2.5);
    }else if(kind==='verify'){
      s=path('M12 10h48l11 11v43H12z',ink,paper)+path('M60 10v12h11M24 29h16m-16 8h12',quiet)+path('M35 48l7 7 15-19',orange,'none',3);
    }else{
      s=path('M10 38h20m0 0 18-18h22m-40 18 18 18h22',ink,'none',2)+`<circle cx="10" cy="38" r="5" fill="${paper}" stroke="${ink}" stroke-width="2"/><circle cx="70" cy="20" r="6" fill="${paper}" stroke="${ink}" stroke-width="2"/><circle cx="70" cy="56" r="6" fill="${orange}"/>`;
    }
    return wrap(s,'','0 0 88 76');
  }
  document.querySelectorAll('[data-art]').forEach(node=>{
    const name=node.dataset.art;
    node.innerHTML=images[name]?images[name]():lesson(name);
  });
  // Fixed-set RGB CE and IntPhys2 pair accuracy for the five 8B training snapshots.
  // Mock panels share the decreasing CE direction and carry no checkpoint observations.
  const snapshots = [
    {name:'4k context, 700k steps', ce:5.3064464, accuracy:63.5714},
    {name:'32k context, 750k steps', ce:5.1412109, accuracy:72.1429},
    {name:'128k context, 752k steps', ce:5.1558876, accuracy:67.1429},
    {name:'128k context, 754.5k steps', ce:5.1560215, accuracy:66.4286},
    {name:'v5, 1.3M steps', ce:5.3083623, accuracy:63.3333}
  ];
  const scales = {
    physics: {ticks:[55,65,75], label:'IntPhys2 measured pair accuracy, percent'},
    flow: {ticks:[0,2,4,6], label:'Flow endpoint error in pixels, schematic', falling:true},
    depth: {ticks:[0,0.1,0.2,0.3], label:'Absolute relative depth error, schematic', falling:true},
    segment: {ticks:[0,0.5,1], label:'Segmentation mean intersection over union, schematic', falling:false}
  };
  function scalingPlot(metric) {
    const spec = scales[metric], ticks = spec.ticks;
    const left = 39, right = 232, top = 16, bottom = 108;
    const y = value => bottom - (value - ticks[0]) / (ticks.at(-1) - ticks[0]) * (bottom - top);
    const x = ce => left + (5.34 - ce) / (5.34 - 5.11) * (right - left);
    const gridLines = ticks.map(value => line(left,y(value),right,y(value),'var(--plot-grid,#c8cfc2)','stroke-width=".85"')
      + `<text class="axis-tick" x="${left-6}" y="${y(value)+4}" text-anchor="end">${value}</text>`).join('');
    const axes = path(`M${left} ${top}V${bottom}H${right}`,quiet,'none',1.4);
    let marks;
    if (metric === 'physics') {
      marks = snapshots.map(sample =>
        `<circle cx="${x(sample.ce)}" cy="${y(sample.accuracy)}" r="3.2" fill="${orange}" stroke="var(--soft)" stroke-width="0.9"><title>8B, ${sample.name}: CE ${sample.ce.toFixed(4)}, pair accuracy ${sample.accuracy.toFixed(2)}%</title></circle>`
      ).join('');
    } else {
      const trend = spec.falling ? 'M50 27C112 46 171 78 224 89' : 'M50 89C108 78 164 42 224 27';
      marks = path(trend,orange,'none',2.2,'stroke-dasharray="5 5"');
    }
    return wrap(gridLines+axes+marks+'<text class="axis-title" x="138" y="132" text-anchor="middle">CE loss</text>', spec.label+'; CE decreases from left to right.', '0 0 246 142');
  }
  document.querySelectorAll('[data-metric]').forEach(node => {
    node.innerHTML = scalingPlot(node.dataset.metric);
  });
})();
