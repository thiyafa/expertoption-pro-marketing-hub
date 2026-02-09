
import React, { useState, useEffect } from 'react';
import { pixelService } from '../pixelService';
import { ConsentSettings } from '../types';

const ConsentBanner: React.FC = () => {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const consent = pixelService.getConsent();
    if (!consent) {
      const timer = setTimeout(() => setShow(true), 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleAcceptAll = () => {
    const settings: ConsentSettings = {
      essential: true,
      marketing: true,
      analytics: true,
      timestamp: Date.now()
    };
    pixelService.setConsent(settings);
    setShow(false);
  };

  const handleRejectAll = () => {
    const settings: ConsentSettings = {
      essential: true,
      marketing: false,
      analytics: false,
      timestamp: Date.now()
    };
    pixelService.setConsent(settings);
    setShow(false);
  };

  if (!show) return null;

  return (
    <div className="fixed bottom-0 inset-x-0 z-[200] p-4 animate-in slide-in-from-bottom-full duration-500">
      <div className="bg-[#1c2128] border border-white/10 rounded-[2rem] p-6 shadow-2xl max-w-3xl mx-auto backdrop-blur-xl">
        <div className="flex flex-col md:flex-row items-center gap-6">
          <div className="w-16 h-16 bg-blue-500/10 rounded-2xl flex items-center justify-center shrink-0">
             <i className="fa-solid fa-shield-halved text-blue-500 text-2xl"></i>
          </div>
          <div className="flex-1 text-center md:text-right">
            <h3 className="font-black text-white mb-1">خصوصيتك تهمنا</h3>
            <p className="text-[10px] text-gray-400 leading-relaxed font-bold">
              نستخدم ملفات تعريف الارتباط لتحسين تجربتك وقياس فعالية حملاتنا التسويقية. بالضغط على "قبول الكل"، فإنك توافق على استخدام كافة الكوكيز.
            </p>
          </div>
          <div className="flex gap-3 w-full md:w-auto">
            <button 
              onClick={handleRejectAll}
              className="flex-1 md:flex-none px-6 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-[10px] font-black uppercase transition-all"
            >
              رفض الكل
            </button>
            <button 
              onClick={handleAcceptAll}
              className="flex-1 md:flex-none px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-[10px] font-black uppercase shadow-lg shadow-blue-600/20 transition-all"
            >
              قبول الكل
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConsentBanner;
