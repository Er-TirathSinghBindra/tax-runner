import { useEffect, useState } from 'react';
import { GameCanvas } from './components/GameCanvas';
import { getHighScore, saveHighScore } from './services/firebase';

function App() {
  const [highScore, setHighScore] = useState(0);

  useEffect(() => {
    const loadScore = async () => {
      const score = await getHighScore();
      setHighScore(score);
    };
    loadScore();
  }, []);

  const handleGameOver = async (score) => {
    if (score > highScore) {
      setHighScore(score);
      await saveHighScore(score);
    }
  };

  return (
    <div className="game-layout" style={{
      display: 'grid',
      gridTemplateColumns: '250px auto 250px',
      gap: '20px',
      alignItems: 'center',
      justifyContent: 'center',
      height: '100vh',
      width: '100vw',
      padding: '20px'
    }}>
      {/* Left Panel */}
      <div style={{ textAlign: 'right' }}>
        <h1 style={{
          fontSize: '2em',
          background: 'linear-gradient(135deg, #00ff88, #00ccff, #ffaa00)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          marginBottom: '20px'
        }}>THE TAX RUN</h1>

        <div style={{
          background: 'rgba(0, 255, 136, 0.1)',
          padding: '20px',
          borderRadius: '15px',
          border: '1px solid rgba(0, 255, 136, 0.3)'
        }}>
          <h3>Mission</h3>
          <p>Collect Assets. Avoid Taxes.</p>
          <br />
          <h3>Controls</h3>
          <p>WASD / Arrows</p>
        </div>
      </div>

      {/* Center Game */}
      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <GameCanvas highScore={highScore} onGameOver={handleGameOver} />
      </div>

      {/* Right Panel */}
      <div style={{ textAlign: 'left' }}>
        <div style={{
          background: 'rgba(255, 255, 255, 0.05)',
          padding: '20px',
          borderRadius: '15px',
          border: '1px solid rgba(255, 255, 255, 0.1)'
        }}>
          <h3>Enemies</h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: '10px 0' }}>
            <span style={{ fontSize: '1.5em' }}>👹</span> Income Tax
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: '10px 0' }}>
            <span style={{ fontSize: '1.5em' }}>🔥</span> Inflation
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: '10px 0' }}>
            <span style={{ fontSize: '1.5em' }}>🏠</span> Rent
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: '10px 0' }}>
            <span style={{ fontSize: '1.5em' }}>📋</span> Audit
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
