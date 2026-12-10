const weatherCodes =  {
  
 0:["Ясно",
  
 "☀"],
  
 1:["Переважно ясно",
  
 "🌤"],
  
 2:["Мінлива хмарність",
  
 "⛅"],
  
 3:["Хмарно",
  
 "☁"],
  
 45:["Туман",
  
 "🌫"],
  
 48:["Паморозь і туман",
  
 "🌫"],
  
 51:["Легка мряка",
  
 "🌦"],
  
 53:["Мряка",
  
 "🌦"],
  
 55:["Сильна мряка",
  
 "🌧"],
  
 61:["Невеликий дощ",
  
 "🌦"],
  
 63:["Дощ",
  
 "🌧"],
  
 65:["Сильний дощ",
  
 "🌧"],
  
 71:["Невеликий сніг",
  
 "🌨"],
  
 73:["Сніг",
  
 "❄"],
  
 75:["Сильний сніг",
  
 "❄"],
  
 80:["Короткочасний дощ",
  
 "🌦"],
  
 81:["Злива",
  
 "🌧"],
  
 82:["Сильна злива",
  
 "🌧"],
  
 95:["Гроза",
  
 "⛈"],
  
 96:["Гроза з градом",
  
 "⛈"],
  
 99:["Сильна гроза з градом",
  
 "⛈"]
};

const $ = id => document.getElementById(id);

const citySelect = $("city-select");

const savedCity = localStorage.getItem("skywatch-city") || "rivne";

citySelect.value = window.skyCities[savedCity] ? savedCity : "rivne";

function explainPressure(value, trend)  {
  
 if (trend > 1.5) return "За останні години тиск зріс. Це один зі сигналів зміни повітряної системи; сам по собі він не гарантує ясної погоди.";
  
 if (trend < -1.5) return "За останні години тиск знизився. Погодні умови можуть змінюватися; стеж також за хмарами та опадами.";
  
 return "Тиск показує вагу повітря над поверхнею. Важливіше спостерігати за його зміною, а не лише за одним числом.";
  
}

function setMetric(id, value, max=100)  {
  
 $(id).textContent = Math.round(value);
  
 const bar = $(id  +
  
 "-meter");
  
 if (bar) bar.style.width = Math.max(3,Math.min(100,value/max*100))  +
  
 "%";
  
}

function describeHumidity(v)  {
  
 if(v < 35) return "Повітря відносно сухе. Відсоток залежить від температури: тепле повітря може містити більше пари.";
  
 if(v < 70) return "Помірна відносна вологість. Це частка від кількості пари, за якої повітря стало б насиченим.";
  
 return "Повітря близьке до насичення водяною парою. Якщо воно охолоне, може утворитися туман або хмари.";
  
}

function describeClouds(v)  {
  
 if(v < 20) return "Хмар мало: більша частина неба відкрита для сонячного світла.";
  
 if(v < 70) return "Хмари закривають частину неба. Їхня кількість може швидко змінюватися.";
  
 return "Хмарність значна: хмари закривають більшу частину неба.";
  
}

function describeWind(v)  {
  
 if(v < 10) return "Слабкий рух повітря біля поверхні. Вітер переносить тепло й водяну пару.";
  
 if(v < 30) return "Помітний рух повітря. Його швидкість і напрямок залежать від різниці тиску та місцевих умов.";
  
 return "Досить швидкий рух повітря. На відкритій місцевості він може відчуватися сильніше.";
  
}

let lastLoad=0;

