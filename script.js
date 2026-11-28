/* =====================================================
   CONFIG DES MALUS (SEULE ZONE À MODIFIER)
===================================================== */

const MALUS = [
  { label:"Aucun", weight:25, setup:s=>s.letters=[drawLetter()] },
  { label:"10s", weight:10, setup:s=>{s.letters=[drawLetter()]; s.timer=10;} },
  { label:"5s", weight:5, setup:s=>{s.letters=[drawLetter()]; s.timer=5;} },
  { label:"2", weight:20, setup:s=>{s.letters=[drawLetter()]; s.note="Nommer 2 personnages";} },
  { label:"3", weight:10, setup:s=>{s.letters=[drawLetter()]; s.note="Nommer 3 personnages";} },
  { label:"Solo", weight:10, setup:s=>{s.letters=[drawLetter()]; s.note="Un joueur au hasard joue seul";} },
  { label:"Two letter", weight:10, setup:s=>{
      const a=drawLetter(), b=pick(s.used);
      s.letters=b?[a,b]:[a];
      s.note="1 réponse par lettre (différentes)";
  }},
  { label:"End letter", weight:10, setup:s=>{
      s.letters=[drawLetter()];
      s.note="Trouver un perso qui finit par la lettre (tout manga ok)";
  }},
];

// Lettres à rendre très rares (ajoute ici celles que tu veux).
const LOW_WEIGHT_LETTERS = ["Z"];
const LOW_WEIGHT_RATIO = 0.08;

/* =====================================================
   ENGINE
===================================================== */

let state={}, timerId=null, t=0;

const $=id=>document.getElementById(id);
const DANGER_CLASSES = ["danger-0","danger-1","danger-2","danger-3","danger-4","danger-5"];

function getDangerStage(){
  const streak = Math.max(0, state.round - 1);
  if(streak >= 16) return 5;
  if(streak >= 12) return 4;
  if(streak >= 8) return 3;
  if(streak >= 5) return 2;
  if(streak >= 2) return 1;
  return 0;
}

function syncDangerBackdrop(){
  const stage = getDangerStage();
  document.body.classList.remove(...DANGER_CLASSES);
  document.body.classList.add(DANGER_CLASSES[stage]);
}

function reset(){
  stopTimer();
  state={round:0,remaining:alphabet(),used:[],letters:[],note:"",timer:0,currentMalus:null};
  syncDangerBackdrop();

  $("start").classList.remove("hidden");
  $("game").classList.add("hidden");
  $("end").classList.add("hidden");
}

function startGame(){
  $("start").classList.add("hidden");
  $("end").classList.add("hidden");
  $("game").classList.remove("hidden");
  nextRound();
}

function nextRound(){
  stopTimer();
  if(!state.remaining.length) return endGame();

  state.round++;
  state.note="";
  state.timer=0;

  const malus = (state.round===1) ? MALUS[0] : pickWeighted(MALUS);
  state.currentMalus = malus;
  malus.setup(state);

  render();
}

function endGame(){
  stopTimer();
  $("game").classList.add("hidden");
  $("end").classList.remove("hidden");
  $("score").textContent = state.used.length;
}

function render(){
  syncDangerBackdrop();
  $("round").textContent = "Manche " + state.round;
  $("remaining").textContent = "Restantes : " + state.remaining.length;

  $("letters").textContent = state.letters.join(" + ");
  $("malus").textContent = state.currentMalus.label;

  $("note").textContent = state.note || " ";

  $("timerBox").classList.toggle("timerBox-hidden", !state.timer);
  if(state.timer){
    $("timer").textContent = state.timer;
    $("timerBtn").textContent = "Start";
  }
}

/* TIMER */
function toggleTimer(){
  if(!state.timer) return;

  if(timerId) return stopTimer();

  t = state.timer;
  $("timer").textContent = t;
  $("timerBtn").textContent = "Pause";

  timerId = setInterval(()=>{
    t--;
    $("timer").textContent = t;
    if(t<=0){
      stopTimer();
      $("timer").textContent = "0";
      navigator.vibrate?.(200);
    }
  },1000);
}

function stopTimer(){
  clearInterval(timerId);
  timerId=null;
  if($("timerBtn")) $("timerBtn").textContent="Start";
}

/* UTILS */
function alphabet(){return Array.from({length:26},(_,i)=>String.fromCharCode(65+i))}
function letterWeight(letter){
  return LOW_WEIGHT_LETTERS.some(l=>l.toUpperCase()===letter) ? LOW_WEIGHT_RATIO : 1;
}
function drawLetter(){
  const total = state.remaining.reduce((sum, letter)=>sum + letterWeight(letter), 0);
  let r = Math.random() * total;
  let i = 0;

  for(i = 0; i < state.remaining.length; i++){
    r -= letterWeight(state.remaining[i]);
    if(r <= 0) break;
  }

  const l=state.remaining.splice(i,1)[0];
  state.used.push(l);
  return l;
}
function pick(a){return a.length?a[Math.floor(Math.random()*a.length)]:null}
function pickWeighted(list){
  const total=list.reduce((s,m)=>s+m.weight,0);
  let r=Math.random()*total;
  for(const m of list){ r-=m.weight; if(r<0) return m; }
  return list[0];
}

/* EVENTS */
$("startBtn").onclick=startGame;
$("nextBtn").onclick=nextRound;
$("resetBtn").onclick=reset;
$("restartBtn").onclick=reset;
$("timerBtn").onclick=toggleTimer;

reset();
