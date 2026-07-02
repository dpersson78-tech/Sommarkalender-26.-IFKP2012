const doors = [
  {date:"3 juli", title:"🌞 Sommaren är här!", content:`<h3>Dagens utmaning</h3><p>Jonglera så många tillslag du kan på <strong>5 minuter</strong>.</p><p>Försök slå ditt eget rekord!</p>`},
  {date:"4 juli", title:"📖 Kloka ord", content:`<blockquote>"Det du gör när ingen tittar är det som gör skillnad när alla tittar."</blockquote><h3>Utmaning</h3><p>15 minuter valfri teknikträning.</p>`},
  {date:"6 juli", title:"🍦 Bad & Glass-dagen", content:`<h3>Idag gäller:</h3><ul><li>Ta ett dopp</li><li>Ät en glass</li><li>Jonglera 50 tillslag innan eller efter</li></ul>`},
  {date:"8 juli", title:"⚽ Väggpass-utmaningen", content:`<h3>Dagens uppdrag</h3><ul><li>100 passningar med höger</li><li>100 passningar med vänster</li></ul><p>Hur många klarar du i rad?</p>`},
  {date:"10 juli", title:"💬 Coachens ord", content:`<blockquote>"Små steg varje dag blir stora framsteg över tid."</blockquote><h3>Utmaning</h3><p>20 minuter promenad, jogg eller cykling.</p>`},
  {date:"12 juli", title:"🏆 Fotbollsinspiration", content:`<p>Kolla på ett klipp med fantastiska mål eller räddningar.</p><h3>Uppdrag</h3><p>Försök återskapa en fint hemma på gården!</p>`},
  {date:"14 juli", title:"⚽ Kompisutmaningen", content:`<p>Spela fotboll med en kompis, syskon eller förälder.</p><p><strong>Minst 30 minuter.</strong></p>`},
  {date:"17 juli", title:"🔥 Sista uppladdningen", content:`<ul><li>10 minuter teknik</li><li>10 minuter fys</li><li>10 minuter bollkontroll</li></ul><p><strong>Gör ditt bästa!</strong></p>`},
  {date:"19 juli", title:"🏆 VM-finalen!", content:`<h3>Finaldag!</h3><p>Titta på matchen och fundera på:</p><ul><li>Vad gör vinnarlaget bra?</li><li>Hur hjälper spelarna varandra?</li><li>Vilken spelare imponerar mest?</li></ul><h3>Grymt jobbat med kalendern!</h3><p>Nu laddar vi för en stark höst tillsammans.</p><p><strong>1, 2 IFK!</strong></p>`}
];

const overlay=document.getElementById("overlay"), popupTitle=document.getElementById("popupTitle"), popupDate=document.getElementById("popupDate"), popupContent=document.getElementById("popupContent"), closeButton=document.getElementById("closeButton"), popup=document.getElementById("popup"), calendar=document.getElementById("calendar"), calendarImage=document.getElementById("calendarImage");
const STORAGE_KEY="ifk-sommarkalender-release-2026-v1";

// Rensa bara gamla testnycklar från tidigare versioner, så release-versionen startar med stängda luckor.
[
  "ifk-sommarkalender-opened",
  "ifk-sommarkalender-opened-v304-clean",
  "ifk-sommarkalender-opened-v306",
  "ifk-sommarkalender-opened-v307",
  "ifk-sommarkalender-opened-v308",
  "ifk-sommarkalender-opened-ultimate-final-v3"
].forEach(key => {
  try { localStorage.removeItem(key); } catch(e) {}
});

let openedDoors=[];
try{
  openedDoors=JSON.parse(localStorage.getItem(STORAGE_KEY)||"[]");
  if(!Array.isArray(openedDoors)) openedDoors=[];
}catch(e){
  openedDoors=[];
  localStorage.removeItem(STORAGE_KEY);
}

function saveOpened(index){
  if(!openedDoors.includes(index)){
    openedDoors.push(index);
    localStorage.setItem(STORAGE_KEY,JSON.stringify(openedDoors));
  }
}

