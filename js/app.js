let level=0,score=0,qIndex=0,currentAnswer=0, timer=null, timeLeft=0, soundOn=true;
let totalAnswered=0, streak=0, bestStreak=0, lastSurge=0, lastWarp=0;
const TOTAL_QUESTIONS=10;
const STORAGE_KEY='math-galaxy-quest-v4';
let appState={
  bestScore:0,
  lastScore:null,
  lastPlayed:null,
  lastLevel:0,
  soundOn:true,
  theme:'nebula',
  avatar:'🧑‍🚀',
  pilotName:'Cadet Nova',
  pilotTitle:'Explorer',
  missionLog:[],
  cinematic:false,
  bestStreak:0,
  soundscape:'calm',
  fxMode:'high',
  powerMode:false,
  hudMode:'pulse'
};

let audioCtx=null;
let ambientOsc=null;
let ambientGain=null;
let missionLog=[];
let lastRankLabel='';

const startScreen=document.getElementById('startScreen');
const gameScreen=document.getElementById('gameScreen');
const endScreen=document.getElementById('endScreen');
const qEl=document.getElementById('question');
const aEl=document.getElementById('answer');
const scoreEl=document.getElementById('score');
const qIndexEl=document.getElementById('qIndex');
const timerBox=document.getElementById('timerBox');
const timerEl=document.getElementById('timer');
const feedbackEl=document.getElementById('feedback');
const progressBar=document.getElementById('progressBar');
const submitBtn=document.getElementById('submitBtn');
const keyButtons=[...document.querySelectorAll('.key')];
const sparkles=document.querySelector('.sparkles');
const saveBadge=document.getElementById('saveBadge');
const bestScoreEl=document.getElementById('bestScore');
const bestScoreStart=document.getElementById('bestScoreStart');
const lastScoreEl=document.getElementById('lastScore');
const lastPlayedEl=document.getElementById('lastPlayed');
const lastLevelEl=document.getElementById('lastLevel');
const streakEl=document.getElementById('streak');
const accuracyEl=document.getElementById('accuracy');
const boostBar=document.getElementById('boostBar');
const streakBanner=document.getElementById('streakBanner');
const opBadges=[...document.querySelectorAll('.op-badge')];
const endBadge=document.getElementById('endBadge');
const endAccuracy=document.getElementById('endAccuracy');
const endStreak=document.getElementById('endStreak');
const endLevel=document.getElementById('endLevel');
const medalScore=document.getElementById('medalScore');
const constellationStars=[...document.querySelectorAll('#constellation .star')];
const medalAccuracy=document.getElementById('medalAccuracy');
const medalStreak=document.getElementById('medalStreak');
const powerSurge=document.getElementById('powerSurge');
const dangerOverlay=document.getElementById('dangerOverlay');
const gravityWave=document.getElementById('gravityWave');
const launchOverlay=document.getElementById('launchOverlay');
const achievementToast=document.getElementById('achievementToast');
const achievementTitle=document.getElementById('achievementTitle');
const achievementText=document.getElementById('achievementText');
const comboMultiplierEl=document.getElementById('comboMultiplier');
const accuracyPanel=document.getElementById('accuracyPanel');
const statusMessage=document.getElementById('statusMessage');
const objStreak=document.getElementById('objStreak');
const objAccuracy=document.getElementById('objAccuracy');
const objScore=document.getElementById('objScore');
const chargeLevel=document.getElementById('chargeLevel');
const themeToggle=document.getElementById('themeToggle');
const cinematicToggle=document.getElementById('cinematicToggle');
const fxToggle=document.getElementById('fxToggle');
const soundscapeToggle=document.getElementById('soundscapeToggle');
const powerToggle=document.getElementById('powerToggle');
const hudToggle=document.getElementById('hudToggle');
const energyWave=document.getElementById('energyWave');
const alertFeedEl=document.getElementById('alertFeed');
const pilotAvatarDisplay=document.getElementById('pilotAvatarDisplay');
const pilotNameEl=document.getElementById('pilotName');
const pilotTitleEl=document.getElementById('pilotTitle');
const avatarGrid=document.getElementById('avatarGrid');
const missionLogEl=document.getElementById('missionLog');
const routeNodes=[...document.querySelectorAll('.route-node')];
const powerCells=[...document.querySelectorAll('.power-cell')];
const reactorFill=document.getElementById('reactorFill');
const shieldFill=document.getElementById('shieldFill');
const shieldLevel=document.getElementById('shieldLevel');
const bestAccuracyEl=document.getElementById('bestAccuracy');
const lastAccuracyEl=document.getElementById('lastAccuracy');
const bestStreakStartEl=document.getElementById('bestStreakStart');
const xpMeter=document.getElementById('xpMeter');
const focusMeter=document.getElementById('focusMeter');
const rankLabel=document.getElementById('rankLabel');
const scoreOrbValue=document.getElementById('scoreOrbValue');
const fuelGauge=document.getElementById('fuelGauge');
const signalStrength=document.getElementById('signalStrength');
const navStatus=document.getElementById('navStatus');
const syncChip=document.getElementById('syncChip');
const warpNeedle=document.getElementById('warpNeedle');
const boostButtons=[...document.querySelectorAll('.boost-btn')];
const pulseButtons=[...document.querySelectorAll('.pulse-btn, .deck-btn')];

