const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

let gameState = 'START';
let currentStep = 0; 
let score = 0;
let cooking = false;
let canCook = true; 
let cookLevel = 0;
let feedback = "AWAITING CUT...";
let particles = [];
let mouseX = 0, mouseY = 0;

// 1. Updated Content (Removed numbering)
const tutorialSteps = [
    {
        title: "WELCOME TO THE PITMASTER",
        sub: "THE IRON OAK STATION ORIENTATION",
        detail: "Today, you command the oak fire. Every cut must be perfect.",
        btn: "REPORT FOR DUTY"
    },
    {
        title: "ANALYZE THE TICKET",
        sub: "PRECISION OVER SPEED",
        detail: "Check the top white ticket. It dictates the guest's desired temperature.",
        btn: "UNDERSTOOD"
    },
    {
        title: "COMMAND THE FLAME",
        sub: "THERMAL ENGAGEMENT",
        detail: "Hold LEFT-CLICK to sear. Watch the thermal ring around your cursor.",
        btn: "NEXT"
    },
    {
        title: "THE GOLDEN STANDARD",
        sub: "HITTING THE MARK",
        detail: "Release click when the needle hits the GOLD zone on the gauge.",
        btn: "START SERVICE"
    }
];

let orders = ["RARE", "MEDIUM RARE", "MEDIUM", "WELL DONE"];
let currentOrderIndex = 1; 

const zones = {
    "RARE": { min: 35, max: 50, color: "#9e1b1b" },
    "MEDIUM RARE": { min: 65, max: 78, color: "#c5a059" },
    "MEDIUM": { min: 82, max: 90, color: "#5d4037" },
    "WELL DONE": { min: 94, max: 100, color: "#1a1a1a" }
};

canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouseX = e.clientX - rect.left;
    mouseY = e.clientY - rect.top;
});

canvas.addEventListener('mousedown', (e) => {
    if (gameState === 'START') {
        // Button Hitbox (Centered)
        if (mouseX > 275 && mouseX < 475 && mouseY > 330 && mouseY < 375) {
            if (currentStep < tutorialSteps.length - 1) {
                currentStep++;
            } else {
                resetGame();
            }
        }
        return;
    }
    
    if (gameState === 'GAMEOVER') {
        currentStep = 0;
        gameState = 'START';
        return;
    }

    if (gameState === 'PLAYING' && canCook) {
        cooking = true;
        feedback = "SEARING...";
    }
});

window.addEventListener('mouseup', () => {
    if (gameState === 'PLAYING' && cooking) {
        cooking = false;
        evaluateCook();
    }
});

function resetGame() {
    score = 0; 
    cookLevel = 0; 
    gameState = 'PLAYING'; 
    canCook = true; 
    currentOrderIndex = 1;
    feedback = "HOLD TO SEAR";
    document.getElementById('ticket-text').innerText = `Chef's Order: ${orders[currentOrderIndex]}`;
}

function evaluateCook() {
    const target = zones[orders[currentOrderIndex]];
    if (cookLevel >= target.min && cookLevel <= target.max) {
        score += 200;
        feedback = `PERFECT ${orders[currentOrderIndex]}! +$200`;
        cookLevel = 0; 
        canCook = false;
        currentOrderIndex = Math.floor(Math.random() * orders.length);
        setTimeout(() => { 
            if(gameState === 'PLAYING') {
                document.getElementById('ticket-text').innerText = `Chef's Order: ${orders[currentOrderIndex]}`;
                canCook = true;
                feedback = "STATION READY";
            }
        }, 800); 
    } else {
        gameState = 'GAMEOVER';
        feedback = cookLevel > target.max ? "OVERCOOKED!" : "UNDERDONE!";
    }
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    if (gameState === 'START') {
        drawCinematicTutorial();
    } else if (gameState === 'PLAYING' || gameState === 'GAMEOVER') {
        drawGameplay();
        if (gameState === 'GAMEOVER') {
            drawOverlay("SERVICE ENDED", `REVENUE: $${score}`, "CLICK TO RETURN TO STATION");
        }
    }
    requestAnimationFrame(draw);
}

