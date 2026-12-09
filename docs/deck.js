/* Edit the section markup to revise a slide. Edit these lists to test a different story. */
(() => {
  const slides=Array.from(document.querySelectorAll('.slide'));
  const byId=new Map(slides.map(s=>[s.dataset.id,s]));
  const routes={
    thesis:slides.map(s=>s.dataset.id),
    scene:['cover','adapt','curiosity','signals','tokens','prompts','controls','refinery','recipe','evidence','company']
  };
  const summaries={
    thesis:'Start with the learning problem, then build toward the robotics product.',
    scene:'Open on the unfamiliar drawer, then unpack how the technology would handle it.'
  };
  const outline=document.getElementById('outline'),list=document.getElementById('outline-list');
  const previous=document.getElementById('prev'),next=document.getElementById('next');
  const openOutline=document.getElementById('open-outline');
  let route='thesis',id='cover';
  const pad=n=>String(n).padStart(2,'0');
  function show(){
    const [requestedRoute,requestedId]=window.location.hash.slice(1).split('/');
    route=Object.hasOwn(routes,requestedRoute)?requestedRoute:'thesis';
    id=routes[route].includes(requestedId)?requestedId:'cover';
    const order=routes[route], idx=order.indexOf(id);
    slides.forEach(s=>s.classList.toggle('active',s.dataset.id===id));
    document.getElementById('count').textContent=pad(idx+1)+' / '+pad(order.length);
    document.getElementById('chapter').textContent=byId.get(id).dataset.section.split(' · ')[0];
    document.title=byId.get(id).dataset.name+' · PSI Curiosity';
    document.querySelector('.brand').href='#'+route+'/cover';
    previous.disabled=idx===0;
    next.disabled=idx===order.length-1;
    if(outline.open)outline.close();
    window.scrollTo(0,0);
  }
  function step(delta) {
    const order=routes[route],target=order[order.indexOf(id)+delta];
    if(target)window.location.hash=route+'/'+target;
  }
  function fillOutline(selected){
    document.querySelectorAll('[data-route]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.route===selected)));
    document.getElementById('route-summary').textContent=summaries[selected];
    list.replaceChildren(...routes[selected].map((key,idx)=>{
      const li=document.createElement('li'),a=document.createElement('a'),n=document.createElement('span');
      a.href='#'+selected+'/'+key;
      if(route===selected&&id===key)a.setAttribute('aria-current','page');
      n.textContent=pad(idx+1);a.append(n,document.createTextNode(byId.get(key).dataset.name));
      a.addEventListener('click',()=>outline.close());
      li.append(a);return li;
    }));
  }
  openOutline.addEventListener('click',()=>{fillOutline(route);outline.showModal()});
  document.getElementById('close-outline').addEventListener('click',()=>outline.close());
  document.querySelectorAll('[data-route]').forEach(b=>b.addEventListener('click',()=>fillOutline(b.dataset.route)));
  outline.addEventListener('click',e=>{
    if(e.target!==outline)return;
    const r=outline.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)outline.close();
  });
  previous.addEventListener('click',()=>step(-1));next.addEventListener('click',()=>step(1));
  document.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey||outline.open)return;
    if(e.key==='o'||e.key==='O'){openOutline.click();return}
    const tag=e.target.tagName;
    if(e.key===' '&&['BUTTON','A'].includes(tag))return;
    if(['ArrowRight','PageDown',' '].includes(e.key)){e.preventDefault();step(1)}
    if(['ArrowLeft','PageUp'].includes(e.key)){e.preventDefault();step(-1)}
    if(e.key==='Home'){e.preventDefault();window.location.hash=route+'/'+routes[route][0]}
    if(e.key==='End'){e.preventDefault();window.location.hash=route+'/'+routes[route].at(-1)}
  });
  let touch=null;
  const deck=document.getElementById('deck');
  deck.addEventListener('touchstart',e=>{touch=e.touches.length===1?[e.touches[0].clientX,e.touches[0].clientY]:null},{passive:true});
  deck.addEventListener('touchcancel',()=>{touch=null});
  deck.addEventListener('touchend',e=>{
    if(!touch)return;
    const dx=e.changedTouches[0].clientX-touch[0],dy=e.changedTouches[0].clientY-touch[1];touch=null;
    if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)*2)step(dx<0?1:-1);
  },{passive:true});
  function sortForPrint(){
    routes[route].forEach(key=>deck.append(byId.get(key)));
  }
  window.addEventListener('beforeprint',sortForPrint);
  window.addEventListener('hashchange',show);show();
})();
