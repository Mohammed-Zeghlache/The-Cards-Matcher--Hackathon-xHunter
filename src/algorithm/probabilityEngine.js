// Probability Engine - Calculates match probabilities for face-down cards

export function calcProbabilities(cards, selectedCardIdx, distortionActive = false) {
  if (selectedCardIdx === null) {
    return cards.map(card => ({ ...card, probability: 0, probColor: 'gray' }));
  }

  const selectedCard = cards[selectedCardIdx];
  if (!selectedCard || selectedCard.matched) {
    return cards.map(card => ({ ...card, probability: 0, probColor: 'gray' }));
  }

  // Get remaining face-down unmatched cards
  const remainingCards = cards.filter(c => !c.matched && !c.flipped);
  const totalRemaining = remainingCards.length;
  
  // Count frequency of selected symbol in remaining cards
  const matchingRemaining = remainingCards.filter(c => c.sym === selectedCard.sym).length;
  const baseProbability = totalRemaining > 0 ? (matchingRemaining / totalRemaining) * 100 : 0;

  return cards.map((card, idx) => {
    if (card.matched || card.flipped) {
      return { ...card, probability: 0, probColor: 'gray' };
    }

    let probability = baseProbability;

    // Adjacency bonus (+20% for neighboring cards)
    const isAdjacent = Math.abs(card.row - selectedCard.row) + Math.abs(card.col - selectedCard.col) === 1;
    if (isAdjacent) {
      probability += 20;
    }

    // Rarity factor (rarer symbols have lower base probability)
    const rarityBonus = calculateRarityBonus(card.sym, remainingCards);
    probability += rarityBonus;

    // Hisoka distortion (random ±15% when active)
    if (distortionActive) {
      const distortion = (Math.random() * 30) - 15;
      probability += distortion;
    }

    // Clamp between 0-100
    probability = Math.min(100, Math.max(0, Math.round(probability)));

    // Color coding
    let probColor = 'red';
    if (probability >= 66) probColor = 'green';
    else if (probability >= 33) probColor = 'yellow';

    return { ...card, probability, probColor };
  });
}

function calculateRarityBonus(symbol, remainingCards) {
  const symbolCount = remainingCards.filter(c => c.sym === symbol).length;
  const total = remainingCards.length;
  if (total === 0) return 0;
  
  // Rarer symbols (appear less frequently) get penalty
  const frequency = symbolCount / total;
  if (frequency < 0.1) return -15;
  if (frequency < 0.2) return -5;
  if (frequency > 0.4) return 10;
  return 0;
}

export function getBestHintIndex(cards, selectedCardIdx) {
  if (selectedCardIdx === null) return -1;
  
  let bestIdx = -1;
  let bestProb = -1;
  
  cards.forEach((card, idx) => {
    if (!card.matched && !card.flipped && idx !== selectedCardIdx) {
      if (card.probability > bestProb) {
        bestProb = card.probability;
        bestIdx = idx;
      }
    }
  });
  
  return bestIdx;
}