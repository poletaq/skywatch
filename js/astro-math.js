window.skyMath =  {
  
 horizontal(raHours, decDeg, latDeg, lonDeg, date=new Date())  {
    
 const jd = date.getTime()/86400000  +
    
 2440587.5;
    
 const t = (jd - 2451545.0)/36525;
    
 const gmst = (280.46061837  +
    
 360.98564736629*(jd-2451545)  +
    
 0.000387933*t*t - t*t*t/38710000) % 360;
    
 const lst = ((gmst  +
    
 lonDeg)%360  +
    
 360)%360;
    
 const ha = (lst - raHours*15)*Math.PI/180;
    
 const dec = decDeg*Math.PI/180;
    
 const lat = latDeg*Math.PI/180;
    
 const sinAlt = Math.sin(dec)*Math.sin(lat)  +
    
 Math.cos(dec)*Math.cos(lat)*Math.cos(ha);
    
 const alt = Math.asin(Math.max(-1,Math.min(1,sinAlt)));
    
 const east = -Math.cos(dec)*Math.sin(ha);
    
 const north = Math.sin(dec)*Math.cos(lat) - Math.cos(dec)*Math.sin(lat)*Math.cos(ha);
    
 const az = (Math.atan2(east,north)*180/Math.PI  +
    
 360)%360;
    
 return  {
      
 alt:alt*180/Math.PI,
      
 az
    };
    
  },
  
 sunAltitude(lat,lon,date=new Date())  {
    
 const jd=date.getTime()/86400000  +
    
 2440587.5,
    
 n=jd-2451545.0;
    
 const rad=Math.PI/180,
    
 norm=x=>((x%360)  +
    
 360)%360;
    
 const L=norm(280.460  +
    
 0.9856474*n),
    
 g=norm(357.528  +
    
 0.9856003*n)*rad;
    
 const lambda=(L  +
    
 1.915*Math.sin(g)  +
    
 0.020*Math.sin(2*g))*rad;
    
 const eps=(23.439-0.0000004*n)*rad;
    
 const ra=(Math.atan2(Math.cos(eps)*Math.sin(lambda),Math.cos(lambda))  +
    
 2*Math.PI)%(2*Math.PI)/rad/15;
    
 const dec=Math.asin(Math.sin(eps)*Math.sin(lambda))/rad;
    
 return this.horizontal(ra,dec,lat,lon,date).alt;
    
  },
  
 direction(az)  {
    
 return ["Північ",
    
 "Північний схід",
    
 "Схід",
    
 "Південний схід",
    
 "Південь",
    
 "Південний захід",
    
 "Захід",
    
 "Північний захід"][Math.round(az/45)%8];
    
  }
  
};
