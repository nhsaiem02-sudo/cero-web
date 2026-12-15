(() => {
  const get = s => document.querySelector(s);
  const rider = get('#traveler'), seat = get('.seat');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = t => Math.max(0, Math.min(1,t));
  const smooth = t => clamp(t)**2 * (3-2*clamp(t));
  const mix = (a,b,t) => a+(b-a)*t;
  const trail = document.createElementNS('http://www.w3.org/2000/svg','svg');
  trail.classList.add('flight-line');
  trail.setAttribute('aria-hidden','true');
  trail.innerHTML = '<path fill="none" stroke="#283956" stroke-opacity=".42" stroke-width="1.4" stroke-dasharray="3 7" stroke-linecap="round"/>';
  const wake=document.createElement('div');
  wake.className='wake';
  wake.append(trail);
  document.body.prepend(wake);
  const bar=get('#timebar');

  let w,h,points,start,finish,limit,frame,dirty=true;
  function measure(){
    w=document.documentElement.clientWidth;
    h=innerHeight;
    limit=Math.max(1,document.documentElement.scrollHeight-h);
    const mobile=w<=900;
    const bounds = selector => {
      const r=get(selector).getBoundingClientRect();
      return {top:r.top+scrollY,mid:r.top+scrollY+r.height/2,bottom:r.bottom+scrollY};
    };
    const hero=bounds('.seat'), contact=bounds('#contact');
    start=hero.mid;
    finish=mobile?contact.bottom-130:contact.mid;
    const base=Math.min(w*.21,h*.35,300);
    const side=mobile?Math.min(66,w*.16):Math.min(w*.123,200);
    const edge=mobile?side*.54:Math.max(w*.068,(w-1120)*.32);
    const right=w-edge;
    points=[];
    function add(y,x,size,angle,pose){
      points.push({y,x,size,angle,pose});
    }
    add(start,w/2,hero.bottom-hero.top,0,1);
    const intro=bounds('#intro');
    add(intro.top+15,w*.79,base,-35,1);
    add(intro.mid,mobile?right:w*.864,mobile?side:base,29,2);
    // Cross through the spaces between sections. Reserve the margins for long reads.
    const sections=[
      ['#problem',1,1,-25],['.founder-cta',-1,2,34],
      ['#services',1,2,-30],['#why-us',-1,1,24],
      ['#process',1,2,-32],['#work',-1,1,28],['#faq',1,2,-16]
    ];
    let turns=0;
    for(const [selector,dir,pose,angle] of sections){
      const section=bounds(selector);
      const y=section.top+(mobile?34:4);
      const x=dir>0?right:edge;
      const crossing=selector!=='#problem';
      const roll=selector==='#process'||selector==='.founder-cta';
      const gapSize=mobile?Math.min(w*.27,130):Math.min(182,base);
      if(crossing){
        add(y-(mobile?88:130),dir>0?edge:right,side,turns-angle,roll?3:2);
        add(y,w*.5,gapSize,turns+(roll?180:0),roll?3:4);
        if(roll) turns+=360;
      }
      add(y+(mobile?84:128),x,side,turns+angle,pose);
      if(section.mid>y+185){
        const open=selector==='#process'||selector==='.founder-cta';
        const offset=open&&!mobile?w*.14:edge;
        add(section.mid,dir>0?w-offset:offset,open&&!mobile?base*.86:side,turns-angle*.65,pose);
      }
    }
    add(contact.top,right,side,turns+32,1);
    add(finish-115,mobile?right:w*.827,mobile?78:side,turns+8,2);
    add(finish,mobile?w*.5:w*.803,mobile?168:Math.min(w*.24,300),turns,5);
    points.sort((a,b)=>a.y-b.y);
    // Smoothstep is a cubic with vertical tangents at each waypoint.
    let path='M'+points[0].x+' '+start;
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i],dy=(b.y-a.y)/3;
      path+=' C'+[a.x,a.y+dy,b.x,b.y-dy,b.x,b.y].join(' ');
    }
    trail.setAttribute('height',Math.ceil(finish));
    trail.firstChild.setAttribute('d',path);
    dirty=false;
  }

  // A single reversible path drives both the illustration and its dotted wake.
  function sample(y){
    let i=1;
    while(i<points.length-1 && points[i].y<y) i++;
    const a=points[i-1], b=points[i], t=smooth((y-a.y)/Math.max(1,b.y-a.y));
    const pose=b.pose===5?(t>.92?5:2):(t<.5?a.pose:b.pose);
    return {x:mix(a.x,b.x,t),size:mix(a.size,b.size,t),angle:mix(a.angle,b.angle,t),pose};
  }
  function paint(){
    frame=0;
    if(dirty) measure();
    const p=clamp(scrollY/limit);
    bar.style.transform='scaleX('+p+')';
    const release=reduced.matches?0:smooth((scrollY/h-.035)/.065);
    seat.style.setProperty('--release',release);
    wake.style.visibility=rider.style.visibility=release?'visible':'hidden';
    if(!release) return;
    const focus=h*(.49+.105*Math.sin(p*37));
    const flight=mix(start+scrollY*.62,scrollY+focus,smooth(scrollY/h));
    // Settle onto the sun while the contact panel is still in view.
    const distance=finish-scrollY;
    const dock=w<=900 ? smooth((h*.94-distance)/(.16*h)) : smooth((h*.78-distance)/(.23*h));
    const y=Math.min(finish,mix(flight,finish,dock));
    const {x,size,angle,pose}=sample(y);
    rider.dataset.frame=pose;
    rider.style.transform='translate('+x+'px,'+(y-scrollY)+'px) rotate('+angle+'deg) scale('+(size/240)+') translate(-50%,-50%)';
    rider.style.opacity=release;
    const bottom=y-size*.32;
    wake.style.transform='translate3d(0,'+(bottom-scrollY-300)+'px,0)';
    trail.style.transform='translate3d(0,'+(300-bottom)+'px,0)';
  }
  function update(){if(!frame) frame=requestAnimationFrame(paint)}
  function resize(){dirty=true;update()}
  addEventListener('scroll',update,{passive:true});
  addEventListener('resize',resize);
  reduced.addEventListener('change',resize);
  new ResizeObserver(resize).observe(document.body);
  paint();
})();