function getAudio(){
  if(!audioCtx){audioCtx = new (window.AudioContext||window.webkitAudioContext)();}
  return audioCtx;
}

function playTone(freq, dur=0.2, type='sine', gainValue=0.14){
  if(!soundOn) return;
  const ctx = getAudio();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type=type;
  osc.frequency.value=freq;
  gain.gain.value=gainValue;
  osc.connect(gain); gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime+dur);
}
function correctSound(){playTone(880,0.12,'triangle'); playTone(1320,0.1,'sine');} 
function wrongSound(){playTone(220,0.2,'square');} 
function celebrateSound(){playTone(523,0.15,'sine'); setTimeout(()=>playTone(659,0.15,'triangle'),120); setTimeout(()=>playTone(784,0.2,'sine'),240); setTimeout(()=>playTone(988,0.2,'sine'),380);} 
function clickSound(){playTone(520,0.05,'triangle',0.1);} 
function streakSound(){playTone(740,0.1,'sine');} 
function startSound(){playTone(392,0.12,'triangle'); setTimeout(()=>playTone(588,0.12,'sine'),120);} 
function tickSound(){playTone(440,0.05,'sine',0.08);} 
function hyperSound(){playTone(260,0.1,'sawtooth'); setTimeout(()=>playTone(520,0.12,'sawtooth'),80);} 
function warpSound(){playTone(180,0.12,'sawtooth'); setTimeout(()=>playTone(360,0.12,'triangle'),100); setTimeout(()=>playTone(720,0.16,'sine'),220);} 
function shieldSound(){playTone(620,0.08,'triangle',0.12); setTimeout(()=>playTone(940,0.08,'sine',0.12),90);} 
function boostSound(){playTone(680,0.08,'sine',0.12); setTimeout(()=>playTone(980,0.08,'triangle',0.12),100);} 
function rankUpSound(){playTone(660,0.12,'sine',0.14); setTimeout(()=>playTone(990,0.12,'triangle',0.14),120);} 
function whooshSound(){playTone(320,0.08,'sawtooth',0.08); setTimeout(()=>playTone(520,0.08,'triangle',0.1),90);} 
function alertBuzz(){playTone(140,0.12,'square',0.1);} 
function powerModeSound(){playTone(180,0.12,'sawtooth',0.12); setTimeout(()=>playTone(420,0.12,'triangle',0.12),90); setTimeout(()=>playTone(720,0.12,'sine',0.14),180);} 
function pulseSound(){playTone(620,0.08,'triangle',0.12); setTimeout(()=>playTone(880,0.08,'sine',0.12),80);} 

function applySoundscape(){
  const modes={
    calm:{freq:72,gain:0.02,type:'sine',label:'Calm'},
    drive:{freq:96,gain:0.03,type:'triangle',label:'Drive'},
    storm:{freq:122,gain:0.035,type:'sawtooth',label:'Storm'}
  };
  const mode = modes[appState.soundscape] || modes.calm;
  if(soundscapeToggle){soundscapeToggle.textContent = `Soundscape: ${mode.label}`;}
  if(ambientOsc && ambientGain){
    ambientOsc.type = mode.type;
    ambientOsc.frequency.value = mode.freq;
    ambientGain.gain.value = mode.gain;
  }
}

