import React from 'react';

function ProbabilityOverlay({ probability, color }) {
  return (
    <div className={`probability ${color}`}>
      {probability}%
    </div>
  );
}

export default ProbabilityOverlay;