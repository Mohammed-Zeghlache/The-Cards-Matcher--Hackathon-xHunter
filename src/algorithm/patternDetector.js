// Pattern Detector - Handles adjacency, symbol frequency, and hidden patterns

export function getAdjacentBonus(row1, col1, row2, col2) {
  const distance = Math.abs(row1 - row2) + Math.abs(col1 - col2);
  if (distance === 1) return 20;
  if (distance === 2) return 5;
  return 0;
}

export function getSymbolFrequency(symbol, cards) {
  const activeCards = cards.filter(c => !c.matched);
  const total = activeCards.length;
  const count = activeCards.filter(c => c.sym === symbol).length;
  return total > 0 ? count / total : 0;
}

export function detectHiddenPatterns(cards) {
  // Hidden pattern detection as hinted in Hunter Logs
  const patterns = [];
  
  // Check for diagonal patterns
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 8; col++) {
      const idx = row * 8 + col;
      const card = cards[idx];
      if (!card.matched) {
        // Check if adjacent cards have same symbol pattern
        const neighbors = getNeighbors(row, col, cards);
        const matchingNeighbors = neighbors.filter(n => n && n.sym === card.sym);
        if (matchingNeighbors.length >= 1) {
          patterns.push({
            type: 'adjacent_pair',
            position: { row, col },
            confidence: 85
          });
        }
      }
    }
  }
  
  return patterns;
}

function getNeighbors(row, col, cards) {
  const neighbors = [];
  const directions = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  
  for (const [dr, dc] of directions) {
    const newRow = row + dr;
    const newCol = col + dc;
    if (newRow >= 0 && newRow < 5 && newCol >= 0 && newCol < 8) {
      neighbors.push(cards[newRow * 8 + newCol]);
    }
  }
  
  return neighbors;
}

export function analyzeBoardState(cards, selectedIdx) {
  const selected = selectedIdx !== null ? cards[selectedIdx] : null;
  const remainingPairs = cards.filter(c => !c.matched).length / 2;
  
  return {
    remainingPairs,
    isEndgame: remainingPairs <= 4,
    hasSelected: selected !== null,
    efficiency: calculateEfficiency(cards)
  };
}

function calculateEfficiency(cards) {
  const matched = cards.filter(c => c.matched).length;
  const total = cards.length;
  return (matched / total) * 100;
}