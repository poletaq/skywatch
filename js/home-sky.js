const city=window.skyCities[localStorage.getItem("skywatch-city")||"rivne"]||window.skyCities.rivne;

const now=new Date();

const sun=window.skyMath.sunAltitude(city.lat,city.lon,now), dark=sun<=-18;

const groups=window.skyConstellations.map(c=>  {
  
 const above=c.stars.map(s=>(  {
    
 s,p:window.skyMath.horizontal(s[1],s[2],city.lat,city.lon,now)
  })).filter(x=>x.p.alt>4);
  
 if(above.length<Math.max(2,Math.ceil(c.stars.length*.25)))return null;
  
 const top=above.slice().sort((a,b)=>a.s[3]-b.s[3])[0];
  
 const sin=above.reduce((v,x)=>v  +
  
 Math.sin(x.p.az*Math.PI/180),0),cos=above.reduce((v,x)=>v  +
  
 Math.cos(x.p.az*Math.PI/180),0);
  
 return  {
    
 c,top,az:(Math.atan2(sin,cos)*180/Math.PI  +
    
 360)%360,alt:Math.max(...above.map(x=>x.p.alt))
  };
  
}).filter(Boolean).sort((a,b)=>b.alt-a.alt).slice(0,3);

const dirs=["Північ",

"Північний схід",

"Схід",

"Південний схід",

"Південь",

"Південний захід",

"Захід",

"Північний захід"];

const host=document.getElementById("home-sky-list");

document.getElementById("home-sky-label").textContent=dark?"Нічне небо над "  +

city.label:"Зорі геометрично над горизонтом · "  +

city.label;

host.innerHTML=groups.length?groups.map(x=>'<div class="home-sky-item"><strong>'  +

x.c.name  +

'</strong><span>'  +

dirs[Math.round(x.az/45)%8]  +

' · '  +

Math.round(x.alt)  +

'° над горизонтом</span></div>').join(""):'<p>Зараз із нашого навчального каталогу немає яскравих сузір’їв над горизонтом.</p>';
