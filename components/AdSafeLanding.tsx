
import React from 'react';

interface AdSafeLandingProps {
  onStart: () => void;
  onViewLegal: (type: any) => void;
}

const AdSafeLanding: React.FC<AdSafeLandingProps> = ({ onStart, onViewLegal }) => {
  return (
    <div className="min-h-screen bg-[#0b0e11] flex flex-col items-center justify-center p-6 text-center animate-in fade-in duration-700">
      <div className="max-w-2xl w-full">
        <div className="w-20 h-20 bg-blue-600 rounded-[2rem] flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-blue-500/20">
          <i className="fa-solid fa-chart-line text-white text-3xl"></i>
        </div>
        
        <h1 className="text-4xl md:text-5xl font-black mb-6 tracking-tighter leading-tight">
          احتراف التداول يبدأ من <span className="text-blue-500 italic">المحاكاة</span>
        </h1>
        
        <p className="text-gray-400 text-lg mb-10 leading-relaxed">
          انضم إلى آلاف المتداولين الذين يطورون استراتيجياتهم يومياً في بيئة محاكاة واقعية 100%. بدون مخاطر مالية، فقط تعلم نقي.
        </p>

        <div className="flex flex-col gap-4 mb-12">
          <button 
            onClick={onStart}
            className="w-full py-5 bg-blue-600 hover:bg-blue-700 rounded-2xl font-black text-xl shadow-xl shadow-blue-600/20 transition-all active:scale-95 flex items-center justify-center gap-3"
          >
            ابدأ المحاكاة الآن
            <i className="fa-solid fa-arrow-left"></i>
          </button>
          <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">
            التداول ينطوي على مخاطر حقيقية. هذا التطبيق مخصص لأغراض تعليمية وترويجية فقط.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-8 border-t border-white/5">
          <div className="flex flex-col items-center">
            <span className="text-2xl font-black text-white">4.9/5</span>
            <span className="text-[9px] text-gray-500 uppercase font-bold">تقييم المستخدمين</span>
          </div>
          <div className="flex flex-col items-center">
            <span className="text-2xl font-black text-white">100%</span>
            <span className="text-[9px] text-gray-500 uppercase font-bold">بيئة آمنة</span>
          </div>
          <div className="flex flex-col items-center">
            <span className="text-2xl font-black text-white">REAL</span>
            <span className="text-[9px] text-gray-500 uppercase font-bold">بيانات مباشرة</span>
          </div>
          <div className="flex flex-col items-center">
            <span className="text-2xl font-black text-white">FREE</span>
            <span className="text-[9px] text-gray-500 uppercase font-bold">وصول مجاني</span>
          </div>
        </div>

        <footer className="mt-12 pt-8 border-t border-white/5 flex flex-wrap justify-center gap-x-6 gap-y-3 text-[10px] font-bold text-gray-500 uppercase tracking-tighter">
          <button onClick={() => onViewLegal('privacy')} className="hover:text-white">Privacy Policy</button>
          <button onClick={() => onViewLegal('terms')} className="hover:text-white">Terms of Service</button>
          <button onClick={() => onViewLegal('disclaimer')} className="hover:text-white">Disclaimer</button>
          <button onClick={() => onViewLegal('contact')} className="hover:text-white">Contact Us</button>
        </footer>
      </div>
    </div>
  );
};

export default AdSafeLanding;