function startAmbient(){
  if(!soundOn) return;
  const ctx = getAudio();
  if(ambientOsc) return;
  ambientOsc = ctx.createOscillator();
  ambientGain = ctx.createGain();
  ambientOsc.connect(ambientGain);
  ambientGain.connect(ctx.destination);
  ambientOsc.start();
  applySoundscape();
}
function stopAmbient(){
  if(ambientOsc){
    ambientOsc.stop();
    ambientOsc.disconnect();
    ambientGain.disconnect();
    ambientOsc=null;
    ambientGain=null;
  }
}

function lockInputs(disabled){
  submitBtn.disabled=disabled;
  aEl.disabled=disabled;
  keyButtons.forEach(btn=>btn.disabled=disabled);
}

function showAchievement(title, text){
  if(!achievementToast) return;
  achievementTitle.textContent = title;
  achievementText.textContent = text;
  achievementToast.classList.remove('show');
  void achievementToast.offsetWidth;
  achievementToast.classList.add('show');
}

function renderAvatar(){
  if(pilotAvatarDisplay){pilotAvatarDisplay.textContent=appState.avatar || '🧑‍🚀';}
  if(pilotNameEl){pilotNameEl.textContent=appState.pilotName || 'Cadet Nova';}
  if(pilotTitleEl){pilotTitleEl.textContent=appState.pilotTitle || 'Explorer';}
  if(avatarGrid){
    avatarGrid.querySelectorAll('.avatar-btn').forEach(btn=>{
      btn.classList.toggle('selected', btn.dataset.avatar===appState.avatar);
    });
  }
}

function renderMissionLog(){
  if(!missionLogEl) return;
  if(!missionLog.length){
    missionLogEl.innerHTML='<li>Awaiting first answer...</li>';
    return;
  }
  missionLogEl.innerHTML = missionLog.slice(0,5).map(entry=>{
    const cls = entry.correct ? 'good' : 'bad';
    return `<li class="${cls}">${entry.question} = ${entry.answer} ${entry.correct ? '✓' : '✕'}</li>`;
  }).join('');
}

function addMissionEntry(entry){
  missionLog.unshift(entry);
  missionLog = missionLog.slice(0,5);
  saveState({missionLog});
  renderMissionLog();
}

function triggerWarp(){
  document.body.classList.add('warp');
  warpSound();
  setTimeout(()=>document.body.classList.remove('warp'), 900);
}

function getRankLabel(scoreValue, accuracyValue, streakValue){
  if(scoreValue>=9 && accuracyValue>=90) return 'Galaxy Ace';
  if(scoreValue>=7) return 'Star Scholar';
  if(scoreValue>=5) return 'Nova Pilot';
  if(streakValue>=3) return 'Comet Cadet';
  return 'Rookie';
}

function triggerBoost(type){
  if(!type) return;
  document.body.classList.add(`boost-${type}`);
  boostSound();
  setTimeout(()=>document.body.classList.remove(`boost-${type}`), 4500);
}

