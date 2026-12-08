import React, { useState } from "react";
import { Bot, MessageCircle, Send, Sparkles, X } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";

const QUICK_QUESTIONS_EN = [
  "Fever & Paracetamol?",
  "Cold, Cough & Cetirizine?",
  "Headache / Body Pain?",
  "Stomach Pain & Acidity?",
  "Diabetes & Heart Precautions?",
];

const QUICK_QUESTIONS_HI = [
  "बुखार और Paracetamol?",
  "सर्दी-जुकाम और Cetirizine?",
  "सर दर्द / बदन दर्द?",
  "पेट दर्द और Acidity?",
  "Diabetes और Heart के बचाव?",
];

const MEDICAL_QA = [
  {
    keys: ["fever", "bukhar", "बुखार", "temperature", "paracetamol", "dolo", "crocin"],
    en: "Fever: Paracetamol 500 mg is commonly used for fever & body ache. Precautions: Drink plenty of water/ORS, take rest, and use a cool damp cloth on the forehead. Important: Please consult a doctor if fever lasts over 2 days or crosses 102°F.",
    hi: "बुखार (Fever): बुखार और बदन दर्द में आमतौर पर Paracetamol 500 mg दी जाती है। सावधानी (Precautions): खूब पानी या ORS पिएं, आराम करें और ठंडे पानी की पट्टी रखें। ज़रूरी सलाह: अगर बुखार 2 दिन से ज़्यादा रहे या 102°F से ऊपर जाए तो डॉक्टर को ज़रूर दिखाएं।",
  },
  {
    keys: ["cold", "cough", "sardi", "jukam", "सर्दी", "जुकाम", "cetirizine", "sneezing"],
    en: "Cold & Cough: Cetirizine 10 mg helps with sneezing & runny nose. Precautions: Drink warm water, take steam inhalation, and avoid cold drinks. Important: Consult a doctor before taking any medicine, especially if breathing feels tight.",
    hi: "सर्दी-जुकाम (Cold & Cough): छींक और नाक बहने में Cetirizine 10 mg मदद करती है। सावधानी: गुनगुना पानी पिएं, भाप (Steam) लें और ठंडी चीज़ों से बचें। ज़रूरी सलाह: कोई भी दवा लेने से पहले डॉक्टर से सलाह ज़रूर लें।",
  },
  {
    keys: ["headache", "sar dard", "सर दर्द", "बदन दर्द", "migraine", "body pain", "ibuprofen"],
    en: "Headache / Body Pain: Paracetamol or Ibuprofen (after food) is used for mild pain. Precautions: Rest in a quiet room, drink water, and reduce screen time. Important: Consult a doctor before taking painkillers, especially if you have acidity or kidney issues.",
    hi: "सर दर्द / बदन दर्द: हल्के दर्द में खाने के बाद Paracetamol या Ibuprofen ली जाती है। सावधानी: शांत कमरे में आराम करें, पानी पिएं और मोबाइल/स्क्रीन कम देखें। ज़रूरी सलाह: बिना डॉक्टर की सलाह के बार-बार painkiller न लें।",
  },
  {
    keys: ["stomach", "pet dard", "पेट", "acidity", "gas", "pantoprazole", "omeprazole"],
    en: "Stomach Pain / Acidity: Pantoprazole 40 mg (before breakfast) helps reduce acid & gas; ORS helps if there is weakness or loose motion. Precautions: Eat light home food and avoid spicy/oily meals. Important: Consult a doctor if pain is severe.",
    hi: "पेट दर्द / Acidity: गैस और एसिडिटी में नाश्ते से पहले Pantoprazole 40 mg दी जाती है, और कमजोरी में ORS लें। सावधानी: हल्का घर का खाना खाएं और ज़्यादा तला-भुना न खाएं। ज़रूरी सलाह: तेज पेट दर्द हो तो तुरंत डॉक्टर को दिखाएं।",
  },
  {
    keys: ["itch", "khujli", "खुजली", "allergy", "rash", "skin"],
    en: "Itching / Skin Allergy: Cetirizine or soothing Calamine lotion is commonly used. Precautions: Keep skin clean, wear loose cotton clothes, and avoid scratching. Important: Consult a doctor if rashes spread or cause swelling.",
    hi: "खुजली / Skin Allergy: एलर्जी और खुजली में Cetirizine या Calamine lotion इस्तेमाल होता है। सावधानी: त्वचा साफ रखें, ढीले सूती कपड़े पहनें और खुजलाएं नहीं। ज़रूरी सलाह: दाने बढ़ने पर डॉक्टर से मिलें।",
  },
  {
    keys: ["diabetes", "sugar", "metformin", "hba1c", "insulin"],
    en: "Diabetes Care: Metformin or Insulin is prescribed to control blood sugar. Precautions: Walk 30 mins daily, avoid sweets/sugary drinks, and check HbA1c every 3 months. Important: Always consult your doctor before changing diabetes doses.",
    hi: "Diabetes (शुगर): Blood sugar कंट्रोल करने के लिए डॉक्टर Metformin या Insulin देते हैं। सावधानी: रोज़ 30 मिनट वॉक करें, मीठा व कोल्ड ड्रिंक्स बंद करें और हर 3 महीने में HbA1c चेक कराएं। ज़रूरी सलाह: बिना डॉक्टर के पूछे दवा की डोज़ न बदलें।",
  },
  {
    keys: ["heart", "bp", "blood pressure", "cholesterol", "atorvastatin", "amlodipine", "aspirin", "chest"],
    en: "Heart & Blood Pressure Care: Amlodipine (BP), Atorvastatin (Cholesterol), and low-dose Aspirin are prescribed by doctors. Precautions: Eat low-salt/low-oil food, manage stress, and monitor BP. Important: Seek urgent doctor care for chest pain.",
    hi: "Heart और BP Care: डॉक्टर BP के लिए Amlodipine और Cholesterol के लिए Atorvastatin देते हैं। सावधानी: नमक और तेल कम खाएं, तनाव कम रखें और BP चेक करते रहें। ज़रूरी सलाह: सीने में दर्द या सांस फूलने पर तुरंत डॉक्टर से मिलें।",
  },
  {
    keys: ["kidney", "liver", "stroke", "creatinine", "bilirubin"],
    en: "Kidney / Liver / Stroke Care: Track Creatinine (Kidney), Bilirubin/LFT (Liver), and FAST signs for Stroke (Face drooping, Arm weakness, Speech trouble). Precautions: Avoid alcohol, stay hydrated, and consult a specialist doctor.",
    hi: "Kidney / Liver / Stroke Care: Kidney के लिए Creatinine, Liver के लिए LFT/Bilirubin और Stroke के लिए FAST लक्षण (चेहरा टेढ़ा होना, हाथ कमजोर होना, बोलने में दिक्कत) पर ध्यान दें। ज़रूरी सलाह: हमेशा Specialist डॉक्टर से परामर्श लें।",
  },
];