function openDoor(index){
  const door=doors[index];
  popup.classList.toggle("final-door", index === doors.length - 1);
  popupTitle.textContent=door.title;
  popupDate.textContent=door.date;
  popupContent.innerHTML=door.content;
  overlay.classList.add("show");
  overlay.setAttribute("aria-hidden","false");
  saveOpened(index);
  document.querySelector(`[data-door-index="${index}"]`)?.classList.add("opened");

  if(index === doors.length - 1){
    setTimeout(()=>{
      launchConfetti();
      showAchievement();
    }, 650);
  }
}

function closePopup(){
  overlay.classList.remove("show");
  overlay.setAttribute("aria-hidden","true");
  popup.classList.remove("final-door");
}

closeButton.addEventListener("click",closePopup);
overlay.addEventListener("click",e=>{if(e.target===overlay)closePopup();});
document.addEventListener("keydown",e=>{if(e.key==="Escape")closePopup();});

const BASE_WIDTH=1086, BASE_HEIGHT=1448;
// Hotspots 3.0.1 – finjusterade efter kalibreringsbilden.
// De ligger lite tajtare innanför varje luckram så att hover/markering inte känns offset.
const positions=[
  // 3.0.7 – omtag av hotspot-lagret.
  // Ramarna ligger nu tydligt innanför luckornas vita/träfärgade kanter,
  // så hover- och klickytan inte ser ut att hamna utanför.
  {x:76,y:490,w:266,h:278}, {x:406,y:490,w:266,h:278}, {x:736,y:490,w:266,h:278},
  {x:76,y:835,w:266,h:272}, {x:406,y:835,w:266,h:272}, {x:736,y:835,w:266,h:272},
  {x:76,y:1166,w:266,h:248}, {x:406,y:1166,w:266,h:248}, {x:736,y:1166,w:266,h:248}
];

function createDoors(){
  document.querySelectorAll(".door").forEach(d=>d.remove());
  const scaleX=calendarImage.clientWidth/BASE_WIDTH, scaleY=calendarImage.clientHeight/BASE_HEIGHT;
  positions.forEach((p,index)=>{
    const door=document.createElement("button");
    door.type="button";
    door.className="door";
    door.dataset.doorIndex=index;
    door.setAttribute("aria-label",`Öppna lucka ${index+1}, ${doors[index].date}`);
    door.style.left=`${p.x*scaleX}px`;
    door.style.top=`${p.y*scaleY}px`;
    door.style.width=`${p.w*scaleX}px`;
    door.style.height=`${p.h*scaleY}px`;
    if(openedDoors.includes(index))door.classList.add("opened");
    door.addEventListener("click",()=>openDoor(index));
    calendar.appendChild(door);
  });
}

if(calendarImage.complete){createDoors();}else{calendarImage.addEventListener("load",createDoors);}
window.addEventListener("resize",createDoors);

function launchConfetti(){
  const colors=["#005BBB", "#FFD200", "#ffffff", "#00a6ff", "#24c263"];
  for(let i=0;i<120;i++){
    const piece=document.createElement("span");
    piece.className="confetti";
    piece.style.left=Math.random()*100+"vw";
    piece.style.background=colors[Math.floor(Math.random()*colors.length)];
    piece.style.animationDuration=(2.6+Math.random()*1.8)+"s";
    piece.style.animationDelay=(Math.random()*0.35)+"s";
    piece.style.transform=`rotate(${Math.random()*360}deg)`;
    piece.style.width=(6+Math.random()*7)+"px";
    piece.style.height=(8+Math.random()*10)+"px";
    document.body.appendChild(piece);
    setTimeout(()=>piece.remove(),5000);
  }
}

function showAchievement(){
  const old=document.querySelector(".achievement");
  if(old) old.remove();
  const box=document.createElement("div");
  box.className="achievement";
  box.innerHTML=`<div class="achievement-icon">🏆</div><div><strong>Achievement unlocked!</strong><br><span>Sommarproffset 2026</span></div>`;
  document.body.appendChild(box);
  setTimeout(()=>box.classList.add("show"),80);
  setTimeout(()=>{
    box.classList.remove("show");
    setTimeout(()=>box.remove(),400);
  },4300);
}
