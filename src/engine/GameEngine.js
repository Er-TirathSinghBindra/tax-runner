export const CONFIG = {
    CANVAS_WIDTH: 1280,
    CANVAS_HEIGHT: 720,
    CELL_SIZE: 32,
    COLS: 40,
    ROWS: 22,
    GAME_SPEED: 20, // Faster tick rate for smoother input handling (player moves every X ticks)
    // Actually, to implement "Player moves every X, Enemy moves every Y", we update every tick.
    PLAYER_SPEED: 3, // Move every 3 ticks
    COST_OF_LIVING_INTERVAL: 1000,
    COST_OF_LIVING_AMOUNT: 1,
    ASSET_VALUE: 10,
    TOTAL_ASSETS: 60,
    INITIAL_NET_WORTH: 50,
    ENEMY_TYPES: {
        INCOME_TAX: { name: 'Income Tax', color: '#ff4444', emoji: '👹', behavior: 'chase', speed: 4 },    // Fast
        INFLATION: { name: 'Inflation', color: '#ff8800', emoji: '🔥', behavior: 'random', speed: 5 },     // Medium
        RENT: { name: 'Rent', color: '#bb44ff', emoji: '🏠', behavior: 'ambush', speed: 6 },          // Slower
        AUDIT: { name: 'Audit', color: '#4488ff', emoji: '📋', behavior: 'slow', speed: 8 }           // Slowest
    }
};

export class GameEngine {
    constructor(onGameOver) {
        this.onGameOver = onGameOver;
        this.tickCount = 0;
        this.reset();
    }

    reset() {
        this.tickCount = 0;
        this.maze = this.generateMaze(CONFIG.COLS, CONFIG.ROWS);
        this.score = CONFIG.INITIAL_NET_WORTH;
        this.highScore = 0; // Loaded externally
        this.gameOver = false;
        this.gameOverReason = '';
        this.lastCoLTime = Date.now();

        // Spawn Player
        this.player = {
            x: 1, // Start connected to maze logic usually
            y: 1,
            dx: 0,
            dy: 0,
            nextDx: 0,
            nextDy: 0,
            emoji: '😟'
        };
        // Verify start position is free
        while (this.isWall(this.player.x, this.player.y)) {
            this.player.x++;
        }

        // Spawn Enemies
        this.enemies = [
            this.createEnemy(CONFIG.COLS - 2, 1, CONFIG.ENEMY_TYPES.INCOME_TAX),
            this.createEnemy(1, CONFIG.ROWS - 2, CONFIG.ENEMY_TYPES.INFLATION),
            this.createEnemy(CONFIG.COLS - 2, CONFIG.ROWS - 2, CONFIG.ENEMY_TYPES.RENT),
            this.createEnemy(Math.floor(CONFIG.COLS / 2), 1, CONFIG.ENEMY_TYPES.AUDIT)
        ];
        // Ensure enemies are on free cells
        this.enemies.forEach(e => {
            while (this.isWall(e.x, e.y)) {
                e.x--;
            }
        });


        this.assets = [];
        this.spawnAssets();
    }

    createEnemy(x, y, type) {
        return {
            x, y,
            ...type,
            dx: 0, dy: 0
        };
    }

    generateMaze(cols, rows) {
        // Recursive Backtracker
        // 1 = Wall, 0 = Path. Initialize all walls.
        let maze = Array(rows).fill().map(() => Array(cols).fill(1));

        const stack = [];
        const startX = 1;
        const startY = 1;

        maze[startY][startX] = 0;
        stack.push([startX, startY]);

        const directions = [
            [0, -2], [0, 2], [-2, 0], [2, 0] // Jump 2 cells
        ];

        while (stack.length > 0) {
            const current = stack[stack.length - 1];
            const [cx, cy] = current;

            // Find unvisited neighbors
            const neighbors = [];
            for (let [dx, dy] of directions) {
                const nx = cx + dx;
                const ny = cy + dy;
                if (nx > 0 && nx < cols - 1 && ny > 0 && ny < rows - 1 && maze[ny][nx] === 1) {
                    neighbors.push([nx, ny, cx + dx / 2, cy + dy / 2]); // Store neighbor and wall-between
                }
            }

            if (neighbors.length > 0) {
                const [nx, ny, wx, wy] = neighbors[Math.floor(Math.random() * neighbors.length)];
                maze[wy][wx] = 0; // Remove wall between
                maze[ny][nx] = 0; // Mark neighbor visited
                stack.push([nx, ny]);
            } else {
                stack.pop();
            }
        }

        // Add imperfections (loops for Pac-Man style)
        // Remove random internal walls
        for (let i = 0; i < cols * rows * 0.05; i++) {
            const x = Math.floor(Math.random() * (cols - 2)) + 1;
            const y = Math.floor(Math.random() * (rows - 2)) + 1;
            if (maze[y][x] === 1) maze[y][x] = 0;
        }

        return maze;
    }