function getBotReply(query, lang) {
  const q = query.toLowerCase();
  for (const item of MEDICAL_QA) {
    if (item.keys.some((k) => q.includes(k))) {
      return lang === "hi" ? item.hi : item.en;
    }
  }
  if (q.includes("precaution") || q.includes("diet") || q.includes("बचाव") || q.includes("सावधानी")) {
    return lang === "hi"
      ? "सामान्य हेल्थ सावधानियां: कम नमक व कम चीनी वाला घर का खाना खाएं, रोज़ 30 मिनट वॉक करें, 7–8 गिलास पानी पिएं और बिना डॉक्टर की सलाह के कोई भी दवा न लें।"
      : "General Health Precautions: Eat balanced low-salt/low-sugar meals, walk 30 mins daily, drink 7–8 glasses of water, sleep 7–8 hours, and always consult a doctor before taking any medicine.";
  }
  return lang === "hi"
    ? "नमस्ते! मैं Smart • MedNexus AI हूँ, आपका मेडिकल असिस्टेंट। आप मुझसे Fever, Cold, Headache, Stomach Pain, Skin Itching, Diabetes, BP, Lab Tests या Medicines व Precautions के बारे में कुछ भी पूछ सकते हैं।"
    : "Hello! I am Smart • MedNexus AI, your Medical Health Assistant. Ask me about Fever, Cold, Headache, Stomach Pain, Itching, Diabetes, Blood Pressure, Lab Tests, Medicines, or Health Precautions.";
}

export default function ProjectChatbot() {
  const { lang } = useLanguage();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([
    {
      sender: "bot",
      text: "Hello! I am Smart • MedNexus AI, your Medical Health Assistant. Ask me about any symptom, medicine, lab test, or health precaution!",
    },
  ]);

  const sendMessage = (text) => {
    const clean = text.trim();
    if (!clean) return;
    const reply = getBotReply(clean, lang);
    setMessages((prev) => [
      ...prev,
      { sender: "user", text: clean },
      { sender: "bot", text: reply },
    ]);
    setInput("");
  };

  const quickList = lang === "hi" ? QUICK_QUESTIONS_HI : QUICK_QUESTIONS_EN;

  return (
    <div className="fixed bottom-5 right-5 z-50 print:hidden">
      {!open ? (
        <button
          onClick={() => setOpen(true)}
          className="flex items-center gap-2 px-4 py-3 rounded-full bg-[#0A4D9B] hover:bg-[#083D7D] text-white font-semibold text-sm shadow-xl border-2 border-white/20 transition"
        >
          <MessageCircle className="w-5 h-5 text-[#F43F5E]" />
          <span>Smart • Medical AI</span>
        </button>
      ) : (
        <div className="w-[calc(100vw-2rem)] sm:w-96 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-2xl flex flex-col overflow-hidden">
          <div className="bg-[#0A4D9B] text-white px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bot className="w-5 h-5" />
              <div>
                <p className="text-sm font-bold leading-none">Smart • MedNexus AI</p>
                <p className="text-[10px] text-teal-100 mt-0.5">
                  {lang === "hi" ? "मेडिकल और हेल्थ असिस्टेंट" : "Medical & Health Assistant"}
                </p>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="p-1 rounded-lg hover:bg-white/20 transition"
              title="Close chat"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-3 h-72 overflow-y-auto space-y-2.5 bg-slate-50 dark:bg-slate-950/50 text-xs">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex ${m.sender === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] px-3 py-2 rounded-2xl leading-relaxed ${
                    m.sender === "user"
                      ? "bg-[#0A4D9B] text-white rounded-br-sm"
                      : "bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 rounded-bl-sm"
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
          </div>

          <div className="px-3 py-2 border-t border-slate-100 dark:border-slate-800 flex gap-1.5 overflow-x-auto bg-white dark:bg-slate-900">
            {quickList.map((q) => (
              <button
                key={q}
                onClick={() => sendMessage(q)}
                className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 text-[10px] font-semibold hover:bg-teal-100 transition"
              >
                <Sparkles className="w-2.5 h-2.5" />
                {q}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="p-2.5 border-t border-slate-200 dark:border-slate-800 flex gap-2 bg-white dark:bg-slate-900"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={lang === "hi" ? "दवा, बीमारी या सावधानी पूछें..." : "Ask about medicines, symptoms, precautions..."}
              className="flex-1 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-xs outline-none focus:ring-2 focus:ring-teal-500"
            />
            <button
              type="submit"
              className="p-2 rounded-xl bg-[#F43F5E] hover:bg-[#E11D48] text-white transition"
              title="Send"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