function updateHUD(){
  const accuracy = totalAnswered ? Math.round((score/totalAnswered)*100) : 0;
  const multiplier = 1 + Math.floor(streak/3);
  streakEl.textContent = streak;
  accuracyEl.textContent = accuracy;
  streakBanner.textContent = `Streak x${streak}`;
  boostBar.style.width = `${Math.min(streak*20,100)}%`;
  const cellsFilled = Math.min(Math.floor(streak/2), 3);
  powerCells.forEach((cell, idx)=>{
    cell.classList.toggle('active', idx < cellsFilled);
  });
  if(cellsFilled===3 && streak!==lastWarp){
    lastWarp = streak;
    triggerWarp();
  }
  if(streak>0 && streak%5===0 && streak!==lastSurge){
    lastSurge = streak;
    if(powerSurge){powerSurge.classList.remove('active'); void powerSurge.offsetWidth; powerSurge.classList.add('active');}
    boostBar.classList.remove('surge'); void boostBar.offsetWidth; boostBar.classList.add('surge');
    hyperSound();
    document.body.classList.add('hyper-burst');
    setTimeout(()=>document.body.classList.remove('hyper-burst'), 900);
  }
  if(reactorFill){reactorFill.style.height = `${Math.min(streak*20,100)}%`;}
  if(shieldFill){shieldFill.style.height = `${accuracy}%`;}
  if(shieldLevel){shieldLevel.textContent = `${accuracy}%`;}
  if(comboMultiplierEl){comboMultiplierEl.textContent = `x${multiplier}`;}
  if(accuracyPanel){accuracyPanel.textContent = `${accuracy}%`;}
  if(chargeLevel){chargeLevel.textContent = `${Math.min(accuracy,100)}%`;}
  if(routeNodes.length){
    const answered = Math.min(totalAnswered, TOTAL_QUESTIONS);
    routeNodes.forEach((node, idx)=>{
      node.classList.toggle('active', idx < answered);
      node.classList.toggle('current', idx === answered && answered < TOTAL_QUESTIONS);
    });
  }
  if(xpMeter){xpMeter.style.width = `${Math.min((score/TOTAL_QUESTIONS)*100,100)}%`;}
  if(focusMeter){focusMeter.style.width = `${Math.min(accuracy,100)}%`;}
  const currentRank = getRankLabel(score, accuracy, streak);
  if(rankLabel){rankLabel.textContent = currentRank;}
  if(currentRank && currentRank !== lastRankLabel && lastRankLabel){rankUpSound();}
  lastRankLabel = currentRank;
  if(fuelGauge){fuelGauge.style.width = `${Math.min((score/TOTAL_QUESTIONS)*100,100)}%`;}
  if(signalStrength){signalStrength.style.width = `${Math.min(accuracy,100)}%`;}
  if(navStatus){
    if(streak>=5){navStatus.textContent='Warp-ready';}
    else if(accuracy>=80){navStatus.textContent='Locked';}
    else if(streak>=2){navStatus.textContent='Stabilizing';}
    else {navStatus.textContent='Calibrating';}
  }
  if(syncChip){
    if(streak>=5){syncChip.textContent='Hyper sync online';}
    else if(accuracy>=80){syncChip.textContent='HUD locked';}
    else if(streak>=2){syncChip.textContent='Stabilizing...';}
    else {syncChip.textContent='Synchronizing...';}
  }
  if(warpNeedle){
    const angle = Math.min(180, streak*18);
    warpNeedle.style.transform = `translate(-50%,-100%) rotate(${angle-90}deg)`;
  }
  if(statusMessage){
    if(streak>=5){statusMessage.textContent='Hyper jump ready! Keep the streak alive.';}
    else if(streak>=3){statusMessage.textContent='Reactor humming — stay focused.';}
    else {statusMessage.textContent='Engines stable. Aim for a streak.';}
  }
  if(objStreak){objStreak.classList.toggle('done', streak>=5);}
  if(objAccuracy){objAccuracy.classList.toggle('done', accuracy>=80);}
  if(objScore){objScore.classList.toggle('done', score>=9);}
  document.body.classList.toggle('scan', streak>=3);
  document.body.classList.toggle('hyper', streak>=5);
}

function setLevelUI(){
  document.querySelectorAll('.level-btn').forEach(btn=>{
    btn.classList.toggle('selected', parseInt(btn.dataset.level)===level);
  });
  document.body.classList.remove('level-0','level-1','level-2');
  document.body.classList.add(`level-${level}`);
}

function applyTheme(){
  document.body.classList.remove('theme-neon','theme-solar','theme-prism');
  if(appState.theme==='neon'){document.body.classList.add('theme-neon');}
  if(appState.theme==='solar'){document.body.classList.add('theme-solar');}
  if(appState.theme==='prism'){document.body.classList.add('theme-prism');}
  if(themeToggle){
    const label = appState.theme==='nebula' ? 'Nebula' : appState.theme==='neon' ? 'Neon' : appState.theme==='solar' ? 'Solar' : 'Prism';
    themeToggle.textContent = `Theme: ${label}`;
  }
  if(cinematicToggle){
    cinematicToggle.textContent = `Cinematic: ${appState.cinematic ? 'On' : 'Off'}`;
  }
  document.body.classList.toggle('cinematic', !!appState.cinematic);
}