    isWall(x, y) {
        if (x < 0 || x >= CONFIG.COLS || y < 0 || y >= CONFIG.ROWS) return true;
        return this.maze[y][x] === 1;
    }

    spawnAssets() {
        this.assets = [];
        let count = 0;
        let attempts = 0;
        while (count < CONFIG.TOTAL_ASSETS && attempts < 2000) {
            attempts++;
            const x = Math.floor(Math.random() * CONFIG.COLS);
            const y = Math.floor(Math.random() * CONFIG.ROWS);
            if (!this.isWall(x, y) && !(x === this.player.x && y === this.player.y)) {
                this.assets.push({ x, y, emoji: '💵' });
                count++;
            }
        }
    }

    setPlayerDirection(dx, dy) {
        // Queue direction update
        this.player.nextDx = dx;
        this.player.nextDy = dy;
    }

    update(time) {
        if (this.gameOver) return;
        this.tickCount++;

        // Player Movement (every PLAYER_SPEED ticks)
        if (this.tickCount % CONFIG.PLAYER_SPEED === 0) {
            this.updatePlayer();
        }

        // Enemy Movement (variable speeds)
        this.enemies.forEach(enemy => {
            if (this.tickCount % enemy.speed === 0) {
                this.moveEnemy(enemy);
            }
        });

        // Collision Check (continuous)
        if (this.enemies.some(e => e.x === this.player.x && e.y === this.player.y)) {
            this.endGame('Caught by Tax Collector!');
        }

        // Cost of Living
        if (time - this.lastCoLTime > CONFIG.COST_OF_LIVING_INTERVAL) {
            this.score -= CONFIG.COST_OF_LIVING_AMOUNT;
            this.lastCoLTime = time;
            if (this.score <= 0) {
                this.score = 0;
                this.endGame('Bankrupted by Living Costs!');
            }
        }
    }

    updatePlayer() {
        // 1. Try Turn
        if ((this.player.nextDx !== 0 || this.player.nextDy !== 0) &&
            !this.isWall(this.player.x + this.player.nextDx, this.player.y + this.player.nextDy)) {
            this.player.dx = this.player.nextDx;
            this.player.dy = this.player.nextDy;
        }

        // 2. Move
        if (!this.isWall(this.player.x + this.player.dx, this.player.y + this.player.dy)) {
            this.player.x += this.player.dx;
            this.player.y += this.player.dy;
        }

        // Asset Collection
        const prevCount = this.assets.length;
        this.assets = this.assets.filter(a => !(a.x === this.player.x && a.y === this.player.y));
        if (this.assets.length < prevCount) {
            this.score += CONFIG.ASSET_VALUE;
            if (this.assets.length === 0) this.spawnAssets();
        }
    }

    moveEnemy(enemy) {
        const dirs = [[0, 1], [0, -1], [1, 0], [-1, 0]];
        // Only valid moves
        // Filter out moves that reverse direction immediately to avoid jitter? 
        // Simple random/chase logic for now.
        let possible = dirs.filter(([dx, dy]) => !this.isWall(enemy.x + dx, enemy.y + dy));

        if (possible.length === 0) return;

        let move = possible[Math.floor(Math.random() * possible.length)];

        if (enemy.behavior === 'chase' || enemy.behavior === 'ambush') {
            let targets = [[0, 0]]; // offset to player
            if (enemy.behavior === 'ambush') {
                // Target where play goes
                // Just same as chase for now but with different speed
            }

            let best = move;
            let minDist = Infinity;
            possible.forEach(([dx, dy]) => {
                const d = Math.hypot((enemy.x + dx) - this.player.x, (enemy.y + dy) - this.player.y);
                if (d < minDist) {
                    minDist = d;
                    best = [dx, dy];
                }
            });
            if (Math.random() > 0.2) move = best;
        }

        enemy.x += move[0];
        enemy.y += move[1];
    }

    endGame(reason) {
        this.gameOver = true;
        this.gameOverReason = reason;
        if (this.onGameOver) this.onGameOver(this.score);
    }

    getState() {
        return {
            player: this.player,
            enemies: this.enemies,
            assets: this.assets,
            maze: this.maze,
            score: this.score,
            highScore: this.highScore, // Managed externally but useful if engine keeps it?
            gameOver: this.gameOver,
            gameOverReason: this.gameOverReason,
            config: CONFIG
        };
    }
}
