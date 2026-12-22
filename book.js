'use strict';

// A spread is made from the supplied panels. The page mesh is projected in
// vertical sections so the reverse of a turning sheet carries the next print.
async function bindNovel(canvas) {
  const ctx = canvas.getContext('2d', {alpha:true});
  if (!ctx) return null;
  const w = 624, h = 912;
  const sin = Math.sin, cos = Math.cos, pi = Math.PI;
  const name=document.querySelector('.book-name').textContent.toUpperCase();
  const subtitle=[...document.querySelectorAll('.subline span')].map(line=>line.textContent);
  const spread = ['01','09','13','43','38','39'];
  const photos = await Promise.all(['11',...spread].map(async id => {
    const img = new Image();
    img.src = 'img/'+id+'.jpg';
    await img.decode();
    return img;
  }));
  await document.fonts.ready;

  function wash(brush,x,y,a,b,stops) {
    const color = brush.createLinearGradient(x,y,a,b);
    for (const [stop,value] of stops) color.addColorStop(stop,value);
    return color;
  }
  function page(img, focus, jacket = false, lettering = true) {
    const sheet = document.createElement('canvas');
    sheet.width = w;
    sheet.height = h;
    const c = sheet.getContext('2d');
    const height = img.naturalHeight * w/img.naturalWidth;
    c.fillStyle = '#090809';
    c.fillRect(0,0,w,h);
    c.drawImage(img,0,(h-height)*focus,w,height);
    if (jacket) {
      c.fillStyle = wash(c,0,0,0,h,[[0,'#000c'],[.16,'#0000'],[.33,'#04040427'],[.62,'#090809fd'],[1,'#090809']]);
      c.fillRect(0,0,w,h);
      const silver = [[0,'#a7a5a6'],[.18,'#fcf9f8'],[.29,'#aaa9ac'],[.48,'white'],[.72,'#b5b2b2'],[.9,'#fff'],[1,'#cccbca']];
      const red = [[0,'#af0f1d'],[.25,'#fe3536'],[.56,'#cd1325'],[.83,'#ff4245'],[1,'#ef142d']];
      c.textAlign = 'center';
      function type(text,font,at,ink,tracking=0) {
        c.font=font;
        c.letterSpacing=tracking+'px';
        c.fillStyle='#161316';
        c.fillText(text,330,at+3,534);
        c.fillStyle=ink;
        c.fillText(text,330,at,534);
      }
      type('НЭН   ×   БАЛАНСИТИ','600 22px Onest',58,'#fff');
      if (lettering) {
        type(name, '570 25px Onest',476,'#fff');
        type('ПЕРВЫЙ В ИСТОРИИ','700 64px "Roboto Serif"',568,wash(c,60,510,591,604,silver),.51);
        type('ПОЛЕЗНЫЙ','700 114px "Roboto Serif"',690,wash(c,68,580,570,693,red),.91);
        type('ГРАФИЧЕСКИЙ РОМАН','700 57px "Roboto Serif"',764,wash(c,47,728,580,784,silver),.46);
        type(subtitle[0],'440 25px Onest',836,'#efeded');
        type(subtitle[1],'440 25px Onest',870,'#efeded');
      }
      c.fillStyle=wash(c,0,0,60,0,[[0,'#070405e0'],[.07,'#ffffff50'],[.19,'#fff1'],[.31,'#0003'],[.49,'#000a'],[.55,'#ffffff45'],[.8,'#fff0']]);
      c.fillRect(0,0,65,h);
      c.strokeStyle='#e2d6c477';
      c.lineWidth=2;
      c.strokeRect(1,1,w-2,h-2);
    } else {
      c.strokeStyle='#fffbea9e';
      c.lineWidth=1.5;
      c.strokeRect(.75,.75,w-1.5,h-1.5);
    }
    return sheet;
  }
  const pages=photos.map((img,i)=>page(img,[.1,.29,.45,.28,.36,.19,.28][i],i===0));

  const bare = page(photos[0],.1,true,false);

  // Edge of the page block, hard boards, headband and a woven bookmark.
  function block(side,depth) {
    ctx.save();
    ctx.scale(side,1);
    ctx.shadowColor='#000d'; ctx.shadowBlur=28; ctx.shadowOffsetY=26;
    ctx.fillStyle='#4f1014';
    ctx.fillRect(-6,-h/2+12,w+22,h+36);
    ctx.shadowColor='transparent';
    ctx.fillStyle='#251919';
    ctx.fillRect(-4,-h/2+9,w+19,h+34);
    ctx.fillStyle='#ae8b74';
    ctx.fillRect(0,-h/2+8,w+5,h+29);
    for(let i=0;i<32;i++) {
      const k = (i+1)/32;
      ctx.fillStyle = ['#d7bfa2','#b49878','#e6cfaf','#f1e0bf','#ab9075'][i%5];
      ctx.fillRect(0,h/2+37-i, w+5-k*9, 1.15);
    }
    ctx.fillStyle = wash(ctx,0,0,w,0,[[0,'#090000cf'],[.04,'#2d110b85'],[.24,'#1c00000e'],[.6,'#ffefd11e'],[1,'#21090448']]);
    ctx.fillRect(0,h/2-5,w+5,43);
    ctx.fillStyle = wash(ctx,w-16,0,w+6,0,[[0,'#755538'],[.74,'#e1ba91'],[1,'#63442e']]);
    ctx.fillRect(w-16,-h/2+13,21,h+9);
    ctx.restore();
    if(side>0) {
      ctx.save();
      ctx.translate(112,h*.5+3);
      ctx.rotate(-.08-.03*depth);
      ctx.fillStyle=wash(ctx,0,0,45,0,[[0,'#49010a'],[.085,'#bf2535'],[.15,'#8e1019'],[.71,'#da1826'],[.945,'#960315'],[1,'#fd4757']]);
      ctx.beginPath();
      ctx.moveTo(0,0);ctx.lineTo(45,0);ctx.lineTo(45,119);ctx.lineTo(22,99);ctx.lineTo(0,119);ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }
  // Integrate the tangent from the gutter to the fore-edge. The leaf bends
  // behind its leading edge, while the cover rotates as a rigid plane.
  function leaf(front,back,t,board=false) {
    const still=t===0||t===1;
    const count=still ? 72 : 136;
    const flex=sin(pi*t);
    const flip = t>.5;
    const side=flip?-1:1;
    let x=0,z=0;
    const points=[];
    for (let j=0;j<=count;j++) {
      const u=j/count;
      const theta=t*pi+(board?0:(.5-u)*1.25*flex);
      if (j) {
        x+=cos(theta)*w/count;
        z+=sin(theta)*w/count;
      }
      const rise=board?0:26*(1-Math.exp(-12*u))-23*u*u;
      const zoom=1 + (z+rise)/4600;
      points.push([x*zoom + (z*.135), -h/2*zoom-z*.064-rise*.136, h*zoom,theta]);
    }
    const pic=flip?back:front;
    for (let j=0;j<count;j++) {
      const a=points[j],b=points[j+1];
      const u=j/count;
      const l=b[0]>a[0]?a:b;
      const r=l===a?b:a;
      const dw=r[0]-l[0];
      if(dw<.005) continue;
      const sx=(l===a?j:count-j-1)*w/count;
      const wide=dw+.68;
      const midHeight=(l[2]+r[2])*.5;
      ctx.save();
      ctx.transform(1,(r[1]-l[1])/dw,0,1,l[0],l[1]);
      ctx.drawImage(pic,sx,0,w/count,h,0,0,wide,midHeight);
      const shade=(board ? .21 : .73)*Math.exp(-u*17)+.18*flex*(.7+side*.24);
      const light=.075*Math.exp(-((u-.17)**2)*100)+.19*flex*Math.max(0,cos(a[3]*3.2-.85));
      ctx.fillStyle='rgba(16,6,6,'+shade+')';
      ctx.fillRect(0,0,wide,midHeight);
      if(light>.004){
        ctx.fillStyle='rgba(255,235,213,'+light+')';
        ctx.fillRect(0,0,wide,midHeight);
      }
      ctx.restore();
    }
  }
  function contactShadow(amount) {
    const reach=cos(amount*pi)*w;
    const width=140+160*sin(pi*amount);
    const min=Math.max(-w,Math.min(reach,0)-width/2);
    ctx.fillStyle=wash(ctx,min,0,min+width,0,[[0,'#0000'],[.47,'#0006'],[1,'#0000']]);
    ctx.fillRect(min,-h/2,width,h);
  }
  let previous=-1, lastInk;
  return function paintBook(progress, ink=true) {
    const n=Math.max(0,Math.min(3,progress));
    if(n===previous && ink===lastInk) return;
    lastInk=ink;
    previous=n;
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.save();
    ctx.translate(768,606);
    ctx.rotate((-.112+.048*n));
    const closed=Math.max(0,1-n);
    const scale=1+.09*closed;
    ctx.scale(scale,scale*.978);
    ctx.translate(-w/2*closed,0);
    const spreadIndex=Math.min(2,Math.floor(n));
    const t=n-spreadIndex;
    block(1,n);
    if(spreadIndex>0){
      block(-1,n);
      leaf(null,pages[spreadIndex*2-1],1);
    }
    leaf(pages[spreadIndex*2+2],null,0);
    if(t>0 && t<1) contactShadow(t);
    leaf(ink?pages[spreadIndex*2]:bare,pages[spreadIndex*2+1],t,spreadIndex===0);
    ctx.restore();
  };
}
