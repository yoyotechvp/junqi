class JunqiGame {
    constructor() {
        this.board = [];
        this.currentPlayer = 'player';
        this.selectedPiece = null;
        this.gameStatus = 'playing';
        this.playerPieces = 25;
        this.computerPieces = 25;
        this.initializeBoard();
        this.setupEventListeners();
    }

    initializeBoard() {
        const boardElement = document.getElementById('game-board');
        boardElement.innerHTML = '';

        // 初始化棋盘数组
        for (let row = 0; row < 10; row++) {
            this.board[row] = [];
            for (let col = 0; col < 5; col++) {
                this.board[row][col] = null;
                const cell = document.createElement('div');
                cell.className = 'cell';
                cell.dataset.row = row;
                cell.dataset.col = col;
                boardElement.appendChild(cell);
            }
        }

        // 放置行营
        const campPositions = [
            [0, 1], [0, 3], [2, 0], [2, 2], [2, 4],
            [7, 0], [7, 2], [7, 4], [9, 1], [9, 3]
        ];
        campPositions.forEach(([row, col]) => {
            const cell = document.querySelector(`.cell[data-row="${row}"][data-col="${col}"]`);
            cell.classList.add('camp');
        });

        // 放置铁路
        const railwayPositions = [
            [0, 0], [0, 2], [0, 4],
            [1, 0], [1, 2], [1, 4],
            [2, 1], [2, 3],
            [3, 0], [3, 2], [3, 4],
            [4, 0], [4, 2], [4, 4],
            [5, 0], [5, 2], [5, 4],
            [6, 0], [6, 2], [6, 4],
            [7, 1], [7, 3],
            [8, 0], [8, 2], [8, 4],
            [9, 0], [9, 2], [9, 4]
        ];
        railwayPositions.forEach(([row, col]) => {
            const cell = document.querySelector(`.cell[data-row="${row}"][data-col="${col}"]`);
            cell.classList.add('railway');
        });

        // 放置大本营
        const headquartersPositions = [[0, 2], [9, 2]];
        headquartersPositions.forEach(([row, col]) => {
            const cell = document.querySelector(`.cell[data-row="${row}"][data-col="${col}"]`);
            cell.classList.add('headquarters');
        });

        // 初始化棋子
        this.setupPieces();
    }

    setupPieces() {
        // 棋子类型和数量
        const pieceTypes = {
            '司令': 1,
            '军长': 1,
            '师长': 2,
            '旅长': 2,
            '团长': 2,
            '营长': 2,
            '连长': 3,
            '排长': 3,
            '工兵': 3,
            '地雷': 3,
            '炸弹': 2,
            '军旗': 1
        };

        // 玩家棋子布局（底部）
        const playerPieces = this.generatePieces(pieceTypes, 'player');
        this.placePieces(playerPieces, 5, 9, true);

        // 电脑棋子布局（顶部）
        const computerPieces = this.generatePieces(pieceTypes, 'computer');
        this.placePieces(computerPieces, 0, 4, false);
    }

    generatePieces(pieceTypes, owner) {
        const pieces = [];
        for (const [type, count] of Object.entries(pieceTypes)) {
            for (let i = 0; i < count; i++) {
                pieces.push({ type, owner, revealed: false });
            }
        }
        // 随机打乱棋子
        return this.shuffleArray(pieces);
    }

    shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }

    placePieces(pieces, startRow, endRow, isPlayer) {
        let pieceIndex = 0;
        for (let row = startRow; row <= endRow; row++) {
            for (let col = 0; col < 5; col++) {
                // 跳过水域
                if (this.isWater(row, col)) continue;
                if (pieceIndex < pieces.length) {
                    const piece = pieces[pieceIndex];
                    this.board[row][col] = piece;
                    this.renderPiece(row, col, piece);
                    pieceIndex++;
                }
            }
        }
    }

    isWater(row, col) {
        const waterPositions = [
            [1, 1], [1, 3], [2, 1], [2, 3],
            [7, 1], [7, 3], [8, 1], [8, 3]
        ];
        return waterPositions.some(([r, c]) => r === row && c === col);
    }

    renderPiece(row, col, piece) {
        const cell = document.querySelector(`.cell[data-row="${row}"][data-col="${col}"]`);
        if (cell) {
            cell.innerHTML = '';
            const pieceElement = document.createElement('div');
            pieceElement.className = `piece ${piece.owner} ${piece.revealed ? '' : 'hidden'}`;
            pieceElement.textContent = piece.revealed ? piece.type : '';
            pieceElement.dataset.type = piece.type;
            pieceElement.dataset.owner = piece.owner;
            cell.appendChild(pieceElement);
        }
    }

    setupEventListeners() {
        const board = document.getElementById('game-board');
        board.addEventListener('click', (e) => {
            if (this.gameStatus !== 'playing') return;
            if (e.target.classList.contains('cell')) {
                this.handleCellClick(e.target);
            } else if (e.target.classList.contains('piece')) {
                this.handlePieceClick(e.target);
            }
        });

        document.getElementById('restart-btn').addEventListener('click', () => {
            this.restartGame();
        });
    }

    handleCellClick(cell) {
        if (!this.selectedPiece) return;

        const row = parseInt(cell.dataset.row);
        const col = parseInt(cell.dataset.col);

        if (this.isValidMove(this.selectedPiece.row, this.selectedPiece.col, row, col)) {
            this.movePiece(this.selectedPiece.row, this.selectedPiece.col, row, col);
        }
    }

    handlePieceClick(pieceElement) {
        const cell = pieceElement.parentElement;
        const row = parseInt(cell.dataset.row);
        const col = parseInt(cell.dataset.col);
        const piece = this.board[row][col];

        if (piece.owner !== this.currentPlayer) return;

        // 翻棋逻辑：如果棋子未揭示，则先揭示
        if (!piece.revealed) {
            piece.revealed = true;
            this.renderPiece(row, col, piece);
            // 翻棋后切换到电脑回合
            this.switchPlayer();
            return;
        }

        if (this.selectedPiece) {
            this.deselectPiece();
        }

        this.selectPiece(row, col, piece);
    }

    selectPiece(row, col, piece) {
        this.selectedPiece = { row, col, piece };
        const pieceElement = document.querySelector(`.cell[data-row="${row}"][data-col="${col}"] .piece`);
        pieceElement.classList.add('selected');
    }

    deselectPiece() {
        if (this.selectedPiece) {
            const pieceElement = document.querySelector(`.cell[data-row="${this.selectedPiece.row}"][data-col="${this.selectedPiece.col}"] .piece`);
            pieceElement.classList.remove('selected');
            this.selectedPiece = null;
        }
    }

    isValidMove(fromRow, fromCol, toRow, toCol) {
        // 检查是否是水域
        if (this.isWater(toRow, toCol)) return false;

        // 检查是否在棋盘范围内
        if (toRow < 0 || toRow >= 10 || toCol < 0 || toCol >= 5) return false;

        // 检查是否是相邻单元格
        const rowDiff = Math.abs(fromRow - toRow);
        const colDiff = Math.abs(fromCol - toCol);
        if (!((rowDiff === 1 && colDiff === 0) || (rowDiff === 0 && colDiff === 1))) return false;

        // 检查目标位置是否有自己的棋子
        const targetPiece = this.board[toRow][toCol];
        if (targetPiece && targetPiece.owner === this.currentPlayer) return false;

        return true;
    }

    movePiece(fromRow, fromCol, toRow, toCol) {
        const movingPiece = this.board[fromRow][fromCol];
        const targetPiece = this.board[toRow][toCol];

        // 揭示移动的棋子
        if (!movingPiece.revealed) {
            movingPiece.revealed = true;
            this.renderPiece(fromRow, fromCol, movingPiece);
        }

        // 处理吃子逻辑
        if (targetPiece) {
            if (!targetPiece.revealed) {
                targetPiece.revealed = true;
                this.renderPiece(toRow, toCol, targetPiece);
            }

            const result = this.comparePieces(movingPiece, targetPiece);
            if (result === 'win') {
                // 移动方胜利，吃掉对方棋子
                this.board[toRow][toCol] = movingPiece;
                this.board[fromRow][fromCol] = null;
                this.updatePieceCount(targetPiece.owner, -1);
                this.renderPiece(toRow, toCol, movingPiece);
                const fromCell = document.querySelector(`.cell[data-row="${fromRow}"][data-col="${fromCol}"]`);
                fromCell.innerHTML = '';

                // 检查是否获胜
                if (targetPiece.type === '军旗') {
                    this.endGame(this.currentPlayer);
                }
            } else if (result === 'lose') {
                // 移动方失败，自己被吃
                this.board[fromRow][fromCol] = null;
                this.updatePieceCount(movingPiece.owner, -1);
                const fromCell = document.querySelector(`.cell[data-row="${fromRow}"][data-col="${fromCol}"]`);
                fromCell.innerHTML = '';
            } else if (result === 'draw') {
                // 平局，双方都被吃
                this.board[fromRow][fromCol] = null;
                this.board[toRow][toCol] = null;
                this.updatePieceCount(movingPiece.owner, -1);
                this.updatePieceCount(targetPiece.owner, -1);
                const fromCell = document.querySelector(`.cell[data-row="${fromRow}"][data-col="${fromCol}"]`);
                const toCell = document.querySelector(`.cell[data-row="${toRow}"][data-col="${toCol}"]`);
                fromCell.innerHTML = '';
                toCell.innerHTML = '';
            }
        } else {
            // 移动到空位置
            this.board[toRow][toCol] = movingPiece;
            this.board[fromRow][fromCol] = null;
            this.renderPiece(toRow, toCol, movingPiece);
            const fromCell = document.querySelector(`.cell[data-row="${fromRow}"][data-col="${fromCol}"]`);
            fromCell.innerHTML = '';
        }

        this.deselectPiece();
        this.switchPlayer();
    }

    comparePieces(attacker, defender) {
        // 特殊规则
        if (attacker.type === '工兵' && defender.type === '地雷') {
            return 'win';
        }
        if (attacker.type === '炸弹' || defender.type === '炸弹') {
            return 'draw';
        }
        if (attacker.type === '军旗' || defender.type === '军旗') {
            return attacker.type === '军旗' ? 'lose' : 'win';
        }
        if (defender.type === '地雷' && attacker.type !== '工兵') {
            return 'lose';
        }

        // 普通棋子比较
        const rank = {
            '司令': 13,
            '军长': 12,
            '师长': 11,
            '旅长': 10,
            '团长': 9,
            '营长': 8,
            '连长': 7,
            '排长': 6,
            '工兵': 5
        };

        if (rank[attacker.type] > rank[defender.type]) {
            return 'win';
        } else if (rank[attacker.type] < rank[defender.type]) {
            return 'lose';
        } else {
            return 'draw';
        }
    }

    updatePieceCount(owner, change) {
        if (owner === 'player') {
            this.playerPieces += change;
            document.getElementById('player-pieces').textContent = this.playerPieces;
        } else {
            this.computerPieces += change;
            document.getElementById('computer-pieces').textContent = this.computerPieces;
        }
    }

    switchPlayer() {
        this.currentPlayer = this.currentPlayer === 'player' ? 'computer' : 'player';
        document.getElementById('status-message').textContent = `${this.currentPlayer === 'player' ? '玩家' : '电脑'}回合`;

        if (this.currentPlayer === 'computer') {
            setTimeout(() => this.computerMove(), 1000);
        }
    }

    computerMove() {
        // 检查是否有未揭示的电脑棋子
        const hiddenPieces = [];
        for (let row = 0; row < 10; row++) {
            for (let col = 0; col < 5; col++) {
                const piece = this.board[row][col];
                if (piece && piece.owner === 'computer' && !piece.revealed) {
                    hiddenPieces.push({ row, col, piece });
                }
            }
        }

        // 如果有未揭示的棋子，随机选择一个揭示
        if (hiddenPieces.length > 0) {
            const randomPiece = hiddenPieces[Math.floor(Math.random() * hiddenPieces.length)];
            randomPiece.piece.revealed = true;
            this.renderPiece(randomPiece.row, randomPiece.col, randomPiece.piece);
            // 揭示后切换回玩家回合
            this.switchPlayer();
            return;
        }

        // 收集所有电脑棋子的有效移动
        const validMoves = [];
        for (let row = 0; row < 10; row++) {
            for (let col = 0; col < 5; col++) {
                const piece = this.board[row][col];
                if (piece && piece.owner === 'computer') {
                    // 检查四个方向的移动
                    const directions = [[-1, 0], [1, 0], [0, -1], [0, 1]];
                    for (const [dr, dc] of directions) {
                        const newRow = row + dr;
                        const newCol = col + dc;
                        if (this.isValidMove(row, col, newRow, newCol)) {
                            validMoves.push({ from: { row, col }, to: { newRow, newCol } });
                        }
                    }
                }
            }
        }

        if (validMoves.length > 0) {
            // 随机选择一个移动
            const move = validMoves[Math.floor(Math.random() * validMoves.length)];
            this.movePiece(move.from.row, move.from.col, move.to.newRow, move.to.newCol);
        } else {
            // 没有可移动的棋子，切换回玩家
            this.switchPlayer();
        }
    }

    endGame(winner) {
        this.gameStatus = 'ended';
        document.getElementById('status-message').textContent = `${winner === 'player' ? '玩家' : '电脑'}获胜！`;
    }

    restartGame() {
        this.board = [];
        this.currentPlayer = 'player';
        this.selectedPiece = null;
        this.gameStatus = 'playing';
        this.playerPieces = 25;
        this.computerPieces = 25;
        document.getElementById('player-pieces').textContent = '25';
        document.getElementById('computer-pieces').textContent = '25';
        document.getElementById('status-message').textContent = '游戏开始，玩家先行';
        this.initializeBoard();
    }
}

// 初始化游戏
window.onload = function() {
    new JunqiGame();
};