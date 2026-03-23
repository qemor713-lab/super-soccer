// --- 1. DOM ELEMENTS ---
const comingSoonPage = document.getElementById("comingSoonPage");
const mainMenu = document.getElementById("mainMenu");
const settingsMenu = document.getElementById("settingsMenu");
const gameUI = document.getElementById("gameUI");
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const scoreElement = document.getElementById("score");
const highScoreDisplay = document.getElementById("highScoreDisplay");
const bgMusic = document.getElementById("bgMusic");
const musicToggleBtn = document.getElementById("musicToggle");

// --- 2. GAME SETTINGS & RELEASE ---
let isReleased = false; // TUKAR KE 'true' PADA 26/30 MARCH UNTUK UNLOCK
let isMusicOn = false;
let gameRunning = false;
let score = 0;
let highScore = localStorage.getItem("soccerHighScore") || 0;
let isGoalAnimating = false;

// Tunjukkan High Score di Menu
highScoreDisplay.innerText = "REKOD TERTINGGI: " + highScore;

// Cek status release saat game dibuka
if (isReleased) {
    comingSoonPage.style.display = "none";
    mainMenu.style.display = "block";
}

// --- 3. OBJECTS ---
const player = { x: 150, y: 200, radius: 18, color: "#e74c3c", velX: 0, velY: 0, accel: 0.8 };
const ball = { x: 400, y: 200, radius: 12, color: "white", velX: 0, velY: 0, friction: 0.98 };
const goal = { x: 775, y: 125, width: 25, height: 150 };

// --- 4. CONTROLS ---
const keys = {};
window.addEventListener("keydown", (e) => keys[e.key.toLowerCase()] = true);
window.addEventListener("keyup", (e) => keys[e.key.toLowerCase()] = false);

// --- 5. MENU FUNCTIONS ---
function startGame() {
    if (!isReleased) return;
    mainMenu.style.display = "none";
    gameUI.style.display = "block";
    gameRunning = true;
    score = 0;
    scoreElement.innerText = score;
    if (isMusicOn) bgMusic.play();
}

function openSettings() {
    mainMenu.style.display = "none";
    settingsMenu.style.display = "block";
}

function backToMenu() {
    settingsMenu.style.display = "none";
    mainMenu.style.display = "block";
    highScoreDisplay.innerText = "REKOD TERTINGGI: " + highScore;
}

function toggleMusic() {
    isMusicOn = !isMusicOn;
    if (isMusicOn) {
        musicToggleBtn.innerText = "ON";
        musicToggleBtn.style.background = "#2ecc71";
        bgMusic.play().catch(() => {});
    } else {
        musicToggleBtn.innerText = "OFF";
        musicToggleBtn.style.background = "#f1c40f";
        bgMusic.pause();
    }
}

// --- 6. CORE LOGIC ---
function update() {
    if (!gameRunning || isGoalAnimating) return;

    // Movement WASD
    if (keys["w"]) player.velY -= player.accel;
    if (keys["s"]) player.velY += player.accel;
    if (keys["a"]) player.velX -= player.accel;
    if (keys["d"]) player.velX += player.accel;

    player.velX *= 0.85; player.velY *= 0.85;
    player.x += player.velX; player.y += player.velY;

    // Boundary Players
    player.x = Math.max(player.radius, Math.min(canvas.width - player.radius, player.x));
    player.y = Math.max(player.radius, Math.min(canvas.height - player.radius, player.y));

    // Kick Ball
    let dx = ball.x - player.x, dy = ball.y - player.y;
    let dist = Math.sqrt(dx*dx + dy*dy);
    if (dist < player.radius + ball.radius) {
        let angle = Math.atan2(dy, dx);
        let power = 5 + Math.sqrt(player.velX**2 + player.velY**2);
        ball.velX = Math.cos(angle) * power;
        ball.velY = Math.sin(angle) * power;
    }

    // Ball Physics
    ball.velX *= ball.friction; ball.velY *= ball.friction;
    ball.x += ball.velX; ball.y += ball.velY;

    // Wall Bounces (Anti-Tembus)
    if (ball.y - ball.radius < 0) { ball.y = ball.radius; ball.velY *= -0.7; }
    if (ball.y + ball.radius > canvas.height) { ball.y = canvas.height - ball.radius; ball.velY *= -0.7; }
    if (ball.x - ball.radius < 0) { ball.x = ball.radius; ball.velX *= -0.7; }
    
    // Goal Check
    if (ball.x + ball.radius > canvas.width) {
        if (ball.y > goal.y && ball.y < goal.y + goal.height) {
            triggerGoal();
        } else {
            ball.x = canvas.width - ball.radius; ball.velX *= -0.7;
        }
    }
}

function triggerGoal() {
    score++;
    scoreElement.innerText = score;
    if (score > highScore) {
        highScore = score;
        localStorage.setItem("soccerHighScore", highScore);
    }
    isGoalAnimating = true;
    document.getElementById("goal-text").classList.add("show");
    document.getElementById("canvas-wrapper").classList.add("shake");
    setTimeout(() => {
        document.getElementById("goal-text").classList.remove("show");
        document.getElementById("canvas-wrapper").classList.remove("shake");
        ball.x = 400; ball.y = 200; ball.velX = 0; ball.velY = 0;
        player.x = 150; player.y = 200;
        isGoalAnimating = false;
    }, 1500);
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (gameRunning && isReleased) {
        // Draw Field
        ctx.strokeStyle = "rgba(255,255,255,0.5)"; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(400,0); ctx.lineTo(400,400); ctx.stroke();
        ctx.beginPath(); ctx.arc(400,200,60,0,Math.PI*2); ctx.stroke();
        ctx.strokeRect(640, 60, 160, 280);
        ctx.strokeRect(goal.x, goal.y, goal.width, goal.height);

        // Draw Score Record (In-game)
        ctx.fillStyle = "white"; ctx.font = "10px 'Press Start 2P'";
        ctx.fillText("TERTINGGI: " + highScore, 20, 30);

        // Draw Player & Ball
        ctx.fillStyle = player.color; ctx.beginPath(); ctx.arc(player.x,player.y,player.radius,0,Math.PI*2); ctx.fill();
        ctx.fillStyle = ball.color; ctx.beginPath(); ctx.arc(ball.x,ball.y,ball.radius,0,Math.PI*2); ctx.fill();
        
        update();
    }
    requestAnimationFrame(draw);
}
draw();