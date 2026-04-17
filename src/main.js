// Storage & State
// Audio Assets
const audioState = {
  tick: new Audio('./assets/audio/tick.wav'),
  chime: new Audio('./assets/audio/chime.wav'),
  bell: new Audio('./assets/audio/bell.wav')
};

let score = 0;
let attempts = 0;
let streak = 0;
let lifetimePoints = parseInt(localStorage.getItem('lifetimePoints') || '0');
let bestRun = parseInt(localStorage.getItem('bestRun') || '0');
let isAnimating = false;

// Power Bar Engine Variables
let currentPower = 0;
let powerDirection = 1;
let animFrame;

// DOM Elements
const btnStrike = document.getElementById('strike-btn');
const btnClear = document.getElementById('clear-btn');
const btnCloseModal = document.getElementById('close-modal');
const dispScore = document.getElementById('score-display');
const dispAttempts = document.getElementById('attempts-display');
const dispStreak = document.getElementById('streak-display');
const dispBest = document.getElementById('best-display');
const modal = document.getElementById('congrats-modal');
const modalAttempts = document.getElementById('modal-attempts');
const puck = document.getElementById('puck');
const bell = document.getElementById('bell');
const lever = document.getElementById('lever');
const powerFill = document.getElementById('power-meter-fill');
const confettiLayer = document.getElementById('confetti-overlay');
const maxTrackHeight = 400; // Match var(--track-height)

// Initialize
updateScoreboard();
checkUnlocks();
requestAnimationFrame(powerBarLoop);

// The Core Timing Minigame Loop
function powerBarLoop() {
  if (!isAnimating) {
    // Progressive Difficulty: Faster oscillation as score increases
    const diffMultiplier = 1 + (score * 0.1); 
    const step = 0.03 * diffMultiplier;
    
    currentPower += step * powerDirection;
    if (currentPower >= 1) {
      currentPower = 1;
      powerDirection = -1;
    } else if (currentPower <= 0) {
      currentPower = 0;
      powerDirection = 1;
    }
    
    // Update visual fill
    powerFill.style.height = `${currentPower * 100}%`;
  }
  animFrame = requestAnimationFrame(powerBarLoop);
}

function playSound(sound) {
  sound.currentTime = 0;
  sound.play().catch(e => console.log('Audio disabled until user interaction'));
}

function checkUnlocks() {
  if (lifetimePoints >= 50) {
    lever.classList.add('golden-mallet');
  } else {
    lever.classList.remove('golden-mallet');
  }
}

function updateScoreboard() {
  dispScore.textContent = score;
  dispAttempts.textContent = attempts;
  dispStreak.textContent = `${streak}x`;
  dispBest.textContent = bestRun > 0 ? bestRun : '-';
  
  if (streak >= 2) {
    document.body.classList.add('on-fire');
    dispStreak.classList.add('streak-active');
  } else {
    document.body.classList.remove('on-fire');
    dispStreak.classList.remove('streak-active');
  }
}

function triggerConfetti() {
  const colors = ['#f3a712', '#d11149', '#45f3ff', '#ffffff'];
  for (let i = 0; i < 40; i++) {
    const el = document.createElement('div');
    el.classList.add('confetti');
    el.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
    
    // Position at bell
    el.style.left = '50%';
    el.style.top = '100px'; 
    
    document.getElementById('confetti-overlay').appendChild(el);
    
    // Animate via WAAPI
    const angle = Math.random() * Math.PI * 2;
    const velocity = 50 + Math.random() * 150;
    const tx = Math.cos(angle) * velocity;
    const ty = Math.sin(angle) * velocity + 200; // bias downwards (gravity)
    
    el.animate([
      { transform: 'translate3d(0,0,0) rotate(0deg)', opacity: 1 },
      { transform: `translate3d(${tx}px, ${ty}px, 0) rotate(${Math.random() * 720}deg)`, opacity: 0 }
    ], {
      duration: 1000 + Math.random() * 1000,
      easing: 'cubic-bezier(.37,0,.9,.43)',
      fill: 'forwards'
    });
    
    setTimeout(() => el.remove(), 2100);
  }
}

// Logic Algorithm
async function strike() {
  if (isAnimating) return;
  
  isAnimating = true;
  btnStrike.disabled = true;
  attempts++;
  
  // Fetch power directly from the timing minigame
  let hitPercent = currentPower; 
  // Add a slight 'On Fire' edge case (giving a tiny boost if on fire)
  if (streak >= 2) hitPercent *= 1.1; 
  if (hitPercent > 1) hitPercent = 1;

  const targetY = -(hitPercent * maxTrackHeight);
  
  // Calculate points based on scale, with high accuracy requirement for 5!
  let basePoints = 0;
  if (hitPercent >= 0.95) basePoints = 5; // 95% or higher required for bell!
  else if (hitPercent >= 0.75) basePoints = 4;
  else if (hitPercent >= 0.5) basePoints = 3;
  else if (hitPercent >= 0.25) basePoints = 2;
  else if (hitPercent >= 0.1) basePoints = 1;

  // Apply On-Fire Multiplier
  let pointsAwarded = basePoints;
  if (streak >= 2 && basePoints > 0) pointsAwarded *= 2;

  // Animation config
  const upDuration = 600 + (hitPercent * 400); // 600-1000ms
  
  puck.style.transition = `transform ${upDuration}ms cubic-bezier(0.1, 0.9, 0.2, 1)`;
  puck.style.transform = `translateY(${targetY}px)`;
  
  // Play tick sound as it goes up
  playSound(audioState.tick);

  setTimeout(() => {
    // Reached apex
    if (basePoints === 5) {
      playSound(audioState.bell);
      bell.classList.add('vibrating');
      puck.classList.add('neon-glow');
      document.body.classList.add('shake');
      triggerConfetti();
      streak++;
    } else {
      if (basePoints > 0) playSound(audioState.chime);
      streak = 0; // Missed the bell, streak broken!
    }

    score += pointsAwarded;
    lifetimePoints += pointsAwarded;
    localStorage.setItem('lifetimePoints', lifetimePoints);
    checkUnlocks();
    updateScoreboard();

    // Delay drop
    setTimeout(() => {
      bell.classList.remove('vibrating');
      puck.classList.remove('neon-glow');
      document.body.classList.remove('shake');
      
      const downDuration = upDuration * 0.8;
      puck.style.transition = `transform ${downDuration}ms ease-in`;
      puck.style.transform = `translateY(0px)`;
      
      setTimeout(() => {
        isAnimating = false;
        btnStrike.disabled = false;
        
        // Check Win Condition
        if (score >= 10) {
          modalAttempts.textContent = attempts;
          modal.classList.remove('hidden');
          
          if (bestRun === 0 || attempts < bestRun) {
            bestRun = attempts;
            localStorage.setItem('bestRun', bestRun);
          }
        }
        updateScoreboard(); 
      }, downDuration);
      
    }, 800); // puck stays at apex for 800ms
    
  }, upDuration);
}

// Events
btnStrike.addEventListener('click', strike);

btnClear.addEventListener('click', () => {
  if (confirm("Reset lifetime progress and best runs?")) {
    localStorage.clear();
    score = 0;
    attempts = 0;
    streak = 0;
    lifetimePoints = 0;
    bestRun = 0;
    updateScoreboard();
    checkUnlocks();
  }
});

btnCloseModal.addEventListener('click', () => {
  score = 0;
  attempts = 0;
  // intentionally keep streak rolling? No, reset it to be safe or keep it. Let's reset.
  streak = 0; 
  updateScoreboard();
  modal.classList.add('hidden');
});
