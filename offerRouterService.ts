
import { RemoteConfig, RemoteOffer, RoutingRules, Pixel } from './types';

interface ClickRecord {
  clickId: string;
  userId: string;
  offerId: string;
  offerName: string;
  device: string;
  country: string;
  timestamp: number;
  source: string;
  abGroup: 'A' | 'B';
}

interface ConversionRecord {
  clickId: string;
  userId: string;
  offerId: string;
  type: 'registration' | 'deposit';
  amount?: number;
  timestamp: number;
  abGroup: 'A' | 'B';
}

interface PostbackLog {
  id: string;
  timestamp: number;
  status: 'success' | 'failed';
  message: string;
  params: any;
}

class OfferRouterService {
  private config: RemoteConfig;
  
  private STORAGE_KEYS = {
    USER_ID: 'tr_user_id',
    AB_GROUP: 'tr_ab_group',
    CLICKS: 'track_clicks',
    CONVERSIONS: 'track_conversions',
    POSTBACK_LOGS: 'track_pb_logs',
    REMOTE_CONFIG: 'remote_app_config',
    HAS_VISITED: 'has_visited_before',
    LAST_CLICK: 'last_click_id',
    PERMANENT_AFFILIATE_LINK: 'affiliate_link_selected',
    MARKETING_PARAMS: 'captured_marketing_params'
  };

  constructor() {
    this.config = this.loadInitialConfig();
    this.ensureUserId();
    this.ensureABGroup();
    this.processIncomingPostback();
  }

  private loadInitialConfig(): RemoteConfig {
    const saved = localStorage.getItem(this.STORAGE_KEYS.REMOTE_CONFIG);
    if (saved) return JSON.parse(saved);

    const defaultConfig: RemoteConfig = {
      offers: [
        {
          id: 'offer_a',
          name: 'ExpertOption Global',
          isActive: true,
          url_android: 'https://expertoption.com/android/?ref=a',
          url_ios: 'https://expertoption.com/ios/?ref=a',
          url_web: 'https://expertoption.com/web/?ref=a'
        },
        {
          id: 'offer_b',
          name: 'PocketOption Alt',
          isActive: true,
          url_android: 'https://pocketoption.com/android/?ref=b',
          url_ios: 'https://pocketoption.com/ios/?ref=b',
          url_web: 'https://pocketoption.com/web/?ref=b'
        }
      ],
      routing: {
        weights: { 'offer_a': 50, 'offer_b': 50 },
        geo_rules: { 'MA': 'offer_a', 'FR': 'offer_b' },
        device_rules: { 'android': 'offer_a', 'ios': 'offer_b' }
      },
      pixels: [],
      lastUpdated: Date.now()
    };
    return defaultConfig;
  }

  public saveRemoteConfig(newConfig: RemoteConfig) {
    this.config = { ...newConfig, lastUpdated: Date.now() };
    localStorage.setItem(this.STORAGE_KEYS.REMOTE_CONFIG, JSON.stringify(this.config));
  }

  public getRemoteConfig(): RemoteConfig {
    const cfg = JSON.parse(localStorage.getItem(this.STORAGE_KEYS.REMOTE_CONFIG) || JSON.stringify(this.config));
    if (!cfg.pixels) cfg.pixels = [];
    return cfg;
  }

  private ensureUserId(): string {
    let userId = localStorage.getItem(this.STORAGE_KEYS.USER_ID);
    if (!userId) {
      userId = 'uid_' + Math.random().toString(36).substring(2, 15) + Date.now().toString(36);
      localStorage.setItem(this.STORAGE_KEYS.USER_ID, userId);
    }
    return userId;
  }

  private ensureABGroup(): 'A' | 'B' {
    let group = localStorage.getItem(this.STORAGE_KEYS.AB_GROUP) as 'A' | 'B' | null;
    if (!group) {
      group = Math.random() > 0.5 ? 'A' : 'B';
      localStorage.setItem(this.STORAGE_KEYS.AB_GROUP, group);
    }
    return group;
  }

  private generateClickId(): string {
    return 'clk_' + Math.random().toString(36).substring(2, 11) + Date.now().toString(36).substring(4);
  }

  private getDeviceType(): 'android' | 'ios' | 'desktop' {
    const ua = navigator.userAgent.toLowerCase();
    if (ua.includes('android')) return 'android';
    if (ua.includes('iphone') || ua.includes('ipad')) return 'ios';
    return 'desktop';
  }

