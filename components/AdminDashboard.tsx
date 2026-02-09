
import React, { useState } from 'react';
import { offerRouter } from '../offerRouterService';
import { RemoteConfig, RemoteOffer, Pixel, PixelType, PixelTrigger } from '../types';

interface AdminDashboardProps {
  onClose: () => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ onClose }) => {
  const [config, setConfig] = useState<RemoteConfig>(offerRouter.getRemoteConfig());
  const [activeTab, setActiveTab] = useState<'offers' | 'routing' | 'pixels' | 'logs'>('offers');
  const stats = offerRouter.getStats();

  const handleSave = () => {
    offerRouter.saveRemoteConfig(config);
    alert("تم حفظ الإعدادات بنجاح في قاعدة البيانات!");
  };

  const updateOffer = (id: string, field: keyof RemoteOffer, value: any) => {
    const newOffers = config.offers.map(o => o.id === id ? { ...o, [field]: value } : o);
    setConfig({ ...config, offers: newOffers });
  };

  const addOffer = () => {
    const newId = 'offer_' + Math.random().toString(36).substring(2, 7);
    const newOffer: RemoteOffer = {
      id: newId,
      name: 'عرض جديد ' + (config.offers.length + 1),
      isActive: true,
      url_android: '',
      url_ios: '',
      url_web: ''
    };
    setConfig({
      ...config,
      offers: [...config.offers, newOffer],
      routing: {
        ...config.routing,
        weights: { ...config.routing.weights, [newId]: 0 }
      }
    });
  };

  const deleteOffer = (id: string) => {
    if (!confirm("هل أنت متأكد من حذف هذا العرض نهائياً؟")) return;
    const newOffers = config.offers.filter(o => o.id !== id);
    const newWeights = { ...config.routing.weights };
    delete newWeights[id];
    
    const newGeoRules = { ...config.routing.geo_rules };
    Object.keys(newGeoRules).forEach(k => {
      if (newGeoRules[k] === id) delete newGeoRules[k];
    });

    const newDeviceRules = { ...config.routing.device_rules };
    Object.keys(newDeviceRules).forEach(k => {
      if (newDeviceRules[k] === id) delete newDeviceRules[k];
    });

    setConfig({
      ...config,
      offers: newOffers,
      routing: {
        ...config.routing,
        weights: newWeights,
        geo_rules: newGeoRules,
        device_rules: newDeviceRules
      }
    });
  };

  // Pixel Logic
  const addPixel = () => {
    const newPixel: Pixel = {
      id: 'px_' + Math.random().toString(36).substring(2, 7),
      name: 'Pixel جديد',
      type: 'facebook',
      value: '',
      trigger: 'page_view',
      isActive: true
    };
    setConfig({
      ...config,
      pixels: [...(config.pixels || []), newPixel]
    });
  };

  const updatePixel = (id: string, field: keyof Pixel, value: any) => {
    const newPixels = config.pixels.map(p => p.id === id ? { ...p, [field]: value } : p);
    setConfig({ ...config, pixels: newPixels });
  };

  const deletePixel = (id: string) => {
    if (!confirm("حذف البكسل؟")) return;
    setConfig({
      ...config,
      pixels: config.pixels.filter(p => p.id !== id)
    });
  };

  return (
    <div className="fixed inset-0 z-[100] bg-[#0b0e11] text-white flex flex-col font-sans rtl overflow-hidden">
      {/* Header */}
      <div className="p-6 border-b border-white/5 flex justify-between items-center bg-[#161b22]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-red-600 rounded-lg flex items-center justify-center">
            <i className="fa-solid fa-user-shield"></i>
          </div>
          <div>
            <h1 className="text-xl font-black italic">إدارة العروض (Unlimited)</h1>
            <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">Admin Panel v2.5</p>
          </div>
        </div>
        <button onClick={onClose} className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10">
          <i className="fa-solid fa-times"></i>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex bg-[#0d1117] border-b border-white/5 overflow-x-auto no-scrollbar">
        {(['offers', 'routing', 'pixels', 'logs'] as const).map(tab => (
          <button 
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 min-w-[100px] py-4 text-[10px] font-black uppercase tracking-tighter ${activeTab === tab ? 'text-red-500 border-b-2 border-red-500 bg-white/5' : 'text-gray-500'}`}
          >
            {tab === 'offers' ? 'العروض' : tab === 'routing' ? 'التوجيه' : tab === 'pixels' ? 'البكسل (Pixel)' : 'السجلات'}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {activeTab === 'offers' && (
          <div className="space-y-6 animate-in fade-in duration-300">
            <button onClick={addOffer} className="w-full py-4 bg-blue-600/20 border border-blue-500/30 rounded-2xl text-blue-400 font-black text-sm hover:bg-blue-600/30 transition-all flex items-center justify-center gap-3">
              <i className="fa-solid fa-plus"></i> إضافة عرض جديد
            </button>
            {config.offers.map(offer => (
              <div key={offer.id} className="bg-white/5 border border-white/5 rounded-2xl p-5 relative group">
                <button onClick={() => deleteOffer(offer.id)} className="absolute top-4 left-4 text-gray-600 hover:text-red-500 transition-colors p-2"><i className="fa-solid fa-trash-can"></i></button>
                <div className="flex flex-col md:flex-row md:items-center gap-4 mb-6 pt-2">
                   <div className="flex-1">
                      <label className="text-[9px] text-gray-500 uppercase font-black block mb-1">اسم العرض</label>
                      <input type="text" value={offer.name} onChange={(e) => updateOffer(offer.id, 'name', e.target.value)} className="bg-transparent text-xl font-black text-white outline-none focus:text-blue-400 w-full" />
                   </div>
                   <div className="flex items-center gap-3 bg-black/20 p-2 rounded-xl border border-white/5">
                      <span className="text-[10px] text-gray-500 font-bold">نشط:</span>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" checked={offer.isActive} onChange={(e) => updateOffer(offer.id, 'isActive', e.target.checked)} className="sr-only peer" />
                        <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
                      </label>
                   </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div><label className="text-[9px] text-gray-500 uppercase block mb-1 font-bold">Android URL</label><input type="text" placeholder="https://..." value={offer.url_android} onChange={(e) => updateOffer(offer.id, 'url_android', e.target.value)} className="w-full bg-black/40 border border-white/5 rounded-xl px-4 py-2.5 text-[10px] font-mono focus:border-blue-500 outline-none" /></div>
                  <div><label className="text-[9px] text-gray-500 uppercase block mb-1 font-bold">iOS URL</label><input type="text" placeholder="https://..." value={offer.url_ios} onChange={(e) => updateOffer(offer.id, 'url_ios', e.target.value)} className="w-full bg-black/40 border border-white/5 rounded-xl px-4 py-2.5 text-[10px] font-mono focus:border-blue-500 outline-none" /></div>
                  <div><label className="text-[9px] text-gray-500 uppercase block mb-1 font-bold">Web/General URL</label><input type="text" placeholder="https://..." value={offer.url_web} onChange={(e) => updateOffer(offer.id, 'url_web', e.target.value)} className="w-full bg-black/40 border border-white/5 rounded-xl px-4 py-2.5 text-[10px] font-mono focus:border-blue-500 outline-none" /></div>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'routing' && (
          <div className="space-y-8 animate-in fade-in duration-300">
            <div className="bg-white/5 border border-white/5 rounded-2xl p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-black flex items-center gap-2"><i className="fa-solid fa-shuffle text-blue-500"></i> توزيع الضغطات</h3>
                <div className="text-[10px] bg-blue-500/20 text-blue-400 px-3 py-1 rounded-full font-black">المجموع: {config.offers.reduce((sum, o) => sum + (config.routing.weights[o.id] || 0), 0)}%</div>
              </div>
              <div className="space-y-6">
                {config.offers.map(offer => (
                  <div key={offer.id} className={`p-4 rounded-xl border transition-colors ${offer.isActive ? 'bg-black/20 border-white/5' : 'bg-black/40 border-red-500/20 opacity-50'}`}>
                    <div className="flex justify-between items-center mb-3"><span className="text-xs font-black flex items-center gap-2"><div className={`w-2 h-2 rounded-full ${offer.isActive ? 'bg-green-500' : 'bg-gray-500'}`}></div>{offer.name}</span><span className="text-sm font-mono font-black text-blue-400">{config.routing.weights[offer.id] || 0}%</span></div>
                    <input type="range" min="0" max="100" value={config.routing.weights[offer.id] || 0} onChange={(e) => setConfig({...config, routing: {...config.routing, weights: {...config.routing.weights, [offer.id]: parseInt(e.target.value)}}})} className="w-full h-2 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-blue-500" />
                  </div>
                ))}
              </div>
            </div>
            {/* Geo and Device sections remain same as before... */}
          </div>
        )}

        {activeTab === 'pixels' && (
          <div className="space-y-6 animate-in fade-in duration-300">
            <button onClick={addPixel} className="w-full py-4 bg-purple-600/20 border border-purple-500/30 rounded-2xl text-purple-400 font-black text-sm hover:bg-purple-600/30 transition-all flex items-center justify-center gap-3">
              <i className="fa-solid fa-code"></i> إضافة بكسل جديد
            </button>

            {(config.pixels || []).map(pixel => (
              <div key={pixel.id} className="bg-white/5 border border-white/5 rounded-2xl p-5 relative">
                 <button onClick={() => deletePixel(pixel.id)} className="absolute top-4 left-4 text-gray-600 hover:text-red-500 transition-colors p-2"><i className="fa-solid fa-trash-can"></i></button>
                 
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4 pt-2">
                   <div>
                      <label className="text-[9px] text-gray-500 uppercase font-black block mb-1">اسم البكسل</label>
                      <input type="text" value={pixel.name} onChange={(e) => updatePixel(pixel.id, 'name', e.target.value)} className="w-full bg-black/40 border border-white/5 rounded-xl px-4 py-2.5 text-xs focus:border-purple-500 outline-none" />
                   </div>
                   <div>
                      <label className="text-[9px] text-gray-500 uppercase font-black block mb-1">نوع المنصة</label>
                      <select value={pixel.type} onChange={(e) => updatePixel(pixel.id, 'type', e.target.value as PixelType)} className="w-full bg-black/40 border border-white/5 rounded-xl px-4 py-2.5 text-xs outline-none focus:border-purple-500">
                        <option value="facebook">Meta (Facebook)</option>
                        <option value="tiktok">TikTok</option>
                        <option value="google">Google Ads</option>
                        <option value="custom">كود مخصص (HTML/JS)</option>
                      </select>
                   </div>
                 </div>

                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                       <label className="text-[9px] text-gray-500 uppercase font-black block mb-1">الحدث (Trigger)</label>
                       <select value={pixel.trigger} onChange={(e) => updatePixel(pixel.id, 'trigger', e.target.value as PixelTrigger)} className="w-full bg-black/40 border border-white/5 rounded-xl px-4 py-2.5 text-xs outline-none focus:border-purple-500">
                         <option value="page_view">عند فتح الصفحة (Page View)</option>
                         <option value="win">عند الربح في التداول (Lead)</option>
                         <option value="install_click">عند الضغط على تثبيت (Initiate Checkout)</option>
                         <option value="conversion">عند التسجيل النهائي (Purchase)</option>
                       </select>
                    </div>
                    <div className="flex items-center gap-3 bg-black/20 p-2 rounded-xl border border-white/5">
                      <span className="text-[10px] text-gray-500 font-bold flex-1">حالة البكسل:</span>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" checked={pixel.isActive} onChange={(e) => updatePixel(pixel.id, 'isActive', e.target.checked)} className="sr-only peer" />
                        <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                      </label>
                   </div>
                 </div>

                 <div>
                    <label className="text-[9px] text-gray-500 uppercase font-black block mb-1">
                       {pixel.type === 'custom' ? 'الكود المخصص' : 'ID البكسل'}
                    </label>
                    <textarea 
                      value={pixel.value} 
                      onChange={(e) => updatePixel(pixel.id, 'value', e.target.value)}
                      placeholder={pixel.type === 'custom' ? '<script>...</script>' : 'أدخل الـ ID هنا'}
                      className="w-full bg-black/40 border border-white/5 rounded-xl px-4 py-3 text-xs font-mono focus:border-purple-500 outline-none h-24"
                    />
                 </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'logs' && (
          <div className="space-y-4 animate-in fade-in duration-300">
             <div className="grid grid-cols-2 gap-4 mb-6 text-center">
               <div className="bg-white/5 p-4 rounded-2xl border border-white/5"><p className="text-[9px] text-gray-500 uppercase font-black">الضغطات</p><p className="text-2xl font-black">{stats.totalClicks}</p></div>
               <div className="bg-white/5 p-4 rounded-2xl border border-white/5"><p className="text-[9px] text-gray-500 uppercase font-black">الأرباح</p><p className="text-2xl font-black text-green-400">${stats.totalRevenue}</p></div>
             </div>
             <h4 className="text-[10px] font-black text-gray-500 uppercase flex items-center gap-2"><i className="fa-solid fa-clock-rotate-left"></i> آخر التحويلات</h4>
             <div className="space-y-3">
                {stats.postbackLogs.map((log: any) => (
                   <div key={log.id} className="bg-black/40 border border-white/5 p-4 rounded-xl text-[10px] animate-in slide-in-from-top-2">
                      <div className="flex justify-between items-center mb-2"><span className={`px-2 py-0.5 rounded font-black uppercase tracking-tighter ${log.status === 'success' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>{log.status}</span><span className="text-gray-500 font-mono">{new Date(log.timestamp).toLocaleTimeString()}</span></div>
                      <p className="text-gray-200 font-bold mb-3">{log.message}</p>
                      <pre className="bg-black/60 p-2 rounded-lg border border-white/5 text-blue-300 overflow-x-auto">{JSON.stringify(log.params)}</pre>
                   </div>
                ))}
             </div>
          </div>
        )}
      </div>

      <div className="p-6 bg-[#161b22] border-t border-white/5 flex gap-4">
        <button onClick={handleSave} className="flex-1 py-5 bg-red-600 hover:bg-red-700 rounded-[1.25rem] font-black text-lg shadow-xl shadow-red-600/20 transition-all active:scale-95 flex items-center justify-center gap-3"><i className="fa-solid fa-cloud-arrow-up"></i> حفظ ونشر التعديلات</button>
      </div>
    </div>
  );
};

export default AdminDashboard;
