
import React, { useState, useLayoutEffect } from 'react';
import { TRADING_IMAGES } from '../assets/tradingImages';

interface PlayStorePageProps {
  onInstallRequest: () => Promise<boolean>;
  onComplete: () => void;
}

const PlayStorePage: React.FC<PlayStorePageProps> = ({ onInstallRequest, onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [isInstalling, setIsInstalling] = useState(false);
  const [statusText, setStatusText] = useState("جاري التثبيت...");

  // استخدام useLayoutEffect لضمان التنفيذ قبل رسم المتصفح
  useLayoutEffect(() => {
    const scrollToTop = () => {
      window.scrollTo(0, 0);
      document.body.scrollTop = 0;
      document.documentElement.scrollTop = 0;
    };
    
    scrollToTop();
    
    // تأكيد إضافي بعد فترة قصيرة جداً للتعامل مع أي قفزات ناتجة عن تحميل الصور
    const timer = setTimeout(scrollToTop, 10);
    return () => clearTimeout(timer);
  }, []);

  const tradingImages = [
    TRADING_IMAGES.img1,
    TRADING_IMAGES.img2,
    TRADING_IMAGES.img3
  ];

  const FALLBACK_SVG = `data:image/svg+xml;base64,${btoa('<svg width="400" height="800" viewBox="0 0 400 800" xmlns="http://www.w3.org/2000/svg" fill="#0B0E11"><rect width="400" height="800"/><path d="M150 400L200 350L250 400" stroke="#26A69A" stroke-width="5" fill="none" stroke-linecap="round"/><text x="200" y="450" fill="#1E2329" font-family="sans-serif" font-size="12" text-anchor="middle">Loading...</text></svg>')}`;

  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    const target = e.target as HTMLImageElement;
    if (target.src !== FALLBACK_SVG) {
      target.src = FALLBACK_SVG;
    }
  };

  const handleInstallClick = async () => {
    await onInstallRequest();
    setIsInstalling(true);
    
    let p = 0;
    const interval = setInterval(() => {
      p += Math.random() * 15;
      
      if (p >= 100) {
        p = 100;
        setProgress(100);
        clearInterval(interval);
        
        setStatusText("جاري تأمين حسابك التداولي...");
        setTimeout(onComplete, 1500);
      } else {
        setProgress(p);
        if (p > 80) setStatusText("جاري التحقق من الحماية...");
        else if (p > 40) setStatusText("جاري إعداد المحفظة...");
      }
    }, 250);
  };

  return (
    <div className="min-h-screen bg-white text-black rtl font-sans animate-in fade-in duration-500 overflow-anchor-none">
      <div className="flex items-center justify-between p-4 border-b border-gray-100">
        <div className="flex items-center gap-4">
          <i className="fa-solid fa-arrow-right text-gray-600"></i>
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
             <i className="fa-solid fa-chart-line text-white text-xs"></i>
          </div>
        </div>
        <div className="flex gap-6 text-gray-600">
          <i className="fa-solid fa-magnifying-glass"></i>
          <i className="fa-solid fa-circle-question"></i>
        </div>
      </div>

      <div className="p-6 max-w-lg mx-auto">
        <div className="flex gap-5 mb-8">
          <div className="w-20 h-20 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg shrink-0">
             <i className="fa-solid fa-chart-line text-white text-3xl"></i>
          </div>
          <div className="flex flex-col justify-center">
            <h1 className="text-xl font-bold text-gray-900 leading-tight">Expert Trading Pro</h1>
            <p className="text-green-700 font-semibold text-sm">Expert Solutions LTD</p>
            <p className="text-gray-500 text-[10px] mt-1 italic uppercase font-bold tracking-tight">Contains Ads • In-app purchases</p>
          </div>
        </div>

        <div className="flex justify-between items-center mb-8 px-2 overflow-x-auto gap-4 no-scrollbar">
          <div className="flex flex-col items-center">
            <div className="flex items-center gap-1 font-bold">
              <span>4.9</span>
              <i className="fa-solid fa-star text-[10px]"></i>
            </div>
            <span className="text-[10px] text-gray-500">2.4M reviews</span>
          </div>
          <div className="w-[1px] h-6 bg-gray-200"></div>
          <div className="flex flex-col items-center">
            <div className="font-bold text-sm">1B+</div>
            <span className="text-[10px] text-gray-500">Downloads</span>
          </div>
          <div className="w-[1px] h-6 bg-gray-200"></div>
          <div className="flex flex-col items-center">
            <div className="px-1 py-0.5 border border-black rounded-[2px] text-[8px] font-black leading-none mb-1">PEGI 3</div>
            <span className="text-[10px] text-gray-500">Rated for 3+</span>
          </div>
        </div>

        <div className="relative mb-8">
          {isInstalling ? (
            <div className="w-full">
              <div className="flex justify-between items-center mb-2">
                <span className="text-[11px] font-bold text-blue-600 animate-pulse">{statusText}</span>
                <span className="text-xs font-black">{Math.floor(progress)}%</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden shadow-inner">
                <div 
                  className="bg-green-600 h-full transition-all duration-300 ease-out" 
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
            </div>
          ) : (
            <button 
              onClick={handleInstallClick}
              className="w-full py-3.5 bg-[#01875f] text-white font-bold rounded-lg hover:bg-[#056d4f] active:scale-[0.98] transition-all shadow-md text-sm"
            >
              تثبيت
            </button>
          )}
        </div>

        <div className="flex gap-3 overflow-x-auto no-scrollbar mb-8 pb-2">
          {tradingImages.map((src, i) => (
            <div 
              key={i} 
              className="flex-shrink-0 w-48 bg-[#0B0E11] rounded-xl overflow-hidden shadow-lg border border-gray-100"
              style={{ aspectRatio: '9/16' }}
            >
              <img 
                src={src} 
                className="w-full h-full object-cover transition-all duration-500 hover:scale-105"
                loading="lazy"
                onError={handleImageError}
                alt={`Trading Analysis Interface ${i+1}`}
              />
            </div>
          ))}
        </div>

        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-md font-bold">عن هذا التطبيق</h2>
            <i className="fa-solid fa-arrow-left text-gray-400 text-sm"></i>
          </div>
          <p className="text-gray-600 text-[13px] leading-relaxed">
            استمتع بتجربة التداول الأكثر تقدماً في العالم. تم تصميم Expert Trading Pro ليوفر لك سرعة تنفيذ لا تضاهى وأدوات ذكاء اصطناعي تساعدك على اتخاذ القرارات الصحيحة في أسواق الكريبتو والفوركس.
          </p>
        </div>
      </div>
    </div>
  );
};

export default PlayStorePage;
