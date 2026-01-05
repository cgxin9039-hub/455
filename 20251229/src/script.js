const CONFIG = {
    easy: { rows: 9, cols: 9, mines: 10 },
    medium: { rows: 16, cols: 16, mines: 40 },
    hard: { rows: 16, cols: 30, mines: 99 }
};

let board = [], gameOver = false, timer = 0, timerInterval = null;
let revealedCount = 0;
let flaggedMines = 0;
let firstClick = true; // 新增：追蹤是否為第一次點擊

const gridEl = document.getElementById('grid');
const mineCountEl = document.getElementById('mine-count');
const timerEl = document.getElementById('timer');
const diffSelect = document.getElementById('difficulty');
const resetBtn = document.getElementById('reset-btn');

function initGame() {
    const { rows, cols, mines } = CONFIG[diffSelect.value];
    board = [];
    gameOver = false;
    firstClick = true; // 重設第一次點擊狀態
    revealedCount = 0;
    flaggedMines = 0;
    stopTimer();
    timer = 0;
    timerEl.innerText = 0;
    mineCountEl.innerText = mines;

    gridEl.innerHTML = '';
    gridEl.style.gridTemplateColumns = `repeat(${cols}, 25px)`;

    for (let r = 0; r < rows; r++) {
        board[r] = [];
        for (let c = 0; c < cols; c++) {
            const el = document.createElement('div');
            el.classList.add('cell');
            el.addEventListener('click', () => handleClick(r, c));
            el.addEventListener('contextmenu', (e) => {
                e.preventDefault();
                handleRightClick(r, c);
            });
            gridEl.appendChild(el);
            board[r][c] = { r, c, isMine: false, isRevealed: false, isFlagged: false, count: 0, el };
        }
    }
}

// 新增：埋雷邏輯，避開第一次點擊的座標 (startR, startC)
function placeMines(startR, startC) {
    const { rows, cols, mines } = CONFIG[diffSelect.value];
    let minesPlaced = 0;
    
    while (minesPlaced < mines) {
        let r = Math.floor(Math.random() * rows);
        let c = Math.floor(Math.random() * cols);
        
        // 核心邏輯：地雷不能放在起點，也不能放在起點周圍的 8 格 (讓開局更順暢)
        const isSafeZone = Math.abs(r - startR) <= 1 && Math.abs(c - startC) <= 1;
        
        if (!board[r][c].isMine && !isSafeZone) {
            board[r][c].isMine = true;
            minesPlaced++;
        }
    }

    // 埋完雷後計算數字
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            if (board[r][c].isMine) continue;
            board[r][c].count = countAround(r, c);
        }
    }
}

function countAround(r, c) {
    let count = 0;
    for (let i = -1; i <= 1; i++) {
        for (let j = -1; j <= 1; j++) {
            if (board[r+i] && board[r+i][c+j]?.isMine) count++;
        }
    }
    return count;
}

function handleClick(r, c) {
    if (gameOver || board[r][c].isRevealed || board[r][c].isFlagged) return;

    // 如果是第一次點擊，此時才開始埋雷
    if (firstClick) {
        placeMines(r, c);
        startTimer();
        firstClick = false;
    }

    const cell = board[r][c];
    cell.isRevealed = true;
    cell.el.classList.add('revealed');

    if (cell.isMine) {
        revealAllMines();
        endGame("💣 炸彈引爆！遊戲結束。");
        return;
    }

    revealedCount++;
    if (cell.count > 0) {
        cell.el.innerText = cell.count;
        cell.el.classList.add(`n${cell.count}`);
    } else {
        // 自動展開
        for (let i = -1; i <= 1; i++) {
            for (let j = -1; j <= 1; j++) {
                if (board[r+i] && board[r+i][c+j]) handleClick(r+i, c+j);
            }
        }
    }

    checkWin();
}

function handleRightClick(r, c) {
    if (gameOver || board[r][c].isRevealed) return;
    const cell = board[r][c];
    cell.isFlagged = !cell.isFlagged;
    cell.el.classList.toggle('flagged');
    
    const { mines } = CONFIG[diffSelect.value];
    flaggedMines += cell.isFlagged ? 1 : -1;
    mineCountEl.innerText = mines - flaggedMines;
}

function startTimer() {
    if (timerInterval) return;
    timerInterval = setInterval(() => {
        timer++;
        timerEl.innerText = timer;
    }, 1000);
}

function stopTimer() {
    clearInterval(timerInterval);
    timerInterval = null;
}

function revealAllMines() {
    board.flat().forEach(cell => {
        if (cell.isMine) {
            cell.el.classList.add('mine');
            cell.el.innerText = '💣';
        }
    });
}

function checkWin() {
    const { rows, cols, mines } = CONFIG[diffSelect.value];
    if (revealedCount === (rows * cols) - mines) {
        endGame("🏆 恭喜！你成功排除了所有地雷！");
    }
}

function endGame(msg) {
    gameOver = true;
    stopTimer();
    setTimeout(() => alert(msg), 100);
}

resetBtn.addEventListener('click', initGame);
diffSelect.addEventListener('change', initGame);

initGame();