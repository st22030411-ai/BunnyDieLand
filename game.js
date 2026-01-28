const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const screamer = document.getElementById("screamer");

const eatSound = new Audio("assets/sounds/eat.mp3");
const poopSound = new Audio("assets/sounds/poop.mp3");
const screamSound = new Audio("assets/sounds/scream.mp3");

const grid = 30;

canvas.width = 420;
canvas.height = 420; // múltiplo de 30


// images
const headImg = new Image();
headImg.src = "assets/images/cabeza.png";

const bodyImg = new Image();
bodyImg.src = "assets/images/bodysnake.png";

const bunnyImg = new Image();
bunnyImg.src = "assets/images/bunny.jpeg";

const poopImg = new Image();
poopImg.src = "assets/images/poop.png";

let snake, food, dx, dy, score;
let poop = null;
let paused = false;

function init() {
    snake = [{ x: 300, y: 300 }];
    dx = grid;
    dy = 0;
    score = 0;
    poop = null;
    paused = false;
    scoreEl.textContent = score;
    food = randomFood();
}

function randomFood() {
    let pos;
    do {
        pos = {
            x: Math.floor(Math.random() * (canvas.width / grid)) * grid,
            y: Math.floor(Math.random() * (canvas.height / grid)) * grid
        };
    } while (
        snake.some(p => p.x === pos.x && p.y === pos.y) ||
        (poop && poop.x === pos.x && poop.y === pos.y)
    );
    return pos;
}

function spawnPoop(tail) {
    if (poop) return; // already exists

    poop = { x: tail.x, y: tail.y };
    poopSound.play();

    setTimeout(() => {
        poop = null;
    }, 3000); // real 2 seconds
}

function update() {
    if (paused) return;

    const head = {
        x: snake[0].x + dx,
        y: snake[0].y + dy
    };

    // wall collision
    if (
        head.x < 0 ||
        head.y < 0 ||
        head.x >= canvas.width ||
        head.y >= canvas.height
    ) return reset();

    // body collision
    if (snake.some(p => p.x === head.x && p.y === head.y)) return reset();

    // poop collision
    if (poop && head.x === poop.x && head.y === poop.y) return reset();

    snake.unshift(head);

    // eat rabbit
    if (head.x === food.x && head.y === food.y) {
        score++;
        scoreEl.textContent = score;
        eatSound.play();
        food = randomFood();

        if (score % 6 === 0) {
            spawnPoop(snake[snake.length - 1]);
        }

        if (score % 15 === 0) {
            paused = true;
            screamer.style.display = "flex";
            screamSound.play();

            setTimeout(() => {
                screamer.style.display = "none";
                paused = false;
            }, 3000);
        }

    } else {
        snake.pop();
    }
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.drawImage(bunnyImg, food.x, food.y, grid, grid);

    if (poop) {
        ctx.drawImage(poopImg, poop.x, poop.y, grid, grid);
    }

    snake.forEach((p, i) => {
        ctx.drawImage(i === 0 ? headImg : bodyImg, p.x, p.y, grid, grid);
    });
}

function gameLoop() {
    update();
    draw();
}
function reset() {
    paused = true;

    setTimeout(() => {
        init();
        paused = false;
    }, 500);
}


function move(dir) {
    if (dir === "up" && dy === 0) { dx = 0; dy = -grid; }
    if (dir === "down" && dy === 0) { dx = 0; dy = grid; }
    if (dir === "left" && dx === 0) { dx = -grid; dy = 0; }
    if (dir === "right" && dx === 0) { dx = grid; dy = 0; }
}

document.addEventListener("keydown", e => {
    if (e.key === "ArrowUp") move("up");
    if (e.key === "ArrowDown") move("down");
    if (e.key === "ArrowLeft") move("left");
    if (e.key === "ArrowRight") move("right");
});

document.addEventListener("click", () => {
    eatSound.play().then(() => eatSound.pause());
}, { once: true });

init();
setInterval(gameLoop, 120);
