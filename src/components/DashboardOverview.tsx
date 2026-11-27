import { useState, useEffect } from "react";
import { Complaint, ComplaintStatus } from "../types";
import { useAuth } from "../context/AuthContext";
import { TRANSLATIONS, Language } from "../utils/translations";
import { Html5QrcodeScanner, Html5Qrcode } from "html5-qrcode";
import CivicHeatmapMap from "./CivicHeatmapMap";
import Civic3DGlobe from "./Civic3DGlobe";
import Tilt3DCard from "./Tilt3DCard";
import { 
  CheckCircle2, 
  Clock, 
  FileText, 
  AlertTriangle, 
  ArrowRight, 
  TrendingUp, 
  ChevronRight, 
  Activity,
  Sparkles,
  Building2,
  BarChart2,
  BellRing,
  Award,
  Pin,
  Calendar,
  Zap,
  CheckCircle,
  HelpCircle,
  ShieldAlert,
  X,
  QrCode,
  Camera,
  Upload,
  ExternalLink,
  ShieldCheck,
  Check,
  Copy,
  FilePlus,
  Info,
  MapPin,
  RefreshCw,
  AlertCircle,
  Scan,
  Filter,
  Layers
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  Cell,
  LineChart,
  Line
} from "recharts";

interface CustomTooltipProps {
  active?: boolean;
  payload?: any[];
}

const CustomTooltip = ({ active, payload }: CustomTooltipProps) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-900/95 text-white p-3.5 rounded-2xl border border-slate-800 shadow-xl backdrop-blur-md">
        <p className="text-[10px] uppercase font-mono tracking-wider text-slate-400 font-bold mb-1">
          Department Workload
        </p>
        <p className="text-xs font-semibold text-white mb-0.5">
          {payload[0].payload.name}
        </p>
        <p className="text-xs font-bold text-blue-400 font-mono">
          {payload[0].value} Complaint{payload[0].value !== 1 ? "s" : ""}
        </p>
      </div>
    );
  }
  return null;
};

interface DepartmentDistributionChartProps {
  complaints: Complaint[];
}

function DepartmentDistributionChart({ complaints }: DepartmentDistributionChartProps) {
  // Aggregate complaints by department
  const deptsMap: Record<string, number> = {};
  complaints.forEach(c => {
    const dept = c.department || "Unassigned";
    deptsMap[dept] = (deptsMap[dept] || 0) + 1;
  });

  const data = Object.entries(deptsMap)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);

  const colors = [
    "#2563eb", // blue-600
    "#4f46e5", // indigo-600
    "#7c3aed", // purple-600
    "#059669", // emerald-600
    "#db2777", // pink-600
    "#d97706", // amber-600
    "#0891b2", // cyan-600
  ];

  if (data.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-slate-400 text-xs font-medium">
        No department records found to display.
      </div>
    );
  }

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 10, right: 30, left: 10, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
          <XAxis 
            type="number" 
            stroke="#94a3b8" 
            tick={{ fontSize: 10 }}
            tickLine={false} 
            axisLine={false} 
            allowDecimals={false}
          />
          <YAxis 
            dataKey="name" 
            type="category" 
            stroke="#64748b" 
            tick={{ fontSize: 10 }}
            tickLine={false} 
            axisLine={false}
            width={120}
          />
          <RechartsTooltip content={<CustomTooltip />} cursor={{ fill: '#f8fafc' }} />
          <Bar 
            dataKey="value" 
            radius={[0, 8, 8, 0]}
            barSize={16}
            isAnimationActive={false}
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

interface DashboardOverviewProps {
  language: Language;
  theme: "slate" | "emerald";
  complaints: Complaint[];
  onNavigate: (tab: string, prefillCategory?: string) => void;
  onSelectComplaint: (complaint: Complaint) => void;
}

