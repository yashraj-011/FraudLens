import React, { createContext, useContext, useState } from 'react';

const translations = {
  en: {
    'nav.overview': 'Overview',
    'nav.report': 'Report an Incident',
    'nav.patterns': 'Explore Fraud Patterns',
    'nav.matches': 'Similar Incidents',
    'nav.checker': 'Scam Checker',
    'nav.trends': 'Fraud Trends',
    'nav.family': 'Family Protection',
    'nav.safety': 'What Should I Do Now?',
    'nav.sensitization': 'Cyber Safety Academy',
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
    'matches.title': 'Similar incidents',
    'matches.desc': 'Compare your reported journey with privacy-screened examples.',
    'checker.title': 'Scam Checker',
    'checker.desc': 'Check a suspect UPI ID, phone number, website URL, or social handle against reported fraud incidents.',
    'checker.btn': 'Check identifier',
    'journey.title': 'Fraud journey mapping',
    'journey.desc': 'Explore how reported incidents unfold, stage by stage.',
    'trends.title': 'Fraud trends & analytics',
    'trends.desc': 'Explore patterns across reported incidents.',
    'reports.title': 'My reports',
    'reports.desc': 'Review your report history, matches, and available safety guidance.',
    'settings.title': 'Settings',
    'settings.desc': 'Manage your account profile, privacy preferences, and session.',
    'admin.title': 'Admin Console',
    'admin.desc': 'Moderate reports, publish surge alerts, and review audit history.',
  },
  hi: {
    'nav.overview': 'अवलोकन',
    'nav.report': 'घटना की रिपोर्ट करें',
    'nav.patterns': 'धोखाधड़ी पैटर्न देखें',
    'nav.matches': 'समान घटनाएँ',
    'nav.checker': 'स्कैम चेकर',
    'nav.trends': 'धोखाधड़ी रुझान',
    'nav.family': 'परिवार सुरक्षा',
    'nav.safety': 'अब क्या करें?',
    'nav.sensitization': 'साइबर सुरक्षा अकादमी',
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
    'matches.title': 'समान घटनाएँ',
    'matches.desc': 'अपनी रिपोर्ट की तुलना गोपनीयता-जाँचे गए उदाहरणों से करें।',
    'checker.title': 'स्कैम चेकर',
    'checker.desc': 'रिपोर्ट की गई धोखाधड़ी के विरुद्ध संदिग्ध UPI ID, फ़ोन नंबर, URL या हैंडल की जाँच करें।',
    'checker.btn': 'पहचानकर्ता जाँचें',
    'journey.title': 'धोखाधड़ी यात्रा मानचित्रण',
    'journey.desc': 'जानें कि रिपोर्ट की गई घटनाएँ चरण-दर-चरण कैसे आगे बढ़ती हैं।',
    'trends.title': 'धोखाधड़ी रुझान और विश्लेषण',
    'trends.desc': 'रिपोर्ट की गई घटनाओं के पैटर्न का विश्लेषण करें।',
    'reports.title': 'मेरी रिपोर्ट्स',
    'reports.desc': 'अपनी रिपोर्ट का इतिहास, मिलान और सुरक्षा मार्गदर्शन देखें।',
    'settings.title': 'सेटिंग्स',
    'settings.desc': 'अपनी प्रोफ़ाइल, गोपनीयता प्राथमिकताएँ और सत्र प्रबंधित करें।',
    'admin.title': 'एडमिन कंसोल',
    'admin.desc': 'रिपोर्ट मॉडरेट करें, सर्ज अलर्ट प्रकाशित करें और ऑडिट लॉग देखें।',
  },
  mr: {
    'nav.overview': 'आढावा',
    'nav.report': 'घटनेची तक्रार करा',
    'nav.patterns': 'फसवणूक पॅटर्न पहा',
    'nav.matches': 'समान घटना',
    'nav.checker': 'स्कॅम चेकर',
    'nav.trends': 'फसवणूक ट्रेंड',
    'nav.family': 'कुटुंब सुरक्षा',
    'nav.safety': 'आता काय करावे?',
    'nav.sensitization': 'सायबर सुरक्षा अकादमी',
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
    'matches.title': 'समान घटना',
    'matches.desc': 'तुमच्या तक्रारीची गोपनीयता-तपासलेल्या उदाहरणांशी तुलना करा.',
    'checker.title': 'स्कॅम चेकर',
    'checker.desc': 'नोंदवलेल्या फसवणुकीविरुद्ध संशयित UPI ID, फोन नंबर, URL किंवा हँडल तपासा.',
    'checker.btn': 'ओळख तपासा',
    'journey.title': 'फसवणूक प्रवास नकाशा',
    'journey.desc': 'नोंदवलेल्या घटना टप्प्याटप्प्याने कशा घडतात ते पहा.',
    'trends.title': 'फसवणूक ट्रेंड आणि विश्लेषण',
    'trends.desc': 'नोंदवलेल्या घटनांमधील पॅटर्न पहा.',
    'reports.title': 'माझ्या तक्रारी',
    'reports.desc': 'तुमच्या तक्रारींचा इतिहास, जुळण्या आणि सुरक्षा मार्गदर्शन पहा.',
    'settings.title': 'सेटिंग्ज',
    'settings.desc': 'तुमचे प्रोफाइल, गोपनीयता प्राधान्ये आणि सत्र व्यवस्थापित करा.',
    'admin.title': 'अॅडमिन कन्सोल',
    'admin.desc': 'तक्रारी तपासा, सर्ज अलर्ट प्रकाशित करा आणि ऑडिट लॉग पहा.',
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
      document.cookie = `googtrans=/en/${code}; path=/`;
      const combo = document.querySelector('.goog-te-combo');
      if (combo) {
        combo.value = code;
        combo.dispatchEvent(new Event('change'));
      }
    } catch {
      // Ignore storage/DOM errors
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