function applyFXMode(){
  const low = appState.fxMode === 'low';
  document.body.classList.toggle('fx-low', low);
  if(fxToggle){fxToggle.textContent = `FX: ${low ? 'Low' : 'High'}`;}
}

function applyHudMode(){
  const mode = appState.hudMode || 'pulse';
  document.body.classList.remove('hud-pulse','hud-prism','hud-ember');
  document.body.classList.add(`hud-${mode}`);
  if(hudToggle){
    const label = mode==='pulse' ? 'Pulse' : mode==='prism' ? 'Prism' : 'Ember';
    hudToggle.textContent = `HUD: ${label}`;
  }
}

function applyPowerMode(){
  document.body.classList.toggle('power-mode', !!appState.powerMode);
  if(powerToggle){powerToggle.textContent = `Power Mode: ${appState.powerMode ? 'On' : 'Off'}`;}
}

function triggerEnergyWave(type='good'){
  if(!energyWave) return;
  energyWave.classList.remove('active','bad');
  if(type==='bad'){energyWave.classList.add('bad');}
  void energyWave.offsetWidth;
  energyWave.classList.add('active');
}

function pushAlert(text, type='good'){
  if(!alertFeedEl) return;
  const list = alertFeedEl.querySelector('ul');
  if(!list) return;
  const li = document.createElement('li');
  li.textContent = text;
  li.className = type;
  list.prepend(li);
  while(list.children.length>5){list.removeChild(list.lastChild);} 
}

function triggerPulse(type){
  if(!type) return;
  document.body.classList.remove('pulse-nova','pulse-ion','pulse-flare');
  document.body.classList.add(`pulse-${type}`);
  pulseSound();
  triggerEnergyWave('good');
  setTimeout(()=>document.body.classList.remove(`pulse-${type}`), 1200);
}

function updateStats(){
  bestScoreStart.textContent = appState.bestScore ?? '0';
  bestScoreEl.textContent = appState.bestScore ?? '0';
  lastScoreEl.textContent = appState.lastScore ?? '--';
  lastLevelEl.textContent = typeof appState.lastLevel==='number' ? appState.lastLevel : '--';
  lastPlayedEl.textContent = appState.lastPlayed ? new Date(appState.lastPlayed).toLocaleString() : '--';
  saveBadge.textContent = appState.lastPlayed ? `Saved ${new Date(appState.lastPlayed).toLocaleTimeString()}` : '';
  document.getElementById('soundToggle').textContent = `Sound: ${soundOn?'On':'Off'}`;
  applySoundscape();
  if(bestAccuracyEl){
    bestAccuracyEl.textContent = appState.bestScore ? `${Math.round((appState.bestScore/TOTAL_QUESTIONS)*100)}%` : '--';
  }
  if(lastAccuracyEl){
    lastAccuracyEl.textContent = appState.lastScore !== null ? `${Math.round((appState.lastScore/TOTAL_QUESTIONS)*100)}%` : '--';
  }
  if(bestStreakStartEl){
    bestStreakStartEl.textContent = appState.bestStreak ?? '--';
  }
  applyTheme();
  applyFXMode();
  applyHudMode();
  applyPowerMode();
  renderAvatar();
  renderMissionLog();
}

function saveState(update){
  appState={...appState, ...update};
  localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
  updateStats();
}

function loadState(){
  const raw=localStorage.getItem(STORAGE_KEY);
  if(raw){
    try{ appState={...appState, ...JSON.parse(raw)}; } catch(e){}
  }
  soundOn = appState.soundOn !== false;
  level = typeof appState.lastLevel==='number' ? appState.lastLevel : level;
  missionLog = Array.isArray(appState.missionLog) ? appState.missionLog : [];
  if(!appState.avatar){appState.avatar='🧑‍🚀';}
  if(!appState.pilotName){appState.pilotName='Cadet Nova';}
  if(!appState.pilotTitle){appState.pilotTitle='Explorer';}
  if(!appState.soundscape){appState.soundscape='calm';}
  if(!appState.fxMode){appState.fxMode='high';}
  if(typeof appState.bestStreak!=='number'){appState.bestStreak=0;}
  if(typeof appState.powerMode!=='boolean'){appState.powerMode=false;}
  if(!appState.hudMode){appState.hudMode='pulse';}
  setLevelUI();
  updateStats();
}

