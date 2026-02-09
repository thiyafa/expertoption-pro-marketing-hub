
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { AppState, TradeDirection } from './types';
import TradingChart from './components/TradingChart';
import PlayStorePage from './components/PlayStorePage';
import AdminDashboard from './components/AdminDashboard';
import { getWinningMessage } from './geminiService';
import { priceService } from './priceService';
import { soundService } from './soundService';
import { offerRouter } from './offerRouterService';
import { pixelService } from './pixelService';
import ConsentBanner from './components/ConsentBanner';
import AdSafeLanding from './components/AdSafeLanding';
import LegalPages from './components/LegalPages';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>(() => {
    const saved = localStorage.getItem('app_current_state');
    return (saved as AppState) || AppState.TRADING;
  });

  const [balance, setBalance] = useState(10000);
  const [tradeAmount, setTradeAmount] = useState(1000);
  const [isTrading, setIsTrading] = useState(false);
  const [direction, setDirection] = useState<TradeDirection | null>(null);
  const [entryValue, setEntryValue] = useState<number | null>(null);
  const [aiMessage, setAiMessage] = useState<string>("");
  const [isMuted, setIsMuted] = useState(soundService.getMutedStatus());
  
  const [logoClicks, setLogoClicks] = useState(0);
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [adminPin, setAdminPin] = useState("");
  
  const deferredPrompt = useRef<any>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    localStorage.setItem('app_current_state', state);
  }, [state]);

  useEffect(() => {
    pixelService.trigger('page_view');
    const handleBeforeInstallPrompt = (e: any) => {
      e.preventDefault();
      deferredPrompt.current = e;
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  }, []);

  const handleTrade = async (dir: TradeDirection) => {
    if (isTrading) return;
    await soundService.unlock();
    if (dir === 'UP') soundService.playUp();
    else soundService.playDown();

    const currentMarketPrice = priceService.getCurrentPrice();
    setDirection(dir);
    setIsTrading(true);
    setEntryValue(currentMarketPrice);
    setBalance(prev => prev - tradeAmount);
  };

  const onFinish = useCallback(async (isWin: boolean) => {
    if (isWin) {
      soundService.playWin();
      pixelService.trigger('win');
      const profit = tradeAmount * 0.87; 
      setBalance(prev => prev + profit + tradeAmount);
      const msg = await getWinningMessage(direction!);
      setAiMessage(msg);
      setState(AppState.WINNING);
    } else {
      soundService.playLoss();
    }
    setIsTrading(false);
    setDirection(null);
    setEntryValue(null);
  }, [tradeAmount, direction]);

  const handleClaim = async () => {
    soundService.playReward();
    pixelService.trigger('install_click');
    if (deferredPrompt.current) {
      deferredPrompt.current.prompt();
      deferredPrompt.current = null;
    }
    setState(AppState.STORE);
  };

  const handleFinalRedirect = async () => {
    const finalUrl = await offerRouter.getFinalUrl('direct_app_install');
    pixelService.trigger('conversion');
    window.location.href = finalUrl;
  };

  const toggleSound = () => {
    const newMuted = soundService.toggleMute();
    setIsMuted(newMuted);
  };

  if (state === AppState.ADMIN) {
    return <AdminDashboard onClose={() => setState(AppState.TRADING)} />;
  }

  if (state === AppState.STORE) {
    return <PlayStorePage onInstallRequest={async () => true} onComplete={handleFinalRedirect} />;
  }

  return (
    <div className="min-h-screen bg-[#0b0e11] text-white flex flex-col p-4 md:p-6 overflow-x-hidden font-sans">
      <ConsentBanner />
      
      {/* Admin Login Modal */}
      {showAdminLogin && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-6 bg-black/90 backdrop-blur-md">
          <div className="bg-[#1c2128] p-8 rounded-[2rem] border border-white/10 w-full max-w-xs text-center">
            <h3 className="text-xl font-black mb-6">منطقة الإدارة</h3>
            <input 
              type="password" 
              placeholder="PIN" 
              value={adminPin}
              onChange={(e) => setAdminPin(e.target.value)}
              className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-4 text-center text-2xl mb-4 outline-none focus:border-blue-500"
            />
            <button onClick={() => adminPin === "1234" ? (setState(AppState.ADMIN), setShowAdminLogin(false)) : alert("خطأ")} className="w-full py-3 bg-blue-600 rounded-xl font-bold">دخول</button>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="flex justify-between items-center mb-6">
        <div 
          onClick={() => {
            const count = logoClicks + 1;
            setLogoClicks(count);
            if (count === 7) { setShowAdminLogin(true); setLogoClicks(0); }
            setTimeout(() => setLogoClicks(0), 3000);
          }} 
          className="flex items-center gap-3 cursor-pointer active:scale-95 transition-transform"
        >
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg">
            <i className="fa-solid fa-chart-line text-white"></i>
          </div>
          <h1 className="text-xl font-black italic uppercase tracking-tighter">EXPERT <span className="text-blue-500">ELITE</span></h1>
        </div>
        
        <div className="flex items-center gap-3">
          <button onClick={toggleSound} className="w-10 h-10 bg-[#1e2329] rounded-xl flex items-center justify-center border border-gray-800">
            <i className={`fa-solid ${isMuted ? 'fa-volume-xmark text-red-500' : 'fa-volume-high text-blue-500'}`}></i>
          </button>
          <div className="bg-[#1e2329] px-4 py-2 rounded-xl border border-gray-800 text-right">
            <p className="text-[8px] text-gray-500 font-bold uppercase">الرصيد</p>
            <p className="text-lg font-mono font-black text-green-400 leading-none">${balance.toLocaleString()}</p>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col gap-4 max-w-5xl mx-auto w-full">
        <TradingChart isTrading={isTrading} direction={direction} entryValue={entryValue} onFinish={onFinish} />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-[#1e2329] p-4 rounded-2xl border border-gray-800 shadow-lg flex items-center justify-between">
            <div className="text-right">
              <label className="text-[10px] text-gray-500 block font-bold uppercase">مبلغ الصفقة</label>
              <span className="text-2xl font-mono font-black text-white">${tradeAmount}</span>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setTradeAmount(prev => Math.max(100, prev - 500))} className="w-10 h-10 rounded-lg bg-gray-800 font-black">-</button>
              <button onClick={() => setTradeAmount(prev => prev + 500)} className="w-10 h-10 rounded-lg bg-gray-800 font-black">+</button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button 
              disabled={isTrading}
              onClick={() => handleTrade('UP')}
              className={`py-5 rounded-2xl font-black text-xl transition-all active:scale-95 bg-green-500 hover:bg-green-600 flex flex-col items-center shadow-lg ${isTrading && direction !== 'UP' ? 'opacity-30' : ''}`}
            >
              <i className="fa-solid fa-arrow-trend-up mb-1"></i> صعود
            </button>
            <button 
              disabled={isTrading}
              onClick={() => handleTrade('DOWN')}
              className={`py-5 rounded-2xl font-black text-xl transition-all active:scale-95 bg-red-500 hover:bg-red-600 flex flex-col items-center shadow-lg ${isTrading && direction !== 'DOWN' ? 'opacity-30' : ''}`}
            >
              <i className="fa-solid fa-arrow-trend-down mb-1"></i> هبوط
            </button>
          </div>
        </div>
      </main>

      {/* Winning Overlay */}
      {state === AppState.WINNING && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/95 backdrop-blur-md">
          <div className="bg-[#1e2329] border border-blue-500/20 rounded-[2.5rem] p-8 max-w-sm w-full text-center shadow-2xl animate-in zoom-in duration-300">
            <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-green-500/20">
              <i className="fa-solid fa-check text-3xl text-white"></i>
            </div>
            <h2 className="text-3xl font-black mb-1 text-white uppercase italic">أداء مذهل!</h2>
            <p className="text-green-400 font-mono text-4xl mb-6 font-black leading-none">+$950.00</p>
            <p className="text-blue-100 text-sm leading-relaxed mb-8 px-2 font-bold">{aiMessage}</p>
            <button 
              onClick={handleClaim}
              className="w-full py-5 bg-blue-600 hover:bg-blue-700 text-white font-black rounded-2xl shadow-xl transition-all flex items-center justify-center gap-3 text-lg"
            >
              استلم أرباحك الحقيقية الآن
              <i className="fa-solid fa-bolt"></i>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
