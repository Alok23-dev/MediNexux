import React, { createContext, useContext, useState } from "react";

const LanguageContext = createContext(null);

const TRANSLATIONS = {
  en: {
    brandSub: "Smart Clinical AI Platform",
    headerNote: "AI Clinical Decision Support — Simple & easy medical guidance for everyone.",
    nav: {
      overview: "Project Overview",
      predict: "Disease Prediction",
      aiPortal: "AI Report & Medicine",
      analytics: "Model Analytics",
      patient: "Patient Section",
      doctor: "Doctor Section",
      nearby: "Nearby Hospitals & Map",
      appointments: "Appointments & OPD",
      labTests: "Lab Tests & Reports",
      pharmacy: "Medicines & E-Rx",
      hospital: "Wards, ICU & Blood Bank",
      healthTools: "Health Calculators",
    },
    groups: {
      ai: "AI & Overview",
      portals: "Patient & Doctor",
      medical: "Medical & Nearby",
    },
    overview: {
      badge: "MedNexus • Precision Care • Trusted Healing",
      heroTitle: "MedNexus — Health Risk & Clinical Care Platform",
      heroDesc:
        "Check risk for 5 major diseases using AI + BioBERT, understand lab reports & medicines in simple words, find nearby top hospitals & doctors, and manage patient-doctor care in one place.",
      btnPredict: "Start Disease Prediction",
      btnHospitals: "Find Nearby Hospitals",
      modulesTitle: "All Medical & AI Features (1-Click Access)",
      modulesSub: "Click any card below to open that section",
      pipelineTitle: "How Our AI Works (Simple 4-Step Flow)",
      pipelineSub: "From basic health values & symptoms to clear, easy-to-read medical charts",
    },
  },
  hi: {
    brandSub: "स्मार्ट मेडिकल AI प्लेटफॉर्म",
    headerNote: "AI मेडिकल सहायता — हर किसी के लिए आसान भाषा में हेल्थ और दवा की जानकारी।",
    nav: {
      overview: "ओवरव्यू (Home)",
      predict: "बीमारी की जांच (AI)",
      aiPortal: "AI रिपोर्ट और दवा पोर्टल",
      analytics: "मॉडल एनालिटिक्स",
      patient: "पेशेंट सेक्शन",
      doctor: "डॉक्टर सेक्शन",
      nearby: "नज़दीकी हॉस्पिटल व मैप",
      appointments: "अपॉइंटमेंट और OPD",
      labTests: "लैब टेस्ट और रिपोर्ट्स",
      pharmacy: "दवाइयां और E-Rx",
      hospital: "वार्ड, ICU और Blood Bank",
      healthTools: "हेल्थ कैलकुलेटर",
    },
    groups: {
      ai: "AI और ओवरव्यू",
      portals: "पेशेंट और डॉक्टर",
      medical: "मेडिकल और नज़दीकी सेवाएं",
    },
    overview: {
      badge: "MedNexus • सटीक देखभाल • भरोसेमंद इलाज",
      heroTitle: "MedNexus — हेल्थ रिस्क और मेडिकल केयर प्लेटफॉर्म",
      heroDesc:
        "AI और BioBERT की मदद से 5 बड़ी बीमारियों का रिस्क चेक करें, अपनी Lab Report और Medicines को आसान भाषा में समझें, नज़दीकी बेस्ट हॉस्पिटल व डॉक्टर खोजें और पूरा मेडिकल रिकॉर्ड मैनेज करें।",
      btnPredict: "बीमारी की जांच शुरू करें",
      btnHospitals: "नज़दीकी हॉस्पिटल खोजें",
      modulesTitle: "सभी मेडिकल और AI फीचर्स (1-क्लिक में खोलें)",
      modulesSub: "किसी भी सेक्शन को खोलने के लिए कार्ड पर क्लिक करें",
      pipelineTitle: "हमारा AI कैसे काम करता है (आसान 4 स्टेप्स)",
      pipelineSub: "बेसिक टेस्ट और लक्षण से लेकर आसान चार्ट और रिपोर्ट तक",
    },
  },
};

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem("carepulse_lang") || "en");

  const toggleLang = () => {
    const next = lang === "en" ? "hi" : "en";
    setLang(next);
    localStorage.setItem("carepulse_lang", next);
  };

  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;

  return (
    <LanguageContext.Provider value={{ lang, toggleLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
