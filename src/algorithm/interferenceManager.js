// Interference Manager - Tracks mismatch streak and triggers Bungee Gum

export class InterferenceManager {
  constructor() {
    this.mismatchStreak = 0;
    this.distortionActive = false;
    this.totalInterferenceTriggers = 0;
  }

  onMatch() {
    this.mismatchStreak = 0;
    this.distortionActive = false;
    return { streak: 0, triggered: false };
  }

  onMismatch() {
    this.mismatchStreak++;
    this.distortionActive = this.mismatchStreak >= 2;
    
    if (this.mismatchStreak >= 3) {
      this.totalInterferenceTriggers++;
      const triggered = true;
      this.mismatchStreak = 0; // Reset after trigger
      return { 
        streak: 3, 
        triggered,
        message: this.getInterferenceMessage(),
        triggerCount: this.totalInterferenceTriggers
      };
    }
    
    return { 
      streak: this.mismatchStreak, 
      triggered: false,
      message: null
    };
  }

  pickVictim(cards) {
    // Pick a random matched/revealed card to flip back
    const revealedCards = cards
      .map((card, idx) => ({ ...card, idx }))
      .filter(card => card.flipped && !card.matched);
    
    if (revealedCards.length === 0) return null;
    
    const randomIndex = Math.floor(Math.random() * revealedCards.length);
    return revealedCards[randomIndex].idx;
  }

  applyInterference(cards, victimIdx) {
    if (victimIdx === null) return cards;
    
    return cards.map((card, idx) => {
      if (idx === victimIdx && card.flipped && !card.matched) {
        return { ...card, flipped: false };
      }
      return card;
    });
  }

  getInterferenceMessage() {
    const messages = [
      "⚠️ Bungee Gum! A matched card flips back down.",
      "🎈 Hisoka's Nen distorts your memory...",
      "🕷️ Bungee Gum has both properties of rubber and gum...",
      "🎴 Your memory fails you. Hisoka laughs.",
      "💜 Nen interference! A card returns to the shadows."
    ];
    return messages[Math.floor(Math.random() * messages.length)];
  }

  getStreak() {
    return this.mismatchStreak;
  }

  reset() {
    this.mismatchStreak = 0;
    this.distortionActive = false;
    this.totalInterferenceTriggers = 0;
  }
}