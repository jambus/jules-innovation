const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const statusDiv = document.getElementById('status');
const restartBtn = document.getElementById('restartBtn');

const BOARD_SIZE = 15;
const CELL_SIZE = 30;
const PADDING = 15; // 棋盘边缘留白
const PIECE_RADIUS = 13;

let board = [];
let gameOver = false;
// 1 = Player (Black), 2 = AI (White)
let currentPlayer = 1;

// 初始化棋盘
function initBoard() {
    board = [];
    for (let i = 0; i < BOARD_SIZE; i++) {
        board[i] = [];
        for (let j = 0; j < BOARD_SIZE; j++) {
            board[i][j] = 0;
        }
    }
}

// 绘制棋盘
function drawBoard() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 绘制背景色（由CSS处理，这里只画线）
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 1;

    for (let i = 0; i < BOARD_SIZE; i++) {
        // 横线
        ctx.beginPath();
        ctx.moveTo(PADDING, PADDING + i * CELL_SIZE);
        ctx.lineTo(canvas.width - PADDING, PADDING + i * CELL_SIZE);
        ctx.stroke();

        // 竖线
        ctx.beginPath();
        ctx.moveTo(PADDING + i * CELL_SIZE, PADDING);
        ctx.lineTo(PADDING + i * CELL_SIZE, canvas.height - PADDING);
        ctx.stroke();
    }

    // 绘制星位 (天元和四个角的点)
    const starPoints = [
        [3, 3], [11, 3], [3, 11], [11, 11], [7, 7]
    ];

    ctx.fillStyle = '#000';
    for (let point of starPoints) {
        ctx.beginPath();
        ctx.arc(PADDING + point[0] * CELL_SIZE, PADDING + point[1] * CELL_SIZE, 3, 0, 2 * Math.PI);
        ctx.fill();
    }
}

// 绘制棋子
function drawPieces() {
    for (let i = 0; i < BOARD_SIZE; i++) {
        for (let j = 0; j < BOARD_SIZE; j++) {
            if (board[i][j] !== 0) {
                drawPiece(i, j, board[i][j]);
            }
        }
    }
}

function drawPiece(x, y, player) {
    ctx.beginPath();
    ctx.arc(PADDING + x * CELL_SIZE, PADDING + y * CELL_SIZE, PIECE_RADIUS, 0, 2 * Math.PI);

    if (player === 1) {
        // 黑棋
        ctx.fillStyle = '#111';
        // 添加一点立体感
        const gradient = ctx.createRadialGradient(
            PADDING + x * CELL_SIZE - 4, PADDING + y * CELL_SIZE - 4, 2,
            PADDING + x * CELL_SIZE, PADDING + y * CELL_SIZE, PIECE_RADIUS
        );
        gradient.addColorStop(0, '#555');
        gradient.addColorStop(1, '#111');
        ctx.fillStyle = gradient;
    } else {
        // 白棋
        ctx.fillStyle = '#eee';
        const gradient = ctx.createRadialGradient(
            PADDING + x * CELL_SIZE - 4, PADDING + y * CELL_SIZE - 4, 2,
            PADDING + x * CELL_SIZE, PADDING + y * CELL_SIZE, PIECE_RADIUS
        );
        gradient.addColorStop(0, '#fff');
        gradient.addColorStop(1, '#ccc');
        ctx.fillStyle = gradient;

        ctx.lineWidth = 1;
        ctx.strokeStyle = '#999';
        ctx.stroke();
    }
    ctx.fill();
}

function render() {
    drawBoard();
    drawPieces();
}

// 初始化游戏
function initGame() {
    initBoard();
    gameOver = false;
    currentPlayer = 1;
    statusDiv.textContent = '你执黑棋 (先手)';
    render();
}

// 处理点击事件
canvas.addEventListener('click', (e) => {
    if (gameOver || currentPlayer !== 1) return; // 玩家1的回合

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left - PADDING;
    const y = e.clientY - rect.top - PADDING;

    // 计算最接近的交点
    const i = Math.round(x / CELL_SIZE);
    const j = Math.round(y / CELL_SIZE);

    if (i >= 0 && i < BOARD_SIZE && j >= 0 && j < BOARD_SIZE && board[i][j] === 0) {
        placePiece(i, j, 1);

        if (!gameOver) {
            currentPlayer = 2;
            statusDiv.textContent = 'AI 思考中...';
            setTimeout(() => makeAIMove(), 50); // 预留给AI
        }
    }
});

function placePiece(x, y, player) {
    board[x][y] = player;
    render();

    if (checkWin(x, y, player)) {
        gameOver = true;
        if (player === 1) {
            statusDiv.textContent = '游戏结束：你赢了！';
            statusDiv.style.color = '#4CAF50';
        } else {
            statusDiv.textContent = '游戏结束：AI赢了！';
            statusDiv.style.color = '#F44336';
        }
    } else if (isBoardFull()) {
        gameOver = true;
        statusDiv.textContent = '游戏结束：平局！';
        statusDiv.style.color = '#ff9800';
    }
}

