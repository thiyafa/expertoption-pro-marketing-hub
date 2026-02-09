
import { offerRouter } from './offerRouterService';
import { Pixel, PixelTrigger, ConsentSettings } from './types';

class PixelService {
  private firedEvents: Set<string> = new Set();
  private readonly CONSENT_KEY = 'app_user_consent_settings';

  // Fix: Added getConsent method to handle user privacy choices
  public getConsent(): ConsentSettings | null {
    const saved = localStorage.getItem(this.CONSENT_KEY);
    try {
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      return null;
    }
  }

  // Fix: Added setConsent method to save user privacy choices
  public setConsent(settings: ConsentSettings) {
    localStorage.setItem(this.CONSENT_KEY, JSON.stringify(settings));
  }

  public trigger(trigger: PixelTrigger) {
    // Respect user privacy by checking marketing consent before firing non-essential pixels
    const consent = this.getConsent();
    if (consent && !consent.marketing && trigger !== 'page_view') {
      console.log(`[PixelService] Skipping ${trigger} due to lack of marketing consent.`);
      return;
    }

    const config = offerRouter.getRemoteConfig();
    const pixels = config.pixels?.filter(p => p.isActive && p.trigger === trigger) || [];
    
    pixels.forEach(pixel => {
      const eventKey = `${pixel.id}_${trigger}`;
      if (this.firedEvents.has(eventKey)) return;

      console.log(`[PixelService] Firing ${pixel.type} pixel for trigger: ${trigger}`);
      this.executePixel(pixel);
      this.firedEvents.add(eventKey);
    });
  }

  private executePixel(pixel: Pixel) {
    switch (pixel.type) {
      case 'facebook': this.fireFacebook(pixel.value, pixel.trigger); break;
      case 'tiktok': this.fireTikTok(pixel.value, pixel.trigger); break;
      case 'google': this.fireGoogle(pixel.value, pixel.trigger); break;
      case 'custom': this.fireCustom(pixel.value); break;
    }
  }

  private fireFacebook(pixelId: string, trigger: PixelTrigger) {
    if (!(window as any).fbq) {
      (function(f: any, b: any, e: any, v: any, n?: any, t?: any, s?: any) {
        if (f.fbq) return; n = f.fbq = function() { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments) };
        if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0';
        n.queue = []; t = b.createElement(e); t.async = !0;
        t.src = v; s = b.getElementsByTagName(e)[0];
        s.parentNode.insertBefore(t, s)
      })(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
      (window as any).fbq('init', pixelId);
    }
    const eventMap: Record<PixelTrigger, string> = {
      'page_view': 'PageView',
      'win': 'Lead',
      'install_click': 'InitiateCheckout',
      'conversion': 'Purchase'
    };
    (window as any).fbq('track', eventMap[trigger] || 'PageView');
  }

  private fireTikTok(pixelId: string, trigger: PixelTrigger) {
    console.log(`TikTok Pixel ${pixelId} triggered for ${trigger}`);
  }

  private fireGoogle(pixelId: string, trigger: PixelTrigger) {
    console.log(`Google Ads Pixel ${pixelId} triggered for ${trigger}`);
  }

  private fireCustom(script: string) {
    try {
      const container = document.createElement('div');
      container.innerHTML = script;
      const scripts = container.querySelectorAll('script');
      scripts.forEach(s => {
        const newScript = document.createElement('script');
        if (s.src) newScript.src = s.src;
        else newScript.textContent = s.textContent;
        document.head.appendChild(newScript);
      });
    } catch (e) { console.error("Custom Pixel Error:", e); }
  }
}

export const pixelService = new PixelService();
