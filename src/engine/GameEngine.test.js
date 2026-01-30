import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { GameEngine, CONFIG } from './GameEngine';

// Mock localStorage
const localStorageMock = (function () {
    let store = {};
    return {
        getItem: function (key) {
            return store[key] || null;
        },
        setItem: function (key, value) {
            store[key] = value.toString();
        },
        clear: function () {
            store = {};
        }
    };
})();

Object.defineProperty(window, 'localStorage', {
    value: localStorageMock
});

describe('GameEngine', () => {
    let engine;

    beforeEach(() => {
        vi.useFakeTimers();
        window.localStorage.clear();
        engine = new GameEngine();

        // Clear maze (all 0s) to make movement tests easy
        // We'll add walls manually in specific tests
        engine.maze = engine.maze.map(row => row.map(() => 0));

        // Clear enemies and assets to prevent random interference
        engine.enemies.forEach(e => { e.x = -1; e.y = -1; });
        engine.assets = [];
    });

    afterEach(() => {
        vi.useRealTimers();
        vi.restoreAllMocks();
    });

    it('should initialize with default state', () => {
        // Create fresh engine to check init logic
        const newEngine = new GameEngine();
        const state = newEngine.getState();
        expect(state.score).toBe(CONFIG.INITIAL_NET_WORTH);
        expect(state.enemies.length).toBe(4);
        expect(state.gameOver).toBe(false);
    });

    it('should load high score from localStorage', () => {
        window.localStorage.setItem('taxRunHighScore', '1000');
        const newEngine = new GameEngine();
        expect(newEngine.getState().highScore).toBe(1000);
    });

    it('should move player into free space', () => {
        const cx = Math.floor(CONFIG.COLS / 2);
        const cy = Math.floor(CONFIG.ROWS / 2);

        engine.player.x = cx;
        engine.player.y = cy;

        engine.setPlayerDirection(1, 0);

        // Player moves every PLAYER_SPEED ticks
        for (let i = 0; i < CONFIG.PLAYER_SPEED; i++) {
            engine.update(Date.now());
        }

        expect(engine.player.x).toBe(cx + 1);
        expect(engine.player.y).toBe(cy);
        expect(engine.player.dx).toBe(1);
    });

    it('should stop player at wall', () => {
        const cx = Math.floor(CONFIG.COLS / 2);
        const cy = Math.floor(CONFIG.ROWS / 2);

        engine.player.x = cx;
        engine.player.y = cy;

        // Place wall at (cx+1, cy)
        engine.maze[cy][cx + 1] = 1;

        engine.setPlayerDirection(1, 0);

        for (let i = 0; i < CONFIG.PLAYER_SPEED; i++) {
            engine.update(Date.now());
        }

        expect(engine.player.x).toBe(cx);
        expect(engine.player.dx).toBe(0);
    });

    it('should collect assets and increase score', () => {
        const cx = Math.floor(CONFIG.COLS / 2);
        const cy = Math.floor(CONFIG.ROWS / 2);

        engine.player.x = cx;
        engine.player.y = cy;

        // Place asset at destination (cx+1, cy)
        engine.assets = [{ x: cx + 1, y: cy, emoji: '💵' }];

        const initialScore = engine.score;
        engine.setPlayerDirection(1, 0);

        for (let i = 0; i < CONFIG.PLAYER_SPEED; i++) {
            engine.update(Date.now());
        }

        expect(engine.score).toBe(initialScore + CONFIG.ASSET_VALUE);
        expect(engine.assets.length).toBe(0);
    });

    it('should respawn assets when all collected', () => {
        vi.spyOn(Math, 'random').mockReturnValue(0.5);

        const cx = Math.floor(CONFIG.COLS / 2);
        const cy = Math.floor(CONFIG.ROWS / 2);
        engine.player.x = cx;
        engine.player.y = cy;

        // 1 asset left at destination
        engine.assets = [{ x: cx + 1, y: cy }];

        engine.setPlayerDirection(1, 0);

        for (let i = 0; i < CONFIG.PLAYER_SPEED; i++) {
            engine.update(Date.now());
        }

        // Should have respawned
        expect(engine.assets.length).toBe(CONFIG.TOTAL_ASSETS);
    });

    it('should end game on enemy collision', () => {
        const cx = Math.floor(CONFIG.COLS / 2);
        const cy = Math.floor(CONFIG.ROWS / 2);

        engine.player.x = cx;
        engine.player.y = cy;

        // Enemy at same pos
        engine.enemies[0].x = cx;
        engine.enemies[0].y = cy;

        engine.update(Date.now());

        expect(engine.gameOver).toBe(true);
    });

    it('should drain score due to cost of living', () => {
        const startScore = engine.score;
        // set lastCoLTime to 0
        engine.lastCoLTime = 0;

        // update with time > interval
        engine.update(CONFIG.COST_OF_LIVING_INTERVAL + 10);

        expect(engine.score).toBe(startScore - CONFIG.COST_OF_LIVING_AMOUNT);
    });

    it('should end game on bankruptcy', () => {
        engine.score = 1;
        engine.lastCoLTime = 0;

        engine.update(CONFIG.COST_OF_LIVING_INTERVAL + 10);

        expect(engine.score).toBe(0);
        expect(engine.gameOver).toBe(true);
        expect(engine.gameOverReason).toBe('Bankrupted by Living Costs!');
    });

    it('should move enemies', () => {
        const enemy = engine.enemies[0]; // Income Tax (fastest, typically speed 4?)
        // Ensure enemy is at a valid spot
        enemy.x = 5;
        enemy.y = 5;

        // Mock enemy speed to be 1 for test simplicity or loop enough times
        const clicks = enemy.speed || 1;

        // Loop enough times to trigger move
        for (let i = 0; i < clicks; i++) {
            engine.update(Date.now());
        }

        // Should have moved
        // Note: Mocked maze is all 0s, so it should move.
        // But with mock random, it might pick a valid dir.
        // We just check if x or y changed, or checks logic calls moveEnemy
        // We can spy on moveEnemy?
        // Or check position.

        // To be safe against random "wait" (not implemented) or "back and forth",
        // we assume it moves.
        // Actually, if we want to be sure, we can spy on moveEnemy method of the instance.
        const spy = vi.spyOn(engine, 'moveEnemy');

        // Reset ticks
        engine.tickCount = 0;
        for (let i = 0; i < clicks; i++) {
            engine.update(Date.now());
        }

        expect(spy).toHaveBeenCalled();
    });
});
