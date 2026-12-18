/* Original Pink West pixel artwork. Virtual logical LCD: exactly 128 x 128.
   Artwork is drawn on a 64 x 64 integer-pixel grid and expanded by 2.
   No remote assets or dependencies; the display frames can be exported to RGB565 later. */
(function(){
  'use strict';
  const art=document.createElement('canvas');art.width=art.height=64;
  const c=art.getContext('2d',{alpha:false});
  const ink='#291925',rose='#f68dbe',pink='#ffadd5',dark='#e968a6',light='#ffd2e9',bright='#fff5fa',silver='#cbbfd4';
  function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h);}
  function poly(points,color){
    c.fillStyle=color;
    for(let y=0;y<64;y++){let xs=[];const v=y+.5;
      for(let i=0;i<points.length;i++){const a=points[i],b=points[(i+1)%points.length];if((a[1]<=v&&b[1]>v)||(b[1]<=v&&a[1]>v))xs.push(a[0]+(v-a[1])*(b[0]-a[0])/(b[1]-a[1]));}
      xs.sort((a,b)=>a-b);for(let k=0;k+1<xs.length;k+=2){let x=Math.ceil(xs[k]-.5),end=Math.ceil(xs[k+1]-.5);c.fillRect(x,y,end-x,1);}
    }
  }
  function line(x,y,x2,y2,color,w=1){let dx=Math.abs(x2-x),sx=x<x2?1:-1,dy=-Math.abs(y2-y),sy=y<y2?1:-1,err=dx+dy;while(true){rect(x,y,w,w,color);if(x===x2&&y===y2)break;let e=2*err;if(e>=dy){err+=dy;x+=sx}if(e<=dx){err+=dx;y+=sy}}}
  function sparkle(x,y,color=bright){rect(x,y-2,1,5,color);rect(x-2,y,5,1,color)}
  function heart(x,y,color='#ed5595'){poly([[x,y+2],[x+2,y],[x+4,y],[x+5,y+2],[x+6,y],[x+8,y],[x+10,y+2],[x+10,y+5],[x+5,y+10],[x,y+5]],ink);poly([[x+1,y+2],[x+3,y+1],[x+5,y+3],[x+7,y+1],[x+9,y+3],[x+9,y+5],[x+5,y+9],[x+1,y+5]],color);rect(x+2,y+2,2,1,bright)}
  function draw(canvas,state='happy',tick=0){
    if(!canvas)return;const sleeping=state==='sleeping',sad=state==='sad'||state==='hungry',talking=state==='talking',surprise=state==='surprised',happy=state==='excited'||state==='fed'||state==='affection',listening=state==='listening';
    rect(0,0,64,64,'#fbb5d5');
    // Background pixel tiles and highlights, deliberately sparse for the tiny screen.
    
    sparkle(7,21,bright);sparkle(56,35,bright);
    if(!sleeping){if(happy||state==='affection')heart(52,1,'#fa589b');else if(tick%4<2)sparkle(43,6)}
    else {const z=tick%4<2?0:2;rect(49,11-z,8,1,ink);line(56,12-z,49,17-z,ink);rect(49,18-z,8,1,ink);rect(55,5-z,6,1,ink);line(60,6-z,55,9-z,ink);rect(55,9-z,6,1,ink)}
    // A single pixel-bob moves the whole character without fractional pixels.
    const bob=sleeping?1:(happy?-(tick%4<2?2:0):(tick%6===2?-1:0));
    const off=(pts)=>pts.map(([x,y])=>[x,y+bob]);const P=(pts,color)=>poly(off(pts),color);
    const R=(x,y,w,h,color)=>rect(x,y+bob,w,h,color);const L=(x,y,x2,y2,color,w)=>line(x,y+bob,x2,y2+bob,color,w);
    rect(17,60,31,2,'#cf79a6');rect(20,59,25,1,'#dd86af');
    // Body, arms, boots.
    P([[24,36],[40,36],[42,39],[47,40],[51,37],[54,40],[52,46],[47,49],[43,48],[42,53],[44,56],[44,60],[34,60],[33,57],[29,57],[28,60],[18,60],[18,56],[20,53],[19,48],[15,49],[11,45],[10,41],[13,38],[19,42]],ink);
    P([[24,39],[39,39],[42,42],[48,43],[51,40],[52,42],[50,45],[47,47],[42,46],[40,52],[42,57],[42,58],[36,58],[35,55],[28,55],[27,58],[20,58],[20,56],[22,52],[21,46],[16,47],[13,43],[13,41],[19,45]],rose);
    P([[27,43],[38,43],[39,52],[36,54],[28,54],[24,51]],pink);R(22,57,5,1,light);R(37,57,4,1,light);
    // Chunky asymmetrical star/fox silhouette.
    P([[13,25],[15,17],[21,7],[23,3],[26,5],[29,15],[31,20],[37,20],[41,15],[48,12],[52,12],[56,16],[56,19],[51,23],[51,27],[55,29],[56,34],[52,35],[54,39],[49,40],[47,44],[39,46],[22,46],[15,42],[10,42],[12,38],[7,37],[9,32],[13,29]],ink);
    P([[16,25],[17,18],[22,10],[24,6],[26,10],[28,18],[30,22],[38,22],[43,17],[49,14],[52,14],[54,17],[54,18],[49,21],[48,27],[53,30],[54,33],[48,34],[51,38],[46,38],[45,42],[38,44],[23,44],[16,40],[13,40],[15,37],[10,36],[12,33],[16,30]],pink);
    P([[17,25],[19,18],[23,11],[25,13],[27,21],[24,21],[20,25]],dark);
    P([[44,19],[49,15],[52,15],[52,17],[46,23]],dark);
    P([[11,34],[16,31],[18,34],[14,36]],light);P([[51,30],[53,32],[50,33]],rose);
    P([[18,40],[24,43],[38,43],[45,40],[43,42],[38,44],[23,44]],dark);
    // Sunglasses remain the signature in each expression.
    if(sleeping){P([[15,29],[29,29],[27,32],[18,32]],ink);P([[35,29],[49,29],[46,32],[37,32]],ink);R(29,29,6,1,ink);R(19,30,5,1,silver);R(40,30,5,1,silver)}
    else {
      P([[14,27],[30,27],[31,29],[34,29],[35,27],[51,27],[51,30],[48,35],[37,35],[34,32],[30,32],[27,35],[17,35],[14,31]],ink);
      R(16,28,13,1,'#463341');R(36,28,13,1,'#463341');R(30,29,5,2,ink);
      R(18,29,2,2,bright);R(20,31,2,2,bright);R(22,29,2,2,bright);R(39,29,2,2,bright);R(41,31,2,2,bright);R(43,29,2,2,bright);
    }
    R(17,36,5,2,'#ef6ca7');R(43,36,5,2,'#ef6ca7');
    if(sleeping){R(30,39,4,1,ink);R(34,38,1,1,ink)}
    else if(sad){R(31,38,3,1,ink);R(29,39,2,1,ink);R(34,39,2,1,ink)}
    else if(surprise||(talking&&tick%3===1)){R(29,37,7,6,ink);R(30,38,5,4,'#e8689f');R(31,41,3,1,light)}
    else if(listening){R(30,37,5,1,ink);R(31,38,3,1,ink)}
    else {P([[27,37],[38,37],[38,39],[35,43],[31,43],[27,39]],ink);R(29,38,7,1,bright);R(31,41,4,1,'#f45b96')}
    // Silver pixel necklace and pendant, with individually highlighted links.
    const chain=[[20,44],[23,46],[26,48],[29,49],[32,50],[35,49],[38,48],[41,46],[44,44]];
    for(let i=0;i<chain.length-1;i++){let a=chain[i],b=chain[i+1];L(a[0],a[1],b[0],b[1],ink,3);L(a[0]+1,a[1]+1,b[0]+1,b[1]+1,silver,1)}
    chain.forEach(([x,y],i)=>{R(x,y,2,2,i%2?bright:silver)});
    P([[32,50],[34,50],[35,52],[37,52],[37,54],[35,55],[34,58],[32,56],[30,58],[29,55],[27,54],[28,52],[31,52]],ink);
    P([[33,51],[34,53],[36,53],[34,55],[34,56],[32,55],[30,56],[31,54],[29,53],[32,53]],bright);
    if(happy&&tick%4<2){sparkle(6,7,bright);sparkle(57,43,bright)}
    const ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=false;ctx.clearRect(0,0,canvas.width,canvas.height);ctx.drawImage(art,0,0,canvas.width,canvas.height);
  }
  window.PinkDisplay={draw,states:['happy','excited','fed','sad','hungry','sleeping','talking','surprised','listening'],exportFrame(state='happy',tick=0){const screen=document.createElement('canvas');screen.width=screen.height=128;draw(screen,state,tick);return screen.toDataURL('image/png')}};
})();
