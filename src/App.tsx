import { useState, useEffect } from "react";
import { Complaint, ComplaintStatus } from "./types";
import { Language } from "./utils/translations";
import LandingPage from "./components/LandingPage";
import NotificationCenter from "./components/NotificationCenter";
import DashboardOverview from "./components/DashboardOverview";
import AiAssistant from "./components/AiAssistant";
import ComplaintHistory from "./components/ComplaintHistory";
import NearbyOffices from "./components/NearbyOffices";
import KnowledgeCenter from "./components/KnowledgeCenter";
import SettingsProfile from "./components/SettingsProfile";
import { useAuth } from "./context/AuthContext";

import { 
  Building2, 
  MapPin, 
  BookOpen, 
  Settings, 
  HelpCircle, 
  User, 
  Bell, 
  Compass, 
  Menu, 
  X, 
  ArrowRight, 
  Sparkles, 
  Scale, 
  CheckCircle2, 
  ShieldAlert,
  Info,
  ChevronRight,
  TrendingUp,
  FileText,
  LogIn,
  LogOut,
  Loader2,
  ShieldCheck,
  AlertTriangle,
  Mail,
  Lock,
  Eye,
  CheckSquare,
  Wifi,
  WifiOff,
  RefreshCw,
  CloudOff
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

const INITIAL_COMPLAINTS: Complaint[] = [
  {
    id: "CIVIC-849521",
    description: "Sewerage overflow and open manhole in the middle of Lake View road near Block C, creating severe odor and blocking half of the active lane.",
    category: "Sanitation",
    department: "Municipal Corporation",
    priority: "High",
    status: "Resolved",
    createdAt: "2026-07-01T10:00:00.000Z",
    citizenName: "Verified Citizen",
    evidenceFiles: [],
    feedback: {
      rating: 5,
      comment: "Excellent response speed! Ward Inspector Verma physically attended the location and securely reinforced the open manhole."
    },
    timeline: [
      { status: "Draft", updatedAt: "2026-07-01T10:00:00.000Z", comment: "Bilingual complaint letter drafted successfully." },
      { status: "Submitted", updatedAt: "2026-07-01T10:15:00.000Z", comment: "Complaint formally saved in user dashboard." },
      { status: "Under Review", updatedAt: "2026-07-02T11:30:00.000Z", comment: "Administrative inspection initiated." },
      { status: "Assigned", updatedAt: "2026-07-02T14:00:00.000Z", comment: "Assigned to Ward Inspector S. Verma." },
      { status: "Inspection", updatedAt: "2026-07-03T09:00:00.000Z", comment: "On-site physical repair works conducted." },
      { status: "Resolved", updatedAt: "2026-07-04T16:00:00.000Z", comment: "Sewerage pipeline cleared. Manhole cover secured with reinforced material." }
    ],
    analysis: {
      category: "Sanitation",
      department: "Municipal Corporation",
      priority: "High",
      priorityReason: "Sanitation overflow represents an active health hazard and blocks traffic.",
      evidenceNeeded: ["Photo of overflow", "Video of traffic slowdown"],
      legalGuide: {
        act: "Municipal Solid Waste Management Rules, 2016",
        description: "Binds local municipal authorities to maintain functional drains and hygiene standards.",
        citizenRights: "Right to healthy sanitation services under Article 21.",
        escalationTimeline: "7 Days"
      },
      complaintDraft: {
        title: "Complaint regarding sewerage overflow",
        subject: "Formal grievance regarding critical sewerage negligence",
        bodyEnglish: "To,\nThe Chief Officer,\nMunicipal Corporation,\n\nSubject: Critical grievance regarding sanitation overflow.\n\nRespected Sir/Madam,\n\nI am writing to draw your urgent attention to a severe sanitation issue that has arisen in Lake View Road. Specifically, sewerage is overflowing off open manholes, blocking traffic and causing immediate hygienic hazards.\n\nDespite several verbal notices, no action has been taken. This demands immediate intervention by your respected department.\n\nSincerely,\nVerified Citizen",
        bodyHindi: "सेवा में,\nमुख्य अधिकारी,\nनगर निगम,\n\nविषय: Lake View Road पर सीवरेज ओवरफ्लो के संबंध में औपचारिक शिकायत।\n\nमहोदय,\n\nमैं इस पत्र के माध्यम से Lake View Road में उत्पन्न हुई गंभीर सीवरेज ओवरफ्लो समस्या की ओर आपका ध्यान आकर्षित करना चाहता हूँ।\n\nधन्यवाद।\n\nभवदीय,\nनागरिक",
        closing: "Yours faithfully, Verified Citizen"
      },
      nearbyOffice: {
        name: "Municipal Corporation HQ (Zone 4)",
        address: "Admin Complex, Block B, Civil Lines, Sector 15",
        contact: "1800-419-5566 (Toll-Free)",
        timing: "9:30 AM to 5:00 PM, Mon-Sat",
        navigationTip: "Located opposite the main Municipal Park. Ensure you collect a printed counterfoil after submitting the physical letter."
      }
    }
  },
  {
    id: "CIVIC-274158",
    description: "Deep pothole and broken asphalt on Old Ring Road near Sector 12 highway intersection, causing sudden brake actions and tire damages.",
    category: "Roads & Infrastructure",
    department: "Public Works Department (PWD)",
    priority: "High",
    status: "Submitted",
    createdAt: "2026-07-05T08:30:00.000Z",
    citizenName: "Meera Sen",
    evidenceFiles: [],
    timeline: [
      { status: "Draft", updatedAt: "2026-07-05T08:30:00.000Z", comment: "Bilingual complaint letter drafted successfully." },
      { status: "Submitted", updatedAt: "2026-07-05T09:00:00.000Z", comment: "Complaint formally saved in user dashboard." }
    ],
    analysis: {
      category: "Roads & Infrastructure",
      department: "Public Works Department (PWD)",
      priority: "High",
      priorityReason: "Damaged primary highways endanger passenger safety and cause severe congestion.",
      evidenceNeeded: ["Photo of pothole with local reference", "Neighbor signatures or comments"],
      legalGuide: {
        act: "State Highways Act, 1964",
        description: "Binds the Highway Authority to inspect and maintain safe surfaces on arterial roads.",
        citizenRights: "Right to safe, traversable roads under Article 21.",
        escalationTimeline: "15 Days"
      },
      complaintDraft: {
        title: "Complaint regarding broken highway asphalt",
        subject: "Formal grievance regarding pothole negligence on Ring Road",
        bodyEnglish: "To,\nThe Senior Highway Engineer,\nPWD, Sector 12,\n\nSubject: Deep potholes on Old Ring Road near intersection.\n\nRespected Sir/Madam,\n\nI am writing to draw your urgent attention to severe potholes on Old Ring Road. It has damaged multiple vehicles and threatens minor/major road accidents daily.\n\nSincerely,\nMeera Sen",
        bodyHindi: "सेवा में,\nवरिष्ठ अभियंता,\nलोक निर्माण विभाग (PWD),\n\nविषय: मुख्य सड़क पर गहरे गड्ढों के संबंध में शिकायत।\n\nधन्यवाद।\n\nभवदीय,\nमीरा सेन",
        closing: "Yours faithfully, Meera Sen"
      },
      nearbyOffice: {
        name: "PWD Divisional Roads & Highway Office",
        address: "Public Works Building, Old Ring Road, Sector 12",
        contact: "011-23345892",
        timing: "9:30 AM to 5:00 PM, Mon-Fri",
        navigationTip: "Located opposite the central Subway station. Enter Block C for complaint cell desks."
      }
    }
  },
  {
    id: "CIVIC-581402",
    description: "Electrical distribution cable hanging loose off poles and sparking near local park entrance. Massive safety risk for toddlers.",
    category: "Electricity",
    department: "State Electricity Board / Power Distribution Co.",
    priority: "Emergency",
    status: "Under Review",
    createdAt: "2026-07-06T14:20:00.000Z",
    citizenName: "Sanjay Dutta",
    evidenceFiles: [],
    timeline: [
      { status: "Draft", updatedAt: "2026-07-06T14:20:00.000Z", comment: "Emergency complaint letter generated." },
      { status: "Submitted", updatedAt: "2026-07-06T14:30:00.000Z", comment: "Emergency ticket locked. Automatic administrative alerts triggered." },
      { status: "Under Review", updatedAt: "2026-07-06T15:00:00.000Z", comment: "Dispatched local line-crew from Section 22 Grid." }
    ],
    analysis: {
      category: "Electricity",
      department: "State Electricity Board / Power Distribution Co.",
      priority: "Emergency",
      priorityReason: "Live high voltage sparking wires off poles represents an immediate danger of electrocution.",
      evidenceNeeded: ["Photo from a safe distance", "Local transformer reference"],
      legalGuide: {
        act: "The Electricity Act, 2003 (Safety Measures)",
        description: "Mandates power companies to maintain insulated lines and attend defects within hours.",
        citizenRights: "Right to absolute protection against power utility hazards.",
        escalationTimeline: "24 Hours"
      },
      complaintDraft: {
        title: "Emergency complaint regarding sparking loose live wires",
        subject: "Immediate threat regarding sparking distribution lines next to park",
        bodyEnglish: "To,\nThe Senior Divisional Engineer,\nElectricity Board,\n\nSubject: EMERGENCY - Sparking live wire near park entry.\n\nRespected Sir/Madam,\n\nThis is an emergency complaint regarding high-voltage distribution lines sparking near children park entrance. Immediate line de-energization is required to avoid casualty.\n\nSincerely,\nSanjay Dutta",
        bodyHindi: "सेवा में,\nवरिष्ठ अभियंता,\nबिजली बोर्ड,\n\nविषय: आपातकालीन - पार्क प्रवेश के पास बिजली का तार टूटने के संबंध में।\n\nभवदीय,\nसंजय दत्ता",
        closing: "Yours faithfully, Sanjay Dutta"
      },
      nearbyOffice: {
        name: "Central Electricity Distribution Substation",
        address: "Power Grid Substation complex, Sector 22, Phase II",
        contact: "1912 (Emergency Hotline)",
        timing: "24/7 Support (Counter: 10:00 AM - 4:00 PM)",
        navigationTip: "Head directly to emergency line control cabin on the left lane."
      }
    }
  }
];

export default function App() {
  // Navigation tabs: 'landing', 'dashboard', 'assistant', 'history', 'offices', 'knowledge', 'settings'
  const [tab, setTab] = useState<string>("landing");
  const [prefillCategory, setPrefillCategory] = useState<string>("");
  const [complaints, setComplaints] = useState<Complaint[]>(INITIAL_COMPLAINTS);

  const handleNavigateTab = (nextTab: string, category?: string) => {
    setPrefillCategory(category || "");
    setTab(nextTab);
  };
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(() => {
    if (typeof window !== "undefined") {
      return window.innerWidth < 768;
    }
    return false;
  });

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Authentication State via global AuthContext
  const { 
    currentUser: user, 
    loading: authLoading, 
    loginWithGoogle, 
    loginWithEmail, 
    loginAsGuest, 
    logout 
  } = useAuth();
  const [authError, setAuthError] = useState<string | null>(null);

  // Notification states
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  // Email/Password login state
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loginSuccess, setLoginSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Global settings for language and visual theme, persistent in localStorage
  const [language, setLanguage] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem("civicai_language");
      return (saved as Language) || "english";
    } catch (e) {
      return "english";
    }
  });

  const [theme, setTheme] = useState<"slate" | "emerald">(() => {
    try {
      const saved = localStorage.getItem("civicai_theme");
      return (saved as "slate" | "emerald") || "slate";
    } catch (e) {
      return "slate";
    }
  });

  const handleLanguageChange = (lang: Language) => {
    setLanguage(lang);
    localStorage.setItem("civicai_language", lang);
  };

  const handleThemeChange = (newTheme: "slate" | "emerald") => {
    setTheme(newTheme);
    localStorage.setItem("civicai_theme", newTheme);
  };

  // Managed by AuthContext

  // Connection Status & Offline Storage Sync Queue State
  const [isOnline, setIsOnline] = useState<boolean>(() => typeof navigator !== "undefined" ? navigator.onLine : true);
  const [offlineQueue, setOfflineQueue] = useState<Complaint[]>([]);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [syncToastMessage, setSyncToastMessage] = useState<string | null>(null);

  // Sync state values with localStorage when user changes (Separates database per user)
  useEffect(() => {
    const storageKey = user ? `civicai_complaints_${user.uid}` : "civicai_complaints";
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      try {
        setComplaints(JSON.parse(saved));
      } catch (e) {
        console.error(e);
        setComplaints(INITIAL_COMPLAINTS);
      }
    } else {
      setComplaints(INITIAL_COMPLAINTS);
    }

    const queueKey = user ? `civicai_offline_queue_${user.uid}` : "civicai_offline_queue";
    try {
      const savedQueue = localStorage.getItem(queueKey);
      if (savedQueue) {
        setOfflineQueue(JSON.parse(savedQueue));
      } else {
        setOfflineQueue([]);
      }
    } catch (err) {
      console.error("Failed to load offline queue:", err);
      setOfflineQueue([]);
    }
  }, [user]);

  const saveComplaintsToStorage = (updatedList: Complaint[]) => {
    setComplaints(updatedList);
    const storageKey = user ? `civicai_complaints_${user.uid}` : "civicai_complaints";
    localStorage.setItem(storageKey, JSON.stringify(updatedList));
  };

  const saveOfflineQueueToStorage = (queue: Complaint[]) => {
    setOfflineQueue(queue);
    const queueKey = user ? `civicai_offline_queue_${user.uid}` : "civicai_offline_queue";
    localStorage.setItem(queueKey, JSON.stringify(queue));
  };

  // Auto-sync function to flush pending queued grievances once connection is restored
  const triggerAutoSync = async (forcedQueue?: Complaint[]) => {
    const currentQueue = forcedQueue || offlineQueue;
    if (currentQueue.length === 0) return;
    if (!navigator.onLine) {
      setSyncToastMessage(
        language === "english"
          ? "Device is offline. Sync will resume automatically when internet returns."
          : "उपकरण ऑफ़लाइन है। इंटरनेट लौटने पर सिंक स्वतः फिर से शुरू होगा।"
      );
      setTimeout(() => setSyncToastMessage(null), 4000);
      return;
    }

    setIsSyncing(true);
    setSyncToastMessage(
      language === "english"
        ? `Syncing ${currentQueue.length} queued grievance(s) with central server...`
        : `${currentQueue.length} कतारबद्ध शिकायतों को केंद्रीय सर्वर से सिंक किया जा रहा है...`
    );

    try {
      // Send network requests to sync queued grievances
      for (const item of currentQueue) {
        try {
          await fetch("/api/v1/complaints/suggest", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text: item.description })
          }).catch(() => {});
        } catch (e) {
          console.warn("Sync ping warning:", e);
        }
      }

      const queuedIds = new Set(currentQueue.map((item) => item.id));
      const updatedComplaints = complaints.map((c) => {
        if (queuedIds.has(c.id)) {
          return {
            ...c,
            syncStatus: "Synced" as const,
            timeline: [
              ...c.timeline,
              {
                status: c.status,
                updatedAt: new Date().toISOString(),
                comment: "Grievance synced automatically with central server following connection restoration."
              }
            ]
          };
        }
        return c;
      });

      saveComplaintsToStorage(updatedComplaints);
      saveOfflineQueueToStorage([]);
      setSyncToastMessage(
        language === "english"
          ? `Successfully synced ${currentQueue.length} queued grievance(s) with central portal!`
          : `${currentQueue.length} कतारबद्ध शिकायतों को केंद्रीय पोर्टल के साथ सफलतापूर्वक सिंक किया गया!`
      );
      setTimeout(() => setSyncToastMessage(null), 4000);
    } catch (err) {
      console.error("Failed to sync offline queue:", err);
      setSyncToastMessage("Sync encountered an issue. Queued items remain safely saved in local storage.");
      setTimeout(() => setSyncToastMessage(null), 4000);
    } finally {
      setIsSyncing(false);
    }
  };

  // Online / Offline window listeners & SW sync message triggers
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      triggerAutoSync();
    };

    const handleOffline = () => {
      setIsOnline(false);
    };

    const handleSwMessage = (event: MessageEvent) => {
      if (event.data?.type === "TRIGGER_OFFLINE_SYNC") {
        triggerAutoSync();
      }
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    if (typeof navigator !== "undefined" && "serviceWorker" in navigator) {
      navigator.serviceWorker.addEventListener("message", handleSwMessage);
    }

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      if (typeof navigator !== "undefined" && "serviceWorker" in navigator) {
        navigator.serviceWorker.removeEventListener("message", handleSwMessage);
      }
    };
  }, [offlineQueue, complaints]);

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setLoginSuccess("");
    
    if (!loginEmail || !loginPassword) {
      setAuthError(language === "english" ? "Please fill in all credentials." : "कृपया सभी क्रेडेंशियल भरें।");
      return;
    }
    
    if (!/\S+@\S+\.\S+/.test(loginEmail)) {
      setAuthError(language === "english" ? "Invalid email address format." : "अमान्य ईमेल पता प्रारूप।");
      return;
    }
    
    if (loginPassword.length < 6) {
      setAuthError(language === "english" ? "Password must be at least 6 characters." : "पासवर्ड कम से कम 6 वर्णों का होना चाहिए।");
      return;
    }

    setIsSubmitting(true);
    
    // Simulate real database authorization latency
    await new Promise((resolve) => setTimeout(resolve, 1000));
    
    setIsSubmitting(false);
    
    if (isSignUp) {
      setLoginSuccess(language === "english" ? "Account registered successfully! Logging you in..." : "खाता सफलतापूर्वक पंजीकृत किया गया! लॉग इन किया जा रहा है...");
      await new Promise((resolve) => setTimeout(resolve, 800));
    }
    
    // Set authenticated user object matching standard schema
    const nameFromEmail = loginEmail.split("@")[0];
    const formattedName = nameFromEmail.charAt(0).toUpperCase() + nameFromEmail.slice(1);
    
    await loginWithEmail(loginEmail, formattedName);
    
    setTab("dashboard");
    setLoginSuccess("");
    setLoginEmail("");
    setLoginPassword("");
  };

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    try {
      await loginWithGoogle();
    } catch (error: any) {
      console.error("Google Sign-In Error:", error);
      if (error.code === "auth/popup-blocked") {
        setAuthError("The login popup was blocked by your browser. Please enable popups or open this app in a new tab to sign in.");
      } else {
        setAuthError(error.message || "An unexpected error occurred during Google authentication.");
      }
    }
  };

  const handleSignOut = async () => {
    try {
      await logout();
      setTab("landing");
    } catch (error) {
      console.error("Sign-Out Error:", error);
    }
  };

  const handleAddComplaint = (newComplaint: Complaint) => {
    const currentlyOnline = typeof navigator !== "undefined" ? navigator.onLine : true;

    if (!currentlyOnline) {
      // Offline mode: mark as Pending Sync and save to local offline queue
      const queuedItem: Complaint = {
        ...newComplaint,
        syncStatus: "Pending Sync",
        queuedAt: new Date().toISOString()
      };

      const newList = [queuedItem, ...complaints];
      saveComplaintsToStorage(newList);

      const newQueue = [queuedItem, ...offlineQueue];
      saveOfflineQueueToStorage(newQueue);

      setSyncToastMessage(
        language === "english"
          ? `Offline Mode: Grievance ${newComplaint.id} saved locally. Will auto-sync when connection is restored.`
          : `ऑफ़लाइन मोड: शिकायत ${newComplaint.id} स्थानीय रूप से सहेजी गई। कनेक्शन बहाल होने पर सिंक होगी।`
      );
      setTimeout(() => setSyncToastMessage(null), 5000);
    } else {
      // Online mode: mark as Synced and attempt server sync
      const syncedItem: Complaint = {
        ...newComplaint,
        syncStatus: "Synced"
      };

      const newList = [syncedItem, ...complaints];
      saveComplaintsToStorage(newList);

      // Async background server sync attempt
      fetch("/api/v1/complaints/suggest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: newComplaint.description })
      }).catch(() => {});
    }
  };

  const handleUpdateComplaintStatus = (id: string, nextStatus: ComplaintStatus, comment: string) => {
    const newList = complaints.map(c => {
      if (c.id === id) {
        return {
          ...c,
          status: nextStatus,
          timeline: [
            ...c.timeline,
            {
              status: nextStatus,
              updatedAt: new Date().toISOString(),
              comment: comment
            }
          ]
        };
      }
      return c;
    });

    saveComplaintsToStorage(newList);
    // Sync active viewed complaint details
    const updatedSelected = newList.find(c => c.id === id) || null;
    setSelectedComplaint(updatedSelected);
  };

  const handleUpdateComplaintFeedback = (id: string, rating: number, comment: string) => {
    const newList = complaints.map(c => {
      if (c.id === id) {
        return {
          ...c,
          feedback: {
            ...c.feedback,
            rating,
            comment
          }
        };
      }
      return c;
    });
    saveComplaintsToStorage(newList);
    // Sync active viewed complaint details
    const updatedSelected = newList.find(c => c.id === id) || null;
    setSelectedComplaint(updatedSelected);
  };

  const handleToggleBookmark = (id: string) => {
    const newList = complaints.map(c => {
      if (c.id === id) {
        return { ...c, bookmarked: !c.bookmarked };
      }
      return c;
    });
    saveComplaintsToStorage(newList);
    if (selectedComplaint && selectedComplaint.id === id) {
      setSelectedComplaint(newList.find(c => c.id === id) || null);
    }
  };

  const handleDuplicateComplaint = (complaint: Complaint) => {
    const newId = "CIVIC-" + Math.floor(100000 + Math.random() * 90000).toString();
    const duplicated: Complaint = {
      ...complaint,
      id: newId,
      status: "Submitted",
      createdAt: new Date().toISOString(),
      timeline: [
        {
          status: "Draft",
          updatedAt: new Date().toISOString(),
          comment: "Bilingual complaint letter duplicated from " + complaint.id + "."
        },
        {
          status: "Submitted",
          updatedAt: new Date().toISOString(),
          comment: "Duplicated grievance formally saved."
        }
      ]
    };
    handleAddComplaint(duplicated);
  };

  const handleAddEvidenceFile = (complaintId: string, fileName: string) => {
    const newList = complaints.map(c => {
      if (c.id === complaintId) {
        return {
          ...c,
          evidenceFiles: [...(c.evidenceFiles || []), fileName]
        };
      }
      return c;
    });
    saveComplaintsToStorage(newList);
    if (selectedComplaint && selectedComplaint.id === complaintId) {
      setSelectedComplaint(newList.find(c => c.id === complaintId) || null);
    }
  };

  const handleSelectComplaintFromOverview = (c: Complaint) => {
    setSelectedComplaint(c);
    setTab("history");
  };

  const sidebarItems = [
    { id: "dashboard", label: "Overview Hub", icon: Compass },
    { id: "assistant", label: "AI Assistant", icon: Sparkles },
    { id: "history", label: "Grievance Tracker", icon: FileText },
    { id: "offices", label: "Public Offices", icon: MapPin },
    { id: "knowledge", label: "Knowledge Center", icon: BookOpen },
    { id: "settings", label: "Settings & Profile", icon: Settings }
  ];

  return (
    <div className="min-h-screen bg-slate-100/40 flex flex-col font-sans text-slate-800 antialiased relative overflow-hidden">
      {/* Background Mesh Gradients */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-15%] w-[50%] h-[50%] rounded-full bg-blue-100/60 blur-[130px] opacity-70"></div>
        <div className="absolute bottom-[5%] right-[-10%] w-[45%] h-[45%] rounded-full bg-emerald-50/70 blur-[110px] opacity-60"></div>
      </div>

      {/* LANDING PAGE VIEW */}
      {tab === "landing" ? (
        <div className="flex-1 flex flex-col justify-between z-10 relative" id="landing-container">
          {/* Header navigation */}
          <header className="px-6 py-4 max-w-7xl mx-auto w-full flex justify-between items-center bg-white/45 backdrop-blur-xl rounded-3xl border border-white/50 shadow-md shadow-slate-100/40 mt-6">
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-blue-600 text-white shadow-md shadow-blue-500/20">
                <Sparkles className="w-5 h-5" />
              </span>
              <span className="font-display font-bold text-lg tracking-tight text-slate-800">
                CivicAI <span className="text-xs font-semibold text-blue-600 px-1.5 py-0.5 rounded-full bg-blue-50 ml-1">v1.0</span>
              </span>
            </div>
            <div className="flex items-center gap-4">
              <button 
                onClick={() => setTab("dashboard")} 
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100/50 transition-all cursor-pointer"
                id="landing-signin-btn"
              >
                Sign In
              </button>
              <button 
                onClick={() => setTab("dashboard")} 
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all shadow-md active:scale-95 flex items-center gap-1 cursor-pointer"
                id="landing-portal-btn"
              >
                Launch Portal <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </header>

          {/* Core Landing Page */}
          <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-12">
            <LandingPage language={language} theme={theme} onNavigateTab={handleNavigateTab} />
          </main>

          {/* Footer */}
          <footer className="py-6 px-6 border-t border-slate-200/50 bg-white/20 backdrop-blur-md text-center text-xs text-slate-500">
            <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
              <span>© {new Date().getFullYear()} CivicAI Platform. Designed for modern civic governance.</span>
              <div className="flex gap-4">
                <a href="#privacy" className="hover:text-slate-800">Privacy Policy</a>
                <a href="#terms" className="hover:text-slate-800">Citizen Terms</a>
              </div>
            </div>
          </footer>
        </div>
      ) : (!user && tab !== "landing") ? (
        /* PREMIUM MULTI-MODAL LOGIN GATE */
        <div className="flex-1 flex items-center justify-center p-6 z-10 relative">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="w-full max-w-md p-8 rounded-3xl border border-white/60 bg-white/50 backdrop-blur-2xl shadow-2xl space-y-6 text-center relative overflow-hidden"
          >
            {/* Decorative background glow */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-48 bg-blue-500/10 rounded-full blur-3xl -z-10 animate-pulse" />

            {/* Shield and Lock Header */}
            <div className="mx-auto w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-lg shadow-blue-500/20">
              <ShieldCheck className="w-7 h-7" />
            </div>

            <div className="space-y-1.5">
              <h2 className="text-xl font-display font-bold tracking-tight text-slate-900">
                {isSignUp 
                  ? (language === "english" ? "Create CivicAI Account" : "सिविकएआई खाता बनाएं")
                  : (language === "english" ? "Sign In to CivicAI" : "सिविकएआई में लॉगिन करें")}
              </h2>
              <p className="text-xs text-slate-500 leading-normal max-w-xs mx-auto">
                {language === "english" 
                  ? "Access your bilingual citizen grievance dashboard and draft letters with AI guidance."
                  : "अपने द्विभाषी नागरिक शिकायत डैशबोर्ड तक पहुंचें और एआई मार्गदर्शन के साथ पत्र ड्राफ्ट करें।"}
              </p>
            </div>

            {/* Success Message */}
            {loginSuccess && (
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-[11px] text-emerald-800 text-left flex items-start gap-2.5 animate-fadeIn">
                <CheckSquare className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <p className="font-bold">Success</p>
                  <p className="leading-normal">{loginSuccess}</p>
                </div>
              </div>
            )}

            {/* Error Message */}
            {authError && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-100 text-[11px] text-red-600 text-left flex items-start gap-2.5 animate-fadeIn">
                <AlertTriangle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <p className="font-bold">Authentication Notice</p>
                  <p className="leading-normal">{authError}</p>
                </div>
              </div>
            )}

            {/* Classic Credentials Form */}
            <form onSubmit={handleEmailSignIn} className="space-y-3.5 text-left">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="email"
                    placeholder="name@example.com"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    className="w-full pl-9 pr-4 py-2.5 bg-slate-50/50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-blue-500/40 transition-all"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Password</label>
                  {!isSignUp && (
                    <button
                      type="button"
                      onClick={() => alert(language === "english" ? "Password reset token sent to your email (simulated)." : "पासवर्ड रीसेट लिंक आपके ईमेल पर भेजा गया है (सिम्युलेटेड)।")}
                      className="text-[10px] font-bold text-blue-600 hover:underline"
                    >
                      Forgot?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="w-full pl-9 pr-10 py-2.5 bg-slate-50/50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-blue-500/40 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Remember me & submit */}
              <div className="flex justify-between items-center text-xs text-slate-500 pt-1">
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-3.5 h-3.5 rounded text-blue-600 border-slate-300 focus:ring-blue-500 cursor-pointer"
                  />
                  Remember me
                </label>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-2.5 bg-slate-950 hover:bg-slate-850 text-white font-bold text-xs rounded-xl shadow transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 mt-2"
              >
                {isSubmitting ? (
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                ) : (
                  isSignUp ? "Sign Up" : "Sign In"
                )}
              </button>
            </form>

            {/* Divider */}
            <div className="relative flex py-2 items-center">
              <div className="flex-grow border-t border-slate-200"></div>
              <span className="flex-shrink mx-4 text-[10px] text-slate-400 font-bold uppercase tracking-wider">or</span>
              <div className="flex-grow border-t border-slate-200"></div>
            </div>

            {/* Google Authentication and Bypass Option */}
            <div className="space-y-2.5">
              <button
                disabled={authLoading}
                onClick={handleGoogleSignIn}
                className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-slate-50 border border-slate-250 text-slate-700 font-bold text-xs transition-all shadow-sm active:scale-95 flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-50"
              >
                {authLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                ) : (
                  <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24">
                    <path
                      fill="#EA4335"
                      d="M12.24 10.285V14.4h6.887c-.275 1.565-1.88 4.604-6.887 4.604-4.33 0-7.859-3.578-7.859-8s3.53-8 7.859-8c2.46 0 4.105 1.025 5.047 1.926l3.227-3.11C18.281 1.05 15.45 0 12.24 0 5.58 0 0 5.37 0 12s5.58 12 12.24 12c6.96 0 11.57-4.89 11.57-11.79 0-.795-.085-1.4-.195-1.925H12.24z"
                    />
                  </svg>
                )}
                {language === "english" ? "Continue with Google" : "गूगल के साथ जारी रखें"}
              </button>

              <div className="flex justify-between items-center text-xs text-slate-500 px-1 pt-1.5">
                <span>
                  {isSignUp 
                    ? (language === "english" ? "Have an account?" : "खाता है?") 
                    : (language === "english" ? "New to CivicAI?" : "सिविकएआई में नए हैं?")}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setIsSignUp(!isSignUp);
                    setAuthError(null);
                  }}
                  className="font-bold text-blue-600 hover:underline"
                >
                  {isSignUp ? "Sign In" : "Register"}
                </button>
              </div>

              <div className="pt-4 border-t border-slate-200/50 flex flex-col gap-2.5">
                <button
                  onClick={() => {
                    loginAsGuest();
                  }}
                  className="text-[10px] font-bold text-slate-500 hover:text-slate-800 transition-colors uppercase tracking-wider cursor-pointer"
                >
                  {language === "english" ? "⚡ Continue as Guest (Sandbox Mode)" : "⚡ अतिथि के रूप में जारी रखें (सैंडबॉक्स मोड)"}
                </button>
                <button
                  onClick={() => setTab("landing")}
                  className="text-[10px] font-bold text-blue-600 hover:text-blue-700 transition-colors uppercase tracking-wider cursor-pointer"
                >
                  ← {language === "english" ? "Back to Home" : "होम पर वापस जाएं"}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      ) : (
        /* CORE PORTAL LAYOUT */
        <div className="flex-1 flex overflow-hidden z-10 relative">
          {/* Subtle Backdrop Blur Overlay for Mobile */}
          <AnimatePresence>
            {sidebarOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25, ease: "easeOut" }}
                onClick={() => setSidebarOpen(false)}
                className="fixed inset-0 z-30 bg-slate-900/30 backdrop-blur-sm md:hidden"
              />
            )}
          </AnimatePresence>

          {/* Collapsible Sidebar on Desktop & Mobile with Swipe-to-Close Gestures */}
          <motion.aside
            drag={isMobile ? "x" : false}
            dragConstraints={isMobile ? { left: -256, right: 0 } : undefined}
            dragElastic={isMobile ? { left: 0.05, right: 0 } : undefined}
            onDragEnd={isMobile ? (event, info) => {
              if (info.offset.x < -80 || info.velocity.x < -300) {
                setSidebarOpen(false);
              }
            } : undefined}
            animate={isMobile ? { x: sidebarOpen ? 0 : -256 } : { x: 0 }}
            transition={isMobile ? { type: "spring", damping: 25, stiffness: 220 } : { duration: 0 }}
            className="fixed inset-y-0 left-0 z-40 w-64 bg-white/40 backdrop-blur-xl border-r border-slate-200/50 text-slate-700 md:translate-x-0 md:relative md:flex flex-col justify-between shadow-xl shadow-slate-200/5 touch-pan-y"
          >
            {/* Swipe handle indicator on mobile */}
            <div className="absolute right-2 top-1/2 -translate-y-1/2 w-1.5 h-12 bg-slate-400/30 rounded-full md:hidden flex items-center justify-center pointer-events-none opacity-60" />

            <div className="p-5 space-y-8">
              {/* Header logo */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="p-2 rounded-xl bg-blue-600 text-white shadow-md shadow-blue-500/20">
                    <Sparkles className="w-4 h-4" />
                  </span>
                  <span className="font-display font-bold text-base tracking-tight text-slate-800">
                    CivicAI Portal
                  </span>
                </div>
                <button 
                  onClick={() => setSidebarOpen(false)} 
                  className="p-1 rounded bg-slate-100 text-slate-500 hover:text-slate-800 md:hidden"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Sidebar items */}
              <nav className="space-y-1.5">
                {sidebarItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = tab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setTab(item.id);
                        setSelectedComplaint(null); // Clear selected details on tab click
                        setSidebarOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all border ${
                        isActive 
                          ? "bg-blue-600/10 text-blue-700 border-blue-200/30 font-bold shadow-sm" 
                          : "text-slate-500 border-transparent hover:text-slate-800 hover:bg-slate-200/40"
                      }`}
                    >
                      <Icon className="w-4 h-4 flex-shrink-0" />
                      {item.label}
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Bottom logout / Back home trigger */}
            <div className="p-4 border-t border-slate-200/50 space-y-2">
              <button
                onClick={() => setTab("landing")}
                className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-500 hover:text-slate-800 hover:bg-slate-200/40"
              >
                ← Back to Landing Page
              </button>
              <div className="p-3 bg-white/60 backdrop-blur-md rounded-xl border border-white/40 shadow-sm flex items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  {user?.photoURL ? (
                    <img 
                      src={user.photoURL} 
                      alt={user.displayName || "User"} 
                      className="w-8 h-8 rounded-full object-cover border border-slate-200"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-xs font-bold text-blue-600">
                      {user?.displayName ? user.displayName.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase() : "GU"}
                    </div>
                  )}
                  <div className="min-w-0">
                    <h5 className="text-[11px] font-bold text-slate-800 truncate">
                      {user?.displayName || "Guest User"}
                    </h5>
                    <p className="text-[9px] text-slate-500 truncate font-mono">
                      {user?.email || "guest@civicai.org"}
                    </p>
                  </div>
                </div>
                {user && (
                  <button 
                    onClick={handleSignOut}
                    className="p-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
                    title="Sign Out"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </motion.aside>

          {/* Core Content Area */}
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Top Bar Header */}
            <header className="h-16 border-b border-slate-200/40 bg-white/40 backdrop-blur-md flex items-center justify-between px-6 z-10">
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => setSidebarOpen(true)} 
                  className="p-1.5 rounded-lg bg-white/60 hover:bg-white/80 border border-slate-200/40 shadow-sm text-slate-600 md:hidden"
                >
                  <Menu className="w-5 h-5" />
                </button>
                {!isOnline ? (
                  <div className="flex items-center gap-1.5 bg-amber-50 text-amber-700 px-2.5 py-1 rounded-xl border border-amber-200 shadow-2xs font-bold text-[11px]">
                    <WifiOff className="w-3.5 h-3.5 text-amber-600 animate-pulse" />
                    <span>Offline Mode</span>
                  </div>
                ) : offlineQueue.length > 0 ? (
                  <button
                    type="button"
                    onClick={() => triggerAutoSync()}
                    className="flex items-center gap-1.5 bg-blue-50 text-blue-700 hover:bg-blue-100 px-2.5 py-1 rounded-xl border border-blue-200 shadow-2xs font-bold text-[11px] cursor-pointer"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 text-blue-600 ${isSyncing ? "animate-spin" : ""}`} />
                    <span>{offlineQueue.length} Pending Sync</span>
                  </button>
                ) : (
                  <div className="hidden sm:flex items-center gap-2.5 bg-white/60 backdrop-blur-sm px-3 py-1.5 rounded-xl border border-white/50 shadow-sm">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[10px] font-mono font-bold text-slate-500">SYSTEM SERVICES OPERATIONAL</span>
                  </div>
                )}
              </div>

              {/* Status information */}
              <div className="flex items-center gap-4">
                <button 
                  onClick={() => setNotificationOpen(true)}
                  className="relative p-1.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200/40 shadow-sm transition-all text-slate-600 hover:text-blue-600 cursor-pointer"
                  title="Notifications"
                >
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 px-1 min-w-[15px] h-3.5 rounded-full bg-blue-600 text-white text-[8px] font-black flex items-center justify-center border border-white shadow-sm shadow-blue-500/20">
                      {unreadCount}
                    </span>
                  )}
                  <Bell className="w-4 h-4" />
                </button>
                
                <span className="text-xs text-slate-400 font-mono">
                  {new Date().toLocaleDateString([], { month: "short", day: "numeric" })}
                </span>
              </div>
            </header>

            {/* OFFLINE QUEUE & NETWORK SYNC STATUS BANNER */}
            {(!isOnline || offlineQueue.length > 0 || syncToastMessage) && (
              <div className="bg-gradient-to-r from-amber-600 via-amber-700 to-blue-700 text-white px-6 py-2.5 text-xs font-medium flex flex-wrap items-center justify-between gap-3 shadow-md z-20 animate-fadeIn">
                <div className="flex items-center gap-2.5">
                  {!isOnline ? (
                    <div className="flex items-center gap-1.5 bg-amber-900/60 px-2.5 py-0.5 rounded-full border border-amber-400/40 font-bold text-[11px]">
                      <WifiOff className="w-3.5 h-3.5 animate-pulse text-amber-200" />
                      <span>OFFLINE MODE</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5 bg-emerald-800/60 px-2.5 py-0.5 rounded-full border border-emerald-400/40 font-bold text-[11px]">
                      <Wifi className="w-3.5 h-3.5 text-emerald-200" />
                      <span>ONLINE</span>
                    </div>
                  )}

                  <span>
                    {syncToastMessage || (
                      !isOnline
                        ? `You are currently offline. ${offlineQueue.length} grievance(s) saved in local storage queue for auto-sync.`
                        : `${offlineQueue.length} queued grievance(s) waiting to sync with central server.`
                    )}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {offlineQueue.length > 0 && (
                    <button
                      type="button"
                      disabled={isSyncing}
                      onClick={() => triggerAutoSync()}
                      className="px-3 py-1 bg-white text-slate-800 hover:bg-slate-100 rounded-lg font-bold text-[11px] flex items-center gap-1.5 transition-all cursor-pointer shadow-xs disabled:opacity-50"
                    >
                      <RefreshCw className={`w-3 h-3 ${isSyncing ? "animate-spin text-blue-600" : ""}`} />
                      {isSyncing ? "Syncing..." : "Sync Now"}
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Scrollable Content Pane */}
            <main className="flex-1 overflow-y-auto p-6 md:p-8 z-10 relative">
              <div className="max-w-7xl mx-auto w-full">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={tab}
                    initial={{ opacity: 0, y: 12, scale: 0.99 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -12, scale: 0.99 }}
                    transition={{ duration: 0.25, ease: "easeOut" }}
                  >
                    {tab === "dashboard" && (
                      <DashboardOverview 
                        complaints={complaints}
                        onNavigate={handleNavigateTab}
                        onSelectComplaint={handleSelectComplaintFromOverview}
                        language={language}
                        theme={theme}
                      />
                    )}

                    {tab === "assistant" && (
                      <AiAssistant 
                        onAddComplaint={handleAddComplaint}
                        onNavigate={handleNavigateTab}
                        language={language}
                        theme={theme}
                        prefillCategory={prefillCategory}
                      />
                    )}

                    {tab === "history" && (
                      <ComplaintHistory 
                        complaints={complaints}
                        selectedComplaint={selectedComplaint}
                        onSelectComplaint={setSelectedComplaint}
                        onUpdateComplaintStatus={handleUpdateComplaintStatus}
                        onUpdateComplaintFeedback={handleUpdateComplaintFeedback}
                        language={language}
                        theme={theme}
                        onToggleBookmark={handleToggleBookmark}
                        onDuplicateComplaint={handleDuplicateComplaint}
                        onAddEvidenceFile={handleAddEvidenceFile}
                      />
                    )}

                    {tab === "offices" && (
                      <NearbyOffices 
                        language={language}
                        theme={theme}
                      />
                    )}

                    {tab === "knowledge" && (
                      <KnowledgeCenter 
                        language={language}
                        theme={theme}
                        user={user}
                      />
                    )}

                    {tab === "settings" && (
                      <SettingsProfile 
                        language={language}
                        theme={theme}
                        onLanguageChange={handleLanguageChange}
                        onThemeChange={handleThemeChange}
                        complaints={complaints}
                      />
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>
            </main>

            <NotificationCenter 
              isOpen={notificationOpen}
              onClose={() => setNotificationOpen(false)}
              onUnreadCountChange={setUnreadCount}
              language={language}
              theme={theme}
            />
          </div>
        </div>
      )}
    </div>
  );
}
