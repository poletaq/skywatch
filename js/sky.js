const citySelect = document.getElementById("sky-city");
let cityKey = localStorage.getItem("skywatch-city") || "rivne";
if (!window.skyCities[cityKey]) cityKey = "rivne";
citySelect.value = cityKey;

let centerAz = 0;
let centerAlt = 45;
let drag = null;
let showAllConstellations = false;

const canvas = document.getElementById("sky-chart");
const ctx = canvas.getContext("2d");
const direction = window.skyMath.direction;
const radians = degrees => degrees * Math.PI / 180;

function starPosition(star, city, now = new Date()) {
  return window.skyMath.horizontal(star[1], star[2], city.lat, city.lon, now);
}

function visibleConstellations(now = new Date()) {
  const city = window.skyCities[cityKey];
  return window.skyConstellations.map(constellation => {
    const positions = constellation.stars.map(star => starPosition(star, city, now));
    const visible = positions
      .map((position, index) => ({ position, star: constellation.stars[index] }))
      .filter(item => item.position.alt > 4);

    const minimumStars = Math.max(2, Math.ceil(constellation.stars.length * 0.25));
    if (visible.length < minimumStars) return null;

    const brightest = visible.slice().sort((a, b) => a.star[3] - b.star[3])[0];
    const sinAzimuth = visible.reduce((sum, item) => sum + Math.sin(radians(item.position.az)), 0);
    const cosAzimuth = visible.reduce((sum, item) => sum + Math.cos(radians(item.position.az)), 0);
    const azimuth = (Math.atan2(sinAzimuth, cosAzimuth) * 180 / Math.PI + 360) % 360;
    const highest = Math.max(...visible.map(item => item.position.alt));

    return { constellation, positions, visible, brightest, azimuth, highest };
  }).filter(Boolean).sort((a, b) => b.highest - a.highest);
}

function project(altitude, azimuth, centerX, centerY, radius) {
  const alt = radians(altitude);
  const center = radians(centerAlt);
  const deltaAz = radians(((azimuth - centerAz + 540) % 360) - 180);
  const dot = Math.max(-1, Math.min(1,
    Math.sin(alt) * Math.sin(center) +
    Math.cos(alt) * Math.cos(center) * Math.cos(deltaAz)
  ));
  const separation = Math.acos(dot);
  if (separation > Math.PI / 2) return null;

  const bearing = Math.atan2(
    Math.cos(alt) * Math.sin(deltaAz),
    Math.sin(alt) * Math.cos(center) -
    Math.cos(alt) * Math.sin(center) * Math.cos(deltaAz)
  );
  const distance = separation / (Math.PI / 2) * radius;
  return {
    x: centerX + distance * Math.sin(bearing),
    y: centerY - distance * Math.cos(bearing)
  };
}

function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.max(1, Math.round(rect.width * dpr));
  canvas.height = Math.max(1, Math.round(rect.height * dpr));
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  drawSky();
}

