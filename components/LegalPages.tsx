
import React from 'react';
import { LegalPageType } from '../types';

interface LegalPagesProps {
  type: LegalPageType;
  onBack: () => void;
}

const LegalPages: React.FC<LegalPagesProps> = ({ type, onBack }) => {
  const renderContent = () => {
    switch (type) {
      case 'privacy':
        return (
          <div className="legal-content">
            <h1>Privacy Policy</h1>
            <p>Last updated: June 2024</p>
            <h2>1. Information We Collect</h2>
            <p>We collect minimal information to provide our trading simulation experience. This includes device identifiers and browsing behavior to optimize our marketing campaigns.</p>
            <h2>2. How We Use Information</h2>
            <p>Your data is used solely to improve user experience and provide localized offer routing through our simulation platform.</p>
            <h2>3. Third-Party Services</h2>
            <p>We use tracking pixels from Meta, Google, and TikTok to measure our advertising effectiveness. These services follow their own privacy standards.</p>
          </div>
        );
      case 'terms':
        return (
          <div className="legal-content">
            <h1>Terms of Service</h1>
            <h2>1. Educational Use Only</h2>
            <p>Expert Elite is a simulator. All balances shown are virtual and have no real-world monetary value. This is not a financial platform.</p>
            <h2>2. User Responsibility</h2>
            <p>Users are responsible for their own trading decisions in external platforms linked through our offer system.</p>
          </div>
        );
      case 'disclaimer':
        return (
          <div className="legal-content">
            <h1>Risk Disclaimer</h1>
            <p>Trading in financial markets involves significant risk of loss. Our simulator is intended for entertainment and educational purposes only.</p>
            <p>Historical performance in simulation is not indicative of future real-world results. Please trade responsibly.</p>
          </div>
        );
      case 'contact':
        return (
          <div className="legal-content">
            <h1>Contact Us</h1>
            <p>For support or privacy inquiries, please reach out to us:</p>
            <div className="bg-white/5 p-6 rounded-2xl border border-white/5 mt-4">
              <p className="text-white font-black">Support Email: compliance@expert-elite.com</p>
              <p className="text-gray-500 mt-2">Address: 123 Fintech Plaza, Digital City</p>
            </div>
          </div>
        );
      default:
        return <div>Page not found</div>;
    }
  };

  return (
    <div className="min-h-screen bg-[#0b0e11] p-6 flex flex-col animate-in slide-in-from-bottom-4 duration-500">
      <header className="flex justify-between items-center mb-10 max-w-4xl mx-auto w-full">
        <button onClick={onBack} className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10">
          <i className="fa-solid fa-arrow-right"></i>
        </button>
        <span className="text-[10px] font-black uppercase text-gray-500 tracking-widest">Legal Documentation</span>
      </header>
      <main className="flex-1 max-w-4xl mx-auto w-full pb-20">
        {renderContent()}
      </main>
    </div>
  );
};

export default LegalPages;
