// hero field: one moving point per measured day, drifting toward its score; links fade in by distance.
// v2.2: seeded once; resizes rescale the existing points (height-only resizes, e.g. the mobile URL bar, change nothing);
// the loop runs only while the hero is on screen and the tab is visible; time-based steps; reduced motion = one still frame.
(function(){
  var c=document.getElementById('field');
  if(c){
    var ctx=c.getContext('2d'),pts=[],W=0,H=0,BW=0,BH=0,dpr=1,raf=0,last=0,onScreen=true;
    var rm=matchMedia('(prefers-reduced-motion: reduce)');
    var a=JSON.parse(c.dataset.points||'[]'),b=JSON.parse(c.dataset.fable||'[]');
    function seed(){
      var mob=W<760,top=H*(mob?0.1:0.14),span=H*(mob?0.22:0.42);
      function add(list,hue,k0){list.forEach(function(s,i){
        for(var k=0;k<k0;k++){var x=W*(0.06+0.94*i/Math.max(1,list.length-1)),y=top+(1-s)/0.6*span+(Math.random()-.5)*span*.35;
          pts.push({x:x+(Math.random()-.5)*40,y:y+(Math.random()-.5)*20,tx:x,ty:y,v:Math.random()*6.28,h:hue,r:k?1.1:1.8,big:!k&&i%9==0});}
      });}
      add(a,'169,158,232',mob?2:5);add(b,'240,160,124',mob?2:4);
    }
    function backing(){ // canvas pixel buffer; only reallocated when it must grow/shrink, never on scroll
      dpr=Math.min(2,window.devicePixelRatio||1);
      var bw=Math.round(W*dpr),bh=Math.round(H*dpr);
      if(bw!==BW||bh!==BH){c.width=BW=bw;c.height=BH=bh;}
      ctx.setTransform(dpr,0,0,dpr,0,0);
    }
    function fit(){
      var w=c.clientWidth,h=c.clientHeight;if(!w||!h)return;
      if(!pts.length){W=w;H=h;backing();seed();draw();return;}
      if(w===W){ // height-only change (mobile URL bar, hero reflow): keep every point where it is
        if(Math.abs(h-H)>=1){H=h;backing();draw();}
        return;
      }
      var sx=w/W,sy=h/H; // real width change: rescale, never re-seed
      for(var i=0;i<pts.length;i++){var p=pts[i];p.x*=sx;p.tx*=sx;p.y*=sy;p.ty*=sy;}
      W=w;H=h;backing();draw();
    }
    function step(dt){
      var f=dt/16.667,ease=1-Math.pow(0.98,f);
      for(var i=0;i<pts.length;i++){var p=pts[i];p.v+=0.004*f;p.x=p.tx+Math.cos(p.v+i)*18;p.y+=(p.ty+Math.sin(p.v*1.3+i)*14-p.y)*ease;}
    }
    function draw(){
      ctx.clearRect(0,0,W,H);ctx.lineWidth=0.5;var i,j,p;
      for(i=0;i<pts.length;i++){for(j=i+1;j<Math.min(pts.length,i+28);j++){var dx=pts[i].x-pts[j].x,dy=pts[i].y-pts[j].y,d=dx*dx+dy*dy;
        if(d<9000){ctx.strokeStyle='rgba('+pts[i].h+','+(0.22*(1-d/9000))+')';ctx.beginPath();ctx.moveTo(pts[i].x,pts[i].y);ctx.lineTo(pts[j].x,pts[j].y);ctx.stroke();}}}
      for(i=0;i<pts.length;i++){p=pts[i];ctx.fillStyle='rgba('+p.h+',0.85)';ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,6.28);ctx.fill();
        if(p.big){ctx.strokeStyle='rgba(255,255,255,.45)';ctx.beginPath();ctx.arc(p.x,p.y,5,0,6.28);ctx.stroke();ctx.fillStyle='#f4f1ea';ctx.beginPath();ctx.arc(p.x,p.y,2,0,6.28);ctx.fill();}}
    }
    function frame(t){
      raf=0;var dt=last?Math.min(50,t-last):16.667;last=t;
      step(dt);draw();
      if(running())raf=requestAnimationFrame(frame);
    }
    function running(){return onScreen&&!document.hidden&&!rm.matches;}
    function sync(){
      if(running()){if(!raf){last=0;raf=requestAnimationFrame(frame);}}
      else if(raf){cancelAnimationFrame(raf);raf=0;}
    }
    fit();
    var pend=0;function queueFit(){if(!pend)pend=requestAnimationFrame(function(){pend=0;fit();});}
    if('ResizeObserver' in window)new ResizeObserver(queueFit).observe(c);else addEventListener('resize',queueFit);
    if('IntersectionObserver' in window)new IntersectionObserver(function(es){onScreen=es[es.length-1].isIntersecting;sync();}).observe(c);
    document.addEventListener('visibilitychange',sync);
    if(rm.addEventListener)rm.addEventListener('change',sync);
    sync();
    window.__field={pts:pts,size:function(){return [W,H,BW,BH];},running:function(){return !!raf;}}; // test hook
  }
  var tip=document.getElementById('tip');
  document.addEventListener('mousemove',function(e){var t=e.target.getAttribute&&e.target.getAttribute('data-tip');
    if(t){tip.textContent=t;tip.style.left=(e.clientX+14)+'px';tip.style.top=(e.clientY+14)+'px';tip.style.opacity=1;}else tip.style.opacity=0;});
  var els=document.querySelectorAll('.paper .wrap>*, .glow .wrap>*, .tile');
  if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{rootMargin:'0px 0px -8% 0px'});
    els.forEach(function(el){el.classList.add('reveal');io.observe(el);});}
})();
