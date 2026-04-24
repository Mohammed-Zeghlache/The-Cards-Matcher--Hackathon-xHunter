import React from 'react';

function ScorePanel({ timer, score, moves, matchedPairs, streak, hintMode, onHintToggle }) {
  const totalPairs = 20;
  const isTimerWarning = timer <= 10;
  const isTimerDanger = timer <= 5;

  return (
    <div className="score-panel">
      <div className="stat-group">
        <div className="stat">
          <span className="stat-label">TIME</span>
          <span className={`stat-value ${isTimerDanger ? 'danger' : isTimerWarning ? 'warning' : ''}`}>
            {timer}s
          </span>
        </div>
        
        <div className="stat">
          <span className="stat-label">SCORE</span>
          <span className="stat-value">{score}</span>
        </div>
        
        <div className="stat">
          <span className="stat-label">MOVES</span>
          <span className="stat-value">{moves}</span>
        </div>
        
        <div className="stat">
          <span className="stat-label">PAIRS</span>
          <span className="stat-value">{matchedPairs}/{totalPairs}</span>
        </div>
      </div>
      
      <div className="streak-container">
        <span className="streak-label">NEN STREAK</span>
        <div className="streak-pips">
          {[0, 1, 2].map(i => (
            <div 
              key={i} 
              className={`pip ${i < streak ? 'active' : ''} ${streak === 2 && i === 2 ? 'warning' : ''}`}
            />
          ))}
        </div>
      </div>
      
      <button 
        className={`hint-toggle ${hintMode ? 'active' : ''}`}
        onClick={onHintToggle}
      >
        💡 HINT: {hintMode ? 'ON' : 'OFF'}
      </button>
    </div>
  );
}

export default ScorePanel;