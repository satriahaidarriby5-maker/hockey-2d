const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// Score
let playerScore = 0;
let enemyScore = 0;

// Goal
const goalHeight = 120;
const goalWidth = 10;

// Paddle Player
const player = {
    x: 120,
    y: canvas.height / 2,
    r: 25,
    dragging: false,
    vx: 0,
    vy: 0,
    lastX: 120,
    lastY: canvas.height / 2
};

// Paddle Enemy (AI)
const enemy = {
    x: canvas.width - 120,
    y: canvas.height / 2,
    r: 25,
    speed: 3
};

// Puck
const puck = {
    x: canvas.width / 2,
    y: canvas.height / 2,
    r: 15,
    vx: 0,
    vy: 0,
    maxSpeed: 8
};

// Draw
function drawCircle(x, y, r, color) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
}

function drawGoal(x) {
    ctx.fillStyle = "white";
    ctx.fillRect(
        x,
        canvas.height / 2 - goalHeight / 2,
        goalWidth,
        goalHeight
    );
}

// Reset puck
function resetPuck() {
    puck.x = canvas.width / 2;
    puck.y = canvas.height / 2;
    puck.vx = 0;
    puck.vy = 0;
}

// Enemy AI
function enemyMove() {
    // Dummy hanya bergerak di area kanan
    if (puck.y < enemy.y) enemy.y -= enemy.speed;
    if (puck.y > enemy.y) enemy.y += enemy.speed;

    enemy.y = Math.max(enemy.r, Math.min(canvas.height - enemy.r, enemy.y));

    // BATAS KIRI dummy
    if (enemy.x < canvas.width / 2 + enemy.r) {
        enemy.x = canvas.width / 2 + enemy.r;
    }
}

// Collision & kick logic
function kickPuck(paddle, isEnemy = false) {
    const dx = puck.x - paddle.x;
    const dy = puck.y - paddle.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < puck.r + paddle.r) {
        const angle = Math.atan2(dy, dx);

        // Enemy hanya mantulkan, player pakai force
        let force;
        if (isEnemy) {
            force = 5;
        } else {
            force = Math.sqrt(player.vx * player.vx + player.vy * player.vy) * 2;
            force = Math.min(force, puck.maxSpeed);
        }

        puck.vx = Math.cos(angle) * force;
        puck.vy = Math.sin(angle) * force;

        // 🔥 PISAHKAN POSISI (INI YANG PENTING)
        const overlap = puck.r + paddle.r - dist;
        puck.x += Math.cos(angle) * overlap;
        puck.y += Math.sin(angle) * overlap;
    }
}

// Game Loop
function update() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Save previous player pos
    player.prevX = player.x;
    player.prevY = player.y;

    // Move puck
    puck.x += puck.vx;
    puck.y += puck.vy;

    // Friction
    puck.vx *= 0.99;
    puck.vy *= 0.99;

    // Wall collision
    if (puck.y < puck.r || puck.y > canvas.height - puck.r) {
        puck.vy *= -1;
    }

    // Paddle collision
    kickPuck(player);
kickPuck(enemy, true);

    // Enemy AI move
    enemyMove();

    // Goal check left
    if (
        puck.x < goalWidth &&
        puck.y > canvas.height / 2 - goalHeight / 2 &&
        puck.y < canvas.height / 2 + goalHeight / 2
    ) {
        enemyScore++;
        resetPuck();
    }

    // Goal check right
    if (
        puck.x > canvas.width - goalWidth &&
        puck.y > canvas.height / 2 - goalHeight / 2 &&
        puck.y < canvas.height / 2 + goalHeight / 2
    ) {
        playerScore++;
        resetPuck();
    }

    // Draw
    drawGoal(0);
    drawGoal(canvas.width - goalWidth);

    drawCircle(player.x, player.y, player.r, "blue");
    drawCircle(enemy.x, enemy.y, enemy.r, "red");
    drawCircle(puck.x, puck.y, puck.r, "white");

    // Score
    ctx.fillStyle = "white";
    ctx.font = "30px Arial";
    ctx.fillText(playerScore, canvas.width / 2 + 40, 40);
    ctx.fillText(enemyScore, canvas.width / 2 - 60, 40);

    requestAnimationFrame(update);
}

// Mouse control
canvas.addEventListener("mousedown", e => {
    const dx = e.offsetX - player.x;
    const dy = e.offsetY - player.y;
    if (Math.sqrt(dx * dx + dy * dy) < player.r) {
        player.dragging = true;
    }
});

canvas.addEventListener("mousemove", e => {
    if (player.dragging) {
        player.vx = e.offsetX - player.lastX;
        player.vy = e.offsetY - player.lastY;

        player.x = e.offsetX;
        player.y = e.offsetY;

        player.lastX = player.x;
        player.lastY = player.y;
    }
});

canvas.addEventListener("mouseup", () => {
    player.dragging = false;
    player.vx = 0;
    player.vy = 0;
});

// Start
resetPuck();
update();