function randInt(min,max){return Math.floor(Math.random()*(max-min+1))+min;}
function newQuestion(){
  const ops=['+','-','×','÷'];
  let op=ops[randInt(0,3)];
  let a=randInt(1,12), b=randInt(1,12);
  if(op==='-'){ if(b>a){[a,b]=[b,a];} currentAnswer=a-b; }
  else if(op==='+'){ currentAnswer=a+b; }
  else if(op==='×'){ currentAnswer=a*b; }
  else {
    let divisor=randInt(1,12);
    let dividend=divisor*randInt(1,12);
    while(dividend>12){dividend=divisor*randInt(1,12);} 
    a=dividend; b=divisor; currentAnswer=a/b;
  }
  qEl.textContent = `${a} ${op} ${b} = ?`;
  aEl.value='';
  feedbackEl.textContent='';
  feedbackEl.className='feedback';
  if(opBadges.length){
    opBadges.forEach(badge=>badge.classList.toggle('active', badge.dataset.op===op));
  }
  updateHUD();
}

function startTimer(){
  clearInterval(timer);
  if(level===0){
    timerBox.style.display='none';
    if(dangerOverlay) dangerOverlay.classList.remove('active');
    return;
  }
  timerBox.style.display='inline-flex';
  timerBox.classList.remove('warn');
  if(dangerOverlay) dangerOverlay.classList.remove('active');
  timeLeft = level===1?20:10;
  timerEl.textContent=timeLeft;
  timer = setInterval(()=>{
    timeLeft--; timerEl.textContent=timeLeft;
    if(timeLeft<=3){
      timerBox.classList.add('warn');
      if(dangerOverlay) dangerOverlay.classList.add('active');
      if(timeLeft===3) alertBuzz();
      if(timeLeft>0) tickSound();
    }
    if(timeLeft<=0){
      clearInterval(timer);
      timerBox.classList.remove('warn');
      if(dangerOverlay) dangerOverlay.classList.remove('active');
      feedbackEl.textContent="Time's up!";
      feedbackEl.classList.add('bad');
      if(statusMessage){statusMessage.textContent='Timer expired — recalibrating.';}
      pushAlert('Timer hit zero. Auto-advance engaged.', 'bad');
      wrongSound();
      lockInputs(true);
      setTimeout(()=>{lockInputs(false); nextQuestion();},450);
    }
  },1000);
}

function nextQuestion(){
  qIndex++; if(qIndex>TOTAL_QUESTIONS){endGame(); return;}
  qIndexEl.textContent=qIndex;
  progressBar.style.width = `${((qIndex-1)/TOTAL_QUESTIONS)*100}%`;
  newQuestion();
  whooshSound();
  startTimer();
}

