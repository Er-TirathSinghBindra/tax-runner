export const HUD = ({ score, highScore }) => {
    return (
        <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            padding: '10px 20px',
            background: 'linear-gradient(90deg, rgba(0,0,0,0.8), rgba(0,40,20,0.8))',
            color: '#fff',
            fontFamily: 'Orbitron, sans-serif',
            fontSize: '1.2rem',
            borderBottom: '2px solid #00ff88',
            marginBottom: '10px',
            borderRadius: '8px'
        }}>
            <div style={{ color: '#00ff88', textShadow: '0 0 10px #00ff88' }}>
                NET WORTH: ${score}
            </div>
            <div style={{ color: '#ffaa00', textShadow: '0 0 10px #ffaa00' }}>
                HIGH SCORE: ${highScore}
            </div>
        </div>
    );
};