async function loadWeather(key)  {
  
 lastLoad=Date.now();
  
 const city=window.skyCities[key];
  
 localStorage.setItem("skywatch-city",key);
  
 $("place").textContent=city.label;
  
 $("condition").textContent="Завантажуємо свіжі дані…";
  
 $("updated").textContent="З’єднуємося з метеомоделлю";
  
 const url="https://api.open-meteo.com/v1/forecast?latitude="  +
  
 city.lat  +
  
 "&longitude="  +
  
 city.lon  +
  
 "&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,wind_direction_10m,pressure_msl,cloud_cover,precipitation"  +
  
 "&hourly=pressure_msl&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5";
  
 try  {
    
 const response=await fetch(url,  {
      
 cache:"no-store",signal:AbortSignal.timeout(12000)
    });
    
 if(!response.ok) throw new Error("Сервіс прогнозу тимчасово не відповідає.");
    
 const data=await response.json(),
    
 c=data.current;
    
 const [label,
    
 icon]=weatherCodes[c.weather_code]||["Змішані умови",
    
 "☁"];
    
 $("temp").textContent=Math.round(c.temperature_2m)  +
    
 "°";
    
 $("condition").textContent=label;
    
 $("weather-icon").textContent=icon;
    
 $("current-extra").textContent="Відчувається як "  +
    
 Math.round(c.apparent_temperature)  +
    
 "° · вітер "  +
    
 Math.round(c.wind_speed_10m)  +
    
 " км/год · напрямок "  +
    
 window.skyMath.direction(c.wind_direction_10m).toLowerCase();
    
 $("updated").textContent="Зараз";
    
 const ix=data.hourly.time.indexOf(c.time),
    
 old=ix>=6?data.hourly.pressure_msl[ix-6]:c.pressure_msl,
    
 trend=c.pressure_msl-old;
    
 setMetric("pressure",c.pressure_msl,1050);
    
 $("pressure-explain").textContent=explainPressure(c.pressure_msl,trend);
    
 setMetric("humidity",c.relative_humidity_2m);
    
 $("humidity-explain").textContent=describeHumidity(c.relative_humidity_2m);
    
 setMetric("clouds",c.cloud_cover);
    
 $("clouds-explain").textContent=describeClouds(c.cloud_cover);
    
 setMetric("wind",c.wind_speed_10m,60);
    
 $("wind-explain").textContent=describeWind(c.wind_speed_10m);
    
 const days=["Нд",
    
 "Пн",
    
 "Вт",
    
 "Ср",
    
 "Чт",
    
 "Пт",
    
 "Сб"];
    
 $("forecast").innerHTML=data.daily.time.map((d,i)=>  {
      
 const dt=new Date(d  +
      
 "T12:00:00"), w=weatherCodes[data.daily.weather_code[i]]||["","☁"];
      
 return '<div class="forecast-day"><span>'  +
      
 (i===0?"СЬОГОДНІ":days[dt.getDay()])  +
      
 '</span><div class="icon" title="'  +
      
 w[0]  +
      
 '">'  +
      
 w[1]  +
      
 '</div><strong>'  +
      
 Math.round(data.daily.temperature_2m_max[i])  +
      
 '°</strong><small>'  +
      
 Math.round(data.daily.temperature_2m_min[i])  +
      
 '°</small></div>';
      
    }).join("");
    
 localStorage.setItem("skywatch-weather-"  +
    
 key,JSON.stringify(  {
      
 savedAt:Date.now(),data
    }));
    
  }
  
 catch(error)  {
    
 const cached=localStorage.getItem("skywatch-weather-"  +
    
 key);
    
 if(cached)  {
      
 $("condition").textContent="Немає зв’язку. Показано останні збережені дані.";
      
 $("updated").textContent="Останні збережені дані";
      
 const old=JSON.parse(cached).data,
      
 c=old.current;
      
 const [label,
      
 icon]=weatherCodes[c.weather_code]||["Хмарно",
      
 "☁"];
      
 $("temp").textContent=Math.round(c.temperature_2m)  +
      
 "°";
      
 $("weather-icon").textContent=icon;
      
 $("current-extra").textContent="Відчувається як "  +
      
 Math.round(c.apparent_temperature)  +
      
 "° · вітер "  +
      
 Math.round(c.wind_speed_10m)  +
      
 " км/год";
      
 setMetric("pressure",c.pressure_msl,1050);
      
 setMetric("humidity",c.relative_humidity_2m);
      
 setMetric("clouds",c.cloud_cover);
      
 setMetric("wind",c.wind_speed_10m,60);
      
 $("forecast").innerHTML="";
      
    }
    
 else  {
      
 $("condition").textContent=error.message==="The operation was aborted due to timeout"?"Сервіс не відповів за 12 секунд. Спробуй оновити сторінку.":"Погоду не вдалося завантажити. Перевір інтернет і спробуй ще раз.";
      
 $("updated").textContent="Немає свіжих даних";
      
    }
    
  }
  
}

citySelect.addEventListener("change",()=>loadWeather(citySelect.value));

document.addEventListener("visibilitychange",()=>  {
  
 if(!document.hidden&&Date.now()-lastLoad>180000)loadWeather(citySelect.value)
});

loadWeather(citySelect.value);
