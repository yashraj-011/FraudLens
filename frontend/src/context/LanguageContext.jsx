import React, { createContext, useContext, useState } from 'react';

const translations = {
  en: {
    'nav.overview': 'Overview',
    'nav.report': 'Report an Incident',
    'nav.patterns': 'Explore Fraud Patterns',
    'nav.matches': 'Similar Incidents',
    'nav.checker': 'Scam Checker',
    'nav.trends': 'Fraud Trends',
    'nav.safety': 'Safety Center',
    'nav.reports': 'My Reports',
    'nav.settings': 'Settings',
    'nav.admin': 'Admin Console',
    'nav.signout': 'Sign out',
    'nav.signin': 'Sign in',
    'overview.title': 'Fraud intelligence overview',
    'overview.desc': 'Monitor user-reported patterns and identify recurring warning signs.',
    'overview.cta': 'Report an incident',
    'overview.kpi.total': 'Total reported incidents',
    'overview.kpi.financial': 'Financial fraud reports',
    'overview.kpi.patterns': 'Similar patterns identified',
    'overview.kpi.month': 'Reports this month',
  },
  hi: {
    'nav.overview': 'अवलोकन',
    'nav.report': 'घटना की रिपोर्ट करें',
    'nav.patterns': 'धोखाधड़ी पैटर्न देखें',
    'nav.matches': 'समान घटनाएँ',
    'nav.checker': 'स्कैम चेकर',
    'nav.trends': 'धोखाधड़ी रुझान',
    'nav.safety': 'सुरक्षा केंद्र',
    'nav.reports': 'मेरी रिपोर्ट्स',
    'nav.settings': 'सेटिंग्स',
    'nav.admin': 'एडमिन कंसोल',
    'nav.signout': 'साइन आउट',
    'nav.signin': 'साइन इन',
    'overview.title': 'धोखाधड़ी खुफिया अवलोकन',
    'overview.desc': 'उपयोगकर्ता द्वारा रिपोर्ट किए गए पैटर्न और चेतावनी संकेतों की निगरानी करें।',
    'overview.cta': 'घटना की रिपोर्ट करें',
    'overview.kpi.total': 'कुल रिपोर्ट की गई घटनाएँ',
    'overview.kpi.financial': 'वित्तीय धोखाधड़ी रिपोर्ट',
    'overview.kpi.patterns': 'पहचाने गए समान पैटर्न',
    'overview.kpi.month': 'इस महीने की रिपोर्ट्स',
  },
  mr: {
    'nav.overview': 'आढावा',
    'nav.report': 'घटनेची तक्रार करा',
    'nav.patterns': 'फसवणूक पॅटर्न पहा',
    'nav.matches': 'समान घटना',
    'nav.checker': 'स्कॅम चेकर',
    'nav.trends': 'फसवणूक ट्रेंड',
    'nav.safety': 'सुरक्षा केंद्र',
    'nav.reports': 'माझ्या तक्रारी',
    'nav.settings': 'सेटिंग्ज',
    'nav.admin': 'अॅडमिन कन्सोल',
    'nav.signout': 'साइन आउट',
    'nav.signin': 'साइन इन',
    'overview.title': 'फसवणूक माहिती आढावा',
    'overview.desc': 'वापरकर्त्यांनी नोंदवलेले पॅटर्न आणि धोक्याचे संकेत पहा.',
    'overview.cta': 'घटनेची तक्रार करा',
    'overview.kpi.total': 'एकूण नोंदवलेल्या घटना',
    'overview.kpi.financial': 'आर्थिक फसवणूक तक्रारी',
    'overview.kpi.patterns': 'ओळखलेले समान पॅटर्न',
    'overview.kpi.month': 'या महिन्यातील तक्रारी',
  },
};

const LANGUAGES = [
  { code: 'en', label: 'English', short: 'EN' },
  { code: 'hi', label: 'हिन्दी', short: 'हिं' },
  { code: 'mr', label: 'मराठी', short: 'म' },
];

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(() => localStorage.getItem('fraudlens_lang') || 'en');

  const setLang = (code) => {
    setLangState(code);
    try {
      localStorage.setItem('fraudlens_lang', code);
    } catch {
      // Ignore storage errors
    }
  };

  const t = (key, fallback) => {
    return translations[lang]?.[key] || translations.en[key] || fallback || key;
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, t, languages: LANGUAGES }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    return {
      lang: 'en',
      setLang: () => {},
      t: (key, fallback) => fallback || key,
      languages: LANGUAGES,
    };
  }
  return ctx;
}
