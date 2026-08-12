const guessInput = document.getElementById('guessInput');
const guessBtn = document.getElementById('guessBtn');
const feedback = document.getElementById('feedback');
const attemptsEl = document.getElementById('attempts');
const historyList = document.getElementById('historyList');
const hintBtn = document.getElementById('hintBtn');
const restartBtn = document.getElementById('restartBtn');
const bestHintEl = document.getElementById('bestHint');
const toggleHistoryBtn = document.getElementById('toggleHistoryBtn');
const historyEl = document.getElementById('history');

let secretNumber = null;
let attempts = 0;
let history = [];
let hintsUsed = 0;

// Audio context for simple sound effects
const AudioCtx = window.AudioContext || window.webkitAudioContext;
const audioCtx = AudioCtx ? new AudioCtx() : null;

function rnd(min, max){ return Math.floor(Math.random()*(max-min+1))+min }

function startGame(){
  secretNumber = rnd(1,100);
  attempts = 0;
  history = [];
  hintsUsed = 0;
  guessInput.value = '';
  attemptsEl.textContent = attempts;
  historyList.innerHTML = '';
  feedback.textContent = '¡Intenta adivinar!';
  bestHintEl.textContent = '—';
  hintBtn.disabled = false;
  guessInput.focus();
  // Ensure history visible at start on larger screens; on small screens keep visible
  if (historyEl) historyEl.classList.remove('collapsed');
}

function addHistory(text){
  const li = document.createElement('li');
  li.textContent = text;
  historyList.prepend(li);
}

// Toggle history visibility for small screens
if (toggleHistoryBtn && historyEl){
  toggleHistoryBtn.addEventListener('click', ()=>{
    const isCollapsed = historyEl.classList.toggle('collapsed');
    toggleHistoryBtn.textContent = isCollapsed ? 'Mostrar' : 'Ocultar';
  });
}

function handleGuess(){
  const val = Number(guessInput.value);
  if (!val || val < 1 || val > 100){
    feedback.textContent = 'Ingresa un número entre 1 y 100';
    return;
  }

  attempts++;
  attemptsEl.textContent = attempts;
  history.push(val);
  addHistory(`Intento ${attempts}: ${val}`);

  if (val === secretNumber){
    feedback.textContent = `¡Acertaste! 🎉 Era ${secretNumber}. Intentos: ${attempts}`;
    bestHintEl.textContent = `¡Acierto!`;
    hintBtn.disabled = true;
    animateWin();
  } else if (val > secretNumber){
    feedback.textContent = 'Muy alto ↑';
    bestHintEl.textContent = `Menor que ${val}`;
    playSound('wrong');
  } else {
    feedback.textContent = 'Muy bajo ↓';
    bestHintEl.textContent = `Mayor que ${val}`;
    playSound('wrong');
  }

  guessInput.value = '';
  guessInput.focus();
}

function giveHint(){
  if (hintsUsed >= 2) return;
  hintsUsed++;
  // First hint: parity (even/odd). Second hint: within +/-10 range.
  if (hintsUsed === 1){
    const parity = (secretNumber % 2 === 0) ? 'par' : 'impar';
    feedback.textContent = `Pista: es ${parity}.`;
  } else {
    const low = Math.max(1, secretNumber - 10);
    const high = Math.min(100, secretNumber + 10);
    feedback.textContent = `Pista: está entre ${low} y ${high}.`;
  }

  if (hintsUsed >=2) hintBtn.disabled = true;
  playSound('hint');
}

function playSound(type){
  if (!audioCtx) return;
  const now = audioCtx.currentTime;
  const o = audioCtx.createOscillator();
  const g = audioCtx.createGain();
  o.connect(g); g.connect(audioCtx.destination);
  if (type === 'win'){
    o.type = 'sine'; o.frequency.setValueAtTime(440, now);
    g.gain.setValueAtTime(0.001, now);
    g.gain.exponentialRampToValueAtTime(0.25, now + 0.02);
    o.frequency.linearRampToValueAtTime(660, now + 0.18);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
    o.start(now); o.stop(now + 0.5);
  } else if (type === 'wrong'){
    o.type = 'sawtooth'; o.frequency.setValueAtTime(200, now);
    g.gain.setValueAtTime(0.12, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    o.start(now); o.stop(now + 0.18);
  } else if (type === 'hint'){
    o.type = 'triangle'; o.frequency.setValueAtTime(320, now);
    g.gain.setValueAtTime(0.06, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    o.start(now); o.stop(now + 0.25);
  }
}

function createConfetti(count){
  const colors = ['#ff6b6b','#ffd166','#4ecdc4','#4d96ff','#b388eb'];
  for(let i=0;i<count;i++){
    const el = document.createElement('div');
    el.className = 'confetti-piece';
    el.style.background = colors[Math.floor(Math.random()*colors.length)];
    el.style.left = Math.random()*100 + 'vw';
    el.style.transform = `rotate(${Math.random()*360}deg)`;
    el.style.width = (6 + Math.random()*10) + 'px';
    el.style.height = (8 + Math.random()*12) + 'px';
    el.style.animationDuration = (1000 + Math.random()*800) + 'ms';
    document.body.appendChild(el);
    setTimeout(()=> el.remove(), 2200);
  }
}

function animateWin(){
  document.body.animate([
    { filter: 'hue-rotate(0deg) saturate(1)' },
    { filter: 'hue-rotate(30deg) saturate(1.3)' },
    { filter: 'hue-rotate(-20deg) saturate(1.2)' },
    { filter: 'hue-rotate(0deg) saturate(1)' }
  ],{ duration: 1200, iterations: 1 });
  playSound('win');
  createConfetti(40);
}

guessBtn.addEventListener('click', handleGuess);
guessInput.addEventListener('keydown', e => { if (e.key === 'Enter') handleGuess() });
hintBtn.addEventListener('click', giveHint);
restartBtn.addEventListener('click', startGame);

startGame();
