const { ipcRenderer } = require('electron');

// Get canvas
const canvas = document.getElementById('confetti-canvas');
const ctx = canvas.getContext('2d');

// Get text element
const congratsText = document.getElementById('congratulations-text');

// Set canvas size
function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

// Click tracking for "Congratulations" feature
let clickCount = 0;
let clickResetTimer = null;
let isTyping = false;
let textQueue = [];
let lastClickTime = 0;
const CLICK_TIMEOUT = 2000; // 2 seconds between clicks to count as "in a row"
const REQUIRED_CLICKS = 4;

// Confetti particles
let particles = [];
let animationId = null;

// Confetti burst limiting (max 10 bursts at a time)
let activeBursts = 0;
const MAX_BURSTS = 10;

// Colors
const COLORS = [
  '#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', 
  '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E2',
  '#F8B500', '#FF1744', '#76FF03', '#FF4081'
];

class Particle {
  constructor(x, y, angle, velocity, spread, burstId) {
    this.x = x;
    this.y = y;
    this.size = Math.random() * 4 + 4;
    this.color = COLORS[Math.floor(Math.random() * COLORS.length)];
    this.shape = Math.random() > 0.5 ? 'square' : 'circle';
    this.burstId = burstId; // Track which burst this particle belongs to
    
    const spreadRad = spread * Math.PI / 180;
    const angleRad = angle * Math.PI / 180;
    const randomSpread = (Math.random() - 0.5) * spreadRad;
    const finalAngle = angleRad + randomSpread;
    const randomVelocity = velocity * (Math.random() * 0.4 + 0.7);
    
    this.velocityX = Math.cos(finalAngle) * randomVelocity;
    this.velocityY = -Math.sin(finalAngle) * randomVelocity;
    
    this.wobble = Math.random() * 10;
    this.wobbleSpeed = Math.random() * 0.08 + 0.04;
    this.tiltAngle = Math.random() * Math.PI * 2;
    this.tiltSpeed = (Math.random() - 0.5) * 0.15;
    
    this.opacity = 1;
    this.life = 0;
    this.maxLife = 250; // Reduced from 400 for better performance
  }
  
  update() {
    this.life++;
    this.velocityY += 0.4; // gravity
    this.velocityX *= 0.94; // decay
    this.velocityY *= 0.94;
    
    this.x += this.velocityX;
    this.y += this.velocityY;
    
    this.wobble += this.wobbleSpeed;
    this.tiltAngle += this.tiltSpeed;
    
    if (this.life / this.maxLife > 0.8) {
      this.opacity = 1 - ((this.life / this.maxLife - 0.8) / 0.2);
    }
  }
  
  draw() {
    ctx.save();
    ctx.globalAlpha = this.opacity;
    
    const wobbleX = this.x + Math.cos(this.wobble) * 8;
    const wobbleY = this.y + Math.sin(this.wobble) * 8;
    
    ctx.translate(wobbleX, wobbleY);
    ctx.rotate(this.tiltAngle);
    ctx.fillStyle = this.color;
    
    if (this.shape === 'circle') {
      ctx.beginPath();
      ctx.ellipse(0, 0, this.size * 0.6, this.size * 0.36, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillRect(-this.size / 2, -this.size / 4, this.size, this.size / 2);
    }
    
    ctx.restore();
  }
  
  isDead() {
    return this.life >= this.maxLife || this.y > canvas.height + 100;
  }
}

function createBurst(x, y, angle, velocity, spread, count, burstId) {
  for (let i = 0; i < count; i++) {
    particles.push(new Particle(x, y, angle, velocity, spread, burstId));
  }
}

// Track when a burst is fully complete
function checkBurstComplete(burstId) {
  const remainingParticles = particles.filter(p => p.burstId === burstId);
  if (remainingParticles.length === 0 && activeBursts > 0) {
    activeBursts--;
  }
}

function animate() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  // Track unique burst IDs for cleanup
  const activeBurstIds = new Set();
  
  for (let i = particles.length - 1; i >= 0; i--) {
    particles[i].update();
    particles[i].draw();
    
    if (particles[i].isDead()) {
      particles.splice(i, 1);
    } else {
      activeBurstIds.add(particles[i].burstId);
    }
  }
  
  // Update active bursts count based on remaining particles
  activeBursts = activeBurstIds.size;
  
