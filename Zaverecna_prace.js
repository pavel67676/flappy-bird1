const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const finalScoreEl = document.getElementById('final-score');
const gameOverScreen = document.getElementById('game-over-screen');
const restartBtn = document.getElementById('restart-btn');
// Herní konstanty
const GRAVITY = 0.25;
const JUMP = -5.5;
const PIPE_SPEED = 2;
const PIPE_SPAWN_RATE = 100; // Každých 100 snímků se objeví nová překážka
const GAP_SIZE = 120;        // Mezera mezi horní a dolní trubkou
let bird;
let pipes = [];
let score = 0;
let frameCount = 0;
let isGameOver = false;
// Třída pro ptáčka
class Bird {
    constructor() {
        this.x = 50;
        this.y = canvas.height / 2;
        this.radius = 12;
        this.velocity = 0;
    }
    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = '#f1c40f'; // Žlutá barva ptáčka
        ctx.fill();
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.closePath();
    }
    update() {
        this.velocity += GRAVITY;
        this.y += this.velocity;
        // Kontrola kolize se zemí nebo stropem
        if (this.y + this.radius >= canvas.height) {
            this.y = canvas.height - this.radius;
            endGame();
        }
        if (this.y - this.radius <= 0) {
            this.y = this.radius;
            this.velocity = 0;
        }
    }
    jump() {
        this.velocity = JUMP;
    }
}
// Třída pro překážky (trubky)
class Pipe {
    constructor() {
        this.x = canvas.width;
        // Náhodná výška horní trubky, aby mezera byla vždy v hratelné oblasti
        this.topHeight = Math.floor(Math.random() * (canvas.height - GAP_SIZE - 100)) + 50;
        this.bottomHeight = canvas.height - (this.topHeight + GAP_SIZE);
        this.width = 50;
        this.passed = false;
    }
    draw() {
        ctx.fillStyle = '#2ecc71'; // Zelená barva trubek
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2;
        // Horní trubka
        ctx.fillRect(this.x, 0, this.width, this.topHeight);
        ctx.strokeRect(this.x, 0, this.width, this.topHeight);
        // Dolní trubka
        ctx.fillRect(this.x, canvas.height - this.bottomHeight, this.width, this.bottomHeight);
        ctx.strokeRect(this.x, canvas.height - this.bottomHeight, this.width, this.bottomHeight);
    }
    update() {
        this.x -= PIPE_SPEED;
    }
    collidesWith(bird) {
        // Jednoduchá AABB (box) kolize přizpůsobená pro kruhového ptáčka
        if (bird.x + bird.radius > this.x && bird.x - bird.radius < this.x + this.width) {
            // Kontrola horní trubky
            if (bird.y - bird.radius < this.topHeight) return true;
            // Kontrola dolní trubky
            if (bird.y + bird.radius > canvas.height - this.bottomHeight) return true;
        }
        return false;
    }
}
// Inicializace / Reset hry
function init() {
    bird = new Bird();
    pipes = [];
    score = 0;
    frameCount = 0;
    isGameOver = false;
    scoreEl.innerText = score;
    gameOverScreen.classList.add('hidden');
    gameLoop();
}
// Hlavní herní smyčka
function gameLoop() {
    if (isGameOver) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // Správa překážek
    if (frameCount % PIPE_SPAWN_RATE === 0) {
        pipes.push(new Pipe());
    }
    for (let i = pipes.length - 1; i >= 0; i--) {
        pipes[i].update();
        pipes[i].draw();
        // Kontrola kolizí
        if (pipes[i].collidesWith(bird)) {
            endGame();
        }
        // Přičítání bodů
        if (!pipes[i].passed && pipes[i].x + pipes[i].width < bird.x) {
            score++;
            scoreEl.innerText = score;
            pipes[i].passed = true;
        }
        // Odstranění trubek mimo obrazovku
        if (pipes[i].x + pipes[i].width < 0) {
            pipes.splice(i, 1);
        }
    }
    // Aktualizace ptáčka
    bird.update();
    bird.draw();
    frameCount++;
    requestAnimationFrame(gameLoop);
}
function endGame() {
    isGameOver = true;
    finalScoreEl.innerText = score;
    gameOverScreen.classList.remove('hidden');
}
// Ovládání klávesnicí a klikáním
window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.code === 'ArrowUp') {
        bird.jump();
        // Zabrání posunu stránky dolů při stisku mezerníku
        e.preventDefault();
    }
});
canvas.addEventListener('click', () => {
    if (!isGameOver) bird.jump();
});
restartBtn.addEventListener('click', init);
// Spuštění hry při načtení stránky
init();