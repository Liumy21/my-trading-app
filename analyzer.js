
function calculateEMA(values, period) {
  if (values.length < period) return null;
  const multiplier = 2 / (period + 1);
  let ema = values.slice(0, period).reduce((a,b)=>a+b,0)/period;
  for (let i=period;i<values.length;i++) {
    ema = (values[i]-ema)*multiplier+ema;
  }
  return ema;
}

function calculateRSI(values, period=14) {
  if (values.length <= period) return null;
  let gains=0, losses=0;
  for(let i=values.length-period;i<values.length;i++){
    const change=values[i]-values[i-1];
    if(change>0) gains+=change;
    else losses-=change;
  }
  if(losses===0) return 100;
  const rs=(gains/period)/(losses/period);
  return 100-(100/(1+rs));
}

function calculateMACD(values) {
  const fast=calculateEMA(values,12);
  const slow=calculateEMA(values,26);
  if(fast===null || slow===null) return null;
  return fast-slow;
}

function analyzeMarket(values) {
  if(!Array.isArray(values) || values.length<200) {
    return {
      signal:"WAIT",
      score:0,
      strength:"Nincs elég adat",
      message:"Legalább 200 árfolyamérték szükséges."
    };
  }

  const ema20=calculateEMA(values,20);
  const ema50=calculateEMA(values,50);
  const ema200=calculateEMA(values,200);
  const rsi=calculateRSI(values);
  const macd=calculateMACD(values);

  let score=0;

  if(ema20>ema50) score+=20;
  else score-=20;

  if(ema50>ema200) score+=20;
  else score-=20;

  if(values[values.length-1]>ema20) score+=15;
  else score-=15;

  if(rsi>50 && rsi<70) score+=15;
  else if(rsi<50 && rsi>30) score-=15;

  if(macd>0) score+=15;
  else if(macd<0) score-=15;

  const strength=Math.abs(score);
  let signal="WAIT";
  let level="Gyenge";

  if(score>=30) signal="BUY";
  if(score<=-30) signal="SELL";

  if(strength>=85) level="Nagyon erős";
  else if(strength>=70) level="Erős";
  else if(strength>=50) level="Közepes";
  else if(strength>=30) level="Figyelendő";

  return {
    signal,
    score:strength,
    direction:score>0?"Bullish":score<0?"Bearish":"Semleges",
    strength:level,
    ema20,
    ema50,
    ema200,
    rsi,
    macd,
    message:"Technikai indikátorok alapján számított jelzés."
  };
}

window.analyzeMarket=analyzeMarket;
window.testTradingBot = function() {
  const prices = [];

  for (let i = 0; i < 250; i++) {
    prices.push(100 + i * 0.5);
  }

  const result = analyzeMarket(prices);

  console.log("MY TRADING TESZT:", result);

  return result;
};
