'use strict';

const SIGNS = ['rock', 'paper', 'scissors'];


const NEXT_SIGN = {
  paper: 'rock',      
  rock: 'scissors',   
  scissors: 'paper',  
};


const FIRST_SIGN = 'rock';


const BEATS = {rock: 'paper', paper: 'scissors', scissors: 'rock'};

function chooseSign(lastSign = null, mostPlayedSign = null) {
    const SIGNS = ['rock', 'paper', 'scissors'];
  // Option A : copier Most(t-1) -> mostPlayedSign (+3 sur l'extrait)
  // Option B : contrer Most(t-1) -> BEATS[mostPlayedSign] (+7 sur l'extrait)
  const preferred = BEATS[mostPlayedSign];

  if (SIGNS.includes(preferred) && preferred !== lastSign) {
    return preferred;
  }

  const allowed = SIGNS.filter((sign) => sign !== lastSign);
  return allowed[Math.floor(Math.random() * allowed.length)];
}


module.exports = {SIGNS, chooseSign};