export default function DashboardOverview({ 
  language,
  theme,
  complaints, 
  onNavigate, 
  onSelectComplaint 
}: DashboardOverviewProps) {
  const t = TRANSLATIONS[language];
  const { currentUser } = useAuth();
  const profileName = currentUser?.displayName || "";
  const profileSector = currentUser?.sector || "Central Civil Lines";
  const [activeEmergencyOpen, setActiveEmergencyOpen] = useState(true);
  const [activeWidgetTab, setActiveWidgetTab] = useState<"categories" | "bottlenecks">("categories");
  const [complaintFilter, setComplaintFilter] = useState<"All" | "Pending" | "Resolved" | "Emergency">("All");

  // --- QR Code Scanner State & Logic ---
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [scanTab, setScanTab] = useState<"camera" | "upload" | "samples">("camera");
  const [scannedPayload, setScannedPayload] = useState<string | null>(null);
  const [scanError, setScanError] = useState<string | null>(null);
  const [isProcessingFile, setIsProcessingFile] = useState(false);

  // Parse QR Payload to check for matching ticket ID or site notice
  const parseScannedQR = (rawText: string) => {
    let ticketId = "";
    let parsedData: any = null;

    if (rawText.includes("verify/")) {
      const parts = rawText.split("verify/");
      ticketId = parts[1] ? parts[1].trim() : "";
    } else if (rawText.startsWith("CIVIC-") || rawText.startsWith("#CIVIC-")) {
      ticketId = rawText.replace("#", "").trim();
    } else {
      try {
        parsedData = JSON.parse(rawText);
        if (parsedData.civicai_ticket) {
          ticketId = parsedData.civicai_ticket;
        }
      } catch (e) {
        // Raw text notice
      }
    }

    const matched = complaints.find(
      (c) => c.id.toLowerCase() === ticketId.toLowerCase() || (ticketId && c.id.includes(ticketId))
    );

    return { rawText, ticketId, matched, parsedData };
  };

  // Live Camera Scanner Lifecycle
  useEffect(() => {
    let html5QrcodeScanner: Html5QrcodeScanner | null = null;
    if (isScannerOpen && scanTab === "camera" && !scannedPayload) {
      const timer = setTimeout(() => {
        try {
          const element = document.getElementById("dashboard-qr-reader");
          if (element) {
            html5QrcodeScanner = new Html5QrcodeScanner(
              "dashboard-qr-reader",
              { 
                fps: 10, 
                qrbox: { width: 220, height: 220 },
                aspectRatio: 1.0,
                showTorchButtonIfSupported: true
              },
              false
            );

            html5QrcodeScanner.render(
              (decodedText) => {
                setScannedPayload(decodedText);
                setScanError(null);
                if (html5QrcodeScanner) {
                  try {
                    html5QrcodeScanner.clear();
                  } catch (e) {
                    // ignore
                  }
                }
              },
              (errorMessage) => {
                // Ignore frame parse errors
              }
            );
          }
        } catch (err: any) {
          console.warn("Camera QR Scanner init error:", err);
          setScanError("Camera access unavailable in preview mode or permission denied. Please use File Upload or Sample Placards.");
        }
      }, 250);

      return () => {
        clearTimeout(timer);
        if (html5QrcodeScanner) {
          try {
            html5QrcodeScanner.clear();
          } catch (e) {
            // ignore
          }
        }
      };
    }
  }, [isScannerOpen, scanTab, scannedPayload]);

  // Image File Scanner Handler
  const handleFileUploadScan = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessingFile(true);
    setScanError(null);

    try {
      const html5Qrcode = new Html5Qrcode("dashboard-file-qr-reader");
      const decodedText = await html5Qrcode.scanFile(file, true);
      setScannedPayload(decodedText);
      try {
        html5Qrcode.clear();
      } catch (e) {
        // ignore
      }
    } catch (err: any) {
      console.warn("QR file scan error:", err);
      setScanError("Could not detect a QR code in the uploaded image. Please try another photo or choose a sample placard.");
    } finally {
      setIsProcessingFile(false);
    }
  };

  // --- AI Insights & Bottlenecks Widget Logic ---
  const hasHistory = complaints.length > 0;
  
  // 1. Category stats calculation (Dynamic from history or high-fidelity district average)
  const categoryStats = (() => {
    if (hasHistory) {
      const counts: Record<string, number> = {};
      complaints.forEach(c => {
        const cat = c.category || "Sanitation";
        counts[cat] = (counts[cat] || 0) + 1;
      });
      return Object.entries(counts)
        .map(([name, value]) => ({
          name,
          value,
          percentage: Math.round((value / complaints.length) * 100)
        }))
        .sort((a, b) => b.value - a.value);
    } else {
      return [
        { name: language === "hindi" ? "स्वच्छता और कचरा" : "Sanitation & Waste", value: 4, percentage: 40 },
        { name: language === "hindi" ? "सड़कें और बुनियादी ढांचा" : "Roads & Infrastructure", value: 3, percentage: 30 },
        { name: language === "hindi" ? "बिजली और बिजली आपूर्ति" : "Electricity & Power", value: 2, percentage: 20 },
        { name: language === "hindi" ? "जल आपूर्ति" : "Water Supply", value: 1, percentage: 10 }
      ];
    }
  })();

  // 2. Departmental bottleneck trends (Dynamic from history or high-fidelity district average)
  const bottleneckStats = (() => {
    if (hasHistory) {
      const depts: Record<string, { pending: number; resolved: number; total: number; escalated: number }> = {};
      complaints.forEach(c => {
        const dept = c.department || "Municipal Sanitation HQ";
        if (!depts[dept]) {
          depts[dept] = { pending: 0, resolved: 0, total: 0, escalated: 0 };
        }
        depts[dept].total++;
        if (c.status === "Resolved") {
          depts[dept].resolved++;
        } else {
          depts[dept].pending++;
          if (c.status === "Escalated" || c.priority === "Emergency" || c.priority === "High") {
            depts[dept].escalated++;
          }
        }
      });

      return Object.entries(depts)
        .map(([name, data]) => {
          const pendingRatio = data.total > 0 ? (data.pending / data.total) : 0;
          const escalatedRatio = data.total > 0 ? (data.escalated / data.total) : 0;
          const score = Math.round((pendingRatio * 65) + (escalatedRatio * 35));
          
          return {
            name,
            pending: data.pending,
            total: data.total,
            resolved: data.resolved,
            score: score === 0 ? 15 : score,
            severity: score > 70 ? "Critical" : score > 35 ? "Moderate" : "Low" as "Critical" | "Moderate" | "Low"
          };
        })
        .sort((a, b) => b.score - a.score);
    } else {
      return [
        { name: language === "hindi" ? "लोक निर्माण विभाग (PWD)" : "Public Works Department (PWD)", pending: 3, total: 4, resolved: 1, score: 75, severity: "Critical" as const },
        { name: language === "hindi" ? "नगर स्वच्छता मुख्यालय" : "Municipal Sanitation HQ", pending: 2, total: 5, resolved: 3, score: 40, severity: "Moderate" as const },
        { name: language === "hindi" ? "बिजली वितरण बोर्ड" : "Electricity Distribution Board", pending: 1, total: 3, resolved: 2, score: 30, severity: "Low" as const }
      ];
    }
  })();

  // Dynamic advice based on user history or current top category
  const getDynamicAIRecommendation = () => {
    if (hasHistory) {
      const topCat = categoryStats[0]?.name;
      const criticalDept = bottleneckStats.find(d => d.severity === "Critical")?.name;

      if (criticalDept) {
        return language === "hindi"
          ? `विश्लेषण: ${criticalDept} विभाग में लंबित शिकायतों की संख्या अधिक है। त्वरित समाधान के लिए विधायक (MLA) एस्केलेशन पत्र प्रारूप का उपयोग करें।`
          : `Analysis: ${criticalDept} shows a severe bottleneck with outstanding filings. We recommend utilizing our statutory escalation templates to expedite action.`;
      } else {
        return language === "hindi"
          ? `विश्लेषण: आपकी अधिकांश शिकायतें ${topCat} से संबंधित हैं। स्थानीय निवासियों के साथ सामूहिक शिकायत दर्ज करने से विभाग पर दबाव बढ़ेगा।`
          : `Analysis: Most of your filings focus on ${topCat}. Supporting submissions with multiple co-signers increases administrative action speed.`;
      }
    } else {
      return language === "hindi"
        ? "विश्लेषण: इस क्षेत्र में जल आपूर्ति और बिजली की शिकायतों के निपटारे में देरी देखी जा रही है। साक्ष्य के साथ शिकायत दर्ज करने से प्रक्रिया तेज होगी।"
        : "Analysis: District averages indicate seasonal sanitation backlogs and slow water dispute resolutions. Attaching geotagged photos reduces processing delay.";
    }
  };

  // Synchronized via AuthContext

  // Time of Day Greeting
  const getGreeting = () => {
    const hours = new Date().getHours();
    if (hours < 12) return t.goodMorning;
    if (hours < 18) return t.goodAfternoon;
    return t.goodEvening;
  };

  // Statistics
  const total = complaints.length;
  const resolved = complaints.filter(c => c.status === "Resolved").length;
  const pending = complaints.filter(c => c.status !== "Resolved" && c.status !== "Draft").length;
  const draftsList = complaints.filter(c => c.status === "Draft" || c.isDraft);
  const draftsCount = draftsList.length;

  const priorityEmergency = complaints.filter(c => c.priority === "Emergency").length;
  const priorityHigh = complaints.filter(c => c.priority === "High").length;

  // Render Category Distribution (custom SVG pie representation or bars)
  const categoriesMap: Record<string, number> = {};
  complaints.forEach(c => {
    categoriesMap[c.category] = (categoriesMap[c.category] || 0) + 1;
  });
  const categoryData = Object.entries(categoriesMap).map(([name, value]) => ({ name, value }));

  // Mock Weekly trends coordinates (Requirement 2)
  const weeklyTrendsData = [
    { day: "Mon", filings: 4 },
    { day: "Tue", filings: total > 2 ? 6 : 3 },
    { day: "Wed", filings: total > 4 ? 8 : 5 },
    { day: "Thu", filings: total > 5 ? 12 : 7 },
    { day: "Fri", filings: total || 9 },
    { day: "Sat", filings: 3 },
    { day: "Sun", filings: 1 }
  ];

  // Pinned favorite departments mock state
  const [favoriteDepts, setFavoriteDepts] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("civicai_favorite_depts");
      return saved ? JSON.parse(saved) : ["dept-1", "dept-3"];
    } catch (e) {
      return ["dept-1", "dept-3"];
    }
  });

  const primaryBtn = theme === "emerald" ? "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/15" : "bg-blue-600 hover:bg-blue-700 shadow-blue-500/15";
  const primaryText = theme === "emerald" ? "text-emerald-600" : "text-blue-600";
  const primaryBg = theme === "emerald" ? "bg-emerald-50 text-emerald-700 border-emerald-100" : "bg-blue-50 text-blue-700 border-blue-100";

  return (
    <div className="space-y-6 animate-fadeIn" id="dashboard-overview">
      {/* Time of Day Personalized Greeting */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 border-b border-slate-200/50 pb-4">
        <div>
          <h2 className="text-2xl font-display font-bold text-slate-800">
            {profileName ? `${getGreeting()}, ${profileName.split(" ")[0]}!` : "Welcome!"}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {t.personalizedGreetingDesc} Ward Sector: <span className="font-semibold text-slate-700">{profileSector}</span>.
          </p>
        </div>

        {/* Dynamic active indicators & Scan QR button */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => {
              setIsScannerOpen(true);
              setScannedPayload(null);
              setScanError(null);
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 text-xs font-bold transition-all shadow-2xs cursor-pointer active:scale-95"
            id="btn-top-scan-qr"
          >
            <QrCode className="w-3.5 h-3.5 text-blue-600" />
            <span>Scan Site QR</span>
          </button>
          <div className="flex items-center gap-2 text-[10px] uppercase font-mono font-bold bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full border border-emerald-200">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" /> {t.systemServicesOperational}
          </div>
        </div>
      </div>

      {/* Emergency Bulletin Banner Ticker */}
      {activeEmergencyOpen && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="p-4 bg-red-50 border border-red-200 rounded-2xl flex justify-between items-start gap-4 relative overflow-hidden shadow-sm"
        >
          <div className="absolute top-0 left-0 w-1.5 h-full bg-red-600 animate-pulse" />
          <div className="flex items-start gap-3.5">
            <ShieldAlert className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0 animate-bounce" />
            <div className="space-y-1">
              <h4 className="text-xs font-bold text-red-800 uppercase tracking-wider">
                🚨 {t.emergencyAlerts}
              </h4>
              <p className="text-[11px] text-red-700 leading-normal">
                {t.emergencyAlertsDesc}
              </p>
            </div>
          </div>
          <button 
            onClick={() => setActiveEmergencyOpen(false)}
            className="p-1 rounded hover:bg-red-100 text-red-400 hover:text-red-700 transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </motion.div>
      )}

      {/* Welcome Banner Jumbotron */}
      <div className={`relative p-6 md:p-8 rounded-3xl bg-gradient-to-r ${theme === "emerald" ? "from-emerald-600 via-teal-600 to-emerald-700 shadow-emerald-500/10" : "from-blue-600 via-indigo-600 to-indigo-700 shadow-blue-500/10"} text-white overflow-hidden shadow-xl`}>
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <Sparkles className="w-64 h-64" />
        </div>
        <div className="relative z-10 max-w-2xl space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/10 backdrop-blur-sm border border-white/10">
            <Sparkles className="w-3.5 h-3.5" /> AI Citizen Empowerment
          </span>
          <h1 className="text-2xl md:text-3xl font-display font-bold tracking-tight">
            CivicAI Intelligent Workspace
          </h1>
          <p className="text-blue-100 text-xs md:text-sm font-sans leading-relaxed">
            Submit any municipal hazard, legal inquiry, or public grievance in conversational text. Gemini will match authorities, draft bilingual letters, index legislations, and locate HQ.
          </p>
          <div className="pt-2 flex flex-wrap gap-2.5">
            <button 
              onClick={() => onNavigate("assistant")}
              className={`px-4.5 py-2.5 rounded-xl bg-white ${theme === "emerald" ? "text-emerald-700 hover:bg-emerald-50" : "text-blue-600 hover:bg-blue-50"} font-bold text-xs shadow-md active:scale-95 flex items-center gap-1.5 cursor-pointer`}
              id="btn-report-now"
            >
              Draft Complaint <ArrowRight className="w-3.5 h-3.5" />
            </button>

            <button 
              onClick={() => {
                setIsScannerOpen(true);
                setScannedPayload(null);
                setScanError(null);
              }}
              className="px-4.5 py-2.5 rounded-xl bg-slate-900/80 hover:bg-slate-900 backdrop-blur-sm text-white font-bold text-xs flex items-center gap-2 border border-white/20 cursor-pointer shadow-md transition-all active:scale-95"
              id="btn-scan-placard"
            >
              <QrCode className="w-4 h-4 text-emerald-400" />
              <span>Scan Site Placard QR</span>
            </button>

            <button 
              onClick={() => onNavigate("knowledge")}
              className="px-4.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 backdrop-blur-sm text-white font-bold text-xs flex items-center gap-1.5 border border-white/20 cursor-pointer"
              id="btn-learn-rights"
            >
              Consult Legal Guides
            </button>
          </div>
        </div>
      </div>

      {/* Grid of Key Metrics with 3D Tilt & Perspective Elevation */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4" id="stats-grid">
        <Tilt3DCard className="p-5 bg-white/80 backdrop-blur-xl border border-slate-200/80 shadow-md hover:shadow-2xl transition-all">
          <div className="flex justify-between items-start" style={{ transform: "translateZ(30px)" }}>
            <div className={`p-2.5 rounded-xl ${primaryBg} shadow-sm`}>
              <FileText className="w-5 h-5" />
            </div>
            {priorityEmergency > 0 && (
              <span className="px-2 py-0.5 rounded-md text-[9px] font-bold uppercase bg-red-100 text-red-600 animate-pulse border border-red-200">
                {priorityEmergency} Emergency
              </span>
            )}
          </div>
          <div className="mt-4" style={{ transform: "translateZ(20px)" }}>
            <p className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">{t.registeredGrievances}</p>
            <h3 className="text-2xl font-display font-extrabold text-slate-800">{total}</h3>
          </div>
        </Tilt3DCard>

        <Tilt3DCard className="p-5 bg-white/80 backdrop-blur-xl border border-slate-200/80 shadow-md hover:shadow-2xl transition-all">
          <div className="flex justify-between items-start" style={{ transform: "translateZ(30px)" }}>
            <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600 border border-amber-100 shadow-sm">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4" style={{ transform: "translateZ(20px)" }}>
            <p className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">Active Pending</p>
            <h3 className="text-2xl font-display font-extrabold text-slate-800">{pending}</h3>
          </div>
        </Tilt3DCard>

        <Tilt3DCard className="p-5 bg-white/80 backdrop-blur-xl border border-slate-200/80 shadow-md hover:shadow-2xl transition-all">
          <div className="flex justify-between items-start" style={{ transform: "translateZ(30px)" }}>
            <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100 shadow-sm">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4" style={{ transform: "translateZ(20px)" }}>
            <p className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">{t.resolvedTickets}</p>
            <h3 className="text-2xl font-display font-extrabold text-slate-800">{resolved}</h3>
          </div>
        </Tilt3DCard>

        <Tilt3DCard className="p-5 bg-white/80 backdrop-blur-xl border border-slate-200/80 shadow-md hover:shadow-2xl transition-all">
          <div className="flex justify-between items-start" style={{ transform: "translateZ(30px)" }}>
            <div className="p-2.5 rounded-xl bg-purple-50 text-purple-600 border border-purple-100 shadow-sm">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4" style={{ transform: "translateZ(20px)" }}>
            <p className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">{t.avgResolutionTime}</p>
            <h3 className="text-2xl font-display font-extrabold text-slate-800">4.8 Days</h3>
          </div>
        </Tilt3DCard>
      </div>

      {/* 3D Moveable Municipal Globe Feature Card */}
      <div id="civic-3d-globe-section" className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-blue-600 animate-pulse" /> 3D Moveable Municipal Incident Globe
            </h3>
            <p className="text-xs text-slate-400">Click and drag in any direction to rotate the 3D globe, zoom camera, or click complaint nodes</p>
          </div>
          <span className="text-[10px] font-mono font-bold px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
            THREE.JS 3D ENGINE
          </span>
        </div>
        <Civic3DGlobe
          complaints={complaints}
          onSelectComplaint={onSelectComplaint}
        />
      </div>

      {/* Google Maps Civic Heatmap & Incident Clusters Component */}
      <div id="civic-heatmap-section">
        <CivicHeatmapMap
          complaints={complaints}
          onSelectComplaint={onSelectComplaint}
          onNavigateToAssistant={(cat) => onNavigate("assistant", cat)}
        />
      </div>

      {/* Analytics: Workload Distribution + Line Weekly Trends Dual Chart Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6" id="analytics-charts-row">
        {/* Recharts Department Distribution Chart */}
        <div className="p-6 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-4">
          <div>
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
              <BarChart2 className={`w-4 h-4 ${primaryText}`} /> {t.categoryDistribution}
            </h3>
            <p className="text-xs text-slate-400">Departmental filing volume breakdown assigned in the portal</p>
          </div>
          <DepartmentDistributionChart complaints={complaints} />
        </div>

        {/* LineChart Weekly Trends */}
        <div className="p-6 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-4">
          <div>
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-indigo-600" /> {t.weeklyTrends}
            </h3>
            <p className="text-xs text-slate-400">Timeline monitoring daily complaint submission inflow</p>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weeklyTrendsData} margin={{ top: 10, right: 30, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="day" stroke="#94a3b8" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} allowDecimals={false} />
                <RechartsTooltip contentStyle={{ fontSize: 11, borderRadius: 8, border: "1px solid #e2e8f0" }} />
                <Line 
                  type="monotone" 
                  dataKey="filings" 
                  stroke={theme === "emerald" ? "#10b981" : "#2563eb"} 
                  strokeWidth={3} 
                  dot={{ r: 5, strokeWidth: 1 }}
                  activeDot={{ r: 7 }} 
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* --- Last 30 Days Multi-Dimensional Category & Status Stacked Visualizer --- */}
      <div className="p-6 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-5" id="30day-analytics-panel">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-blue-600" />
              {language === "hindi" ? "३०-दिवसीय श्रेणी एवं स्थिति वितरण" : "30-Day Category & Status Distribution"}
            </h3>
            <p className="text-xs text-slate-400">
              {language === "hindi" 
                ? "नागरिक शिकायतों का श्रेणीवार और वर्तमान प्रशासनिक स्थिति के अनुसार विभाजन" 
                : "Stacked distribution of public grievances by category and administrative workflow status"}
            </p>
          </div>
          <span className={`self-start sm:self-auto px-2.5 py-1 rounded-full text-[10px] font-mono font-bold flex items-center gap-1 ${
            complaints.length > 0 ? "bg-emerald-50 text-emerald-700 border border-emerald-100" : "bg-slate-50 text-slate-500 border border-slate-150"
          }`}>
            <span className={`w-1.5 h-1.5 rounded-full ${complaints.length > 0 ? "bg-emerald-500 animate-pulse" : "bg-slate-400"}`} />
            {complaints.length > 0 
              ? (language === "hindi" ? "लाइव समन्वयन सक्रिय" : "Live Local DB Sync") 
              : (language === "hindi" ? "वार्ड बेंचमार्क औसत" : "District Ward Benchmarks")}
          </span>
        </div>

        {/* Custom Legend Block with grid alignment */}
        <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-150">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono mb-2.5">
            {language === "hindi" ? "रंग संकेतक और स्थिति कुंजियाँ" : "Administrative Status Color & Indicators"}
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 text-xs">
            {Object.entries({
              Resolved: "#10b981",
              Escalated: "#ef4444",
              Inspection: "#ec4899",
              Assigned: "#6366f1",
              "Under Review": "#f59e0b",
              Submitted: "#3b82f6",
              Draft: "#8b5cf6",
              Rejected: "#64748b"
            }).map(([status, color]) => (
              <div key={status} className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: color }} />
                <span className="text-[11px] text-slate-600 font-medium truncate">
                  {language === "hindi" 
                    ? (status === "Resolved" ? "समाधानित" : status === "Escalated" ? "तेज" : status === "Inspection" ? "निरीक्षण" : status === "Assigned" ? "सौंपा" : status === "Under Review" ? "समीक्षा" : status === "Submitted" ? "जमा" : status === "Draft" ? "प्रारूप" : "अस्वीकृत")
                    : status
                  }
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Stacked Recharts Bar Chart View */}
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={(() => {
                const last30DaysComplaints = complaints.filter(c => {
                  const dateStr = c.createdAt || (c as any).created_at;
                  if (!dateStr) return true;
                  try {
                    const date = new Date(dateStr);
                    const now = new Date();
                    const diffTime = Math.abs(now.getTime() - date.getTime());
                    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                    return diffDays <= 30;
                  } catch {
                    return true;
                  }
                });

                const has30DaysHistory = last30DaysComplaints.length > 0;

                if (has30DaysHistory) {
                  const map: Record<string, Record<string, number>> = {};
                  last30DaysComplaints.forEach(c => {
                    let cat = c.category || "Sanitation";
                    // Map to readable titles
                    if (cat === "Sanitation") {
                      cat = language === "hindi" ? "स्वच्छता और कचरा" : "Sanitation";
                    } else if (cat === "Roads & Infrastructure") {
                      cat = language === "hindi" ? "सड़कें और बुनियादी ढांचा" : "Roads & Infra";
                    } else if (cat === "Water Supply") {
                      cat = language === "hindi" ? "जल आपूर्ति" : "Water Supply";
                    } else if (cat === "Electricity & Power") {
                      cat = language === "hindi" ? "बिजली और बिजली आपूर्ति" : "Electricity";
                    } else if (cat === "Public Safety") {
                      cat = language === "hindi" ? "सार्वजनिक सुरक्षा" : "Public Safety";
                    } else if (cat === "Cyber Crime") {
                      cat = language === "hindi" ? "साइबर अपराध" : "Cyber Crime";
                    }
                    
                    const status = c.status || "Submitted";
                    if (!map[cat]) {
                      map[cat] = {
                        Draft: 0,
                        Submitted: 0,
                        "Under Review": 0,
                        Assigned: 0,
                        Inspection: 0,
                        Resolved: 0,
                        Rejected: 0,
                        Escalated: 0,
                      };
                    }
                    map[cat][status] = (map[cat][status] || 0) + 1;
                  });

                  return Object.entries(map).map(([category, statusCounts]) => ({
                    category,
                    ...statusCounts,
                    total: Object.values(statusCounts).reduce((a, b) => a + b, 0)
                  })).sort((a, b) => b.total - a.total);
                } else {
                  return [
                    {
                      category: language === "hindi" ? "स्वच्छता और कचरा" : "Sanitation",
                      Resolved: 15, Escalated: 4, Assigned: 8, "Under Review": 5, Submitted: 3, Draft: 1, Inspection: 2, Rejected: 1, total: 39
                    },
                    {
                      category: language === "hindi" ? "सड़कें और बुनियादी ढांचा" : "Roads & Infra",
                      Resolved: 8, Escalated: 6, Assigned: 12, "Under Review": 4, Submitted: 2, Draft: 0, Inspection: 3, Rejected: 0, total: 35
                    },
                    {
                      category: language === "hindi" ? "जल आपूर्ति" : "Water Supply",
                      Resolved: 18, Escalated: 2, Assigned: 5, "Under Review": 3, Submitted: 1, Draft: 0, Inspection: 1, Rejected: 1, total: 31
                    },
                    {
                      category: language === "hindi" ? "बिजली और बिजली आपूर्ति" : "Electricity",
                      Resolved: 22, Escalated: 1, Assigned: 4, "Under Review": 2, Submitted: 2, Draft: 0, Inspection: 0, Rejected: 0, total: 31
                    },
                    {
                      category: language === "hindi" ? "साइबर अपराध" : "Cyber Crime",
                      Resolved: 10, Escalated: 3, Assigned: 3, "Under Review": 2, Submitted: 1, Draft: 1, Inspection: 1, Rejected: 0, total: 21
                    }
                  ];
                }
              })()}
              margin={{ top: 15, right: 15, left: -10, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis 
                dataKey="category" 
                stroke="#64748b" 
                tick={{ fontSize: 10, fontWeight: 500 }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis 
                stroke="#94a3b8" 
                tick={{ fontSize: 10 }}
                tickLine={false}
                axisLine={false}
                allowDecimals={false}
              />
              <RechartsTooltip 
                cursor={{ fill: "rgba(226, 232, 240, 0.3)" }}
                content={({ active, payload, label }) => {
                  if (active && payload && payload.length) {
                    const totalVal = payload.reduce((sum, entry) => sum + (Number(entry.value) || 0), 0);
                    return (
                      <div className="p-4 bg-slate-900/95 text-white rounded-2xl border border-slate-800 shadow-xl backdrop-blur-md max-w-xs space-y-2">
                        <p className="text-[10px] uppercase font-mono tracking-wider text-slate-400 font-bold">
                          {language === "hindi" ? "श्रेणी विवरण" : "Category Breakdown"}
                        </p>
                        <p className="text-xs font-bold text-white leading-tight">{label}</p>
                        <div className="space-y-1 text-[11px] pt-1.5 border-t border-slate-800 font-sans">
                          {payload.map((entry) => {
                            if (!entry.value) return null;
                            return (
                              <div key={entry.name} className="flex justify-between gap-6 items-center">
                                <div className="flex items-center gap-1.5">
                                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
                                  <span className="text-slate-300 font-semibold">{entry.name}</span>
                                </div>
                                <span className="font-mono font-bold text-slate-200">{entry.value}</span>
                              </div>
                            );
                          })}
                        </div>
                        <div className="flex justify-between items-center text-[11px] font-bold text-blue-400 border-t border-slate-800/80 pt-1.5">
                          <span>{language === "hindi" ? "कुल शिकायतें:" : "Total Grievances:"}</span>
                          <span className="font-mono">{totalVal}</span>
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Bar dataKey="Resolved" stackId="statusStack" fill="#10b981" radius={[0, 0, 0, 0]} isAnimationActive={false} />
              <Bar dataKey="Escalated" stackId="statusStack" fill="#ef4444" radius={[0, 0, 0, 0]} isAnimationActive={false} />
              <Bar dataKey="Inspection" stackId="statusStack" fill="#ec4899" radius={[0, 0, 0, 0]} isAnimationActive={false} />
              <Bar dataKey="Assigned" stackId="statusStack" fill="#6366f1" radius={[0, 0, 0, 0]} isAnimationActive={false} />
              <Bar dataKey="Under Review" stackId="statusStack" fill="#f59e0b" radius={[0, 0, 0, 0]} isAnimationActive={false} />
              <Bar dataKey="Submitted" stackId="statusStack" fill="#3b82f6" radius={[0, 0, 0, 0]} isAnimationActive={false} />
              <Bar dataKey="Draft" stackId="statusStack" fill="#8b5cf6" radius={[0, 0, 0, 0]} isAnimationActive={false} />
              <Bar dataKey="Rejected" stackId="statusStack" fill="#64748b" radius={[4, 4, 0, 0]} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Recent Complaints, Saved Drafts */}
        <div className="lg:col-span-2 space-y-6">
          {/* Recent list with Filter Controls and Framer Motion Layout Transitions */}
          <div className="p-6 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
              <div>
                <h3 className="text-sm font-bold text-slate-800">{t.recentComplaints}</h3>
                <p className="text-xs text-slate-400">Track and promote active administrative grievance states</p>
              </div>
              <button 
                onClick={() => onNavigate("history")}
                className={`text-xs ${primaryText} hover:underline font-semibold flex items-center gap-0.5 cursor-pointer self-start sm:self-auto`}
              >
                View Tracker <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Quick Filter Control Toggle Buttons */}
            <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-slate-100">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1 mr-1">
                <Filter className="w-3 h-3 text-slate-500" /> Filter Cards:
              </span>
              <button
                type="button"
                onClick={() => setComplaintFilter("All")}
                className={`px-2.5 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  complaintFilter === "All"
                    ? "bg-slate-900 text-white shadow-xs ring-2 ring-slate-900/20"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                All ({complaints.length})
              </button>
              <button
                type="button"
                onClick={() => setComplaintFilter("Pending")}
                className={`px-2.5 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  complaintFilter === "Pending"
                    ? "bg-amber-600 text-white shadow-xs ring-2 ring-amber-600/30"
                    : "bg-amber-50 text-amber-800 hover:bg-amber-100"
                }`}
              >
                Pending ({pending})
              </button>
              <button
                type="button"
                onClick={() => setComplaintFilter("Resolved")}
                className={`px-2.5 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  complaintFilter === "Resolved"
                    ? "bg-emerald-600 text-white shadow-xs ring-2 ring-emerald-600/30"
                    : "bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                }`}
              >
                Resolved ({resolved})
              </button>
              <button
                type="button"
                onClick={() => setComplaintFilter("Emergency")}
                className={`px-2.5 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  complaintFilter === "Emergency"
                    ? "bg-rose-600 text-white shadow-xs ring-2 ring-rose-600/30"
                    : "bg-rose-50 text-rose-800 hover:bg-rose-100"
                }`}
              >
                Emergency ({priorityEmergency})
              </button>
            </div>

            {/* Smooth Framer Motion Animated Card Container */}
            <motion.div layout className="divide-y divide-slate-100 space-y-1">
              <AnimatePresence mode="popLayout">
                {(() => {
                  const filteredList = complaints.filter((c) => {
                    if (complaintFilter === "Resolved") return c.status === "Resolved";
                    if (complaintFilter === "Pending") return c.status !== "Resolved" && c.status !== "Draft" && c.status !== "Rejected";
                    if (complaintFilter === "Emergency") return c.priority === "Emergency";
                    return true;
                  });

                  if (filteredList.length === 0) {
                    return (
                      <motion.div
                        key="empty-filter-state"
                        layout
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        className="py-8 text-center text-slate-400 text-xs"
                      >
                        No matching complaints recorded for filter "{complaintFilter}".
                      </motion.div>
                    );
                  }

                  return filteredList.slice(0, 5).map((complaint) => {
                    const statusColors = {
                      Draft: "text-purple-600 bg-purple-50",
                      Submitted: "text-blue-600 bg-blue-50",
                      "Under Review": "text-yellow-600 bg-yellow-50",
                      Assigned: "text-indigo-600 bg-indigo-50",
                      Inspection: "text-pink-600 bg-pink-50",
                      Resolved: "text-emerald-600 bg-emerald-50",
                      Rejected: "text-red-600 bg-red-50",
                      Escalated: "text-red-700 bg-red-100"
                    };

                    return (
                      <motion.div 
                        key={complaint.id} 
                        layout
                        initial={{ opacity: 0, scale: 0.96 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.96 }}
                        transition={{ type: "spring", stiffness: 350, damping: 25 }}
                        className="py-3.5 px-2.5 rounded-xl flex items-center justify-between gap-4 group cursor-pointer hover:bg-slate-50 transition-all"
                        onClick={() => onSelectComplaint(complaint)}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="text-[9px] font-mono font-bold text-slate-400">#{complaint.id}</span>
                            <span className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold uppercase ${
                              complaint.priority === "Emergency" ? "bg-red-50 text-red-600" : "bg-slate-100 text-slate-500"
                            }`}>
                              {complaint.priority}
                            </span>
                          </div>
                          <h4 className="text-xs font-bold text-slate-800 truncate mt-1 group-hover:text-blue-600 transition-all">
                            {complaint.analysis?.complaintDraft?.title || "Draft Civic complaint"}
                          </h4>
                          <p className="text-[11px] text-slate-400 mt-0.5 font-mono truncate">{complaint.department}</p>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${statusColors[complaint.status]}`}>
                            {complaint.status}
                          </span>
                          <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-500 group-hover:translate-x-0.5 transition-all" />
                        </div>
                      </motion.div>
                    );
                  });
                })()}
              </AnimatePresence>
            </motion.div>
          </div>

          {/* Saved Drafts List with Framer Motion Layout Transitions */}
          <div className="p-6 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-4">
            <div>
              <h3 className="text-sm font-bold text-slate-800">{t.savedDrafts}</h3>
              <p className="text-xs text-slate-400">Retrieve generated letters before formal municipal filing</p>
            </div>

            <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <AnimatePresence mode="popLayout">
                {draftsCount === 0 ? (
                  <motion.p
                    key="empty-drafts"
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="text-xs text-slate-400 col-span-2 py-4 text-center"
                  >
                    No saved drafts found. Any unfinished AI filings will log here.
                  </motion.p>
                ) : (
                  draftsList.map((draft) => (
                    <motion.div
                      key={draft.id}
                      layout
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ type: "spring", stiffness: 350, damping: 25 }}
                      onClick={() => onSelectComplaint(draft)}
                      className="p-4 rounded-xl border border-slate-150 bg-slate-50/30 hover:border-blue-300 hover:bg-white transition-all cursor-pointer flex justify-between items-start gap-3"
                    >
                      <div className="min-w-0">
                        <span className="text-[9px] font-mono text-purple-600 uppercase font-bold tracking-wide">DRAFT CASE</span>
                        <h4 className="text-xs font-bold text-slate-800 truncate mt-0.5">{draft.analysis?.complaintDraft?.title || "Draft complaint"}</h4>
                        <p className="text-[10px] text-slate-400 truncate mt-0.5">{draft.description}</p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5" />
                    </motion.div>
                  ))
                )}
              </AnimatePresence>
            </motion.div>
          </div>
        </div>

        {/* Right 1 Col: AI recommendations, favorites, quick actions */}
        <div className="space-y-6">
          {/* Custom Dynamic AI Insights & Bottlenecks Widget */}
          <div className="p-5 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-4" id="ai-insights-widget">
            <div className="flex justify-between items-center">
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-indigo-600 animate-pulse" /> {language === "hindi" ? "एआई अंतर्दृष्टि और बाधाएं" : "AI Insights & Bottlenecks"}
              </h4>
              <span className={`px-2 py-0.5 rounded-full text-[9px] font-mono font-bold ${
                hasHistory ? "bg-indigo-50 text-indigo-700" : "bg-slate-100 text-slate-500"
              }`}>
                {hasHistory 
                  ? (language === "hindi" ? "✨ आपका इतिहास" : "✨ Your History")
                  : (language === "hindi" ? "📊 वार्ड औसत" : "📊 Ward Benchmarks")
                }
              </span>
            </div>

            {/* Simple Sub-Tabs */}
            <div className="flex bg-slate-100 p-1 rounded-xl text-xs gap-1">
              <button
                onClick={() => setActiveWidgetTab("categories")}
                className={`flex-1 py-1.5 rounded-lg font-semibold transition-all cursor-pointer text-center ${
                  activeWidgetTab === "categories" 
                    ? "bg-white text-slate-800 shadow-xs" 
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {language === "hindi" ? "श्रेणियां" : "Categories"}
              </button>
              <button
                onClick={() => setActiveWidgetTab("bottlenecks")}
                className={`flex-1 py-1.5 rounded-lg font-semibold transition-all cursor-pointer text-center ${
                  activeWidgetTab === "bottlenecks" 
                    ? "bg-white text-slate-800 shadow-xs" 
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {language === "hindi" ? "विभाग बाधाएं" : "Bottlenecks"}
              </button>
            </div>

            {/* Widget Content Body */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeWidgetTab}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="space-y-3.5"
              >
              {activeWidgetTab === "categories" ? (
                <div className="space-y-3">
                  <div className="text-[11px] text-slate-500 leading-normal">
                    {language === "hindi" 
                      ? "आपके इतिहास में सर्वाधिक बार रिपोर्ट की गई नागरिक समस्याओं का श्रेणीवार विभाजन:"
                      : "Frequency of civic issues logged in your history:"}
                  </div>
                  <div className="space-y-2.5">
                    {categoryStats.map((stat, idx) => (
                      <div key={idx} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="font-semibold text-slate-700">{stat.name}</span>
                          <span className="font-mono text-slate-500">{stat.value} {language === "hindi" ? "दर्ज" : "filed"} ({stat.percentage}%)</span>
                        </div>
                        <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                          <div 
                            className="bg-indigo-600 h-full rounded-full transition-all duration-500" 
                            style={{ width: `${stat.percentage}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="text-[11px] text-slate-500 leading-normal">
                    {language === "hindi" 
                      ? "विभागों का लंबित कार्यभार और प्रसंस्करण अड़चन विश्लेषण:"
                      : "Analysis of department workload backlog and processing blockages:"}
                  </div>
                  <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
                    {bottleneckStats.map((stat, idx) => {
                      const severityColors = {
                        Critical: "bg-red-50 text-red-700 border-red-200",
                        Moderate: "bg-amber-50 text-amber-700 border-amber-200",
                        Low: "bg-emerald-50 text-emerald-700 border-emerald-200"
                      };

                      const barColors = {
                        Critical: "bg-red-500",
                        Moderate: "bg-amber-500",
                        Low: "bg-emerald-500"
                      };

                      return (
                        <div key={idx} className="p-3 bg-slate-50 rounded-xl border border-slate-150 space-y-2">
                          <div className="flex justify-between items-start gap-1">
                            <div>
                              <span className="font-bold text-xs text-slate-800 block leading-tight">{stat.name}</span>
                              <span className="text-[10px] text-slate-400">
                                {stat.pending} {language === "hindi" ? "लंबित" : "pending"} / {stat.total} {language === "hindi" ? "कुल" : "total"}
                              </span>
                            </div>
                            <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold border ${severityColors[stat.severity]}`}>
                              {stat.severity}
                            </span>
                          </div>

                          <div className="space-y-1">
                            <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                              <span>{language === "hindi" ? "अड़चन जोखिम" : "Bottleneck Risk"}</span>
                              <span>{stat.score}%</span>
                            </div>
                            <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                              <div 
                                className={`${barColors[stat.severity]} h-full rounded-full transition-all duration-500`} 
                                style={{ width: `${stat.score}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
              </motion.div>
            </AnimatePresence>

              {/* Dynamic AI Advice Box */}
              <div className="p-3 bg-indigo-50/50 border border-indigo-100/60 rounded-xl text-xs text-slate-750">
                <p className="leading-relaxed font-sans text-[11px]">
                  {getDynamicAIRecommendation()}
                </p>
                <div className="flex justify-between items-center text-[9px] text-slate-400 border-t border-slate-100 pt-2 mt-2">
                  <span>📍 {language === "hindi" ? "क्षेत्र:" : "Jurisdiction:"} {profileSector}</span>
                  <span className="text-indigo-600 font-semibold">{language === "hindi" ? "सक्रिय एआई सलाह" : "Active AI Recommendation"}</span>
                </div>
              </div>
          </div>

          {/* Quick actions panel */}
          <div className="p-5 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-3.5">
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">{t.quickActions}</h4>
            
            <div className="space-y-2 text-xs">
              <button
                onClick={() => {
                  setIsScannerOpen(true);
                  setScannedPayload(null);
                  setScanError(null);
                }}
                className="w-full p-2.5 rounded-xl border border-blue-200 bg-gradient-to-r from-blue-50/80 via-indigo-50/50 to-blue-50/80 hover:bg-blue-100/60 text-left font-bold text-blue-900 flex items-center justify-between cursor-pointer transition-all shadow-2xs group"
                id="btn-quick-scan-placard"
              >
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-lg bg-blue-600 text-white shadow-2xs">
                    <QrCode className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="block text-xs font-bold">Scan Physical Notice Placard</span>
                    <span className="block text-[10px] font-normal text-slate-500">Link site notice board to your file</span>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-blue-600 group-hover:translate-x-0.5 transition-transform" />
              </button>

              <button
                onClick={() => onNavigate("assistant", "Sanitation")}
                className="w-full p-2.5 rounded-lg border border-slate-150 hover:border-blue-300 hover:bg-blue-50/10 text-left font-bold text-slate-700 flex items-center justify-between cursor-pointer"
              >
                <span>🧹 Cleanliness & Sanitation</span>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </button>
              <button
                onClick={() => onNavigate("assistant", "Roads & Infrastructure")}
                className="w-full p-2.5 rounded-lg border border-slate-150 hover:border-blue-300 hover:bg-blue-50/10 text-left font-bold text-slate-700 flex items-center justify-between cursor-pointer"
              >
                <span>🛣️ PWD Pothole Filing</span>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </button>
              <button
                onClick={() => onNavigate("assistant", "Cyber Crime")}
                className="w-full p-2.5 rounded-lg border border-slate-150 hover:border-blue-300 hover:bg-blue-50/10 text-left font-bold text-slate-700 flex items-center justify-between cursor-pointer"
              >
                <span>💻 Cyber Scam Filing</span>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </button>
            </div>
          </div>

          {/* Pinned favorite departments */}
          <div className="p-5 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-4">
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
              <Pin className="w-4 h-4 text-slate-400 rotate-45" /> {t.favoriteDepartments}
            </h4>

            <div className="space-y-2.5 text-xs text-slate-700">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-150 flex items-center justify-between">
                <div>
                  <span className="font-bold block">Municipal Sanitation HQ</span>
                  <span className="text-[10px] text-slate-400 font-mono">1800-419-5566</span>
                </div>
                <button
                  onClick={() => onNavigate("offices")}
                  className="p-1 rounded hover:bg-slate-250 text-blue-600 font-semibold text-[10px] cursor-pointer"
                >
                  Locate
                </button>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-150 flex items-center justify-between">
                <div>
                  <span className="font-bold block">Electricity Grid 4 HQ</span>
                  <span className="text-[10px] text-slate-400 font-mono">1912</span>
                </div>
                <button
                  onClick={() => onNavigate("offices")}
                  className="p-1 rounded hover:bg-slate-250 text-blue-600 font-semibold text-[10px] cursor-pointer"
                >
                  Locate
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* QR Code Scanner Modal */}
      <AnimatePresence>
        {isScannerOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-md overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-lg w-full overflow-hidden my-6"
            >
              {/* Header */}
              <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white p-6 relative">
                <button
                  onClick={() => {
                    setIsScannerOpen(false);
                    setScannedPayload(null);
                  }}
                  className="absolute top-5 right-5 p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
                <div className="flex items-center gap-2 text-emerald-400 font-mono text-[10px] uppercase font-bold tracking-widest mb-1">
                  <ShieldCheck className="w-4 h-4" /> Official Municipal Verification
                </div>
                <h3 className="text-xl font-display font-bold text-white flex items-center gap-2">
                  <QrCode className="w-6 h-6 text-blue-400" />
                  Scan Physical Notice or Ticket
                </h3>
                <p className="text-xs text-slate-300 mt-1">
                  Scan physical site notice boards, street placards, or grievance receipts to link details directly to your civic file.
                </p>
              </div>

              {/* Content Body */}
              <div className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
                {!scannedPayload ? (
                  <>
                    {/* Scan Mode Tabs */}
                    <div className="flex bg-slate-100 p-1 rounded-xl text-xs font-semibold gap-1">
                      <button
                        onClick={() => {
                          setScanTab("camera");
                          setScanError(null);
                        }}
                        className={`flex-1 py-2 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                          scanTab === "camera"
                            ? "bg-white text-slate-900 shadow-xs"
                            : "text-slate-500 hover:text-slate-900"
                        }`}
                      >
                        <Camera className="w-4 h-4 text-blue-600" />
                        <span>Camera Live</span>
                      </button>
                      <button
                        onClick={() => {
                          setScanTab("upload");
                          setScanError(null);
                        }}
                        className={`flex-1 py-2 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                          scanTab === "upload"
                            ? "bg-white text-slate-900 shadow-xs"
                            : "text-slate-500 hover:text-slate-900"
                        }`}
                      >
                        <Upload className="w-4 h-4 text-purple-600" />
                        <span>Upload Image</span>
                      </button>
                      <button
                        onClick={() => {
                          setScanTab("samples");
                          setScanError(null);
                        }}
                        className={`flex-1 py-2 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                          scanTab === "samples"
                            ? "bg-white text-slate-900 shadow-xs"
                            : "text-slate-500 hover:text-slate-900"
                        }`}
                      >
                        <Sparkles className="w-4 h-4 text-amber-500" />
                        <span>Sample Placards</span>
                      </button>
                    </div>

                    {/* Error Message if any */}
                    {scanError && (
                      <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800 flex items-start gap-2">
                        <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                        <div>
                          <span className="font-bold block">Scanner Note:</span>
                          <span>{scanError}</span>
                        </div>
                      </div>
                    )}

                    {/* Tab 1: Live Camera Stream */}
                    {scanTab === "camera" && (
                      <div className="space-y-3">
                        <div className="relative bg-slate-900 rounded-2xl overflow-hidden border border-slate-800 p-2 min-h-[260px] flex flex-col items-center justify-center text-center">
                          <div id="dashboard-qr-reader" className="w-full max-w-sm rounded-xl overflow-hidden" />
                          <p className="text-[11px] text-slate-400 mt-2 px-4">
                            Point your camera at a municipal site notice board or ticket QR code.
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Tab 2: Upload Photo / Image File */}
                    {scanTab === "upload" && (
                      <div className="space-y-4">
                        <div className="hidden">
                          <div id="dashboard-file-qr-reader" />
                        </div>
                        <label className="border-2 border-dashed border-slate-300 hover:border-blue-500 bg-slate-50 hover:bg-blue-50/30 rounded-2xl p-8 flex flex-col items-center justify-center text-center transition-all cursor-pointer group">
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleFileUploadScan}
                            className="hidden"
                            disabled={isProcessingFile}
                          />
                          <div className="w-12 h-12 rounded-2xl bg-purple-100 text-purple-600 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                            {isProcessingFile ? (
                              <RefreshCw className="w-6 h-6 animate-spin" />
                            ) : (
                              <Upload className="w-6 h-6" />
                            )}
                          </div>
                          <p className="text-xs font-bold text-slate-800">
                            {isProcessingFile ? "Analyzing QR Image..." : "Click to Upload Notice Photo"}
                          </p>
                          <p className="text-[10px] text-slate-400 mt-1">
                            Supports JPG, PNG, WEBP site placard photographs
                          </p>
                        </label>
                      </div>
                    )}

                    {/* Tab 3: Sample Site Notice Placards (Quick Test Picker) */}
                    {scanTab === "samples" && (
                      <div className="space-y-3">
                        <p className="text-xs text-slate-600 font-medium">
                          Select a sample physical placard to simulate instant scanning and site-notice linking:
                        </p>

                        <div className="space-y-2">
                          {/* Sample 1: PWD Roadwork Placard */}
                          <button
                            onClick={() => {
                              const sampleData = JSON.stringify({
                                noticeId: "PWD-NOTICE-8841",
                                dept: "Public Works Department (PWD)",
                                category: "Roads & Infrastructure",
                                location: "Civil Lines Sector 14 Main Road",
                                issue: "Dangerous Pothole & Unpaved Road Trench Hazard",
                                statutoryCode: "PWD-ACT-2015"
                              });
                              setScannedPayload(sampleData);
                              setScanError(null);
                            }}
                            className="w-full p-3.5 rounded-2xl border border-slate-200 bg-slate-50 hover:bg-blue-50/50 hover:border-blue-300 text-left transition-all cursor-pointer flex items-center justify-between group shadow-2xs"
                          >
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span className="px-2 py-0.5 rounded text-[9px] font-bold font-mono bg-blue-100 text-blue-800">
                                  PWD-NOTICE-8841
                                </span>
                                <span className="text-xs font-bold text-slate-800">Roadwork Hazard Placard</span>
                              </div>
                              <p className="text-[11px] text-slate-500 font-mono">
                                📍 Civil Lines Sector 14 • Public Works Department
                              </p>
                            </div>
                            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all" />
                          </button>

                          {/* Sample 2: Sanitation Dump Site Board */}
                          <button
                            onClick={() => {
                              const sampleData = JSON.stringify({
                                noticeId: "SWM-PLACARD-5510",
                                dept: "Municipal Sanitation HQ",
                                category: "Sanitation",
                                location: "Ward 12 Central Market Gate 3",
                                issue: "Overflowing Open Garbage Dumping Site",
                                statutoryCode: "MSW-RULES-2016"
                              });
                              setScannedPayload(sampleData);
                              setScanError(null);
                            }}
                            className="w-full p-3.5 rounded-2xl border border-slate-200 bg-slate-50 hover:bg-emerald-50/50 hover:border-emerald-300 text-left transition-all cursor-pointer flex items-center justify-between group shadow-2xs"
                          >
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span className="px-2 py-0.5 rounded text-[9px] font-bold font-mono bg-emerald-100 text-emerald-800">
                                  SWM-PLACARD-5510
                                </span>
                                <span className="text-xs font-bold text-slate-800">Ward Waste Cleanliness Board</span>
                              </div>
                              <p className="text-[11px] text-slate-500 font-mono">
                                📍 Ward 12 Central Market • Municipal Sanitation HQ
                              </p>
                            </div>
                            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition-all" />
                          </button>

                          {/* Sample 3: Water Pipeline Outage Board */}
                          <button
                            onClick={() => {
                              const sampleData = JSON.stringify({
                                noticeId: "DJB-PIPE-2219",
                                dept: "Delhi Jal Board",
                                category: "Water Supply",
                                location: "Block B Sector 9 Pipe Junction",
                                issue: "Drinking Water Pipeline Leakage & Contamination",
                                statutoryCode: "WATER-ACT-1974"
                              });
                              setScannedPayload(sampleData);
                              setScanError(null);
                            }}
                            className="w-full p-3.5 rounded-2xl border border-slate-200 bg-slate-50 hover:bg-cyan-50/50 hover:border-cyan-300 text-left transition-all cursor-pointer flex items-center justify-between group shadow-2xs"
                          >
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span className="px-2 py-0.5 rounded text-[9px] font-bold font-mono bg-cyan-100 text-cyan-800">
                                  DJB-PIPE-2219
                                </span>
                                <span className="text-xs font-bold text-slate-800">Jal Board Pipeline Notice</span>
                              </div>
                              <p className="text-[11px] text-slate-500 font-mono">
                                📍 Block B Sector 9 • Delhi Jal Board
                              </p>
                            </div>
                            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-cyan-600 group-hover:translate-x-0.5 transition-all" />
                          </button>

                          {/* Sample 4: Citizen Ticket Verification */}
                          {complaints.length > 0 && (
                            <button
                              onClick={() => {
                                const ticket = complaints[0];
                                setScannedPayload(`https://civicai.app/verify/${ticket.id}`);
                                setScanError(null);
                              }}
                              className="w-full p-3.5 rounded-2xl border border-slate-200 bg-slate-50 hover:bg-purple-50/50 hover:border-purple-300 text-left transition-all cursor-pointer flex items-center justify-between group shadow-2xs"
                            >
                              <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                  <span className="px-2 py-0.5 rounded text-[9px] font-bold font-mono bg-purple-100 text-purple-800">
                                    #{complaints[0].id}
                                  </span>
                                  <span className="text-xs font-bold text-slate-800">Existing Grievance Ticket Pass</span>
                                </div>
                                <p className="text-[11px] text-slate-500 font-mono">
                                  {complaints[0].analysis?.complaintDraft?.title || complaints[0].department}
                                </p>
                              </div>
                              <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-purple-600 group-hover:translate-x-0.5 transition-all" />
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  /* Scanned Results Display Card */
                  <div className="space-y-5">
                    {(() => {
                      const parsed = parseScannedQR(scannedPayload);

                      if (parsed.matched) {
                        return (
                          <div className="bg-emerald-50/60 border border-emerald-200 rounded-2xl p-5 space-y-4">
                            <div className="flex items-center gap-2 text-emerald-800 text-xs font-bold uppercase font-mono tracking-wider">
                              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                              Authentic Ticket Match Found
                            </div>

                            <div className="bg-white p-4 rounded-xl border border-emerald-200/80 space-y-2 shadow-xs">
                              <div className="flex justify-between items-start">
                                <span className="text-[10px] font-mono font-bold text-slate-400">Ref: #{parsed.matched.id}</span>
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                                  {parsed.matched.status}
                                </span>
                              </div>
                              <h4 className="text-sm font-bold text-slate-800">
                                {parsed.matched.analysis?.complaintDraft?.title || "Civic Complaint"}
                              </h4>
                              <div className="grid grid-cols-2 gap-2 text-xs pt-1 border-t border-slate-100">
                                <div>
                                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Department</span>
                                  <span className="font-semibold text-slate-700">{parsed.matched.department}</span>
                                </div>
                                <div>
                                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Priority</span>
                                  <span className="font-semibold text-slate-700">{parsed.matched.priority}</span>
                                </div>
                              </div>
                            </div>

                            <div className="flex flex-col sm:flex-row gap-2">
                              <button
                                onClick={() => {
                                  setIsScannerOpen(false);
                                  onSelectComplaint(parsed.matched!);
                                }}
                                className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-sm cursor-pointer"
                              >
                                <ExternalLink className="w-4 h-4" />
                                Open Grievance Tracker
                              </button>
                              <button
                                onClick={() => {
                                  setScannedPayload(null);
                                  setScanError(null);
                                }}
                                className="py-2.5 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs cursor-pointer"
                              >
                                Scan Another
                              </button>
                            </div>
                          </div>
                        );
                      }

                      if (parsed.parsedData) {
                        const data = parsed.parsedData;
                        return (
                          <div className="bg-blue-50/60 border border-blue-200 rounded-2xl p-5 space-y-4">
                            <div className="flex items-center gap-2 text-blue-900 text-xs font-bold uppercase font-mono tracking-wider">
                              <ShieldCheck className="w-4 h-4 text-blue-600" />
                              Verified Municipal Site Notice Board
                            </div>

                            <div className="bg-white p-4 rounded-xl border border-blue-200/80 space-y-3 shadow-xs">
                              <div className="flex justify-between items-start">
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold font-mono bg-blue-100 text-blue-800">
                                  Notice Ref: {data.noticeId || "SITE-NOTICE-2026"}
                                </span>
                                {data.statutoryCode && (
                                  <span className="text-[10px] font-mono text-slate-400">
                                    Law Code: {data.statutoryCode}
                                  </span>
                                )}
                              </div>

                              <div className="space-y-1">
                                <h4 className="text-sm font-bold text-slate-900">
                                  {data.issue || "Municipal Hazard Site Notice"}
                                </h4>
                                <p className="text-xs text-slate-600 flex items-center gap-1">
                                  <MapPin className="w-3.5 h-3.5 text-red-500" />
                                  {data.location || "Civil Lines Sector"}
                                </p>
                              </div>

                              <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-slate-100">
                                <div>
                                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Department</span>
                                  <span className="font-semibold text-slate-800">{data.dept || "PWD"}</span>
                                </div>
                                <div>
                                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Category</span>
                                  <span className="font-semibold text-slate-800">{data.category || "Infrastructure"}</span>
                                </div>
                              </div>
                            </div>

                            <div className="flex flex-col sm:flex-row gap-2">
                              <button
                                onClick={() => {
                                  setIsScannerOpen(false);
                                  onNavigate("assistant", data.category || "Sanitation");
                                }}
                                className="flex-1 py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-sm cursor-pointer"
                              >
                                <FilePlus className="w-4 h-4" />
                                Link Notice & File Complaint
                              </button>

                              <button
                                onClick={() => {
                                  setScannedPayload(null);
                                  setScanError(null);
                                }}
                                className="py-2.5 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs cursor-pointer"
                              >
                                Scan Another
                              </button>
                            </div>
                          </div>
                        );
                      }

                      return (
                        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4">
                          <div className="flex items-center gap-2 text-slate-800 text-xs font-bold uppercase font-mono tracking-wider">
                            <QrCode className="w-4 h-4 text-purple-600" />
                            Scanned QR Payload
                          </div>

                          <div className="p-3 bg-white rounded-xl border border-slate-200 text-xs font-mono text-slate-700 break-all">
                            {scannedPayload}
                          </div>

                          <div className="flex flex-col sm:flex-row gap-2">
                            <button
                              onClick={() => {
                                setIsScannerOpen(false);
                                onNavigate("assistant");
                              }}
                              className="flex-1 py-2.5 px-4 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-sm cursor-pointer"
                            >
                              <FilePlus className="w-4 h-4" />
                              Draft Grievance with this Notice
                            </button>

                            <button
                              onClick={() => {
                                setScannedPayload(null);
                                setScanError(null);
                              }}
                              className="py-2.5 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs cursor-pointer"
                            >
                              Scan Another
                            </button>
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