function startGame(){
  score=0; qIndex=0; totalAnswered=0; streak=0; bestStreak=0; lastSurge=0;
  scoreEl.textContent=0; startScreen.classList.remove('active');
  endScreen.classList.remove('active'); gameScreen.classList.add('active');
  progressBar.style.width = '0%';
  saveBadge.textContent='';
  updateHUD();
  missionLog = [];
  renderMissionLog();
  if(alertFeedEl){
    const list = alertFeedEl.querySelector('ul');
    if(list){list.innerHTML='<li>Launch sequence engaged.</li>';}
  }
  saveState({lastLevel:level, missionLog});
  lockInputs(false);
  startSound();
  startAmbient();
  if(launchOverlay){
    launchOverlay.classList.remove('active');
    void launchOverlay.offsetWidth;
    launchOverlay.classList.add('active');
  }
  nextQuestion();
}
function endGame(){
  clearInterval(timer); gameScreen.classList.remove('active'); endScreen.classList.add('active');
  progressBar.style.width = '100%';
  document.getElementById('finalScore').textContent=score;
  if(scoreOrbValue){scoreOrbValue.textContent = score;}
  const best = Math.max(score, appState.bestScore || 0);
  bestScoreEl.textContent = best;
  const accuracy = totalAnswered ? Math.round((score/totalAnswered)*100) : 0;
  endAccuracy.textContent = accuracy;
  endStreak.textContent = bestStreak;
  endLevel.textContent = level;
  if(medalScore){medalScore.classList.toggle('active', score>=8);} 
  if(medalAccuracy){medalAccuracy.classList.toggle('active', accuracy>=80);} 
  if(medalStreak){medalStreak.classList.toggle('active', bestStreak>=5);} 
  if(constellationStars.length){
    constellationStars.forEach((star, idx)=>{
      star.classList.toggle('active', idx < score);
      star.classList.remove('spark');
      if(idx < score){
        setTimeout(()=>star.classList.add('spark'), idx*60);
      }
    });
  }
  if(score>=9) endBadge.textContent='🌟 Galaxy Genius!';
  else if(score>=7) endBadge.textContent='🚀 Space Scholar!';
  else if(score>=5) endBadge.textContent='🛰️ Solid Orbit!';
  else endBadge.textContent='🌙 Keep Practicing!';
  const stamp = Date.now();
  saveBadge.textContent = `Saved ${new Date(stamp).toLocaleTimeString()}`;
  let title='Cadet';
  if(score>=9) title='Galaxy Ace';
  else if(score>=7) title='Star Scholar';
  else if(score>=5) title='Nova Pilot';
  saveState({
    bestScore:best,
    lastScore:score,
    lastPlayed:stamp,
    lastLevel:level,
    pilotTitle:title,
    bestStreak: Math.max(appState.bestStreak || 0, bestStreak)
  });
  pushAlert('Mission complete. Debriefing results.', 'good');
  celebrateSound();
  stopAmbient();
  document.body.classList.remove('hyper');
}

// avatar select
if(avatarGrid){
  avatarGrid.addEventListener('click',(e)=>{
    const btn = e.target.closest('.avatar-btn');
    if(!btn) return;
    clickSound();
    saveState({avatar: btn.dataset.avatar});
  });
}

if(boostButtons.length){
  boostButtons.forEach(btn=>{
    btn.addEventListener('click',()=>{
      clickSound();
      triggerBoost(btn.dataset.boost);
    });
  });
}

// level select
[...document.querySelectorAll('.level-btn')].forEach(btn=>{
  btn.addEventListener('click',()=>{
    clickSound();
    level=parseInt(btn.dataset.level);
    document.querySelectorAll('.level-btn').forEach(b=>b.classList.remove('selected'));
    btn.classList.add('selected');
    saveState({lastLevel:level});
  });
});

document.getElementById('startBtn').addEventListener('click',()=>{clickSound(); startGame();});
document.getElementById('playAgain').addEventListener('click',()=>{
  clickSound();
  startScreen.classList.add('active'); endScreen.classList.remove('active');
});

// keypad
keyButtons.forEach(k=>{
  k.addEventListener('click',()=>{
    clickSound();
    const act=k.dataset.action;
    if(act==='clear'){aEl.value='';return;}
    if(act==='back'){aEl.value=aEl.value.slice(0,-1);return;}
    aEl.value += k.textContent;
  });
});

// input guards
aEl.addEventListener('input',()=>{aEl.value=aEl.value.replace(/[^0-9]/g,'');});
aEl.addEventListener('keydown',(e)=>{if(e.key==='Enter'){document.getElementById('submitBtn').click();}});