function drawSky() {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (!width || !height) return;

  ctx.clearRect(0, 0, width, height);
  const background = ctx.createRadialGradient(
    width * 0.5, height * 0.45, 4,
    width * 0.5, height * 0.5, Math.max(width, height) * 0.7
  );
  background.addColorStop(0, "#142846");
  background.addColorStop(1, "#081321");
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, width, height);

  let seed = 43;
  function random() {
    seed = seed * 16807 % 2147483647;
    return (seed - 1) / 2147483646;
  }

  for (let index = 0; index < 125; index++) {
    const x = random() * width;
    const y = random() * height;
    const size = random() * 1.25 + 0.25;
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(202,220,255," + (random() * 0.37 + 0.08) + ")";
    ctx.fill();
  }

  const centerX = width / 2;
  const centerY = height / 2;
  const radius = Math.min(width, height) * 0.43;
  ctx.save();
  ctx.strokeStyle = "rgba(176,198,232,.22)";
  ctx.lineWidth = 1;

  [20, 40, 60, 80, 90].forEach(degree => {
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius * degree / 90, 0, Math.PI * 2);
    ctx.stroke();
  });

  ctx.strokeStyle = "rgba(176,198,232,.10)";
  for (let azimuth = 0; azimuth < 360; azimuth += 30) {
    const point = project(0, azimuth, centerX, centerY, radius);
    if (!point) continue;
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.lineTo(point.x, point.y);
    ctx.stroke();
  }

  ctx.fillStyle = "#b5c5de";
  ctx.font = "700 10px Manrope, sans-serif";
  ctx.textAlign = "center";
  [["ЗЕНІТ", 90], ["60°", 60], ["40°", 40], ["20°", 20]].forEach(([label, degree]) => {
    ctx.fillText(label, centerX + 5, centerY - radius * degree / 90 - 5);
  });

  const city = window.skyCities[cityKey];
  const now = new Date();
  const visible = visibleConstellations(now);
  const sunAltitude = window.skyMath.sunAltitude(city.lat, city.lon, now);
  const dark = sunAltitude <= -18;

  for (const entry of visible) {
    const constellation = entry.constellation;
    const positions = entry.positions;

    ctx.beginPath();
    ctx.strokeStyle = "rgba(157,187,255,.64)";
    ctx.lineWidth = 1.15;

    constellation.lines.forEach(([start, end]) => {
      const first = positions[start].alt > 0
        ? project(positions[start].alt, positions[start].az, centerX, centerY, radius)
        : null;
      const second = positions[end].alt > 0
        ? project(positions[end].alt, positions[end].az, centerX, centerY, radius)
        : null;
      if (first && second) {
        ctx.moveTo(first.x, first.y);
        ctx.lineTo(second.x, second.y);
      }
    });
    ctx.stroke();

    positions.forEach((position, index) => {
      if (position.alt <= 0) return;
      const star = constellation.stars[index];
      const point = project(position.alt, position.az, centerX, centerY, radius);
      if (!point) return;

      const starRadius = Math.max(1.6, 4.2 - star[3] * 0.65);
      ctx.beginPath();
      ctx.arc(point.x, point.y, starRadius, 0, Math.PI * 2);
      ctx.fillStyle = star[3] < 1.5 ? "#fff1bd" : "#dbe8ff";
      ctx.shadowBlur = star[3] < 1.5 ? 12 : 5;
      ctx.shadowColor = "#c6d8ff";
      ctx.fill();
      ctx.shadowBlur = 0;

      if (star[3] < 1.55) {
        ctx.fillStyle = "#e3eaf7";
        ctx.font = "600 10px Manrope, sans-serif";
        ctx.textAlign = "left";
        ctx.fillText(star[0], point.x + 6, point.y - 5);
      }
    });
  }

  ctx.restore();
  document.getElementById("view-label").textContent =
    direction(centerAz) + " · " + Math.round(centerAlt) + "° над горизонтом";
  document.getElementById("sky-time").textContent = city.label + " · Зараз";
  document.getElementById("sun-status").textContent = dark
    ? "Сонце нижче 18° під горизонтом: астрономічна ніч. Яскраві зорі можуть бути помітні за ясного неба."
    : "Сонце ще високо або тривають сутінки. На карті зорі показані геометрично над горизонтом; для спостереження зачекай на темряву.";

  const list = document.getElementById("visible-list");
  const toggle = document.getElementById("toggle-visible");
  const shown = showAllConstellations ? visible : visible.slice(0, 4);

  list.innerHTML = shown.map(entry => {
    const constellation = entry.constellation;
    const star = entry.brightest.star;
    const directionText = direction(entry.azimuth).toLowerCase();
    const status = dark ? "Напрямок: " : "Над горизонтом; після сутінків дивитися на ";
    return '<a class="constellation-link" href="constellation.html?id=' +
      encodeURIComponent(constellation.id) + '"><strong>' + constellation.name +
      '</strong><span>' + status + directionText + ' · висота ' +
      Math.round(entry.highest) + '°</span><small>Зоря-орієнтир: ' + star[0] +
      '</small></a>';
  }).join("");

  toggle.hidden = visible.length <= 4;
  toggle.textContent = showAllConstellations
    ? "Згорнути список"
    : "Показати всі сузір’я (" + visible.length + ")";
  toggle.setAttribute("aria-expanded", String(showAllConstellations));
  document.getElementById("sky-empty").hidden = visible.length > 0;
}

document.querySelectorAll("[data-az]").forEach(button => {
  button.addEventListener("click", () => {
    centerAz = Number(button.dataset.az);
    centerAlt = 45;
    drawSky();
  });
});

document.getElementById("toggle-visible").addEventListener("click", () => {
  showAllConstellations = !showAllConstellations;
  drawSky();
});

citySelect.addEventListener("change", () => {
  cityKey = citySelect.value;
  localStorage.setItem("skywatch-city", cityKey);
  drawSky();
});

canvas.addEventListener("pointerdown", event => {
  drag = { x: event.clientX, y: event.clientY, az: centerAz, alt: centerAlt };
  canvas.setPointerCapture(event.pointerId);
});

canvas.addEventListener("pointermove", event => {
  if (!drag) return;
  centerAz = (drag.az - (event.clientX - drag.x) / canvas.clientWidth * 180 + 360) % 360;
  centerAlt = Math.max(12, Math.min(85,
    drag.alt + (event.clientY - drag.y) / canvas.clientHeight * 90
  ));
  drawSky();
});

canvas.addEventListener("pointerup", () => { drag = null; });
canvas.addEventListener("pointercancel", () => { drag = null; });
window.addEventListener("resize", resizeCanvas);
resizeCanvas();
setInterval(drawSky, 60000);