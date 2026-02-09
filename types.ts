
export enum AppState {
  TRADING = 'TRADING',
  WINNING = 'WINNING',
  STORE = 'STORE',
  ADMIN = 'ADMIN'
}

export interface CandleData {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
}

export type TradeDirection = 'UP' | 'DOWN';

export interface RemoteOffer {
  id: string;
  name: string;
  isActive: boolean;
  url_android: string;
  url_ios: string;
  url_web: string;
}

export interface RoutingRules {
  weights: { [offerId: string]: number };
  geo_rules: { [countryCode: string]: string };
  device_rules: { [device: string]: string };
}

export type PixelType = 'facebook' | 'tiktok' | 'google' | 'custom';
export type PixelTrigger = 'page_view' | 'win' | 'install_click' | 'conversion';

export interface Pixel {
  id: string;
  name: string;
  type: PixelType;
  value: string;
  trigger: PixelTrigger;
  isActive: boolean;
}

export interface RemoteConfig {
  offers: RemoteOffer[];
  routing: RoutingRules;
  pixels: Pixel[];
  lastUpdated: number;
}

// Fixed missing export for LegalPages component
export type LegalPageType = 'privacy' | 'terms' | 'disclaimer' | 'contact';

// Fixed missing export for ConsentBanner component
export interface ConsentSettings {
  essential: boolean;
  marketing: boolean;
  analytics: boolean;
  timestamp: number;
}