// 2. Updated Drawing Function (New font styles for readability)
function drawCinematicTutorial() {
    const step = tutorialSteps[currentStep];
    const centerX = canvas.width / 2;

    // Background
    ctx.fillStyle = "#050505";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle Gold Vignette
    let grad = ctx.createRadialGradient(centerX, 225, 50, centerX, 225, 400);
    grad.addColorStop(0, "rgba(197, 160, 89, 0.05)");
    grad.addColorStop(1, "transparent");
    ctx.fillStyle = grad;
    ctx.fillRect(0,0, canvas.width, canvas.height);

    // Title
    ctx.textAlign = "center";
    ctx.fillStyle = "#c5a059";
    ctx.font = "bold 32px Playfair Display"; 
    ctx.fillText(step.title, centerX, 185);

    // Subtitle
    ctx.fillStyle = "rgba(255, 255, 255, 0.7)"; // Slightly transparent white
    ctx.font = "0.65rem Oswald";
    ctx.letterSpacing = "6px";
    ctx.fillText(step.sub, centerX, 215);
    ctx.letterSpacing = "0px";

    // Detail Text - UPDATED: White, Bold, Normal Style (No Italic)
    ctx.fillStyle = "#ffffff"; 
    ctx.font = "bold 16px Playfair Display"; 
    ctx.fillText(step.detail, centerX, 270);

    // Cinematic Button
    ctx.strokeStyle = "#c5a059";
    ctx.lineWidth = 1;
    ctx.strokeRect(centerX - 90, 325, 180, 40);
    
    if (mouseX > centerX - 90 && mouseX < centerX + 90 && mouseY > 325 && mouseY < 365) {
        ctx.fillStyle = "rgba(197, 160, 89, 0.1)";
        ctx.fillRect(centerX - 90, 325, 180, 40);
    }

    ctx.fillStyle = "#fff";
    ctx.font = "bold 11px Oswald";
    ctx.letterSpacing = "3px";
    ctx.fillText(step.btn, centerX, 350);
    
    // Step Indicator
    for(let i=0; i < tutorialSteps.length; i++) {
        ctx.fillStyle = (i === currentStep) ? "#c5a059" : "#222";
        ctx.beginPath();
        ctx.arc((centerX - 30) + (i * 20), 400, 3, 0, Math.PI * 2);
        ctx.fill();
    }
}

// Also updated the Game Over screen to match the cleaner look
function drawOverlay(title, scoreText, sub) {
    ctx.fillStyle = "rgba(0,0,0,0.92)"; 
    ctx.fillRect(0,0, canvas.width, canvas.height);
    
    ctx.textAlign = "center"; 
    ctx.fillStyle = "#ff4444"; 
    ctx.font = "bold 36px Playfair Display"; // Reduced from 50px
    ctx.fillText(title, 375, 180);
    
    ctx.fillStyle = "#fff"; 
    ctx.font = "20px Oswald"; 
    ctx.fillText(scoreText, 375, 230);
    
    ctx.fillStyle = "#c5a059"; 
    ctx.font = "12px Oswald"; 
    ctx.letterSpacing = "4px";
    ctx.fillText(sub, 375, 280);
}

function drawGameplay() {
    if (cooking) {
        let glow = ctx.createRadialGradient(375, 225, 10, 375, 225, 200);
        glow.addColorStop(0, `rgba(211, 84, 0, ${cookLevel/150})`);
        glow.addColorStop(1, 'transparent');
        ctx.fillStyle = glow; ctx.fillRect(0,0, canvas.width, canvas.height);
    }

    // Grill
    ctx.strokeStyle = '#111'; ctx.lineWidth = 15;
    for(let i=0; i<450; i+=30) { ctx.beginPath(); ctx.moveTo(150+i, 150); ctx.lineTo(150+i, 300); ctx.stroke(); }

    // Steak
    let r = 130 - (cookLevel * 1); 
    let g = 30 + (cookLevel * 0.15);
    ctx.fillStyle = (gameState === 'GAMEOVER') ? '#222' : `rgb(${r}, ${g}, 30)`;
    ctx.beginPath(); ctx.ellipse(375, 225, 100, 55, 0, 0, Math.PI * 2); ctx.fill();

    // UI Gauge
    const gX = 225, gY = 400;
    const target = zones[orders[currentOrderIndex]];
    ctx.fillStyle = "#111"; ctx.fillRect(gX, gY, 300, 4);
    ctx.fillStyle = target.color; ctx.fillRect(gX + (target.min * 3), gY - 2, (target.max - target.min) * 3, 8);
    ctx.fillStyle = '#fff'; ctx.fillRect(gX + (cookLevel * 3), gY - 10, 2, 24);

    ctx.textAlign = "center"; 
    ctx.fillStyle = '#fff'; ctx.font = '18px Oswald'; 
    ctx.fillText(`REVENUE: $${score}`, 375, 40);
    ctx.fillStyle = '#c5a059'; ctx.font = '14px Oswald'; 
    ctx.fillText(feedback.toUpperCase(), 375, 435);

    if (cooking && cookLevel < 100 && gameState === 'PLAYING') cookLevel += 0.75;
    if (cookLevel >= 100 && gameState === 'PLAYING') { cooking = false; gameState = 'GAMEOVER'; feedback = "BURNT!"; }
}

function drawOverlay(title, scoreText, sub) {
    ctx.fillStyle = "rgba(0,0,0,0.9)"; ctx.fillRect(0,0, canvas.width, canvas.height);
    ctx.textAlign = "center"; ctx.fillStyle = "#ff4444"; ctx.font = "bold 50px Playfair Display"; ctx.fillText(title, 375, 180);
    ctx.fillStyle = "#fff"; ctx.font = "24px Oswald"; ctx.fillText(scoreText, 375, 230);
    ctx.fillStyle = "#c5a059"; ctx.font = "14px Oswald"; ctx.fillText(sub, 375, 280);
}

draw();