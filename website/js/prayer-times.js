// Approximate astronomical prayer calculations for Rawalpindi, Pakistan.
// Karachi method: Fajr 18 degrees, Isha 18 degrees; Hanafi Asr shadow factor 2.
// Local civil time is Pakistan Standard Time (UTC+5). Verify against the mosque's timetable.
(function(){
const LAT=33.5651,LON=73.0169,TZ=5;
const rad=d=>d*Math.PI/180,deg=r=>r*180/Math.PI;
function norm(x){return ((x%360)+360)%360}
function sunPosition(day){const D=day-1;const g=rad(357.529+0.98560028*D),q=280.459+0.98564736*D,L=rad(norm(q+1.915*Math.sin(g)+0.020*Math.sin(2*g))),e=rad(23.439-0.00000036*D);const dec=Math.asin(Math.sin(e)*Math.sin(L));const ra=Math.atan2(Math.cos(e)*Math.sin(L),Math.cos(L));const eq=norm(deg(rad(q))-deg(ra));return {dec,eq:(eq>180?eq-360:eq)*4};}
function hourAngle(alt,dec){const c=(Math.sin(rad(alt))-Math.sin(rad(LAT))*Math.sin(dec))/(Math.cos(rad(LAT))*Math.cos(dec));if(c<-1||c>1)return null;return deg(Math.acos(c))/15;}
function calc(date){
const start=new Date(Date.UTC(date.getUTCFullYear(),0,0));const day=Math.floor((date-start)/86400000);const s=sunPosition(day);const noon=12+TZ-LON/15-s.eq/60;
const fajrHA=hourAngle(-18,s.dec),sunriseHA=hourAngle(-0.833,s.dec),sunsetHA=sunriseHA,ishaHA=hourAngle(-18,s.dec);
const asrAlt=deg(Math.atan(1/(2+Math.tan(Math.abs(rad(LAT)-s.dec)))));const asrHA=hourAngle(asrAlt,s.dec);
const fmt=t=>{if(t==null||!Number.isFinite(t))return'—';let mins=Math.round(t*60);mins=((mins%1440)+1440)%1440;const h=Math.floor(mins/60),m=mins%60;return `${String((h%12)||12).padStart(2,'0')}:${String(m).padStart(2,'0')} ${h<12?'AM':'PM'}`};
return {Fajr:fmt(noon-fajrHA),Sunrise:fmt(noon-sunriseHA),Dhuhr:fmt(noon+2/60),Asr:fmt(noon+asrHA),Maghrib:fmt(noon+sunsetHA),Isha:fmt(noon+ishaHA)};
}
function dateFromInput(v){const [y,m,d]=v.split('-').map(Number);return new Date(Date.UTC(y,m-1,d));}
function render(date,target){const times=calc(date),keys=['Fajr','Sunrise','Dhuhr','Asr','Maghrib','Isha'];target.innerHTML=keys.map((k,i)=>`<div class="prayer-tile ${k==='Maghrib'?'featured':''}"><span>${k}</span><strong>${times[k]}</strong><small>${k==='Sunrise'?'Sunrise':'Calculated time'}</small></div>`).join('');return times;}
window.MasjidPrayer={calc,render,dateFromInput};
const today=new Date();const todayUTC=new Date(Date.UTC(today.getFullYear(),today.getMonth(),today.getDate()));
const home=document.getElementById('home-prayers');if(home)render(todayUTC,home);
const input=document.getElementById('prayer-date'),daily=document.getElementById('daily-prayers'),label=document.getElementById('prayer-date-label');
if(input&&daily){const now=new Date();const initial=now.getFullYear()===2027?`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`:'2027-01-01';input.value=initial;const update=()=>{const d=dateFromInput(input.value);render(d,daily);label.textContent=d.toLocaleDateString('en-PK',{weekday:'long',year:'numeric',month:'long',day:'numeric',timeZone:'UTC'});};input.addEventListener('change',update);update();}
const ramadanInput=document.getElementById('ramadan-date'),ramadan=document.getElementById('ramadan-times');
if(ramadanInput&&ramadan){ramadanInput.value='2027-02-08';ramadanInput.addEventListener('change',()=>{const t=calc(dateFromInput(ramadanInput.value));ramadan.innerHTML=`<div class="cards"><div class="card"><span class="eyebrow">SEHRI ENDS</span><strong>${t.Fajr}</strong><p>Estimated Fajr time</p></div><div class="card"><span class="eyebrow">IFTAR</span><strong>${t.Maghrib}</strong><p>Estimated Maghrib time</p></div></div>`;});ramadanInput.dispatchEvent(new Event('change'));}
})();