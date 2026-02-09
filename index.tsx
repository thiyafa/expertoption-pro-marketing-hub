
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

// استيراد ملف الـ CSS لضمان عدم حدوث 404
import './index.css';

// --- Marketing Persistence Logic ---
(function captureMarketingParams() {
  try {
    const params = new URLSearchParams(window.location.search);
    const trackedKeys = [
      'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content',
      'fbclid', 'gclid', 'ttclid', 'twclid', 'ref', 'subid', 'clickid', 'source'
    ];
    
    const savedParams: Record<string, string> = JSON.parse(localStorage.getItem('captured_marketing_params') || '{}');
    let hasNewData = false;

    params.forEach((value, key) => {
      const lowerKey = key.toLowerCase();
      if (trackedKeys.includes(lowerKey) || lowerKey.startsWith('utm_')) {
        savedParams[key] = value;
        hasNewData = true;
      }
    });

    if (hasNewData) {
      localStorage.setItem('captured_marketing_params', JSON.stringify(savedParams));
    }
  } catch (e) {
    console.error("[Persistence] Failed to capture params", e);
  }
})();

// --- In-App Browser Auto-Redirect Logic (Optimized for IDE Stability) ---
(function breakoutIAB() {
  // لا تقم بإعادة التوجيه إذا كنا داخل iframe (بيئة المحرر)
  if (window.self !== window.top) return;

  const ua = navigator.userAgent || navigator.vendor;
  const isIAB = /FBAN|FBAV|Instagram|TikTok|Line|Snapchat|Twitter|Telegram|WhatsApp|Messenger/i.test(ua);
  const isStandalone = (window.navigator as any).standalone || window.matchMedia('(display-mode: standalone)').matches;

  if (isIAB && !isStandalone) {
    const url = window.location.href;
    if (/android/i.test(ua)) {
      const cleanUrl = url.replace(/^https?:\/\//, '');
      window.location.href = `intent://${cleanUrl}#Intent;scheme=https;package=com.android.chrome;end`;
    } else if (/iphone|ipad|ipod/i.test(ua)) {
      if (!window.location.hash.includes('external')) {
        window.location.replace(url + '#external');
      }
    }
  }
})();

const rootElement = document.getElementById('root');
if (rootElement) {
  const root = ReactDOM.createRoot(rootElement);
  root.render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
}
