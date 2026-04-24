import React, { useState, useEffect, useCallback } from 'react';
import CardGrid from './components/CardGrid';
import ScorePanel from './components/ScorePanel';
import { calcProbabilities, getBestHintIndex } from './algorithm/probabilityEngine';
import { analyzeBoardState } from './algorithm/patternDetector';
import { InterferenceManager } from './algorithm/interferenceManager';
import './App.css';

// 20 Unique Symbols (each appears twice)
const SYMBOLS = [
  '⚔️', '🔮', '🦋', '⚡', '🌀', '🃏', '💀', '🌙',
  '🔥', '❄️', '🦅', '🐉', '💎', '🗡️', '⚙️', '🌿',
  '👁️', '🎯', '🦊', '✨'
];

const HISOKA_QUOTES = [
  "Mmm... interesting choice.",
  "Your Nen is showing.",
  "Bungee Gum has both properties...",
  "How... delightful.",
  "Don't disappoint me.",
  "Probability is not destiny.",
  "Trust nothing, little Hunter."
];

function App() {
  const [cards, setCards] = useState([]);
  const [selectedIdx, setSelectedIdx] = useState(null);
  const [locked, setLocked] = useState(false);
  const [moves, setMoves] = useState(0);
  const [score, setScore] = useState(0);
  const [timer, setTimer] = useState(60);
  const [gameState, setGameState] = useState('idle'); // idle, playing, won, lost
  const [streak, setStreak] = useState(0);
  const [hintMode, setHintMode] = useState(false);
  const [nenFlipIdx, setNenFlipIdx] = useState(null);
  const [alertMsg, setAlertMsg] = useState('');
  const [logs, setLogs] = useState([]);
  
  const interferenceManager = new InterferenceManager();
  
  // Initialize cards in 8x5 grid
  const initCards = useCallback(() => {
    const pairs = [...SYMBOLS, ...SYMBOLS];
    const shuffled = pairs.sort(() => Math.random() - 0.5);
    
    return shuffled.map((symbol, idx) => ({
      id: idx,
      sym: symbol,
      row: Math.floor(idx / 8),
      col: idx % 8,
      flipped: false,
      matched: false,
      probability: 0,
      probColor: 'gray'
    }));
  }, []);
  
  const addLog = (text, type = 'system') => {
    setLogs(prev => [...prev.slice(-29), { text, type, time: Date.now() }]);
  };
  
  const startGame = () => {
    const newCards = initCards();
    setCards(newCards);
    setSelectedIdx(null);
    setLocked(false);
    setMoves(0);
    setScore(0);
    setTimer(60);
    setGameState('playing');
    setStreak(0);
    setHintMode(false);
    setAlertMsg('');
    setLogs([]);
    interferenceManager.reset();
    addLog('Hisoka: "Find the pairs... or face my boredom."', 'hisoka');
  };
  
  // Timer effect
  useEffect(() => {
    if (gameState !== 'playing') return;
    
    const interval = setInterval(() => {
      setTimer(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          setGameState('lost');
          addLog('Time\'s up! Hisoka is disappointed.', 'system');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    
    return () => clearInterval(interval);
  }, [gameState]);
  
  // Update probabilities when card is selected
  useEffect(() => {
    if (gameState === 'playing' && cards.length > 0) {
      const updatedCards = calcProbabilities(cards, selectedIdx, interferenceManager.distortionActive);
      setCards(updatedCards);
    }
  }, [selectedIdx, gameState]);
  
  const handleCardClick = useCallback((clickedIdx) => {
    if (locked || gameState !== 'playing') return;
    
    const clickedCard = cards[clickedIdx];
    if (clickedCard.matched || clickedCard.flipped) return;
    
    // No card selected yet
    if (selectedIdx === null) {
      // Flip first card
      const newCards = cards.map((card, idx) =>
        idx === clickedIdx ? { ...card, flipped: true } : card
      );
      setCards(newCards);
      setSelectedIdx(clickedIdx);
      setMoves(prev => prev + 1);
      
      // Random Hisoka quote
      if (Math.random() < 0.2) {
        const quote = HISOKA_QUOTES[Math.floor(Math.random() * HISOKA_QUOTES.length)];
        addLog(`Hisoka: "${quote}"`, 'hisoka');
      }
      return;
    }
    
    // Second card - check for match
    const firstCard = cards[selectedIdx];
    const secondCard = clickedCard;
    
    setLocked(true);
    
    // Flip second card
    const withSecondFlipped = cards.map((card, idx) =>
      idx === clickedIdx ? { ...card, flipped: true } : card
    );
    setCards(withSecondFlipped);
    setMoves(prev => prev + 1);
    
    setTimeout(() => {
      if (firstCard.sym === secondCard.sym) {
        // MATCH!
        const matchedCards = withSecondFlipped.map((card, idx) =>
          (idx === selectedIdx || idx === clickedIdx) 
            ? { ...card, matched: true, flipped: false } 
            : card
        );
        setCards(matchedCards);
        setScore(prev => prev + 10);
        setSelectedIdx(null);
        addLog(`✓ MATCH! ${firstCard.sym} pairs perfectly.`, 'match');
        
        // Reset streak on match
        const { streak: newStreak } = interferenceManager.onMatch();
        setStreak(newStreak);
        
        // Check win condition
        const allMatched = matchedCards.every(card => card.matched);
        if (allMatched) {
          setGameState('won');
          addLog('✨ VICTORY! You\'ve earned Hisoka\'s respect... for now.', 'system');
        }
      } else {
        // MISMATCH
        const { triggered, message, streak: newStreak } = interferenceManager.onMismatch();
        setStreak(newStreak);
        
        if (triggered) {
          addLog(`❌ MISMATCH! ${message}`, 'interference');
          setAlertMsg(message);
          
          // Find a victim card to flip back
          const victimIdx = interferenceManager.pickVictim(withSecondFlipped);
          if (victimIdx !== null) {
            setNenFlipIdx(victimIdx);
            setTimeout(() => {
              setCards(prev => interferenceManager.applyInterference(prev, victimIdx));
              setNenFlipIdx(null);
              setTimeout(() => setAlertMsg(''), 2000);
            }, 500);
          }
        } else {
          addLog(`❌ No match: ${firstCard.sym} ≠ ${secondCard.sym}`, 'miss');
        }
        
        // Flip both back
        const resetCards = withSecondFlipped.map((card, idx) =>
          (idx === selectedIdx || idx === clickedIdx) && !card.matched
            ? { ...card, flipped: false }
            : card
        );
        setCards(resetCards);
        setSelectedIdx(null);
      }
      
      setLocked(false);
    }, 800);
  }, [cards, selectedIdx, locked, gameState, interferenceManager]);
  
  const hintIdx = hintMode && selectedIdx !== null 
    ? getBestHintIndex(cards, selectedIdx) 
    : -1;
  
  const matchedPairs = cards.filter(c => c.matched).length / 2;
  
  return (
    <div className="game-wrapper">
      <div className="title-bar">
        <h1>GREED ISLAND</h1>
        <p>The Cards Matcher — Challenge 01</p>
      </div>
      
      {gameState !== 'idle' && (
        <ScorePanel
          timer={timer}
          score={score}
          moves={moves}
          matchedPairs={matchedPairs}
          streak={streak}
          hintMode={hintMode}
          onHintToggle={() => setHintMode(prev => !prev)}
        />
      )}
      
      {alertMsg && <div className="interference-alert">{alertMsg}</div>}
      
      {gameState === 'playing' && (
        <>
          <CardGrid
            cards={cards}
            firstIdx={selectedIdx}
            hintIdx={hintIdx}
            nenFlipIdx={nenFlipIdx}
            onCardClick={handleCardClick}
          />
          
          <div className="log-panel">
            {logs.slice().reverse().map((log, i) => (
              <div key={i} className={`log-line ${log.type}`}>
                {log.text}
              </div>
            ))}
          </div>
        </>
      )}
      
      {gameState === 'idle' && (
        <div className="start-screen">
          <p className="start-desc">
            40 cards · 20 pairs · 60 seconds<br />
            Nen Interference · Probability Hints<br />
            Adjacent cards: +20% match chance
          </p>
          <button className="btn-restart" onClick={startGame}>
            Enter the Tower
          </button>
        </div>
      )}
      
      {(gameState === 'won' || gameState === 'lost') && (
        <div className="overlay">
          <div className="modal">
            <h2>{gameState === 'won' ? '🏆 VICTORY!' : '💀 TIME\'S UP'}</h2>
            <p>
              {gameState === 'won'
                ? '"Magnificent. You\'ve earned your freedom... for now." — Hisoka'
                : '"How... boring. I expected more." — Hisoka'}
            </p>
            <div className="stat-block">
              <div className="stat-row">
                <span>Final Score</span>
                <span>{score}</span>
              </div>
              <div className="stat-row">
                <span>Total Moves</span>
                <span>{moves}</span>
              </div>
              <div className="stat-row">
                <span>Pairs Found</span>
                <span>{matchedPairs}/20</span>
              </div>
              <div className="stat-row">
                <span>Time Left</span>
                <span>{timer}s</span>
              </div>
            </div>
            <button className="btn-restart" onClick={startGame}>
              Play Again
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;