
import { CandleData } from './types';

type PriceListener = (price: number) => void;
type CandleListener = (candle: CandleData) => void;

class PriceService {
  private currentPrice: number = 1.08450;
  private currentCandle: CandleData;
  private listeners: PriceListener[] = [];
  private candleListeners: CandleListener[] = [];
  private history: CandleData[] = [];
  private lastTimestamp: number;

  constructor() {
    // 1. Set baseline time (aligned to 5s)
    const startTime = Math.floor((Date.now() / 1000) / 5) * 5 - 505;
    this.lastTimestamp = startTime;
    
    // 2. Generate History first
    this.generateHistory(100);
    
    // 3. Initialize the current active candle to start EXACTLY after the last history bar
    // After generateHistory, this.lastTimestamp is the time of the NEXT expected candle
    this.currentCandle = this.generateNewCandle(this.lastTimestamp, this.currentPrice);
    
    this.start();
  }

  private generateNewCandle(time: number, open: number): CandleData {
    return {
      time,
      open,
      high: open,
      low: open,
      close: open,
    };
  }

  private generateHistory(count: number) {
    let lastPrice = this.currentPrice;
    let time = this.lastTimestamp;
    for (let i = 0; i < count; i++) {
      const open = lastPrice;
      const volatility = 0.00040;
      const close = open + (Math.random() - 0.5) * volatility;
      const high = Math.max(open, close) + Math.random() * 0.00010;
      const low = Math.min(open, close) - Math.random() * 0.00010;
      this.history.push({ time, open, high, low, close });
      lastPrice = close;
      time += 5; // 5-second candles
    }
    this.currentPrice = lastPrice;
    this.lastTimestamp = time;
  }

  private start() {
    // Rapid price updates (100ms)
    setInterval(() => {
      const volatility = 0.00003;
      const change = (Math.random() - 0.5) * volatility;
      this.currentPrice += change;
      
      this.currentCandle.close = this.currentPrice;
      this.currentCandle.high = Math.max(this.currentCandle.high, this.currentPrice);
      this.currentCandle.low = Math.min(this.currentCandle.low, this.currentPrice);

      this.listeners.forEach(l => l(this.currentPrice));
    }, 100);

    // Candle rotation (5s)
    setInterval(() => {
      // Save completed candle
      this.history.push({ ...this.currentCandle });
      if (this.history.length > 500) this.history.shift();
      
      // Advance timestamp and create new candle
      this.lastTimestamp += 5;
      this.currentCandle = this.generateNewCandle(this.lastTimestamp, this.currentPrice);
      
      // Notify chart of the brand new candle
      this.candleListeners.forEach(l => l(this.currentCandle));
    }, 5000);
  }

  public onPriceUpdate(callback: PriceListener) {
    this.listeners.push(callback);
    return () => { this.listeners = this.listeners.filter(l => l !== callback); };
  }

  public onCandleUpdate(callback: CandleListener) {
    this.candleListeners.push(callback);
    return () => { this.candleListeners = this.candleListeners.filter(l => l !== callback); };
  }

  public getHistory() { return [...this.history]; }
  public getCurrentPrice() { return this.currentPrice; }
  public getCurrentCandle() { return { ...this.currentCandle }; }
}

export const priceService = new PriceService();
