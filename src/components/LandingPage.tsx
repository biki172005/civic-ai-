import { useState } from "react";
import { TRANSLATIONS, Language } from "../utils/translations";
import { 
  Sparkles, 
  ArrowRight, 
  Building2, 
  Phone, 
  ChevronRight, 
  CheckCircle2, 
  BookOpen, 
  HelpCircle, 
  Star, 
  ShieldAlert, 
  Users, 
  Clock, 
  FileText,
  PlusCircle,
  MapPin,
  TrendingUp,
  Award
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface LandingPageProps {
  language: Language;
  theme: "slate" | "emerald";
  onNavigateTab: (tabId: string, prefillCategory?: string) => void;
}

const FAQ_ITEMS = [
  {
    qEn: "Is CivicAI an official government portal?",
    qHi: "क्या सिविकएआई (CivicAI) एक आधिकारिक सरकारी पोर्टल है?",
    aEn: "No, CivicAI is an advanced citizen facilitation sandbox. It helps citizens analyze their issues using AI, find the relevant laws, draft professional bilingual complaint letters, and locate nearby official administrative offices for submission.",
    aHi: "नहीं, सिविकएआई एक उन्नत नागरिक सुविधा सैंडबॉक्स है। यह नागरिकों को एआई का उपयोग करके अपनी समस्याओं का विश्लेषण करने, प्रासंगिक कानूनों को खोजने, पेशेवर द्विभाषी शिकायत पत्र तैयार करने और प्रस्तुत करने के लिए पास के आधिकारिक प्रशासनिक कार्यालयों का पता लगाने में मदद करता है।"
  },
  {
    qEn: "What departments are supported by the platform?",
    qHi: "मंच द्वारा कौन से विभाग समर्थित हैं?",
    aEn: "We support major public grievance categories including Municipal Corporations (Sanitation, Waste), Public Works Department (PWD Roads), State Electricity Boards (Power failures, loose lines), Water & Sewage Boards, Cyber Crime Units, and Consumer Redressal Forums.",
    aHi: "हम नगर निगमों (स्वच्छता, कचरा), लोक निर्माण विभाग (PWD सड़कें), राज्य बिजली बोर्डों (बिजली की विफलता, ढीले तार), जल और सीवेज बोर्डों, साइबर अपराध इकाइयों और उपभोक्ता निवारण मंचों सहित प्रमुख सार्वजनिक शिकायतों का समर्थन करते हैं।"
  },
  {
    qEn: "Does it support submitting RTI applications?",
    qHi: "क्या यह आरटीआई (RTI) आवेदन जमा करने का समर्थन करता है?",
    aEn: "Yes! Our integrated Knowledge Center provides complete conversational guidance on filing Right to Information (RTI) applications, including drafts, authority identification, and procedural helpline codes.",
    aHi: "हाँ! हमारा एकीकृत ज्ञान केंद्र सूचना का अधिकार (RTI) आवेदन दाखिल करने के बारे में संपूर्ण संवादात्मक मार्गदर्शन प्रदान करता है, जिसमें प्रारूप, प्राधिकरण की पहचान और प्रक्रियात्मक हेल्पलाइन कोड शामिल हैं।"
  },
  {
    qEn: "Can I download my complaint letter as PDF?",
    qHi: "क्या मैं अपना शिकायत पत्र पीडीएफ (PDF) के रूप में डाउनलोड कर सकता हूं?",
    aEn: "Yes, you can generate and download fully formatted, government-style official complaint dossiers in PDF format. Each document includes verified stamp tags, formal headers, and bilingual copies.",
    aHi: "हाँ, आप पीडीएफ प्रारूप में पूरी तरह से स्वरूपित, सरकारी-शैली के आधिकारिक शिकायत दस्तावेज उत्पन्न और डाउनलोड कर सकते हैं। प्रत्येक दस्तावेज़ में सत्यापित टिकट टैग, औपचारिक हेडर और द्विभाषी प्रतियां शामिल हैं।"
  }
];

const SUCCESS_STORIES = [
  {
    name: "Aman Bajpai",
    location: "Civil Lines, Sector 15",
    rating: 5,
    storyEn: "Our local streetlights had been dead for 20 days. CivicAI matched the exact PWD guidelines and generated an official letter. The team came and replaced the line within 48 hours!",
    storyHi: "हमारे स्थानीय स्ट्रीटलाइट्स 20 दिनों से बंद थे। सिविकएआई ने सटीक पीडब्ल्यूडी दिशानिर्देशों का मिलान किया और एक आधिकारिक पत्र तैयार किया। टीम आई और 48 घंटों के भीतर लाइन बदल दी!",
    avatar: "AB"
  },
  {
    name: "Sunita Deshmukh",
    location: "Lake View Residency",
    rating: 5,
    storyEn: "Filing a water leak complaint felt impossible before. This portal drafted a perfect Devanagari Hindi letter and gave me the exact room number of the Water Board HQ. Superb application!",
    storyHi: "पानी के रिसाव की शिकायत दर्ज करना पहले असंभव सा लगता था। इस पोर्टल ने एक आदर्श देवनागरी हिंदी पत्र तैयार किया और मुझे जल बोर्ड मुख्यालय का सटीक कमरा नंबर दिया। शानदार एप्लीकेशन!",
    avatar: "SD"
  }
];

export default function LandingPage({ language, theme, onNavigateTab }: LandingPageProps) {
  const t = TRANSLATIONS[language];
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  const steps = [
    {
      num: "01",
      titleEn: "Describe Grievance",
      titleHi: "समस्या का वर्णन करें",
      descEn: "State your civic issue in simple English, Hindi, or mixed conversational text.",
      descHi: "सरल अंग्रेजी, हिंदी या मिश्रित संवादात्मक पाठ में अपनी नागरिक समस्या बताएं।"
    },
    {
      num: "02",
      titleEn: "AI Match & Analyze",
      titleHi: "एआई मिलान और विश्लेषण",
      descEn: "Google Gemini automatically classifies the responsible department and legal priority level.",
      descHi: "गूगल जेमिनी स्वचालित रूप से जिम्मेदार विभाग और कानूनी प्राथमिकता स्तर का वर्गीकरण करता है।"
    },
    {
      num: "03",
      titleEn: "Generate Formal Dossier",
      titleHi: "औपचारिक दस्तावेज़ बनाएं",
      descEn: "Get official billingual complaint letters, nearby offices, and applicable citizen rights laws.",
      descHi: "आधिकारिक द्विभाषी शिकायत पत्र, पास के कार्यालय और लागू नागरिक अधिकार कानून प्राप्त करें।"
    },
    {
      num: "04",
      titleEn: "Track & Resolve",
      titleHi: "ट्रैक और समाधान करें",
      descEn: "Save complaint details to your portal tracker, upload evidence, and monitor timelines.",
      descHi: "अपने पोर्टल ट्रैकर में शिकायत विवरण सहेजें, साक्ष्य अपलोड करें और समय सीमा की निगरानी करें।"
    }
  ];

  const departments = [
    {
      name: "Municipal Corporation",
      nameHi: "नगर निगम",
      category: "Sanitation",
      contact: "1800-419-5566",
      descEn: "Handles sewerage overflows, garbage dumps, solid waste disposal, and neighborhood sanitization.",
      descHi: "सीवरेज ओवरफ्लो, कचरा डंप, ठोस कचरा निपटान और पड़ोस की स्वच्छता का प्रबंधन करता है।"
    },
    {
      name: "Public Works Department",
      nameHi: "लोक निर्माण विभाग (PWD)",
      category: "Roads & Infrastructure",
      contact: "011-23345892",
      descEn: "Responsible for fixing main road potholes, broken pavements, street signs, and highway maintenance.",
      descHi: "मुख्य सड़क के गड्ढों, टूटे फुटपाथों, सड़क संकेतों और राजमार्ग रखरखाव को ठीक करने के लिए जिम्मेदार है।"
    },
    {
      name: "State Electricity Board",
      nameHi: "राज्य बिजली बोर्ड",
      category: "Electricity",
      contact: "1912",
      descEn: "Manages power substation grid failures, defective streetlights, live sparking cables, and billing issues.",
      descHi: "बिजली सबस्टेशन ग्रिड विफलताओं, दोषपूर्ण स्ट्रीटलाइट्स, लाइव स्पार्किंग केबल और बिलिंग मुद्दों का प्रबंधन करता है।"
    },
    {
      name: "Water Supply & Sewerage Board",
      nameHi: "जल आपूर्ति और सीवरेज बोर्ड",
      category: "Water Supply & Drainage",
      contact: "011-2946571",
      descEn: "Resolves drinking water pipeline leakages, low water pressures, and contaminated supply complaints.",
      descHi: "पेयजल पाइपलाइन लीक, कम पानी के दबाव और दूषित आपूर्ति शिकायतों का समाधान करता है।"
    },
    {
      name: "Cyber Crime Police Cell",
      nameHi: "साइबर क्राइम पुलिस सेल",
      category: "Cyber Crime",
      contact: "1930",
      descEn: "Handles bank account scams, financial frauds, online identity thefts, and phishing links.",
      descHi: "बैंक खाता घोटालों, वित्तीय धोखाधड़ी, ऑनलाइन पहचान चोरी और फ़िशिंग लिंक को संभालता है।"
    },
    {
      name: "Consumer Disputes Redressal Forum",
      nameHi: "उपभोक्ता विवाद निवारण फोरम",
      category: "Consumer Dispute",
      contact: "1915",
      descEn: "Protects citizens against deficient services, defective products, and unfair trade practices.",
      descHi: "दोषपूर्ण सेवाओं, दोषपूर्ण उत्पादों और अनुचित व्यापार प्रथाओं के खिलाफ नागरिकों की रक्षा करता है।"
    }
  ];

  const features = [
    {
      icon: "🤖",
      titleEn: "Advanced Gemini Analysis",
      titleHi: "उन्नत जेमिनी विश्लेषण",
      descEn: "Utilizes advanced Google Gemini models to provide highly accurate classification and legal rule mapping.",
      descHi: "अत्यधिक सटीक वर्गीकरण और कानूनी नियम मानचित्रण प्रदान करने के लिए उन्नत गूगल जेमिनी मॉडल का उपयोग करता है।"
    },
    {
      icon: "📄",
      titleEn: "Bilingual Complaint Drafting",
      titleHi: "द्विभाषी शिकायत पत्र प्रारूप",
      descEn: "Generates fully written legal drafts in both formal English and elegant Hindi (Devanagari) script.",
      descHi: "औपचारिक अंग्रेजी और सुरुचिपूर्ण हिंदी (देवनागरी) स्क्रिप्ट दोनों में पूर्ण कानूनी प्रारूप तैयार करता है।"
    },
    {
      icon: "🗺️",
      titleEn: "Interactive Sector Map",
      titleHi: "इंटरैक्टिव क्षेत्र मानचित्र",
      descEn: "Schematic interactive SVG map that dynamically highlights offices based on municipal sectors.",
      descHi: "योजनाबद्ध इंटरैक्टिव एसवीजी मानचित्र जो नगर निगम क्षेत्रों के आधार पर कार्यालयों को गतिशील रूप से हाइलाइट करता है।"
    },
    {
      icon: "📜",
      titleEn: "Statutory Legal Guides",
      titleHi: "वैधानिक कानूनी दिशानिर्देश",
      descEn: "Instantly fetch relevant constitutional articles, consumer protection codes, and RTI application templates.",
      descHi: "तत्काल प्रासंगिक संवैधानिक लेख, उपभोक्ता संरक्षण कोड और आरटीआई आवेदन पत्र प्राप्त करें।"
    }
  ];

  const primaryBtnColor = theme === "emerald" ? "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/15" : "bg-blue-600 hover:bg-blue-700 shadow-blue-500/15";
  const primaryTextColor = theme === "emerald" ? "text-emerald-600" : "text-blue-600";
  const primaryBgTint = theme === "emerald" ? "bg-emerald-50 text-emerald-700 border-emerald-100" : "bg-blue-50 text-blue-700 border-blue-100";
  const primaryFocusBorder = theme === "emerald" ? "focus:border-emerald-500" : "focus:border-blue-500";

  return (
    <div className="space-y-24 pb-16" id="landing-page-component">
      {/* Hero Header Jumbotron */}
      <section className="relative overflow-hidden pt-8 md:pt-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Hero Left Content */}
          <div className="space-y-6">
            <motion.span 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${primaryBgTint} border`}
            >
              <Sparkles className="w-3.5 h-3.5 animate-pulse" /> {t.landingTagline}
            </motion.span>
            
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-4xl md:text-5xl lg:text-6xl font-display font-bold tracking-tight text-slate-900 leading-[1.15]"
            >
              {language === "english" ? "Empowering Citizens" : "नागरिकों को सशक्त"}<br />
              <span className={`text-transparent bg-clip-text bg-gradient-to-r ${theme === "emerald" ? "from-emerald-600 to-teal-600" : "from-blue-600 to-indigo-600"}`}>
                {language === "english" ? "With Intelligent AI" : "बनाना बुद्धिमान एआई के साथ"}
              </span>
            </motion.h1>

            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-sm md:text-base text-slate-500 max-w-lg leading-relaxed"
            >
              {t.landingDesc}
            </motion.p>
            
            {/* Quick Actions */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="pt-2 flex flex-wrap gap-3.5"
            >
              <button
                onClick={() => onNavigateTab("dashboard")}
                className="px-6 py-3.5 rounded-xl bg-slate-900 text-white font-bold text-sm hover:bg-slate-800 shadow-lg hover:shadow-slate-900/10 active:scale-95 flex items-center gap-2 transition-all cursor-pointer"
                id="cta-dashboard-btn"
              >
                {t.enterDashboard} <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => onNavigateTab("assistant")}
                className={`px-6 py-3.5 rounded-xl ${primaryBtnColor} text-white font-bold text-sm shadow-lg active:scale-95 flex items-center gap-2 transition-all cursor-pointer`}
                id="cta-assistant-btn"
              >
                {t.draftLetter} <Sparkles className="w-4 h-4" />
              </button>
            </motion.div>

            {/* Quick Stats Grid */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="grid grid-cols-3 gap-6 pt-8 border-t border-slate-200/60 max-w-md"
            >
              <div>
                <h4 className={`text-2xl font-display font-bold text-slate-850 flex items-center`}>
                  Sandbox
                </h4>
                <p className="text-[10px] uppercase font-mono tracking-wider text-slate-400 mt-1">
                  {language === "english" ? "Local & Cloud Ready" : "स्थानीय और क्लाउड रेडी"}
                </p>
              </div>
              <div>
                <h4 className="text-2xl font-display font-bold text-slate-850">
                  AI + Rules
                </h4>
                <p className="text-[10px] uppercase font-mono tracking-wider text-slate-400 mt-1">
                  {language === "english" ? "Guided Classification" : "निर्देशित वर्गीकरण"}
                </p>
              </div>
              <div>
                <h4 className="text-2xl font-display font-bold text-slate-850">
                  {language === "english" ? "Bilingual" : "द्विभाषी"}
                </h4>
                <p className="text-[10px] uppercase font-mono tracking-wider text-slate-400 mt-1">
                  EN / HI Script
                </p>
              </div>
            </motion.div>
          </div>

          {/* Hero Right Visuals */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7 }}
            className="relative lg:ml-6"
          >
            {/* Ambient Backgrounds */}
            <div className={`absolute -inset-10 bg-gradient-to-tr ${theme === "emerald" ? "from-emerald-400/20 to-teal-400/10" : "from-blue-400/20 to-indigo-400/10"} rounded-full blur-3xl -z-10`} />
            
            {/* Visual Bento Grid mock */}
            <div className="space-y-5 max-w-md mx-auto">
              <div className="p-5 rounded-2xl bg-white/75 backdrop-blur-md border border-white/80 shadow-xl relative overflow-hidden group hover:shadow-2xl transition-all">
                <div className={`absolute top-0 left-0 w-1.5 h-full ${theme === "emerald" ? "bg-emerald-500" : "bg-blue-500"}`} />
                <div className="flex justify-between items-center text-[10px] text-slate-400 font-mono">
                  <span>GOVERNMENT OFFICE DETAILED</span>
                  <span className={`px-2 py-0.5 rounded ${primaryBgTint} font-bold text-[9px]`}>Active Now</span>
                </div>
                <h4 className="text-sm font-bold text-slate-850 mt-2">Municipal Corporation Sewerage Desk</h4>
                <p className="text-xs text-slate-500 mt-1">Admin Complex, Block B, Civil Lines, Sector 15</p>
                <div className="mt-3 flex items-center justify-between text-[11px] font-medium text-slate-400 border-t border-slate-100 pt-2.5">
                  <span>📍 Zone 4 Divisional HQ</span>
                  <span className="text-emerald-600">✓ 1.2 km away</span>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-white/75 backdrop-blur-md border border-white/80 shadow-xl relative overflow-hidden group hover:shadow-2xl transition-all">
                <div className="absolute top-0 left-0 w-1.5 h-full bg-indigo-500" />
                <div className="flex justify-between items-center text-[10px] text-slate-400 font-mono">
                  <span>LEGISLATION MAPPED</span>
                  <span className="text-indigo-600 font-semibold text-[9px] flex items-center gap-0.5">● Verified</span>
                </div>
                <h4 className="text-xs font-bold text-slate-800 mt-2">The Electricity Act, 2003 (Section 57)</h4>
                <p className="text-[11px] text-slate-500 mt-1 leading-normal">
                  "Protects citizens from hazardous utility negligence. Power company is legally bound to secure sparking lines within 24 hours."
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-white/50 backdrop-blur-sm border border-slate-200/50 flex items-center gap-3 shadow-md max-w-xs ml-auto">
                <Award className={`w-10 h-10 ${primaryTextColor} flex-shrink-0 bg-white p-2 rounded-xl shadow-sm`} />
                <div>
                  <h5 className="text-xs font-bold text-slate-800">Privacy-First PII Shield</h5>
                  <p className="text-[10px] text-slate-500">Masks Aadhaar, PAN &amp; Card Numbers</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 4-Step How It Works Section */}
      <section className="space-y-12">
        <div className="text-center space-y-3">
          <h2 className="text-3xl font-display font-bold text-slate-800">
            {t.howItWorks}
          </h2>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            {t.howItWorksDesc}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((step, idx) => (
            <motion.div
              whileHover={{ y: -5 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
              key={idx}
              className="p-6 rounded-2xl border border-slate-200/60 bg-white/50 backdrop-blur-md shadow-sm space-y-4 relative overflow-hidden"
            >
              <div className={`absolute top-2 right-4 text-4xl font-display font-extrabold text-slate-100 opacity-80 font-mono`}>
                {step.num}
              </div>
              <span className={`inline-flex items-center justify-center w-8 h-8 rounded-lg font-mono font-bold text-xs ${theme === "emerald" ? "bg-emerald-50 text-emerald-600" : "bg-blue-50 text-blue-600"}`}>
                {idx + 1}
              </span>
              <h4 className="text-sm font-bold text-slate-800">
                {language === "english" ? step.titleEn : step.titleHi}
              </h4>
              <p className="text-xs text-slate-500 leading-normal">
                {language === "english" ? step.descEn : step.descHi}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Government Departments Directory Grid */}
      <section className="space-y-12">
        <div className="text-center space-y-3">
          <h2 className="text-3xl font-display font-bold text-slate-800">
            {t.supportedDepartments}
          </h2>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            {t.supportedDepartmentsDesc}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {departments.map((dept, idx) => (
            <div
              key={idx}
              className="p-5 rounded-2xl border border-slate-200/60 bg-white hover:border-slate-350 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex justify-between items-start">
                  <span className={`px-2.5 py-0.5 rounded text-[10px] font-mono font-bold uppercase tracking-wide ${primaryBgTint}`}>
                    {dept.category}
                  </span>
                  <span className="text-[11px] text-slate-400 font-mono flex items-center gap-1">
                    📞 {dept.contact}
                  </span>
                </div>
                <h4 className="text-sm font-bold text-slate-800">
                  {language === "english" ? dept.name : dept.nameHi}
                </h4>
                <p className="text-xs text-slate-500 leading-relaxed">
                  {language === "english" ? dept.descEn : dept.descHi}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-50 mt-4 flex items-center justify-between">
                <span className="text-[10px] text-slate-400 font-mono">24/7 Helpline Configured</span>
                <button
                  onClick={() => onNavigateTab("assistant", dept.category)}
                  className={`text-xs font-bold ${primaryTextColor} flex items-center gap-1 hover:underline cursor-pointer`}
                >
                  {language === "english" ? "Draft for this department" : "इस विभाग के लिए शिकायत लिखें"} <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Feature Showcases Card List */}
      <section className="p-8 md:p-12 rounded-3xl border border-white/50 bg-white/45 backdrop-blur-xl shadow-lg relative overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <div className="lg:col-span-1 space-y-4">
            <span className={`inline-block px-2.5 py-0.5 rounded text-[10px] font-bold ${primaryBgTint} uppercase`}>
              {language === "english" ? "Key Features" : "मुख्य विशेषताएं"}
            </span>
            <h3 className="text-2xl font-display font-bold text-slate-850">
              {language === "english" ? "Designed for High-Impact Advocacy" : "उच्च प्रभाव वाले समाधानों के लिए डिज़ाइन"}
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              {language === "english" 
                ? "Every module is engineered with the citizen in mind. Highly accessible and completely responsive."
                : "हर मॉड्यूल को नागरिकों को ध्यान में रखकर तैयार किया गया है। अत्यधिक सुलभ और पूरी तरह से उत्तरदायी।"}
            </p>
            <button
              onClick={() => onNavigateTab("dashboard")}
              className={`px-4 py-2 rounded-xl ${primaryBtnColor} text-white text-xs font-bold transition-all shadow-md active:scale-95 flex items-center gap-1.5 cursor-pointer`}
            >
              {language === "english" ? "Launch Workspace" : "सैंडबॉक्स खोलें"} <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="lg:col-span-3 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {features.map((feat, idx) => (
              <div
                key={idx}
                className="p-5 rounded-xl border border-slate-200/50 bg-white/70 shadow-sm flex gap-4 group hover:bg-white transition-all duration-300"
              >
                <span className="text-2xl bg-slate-50 p-2.5 rounded-lg border h-fit shadow-xs group-hover:bg-blue-50/50 transition-colors">
                  {feat.icon}
                </span>
                <div className="space-y-1">
                  <h5 className="text-xs font-bold text-slate-800">
                    {language === "english" ? feat.titleEn : feat.titleHi}
                  </h5>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    {language === "english" ? feat.descEn : feat.descHi}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Citizen Success Stories Section */}
      <section className="space-y-12">
        <div className="text-center space-y-3">
          <h2 className="text-3xl font-display font-bold text-slate-800 flex items-center justify-center gap-1.5">
            <Users className={`w-7 h-7 ${primaryTextColor}`} /> {language === "english" ? "Illustrative Citizen Scenarios (Demo)" : "उदाहरणात्मक नागरिक परिदृश्य (डेमो)"}
          </h2>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            {t.testimonialsDesc}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          {SUCCESS_STORIES.map((testi, idx) => (
            <div
              key={idx}
              className="p-6 rounded-2xl border border-slate-200/60 bg-white shadow-sm flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3.5">
                <div className="flex gap-1">
                  {[...Array(testi.rating)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-xs text-slate-600 leading-relaxed italic">
                  "{language === "english" ? testi.storyEn : testi.storyHi}"
                </p>
              </div>

              <div className="flex items-center gap-3 pt-3 border-t border-slate-50">
                <div className={`w-8 h-8 rounded-full ${theme === "emerald" ? "bg-emerald-50 text-emerald-600" : "bg-blue-50 text-blue-600"} font-bold text-xs flex items-center justify-center`}>
                  {testi.avatar}
                </div>
                <div>
                  <h5 className="text-xs font-bold text-slate-800">{testi.name}</h5>
                  <p className="text-[10px] text-slate-400">{testi.location}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ Accordion Section */}
      <section className="space-y-12 max-w-3xl mx-auto">
        <div className="text-center space-y-3">
          <h2 className="text-3xl font-display font-bold text-slate-800 flex items-center justify-center gap-1.5">
            <HelpCircle className={`w-7 h-7 ${primaryTextColor}`} /> {t.faqs}
          </h2>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            {t.faqsDesc}
          </p>
        </div>

        <div className="space-y-3">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpened = activeFaq === idx;
            return (
              <div
                key={idx}
                className="rounded-xl border border-slate-200 bg-white overflow-hidden transition-all"
              >
                <button
                  onClick={() => setActiveFaq(isOpened ? null : idx)}
                  className="w-full text-left p-4 flex justify-between items-center hover:bg-slate-50/50 cursor-pointer"
                >
                  <span className="text-xs font-bold text-slate-800">
                    {language === "english" ? item.qEn : item.qHi}
                  </span>
                  <ChevronRight className={`w-4 h-4 text-slate-400 transition-transform ${isOpened ? "rotate-90 text-slate-700" : ""}`} />
                </button>

                <AnimatePresence>
                  {isOpened && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="border-t border-slate-100 bg-slate-50/30 text-xs text-slate-600 leading-relaxed p-4"
                    >
                      <p>{language === "english" ? item.aEn : item.aHi}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
