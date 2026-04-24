import React from 'react';
import ProbabilityOverlay from './ProbabilityOverlay';

function CardGrid({ cards, firstIdx, hintIdx, nenFlipIdx, onCardClick }) {
  return (
    <div className="card-grid">
      {cards.map((card, idx) => {
        const isFlipped = card.flipped || card.matched;
        const isHint = idx === hintIdx;
        const isNenFlip = idx === nenFlipIdx;
        
        return (
          <div
            key={card.id || idx}
            className={`card ${isFlipped ? 'flipped' : ''} 
                       ${card.matched ? 'matched' : ''} 
                       ${isHint ? 'hint' : ''}
                       ${isNenFlip ? 'nen-flip' : ''}`}
            onClick={() => onCardClick(idx)}
          >
            <div className="card-inner">
              <div className="card-front">
                {card.sym}
              </div>
              <div className="card-back">
                <div className="card-back-question">?</div>
                {!isFlipped && !card.matched && card.probability > 0 && (
                  <ProbabilityOverlay 
                    probability={card.probability} 
                    color={card.probColor} 
                  />
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default CardGrid;