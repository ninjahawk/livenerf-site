// hero field: one moving point per measured day, drifting toward its score; links fade in by distance
(function(){
  var c=document.getElementById('field');
  if(c){
    var ctx=c.getContext('2d'),pts=[],W,H,dpr=Math.min(2,window.devicePixelRatio||1);
    var a=JSON.parse(c.dataset.points||'[]'),b=JSON.parse(c.dataset.fable||'[]');
    function seed(){
      W=c.clientWidth;H=c.clientHeight;c.width=W*dpr;c.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);pts=[];
      var mob=W<760,top=H*(mob?0.1:0.14),span=H*(mob?0.22:0.42);
      function add(list,hue,k0){list.forEach(function(s,i){
        for(var k=0;k<k0;k++){var x=W*(0.06+0.94*i/Math.max(1,list.length-1));
          pts.push({x:x+(Math.random()-.5)*40,y:top+(1-s)/0.6*span+(Math.random()-.5)*span*.35,tx:x,ty:top+(1-s)/0.6*span+(Math.random()-.5)*span*.35,v:Math.random()*6.28,h:hue,r:k?1.1:1.8,big:!k&&i%9==0});}
      });}
      add(a,'169,158,232',W<760?2:5);add(b.map(function(s){return s;}),'240,160,124',W<760?2:4);
    }
    function frame(t){
      ctx.clearRect(0,0,W,H);
      for(var i=0;i<pts.length;i++){var p=pts[i];p.v+=0.004;p.x=p.tx+Math.cos(p.v+i)*18;p.y+=(p.ty+Math.sin(p.v*1.3+i)*14-p.y)*0.02;}
      ctx.lineWidth=0.5;
      for(i=0;i<pts.length;i+=1){for(var j=i+1;j<Math.min(pts.length,i+28);j++){var dx=pts[i].x-pts[j].x,dy=pts[i].y-pts[j].y,d=dx*dx+dy*dy;
        if(d<9000){ctx.strokeStyle='rgba('+pts[i].h+','+(0.22*(1-d/9000))+')';ctx.beginPath();ctx.moveTo(pts[i].x,pts[i].y);ctx.lineTo(pts[j].x,pts[j].y);ctx.stroke();}}}
      for(i=0;i<pts.length;i++){p=pts[i];ctx.fillStyle='rgba('+p.h+',0.85)';ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,6.28);ctx.fill();
        if(p.big){ctx.strokeStyle='rgba(255,255,255,.45)';ctx.beginPath();ctx.arc(p.x,p.y,5,0,6.28);ctx.stroke();ctx.fillStyle='#f4f1ea';ctx.beginPath();ctx.arc(p.x,p.y,2,0,6.28);ctx.fill();}}
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches)requestAnimationFrame(frame);
    }
    seed();requestAnimationFrame(frame);addEventListener('resize',function(){seed();});
  }
  var tip=document.getElementById('tip');
  document.addEventListener('mousemove',function(e){var t=e.target.getAttribute&&e.target.getAttribute('data-tip');
    if(t){tip.textContent=t;tip.style.left=(e.clientX+14)+'px';tip.style.top=(e.clientY+14)+'px';tip.style.opacity=1;}else tip.style.opacity=0;});
  var els=document.querySelectorAll('.paper .wrap>*, .glow .wrap>*, .tile');
  if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{rootMargin:'0px 0px -8% 0px'});
    els.forEach(function(el){el.classList.add('reveal');io.observe(el);});}
})();
