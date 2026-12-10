const host=document.getElementById("constellation-detail");

const id=new URLSearchParams(location.search).get("id");

const c=window.skyConstellations.find(item=>item.id===id)||window.skyConstellations[0];

const cityKey=localStorage.getItem("skywatch-city")||"rivne";

const city=window.skyCities[cityKey]||window.skyCities.rivne;

const now=new Date();

const dark=window.skyMath.sunAltitude(city.lat,city.lon,now)<=-18;

const positions=c.stars.map(s=>(  {
  
 s,p:window.skyMath.horizontal(s[1],s[2],city.lat,city.lon,now)
}));

const visible=positions.filter(x=>x.p.alt>0).sort((a,b)=>b.p.alt-a.p.alt);

const best=visible[0];

const availability=best?(dark?"Над горизонтом":"Над горизонтом, але зараз світло"):"Зараз нижче горизонту";

host.innerHTML='<div class="constellation-profile"><div class="profile-copy"><div class="eyebrow">СУЗІР’Я / '  +

c.latin.toUpperCase()  +

'</div><h1 class="page-title">'  +

c.name  +

'</h1><p class="page-lead">'  +

c.about  +

'</p><div class="detail-meta"><span>'  +

city.label  +

'</span><span>'  +

"Зараз"  +

'</span><span>'  +

availability  +

'</span>'  +

(best?'<span>Дивитися на '  +

window.skyMath.direction(best.p.az).toLowerCase()  +

'</span><span>Найвища зоря: '  +

Math.round(best.p.alt)  +

'°</span>':'')  +

'</div></div><div class="diagram-card"><canvas id="const-diagram" aria-label="Схематичне зображення сузір’я"></canvas><span>'  +

c.latin  +

'</span></div></div>'  +

'<section class="chart-panel star-section"><div class="mini-heading">ЗОРІ ЦЬОГО СУЗІР’Я</div><p class="aside-intro">Картки показують положення кожної зорі відносно горизонту в обраному місті й зараз.</p><div class="star-detail-grid">'  +

c.stars.map((s,i)=>  {
  
 const p=positions[i].p;
  
 return '<article class="star-detail-card"><strong>'  +
  
 s[0]  +
  
 '</strong><span>RA '  +
  
 s[1].toFixed(2)  +
  
 ' год · Dec '  +
  
 (s[2]>0?"+":"")  +
  
 s[2].toFixed(1)  +
  
 '°</span><small>'  +
  
 (p.alt>0?(dark?'Над горизонтом':'Над горизонтом, але ще світло')  +
  
 ' · '  +
  
 window.skyMath.direction(p.az).toLowerCase()  +
  
 ' · висота '  +
  
 Math.round(p.alt)  +
  
 '°':'Під горизонтом зараз')  +
  
 '</small></article>';
  
}).join("")  +

 '</div>'  +

 '</section>'  +

 '<div class="note-box">'  +

 '<strong>'  +

 'Як знайти його на небі'  +

 '</strong>'  +

 '<p>'  +

 'Повернись у вказаний бік і шукай найвищу зорю-орієнтир на висоті, зазначеній вище. Висота 0° — край горизонту, 90° — просто над головою. Хмари, засвітка й будівлі можуть завадити спостереженню.'  +

 '</p>'  +

 '<p>'  +

 'Це спрощена навчальна схема яскравих зір, а не повний атлас. Координати округлені.'  +

 '</p>'  +

 '</div>'
function drawConstellation()  {
  
 const canvas=document.getElementById("const-diagram"),
  
 rect=canvas.getBoundingClientRect(),
  
 dpr=window.devicePixelRatio||1;
  
 canvas.width=rect.width*dpr;
  
 canvas.height=rect.height*dpr;
  
 const ctx=canvas.getContext("2d");
  
 ctx.setTransform(dpr,0,0,dpr,0,0);
  
 const w=rect.width,
  
 h=rect.height,
  
 pad=24;
  
 const ra=c.stars.map(s=>s[1]),
  
 dec=c.stars.map(s=>s[2]);
  
 const minR=Math.min(...ra),
  
 maxR=Math.max(...ra),
  
 minD=Math.min(...dec),
  
 maxD=Math.max(...dec);
  
 const xy=c.stars.map(s=>(  {
    
 x:pad  +
    
 (s[1]-minR)/(maxR-minR||1)*(w-pad*2),y:pad  +
    
 (maxD-s[2])/(maxD-minD||1)*(h-pad*2)
  }));
  
 ctx.clearRect(0,0,w,h);
  
 ctx.strokeStyle="rgba(169,193,255,.72)";
  
 ctx.lineWidth=1.4;
  
 c.lines.forEach(([a,b])=>  {
    
 ctx.beginPath();
    ctx.moveTo(xy[a].x,xy[a].y);
    ctx.lineTo(xy[b].x,xy[b].y);
    ctx.stroke()
  });
  
 xy.forEach((p,i)=>  {
    
 ctx.beginPath();
    ctx.arc(p.x,p.y,Math.max(2,5-c.stars[i][3]),0,Math.PI*2);
    ctx.fillStyle="#fff0bd";
    ctx.shadowColor="#b8ceff";
    ctx.shadowBlur=10;
    ctx.fill();
    ctx.shadowBlur=0;
    ctx.font="600 10px Manrope, sans-serif";
    ctx.fillStyle="#dce7f7";
    ctx.fillText(c.stars[i][0],p.x  +
    
 7,p.y-7)
  });
  
}

drawConstellation();

window.addEventListener("resize",drawConstellation);