  private async getCountryCode(): Promise<string> {
    try {
      const resp = await fetch('https://ipapi.co/json/');
      const data = await resp.json();
      return data.country_code || 'UNKNOWN';
    } catch {
      return 'UNKNOWN';
    }
  }

  private logPostback(status: 'success' | 'failed', message: string, params: any) {
    const logs = JSON.parse(localStorage.getItem(this.STORAGE_KEYS.POSTBACK_LOGS) || '[]');
    const newLog: PostbackLog = {
      id: 'log_' + Math.random().toString(36).substring(2, 9),
      timestamp: Date.now(),
      status,
      message,
      params
    };
    logs.push(newLog);
    localStorage.setItem(this.STORAGE_KEYS.POSTBACK_LOGS, JSON.stringify(logs.slice(-50)));
  }

  private saveClick(record: ClickRecord) {
    const clicks = JSON.parse(localStorage.getItem(this.STORAGE_KEYS.CLICKS) || '[]');
    clicks.push(record);
    localStorage.setItem(this.STORAGE_KEYS.CLICKS, JSON.stringify(clicks.slice(-100)));
  }

  private saveConversion(record: ConversionRecord) {
    const conversions = JSON.parse(localStorage.getItem(this.STORAGE_KEYS.CONVERSIONS) || '[]');
    const isDuplicate = conversions.some((c: ConversionRecord) => 
      c.clickId === record.clickId && c.type === record.type
    );
    
    if (!isDuplicate) {
      conversions.push(record);
      localStorage.setItem(this.STORAGE_KEYS.CONVERSIONS, JSON.stringify(conversions.slice(-100)));
    }
  }

