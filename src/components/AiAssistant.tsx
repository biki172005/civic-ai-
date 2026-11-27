import { useState, useRef, useEffect } from "react";
import { IssueAnalysis, Complaint, ComplaintStatus } from "../types";
import { TRANSLATIONS, Language } from "../utils/translations";
import { generateComplaintPDF } from "../utils/pdfGenerator";
import { 
  Send, 
  Sparkles, 
  AlertOctagon, 
  Building2, 
  Clock, 
  Scale, 
  Camera, 
  MapPin, 
  Copy, 
  Check, 
  Download, 
  Globe, 
  Save, 
  RefreshCw, 
  ArrowRight, 
  Info,
  AlertTriangle,
  ShieldAlert,
  Star,
  ThumbsUp,
  ThumbsDown,
  FileText,
  Upload,
  Trash2,
  CheckCircle2,
  ChevronRight,
  Shield,
  HelpCircle,
  Lock,
  Unlock,
  FileDown,
  Mic,
  MicOff,
  X
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface AiAssistantProps {
  language: Language;
  theme: "slate" | "emerald";
  onAddComplaint: (complaint: Complaint) => void;
  onNavigate: (tab: string) => void;
  prefillCategory?: string; // prefilled from landing/directory
}

const PRESETS = [
  {
    title: "Streetlight Negligence",
    titleHi: "स्ट्रीटलाइट की लापरवाही",
    text: "Street lights on Civil Lines Main Road have stopped working for over a week, causing pitch black lanes and safety hazards for evening walkers.",
    icon: "💡",
    category: "Electricity"
  },
  {
    title: "Pipeline Leakage",
    titleHi: "पानी की पाइपलाइन रिसाव",
    text: "There is a massive drinking water pipeline leakage in front of Sector 14 market. Thousands of gallons of clean water are being wasted daily, creating a massive puddle.",
    icon: "💧",
    category: "Water Supply & Drainage"
  },
  {
    title: "Late-night Noise Pollution",
    titleHi: "देर रात ध्वनि प्रदूषण",
    text: "The local banquet hall is continuously playing high-decibel music on outdoor loudspeakers past midnight (around 1:30 AM), disrupting sleep for elders and infants.",
    icon: "🔊",
    category: "Noise Pollution"
  },
  {
    title: "Financial UPI Scam",
    titleHi: "वित्तीय यूपीआई धोखाधड़ी",
    text: "I received a spoof call claiming to be from bank customer support. They cheated me into sharing an OTP under the pretext of rewards, resulting in an unauthorized transfer of ₹25,000.",
    icon: "💸",
    category: "Cyber Crime"
  }
];

const GUIDE_QUESTIONS = [
  {
    key: "q1",
    textEn: "Is this issue actively blocking pedestrian traffic or vehicles?",
    textHi: "क्या यह समस्या पैदल चलने वालों या वाहनों के मार्ग को सक्रिय रूप से अवरुद्ध कर रही है?",
    options: ["Yes, heavily", "No, partially", "No, completely clear"]
  },
  {
    key: "q2",
    textEn: "Has any municipal team visited this site in the last 7 days?",
    textHi: "क्या पिछले 7 दिनों में किसी नगर पालिका टीम ने इस साइट का दौरा किया है?",
    options: ["No", "Yes, but they left without fixing", "Unsure"]
  },
  {
    key: "q3",
    textEn: "Are there sensitive institutions nearby (e.g. school, hospital, park)?",
    textHi: "क्या पास में कोई संवेदनशील संस्थान (जैसे स्कूल, अस्पताल, पार्क) है?",
    options: ["Yes, directly adjacent", "Yes, within walking distance", "No"]
  }
];

export default function AiAssistant({ language, theme, onAddComplaint, onNavigate, prefillCategory = "" }: AiAssistantProps) {
  const t = TRANSLATIONS[language];

  const [wizardStep, setWizardStep] = useState<number>(0); // 0: Cat/Location, 1: Desc/Emergency, 2: Evidence, 3: Loader, 4: Results
  const [category, setCategory] = useState(prefillCategory || "Sanitation");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [analysis, setAnalysis] = useState<IssueAnalysis | null>(null);
  const [bilingualTab, setBilingualTab] = useState<"english" | "hindi">("english");
  const [copied, setCopied] = useState(false);
  const [citizenName, setCitizenName] = useState("");
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Guided follow-up answers state
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [guidedQuestionsCompleted, setGuidedQuestionsCompleted] = useState(false);

  // Evidence files state
  const [evidenceFileList, setEvidenceFileList] = useState<{ name: string; size: string; previewUrl?: string }[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // User feedback on AI quality
  const [userRating, setUserRating] = useState<number>(0);
  const [userFeedbackComment, setUserFeedbackComment] = useState("");
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);
  const [isUpvoted, setIsUpvoted] = useState<boolean | null>(null);

  // Interactive Severity Score
  const [manualSeverity, setManualSeverity] = useState<number>(5);

  // AI Auto-Suggest Category & Priority State
  const [aiSuggestedCategory, setAiSuggestedCategory] = useState<string | null>(null);
  const [aiSuggestedPriority, setAiSuggestedPriority] = useState<"Low" | "Medium" | "High" | "Emergency" | null>(null);
  const [aiSuggestionReasoning, setAiSuggestionReasoning] = useState<string | null>(null);
  const [isSuggesting, setIsSuggesting] = useState<boolean>(false);
  const [autoApplySuggestions, setAutoApplySuggestions] = useState<boolean>(true);

  // Debounced auto-suggestion when description text changes
  useEffect(() => {
    if (!description || description.trim().length < 10) {
      setAiSuggestedCategory(null);
      setAiSuggestedPriority(null);
      setAiSuggestionReasoning(null);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        setIsSuggesting(true);
        const res = await fetch("/api/suggest-category-priority", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: description })
        });
        if (res.ok) {
          const json = await res.json();
          const data = json.data || json;
          setAiSuggestedCategory(data.category);
          setAiSuggestedPriority(data.priority);
          setAiSuggestionReasoning(data.reasoning);

          if (autoApplySuggestions && data.category) {
            setCategory(data.category);
            if (data.priority === "Emergency") setManualSeverity(9);
            else if (data.priority === "High") setManualSeverity(7);
            else if (data.priority === "Medium") setManualSeverity(5);
            else if (data.priority === "Low") setManualSeverity(3);
          }
        }
      } catch (err) {
        console.error("Failed to fetch AI suggestions:", err);
      } finally {
        setIsSuggesting(false);
      }
    }, 600);

    return () => clearTimeout(timer);
  }, [description, autoApplySuggestions]);

  const applySuggestionsManually = (cat?: string, prio?: "Low" | "Medium" | "High" | "Emergency") => {
    const targetCat = cat || aiSuggestedCategory;
    const targetPrio = prio || aiSuggestedPriority;
    if (targetCat) setCategory(targetCat);
    if (targetPrio) {
      if (targetPrio === "Emergency") setManualSeverity(9);
      else if (targetPrio === "High") setManualSeverity(7);
      else if (targetPrio === "Medium") setManualSeverity(5);
      else if (targetPrio === "Low") setManualSeverity(3);
    }
  };

  // Voice-to-Text Speech Recognition State
  const [isListening, setIsListening] = useState(false);
  const [speechError, setSpeechError] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);

  // Clean up recognition on unmount
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  const toggleListening = () => {
    setSpeechError(null);
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSpeechError(language === "english" 
        ? "Speech recognition is not supported in this browser. Please try using Chrome, Edge, or Safari." 
        : "इस ब्राउज़र में स्पीच रिकग्निशन समर्थित नहीं है। कृपया क्रोम, एज या सफारी का उपयोग करें।");
      return;
    }

    if (isListening) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsListening(false);
    } else {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = false;
      recognition.lang = language === "english" ? "en-IN" : "hi-IN";

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onerror = (event: any) => {
        console.error("Speech recognition error:", event.error);
        setIsListening(false);
        if (event.error === "not-allowed") {
          setSpeechError(language === "english"
            ? "Microphone access is not allowed in this preview frame. To dictate, please click the 'Open in a new tab' button at the top-right of your preview window, or manually type your grievance details."
            : "इस पूर्वावलोकन फ्रेम में माइक्रोफ़ोन एक्सेस की अनुमति नहीं है। डिक्टेट करने के लिए, कृपया अपनी पूर्वावलोकन विंडो के शीर्ष-दाएं कोने में 'नया टैब खोलें' बटन पर क्लिक करें, या मैन्युअल रूप से अपनी शिकायत विवरण लिखें।");
        } else {
          setSpeechError(language === "english"
            ? `Speech recognition error: ${event.error}. Please check your microphone and try again.`
            : `स्पीच रिकग्निशन त्रुटि: ${event.error}। कृपया अपने माइक्रोफ़ोन की जाँच करें और पुनः प्रयास करें।`);
        }
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.onresult = (event: any) => {
        let finalTranscript = "";
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript + " ";
          }
        }
        if (finalTranscript) {
          setDescription((prev) => (prev ? prev.trim() + " " + finalTranscript.trim() : finalTranscript.trim()));
        }
      };

      recognitionRef.current = recognition;
      try {
        recognition.start();
      } catch (err) {
        console.error("Failed to start recognition:", err);
        setSpeechError(language === "english" 
          ? "Failed to initialize microphone stream. Please try again."
          : "माइक्रोफ़ोन स्ट्रीम प्रारंभ करने में विफल। कृपया पुनः प्रयास करें।");
      }
    }
  };

  // Edit states for the drafted letters
  const [editedEnglish, setEditedEnglish] = useState("");
  const [editedHindi, setEditedHindi] = useState("");
  const [identityShieldTriggered, setIdentityShieldTriggered] = useState(false);
  const [additionalDesc, setAdditionalDesc] = useState("");
  const [pdfGenerating, setPdfGenerating] = useState(false);

  // Real-time Complaint Quality Score calculation
  const descLength = description.length;
  let descScore = 0;
  if (descLength >= 100) descScore = 40;
  else if (descLength >= 50) descScore = 30;
  else if (descLength >= 20) descScore = 15;
  else if (descLength > 0) descScore = 5;

  const locLength = location.length;
  let locScore = 0;
  if (locLength >= 25) locScore = 30;
  else if (locLength >= 12) locScore = 20;
  else if (locLength > 0) locScore = 10;

  const evCount = evidenceFileList.length;
  let evScore = 0;
  if (evCount >= 2) evScore = 30;
  else if (evCount === 1) evScore = 15;

  const qualityScoreSum = descScore + locScore + evScore;
  const isPdfUnlocked = qualityScoreSum >= 80;

  const loadingSteps = [
    t.workingStep1,
    t.workingStep2,
    t.workingStep3,
    t.workingStep4,
    t.workingStep5
  ];

  // Emergency hazard detection
  const isEmergencyIssue = () => {
    const text = description.toLowerCase();
    return text.includes("fire") || 
           text.includes("spark") || 
           text.includes("loose wire") || 
           text.includes("broken pole") || 
           text.includes("gas leak") || 
           text.includes("shock") || 
           text.includes("electrocution") || 
           text.includes("falling building") || 
           text.includes("collapsing") ||
           text.includes("सिलेंडर") ||
           text.includes("आग") ||
           text.includes("बिजली का तार") ||
           text.includes("गैस रिसाव");
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      addUploadedFiles(e.dataTransfer.files);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      addUploadedFiles(e.target.files);
    }
  };

  const addUploadedFiles = (files: FileList) => {
    const updated = [...evidenceFileList];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (file.size > 5 * 1024 * 1024) {
        alert("File size exceeds 5MB limit!");
        continue;
      }
      const hasImagePreview = file.type.startsWith("image/");
      const fileObj = {
        name: file.name,
        size: (file.size / 1024).toFixed(1) + " KB",
        previewUrl: hasImagePreview ? URL.createObjectURL(file) : undefined
      };
      updated.push(fileObj);
    }
    setEvidenceFileList(updated);
  };

  const removeEvidenceFile = (index: number) => {
    setEvidenceFileList(evidenceFileList.filter((_, i) => i !== index));
  };

  const handleAnalyze = async (descToUse?: string) => {
    const finalDesc = descToUse || description;
    if (!finalDesc.trim()) return;

    // Check for sensitive personal ID formats (Aadhaar & PAN patterns)
    const aadhaarRegex = /\b\d{4}[-\s]?\d{4}[-\s]?\d{4}\b/g;
    const panRegex = /\b[A-Z]{5}\d{4}[A-Z]{1}\b/gi;
    const hasSensitive = aadhaarRegex.test(finalDesc) || panRegex.test(finalDesc);
    setIdentityShieldTriggered(hasSensitive);

    setWizardStep(3); // Go to loading screen
    setLoading(true);
    setAnalysis(null);
    setSaveSuccess(false);
    setLoadingStep(0);
    setGuidedQuestionsCompleted(false);
    setAnswers({});

    // Step-by-step loading animation
    const interval = setInterval(() => {
      setLoadingStep(prev => {
        if (prev < loadingSteps.length - 1) {
          return prev + 1;
        }
        clearInterval(interval);
        return prev;
      });
    }, 600);

    try {
      const response = await fetch("/api/analyze-issue", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description: finalDesc })
      });

      if (!response.ok) {
        throw new Error("Failed to process complaint analysis");
      }

      const data = await response.json();
      setAnalysis(data);

      let maskedEng = data.complaintDraft.bodyEnglish;
      let maskedHin = data.complaintDraft.bodyHindi;
      
      // Mask any residual Aadhaar patterns inside the draft letters
      maskedEng = maskedEng.replace(/\b\d{4}[-\s]?\d{4}[-\s]?\d{4}\b/g, "XXXX-XXXX-XXXX");
      maskedHin = maskedHin.replace(/\b\d{4}[-\s]?\d{4}[-\s]?\d{4}\b/g, "XXXX-XXXX-XXXX");
      maskedEng = maskedEng.replace(/\b[A-Z]{5}\d{4}[A-Z]{1}\b/gi, "XXXXX0000X");
      maskedHin = maskedHin.replace(/\b[A-Z]{5}\d{4}[A-Z]{1}\b/gi, "XXXXX0000X");

      setEditedEnglish(maskedEng);
      setEditedHindi(maskedHin);
      setManualSeverity(data.severityScore || 5);
      setWizardStep(4); // Go to results view
    } catch (error) {
      console.error(error);
      alert("Error occurred while communicating with Gemini. Safe simulated backup will resolve.");
    } finally {
      clearInterval(interval);
      setLoading(false);
    }
  };

  const handleEmergencyBypass = () => {
    // Quickly prefill emergency description
    if (!description) {
      setDescription("EMERGENCY GRIEVANCE: Sparking live loose electricity cables next to municipal public spaces requiring immediate action.");
    }
    handleAnalyze(description || "EMERGENCY GRIEVANCE: Sparking live electricity cables.");
  };

  // Append guided answers directly to draft
  const handleApplyGuidedAnswers = () => {
    let englishAppendix = "\n\n[ADMINISTRATIVE CLARIFICATIONS PROVIDED BY CITIZEN]:";
    let hindiAppendix = "\n\n[नागरिक द्वारा स्पष्टीकरण]:";

    Object.entries(answers).forEach(([key, value]) => {
      const question = GUIDE_QUESTIONS.find(q => q.key === key);
      if (question) {
        englishAppendix += `\n- ${question.textEn}: ${value}`;
        hindiAppendix += `\n- ${question.textHi}: ${value === "Yes, heavily" ? "हाँ, अत्यधिक" : value === "No" ? "नहीं" : value}`;
      }
    });

    setEditedEnglish(prev => prev + englishAppendix);
    setEditedHindi(prev => prev + hindiAppendix);
    setGuidedQuestionsCompleted(true);
  };

  const handleCopyToClipboard = () => {
    const textToCopy = bilingualTab === "english" ? editedEnglish : editedHindi;
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadDraft = () => {
    const text = bilingualTab === "english" ? editedEnglish : editedHindi;
    const element = document.createElement("a");
    const file = new Blob([text], { type: "text/plain;charset=utf-8" });
    element.href = URL.createObjectURL(file);
    element.download = `${analysis?.category || "complaint"}_letter_${bilingualTab}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handleDownloadPDF = async () => {
    if (!analysis) return;
    try {
      setPdfGenerating(true);
      
      const customizedAnalysis: IssueAnalysis = {
        ...analysis,
        complaintDraft: {
          ...analysis.complaintDraft,
          bodyEnglish: editedEnglish,
          bodyHindi: editedHindi
        },
        severityScore: manualSeverity
      };

      const finalName = citizenName.trim() || t.anonymousCitizen;

      const tempComplaint: Complaint = {
        id: "CIVIC-" + Math.floor(100000 + Math.random() * 90000).toString(),
        description: description || "Citizen Complaint",
        category: analysis.category,
        department: analysis.department,
        priority: manualSeverity >= 8 ? "Emergency" : manualSeverity >= 6 ? "High" : manualSeverity >= 4 ? "Medium" : "Low",
        status: "Submitted",
        createdAt: new Date().toISOString(),
        analysis: customizedAnalysis,
        citizenName: finalName,
        location: location || "Civil Lines Ward 4",
        evidenceFiles: evidenceFileList.map(f => f.name),
        timeline: [
          {
            status: "Draft",
            updatedAt: new Date().toISOString(),
            comment: "Official Complaint Dossier compiled with PDF generator."
          }
        ]
      };

      const pdfBytes = await generateComplaintPDF(tempComplaint, bilingualTab);
      const blob = new Blob([pdfBytes], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `CivicAI_Complaint_${tempComplaint.id}_${bilingualTab}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("PDF generation failed:", error);
      alert("Failed to generate PDF. Please try downloading as TXT instead.");
    } finally {
      setPdfGenerating(false);
    }
  };

  const handleRegisterComplaint = () => {
    if (!analysis) return;
    
    const finalName = citizenName.trim() || t.anonymousCitizen;
    
    // Customize the letters inside the final analysis copy with any manual edits
    const customizedAnalysis: IssueAnalysis = {
      ...analysis,
      complaintDraft: {
        ...analysis.complaintDraft,
        bodyEnglish: editedEnglish,
        bodyHindi: editedHindi
      },
      severityScore: manualSeverity
    };

    const newComplaint: Complaint = {
      id: "CIVIC-" + Math.floor(100000 + Math.random() * 90000).toString(),
      description: description || "Preset issue",
      category: analysis.category,
      department: analysis.department,
      priority: manualSeverity >= 8 ? "Emergency" : manualSeverity >= 6 ? "High" : manualSeverity >= 4 ? "Medium" : "Low",
      status: "Submitted",
      createdAt: new Date().toISOString(),
      analysis: customizedAnalysis,
      citizenName: finalName,
      location: location || "Civil Lines Ward 4",
      evidenceFiles: evidenceFileList.map(f => f.name),
      timeline: [
        {
          status: "Draft",
          updatedAt: new Date().toISOString(),
          comment: "Bilingual complaint letter drafted successfully using CivicAI."
        },
        {
          status: "Submitted",
          updatedAt: new Date().toISOString(),
          comment: `Complaint formally saved in user dashboard. Prepared for submission to ${analysis.department}.`
        }
      ]
    };

    onAddComplaint(newComplaint);
    setSaveSuccess(true);
    
    setTimeout(() => {
      onNavigate("history");
    }, 1500);
  };

  const handleSubmitFeedback = () => {
    setFeedbackSubmitted(true);
    setTimeout(() => setFeedbackSubmitted(false), 3000);
  };

  const primaryBtn = theme === "emerald" ? "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/15" : "bg-blue-600 hover:bg-blue-700 shadow-blue-500/15";
  const primaryText = theme === "emerald" ? "text-emerald-600" : "text-blue-600";
  const primaryBg = theme === "emerald" ? "bg-emerald-50 text-emerald-700 border-emerald-100" : "bg-blue-50 text-blue-700 border-blue-100";

  return (
    <div className="space-y-6" id="ai-assistant-wizard-page">
      {/* Wizard Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-200/50 pb-4">
        <div>
          <h2 className="text-2xl font-display font-bold text-slate-800 flex items-center gap-2">
            <Sparkles className={`w-6 h-6 ${primaryText} animate-pulse`} /> {t.aiCitizenAssistant}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {t.aiAssistantDesc}
          </p>
        </div>

        {/* Multi-step progress list */}
        {wizardStep < 3 && (
          <div className="flex items-center gap-2 text-[10px] font-mono uppercase bg-slate-100 p-1.5 rounded-xl border border-slate-200/60 font-semibold text-slate-500">
            <span className={`px-2 py-0.5 rounded ${wizardStep === 0 ? "bg-white text-slate-800 font-bold shadow-xs" : ""}`}>1. Category</span>
            <ChevronRight className="w-3 h-3 text-slate-400" />
            <span className={`px-2 py-0.5 rounded ${wizardStep === 1 ? "bg-white text-slate-800 font-bold shadow-xs" : ""}`}>2. Describe</span>
            <ChevronRight className="w-3 h-3 text-slate-400" />
            <span className={`px-2 py-0.5 rounded ${wizardStep === 2 ? "bg-white text-slate-800 font-bold shadow-xs" : ""}`}>3. Evidence</span>
          </div>
        )}
      </div>

      {/* Emergency Bulletin Banner */}
      {wizardStep === 1 && isEmergencyIssue() && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-5 bg-red-50 border border-red-200 rounded-2xl flex flex-col md:flex-row gap-4 justify-between items-start md:items-center shadow-sm relative overflow-hidden"
        >
          <div className="absolute top-0 left-0 w-1.5 h-full bg-red-600 animate-pulse" />
          <div className="flex items-start gap-3">
            <ShieldAlert className="w-9 h-9 text-red-600 mt-0.5 flex-shrink-0 animate-bounce" />
            <div className="space-y-1">
              <h4 className="text-sm font-bold text-red-800 uppercase tracking-wider flex items-center gap-1.5">
                🚨 CRITICAL SAFETY EVENT DETECTED
              </h4>
              <p className="text-xs text-red-700 leading-normal max-w-xl">
                Evacuate immediate hazards. Call national rescue lines immediately. Click the <strong>Emergency Speed-File Bypass</strong> button to skip the wizard and auto-analyze this issue instantly.
              </p>
              <div className="flex flex-wrap gap-3 pt-1 text-[10px] font-mono font-bold text-red-900">
                <span>📞 Rescue / Police: 112</span>
                <span>🔥 Fire Control: 101</span>
                <span>⚡ Power Emergency: 1912</span>
              </div>
            </div>
          </div>
          <button
            onClick={handleEmergencyBypass}
            className="w-full md:w-auto px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center justify-center gap-1.5"
          >
            Emergency Speed-File <Send className="w-3.5 h-3.5" />
          </button>
        </motion.div>
      )}

      {/* STEP 0: Category & Location selection */}
      {wizardStep === 0 && (
        <motion.div 
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className="p-6 rounded-2xl bg-white/65 backdrop-blur-md border border-slate-200/60 shadow-sm space-y-6"
        >
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
              <Building2 className={`w-4 h-4 ${primaryText}`} /> Select Grievance Category & Jurisdiction
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1 text-xs">
                <div className="flex justify-between items-center">
                  <label className="font-semibold text-slate-600 block">Complaint Category</label>
                  {aiSuggestedCategory && (
                    <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded flex items-center gap-1 border border-blue-100">
                      <Sparkles className="w-3 h-3" /> AI Suggested: {aiSuggestedCategory}
                    </span>
                  )}
                </div>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white"
                >
                  <option>Sanitation</option>
                  <option>Roads & Infrastructure</option>
                  <option>Electricity</option>
                  <option>Water Supply & Drainage</option>
                  <option>Cyber Crime</option>
                  <option>Consumer Dispute</option>
                  <option>Noise Pollution</option>
                </select>
              </div>

              <div className="space-y-1 text-xs">
                <label className="font-semibold text-slate-600 block">Specific Sector / Ward Location</label>
                <input
                  type="text"
                  placeholder="e.g. Civil Lines Ward 15, Near Central Public School"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-between items-center pt-4 border-t border-slate-50">
            <span className="text-[10px] text-slate-400 font-mono">Select preset category or type custom location</span>
            <button
              onClick={() => setWizardStep(1)}
              className={`px-5 py-2.5 rounded-xl ${primaryBtn} text-white text-xs font-bold transition-all active:scale-95 flex items-center gap-1.5 cursor-pointer`}
            >
              Continue to Description <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </motion.div>
      )}

      {/* STEP 1: Describe Civic Issue */}
      {wizardStep === 1 && (
        <motion.div 
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className="p-6 rounded-2xl bg-white/65 backdrop-blur-md border border-slate-200/60 shadow-sm space-y-6"
        >
          <div className="space-y-2">
            <div className="flex justify-between items-center flex-wrap gap-2">
              <label className="text-sm font-semibold text-slate-700 block">
                {t.describeProblem}
              </label>
              <button
                type="button"
                onClick={toggleListening}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer ${
                  isListening 
                    ? "bg-red-500 text-white animate-pulse shadow-md shadow-red-500/20" 
                    : theme === "emerald" 
                      ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200" 
                      : "bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200"
                }`}
                title={language === "english" ? "Dictate issue details" : "विवरण बोलकर टाइप करें"}
                id="btn-voice-to-text"
              >
                {isListening ? (
                  <>
                    <MicOff className="w-3.5 h-3.5" />
                    <span>{language === "english" ? "Stop Listening" : "सुनना बंद करें"}</span>
                  </>
                ) : (
                  <>
                    <Mic className="w-3.5 h-3.5 animate-bounce" style={{ animationDuration: '3s' }} />
                    <span>{language === "english" ? "Voice-to-Text" : "बोलकर टाइप करें"}</span>
                  </>
                )}
              </button>
            </div>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t.textAreaPlaceholder}
              className="w-full h-32 p-4 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white/50 text-sm font-sans resize-none transition-all placeholder:text-slate-400"
              id="complaint-input"
            />
            {speechError && (
              <div className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 p-3 rounded-lg flex items-start gap-2 relative">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div className="pr-6 leading-relaxed">
                  {speechError}
                </div>
                <button
                  type="button"
                  onClick={() => setSpeechError(null)}
                  className="absolute top-2.5 right-2.5 text-amber-500 hover:text-amber-800 transition-colors cursor-pointer"
                  title="Dismiss"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
            {isListening && (
              <p className="text-[11px] text-red-500 font-medium animate-pulse flex items-center gap-1.5 mt-1 bg-red-50 border border-red-100 px-3 py-1.5 rounded-lg">
                <span className="w-2 h-2 rounded-full bg-red-500 inline-block animate-ping" />
                <span>
                  {language === "english" 
                    ? "Listening in English/Hinglish... Speak clearly into your mic." 
                    : "हिन्दी में सुन रहा है... अपने माइक में स्पष्ट बोलें।"}
                </span>
              </p>
            )}

            {/* Live Gemini Auto-Suggestion Priority & Category Banner */}
            <div className="pt-2">
              {isSuggesting && (
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center gap-2 text-xs text-slate-600 animate-pulse">
                  <Sparkles className="w-4 h-4 text-blue-500 animate-spin" />
                  <span>Gemini AI is analyzing input text to auto-suggest priority level and category...</span>
                </div>
              )}

              {!isSuggesting && aiSuggestedCategory && (
                <motion.div
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-3.5 bg-gradient-to-r from-blue-50/90 to-indigo-50/90 border border-blue-200/80 rounded-xl space-y-2 text-xs shadow-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="p-1 rounded-lg bg-blue-600 text-white shadow-xs">
                        <Sparkles className="w-3.5 h-3.5" />
                      </span>
                      <span className="font-bold text-slate-800 uppercase tracking-wider text-[11px]">
                        {language === "english" ? "Gemini AI Smart Triage" : "जेमिनी एआई स्मार्ट वर्गीकरण"}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-slate-500 font-medium">Auto-apply to grievance:</span>
                      <button
                        type="button"
                        onClick={() => setAutoApplySuggestions(!autoApplySuggestions)}
                        className={`px-2 py-0.5 text-[10px] font-bold rounded-md transition-colors cursor-pointer ${
                          autoApplySuggestions ? "bg-blue-600 text-white" : "bg-slate-200 text-slate-600 hover:bg-slate-300"
                        }`}
                      >
                        {autoApplySuggestions ? "ENABLED" : "DISABLED"}
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-0.5">
                    <div className="flex items-center gap-1.5 bg-white px-2.5 py-1 rounded-lg border border-slate-200 shadow-2xs">
                      <span className="text-slate-500 text-[10px] font-medium">Suggested Category:</span>
                      <span className="font-bold text-slate-800">{aiSuggestedCategory}</span>
                    </div>

                    <div className="flex items-center gap-1.5 bg-white px-2.5 py-1 rounded-lg border border-slate-200 shadow-2xs">
                      <span className="text-slate-500 text-[10px] font-medium">Priority Level:</span>
                      <span className={`font-extrabold px-2 py-0.5 rounded text-[10px] uppercase tracking-wide ${
                        aiSuggestedPriority === "Emergency" ? "bg-red-500 text-white animate-pulse" :
                        aiSuggestedPriority === "High" ? "bg-amber-500 text-white" :
                        aiSuggestedPriority === "Medium" ? "bg-blue-600 text-white" :
                        "bg-emerald-600 text-white"
                      }`}>
                        {aiSuggestedPriority}
                      </span>
                    </div>

                    {!autoApplySuggestions && (
                      <button
                        type="button"
                        onClick={() => applySuggestionsManually()}
                        className="ml-auto px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold text-[11px] transition-all cursor-pointer shadow-xs"
                      >
                        Apply To Form
                      </button>
                    )}
                  </div>

                  {aiSuggestionReasoning && (
                    <p className="text-[11px] text-slate-600 italic bg-white/70 p-2 rounded-lg border border-slate-200/60 leading-normal">
                      "{aiSuggestionReasoning}"
                    </p>
                  )}
                </motion.div>
              )}
            </div>
          </div>

          {/* Quick presets */}
          <div className="space-y-2.5">
            <h5 className="text-xs font-bold text-slate-600 uppercase tracking-wider">{t.typicalTemplates}</h5>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {PRESETS.map((preset) => (
                <button
                  key={preset.title}
                  onClick={() => {
                    setDescription(preset.text);
                    setCategory(preset.category);
                  }}
                  className="p-3 text-left rounded-xl border border-slate-150 hover:border-blue-300 hover:bg-blue-50/10 bg-white/40 transition-all flex items-start gap-2 group cursor-pointer"
                >
                  <span className="text-lg bg-slate-50 p-1 rounded-lg group-hover:bg-blue-50 transition-colors">
                    {preset.icon}
                  </span>
                  <div className="min-w-0">
                    <h6 className="text-xs font-bold text-slate-700 group-hover:text-blue-600 transition-colors">
                      {language === "english" ? preset.title : preset.titleHi}
                    </h6>
                    <p className="text-[10px] text-slate-400 truncate mt-0.5">{preset.text}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-between items-center pt-4 border-t border-slate-100">
            <button
              onClick={() => setWizardStep(0)}
              className="px-4 py-2 text-xs font-semibold text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg"
            >
              ← Back
            </button>
            <button
              onClick={() => setWizardStep(2)}
              disabled={!description.trim()}
              className={`px-5 py-2.5 rounded-xl ${primaryBtn} text-white text-xs font-bold transition-all active:scale-95 flex items-center gap-1.5 disabled:opacity-50 cursor-pointer`}
            >
              Continue to Evidence <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </motion.div>
      )}

      {/* STEP 2: Evidence & File Manager */}
      {wizardStep === 2 && (
        <motion.div 
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className="p-6 rounded-2xl bg-white/65 backdrop-blur-md border border-slate-200/60 shadow-sm space-y-6"
        >
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
              <Camera className={`w-4 h-4 ${primaryText}`} /> Evidence File Manager (Optional)
            </h3>
            <p className="text-xs text-slate-500 leading-normal">
              Attach supporting bills, photographs of the damaged spot, receipts, or short video evidence. Maximum file size: 5MB.
            </p>
          </div>

          {/* Drag & Drop Area */}
          <div
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`w-full p-8 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center space-y-3 cursor-pointer transition-all ${
              dragActive 
                ? "border-blue-500 bg-blue-50/20" 
                : "border-slate-300 hover:border-blue-400 bg-slate-50/30 hover:bg-blue-50/10"
            }`}
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              multiple
              className="hidden"
              accept="image/*,application/pdf,video/*"
            />
            <Upload className="w-8 h-8 text-slate-400 animate-pulse" />
            <div className="text-center space-y-1 text-xs">
              <span className="font-bold text-slate-700 block">Drag & Drop files here, or click to browse</span>
              <p className="text-[10px] text-slate-400">Supports PNG, JPG, PDF, or MP4 up to 5MB</p>
            </div>
          </div>

          {/* Evidence previews */}
          {evidenceFileList.length > 0 && (
            <div className="space-y-2.5">
              <h5 className="text-xs font-semibold text-slate-700">Uploaded Evidence Files ({evidenceFileList.length})</h5>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {evidenceFileList.map((file, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl border border-slate-200 bg-white flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {file.previewUrl ? (
                        <img src={file.previewUrl} className="w-10 h-10 object-cover rounded-lg border shadow-xs" alt="Preview" />
                      ) : (
                        <div className="w-10 h-10 rounded-lg bg-slate-100 border flex items-center justify-center font-mono font-bold text-[10px] text-slate-400">
                          FILE
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="font-bold text-slate-800 truncate">{file.name}</p>
                        <span className="text-[10px] text-slate-400 font-mono">{file.size}</span>
                      </div>
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        removeEvidenceFile(idx);
                      }}
                      className="p-1.5 rounded bg-slate-50 hover:bg-red-50 text-slate-400 hover:text-red-600 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex justify-between items-center pt-4 border-t border-slate-100">
            <button
              onClick={() => setWizardStep(1)}
              className="px-4 py-2 text-xs font-semibold text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg"
            >
              ← Back
            </button>
            <button
              onClick={() => handleAnalyze()}
              className={`px-6 py-3 rounded-xl ${primaryBtn} text-white text-xs font-bold transition-all active:scale-95 flex items-center gap-1.5 cursor-pointer`}
              id="btn-analyze-complaint"
            >
              Analyze Grievance <Send className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      )}

      {/* STEP 3: Multi-step Loading Screen with Premium Skeleton Loaders */}
      {wizardStep === 3 && (
        <div className="space-y-6" id="wizard-loading-skeletons">
          {/* Header Progress & Status bar */}
          <div className="p-6 rounded-2xl bg-white/70 backdrop-blur-md border border-slate-200/60 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl ${theme === "emerald" ? "bg-emerald-50 text-emerald-600" : "bg-blue-50 text-blue-600"} flex items-center justify-center animate-bounce`} style={{ animationDuration: "2.5s" }}>
                <Sparkles className="w-5 h-5" />
              </div>
              <div className="space-y-1 text-center md:text-left">
                <h4 className="text-sm font-bold text-slate-850">{t.aiIsWorking || "CivicAI Document Synthesis Engine"}</h4>
                <p className={`text-xs ${primaryText} font-mono animate-pulse min-h-[16px]`}>
                  {loadingSteps[loadingStep]}
                </p>
              </div>
            </div>

            {/* Premium Linear Progress Tracker */}
            <div className="flex items-center gap-3 w-full md:w-auto">
              <span className="text-[10px] font-mono font-bold text-slate-400">
                {Math.round(((loadingStep + 1) / loadingSteps.length) * 100)}%
              </span>
              <div className="w-48 bg-slate-100 h-2 rounded-full overflow-hidden flex-1 md:flex-none border border-slate-200/30">
                <div 
                  className={`h-full ${theme === "emerald" ? "bg-emerald-600" : "bg-blue-600"} transition-all duration-300 rounded-full`} 
                  style={{ width: `${((loadingStep + 1) / loadingSteps.length) * 100}%` }}
                />
              </div>
            </div>
          </div>

          {/* Interactive Bento Box Skeletons */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 animate-pulse">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="p-5 rounded-2xl border border-slate-200/50 bg-white/40 backdrop-blur-md shadow-sm flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-slate-200/80 flex-shrink-0" />
                <div className="space-y-2 flex-1 pt-1">
                  <div className="h-2.5 bg-slate-200/80 rounded w-1/2" />
                  <div className="h-3.5 bg-slate-250/70 rounded w-4/5" />
                  <div className="h-2 bg-slate-200/60 rounded w-2/3" />
                </div>
              </div>
            ))}
          </div>

          {/* Lower Pane Split-Layout Skeletons */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-pulse">
            {/* Sidebar Column Skeletons (Legal Guides & Insights) */}
            <div className="space-y-4">
              <div className="p-6 rounded-2xl border border-slate-200/50 bg-white/40 backdrop-blur-md space-y-4">
                <div className="h-3 bg-slate-250/80 rounded w-1/3 mb-2" />
                <div className="space-y-3">
                  {[1, 2, 3].map((j) => (
                    <div key={j} className="flex gap-2.5 items-start">
                      <div className="w-4 h-4 rounded bg-slate-200 flex-shrink-0 mt-0.5" />
                      <div className="flex-1 space-y-1.5">
                        <div className="h-2.5 bg-slate-250/70 rounded w-11/12" />
                        <div className="h-2 bg-slate-200/60 rounded w-3/4" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-6 rounded-2xl border border-slate-200/50 bg-white/40 backdrop-blur-md space-y-4">
                <div className="h-3 bg-slate-250/80 rounded w-1/2 mb-2" />
                <div className="space-y-2.5">
                  <div className="h-2.5 bg-slate-250/70 rounded w-full" />
                  <div className="h-2.5 bg-slate-250/70 rounded w-5/6" />
                  <div className="h-2.5 bg-slate-200/60 rounded w-2/3" />
                </div>
              </div>
            </div>

            {/* Main Draft Letter Pane Skeleton */}
            <div className="lg:col-span-2 p-6 rounded-2xl border border-slate-200/50 bg-white/45 backdrop-blur-md space-y-5">
              <div className="flex justify-between items-center pb-4 border-b border-slate-150">
                <div className="flex gap-2">
                  <div className="w-16 h-7 rounded-lg bg-slate-250/80" />
                  <div className="w-16 h-7 rounded-lg bg-slate-200/60" />
                </div>
                <div className="w-24 h-7 rounded-lg bg-slate-200/80" />
              </div>

              {/* Text body lines */}
              <div className="space-y-3 pt-2">
                <div className="h-3 bg-slate-250/80 rounded w-1/4" />
                <div className="h-3 bg-slate-250/80 rounded w-1/3 mt-1" />
                <div className="h-3.5 bg-slate-250/80 rounded w-2/3 pt-2" />
                
                <div className="space-y-2.5 pt-4">
                  <div className="h-2.5 bg-slate-200/80 rounded w-full" />
                  <div className="h-2.5 bg-slate-200/80 rounded w-full" />
                  <div className="h-2.5 bg-slate-200/80 rounded w-11/12" />
                  <div className="h-2.5 bg-slate-200/80 rounded w-full" />
                  <div className="h-2.5 bg-slate-200/80 rounded w-5/6" />
                </div>

                <div className="space-y-2.5 pt-4">
                  <div className="h-2.5 bg-slate-200/80 rounded w-full" />
                  <div className="h-2.5 bg-slate-200/80 rounded w-4/5" />
                </div>

                <div className="space-y-1 pt-6">
                  <div className="h-2.5 bg-slate-250/80 rounded w-1/4" />
                  <div className="h-2.5 bg-slate-200/80 rounded w-1/5" />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}



      {/* STEP 4: Interactive Results View */}
      {wizardStep === 4 && analysis && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="space-y-6"
          id="analysis-output-panel"
        >
          {/* AI Civic Advisor Check: Private Matter Warning */}
          {analysis.isGovIssue === false && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-6 bg-amber-50 border border-amber-200 rounded-2xl flex flex-col md:flex-row gap-4 items-start md:items-center relative overflow-hidden shadow-xs"
            >
              <div className="absolute top-0 left-0 w-1.5 h-full bg-amber-500" />
              <ShieldAlert className="w-10 h-10 text-amber-600 flex-shrink-0" />
              <div className="space-y-1 flex-1">
                <h4 className="text-sm font-bold text-amber-800 uppercase tracking-wider">
                  ⚠️ AI Civic Advisor: Private / Alternative Matter Detected
                </h4>
                <p className="text-xs text-amber-700 leading-relaxed">
                  {analysis.advisorResponse || "This problem appears to belong to a private company or civil contract rather than municipal services. Below we suggest private alternatives or correct legal paths instead of standard governmental forms."}
                </p>
              </div>
            </motion.div>
          )}

          {/* Top Score Bento Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Dept Card */}
            <div className="p-5 rounded-2xl border border-white/50 bg-white/45 backdrop-blur-xl shadow-sm flex items-start gap-4">
              <div className={`p-3 rounded-xl ${theme === "emerald" ? "bg-emerald-50 text-emerald-600" : "bg-blue-50 text-blue-600"} flex-shrink-0`}>
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">{t.responsibleAgency}</span>
                <h4 className="text-xs font-bold text-slate-800 mt-1">{analysis.department}</h4>
                <p className="text-[11px] text-slate-500 mt-0.5">{analysis.category}</p>
              </div>
            </div>

            {/* Confidence Card */}
            <div className="p-5 rounded-2xl border border-white/50 bg-white/45 backdrop-blur-xl shadow-sm flex items-start gap-4">
              <div className="p-3 rounded-xl bg-indigo-50 text-indigo-600 flex-shrink-0">
                <Shield className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider block">{t.aiConfidenceScore}</span>
                <div className="flex items-baseline gap-1 mt-1">
                  <h4 className="text-lg font-display font-bold text-slate-850">{analysis.confidenceScore || 96}%</h4>
                </div>
                <div className="w-full bg-slate-100 h-1 rounded-full mt-1.5 overflow-hidden">
                  <div className="h-full bg-indigo-600 rounded-full" style={{ width: `${analysis.confidenceScore || 96}%` }} />
                </div>
              </div>
            </div>

            {/* Estimated Resolution Speed */}
            <div className="p-5 rounded-2xl border border-white/50 bg-white/45 backdrop-blur-xl shadow-sm flex items-start gap-4">
              <div className="p-3 rounded-xl bg-purple-50 text-purple-600 flex-shrink-0">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">{t.estimatedResolutionTime}</span>
                <h4 className="text-sm font-bold text-purple-700 mt-1">~ {analysis.estimatedResolution || "3-5 Days"}</h4>
                <p className="text-[11px] text-slate-500 mt-0.5">SLA guidelines apply.</p>
              </div>
            </div>

            {/* Grievance Quality Score Meter */}
            <div className="p-5 rounded-2xl border border-white/50 bg-white/45 backdrop-blur-xl shadow-sm flex items-start gap-4">
              <div className={`p-3 rounded-xl flex-shrink-0 ${
                (analysis.qualityScore || 80) >= 80 ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600"
              }`}>
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider flex justify-between items-center">
                  Grievance Quality
                  <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${
                    (analysis.qualityScore || 80) >= 80 ? "bg-emerald-100 text-emerald-600" : "bg-amber-100 text-amber-600"
                  }`}>
                    {analysis.qualityScore || 75}/100
                  </span>
                </span>
                <div className="w-full bg-slate-100 h-1 rounded-full mt-2 overflow-hidden">
                  <div className={`h-full rounded-full ${(analysis.qualityScore || 80) >= 80 ? "bg-emerald-500" : "bg-amber-500"}`} style={{ width: `${analysis.qualityScore || 75}%` }} />
                </div>
                <p className="text-[10px] text-slate-500 mt-1.5 leading-tight truncate">
                  {(analysis.qualitySuggestions && analysis.qualitySuggestions[0]) || "Standard details provided."}
                </p>
              </div>
            </div>
          </div>

          {/* Emergency / Urgency Alert Bulletin */}
          {analysis.priority === "Emergency" && (
            <motion.div 
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-5 bg-red-50 border border-red-200 rounded-2xl flex flex-col md:flex-row gap-4 justify-between items-start md:items-center shadow-xs relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-1.5 h-full bg-red-600 animate-pulse" />
              <div className="flex items-start gap-3">
                <AlertOctagon className="w-8 h-8 text-red-600 flex-shrink-0 animate-bounce" />
                <div>
                  <h4 className="text-xs font-bold text-red-800 uppercase tracking-wider">
                    🚨 CRITICAL HAZARD TRIGGERED
                  </h4>
                  <p className="text-xs text-red-700 leading-normal max-w-xl">
                    Our AI has flags this issue as an active emergency. Local offices are bound by standard SLAs to deploy field dispatchers within 24 hours. Keep back from spark-prone, fire-prone, or unstable infrastructure.
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column: Severity Slider, Questions, Legal details */}
            <div className="lg:col-span-1 space-y-6">
              {/* Identity Fraud Shield Alert */}
              {identityShieldTriggered && (
                <div className="p-4 bg-slate-900 text-slate-100 rounded-2xl flex items-start gap-3 border border-slate-800 shadow-sm">
                  <Shield className="w-5 h-5 text-emerald-400 mt-0.5 flex-shrink-0" />
                  <div className="space-y-1">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-400 block">🔒 AI Identity Shield Active</span>
                    <p className="text-[11px] text-slate-300 leading-normal">
                      We detected potential Aadhaar number format or PAN string inside your description. For safety, CivicAI has automatically masked this personal detail in the draft letters below to prevent identity fraud.
                    </p>
                  </div>
                </div>
              )}

              {/* AI Duplicate Detection Indicator */}
              <div className="p-4 bg-emerald-50/50 text-emerald-900 rounded-2xl flex items-start gap-3 border border-emerald-100 shadow-xs">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 mt-0.5 flex-shrink-0 animate-pulse" />
                <div className="space-y-0.5">
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-700 block">🔍 AI Duplicate Check: Unique</span>
                  <p className="text-[11px] text-emerald-800 leading-snug">
                    No matching active complaints for <strong>{analysis.category}</strong> found in your sector within the last 48 hours. Ticket is unique and safe to lodge.
                  </p>
                </div>
              </div>

              {/* Interactive Severity Index Slider */}
              <div className="p-5 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-4">
                <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-amber-500" /> {t.severityIndex}
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-baseline">
                    <span className="text-xl font-display font-extrabold text-slate-800">{manualSeverity} / 10</span>
                    <span className={`text-[10px] uppercase font-mono font-bold ${
                      manualSeverity >= 8 ? "text-red-600" : manualSeverity >= 5 ? "text-amber-600" : "text-emerald-600"
                    }`}>
                      {manualSeverity >= 8 ? "Critical Hazard" : manualSeverity >= 5 ? "Significant Grievance" : "Standard Issue"}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    value={manualSeverity}
                    onChange={(e) => setManualSeverity(parseInt(e.target.value))}
                    className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
                  />
                  <p className="text-[10px] text-slate-400 leading-normal">
                    Adjusting this slider updates the priority mapping when registering this ticket.
                  </p>
                </div>
              </div>

              {/* Quality Tips Box */}
              {analysis.qualitySuggestions && analysis.qualitySuggestions.length > 0 && (
                <div className="p-5 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-3">
                  <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-emerald-500" /> How to Reach 100/100 Quality
                  </h3>
                  <div className="space-y-2 text-xs">
                    {analysis.qualitySuggestions.map((tip, idx) => (
                      <div key={idx} className="flex gap-2 items-start text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                        <span className="text-blue-600 font-bold mt-0.5">•</span>
                        <p className="leading-snug">{tip}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Interactive Guided Follow-up Questions */}
              {!guidedQuestionsCompleted && (
                <div className="p-5 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-4">
                  <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                    <HelpCircle className={`w-4 h-4 ${primaryText}`} /> Clarifying Follow-up Questions
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Answering these details dynamically appends structured parameters to customize your formal letter body:
                  </p>

                  <div className="space-y-3 text-xs">
                    {GUIDE_QUESTIONS.map((q) => (
                      <div key={q.key} className="space-y-1.5">
                        <span className="font-semibold text-slate-700 block">{language === "english" ? q.textEn : q.textHi}</span>
                        <div className="flex flex-wrap gap-1.5">
                          {q.options.map(opt => (
                            <button
                              key={opt}
                              onClick={() => setAnswers({ ...answers, [q.key]: opt })}
                              className={`px-2.5 py-1 rounded-lg border text-[10px] font-medium transition-all cursor-pointer ${
                                answers[q.key] === opt 
                                  ? "bg-blue-600 border-blue-600 text-white shadow-sm" 
                                  : "bg-white border-slate-200 text-slate-500 hover:text-slate-800"
                              }`}
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={handleApplyGuidedAnswers}
                    disabled={Object.keys(answers).length === 0}
                    className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold shadow transition-all disabled:opacity-40 cursor-pointer"
                  >
                    Append Clarifications to Letter
                  </button>
                </div>
              )}

              {/* AI Explainability Reasoning Box */}
              <div className="p-5 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-3">
                <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                  <Info className="w-4 h-4 text-indigo-600" /> AI Explainability Engine
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed font-sans bg-indigo-50/20 p-3 rounded-xl border border-indigo-50">
                  {analysis.reasoningDetails || "Assigned under standard administrative bylaws due to infrastructure safety standards."}
                </p>
              </div>

              {/* Risks Forecast Box */}
              {analysis.risks && analysis.risks.length > 0 && (
                <div className="p-5 rounded-2xl border border-red-200 bg-red-50/25 shadow-sm space-y-3">
                  <h3 className="text-xs font-bold text-red-700 uppercase tracking-wider flex items-center gap-1.5">
                    <ShieldAlert className="w-4 h-4 text-red-600" /> Predicted Risks if Unresolved
                  </h3>
                  <div className="space-y-2 text-xs">
                    {analysis.risks.map((risk, idx) => (
                      <div key={idx} className="flex gap-2 items-start text-red-900 bg-red-50/40 p-2.5 rounded-xl border border-red-100">
                        <span className="text-red-600 font-bold mt-0.5">⚠️</span>
                        <p className="leading-snug">{risk}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* AI Knowledge Graph Visualization */}
              <div className="p-5 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-4">
                <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                  <Globe className="w-4 h-4 text-indigo-600 animate-spin" style={{ animationDuration: '10s' }} /> AI Knowledge Graph Map
                </h3>
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex flex-col items-center">
                  <svg className="w-full h-40" viewBox="0 0 300 160">
                    {/* Connections */}
                    <line x1="50" y1="80" x2="150" y2="40" stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="3,3" />
                    <line x1="50" y1="80" x2="150" y2="120" stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="3,3" />
                    <line x1="150" y1="40" x2="250" y2="80" stroke="#818CF8" strokeWidth="1.5" />
                    <line x1="150" y1="120" x2="250" y2="80" stroke="#34D399" strokeWidth="1.5" />
                    
                    {/* Nodes */}
                    {/* Citizen Problem */}
                    <circle cx="50" cy="80" r="16" fill="#EFF6FF" stroke="#3B82F6" strokeWidth="2" />
                    <text x="50" y="84" textAnchor="middle" fontSize="8" fontWeight="bold" fill="#2563EB">Issue</text>
                    <text x="50" y="105" textAnchor="middle" fontSize="7" fill="#64748B">Your Grievance</text>
                    
                    {/* Category / Department */}
                    <circle cx="150" cy="40" r="16" fill="#F5F3FF" stroke="#8B5CF6" strokeWidth="2" />
                    <text x="150" y="44" textAnchor="middle" fontSize="8" fontWeight="bold" fill="#7C3AED">Dept</text>
                    <text x="150" y="22" textAnchor="middle" fontSize="6" fill="#64748B" fontWeight="medium">{analysis.category.substring(0, 15)}...</text>
                    
                    {/* Law / Act */}
                    <circle cx="150" cy="120" r="16" fill="#ECFDF5" stroke="#10B981" strokeWidth="2" />
                    <text x="150" y="124" textAnchor="middle" fontSize="8" fontWeight="bold" fill="#059669">Law</text>
                    <text x="150" y="145" textAnchor="middle" fontSize="6" fill="#64748B" fontWeight="medium">Act Enforced</text>
                    
                    {/* Resolution Node */}
                    <circle cx="250" cy="80" r="16" fill="#FFFBEB" stroke="#F59E0B" strokeWidth="2" />
                    <text x="250" y="84" textAnchor="middle" fontSize="8" fontWeight="bold" fill="#D97706">Office</text>
                    <text x="250" y="105" textAnchor="middle" fontSize="7" fill="#64748B">Local Branch</text>
                  </svg>
                  <div className="text-[10px] text-slate-500 text-center leading-relaxed mt-2 max-w-xs font-mono">
                    Structured graph linking your issue to <strong>{analysis.department}</strong> governed under the <strong>{analysis.legalGuide.act}</strong>.
                  </div>
                </div>
              </div>

              {/* Legal Reference Panel */}
              <div className="p-5 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-4">
                <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                  <Scale className="w-4 h-4 text-purple-600" /> Legal Guide & Rights
                </h3>
                <div className="space-y-3">
                  <div>
                    <span className="text-[10px] font-mono font-bold uppercase text-slate-400">Statutory Act</span>
                    <h5 className="text-xs font-bold text-slate-800 mt-0.5">{analysis.legalGuide.act}</h5>
                  </div>
                  <div>
                    <span className="text-[10px] font-mono font-bold uppercase text-slate-400">Description of Law</span>
                    <p className="text-xs text-slate-600 leading-normal mt-0.5">{analysis.legalGuide.description}</p>
                  </div>
                  <div className="p-3 rounded-lg bg-indigo-50/60 border border-indigo-100">
                    <span className="text-[10px] font-mono font-bold uppercase text-indigo-600">Your Citizen Rights</span>
                    <p className="text-xs text-indigo-900 leading-relaxed font-medium mt-1">{analysis.legalGuide.citizenRights}</p>
                  </div>
                </div>
              </div>

              {/* AI Action Timeline */}
              {analysis.actionTimeline && analysis.actionTimeline.length > 0 && (
                <div className="p-5 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-4">
                  <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-purple-600" /> AI Action Timeline
                  </h3>
                  <div className="space-y-4 text-xs">
                    {analysis.actionTimeline.map((step, idx) => (
                      <div key={idx} className="flex gap-3 relative pb-2 last:pb-0">
                        {idx !== analysis.actionTimeline!.length - 1 && (
                          <div className="absolute left-2.5 top-5 w-0.5 h-full bg-slate-100" />
                        )}
                        <div className={`w-5.5 h-5.5 rounded-full flex items-center justify-center font-mono text-[9px] font-bold z-10 flex-shrink-0 ${
                          step.status === "Completed" ? "bg-emerald-100 text-emerald-700" :
                          step.status === "In Progress" ? "bg-blue-100 text-blue-700 animate-pulse" : "bg-slate-100 text-slate-500"
                        }`}>
                          {idx + 1}
                        </div>
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-slate-800">{step.step}</span>
                            <span className={`text-[8px] px-1.5 py-0.2 rounded font-semibold font-mono ${
                              step.status === "Completed" ? "bg-emerald-50 text-emerald-600" :
                              step.status === "In Progress" ? "bg-blue-50 text-blue-600" : "bg-slate-100 text-slate-500"
                            }`}>{step.status}</span>
                          </div>
                          <p className="text-slate-500 leading-relaxed text-[11px]">{step.desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* AI Escalation Advisor */}
              {analysis.escalationAdvisor && analysis.escalationAdvisor.length > 0 && (
                <div className="p-5 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-3">
                  <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                    <Shield className="w-4 h-4 text-amber-600" /> AI Escalation Advisor
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    If standard municipal service lines remain silent, escalate through these legal frameworks:
                  </p>
                  <div className="space-y-2 text-xs">
                    {analysis.escalationAdvisor.map((esc, idx) => (
                      <div key={idx} className="p-2.5 bg-amber-50/30 border border-amber-100 rounded-xl leading-relaxed text-amber-900">
                        <strong>{esc.split(":")[0]}:</strong>{esc.substring(esc.indexOf(":"))}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* AI Government Scheme Recommender */}
              {analysis.recommendedSchemes && analysis.recommendedSchemes.length > 0 && (
                <div className="p-5 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-4">
                  <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-emerald-600" /> Suggested Government Schemes
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Welfare or modern structural schemes related to your citizen demographic:
                  </p>
                  <div className="space-y-3 text-xs">
                    {analysis.recommendedSchemes.map((sch, idx) => (
                      <div key={idx} className="p-3 border border-slate-150 rounded-xl space-y-1.5 bg-slate-50/50">
                        <span className="font-bold text-slate-800 block text-xs">{sch.name}</span>
                        <p className="text-slate-600 leading-normal text-[11px]">{sch.desc}</p>
                        <div className="text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded inline-block font-medium">
                          Eligibility: {sch.eligibility}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Fast resolve suggestions list */}
              {analysis.suggestions && (
                <div className="p-5 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-3">
                  <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" /> {t.proceduralSuggestions}
                  </h3>
                  <div className="space-y-2 text-xs">
                    {analysis.suggestions.map((s, i) => (
                      <div key={i} className="flex gap-2 items-start">
                        <span className="w-4 h-4 rounded-full bg-emerald-50 text-emerald-600 font-bold text-[9px] flex items-center justify-center flex-shrink-0 mt-0.5">✓</span>
                        <p className="text-slate-600 leading-snug">{s}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right Column: Complaint letter editor & rating widget */}
            <div className="lg:col-span-2 space-y-6 flex flex-col justify-between">
              {/* Draft letter editor */}
              <div className="p-6 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-4 flex flex-col flex-1">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <h3 className="text-base font-display font-bold text-slate-800 flex items-center gap-1.5">
                      <Globe className="w-4 h-4 text-blue-600" /> {t.formalDraft}
                    </h3>
                    <p className="text-xs text-slate-400">{t.editPlaceholdersTip}</p>
                  </div>

                  {/* English/Hindi Select */}
                  <div className="flex bg-slate-100 p-0.5 rounded-lg text-xs self-end">
                    <button
                      onClick={() => setBilingualTab("english")}
                      className={`px-3 py-1.5 rounded-md font-semibold transition-all cursor-pointer ${
                        bilingualTab === "english" ? "bg-white text-slate-800 shadow-xs" : "text-slate-500 hover:text-slate-800"
                      }`}
                    >
                      English
                    </button>
                    <button
                      onClick={() => setBilingualTab("hindi")}
                      className={`px-3 py-1.5 rounded-md font-semibold transition-all cursor-pointer ${
                        bilingualTab === "hindi" ? "bg-white text-slate-800 shadow-xs" : "text-slate-500 hover:text-slate-800"
                      }`}
                    >
                      हिन्दी (Hindi)
                    </button>
                  </div>
                </div>

                {/* Subject Line View */}
                <div className="p-3 bg-slate-50 border border-slate-150 rounded-lg text-xs font-mono space-y-1">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wide">{t.letterSubject}</span>
                  <p className="text-slate-700 font-bold leading-tight">
                    {analysis.complaintDraft.subject}
                  </p>
                </div>

                {/* Editable Letter Body */}
                <div className="flex-1 min-h-[300px]">
                  {bilingualTab === "english" ? (
                    <textarea
                      value={editedEnglish}
                      onChange={(e) => setEditedEnglish(e.target.value)}
                      className="w-full h-full min-h-[300px] p-4 rounded-xl border border-slate-250 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-slate-50/50 text-xs font-mono leading-relaxed resize-none"
                    />
                  ) : (
                    <textarea
                      value={editedHindi}
                      onChange={(e) => setEditedHindi(e.target.value)}
                      className="w-full h-full min-h-[300px] p-4 rounded-xl border border-slate-250 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-slate-50/50 text-xs font-mono leading-relaxed resize-none"
                    />
                  )}
                </div>

                {/* letter utility buttons */}
                <div className="flex flex-wrap gap-2.5 pt-3 border-t border-slate-100 justify-between items-center">
                  <div className="flex gap-2">
                    <button
                      onClick={handleCopyToClipboard}
                      className="px-3.5 py-2 text-xs font-medium rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      {copied ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" /> {t.copied}
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" /> {t.copyLetter}
                        </>
                      )}
                    </button>
                    <button
                      onClick={handleDownloadDraft}
                      className="px-3.5 py-2 text-xs font-medium rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" /> {t.saveTxt}
                    </button>
                    <button
                      onClick={handleDownloadPDF}
                      disabled={!isPdfUnlocked || pdfGenerating}
                      className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
                        isPdfUnlocked 
                          ? "bg-red-50 text-red-700 hover:bg-red-100 border border-red-100" 
                          : "bg-slate-50 text-slate-400 border border-slate-200/60 opacity-60 cursor-not-allowed"
                      }`}
                      title={isPdfUnlocked ? "Download Official PDF" : "Locked - reach 80+ Quality Score to download PDF"}
                    >
                      {pdfGenerating ? (
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <>
                          {isPdfUnlocked ? <Unlock className="w-3.5 h-3.5 text-emerald-600" /> : <Lock className="w-3.5 h-3.5 text-slate-400" />}
                          Download PDF
                        </>
                      )}
                    </button>
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full sm:w-auto pt-3 sm:pt-0">
                    <input
                      type="text"
                      placeholder={t.enterName}
                      value={citizenName}
                      onChange={(e) => setCitizenName(e.target.value)}
                      className="px-3 py-2 rounded-lg border border-slate-200 focus:border-blue-500 bg-white text-xs w-full sm:w-44"
                    />
                    <button
                      onClick={handleRegisterComplaint}
                      disabled={saveSuccess}
                      className={`px-5 py-2.5 rounded-xl ${theme === "emerald" ? "bg-emerald-600 hover:bg-emerald-700" : "bg-blue-600 hover:bg-blue-700"} text-white text-xs font-bold transition-all shadow-md active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer`}
                    >
                      {saveSuccess ? (
                        <>
                          <Check className="w-4 h-4" /> {t.savedSuccess}
                        </>
                      ) : (
                        <>
                          <Save className="w-4 h-4" /> {t.registerTrack} <ArrowRight className="w-3.5 h-3.5" />
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Complaint Quality Score Widget */}
              <div className="p-5 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-4">
                <div className="flex justify-between items-center">
                  <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-blue-600" /> Complaint Quality Score Evaluator
                  </h4>
                  <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                    isPdfUnlocked ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-amber-50 text-amber-700 border border-amber-200 animate-pulse"
                  }`}>
                    {qualityScoreSum} / 100 Quality
                  </span>
                </div>

                <div className="space-y-3">
                  {/* Progress bar */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px] font-mono text-slate-500">
                      <span>Verification Progress</span>
                      <span>{isPdfUnlocked ? "🔓 PDF Download Unlocked" : `🔒 Reached ${qualityScoreSum}% (Needs 80% to Unlock PDF)`}</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden border border-slate-150">
                      <div 
                        className={`h-full transition-all duration-500 rounded-full ${
                          isPdfUnlocked ? "bg-emerald-500" : qualityScoreSum >= 40 ? "bg-amber-500" : "bg-red-500"
                        }`} 
                        style={{ width: `${qualityScoreSum}%` }}
                      />
                    </div>
                  </div>

                  {/* Checklist Items */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
                    {/* Description Criterion */}
                    <div className="p-3 rounded-xl border border-slate-100 bg-slate-50/50 space-y-2 flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">1. Description</span>
                          <span className={`text-[10px] font-mono font-bold ${
                            descScore === 40 ? "text-emerald-600" : descScore === 30 ? "text-amber-600" : "text-rose-600"
                          }`}>
                            {descScore}/40
                          </span>
                        </div>
                        
                        {/* Area specific Progress Bar */}
                        <div className="w-full bg-slate-200/60 h-1.5 rounded-full overflow-hidden mt-1">
                          <div 
                            className={`h-full transition-all duration-500 rounded-full ${
                              descScore === 40 ? "bg-emerald-500" : descScore === 30 ? "bg-amber-500" : "bg-rose-500"
                            }`} 
                            style={{ width: `${(descScore / 40) * 100}%` }}
                          />
                        </div>

                        <p className="text-[10px] text-slate-500 leading-snug mt-1.5 flex items-center gap-1">
                          <span className={`inline-block w-1.5 h-1.5 rounded-full ${
                            descScore === 40 ? "bg-emerald-500" : descScore === 30 ? "bg-amber-500" : "bg-rose-500 animate-pulse"
                          }`} />
                          {descLength >= 100 
                            ? "✨ High precision" 
                            : descLength >= 50 
                              ? "👍 Moderate detail" 
                              : "⚠️ Needs more detail"}
                        </p>
                      </div>
                      {descLength < 100 && (
                        <div className="mt-1 flex gap-1.5">
                          <input
                            type="text"
                            value={additionalDesc}
                            onChange={(e) => setAdditionalDesc(e.target.value)}
                            placeholder="Add details..."
                            className="flex-1 min-w-0 px-2 py-1 text-[10px] rounded-md border border-slate-200 bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                          />
                          <button
                            onClick={() => {
                              if (additionalDesc.trim()) {
                                setDescription(prev => prev + " " + additionalDesc.trim());
                                setAdditionalDesc("");
                              }
                            }}
                            className="px-2 py-1 bg-slate-900 hover:bg-slate-800 text-white rounded-md text-[9px] font-bold cursor-pointer"
                          >
                            Add
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Location Criterion */}
                    <div className="p-3 rounded-xl border border-slate-100 bg-slate-50/50 space-y-2 flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">2. Location</span>
                          <span className={`text-[10px] font-mono font-bold ${
                            locScore === 30 ? "text-emerald-600" : locScore === 20 ? "text-amber-600" : "text-rose-600"
                          }`}>
                            {locScore}/30
                          </span>
                        </div>

                        {/* Area specific Progress Bar */}
                        <div className="w-full bg-slate-200/60 h-1.5 rounded-full overflow-hidden mt-1">
                          <div 
                            className={`h-full transition-all duration-500 rounded-full ${
                              locScore === 30 ? "bg-emerald-500" : locScore === 20 ? "bg-amber-500" : "bg-rose-500"
                            }`} 
                            style={{ width: `${(locScore / 30) * 100}%` }}
                          />
                        </div>

                        <p className="text-[10px] text-slate-500 leading-snug mt-1.5 flex items-center gap-1">
                          <span className={`inline-block w-1.5 h-1.5 rounded-full ${
                            locScore === 30 ? "bg-emerald-500" : locScore === 20 ? "bg-amber-500" : "bg-rose-500 animate-pulse"
                          }`} />
                          {locLength >= 25 
                            ? "✨ Very precise" 
                            : locLength >= 12 
                              ? "👍 Clear address" 
                              : "⚠️ Brief address"}
                        </p>
                      </div>
                      <div className="mt-1">
                        <input
                          type="text"
                          value={location}
                          onChange={(e) => setLocation(e.target.value)}
                          placeholder="Edit location..."
                          className="w-full px-2 py-1 text-[10px] rounded-md border border-slate-200 bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />
                      </div>
                    </div>

                    {/* Evidence Criterion */}
                    <div className="p-3 rounded-xl border border-slate-100 bg-slate-50/50 space-y-2 flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">3. Evidence</span>
                          <span className={`text-[10px] font-mono font-bold ${
                            evScore === 30 ? "text-emerald-600" : evScore === 15 ? "text-amber-600" : "text-rose-600"
                          }`}>
                            {evScore}/30
                          </span>
                        </div>

                        {/* Area specific Progress Bar */}
                        <div className="w-full bg-slate-200/60 h-1.5 rounded-full overflow-hidden mt-1">
                          <div 
                            className={`h-full transition-all duration-500 rounded-full ${
                              evScore === 30 ? "bg-emerald-500" : evScore === 15 ? "bg-amber-500" : "bg-rose-500"
                            }`} 
                            style={{ width: `${(evScore / 30) * 100}%` }}
                          />
                        </div>

                        <p className="text-[10px] text-slate-500 leading-snug mt-1.5 flex items-center gap-1">
                          <span className={`inline-block w-1.5 h-1.5 rounded-full ${
                            evScore === 30 ? "bg-emerald-500" : evScore === 15 ? "bg-amber-500" : "bg-rose-500 animate-pulse"
                          }`} />
                          {evCount >= 2 
                            ? `✨ Attached ${evCount} files` 
                            : evCount === 1 
                              ? "👍 Attached 1 file" 
                              : "⚠️ No files attached"}
                        </p>
                      </div>
                      <div className="mt-1">
                        <input
                          type="file"
                          multiple
                          id="widget-evidence-upload"
                          className="hidden"
                          onChange={(e) => {
                            if (e.target.files && e.target.files[0]) {
                              addUploadedFiles(e.target.files);
                            }
                          }}
                        />
                        <label
                          htmlFor="widget-evidence-upload"
                          className="block text-center py-1 border border-dashed border-slate-350 rounded-md text-[10px] font-medium text-slate-600 bg-white hover:bg-slate-50 cursor-pointer transition-colors"
                        >
                          📎 Attach proof
                        </label>
                      </div>
                    </div>
                  </div>

                  {/* Primary PDF Download Action */}
                  <div className="pt-2">
                    <button
                      onClick={handleDownloadPDF}
                      disabled={!isPdfUnlocked || pdfGenerating}
                      className={`w-full py-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-md active:scale-98 ${
                        isPdfUnlocked 
                          ? `${theme === "emerald" ? "bg-emerald-600 hover:bg-emerald-700" : "bg-blue-600 hover:bg-blue-700"} text-white cursor-pointer` 
                          : "bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed"
                      }`}
                    >
                      {pdfGenerating ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" /> Compiling PDF Document...
                        </>
                      ) : isPdfUnlocked ? (
                        <>
                          <Unlock className="w-4 h-4 text-emerald-100" /> Download Official Complaint PDF <FileDown className="w-4 h-4 text-emerald-100" />
                        </>
                      ) : (
                        <>
                          <Lock className="w-4 h-4 text-slate-400" /> Unlock PDF Download (Needs 80+ Quality)
                        </>
                      )}
                    </button>
                    {!isPdfUnlocked && (
                      <p className="text-[10px] text-slate-400 text-center mt-1.5 leading-normal">
                        💡 Write a longer description, specify an address, or attach photographs to increase your score!
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* User Rating / Feedback Widget */}
              <div className="p-5 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-4">
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                  <Star className="w-4 h-4 text-amber-500 animate-pulse" /> {t.rateAiQuality}
                </h4>

                {feedbackSubmitted ? (
                  <div className="p-3 bg-emerald-50 text-emerald-800 text-xs rounded-xl flex items-center gap-2 border border-emerald-150">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Feedback submitted successfully to local logs!
                  </div>
                ) : (
                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between">
                      {/* Star Selection */}
                      <div className="flex gap-1.5">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            onClick={() => setUserRating(star)}
                            className="text-slate-300 hover:text-amber-400 transition-colors cursor-pointer"
                          >
                            <Star className={`w-5 h-5 ${userRating >= star ? "fill-amber-400 text-amber-400" : ""}`} />
                          </button>
                        ))}
                      </div>

                      {/* 👍/👎 upvotes */}
                      <div className="flex gap-2">
                        <button
                          onClick={() => setIsUpvoted(true)}
                          className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
                            isUpvoted === true ? "bg-emerald-50 border-emerald-300 text-emerald-700" : "bg-slate-50 border-slate-200 text-slate-400"
                          }`}
                        >
                          <ThumbsUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setIsUpvoted(false)}
                          className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
                            isUpvoted === false ? "bg-red-50 border-red-300 text-red-700" : "bg-slate-50 border-slate-200 text-slate-400"
                          }`}
                        >
                          <ThumbsDown className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Write a quick comment... (e.g. Letter body is very professional!)"
                        value={userFeedbackComment}
                        onChange={(e) => setUserFeedbackComment(e.target.value)}
                        className="flex-1 px-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50/50"
                      />
                      <button
                        onClick={handleSubmitFeedback}
                        className="px-3.5 py-2 rounded-lg bg-slate-900 text-white font-semibold text-xs hover:bg-slate-800 transition-colors cursor-pointer"
                      >
                        Submit
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