submitBtn.addEventListener('click',()=>{
  const ans=parseInt(aEl.value||'0');
  totalAnswered++;
  if(ans===currentAnswer){
    score++; scoreEl.textContent=score; correctSound();
    streak++; if(streak>=3) streakSound();
    bestStreak = Math.max(bestStreak, streak);
    if(score===1){showAchievement('First Correct!', 'You opened the star map.');}
    if(score===5){showAchievement('Mid-Flight Mastery', 'Halfway to a perfect run.');}
    if(score===8){showAchievement('Elite Navigator', 'Three more for perfection.');}
    if(score===10){showAchievement('Perfect Score!', 'You completed the galaxy sweep.');}
    if(streak===5){showAchievement('Streak Commander', 'Five in a row — hyperdrive online.');}
    feedbackEl.textContent='Correct!';
    feedbackEl.classList.add('good');
    document.querySelector('.question-card').classList.remove('bad','shake');
    document.querySelector('.question-card').classList.add('good');
    if(statusMessage){statusMessage.textContent='Perfect hit! Systems stable.';}
    if(sparkles){sparkles.classList.remove('show'); void sparkles.offsetWidth; sparkles.classList.add('show');}
    progressBar.parentElement.classList.remove('flash-bad');
    progressBar.parentElement.classList.add('flash-good');
    document.body.classList.remove('combo-burst');
    void document.body.offsetWidth;
    document.body.classList.add('combo-burst');
    if(streak>=4){shieldSound();}
    triggerEnergyWave('good');
    pushAlert(`Correct hit. Streak x${streak}.`, 'good');
  }
  else {
    wrongSound();
    feedbackEl.textContent='Oops! Try the next one.';
    feedbackEl.classList.add('bad');
    streak=0;
    if(statusMessage){statusMessage.textContent='Recalibrate — next answer will lock in.';}
    document.querySelector('.question-card').classList.remove('good');
    document.querySelector('.question-card').classList.add('bad','shake');
    progressBar.parentElement.classList.remove('flash-good');
    progressBar.parentElement.classList.add('flash-bad');
    triggerEnergyWave('bad');
    if(gravityWave){gravityWave.classList.remove('active'); void gravityWave.offsetWidth; gravityWave.classList.add('active');}
    pushAlert('Answer off-target. Systems recalibrating.', 'bad');
  }
  addMissionEntry({
    question: qEl.textContent.replace(' = ?', ''),
    answer: ans,
    correct: ans===currentAnswer
  });
  updateHUD();
  lockInputs(true);
  setTimeout(()=>{
    document.querySelector('.question-card').classList.remove('good','bad','shake');
    progressBar.parentElement.classList.remove('flash-good','flash-bad');
    lockInputs(false); nextQuestion();
  },450);
});

document.getElementById('soundToggle').addEventListener('click',()=>{
  clickSound();
  soundOn=!soundOn;
  if(!soundOn){stopAmbient();}
  else{startAmbient();}
  saveState({soundOn});
});

if(soundscapeToggle){
  soundscapeToggle.addEventListener('click',()=>{
    clickSound();
    const order=['calm','drive','storm'];
    const idx=order.indexOf(appState.soundscape||'calm');
    const next=order[(idx+1)%order.length];
    saveState({soundscape:next});
    applySoundscape();
  });
}

themeToggle.addEventListener('click',()=>{
  clickSound();
  const order=['nebula','neon','solar','prism'];
  const idx=order.indexOf(appState.theme||'nebula');
  const next=order[(idx+1)%order.length];
  saveState({theme:next});
});

if(cinematicToggle){
  cinematicToggle.addEventListener('click',()=>{
    clickSound();
    saveState({cinematic: !appState.cinematic});
  });
}

if(fxToggle){
  fxToggle.addEventListener('click',()=>{
    clickSound();
    const next = appState.fxMode === 'high' ? 'low' : 'high';
    saveState({fxMode: next});
  });
}

if(powerToggle){
  powerToggle.addEventListener('click',()=>{
    clickSound();
    const next = !appState.powerMode;
    saveState({powerMode: next});
    powerModeSound();
    if(next){triggerEnergyWave('good');}
  });
}

if(hudToggle){
  hudToggle.addEventListener('click',()=>{
    clickSound();
    const order=['pulse','prism','ember'];
    const idx=order.indexOf(appState.hudMode||'pulse');
    const next=order[(idx+1)%order.length];
    saveState({hudMode: next});
  });
}

if(pulseButtons.length){
  pulseButtons.forEach(btn=>{
    btn.addEventListener('click',()=>{
      clickSound();
      triggerPulse(btn.dataset.pulse);
      pushAlert(`Pulse engaged: ${btn.dataset.pulse}.`, 'good');
    });
  });
}

// initial load
loadState();
updateHUD();