  public processIncomingPostback() {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.has('pb') || urlParams.has('clickid')) {
      const clickId = urlParams.get('subid') || urlParams.get('clickid');
      const event = (urlParams.get('event') || urlParams.get('goal')) as 'registration' | 'deposit';
      const amount = parseFloat(urlParams.get('payout') || urlParams.get('amount') || '0');
      const params = Object.fromEntries(urlParams.entries());

      if (clickId && (event === 'registration' || event === 'deposit')) {
        const success = this.handlePostbackTrigger(clickId, event, amount);
        if (success) {
          this.logPostback('success', `Received ${event} conversion`, params);
        } else {
          this.logPostback('failed', `Unknown Click ID: ${clickId}`, params);
        }
        const cleanUrl = window.location.origin + window.location.pathname;
        window.history.replaceState({}, document.title, cleanUrl);
      }
    }
  }

  public handlePostbackTrigger(clickId: string, event: 'registration' | 'deposit', amount?: number): boolean {
    const clicks = JSON.parse(localStorage.getItem(this.STORAGE_KEYS.CLICKS) || '[]');
    const originalClick = clicks.find((c: ClickRecord) => c.clickId === clickId);
    if (originalClick) {
      this.saveConversion({
        clickId,
        userId: originalClick.userId,
        offerId: originalClick.offerId,
        type: event,
        amount: amount || 0,
        timestamp: Date.now(),
        abGroup: originalClick.abGroup
      });
      return true;
    }
    return false;
  }

  public async getFinalUrl(source: string = 'app_internal'): Promise<string> {
    // التحقق أولاً إذا كان هناك رابط محفوظ نهائياً
    const permanentLink = localStorage.getItem(this.STORAGE_KEYS.PERMANENT_AFFILIATE_LINK);
    if (permanentLink) {
      console.log("[OfferRouter] Using stored permanent affiliate link.");
      return permanentLink;
    }

    const userId = this.ensureUserId();
    const abGroup = this.ensureABGroup();
    const clickId = this.generateClickId();
    const device = this.getDeviceType();
    const country = await this.getCountryCode();
    
    let selectedOfferId: string | undefined;

    if (this.config.routing.geo_rules[country]) {
      selectedOfferId = this.config.routing.geo_rules[country];
    }

    if (!selectedOfferId && this.config.routing.device_rules[device]) {
      selectedOfferId = this.config.routing.device_rules[device];
    }

    if (!selectedOfferId) {
      const activeOffers = this.config.offers.filter(o => o.isActive);
      if (activeOffers.length > 0) {
        const totalWeight = activeOffers.reduce((sum, o) => sum + (this.config.routing.weights[o.id] || 0), 0);
        
        if (totalWeight <= 0) {
          selectedOfferId = activeOffers[Math.floor(Math.random() * activeOffers.length)].id;
        } else {
          let random = Math.random() * totalWeight;
          for (const offer of activeOffers) {
            const weight = this.config.routing.weights[offer.id] || 0;
            if (random < weight) {
              selectedOfferId = offer.id;
              break;
            }
            random -= weight;
          }
        }
      }
    }

    let offer = this.config.offers.find(o => o.id === selectedOfferId && o.isActive);
    if (!offer) {
      offer = this.config.offers.find(o => o.isActive) || this.config.offers[0];
    }

    if (!offer) return "https://google.com";

    const clickRecord: ClickRecord = {
      clickId,
      userId,
      offerId: offer.id,
      offerName: offer.name,
      device,
      country,
      source,
      timestamp: Date.now(),
      abGroup
    };
    this.saveClick(clickRecord);
    localStorage.setItem(this.STORAGE_KEYS.LAST_CLICK, clickId);

    let finalUrlStr = offer.url_web;
    if (device === 'android') finalUrlStr = offer.url_android || offer.url_web;
    else if (device === 'ios') finalUrlStr = offer.url_ios || offer.url_web;

    const finalUrl = new URL(finalUrlStr);
    
    // 1. إضافة المعرفات الأساسية
    finalUrl.searchParams.append('subid', clickId);
    finalUrl.searchParams.append('uid', userId);
    
    // 2. دمج معلمات التسويق المحفوظة (UTM, Pixel IDs, etc.)
    try {
      const storedParams: Record<string, string> = JSON.parse(localStorage.getItem(this.STORAGE_KEYS.MARKETING_PARAMS) || '{}');
      Object.entries(storedParams).forEach(([key, value]) => {
        // لا تستبدل subid أو uid إذا كانا موجودين أصلاً في الرابط الأساسي
        if (!finalUrl.searchParams.has(key)) {
          finalUrl.searchParams.append(key, value);
        }
      });
    } catch (e) {
      console.error("[OfferRouter] Failed to merge marketing params", e);
    }
    
    const result = finalUrl.toString();
    // حفظ الرابط كمرجع نهائي للمستخدم
    localStorage.setItem(this.STORAGE_KEYS.PERMANENT_AFFILIATE_LINK, result);
    return result;
  }

  public trackConversion(type: 'registration' | 'deposit', amount?: number) {
    const clickId = localStorage.getItem(this.STORAGE_KEYS.LAST_CLICK);
    if (clickId) {
      this.handlePostbackTrigger(clickId, type, amount);
    }
  }

  public getPostbackUrlTemplate() {
    const baseUrl = window.location.origin + window.location.pathname;
    return `${baseUrl}?pb=1&subid={clickid}&event={event_type}&payout={payout}`;
  }

  public getStats() {
    const clicks = JSON.parse(localStorage.getItem(this.STORAGE_KEYS.CLICKS) || '[]');
    const conversions = JSON.parse(localStorage.getItem(this.STORAGE_KEYS.CONVERSIONS) || '[]');
    const logs = JSON.parse(localStorage.getItem(this.STORAGE_KEYS.POSTBACK_LOGS) || '[]');
    
    const registrations = conversions.filter((c: ConversionRecord) => c.type === 'registration').length;
    const deposits = conversions.filter((c: ConversionRecord) => c.type === 'deposit').length;
    const totalRevenue = conversions
      .filter((c: ConversionRecord) => c.type === 'deposit')
      .reduce((sum: number, c: ConversionRecord) => sum + (c.amount || 0), 0);

    return {
      userId: this.ensureUserId(),
      currentGroup: this.ensureABGroup(),
      totalClicks: clicks.length,
      totalRegistrations: registrations,
      totalDeposits: deposits,
      totalRevenue,
      conversionRate: clicks.length > 0 ? ((registrations / clicks.length) * 100).toFixed(2) + '%' : '0%',
      lastClicks: clicks.slice(-5).reverse(),
      lastConversions: conversions.slice(-8).reverse(),
      postbackLogs: logs.slice(-10).reverse()
    };
  }
}

export const offerRouter = new OfferRouterService();
