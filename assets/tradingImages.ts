
/**
 * Trading Visualization Assets (SVG Data URIs)
 * Professional, high-fidelity designs for a premium trading simulator.
 * Hand-crafted SVGs to look like real trading app screenshots.
 */

const createSvgBase64 = (svgContent: string) => `data:image/svg+xml;base64,${btoa(svgContent)}`;

// Image 1: Professional Candlestick Chart with Moving Average
const img1 = createSvgBase64(`
<svg width="400" height="800" viewBox="0 0 400 800" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect width="400" height="800" fill="#0B0E11"/>
  <path d="M0 100H400M0 200H400M0 300H400M0 400H400M0 500H400M0 600H400" stroke="#1E2329" stroke-width="1"/>
  <path d="M50 0V800M150 0V800M250 0V800M350 0V800" stroke="#1E2329" stroke-width="1"/>
  
  <rect x="45" y="550" width="10" height="80" fill="#26A69A" rx="1"/>
  <line x1="50" y1="530" x2="50" y2="650" stroke="#26A69A" stroke-width="2"/>
  
  <rect x="95" y="500" width="10" height="60" fill="#26A69A" rx="1"/>
  <line x1="100" y1="480" x2="100" y2="580" stroke="#26A69A" stroke-width="2"/>
  
  <rect x="145" y="520" width="10" height="40" fill="#EF5350" rx="1"/>
  <line x1="150" y1="510" x2="150" y2="570" stroke="#EF5350" stroke-width="2"/>
  
  <rect x="195" y="420" width="10" height="110" fill="#26A69A" rx="1"/>
  <line x1="200" y1="400" x2="200" y2="550" stroke="#26A69A" stroke-width="2"/>
  
  <rect x="245" y="380" width="10" height="70" fill="#26A69A" rx="1"/>
  <line x1="250" y1="360" x2="250" y2="470" stroke="#26A69A" stroke-width="2"/>
  
  <rect x="295" y="320" width="10" height="80" fill="#26A69A" rx="1"/>
  <line x1="300" y1="300" x2="300" y2="420" stroke="#26A69A" stroke-width="2"/>
  
  <path d="M0 650C50 600 150 620 200 450C250 280 350 350 400 250" stroke="#3B82F6" stroke-width="3" fill="none" opacity="0.8"/>
  
  <rect x="20" y="40" width="160" height="40" rx="8" fill="#1E2329"/>
  <text x="40" y="67" fill="#FFFFFF" font-family="sans-serif" font-size="16" font-weight="bold">BTC / USDT</text>
  <circle cx="150" cy="60" r="4" fill="#26A69A"/>
  
  <rect x="20" y="700" width="360" height="60" rx="12" fill="#26A69A" fill-opacity="0.1" stroke="#26A69A" stroke-width="1"/>
  <text x="200" y="735" fill="#26A69A" font-family="sans-serif" font-size="18" font-weight="bold" text-anchor="middle">Strong Buy Signal</text>
</svg>`);

// Image 2: Technical Indicators & Oscilators (RSI/MACD style)
const img2 = createSvgBase64(`
<svg width="400" height="800" viewBox="0 0 400 800" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect width="400" height="800" fill="#0B0E11"/>
  <path d="M0 450H400" stroke="#30363D" stroke-width="2"/>
  
  <path d="M0 300L50 280L100 320L150 250L200 290L250 210L300 240L350 180L400 200" stroke="#3B82F6" stroke-width="3" fill="none"/>
  
  <rect x="0" y="500" width="400" height="200" fill="#0D1117"/>
  <path d="M0 600H400" stroke="#30363D" stroke-width="1" stroke-dasharray="4 4"/>
  <path d="M0 650L40 630L80 660L120 620L160 640L200 580L240 610L280 570L320 590L360 550L400 560" stroke="#F6AD55" stroke-width="2" fill="none"/>
  
  <text x="20" y="50" fill="#8B949E" font-family="sans-serif" font-size="14" font-weight="bold">TECHNICAL ANALYSIS</text>
  <rect x="20" y="70" width="100" height="4" fill="#3B82F6" rx="2"/>
  
  <g opacity="0.5">
    <rect x="20" y="120" width="360" height="40" rx="6" fill="#1E2329"/>
    <rect x="20" y="170" width="360" height="40" rx="6" fill="#1E2329"/>
  </g>
  
  <circle cx="250" cy="210" r="12" stroke="#3B82F6" stroke-width="2"/>
  <line x1="250" y1="210" x2="320" y2="140" stroke="#3B82F6" stroke-width="2"/>
  <rect x="320" y="110" width="60" height="30" rx="4" fill="#3B82F6"/>
  <text x="350" y="130" fill="white" font-family="sans-serif" font-size="10" text-anchor="middle" font-weight="bold">ENTRY</text>
</svg>`);

// Image 3: Portfolio & Risk Management Dashboard
const img3 = createSvgBase64(`
<svg width="400" height="800" viewBox="0 0 400 800" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect width="400" height="800" fill="#0B0E11"/>
  
  <circle cx="200" cy="250" r="100" stroke="#1E2329" stroke-width="20"/>
  <path d="M200 150C255.228 150 300 194.772 300 250" stroke="#26A69A" stroke-width="20" stroke-linecap="round"/>
  
  <text x="200" y="245" fill="white" font-family="sans-serif" font-size="32" font-weight="black" text-anchor="middle">87%</text>
  <text x="200" y="270" fill="#8B949E" font-family="sans-serif" font-size="12" font-weight="bold" text-anchor="middle">SUCCESS RATE</text>
  
  <rect x="30" y="400" width="340" height="80" rx="16" fill="#1E2329" stroke="#30363D"/>
  <text x="50" y="435" fill="#8B949E" font-family="sans-serif" font-size="12" font-weight="bold">TOTAL PROFIT</text>
  <text x="50" y="465" fill="#26A69A" font-family="sans-serif" font-size="24" font-weight="black">+$12,450.00</text>
  
  <rect x="30" y="500" width="340" height="80" rx="16" fill="#1E2329" stroke="#30363D"/>
  <text x="50" y="535" fill="#8B949E" font-family="sans-serif" font-size="12" font-weight="bold">ACTIVE TRADES</text>
  <text x="50" y="565" fill="white" font-family="sans-serif" font-size="24" font-weight="black">14</text>
  
  <rect x="30" y="650" width="340" height="100" rx="20" fill="#26A69A"/>
  <text x="200" y="710" fill="white" font-family="sans-serif" font-size="20" font-weight="black" text-anchor="middle">START TRADING</text>
</svg>`);

export const TRADING_IMAGES = { img1, img2, img3 };