  if (particles.length > 0) {
    animationId = requestAnimationFrame(animate);
  } else {
    // All particles are done - notify main process to hide window
    animationId = null;
    activeBursts = 0;
    ipcRenderer.send('animation-complete');
  }
}

// Typing effect function with error handling
function typeText(text, duration = 2500) {
  return new Promise((resolve) => {
    try {
      if (!congratsText) {
        console.error('Congratulations text element not found');
        resolve();
        return;
      }
      
      congratsText.textContent = '';
      congratsText.classList.add('visible');
      
      const chars = text.split('');
      const charDelay = Math.max(50, duration / chars.length); // Minimum 50ms per char for performance
      let currentIndex = 0;
      
      const typeInterval = setInterval(() => {
        try {
          if (currentIndex < chars.length) {
            congratsText.textContent += chars[currentIndex];
            currentIndex++;
          } else {
            clearInterval(typeInterval);
            // Keep text visible for 2 seconds after typing completes
            setTimeout(() => {
              try {
                congratsText.classList.remove('visible');
                setTimeout(() => {
                  if (congratsText) {
                    congratsText.textContent = '';
                  }
                  resolve();
                }, 300); // Wait for fade out
              } catch (e) {
                console.error('Error hiding text:', e);
                resolve();
              }
            }, 2000);
          }
        } catch (e) {
          clearInterval(typeInterval);
          console.error('Error in typing animation:', e);
          resolve();
        }
      }, charDelay);
    } catch (error) {
      console.error('Error in typeText:', error);
      resolve();
    }
  });
}

// Process text queue - ensures no overlapping text
async function processTextQueue() {
  // Prevent multiple simultaneous queue processors
  if (isTyping) {
    return;
  }
  
  if (textQueue.length === 0) {
    return;
  }
  
  isTyping = true;
  
  try {
    // Process one text at a time, no overlapping
    while (textQueue.length > 0) {
      const text = textQueue.shift();
      await typeText(text);
    }
  } catch (error) {
    console.error('Error processing text queue:', error);
  } finally {
    isTyping = false;
  }
}

function fireConfetti() {
  try {
    // Limit to MAX_BURSTS concurrent bursts to prevent crashes
    if (activeBursts >= MAX_BURSTS) {
      console.log(`⚠️ Max bursts (${MAX_BURSTS}) reached. Please wait...`);
      return;
    }
    
    // Track clicks for "Congratulations" feature
    const currentTime = Date.now();
    
    // Check if clicks are "in a row" (within 2 seconds of each other)
    if (currentTime - lastClickTime > CLICK_TIMEOUT) {
      // Too much time passed, reset counter
      clickCount = 1;
    } else {
      // Clicks are close together, increment
      clickCount++;
    }
    
    lastClickTime = currentTime;
    
    // Clear existing timeout
    clearTimeout(clickResetTimer);
    
    // Set timeout to reset click count if no more clicks come
    clickResetTimer = setTimeout(() => {
      clickCount = 0;
    }, CLICK_TIMEOUT);
    
    // If exactly 4 clicks in a row, show congratulations text
    if (clickCount === REQUIRED_CLICKS) {
      // Reset immediately to prevent multiple triggers
      clickCount = 0;
      clearTimeout(clickResetTimer);
      
      // Add to queue (will process one at a time, no overlap)
      if (textQueue.length < 5) { // Limit queue size to prevent memory issues
        textQueue.push('Congratulations');
        processTextQueue(); // Process queue asynchronously
      }
    }
    
    // Generate unique burst ID
    const burstId = Date.now() + Math.random();
    activeBursts++;
    
    // Optimized particle count for low-end devices (reduced from 300)
    const particleCount = 200;
    
    // Left burst
    createBurst(
      canvas.width * -0.1,
      canvas.height * 1.1,
      60,
      90,
      100,
      particleCount,
      burstId
    );
    
    // Right burst (same burst ID, counted as one burst)
    createBurst(
      canvas.width * 1.1,
      canvas.height * 1.1,
      120,
      90,
      100,
      particleCount,
      burstId
    );
    
    // Start animation if not already running
    if (!animationId) {
      animate();
    }
  } catch (error) {
    console.error('Error in fireConfetti:', error);
    // Don't crash, just log the error
  }
}

// Handle display resize for multi-monitor support
ipcRenderer.on('resize-display', (event, { width, height }) => {
  canvas.width = width;
  canvas.height = height;
});

// Listen for trigger
ipcRenderer.on('trigger-confetti', fireConfetti);