function checkWin(x, y, player) {
    const directions = [
        [1, 0],  // 水平
        [0, 1],  // 垂直
        [1, 1],  // 主对角线
        [1, -1]  // 副对角线
    ];

    for (let dir of directions) {
        let count = 1;

        // 向一个方向寻找
        let dx = dir[0];
        let dy = dir[1];
        let currX = x + dx;
        let currY = y + dy;
        while (currX >= 0 && currX < BOARD_SIZE && currY >= 0 && currY < BOARD_SIZE && board[currX][currY] === player) {
            count++;
            currX += dx;
            currY += dy;
        }

        // 向反方向寻找
        dx = -dir[0];
        dy = -dir[1];
        currX = x + dx;
        currY = y + dy;
        while (currX >= 0 && currX < BOARD_SIZE && currY >= 0 && currY < BOARD_SIZE && board[currX][currY] === player) {
            count++;
            currX += dx;
            currY += dy;
        }

        if (count >= 5) {
            return true;
        }
    }
    return false;
}

function isBoardFull() {
    for (let i = 0; i < BOARD_SIZE; i++) {
        for (let j = 0; j < BOARD_SIZE; j++) {
            if (board[i][j] === 0) return false;
        }
    }
    return true;
}

// AI 逻辑
function makeAIMove() {
    let bestScore = -Infinity;
    let move = { x: -1, y: -1 };

    // 简单的评分启发式算法
    for (let i = 0; i < BOARD_SIZE; i++) {
        for (let j = 0; j < BOARD_SIZE; j++) {
            if (board[i][j] === 0) {
                let score = evaluateMove(i, j);
                if (score > bestScore) {
                    bestScore = score;
                    move = { x: i, y: j };
                } else if (score === bestScore && Math.random() > 0.5) {
                    // 加入一点随机性，避免AI总是走一样的位置
                    move = { x: i, y: j };
                }
            }
        }
    }

    if (move.x !== -1 && move.y !== -1) {
        placePiece(move.x, move.y, 2);
        if (!gameOver) {
            currentPlayer = 1;
            statusDiv.textContent = '你的回合';
        }
    }
}

function evaluateMove(x, y) {
    let score = 0;

    // 评估AI在这个位置落子的分数 (进攻)
    score += evaluateDirection(x, y, 2) * 1.1;

    // 评估玩家在这个位置落子的分数 (防守)
    score += evaluateDirection(x, y, 1);

    // 稍微倾向于中心位置
    const centerDist = Math.abs(x - 7) + Math.abs(y - 7);
    score -= centerDist * 0.1;

    return score;
}

function evaluateDirection(x, y, player) {
    let totalScore = 0;
    const directions = [
        [1, 0], [0, 1], [1, 1], [1, -1]
    ];

    for (let dir of directions) {
        let count = 1;
        let block = 0;
        let empty = 0;

        // 正向
        let dx = dir[0];
        let dy = dir[1];
        let currX = x + dx;
        let currY = y + dy;
        while (currX >= 0 && currX < BOARD_SIZE && currY >= 0 && currY < BOARD_SIZE) {
            if (board[currX][currY] === player) {
                count++;
            } else if (board[currX][currY] === 0) {
                empty++;
                break;
            } else {
                block++;
                break;
            }
            currX += dx;
            currY += dy;
        }
        if (currX < 0 || currX >= BOARD_SIZE || currY < 0 || currY >= BOARD_SIZE) block++;

        // 反向
        dx = -dir[0];
        dy = -dir[1];
        currX = x + dx;
        currY = y + dy;
        while (currX >= 0 && currX < BOARD_SIZE && currY >= 0 && currY < BOARD_SIZE) {
            if (board[currX][currY] === player) {
                count++;
            } else if (board[currX][currY] === 0) {
                empty++;
                break;
            } else {
                block++;
                break;
            }
            currX += dx;
            currY += dy;
        }
        if (currX < 0 || currX >= BOARD_SIZE || currY < 0 || currY >= BOARD_SIZE) block++;

        // 评分体系
        if (count >= 5) {
            totalScore += 100000;
        } else if (count === 4) {
            if (block === 0) totalScore += 10000; // 活四
            else if (block === 1) totalScore += 1000; // 冲四
        } else if (count === 3) {
            if (block === 0) totalScore += 1000; // 活三
            else if (block === 1) totalScore += 100; // 眠三
        } else if (count === 2) {
            if (block === 0) totalScore += 100; // 活二
            else if (block === 1) totalScore += 10; // 眠二
        } else if (count === 1) {
            if (block === 0) totalScore += 10;
        }
    }
    return totalScore;
}

restartBtn.addEventListener('click', initGame);

// 启动
initGame();
