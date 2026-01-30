import { useEffect, useRef, useState } from 'react';
import { GameEngine, CONFIG } from '../engine/GameEngine';
import { HUD } from './HUD';

export const GameCanvas = ({ highScore, onGameOver }) => {
    const canvasRef = useRef(null);
    const engineRef = useRef(new GameEngine(onGameOver)); // Pass callback
    const [gameState, setGameState] = useState(engineRef.current.getState());

    // Sync high score to engine state if needed manually, or just use prop for HUD
    // Ideally engine doesn't need to know global highscore unless it displays it on Game Over screen internally?
    // Engine 'getState' returns internal highScore which is initialized to 0.
    // We can rely on prop for display.

    useEffect(() => {
        // Update engine callback if it changes (rare)
        engineRef.current.onGameOver = onGameOver;
    }, [onGameOver]);

    useEffect(() => {
        const handleKeyDown = (e) => {
            const key = e.key.toLowerCase();
            // Prevent scrolling
            if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) e.preventDefault();

            if (gameState.gameOver && (e.code === 'Space' || e.code === 'Enter')) {
                engineRef.current.reset();
                return;
            }

            if (key === 'arrowup' || key === 'w') engineRef.current.setPlayerDirection(0, -1);
            if (key === 'arrowdown' || key === 's') engineRef.current.setPlayerDirection(0, 1);
            if (key === 'arrowleft' || key === 'a') engineRef.current.setPlayerDirection(-1, 0);
            if (key === 'arrowright' || key === 'd') engineRef.current.setPlayerDirection(1, 0);
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [gameState.gameOver]);

    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        let animationId;

        const loop = () => {
            const now = Date.now();
            engineRef.current.update(now);
            const state = engineRef.current.getState();

            // Optimization: Only update React state if score/gameover changes to avoid excessive re-renders
            // But we need score for HUD. Score changes often? Only on asset collection. 
            // So checking prev score is good.
            setGameState(prev => {
                if (prev.score !== state.score || prev.gameOver !== state.gameOver) {
                    return { ...state };
                }
                return prev;
            });

            draw(ctx, state);
            animationId = requestAnimationFrame(loop);
        };

        animationId = requestAnimationFrame(loop);
        return () => cancelAnimationFrame(animationId);
    }, []);

    const draw = (ctx, state) => {
        // Clear
        ctx.fillStyle = '#000814';
        ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);

        // Draw Maze
        state.maze.forEach((row, y) => {
            row.forEach((cell, x) => {
                if (cell === 1) {
                    const px = x * CONFIG.CELL_SIZE;
                    const py = y * CONFIG.CELL_SIZE;
                    /* 3D Wall Effect */
                    const grad = ctx.createLinearGradient(px, py, px + CONFIG.CELL_SIZE, py + CONFIG.CELL_SIZE);
                    grad.addColorStop(0, '#0066ff');
                    grad.addColorStop(1, '#0044aa');
                    ctx.fillStyle = grad;
                    ctx.fillRect(px, py, CONFIG.CELL_SIZE, CONFIG.CELL_SIZE);
                    ctx.strokeStyle = '#00aaff';
                    ctx.lineWidth = 2;
                    ctx.strokeRect(px, py, CONFIG.CELL_SIZE, CONFIG.CELL_SIZE);
                }
            });
        });

        // Draw Entities
        const drawEntity = (e) => {
            const px = e.x * CONFIG.CELL_SIZE + CONFIG.CELL_SIZE / 2;
            const py = e.y * CONFIG.CELL_SIZE + CONFIG.CELL_SIZE / 2;

            if (e.color) { // Enemy Glow
                const grad = ctx.createRadialGradient(px, py, 0, px, py, CONFIG.CELL_SIZE / 2);
                grad.addColorStop(0, e.color);
                grad.addColorStop(1, 'transparent');
                ctx.fillStyle = grad;
                ctx.beginPath();
                ctx.arc(px, py, CONFIG.CELL_SIZE / 1.5, 0, Math.PI * 2);
                ctx.fill();
            }

            ctx.font = `${CONFIG.CELL_SIZE - 6}px Arial`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(e.emoji, px, py);
        };

        state.assets.forEach(drawEntity);
        state.enemies.forEach(drawEntity);
        drawEntity(state.player);

        if (state.gameOver) {
            ctx.fillStyle = 'rgba(0,0,0,0.85)';
            ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);

            ctx.fillStyle = '#ff4444';
            ctx.font = 'bold 72px Orbitron';
            ctx.textAlign = 'center';
            ctx.fillText('BANKRUPT!', CONFIG.CANVAS_WIDTH / 2, CONFIG.CANVAS_HEIGHT / 2 - 50);

            ctx.fillStyle = '#fff';
            ctx.font = '32px Orbitron';
            ctx.fillText(state.gameOverReason, CONFIG.CANVAS_WIDTH / 2, CONFIG.CANVAS_HEIGHT / 2 + 20);

            ctx.font = '24px Orbitron';
            ctx.fillStyle = '#ffff';
            ctx.fillText('Press SPACE to Restart', CONFIG.CANVAS_WIDTH / 2, CONFIG.CANVAS_HEIGHT / 2 + 80);
        }
    };

    return (
        <div>
            <HUD score={gameState.score} highScore={highScore} />
            <canvas
                ref={canvasRef}
                width={CONFIG.CANVAS_WIDTH}
                height={CONFIG.CANVAS_HEIGHT}
                style={{
                    borderRadius: '10px',
                    border: '4px solid #00ff88',
                    boxShadow: '0 0 30px rgba(0, 255, 136, 0.4)',
                    maxWidth: '100%',
                    height: 'auto'
                }}
            />
        </div>
    );
};
