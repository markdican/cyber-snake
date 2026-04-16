/* =========================
   CYBER SNAKE GAME ENGINE
   ========================= */

/* ===== CANVAS SETUP ===== */
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// Set canvas size
canvas.width = 600;
canvas.height = 600;

/* ===== UI ELEMENTS ===== */
const startScreen = document.getElementById("startScreen");
const gameOverScreen = document.getElementById("gameOverScreen");
const leaderboardScreen = document.getElementById("leaderboard");

const startBtn = document.getElementById("startBtn");
const restartBtn = document.getElementById("restartBtn");

const finalScoreText = document.getElementById("finalScore");
const scoreList = document.getElementById("scoreList");

/* ===== GAME VARIABLES ===== */
let snake, direction, food, score, gameSpeed, gameLoop, level;

/* =========================
   INITIALIZE GAME STATE
   ========================= */
function initGame() {
  snake = [{ x: 10, y: 10 }];
  direction = { x: 1, y: 0 };
  score = 0;
  level = 1;
  gameSpeed = 150; // lower = faster

  spawnFood();
}

/* =========================
   SPAWN FOOD RANDOMLY
   ========================= */
function spawnFood() {
  food = {
    x: Math.floor(Math.random() * 30),
    y: Math.floor(Math.random() * 30)
  };
}

/* =========================
   GAME LOOP (MAIN ENGINE)
   ========================= */
function gameUpdate() {
  const head = {
    x: snake[0].x + direction.x,
    y: snake[0].y + direction.y
  };

  // Add new head to snake
  snake.unshift(head);

  // Check if snake eats food
  if (head.x === food.x && head.y === food.y) {
    score++;

    // Increase level every 10 points
    if (score % 10 === 0) {
      level++;
      gameSpeed -= 10; // faster game
      restartLoop();
    }

    spawnFood();
  } else {
    // Remove tail if no food eaten
    snake.pop();
  }

  // Check collisions
  if (isCollision(head)) {
    endGame();
  }

  draw();
}

/* =========================
   DRAW EVERYTHING ON CANVAS
   ========================= */
function draw() {
  // Clear canvas
  ctx.fillStyle = "#050814";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Draw snake
  ctx.fillStyle = "#00f0ff";
  snake.forEach((segment, index) => {
    ctx.fillRect(segment.x * 20, segment.y * 20, 18, 18);
  });

  // Draw food
  ctx.fillStyle = "#ff00ff";
  ctx.fillRect(food.x * 20, food.y * 20, 18, 18);

  // Score text
  ctx.fillStyle = "white";
  ctx.font = "16px Inter";
  ctx.fillText(`Score: ${score}`, 10, 20);
  ctx.fillText(`Level: ${level}`, 10, 40);
}

/* =========================
   COLLISION DETECTION
   ========================= */
function isCollision(head) {
  // Wall collision
  if (head.x < 0 || head.y < 0 || head.x >= 30 || head.y >= 30) {
    return true;
  }

  // Self collision
  for (let i = 1; i < snake.length; i++) {
    if (head.x === snake[i].x && head.y === snake[i].y) {
      return true;
    }
  }

  return false;
}

/* =========================
   END GAME FUNCTION
   ========================= */
function endGame() {
  clearInterval(gameLoop);

  finalScoreText.innerText = `Score: ${score}`;

  saveScore(score);

  gameOverScreen.classList.remove("hidden");
}

/* =========================
   SAVE TO LOCAL STORAGE
   ========================= */
function saveScore(newScore) {
  let scores = JSON.parse(localStorage.getItem("cyberSnakeLeaders")) || [];

  scores.push(newScore);

  // Sort descending
  scores.sort((a, b) => b - a);

  // Keep only top 5
  scores = scores.slice(0, 5);

  localStorage.setItem("cyberSnakeLeaders", JSON.stringify(scores));

  updateLeaderboard();
}

/* =========================
   LOAD LEADERBOARD
   ========================= */
function updateLeaderboard() {
  let scores = JSON.parse(localStorage.getItem("cyberSnakeLeaders")) || [];

  scoreList.innerHTML = "";

  scores.forEach((s, i) => {
    const li = document.createElement("li");
    li.textContent = `#${i + 1} - ${s}`;
    scoreList.appendChild(li);
  });
}

/* =========================
   GAME SPEED CONTROL
   ========================= */
function restartLoop() {
  clearInterval(gameLoop);
  gameLoop = setInterval(gameUpdate, gameSpeed);
}

/* =========================
   CONTROLS (ARROW KEYS)
   ========================= */
document.addEventListener("keydown", (e) => {
  if (e.key === "ArrowUp") direction = { x: 0, y: -1 };
  if (e.key === "ArrowDown") direction = { x: 0, y: 1 };
  if (e.key === "ArrowLeft") direction = { x: -1, y: 0 };
  if (e.key === "ArrowRight") direction = { x: 1, y: 0 };
});

/* =========================
   START GAME BUTTON
   ========================= */
startBtn.addEventListener("click", () => {
  startScreen.classList.add("hidden");
  initGame();
  updateLeaderboard();
  gameLoop = setInterval(gameUpdate, gameSpeed);
});

/* =========================
   RESTART BUTTON
   ========================= */
restartBtn.addEventListener("click", () => {
  gameOverScreen.classList.add("hidden");
  initGame();
  gameLoop = setInterval(gameUpdate, gameSpeed);
});