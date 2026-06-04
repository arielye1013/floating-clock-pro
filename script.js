const timeEl = document.getElementById("time");
const glowEl = document.getElementById("timeGlow");
const msEl = document.getElementById("ms");
const dateEl = document.getElementById("date");
const progressEl = document.getElementById("progress");
const statusEl = document.getElementById("status");

let offset = 0;
let compact = false;

const weekdays = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];

async function syncTime(){
  try{
    statusEl.textContent = "⟳ syncing...";
    const t0 = performance.now();
    const res = await fetch("https://worldtimeapi.org/api/timezone/Asia/Taipei");
    const data = await res.json();
    const t1 = performance.now();
    const serverMs = data.unixtime * 1000;
    const localMs = Date.now();
    const latency = (t1 - t0) / 2;
    offset = serverMs - localMs + latency;
    statusEl.textContent = `✓ synced (${Math.round(offset)}ms)`;
  }catch(err){
    statusEl.textContent = "✗ sync failed";
  }
}

function updateClock(){
  const now = new Date(Date.now() + offset);

  const h = String(now.getHours()).padStart(2,"0");
  const m = String(now.getMinutes()).padStart(2,"0");
  const s = String(now.getSeconds()).padStart(2,"0");
  const ms = String(now.getMilliseconds()).padStart(3,"0");

  const timeStr = `${h}:${m}:${s}`;
  timeEl.textContent = timeStr;
  glowEl.textContent = timeStr;
  msEl.textContent = `.${ms}`;

  const yy = now.getFullYear();
  const mo = String(now.getMonth()+1).padStart(2,"0");
  const dd = String(now.getDate()).padStart(2,"0");

  dateEl.textContent = `${yy}.${mo}.${dd} ${weekdays[now.getDay()]}`;

  const secProgress = ((now.getSeconds()*1000)+now.getMilliseconds()) / 60000;
  progressEl.style.width = `${secProgress*100}%`;

  requestAnimationFrame(updateClock);
}

document.body.addEventListener("click",()=>{
  compact = !compact;
  document.body.classList.toggle("compact", compact);
});

if("serviceWorker" in navigator){
  navigator.serviceWorker.register("sw.js");
}

syncTime();
setInterval(syncTime,300000);
updateClock();
