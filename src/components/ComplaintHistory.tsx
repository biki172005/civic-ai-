import { useState, useEffect, useRef } from "react";
import { Complaint, ComplaintStatus } from "../types";
import { generateComplaintPDF } from "../utils/pdfGenerator";
import { TRANSLATIONS, Language } from "../utils/translations";
import { QRCodeSVG } from "qrcode.react";
import { 
  Search, 
  Filter, 
  MapPin, 
  Clock, 
  CheckCircle2, 
  Building2, 
  FileText, 
  Calendar, 
  Play, 
  ChevronRight, 
  X, 
  Globe, 
  Copy, 
  Download, 
  FileDown,
  ChevronLeft,
  Briefcase,
  ExternalLink,
  ShieldCheck,
  Loader2,
  AlertCircle,
  Star,
  Layers,
  FileSpreadsheet,
  Share2,
  Trash2,
  Plus,
  QrCode,
  Printer,
  Check,
  Smartphone,
  Mail,
  Send,
  Mic,
  MicOff,
  Volume2,
  Sparkles
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface ComplaintHistoryProps {
  language: Language;
  theme: "slate" | "emerald";
  complaints: Complaint[];
  selectedComplaint: Complaint | null;
  onSelectComplaint: (complaint: Complaint | null) => void;
  onUpdateComplaintStatus: (id: string, nextStatus: ComplaintStatus, comment: string) => void;
  onUpdateComplaintFeedback: (id: string, rating: number, comment: string) => void;
  onToggleBookmark: (id: string) => void;
  onDuplicateComplaint: (complaint: Complaint) => void;
  onAddEvidenceFile: (complaintId: string, fileName: string) => void;
}

export default function ComplaintHistory({
  language,
  theme,
  complaints,
  selectedComplaint,
  onSelectComplaint,
  onUpdateComplaintStatus,
  onUpdateComplaintFeedback,
  onToggleBookmark,
  onDuplicateComplaint,
  onAddEvidenceFile
}: ComplaintHistoryProps) {
  const t = TRANSLATIONS[language];
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [categoryFilter, setCategoryFilter] = useState<string>("All");
  const [letterLang, setLetterLang] = useState<"english" | "hindi">("english");
  const [customComment, setCustomComment] = useState("");
  const [pdfGenerating, setPdfGenerating] = useState(false);
  
  // Local pagination
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 5;

  const [toast, setToast] = useState<{
    message: string;
    type: "loading" | "success" | "error";
  } | null>(null);

  // Local evidence upload mock inside dossier details
  const [newEvidenceName, setNewEvidenceName] = useState("");

  // Post-resolution feedback state
  const [userRating, setUserRating] = useState(0);
  const [userFeedbackComment, setUserFeedbackComment] = useState("");
  const [hoverRating, setHoverRating] = useState(0);
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  // Share Complaint & QR Code state
  const [shareModalComplaint, setShareModalComplaint] = useState<Complaint | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [qrFormat, setQrFormat] = useState<"url" | "officerPayload">("url");

  // Sync feedback inputs when selected complaint changes or updates
  useEffect(() => {
    if (selectedComplaint) {
      setUserRating(selectedComplaint.feedback?.rating || 0);
      setUserFeedbackComment(selectedComplaint.feedback?.comment || "");
    } else {
      setUserRating(0);
      setUserFeedbackComment("");
    }
  }, [selectedComplaint]);

  // Voice-to-Text Dictation Handler for Resolution Feedback
  const toggleListening = () => {
    if (isListening) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsListening(false);
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setToast({
        message: language === "english" 
          ? "Voice dictation is not supported by your current browser. Please try Google Chrome or Edge." 
          : "आपकी वर्तमान ब्राउज़र द्वारा आवाज़ डिक्टेशन समर्थित नहीं है। कृपया गूगल क्रोम या एज का उपयोग करें।",
        type: "error"
      });
      setTimeout(() => setToast(null), 3000);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = language === "hindi" ? "hi-IN" : "en-US";

      recognition.onstart = () => {
        setIsListening(true);
        setToast({
          message: language === "english" ? "Voice dictation active! Speak your feedback now..." : "आवाज़ डिक्टेशन सक्रिय है! अब अपनी प्रतिक्रिया बोलें...",
          type: "loading"
        });
        setTimeout(() => setToast(null), 2500);
      };

      recognition.onresult = (event: any) => {
        let currentTranscript = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          currentTranscript += event.results[i][0].transcript;
        }
        if (currentTranscript) {
          setUserFeedbackComment((prev) => {
            const base = prev.trim();
            return base ? `${base} ${currentTranscript.trim()}` : currentTranscript.trim();
          });
        }
      };

      recognition.onerror = (event: any) => {
        console.error("Speech recognition error:", event.error);
        setIsListening(false);
        setToast({
          message: language === "english" ? `Voice input error: ${event.error}` : "आवाज़ इनपुट त्रुटि।",
          type: "error"
        });
        setTimeout(() => setToast(null), 3000);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      console.error("Failed to start speech recognition", err);
      setIsListening(false);
    }
  };

  const handleDownloadPDF = async () => {
    if (!selectedComplaint) return;
    try {
      setPdfGenerating(true);
      setToast({
        message: `Compiling official dossier & generating ${letterLang === "hindi" ? "Hindi" : "English"} PDF...`,
        type: "loading"
      });
      const pdfBytes = await generateComplaintPDF(selectedComplaint, letterLang);
      const blob = new Blob([pdfBytes], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `CivicAI_Complaint_${selectedComplaint.id}_${letterLang}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      setToast({
        message: "PDF downloaded successfully!",
        type: "success"
      });
      setTimeout(() => {
        setToast(null);
      }, 3500);
    } catch (err) {
      console.error("Error generating complaint PDF:", err);
      setToast({
        message: "Failed to generate PDF. Please try again.",
        type: "error"
      });
      setTimeout(() => {
        setToast(null);
      }, 4000);
    } finally {
      setPdfGenerating(false);
    }
  };

  const handleExportCSV = () => {
    try {
      const headers = ["Grievance ID", "Citizen Name", "Category", "Department", "Priority", "Status", "Created Date", "Sector Location"];
      const rows = filtered.map(c => [
        c.id,
        c.citizenName,
        c.category,
        c.department,
        c.priority,
        c.status,
        new Date(c.createdAt).toLocaleDateString(),
        c.location || "Civil Lines"
      ]);
      const csvContent = "data:text/csv;charset=utf-8," 
        + [headers.join(","), ...rows.map(e => e.map(val => `"${val.replace(/"/g, '""')}"`).join(","))].join("\n");
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", "CivicAI_Grievance_Dossier_List.csv");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setToast({
        message: "CSV Dossier exported successfully!",
        type: "success"
      });
      setTimeout(() => setToast(null), 2500);
    } catch (e) {
      console.error(e);
      alert("Error exporting CSV data.");
    }
  };

  const handleOpenShareModal = (complaint: Complaint) => {
    setShareModalComplaint(complaint);
    setCopiedLink(false);
    setCopiedSummary(false);
  };

  const handleShareDossier = () => {
    if (selectedComplaint) {
      handleOpenShareModal(selectedComplaint);
    }
  };

  const getQRValue = (complaint: Complaint) => {
    if (qrFormat === "url") {
      return `https://civicai.app/verify/${complaint.id}`;
    }
    return JSON.stringify({
      civicai_ticket: complaint.id,
      citizen: complaint.citizenName,
      category: complaint.category,
      department: complaint.department,
      status: complaint.status,
      location: complaint.location || "Civil Lines",
      legal_act: complaint.analysis?.legalGuide.act || "N/A"
    });
  };

  const getFormattedShareText = (complaint: Complaint) => {
    return `🚨 CIVICAI OFFICIAL GRIEVANCE DOSSIER\n📍 Ticket Ref: #${complaint.id}\n👤 Citizen: ${complaint.citizenName}\n🏢 Department: ${complaint.department}\n📂 Category: ${complaint.category}\n⚡ Status: ${complaint.status}\n📍 Sector: ${complaint.location || "Civil Lines"}\n⚖️ Legislation: ${complaint.analysis?.legalGuide.act || "N/A"}\n🔗 Verification URL: https://civicai.app/verify/${complaint.id}`;
  };

  const handleDownloadQR = () => {
    if (!shareModalComplaint) return;
    const svgElement = document.getElementById("complaint-qr-code-svg");
    if (!svgElement) return;
    const svgData = new XMLSerializer().serializeToString(svgElement);
    const svgBlob = new Blob([svgData], { type: "image/svg+xml;charset=utf-8" });
    const svgUrl = URL.createObjectURL(svgBlob);
    const downloadLink = document.createElement("a");
    downloadLink.href = svgUrl;
    downloadLink.download = `CivicAI_Grievance_QR_${shareModalComplaint.id}.svg`;
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
    URL.revokeObjectURL(svgUrl);
    setToast({
      message: "Grievance QR Code downloaded successfully!",
      type: "success"
    });
    setTimeout(() => setToast(null), 2500);
  };

  const handleCopyShareLink = (complaint: Complaint) => {
    const url = `https://civicai.app/verify/${complaint.id}`;
    navigator.clipboard.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
    setToast({
      message: "Grievance verification URL copied to clipboard!",
      type: "success"
    });
    setTimeout(() => setToast(null), 2500);
  };

  const handleCopySummary = (complaint: Complaint) => {
    const text = getFormattedShareText(complaint);
    navigator.clipboard.writeText(text);
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2000);
    setToast({
      message: "Formatted grievance summary copied to clipboard!",
      type: "success"
    });
    setTimeout(() => setToast(null), 2500);
  };

  const handleShareWhatsApp = (complaint: Complaint) => {
    const text = getFormattedShareText(complaint);
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, "_blank");
  };

  const handleShareEmail = (complaint: Complaint) => {
    const text = getFormattedShareText(complaint);
    const subject = `Official Grievance Dossier #${complaint.id} - ${complaint.department}`;
    window.open(`mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`, "_blank");
  };

  const handlePrintPass = () => {
    window.print();
  };

  const handleAddLocalEvidence = () => {
    if (!selectedComplaint || !newEvidenceName.trim()) return;
    onAddEvidenceFile(selectedComplaint.id, newEvidenceName.trim());
    setNewEvidenceName("");
    setToast({
      message: "Evidence file uploaded & validated in mock sandbox!",
      type: "success"
    });
    setTimeout(() => setToast(null), 2500);
  };

  const categories = ["All", ...Array.from(new Set(complaints.map(c => c.category)))];
  const statuses = ["All", "Submitted", "Under Review", "Assigned", "Inspection", "Resolved", "Draft"];

  // Filter complaints
  const filtered = complaints.filter(c => {
    const matchesSearch = 
      c.id.toLowerCase().includes(search.toLowerCase()) ||
      c.category.toLowerCase().includes(search.toLowerCase()) ||
      c.department.toLowerCase().includes(search.toLowerCase()) ||
      c.description.toLowerCase().includes(search.toLowerCase()) ||
      c.citizenName.toLowerCase().includes(search.toLowerCase());
      
    const matchesStatus = statusFilter === "All" || c.status === statusFilter;
    const matchesCategory = categoryFilter === "All" || c.category === categoryFilter;

    return matchesSearch && matchesStatus && matchesCategory;
  });

  // Pagination bounds
  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
  const paginatedComplaints = filtered.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  const getPriorityBadge = (priority: string) => {
    const colors = {
      Emergency: "bg-red-50 text-red-700 border-red-200",
      High: "bg-orange-50 text-orange-700 border-orange-200",
      Medium: "bg-blue-50 text-blue-700 border-blue-200",
      Low: "bg-slate-50 text-slate-600 border-slate-200"
    };
    return (
      <span className={`px-2 py-0.5 rounded-md text-[9px] font-mono font-bold uppercase border ${colors[priority as keyof typeof colors] || "bg-slate-50 text-slate-500 border-slate-200"}`}>
        {priority}
      </span>
    );
  };

  const getStatusBadge = (status: ComplaintStatus) => {
    const colors = {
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
      <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${colors[status] || "text-slate-600 bg-slate-50"}`}>
        {status}
      </span>
    );
  };

  // Calculates completion percentage & milestone information based on current status & timeline array
  const getComplaintProgress = (complaint: Complaint) => {
    const status = complaint.status;
    const timeline = complaint.timeline || [];

    if (status === "Resolved") {
      return {
        percentage: 100,
        label: "100% Resolved",
        stageText: "Resolved & Closed",
        color: "bg-emerald-500",
        textColor: "text-emerald-700",
        bgColor: "bg-emerald-50",
        borderColor: "border-emerald-200"
      };
    }
    if (status === "Rejected") {
      return {
        percentage: 100,
        label: "100% Closed (Rejected)",
        stageText: "Rejected by Department",
        color: "bg-red-500",
        textColor: "text-red-700",
        bgColor: "bg-red-50",
        borderColor: "border-red-200"
      };
    }
    if (status === "Draft") {
      return {
        percentage: 10,
        label: "10% Draft",
        stageText: "Draft Pending Submission",
        color: "bg-purple-500",
        textColor: "text-purple-700",
        bgColor: "bg-purple-50",
        borderColor: "border-purple-200"
      };
    }
    if (status === "Escalated") {
      return {
        percentage: 85,
        label: "85% Escalated",
        stageText: "Escalated to Nodal Officer",
        color: "bg-rose-500",
        textColor: "text-rose-700",
        bgColor: "bg-rose-50",
        borderColor: "border-rose-200"
      };
    }

    const sequence: ComplaintStatus[] = ["Submitted", "Under Review", "Assigned", "Inspection", "Resolved"];
    const currentIdx = sequence.indexOf(status);

    // Calculate progress based on stage index in standard lifecycle
    let stagePercent = 20;
    if (currentIdx !== -1) {
      stagePercent = Math.min(100, Math.round(((currentIdx + 1) / sequence.length) * 100));
    } else {
      const stepsCount = Math.min(5, Math.max(1, timeline.length));
      stagePercent = Math.round((stepsCount / 5) * 100);
    }

    const stageNumber = currentIdx !== -1 ? currentIdx + 1 : Math.min(5, timeline.length || 1);

    return {
      percentage: stagePercent,
      label: `${stagePercent}% Complete`,
      stageText: `Stage ${stageNumber} of 5: ${status}`,
      color: stagePercent >= 80 ? "bg-emerald-500" : stagePercent >= 60 ? "bg-indigo-500" : stagePercent >= 40 ? "bg-blue-500" : "bg-amber-500",
      textColor: stagePercent >= 80 ? "text-emerald-700" : stagePercent >= 60 ? "text-indigo-700" : stagePercent >= 40 ? "text-blue-700" : "text-amber-700",
      bgColor: stagePercent >= 80 ? "bg-emerald-50" : stagePercent >= 60 ? "bg-indigo-50" : stagePercent >= 40 ? "bg-blue-50" : "bg-amber-50",
      borderColor: stagePercent >= 80 ? "border-emerald-200" : stagePercent >= 60 ? "border-indigo-200" : stagePercent >= 40 ? "border-blue-200" : "border-amber-200"
    };
  };

  // Simulates stepping through government workflow
  const handlePromoteStatus = (current: Complaint) => {
    const sequence: ComplaintStatus[] = ["Submitted", "Under Review", "Assigned", "Inspection", "Resolved"];
    const idx = sequence.indexOf(current.status);
    if (idx !== -1 && idx < sequence.length - 1) {
      const next = sequence[idx + 1];
      const comments = {
        "Under Review": "The Administrative Cell has initialized evaluation. Verification of legal applicability in progress.",
        Assigned: `Assigned formally to the Lead Field Officer / Senior Inspector at ${current.department}.`,
        Inspection: "On-site physical inspection initiated. Verification team dispatched with reference number.",
        Resolved: "Remedial actions completed. Sanitation/Infrastructure repairs verify successful. Issue formal closure resolved."
      };
      const commentText = customComment.trim() || comments[next as keyof typeof comments] || "Status updated by administrative agency.";
      onUpdateComplaintStatus(current.id, next, commentText);
      setCustomComment("");
    }
  };

  const primaryBtn = theme === "emerald" ? "bg-emerald-600 hover:bg-emerald-700" : "bg-blue-600 hover:bg-blue-700";
  const primaryText = theme === "emerald" ? "text-emerald-600" : "text-blue-600";

  return (
    <div className="space-y-6 animate-fadeIn" id="complaints-history-page">
      {/* Detail Screen Split Overlay */}
      {selectedComplaint ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Back button row */}
          <div className="lg:col-span-3 flex justify-between items-center bg-slate-100/50 p-2.5 rounded-xl border border-slate-200">
            <button
              onClick={() => onSelectComplaint(null)}
              className="flex items-center gap-1.5 text-xs text-slate-600 hover:text-slate-900 font-semibold cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" /> {language === "english" ? "Back to Complaints List" : "शिकायतों की सूची पर वापस जाएं"}
            </button>
            <div className="flex items-center gap-3">
              <button
                onClick={handleDownloadPDF}
                disabled={pdfGenerating}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border bg-white hover:bg-rose-50 text-slate-700 hover:text-rose-700 text-xs font-semibold transition-all cursor-pointer shadow-sm disabled:opacity-50"
                title="Export complaint letter as a formal PDF document"
              >
                <FileDown className={`w-3.5 h-3.5 text-rose-500 ${pdfGenerating ? "animate-spin" : ""}`} />
                {pdfGenerating ? "Exporting..." : "Export to PDF"}
              </button>
              <button
                onClick={() => onToggleBookmark(selectedComplaint.id)}
                className="p-1.5 rounded-lg border bg-white text-slate-400 hover:text-amber-500 transition-colors cursor-pointer"
                title="Pin to Dashboard"
              >
                <Star className={`w-3.5 h-3.5 ${selectedComplaint.bookmarked ? "fill-amber-400 text-amber-400" : ""}`} />
              </button>
              <button
                onClick={() => handleOpenShareModal(selectedComplaint)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border bg-white hover:bg-blue-50 text-slate-700 hover:text-blue-700 text-xs font-semibold transition-all cursor-pointer shadow-sm"
                title="Share Grievance & QR Code"
              >
                <QrCode className="w-3.5 h-3.5 text-blue-600" />
                <span>Share QR</span>
              </button>
              <span className="text-xs font-mono font-bold text-slate-500">
                Ref: {selectedComplaint.id}
              </span>
            </div>
          </div>

          {/* Left panel: Info, Letters & Document controls */}
          <div className="lg:col-span-2 space-y-6">
            <div className="p-6 rounded-2xl border border-white/50 bg-white/45 backdrop-blur-xl shadow-md space-y-6">
              {/* Header Title */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    {getPriorityBadge(selectedComplaint.priority)}
                    {getStatusBadge(selectedComplaint.status)}
                  </div>
                  <h3 className="text-lg font-display font-bold text-slate-800 pt-1">
                    {selectedComplaint.analysis?.complaintDraft?.title || "Draft Grievance"}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {language === "english" ? "Filed by" : "द्वारा प्रस्तुत"} {selectedComplaint.citizenName} {language === "english" ? "on" : "दिनांक"} {new Date(selectedComplaint.createdAt).toLocaleString()}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => handleOpenShareModal(selectedComplaint)}
                    className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs transition-all shadow-sm active:scale-95 cursor-pointer"
                  >
                    <QrCode className="w-4 h-4 text-blue-600" />
                    <span>Share QR Code</span>
                  </button>

                  <button
                    onClick={handleDownloadPDF}
                    disabled={pdfGenerating}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-white font-bold text-xs transition-all shadow-md active:scale-95 cursor-pointer ${
                      pdfGenerating ? "bg-rose-400 cursor-not-allowed animate-pulse" : "bg-rose-600 hover:bg-rose-700"
                    }`}
                  >
                    <FileDown className="w-4 h-4" />
                    {pdfGenerating ? "Exporting PDF..." : "Export to PDF"}
                  </button>
                </div>
              </div>

              {/* Citizen description */}
              <div className="space-y-1.5 p-4 bg-slate-50 rounded-xl border border-slate-150">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Grievance Description</span>
                <p className="text-xs text-slate-700 leading-relaxed font-sans">
                  {selectedComplaint.description}
                </p>
              </div>

              {/* Draft Viewer Accordion */}
              <div className="space-y-4 pt-2 border-t border-slate-100">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <div className="space-y-0.5">
                    <h4 className="text-sm font-bold text-slate-800">{language === "english" ? "Bilingual Complaint Letter" : "द्विभाषी शिकायत पत्र"}</h4>
                    <p className="text-xs text-slate-500">{language === "english" ? "The drafted formal submission letters" : "तैयार किया गया शिकायत पत्र प्रारूप"}</p>
                  </div>

                  <div className="flex items-center gap-2 self-end">
                    <div className="flex bg-slate-100 p-0.5 rounded-lg text-[11px]">
                      <button
                        onClick={() => setLetterLang("english")}
                        className={`px-2.5 py-1 rounded-md font-semibold transition-all ${
                          letterLang === "english" ? "bg-white text-slate-800 shadow-sm" : "text-slate-500"
                        }`}
                      >
                        English
                      </button>
                      <button
                        onClick={() => setLetterLang("hindi")}
                        className={`px-2.5 py-1 rounded-md font-semibold transition-all ${
                          letterLang === "hindi" ? "bg-white text-slate-800 shadow-sm" : "text-slate-500"
                        }`}
                      >
                        हिन्दी
                      </button>
                    </div>

                    <button
                      onClick={handleDownloadPDF}
                      disabled={pdfGenerating}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-white text-[11px] font-semibold transition-all shadow-sm active:scale-95 ${
                        pdfGenerating 
                          ? "bg-blue-450 cursor-not-allowed" 
                          : primaryBtn
                      }`}
                    >
                      <Download className={`w-3.5 h-3.5 ${pdfGenerating ? "animate-pulse" : ""}`} />
                      {pdfGenerating ? "Generating..." : "Download PDF"}
                    </button>
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-slate-200/60 bg-slate-50/50 text-xs font-mono leading-relaxed max-h-80 overflow-y-auto whitespace-pre-wrap">
                  {letterLang === "english" 
                    ? selectedComplaint.analysis?.complaintDraft?.bodyEnglish 
                    : selectedComplaint.analysis?.complaintDraft?.bodyHindi
                  }
                </div>
              </div>
            </div>

            {/* Evidence & File Manager inside historical complaint dossier */}
            <div className="p-6 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-4">
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-emerald-600" /> Dossier Evidence Vault
                </h4>
                <p className="text-xs text-slate-500">Manage, preview, or insert extra supporting evidence documents.</p>
              </div>

              {/* Upload input */}
              <div className="flex gap-2.5">
                <input
                  type="text"
                  placeholder="Insert evidence filename (e.g. meter_bill_june.pdf)"
                  value={newEvidenceName}
                  onChange={(e) => setNewEvidenceName(e.target.value)}
                  className="flex-1 px-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50/20"
                />
                <button
                  onClick={handleAddLocalEvidence}
                  disabled={!newEvidenceName.trim()}
                  className={`px-4 py-2 rounded-lg ${primaryBtn} text-white font-bold text-xs flex items-center gap-1.5 disabled:opacity-50`}
                >
                  <Plus className="w-3.5 h-3.5" /> Insert File
                </button>
              </div>

              {/* Previews */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {(!selectedComplaint.evidenceFiles || selectedComplaint.evidenceFiles.length === 0) ? (
                  <p className="text-[11px] text-slate-400 col-span-2">No evidence materials attached to this docket yet.</p>
                ) : (
                  selectedComplaint.evidenceFiles.map((file, i) => (
                    <div key={i} className="p-2.5 rounded-lg border border-slate-200 bg-slate-50/40 flex items-center gap-2.5 text-xs">
                      <span className="text-lg bg-white p-1 rounded border">📁</span>
                      <div className="min-w-0">
                        <p className="font-bold text-slate-700 truncate">{file}</p>
                        <p className="text-[9px] font-mono text-slate-400">Sandbox Validated • Live Ref</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Department Office detail info */}
            <div className="p-6 rounded-2xl border border-white/50 bg-white/45 backdrop-blur-xl shadow-md grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5" /> Department Office Branch
                </h4>
                <div>
                  <h5 className="text-sm font-bold text-slate-800">{selectedComplaint.analysis?.nearbyOffice.name}</h5>
                  <p className="text-xs text-slate-500 mt-1">{selectedComplaint.analysis?.nearbyOffice.address}</p>
                </div>
                <div className="text-xs text-slate-500 space-y-1 font-mono">
                  <p>📞 Contact: {selectedComplaint.analysis?.nearbyOffice.contact}</p>
                  <p>⏱ Timings: {selectedComplaint.analysis?.nearbyOffice.timing}</p>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" /> Statutory Legislation
                </h4>
                <div className="p-3 bg-indigo-50 border border-indigo-100 rounded-xl space-y-1">
                  <h5 className="text-xs font-bold text-indigo-900">{selectedComplaint.analysis?.legalGuide.act}</h5>
                  <p className="text-[11px] text-indigo-700 leading-normal font-medium">{selectedComplaint.analysis?.legalGuide.citizenRights}</p>
                </div>
                <p className="text-[10px] text-slate-400 leading-tight">
                  Escalation timeline applies if no initial response is received within {selectedComplaint.analysis?.legalGuide.escalationTimeline}.
                </p>
              </div>
            </div>
          </div>

          {/* Right panel: Timeline Progress Tracker */}
          <div className="space-y-6">
            <div className="p-6 rounded-2xl border border-white/50 bg-white/45 backdrop-blur-xl shadow-md space-y-6 flex flex-col justify-between min-h-[460px]">
              <div className="space-y-5">
                <div>
                  <h3 className="text-base font-display font-bold text-slate-800">{t.timelineAuditLog}</h3>
                  <p className="text-xs text-slate-500">Official log of review updates and department compliance</p>
                </div>

                {/* Visual Completion Percentage Progress Bar & Lifecycle Stepper */}
                {(() => {
                  const detailProgress = getComplaintProgress(selectedComplaint);
                  const sequence: ComplaintStatus[] = ["Submitted", "Under Review", "Assigned", "Inspection", "Resolved"];
                  const currentIdx = sequence.indexOf(selectedComplaint.status);

                  return (
                    <div className="p-4 bg-slate-50/80 border border-slate-200 rounded-2xl space-y-3">
                      <div className="flex justify-between items-center">
                        <div>
                          <span className="text-[10px] font-mono uppercase font-bold text-slate-400 block">Overall Completion</span>
                          <span className={`text-xs font-extrabold ${detailProgress.textColor}`}>
                            {detailProgress.stageText}
                          </span>
                        </div>
                        <span className={`text-xs font-black px-2.5 py-1 rounded-xl border ${detailProgress.bgColor} ${detailProgress.borderColor} ${detailProgress.textColor} shadow-2xs`}>
                          {detailProgress.percentage}%
                        </span>
                      </div>

                      {/* Visual Animated Bar */}
                      <div className="w-full bg-slate-200/80 rounded-full h-2.5 overflow-hidden border border-slate-300/60 p-0.5 shadow-inner">
                        <div
                          className={`h-full rounded-full transition-all duration-700 ease-out ${detailProgress.color}`}
                          style={{ width: `${detailProgress.percentage}%` }}
                        />
                      </div>

                      {/* Stage Checkpoints Stepper */}
                      <div className="grid grid-cols-5 gap-1 pt-1">
                        {sequence.map((stageName, i) => {
                          const isPassed = currentIdx >= i || selectedComplaint.status === "Resolved";
                          const isCurrent = currentIdx === i;

                          return (
                            <div key={stageName} className="flex flex-col items-center text-center space-y-1">
                              <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold transition-all ${
                                isPassed
                                  ? "bg-emerald-600 text-white shadow-2xs"
                                  : "bg-slate-200 text-slate-500"
                              }`}>
                                {isPassed ? "✓" : i + 1}
                              </div>
                              <span className={`text-[9px] font-medium leading-tight line-clamp-1 ${
                                isCurrent ? "font-bold text-blue-700" : isPassed ? "text-slate-700" : "text-slate-400"
                              }`}>
                                {stageName}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })()}

                {/* Vertical Timeline SVG/Nodes */}
                <div className="relative pl-5 space-y-5 border-l-2 border-slate-100 py-2">
                  {selectedComplaint.timeline.map((log, idx) => {
                    const isLast = idx === selectedComplaint.timeline.length - 1;
                    return (
                      <div key={idx} className="relative group">
                        {/* Node Icon indicator */}
                        <span className={`absolute -left-[27px] top-0.5 w-3.5 h-3.5 rounded-full border-2 bg-white flex items-center justify-center transition-all ${
                          isLast ? "border-blue-500 ring-4 ring-blue-50" : "border-slate-300"
                        }`} />
                        
                        <div className="space-y-0.5">
                          <div className="flex justify-between items-baseline gap-2">
                            <span className={`text-xs font-bold uppercase ${
                              isLast ? "text-blue-600 font-bold" : "text-slate-700 font-semibold"
                            }`}>
                              {log.status}
                            </span>
                            <span className="text-[9px] font-mono text-slate-400">
                              {new Date(log.updatedAt).toLocaleDateString()}
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 leading-relaxed font-sans pt-1">
                            {log.comment}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Simulate Status updates controller */}
              {selectedComplaint.status !== "Resolved" && selectedComplaint.status !== "Draft" && (
                <div className="pt-4 border-t border-slate-100 space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <div className="space-y-1">
                    <h5 className="text-xs font-bold text-slate-700 uppercase tracking-wide flex items-center gap-1">
                      <Play className="w-3.5 h-3.5 text-blue-600 fill-blue-600" /> Admin Sandbox Controller
                    </h5>
                    <p className="text-[10px] text-slate-500 leading-tight">
                      Simulate official agency actions in this demonstration environment to test complaint lifecycle
                    </p>
                  </div>

                  <input
                    type="text"
                    placeholder="Add manual custom admin remark (optional)"
                    value={customComment}
                    onChange={(e) => setCustomComment(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs"
                  />

                  <button
                    onClick={() => handlePromoteStatus(selectedComplaint!)}
                    className={`w-full py-2 rounded-lg text-white font-semibold text-xs transition-all shadow-md active:scale-95 flex items-center justify-center gap-1.5 ${primaryBtn} cursor-pointer`}
                    id="btn-simulate-promote"
                  >
                    Promote Complaint Stage <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* Post-resolution feedback section */}
              {selectedComplaint.status === "Resolved" && (
                <div className="pt-4 border-t border-slate-150 space-y-4 bg-emerald-50/40 p-4 rounded-xl border border-emerald-100 shadow-sm animate-fadeIn">
                  <div className="space-y-1">
                    <h5 className="text-xs font-bold text-emerald-800 uppercase tracking-wide flex items-center gap-1.5">
                      <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                      {language === "english" ? "Resolution Feedback" : "समाधान प्रतिक्रिया"}
                    </h5>
                    <p className="text-[10px] text-slate-500 leading-normal">
                      {selectedComplaint.feedback?.rating 
                        ? (language === "english" ? "Thank you for rating your resolution experience! Your rating is tracked below." : "समाधान अनुभव को रेट करने के लिए धन्यवाद! आपकी रेटिंग नीचे ट्रैक की गई है।")
                        : (language === "english" ? "How satisfied are you with the resolution process? Rate your experience to help us improve." : "आप समाधान प्रक्रिया से कितने संतुष्ट हैं? सुधार में हमारी मदद के लिए अपने अनुभव को रेट करें।")
                      }
                    </p>
                  </div>

                  {/* Stars Selector */}
                  <div className="flex flex-col items-center gap-2 py-1">
                    <div className="flex items-center gap-1.5">
                      {[1, 2, 3, 4, 5].map((star) => {
                        const isFilled = hoverRating ? star <= hoverRating : star <= userRating;
                        return (
                          <button
                            key={star}
                            disabled={!!selectedComplaint.feedback?.rating}
                            onClick={() => setUserRating(star)}
                            onMouseEnter={() => !selectedComplaint.feedback?.rating && setHoverRating(star)}
                            onMouseLeave={() => !selectedComplaint.feedback?.rating && setHoverRating(0)}
                            className={`p-1 transition-all focus:outline-none ${
                              selectedComplaint.feedback?.rating ? "cursor-default" : "cursor-pointer hover:scale-110 active:scale-95"
                            }`}
                          >
                            <Star 
                              className={`w-6 h-6 transition-colors ${
                                isFilled 
                                  ? "text-amber-500 fill-amber-400" 
                                  : "text-slate-300"
                              }`} 
                            />
                          </button>
                        );
                      })}
                    </div>
                    {userRating > 0 && (
                      <span className="text-[10px] font-mono font-bold text-slate-600">
                        {userRating === 1 ? (language === "english" ? "Very Dissatisfied" : "बहुत असंतुष्ट") :
                         userRating === 2 ? (language === "english" ? "Dissatisfied" : "असंतुष्ट") :
                         userRating === 3 ? (language === "english" ? "Neutral" : "सामान्य") :
                         userRating === 4 ? (language === "english" ? "Satisfied" : "संतुष्ट") : 
                         (language === "english" ? "Highly Satisfied" : "अत्यधिक संतुष्ट")}
                      </span>
                    )}
                  </div>

                  {/* Feedback comment/text area */}
                  {selectedComplaint.feedback?.rating ? (
                    <div className="space-y-1.5">
                      <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wide">
                        {language === "english" ? "Your Feedback & Comments" : "आपकी प्रतिक्रिया और टिप्पणियाँ"}
                      </span>
                      <p className="text-xs text-slate-600 bg-white p-3 rounded-lg border border-slate-200/60 leading-relaxed italic">
                        "{selectedComplaint.feedback.comment || (language === "english" ? "No written comments provided." : "कोई लिखित टिप्पणी नहीं दी गई।")}"
                      </p>
                      <p className="text-[9px] font-mono text-emerald-600 text-right font-medium">✓ Logged in Docket History</p>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between">
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wide flex items-center gap-1">
                          <Sparkles className="w-3 h-3 text-blue-600" />
                          {language === "english" ? "Post-Resolution Feedback" : "समाधान प्रतिक्रिया"}
                        </label>
                        <button
                          type="button"
                          onClick={toggleListening}
                          className={`px-2.5 py-1 rounded-xl text-[11px] font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-xs ${
                            isListening
                              ? "bg-rose-600 text-white animate-pulse ring-2 ring-rose-400"
                              : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300"
                          }`}
                        >
                          {isListening ? (
                            <>
                              <MicOff className="w-3.5 h-3.5 animate-bounce" />
                              <span>{language === "english" ? "Stop Voice Dictation" : "डिक्टेशन रोकें"}</span>
                            </>
                          ) : (
                            <>
                              <Mic className="w-3.5 h-3.5 text-blue-600" />
                              <span>{language === "english" ? "Dictate via Voice" : "आवाज़ में बोलें"}</span>
                            </>
                          )}
                        </button>
                      </div>

                      {/* Live Voice Dictation Banner */}
                      {isListening && (
                        <div className="flex items-center justify-between p-2.5 bg-rose-50 border border-rose-200/90 text-rose-800 rounded-xl text-xs font-mono animate-pulse shadow-sm">
                          <div className="flex items-center gap-2">
                            <span className="relative flex h-2.5 w-2.5">
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-600"></span>
                            </span>
                            <span className="font-bold">
                              {language === "english" ? "Listening to your voice... Speak now." : "आपकी आवाज़ सुन रहे हैं... अब बोलें।"}
                            </span>
                          </div>
                          <span className="text-[10px] uppercase bg-rose-200/80 px-2 py-0.5 rounded font-extrabold text-rose-900">
                            MIC LIVE
                          </span>
                        </div>
                      )}

                      <div className="relative">
                        <textarea
                          rows={3}
                          placeholder={language === "english" ? "Share your thoughts on the resolution speed, quality, or communication... (or click Dictate via Voice above)" : "समाधान की गति, गुणवत्ता या संचार पर अपने विचार साझा करें... (या ऊपर आवाज़ में बोलें)"}
                          value={userFeedbackComment}
                          onChange={(e) => setUserFeedbackComment(e.target.value)}
                          className={`w-full px-3 py-2 rounded-lg border bg-white text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 transition-all ${
                            isListening ? "border-rose-400 ring-2 ring-rose-100" : "border-slate-200"
                          }`}
                        />
                        {userFeedbackComment.length > 0 && (
                          <button
                            type="button"
                            onClick={() => setUserFeedbackComment("")}
                            className="absolute top-2 right-2 text-[10px] font-mono text-slate-400 hover:text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded"
                            title="Clear Feedback Text"
                          >
                            Clear
                          </button>
                        )}
                      </div>

                      <button
                        onClick={() => {
                          if (userRating === 0) {
                            setToast({
                              message: language === "english" ? "Please select a star rating first!" : "कृपया पहले स्टार रेटिंग चुनें!",
                              type: "error"
                            });
                            setTimeout(() => setToast(null), 2500);
                            return;
                          }
                          if (isListening) {
                            toggleListening();
                          }
                          onUpdateComplaintFeedback(selectedComplaint.id, userRating, userFeedbackComment.trim());
                          setToast({
                            message: language === "english" ? "Resolution feedback submitted successfully!" : "समाधान प्रतिक्रिया सफलतापूर्वक सबमिट की गई!",
                            type: "success"
                          });
                          setTimeout(() => setToast(null), 2500);
                        }}
                        className={`w-full py-2 rounded-lg text-white font-bold text-xs transition-all shadow-md active:scale-95 flex items-center justify-center gap-1.5 ${
                          userRating > 0 
                            ? "bg-emerald-600 hover:bg-emerald-700 cursor-pointer" 
                            : "bg-slate-300 cursor-not-allowed"
                        }`}
                      >
                        {language === "english" ? "Submit Feedback" : "प्रतिक्रिया सबमिट करें"}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Header row */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h2 className="text-2xl font-display font-bold text-slate-800 flex items-center gap-2">
                <FileText className={`w-6 h-6 ${primaryText}`} /> {language === "english" ? "Registered Grievance Tracker" : "शिकायत ट्रैकर"}
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                {t.trackGrievancesDesc}
              </p>
            </div>

            <div className="flex gap-2">
              <button
                onClick={handleExportCSV}
                className="px-3.5 py-2 text-xs font-semibold rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 flex items-center gap-1.5 transition-all cursor-pointer"
                id="btn-export-csv"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" /> Export CSV List
              </button>
            </div>
          </div>

          {/* Filters card */}
          <div className="p-4 rounded-xl border border-white/50 bg-white/45 backdrop-blur-xl shadow-md flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
              <input
                type="text"
                placeholder={t.searchPlaceholder}
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setCurrentPage(1); // reset to page 1 on search
                }}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:border-blue-500 bg-white text-xs transition-all"
                id="search-complaints-input"
              />
            </div>

            {/* Dropdowns */}
            <div className="flex flex-wrap gap-2 text-xs">
              {/* Category */}
              <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-xl border border-slate-200">
                <Filter className="w-3.5 h-3.5 text-slate-400" />
                <select
                  value={categoryFilter}
                  onChange={(e) => {
                    setCategoryFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="bg-transparent font-medium text-slate-700 focus:outline-none cursor-pointer"
                >
                  <option value="All">{language === "english" ? "All Categories" : "सभी श्रेणियां"}</option>
                  {categories.filter(c => c !== "All").map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              {/* Status */}
              <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-xl border border-slate-200">
                <Filter className="w-3.5 h-3.5 text-slate-400" />
                <select
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="bg-transparent font-medium text-slate-700 focus:outline-none cursor-pointer"
                >
                  <option value="All">{language === "english" ? "All Statuses" : "सभी स्थितियां"}</option>
                  {statuses.filter(s => s !== "All").map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* List display with pagination */}
          <div className="space-y-3">
            {paginatedComplaints.length === 0 ? (
              <div className="p-12 text-center rounded-2xl border border-dashed border-slate-200 bg-white/40 space-y-3">
                <p className="text-sm text-slate-500">{t.noComplaintsYet}</p>
                <button
                  onClick={() => {
                    setSearch("");
                    setStatusFilter("All");
                    setCategoryFilter("All");
                  }}
                  className="px-4 py-2 text-xs font-semibold text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-all cursor-pointer"
                >
                  Reset Active Filters
                </button>
              </div>
            ) : (
              paginatedComplaints.map((complaint) => {
                const progress = getComplaintProgress(complaint);
                return (
                  <div
                    key={complaint.id}
                    onClick={() => onSelectComplaint(complaint)}
                    className="p-5 rounded-xl border border-white/40 bg-white/45 backdrop-blur-xl hover:border-blue-400/50 shadow-sm hover:shadow-md cursor-pointer transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 group"
                  >
                    <div className="flex-1 space-y-2 min-w-0">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="text-[10px] font-mono text-slate-400 font-bold">#{complaint.id}</span>
                        {getPriorityBadge(complaint.priority)}
                        {getStatusBadge(complaint.status)}
                        {complaint.bookmarked && (
                          <span className="px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 font-bold text-[9px] uppercase border border-amber-200">
                            ★ Pinned
                          </span>
                        )}
                        {complaint.feedback?.rating && (
                          <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 font-bold text-[9px] uppercase border border-emerald-200 flex items-center gap-0.5">
                            ★ {complaint.feedback.rating}/5 Rated
                          </span>
                        )}
                      </div>

                      <div>
                        <h4 className="text-sm font-semibold text-slate-800 truncate group-hover:text-blue-600 transition-colors">
                          {complaint.analysis?.complaintDraft?.title || "Draft Civic Issue"}
                        </h4>
                        <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">
                          {complaint.description}
                        </p>
                      </div>

                      {/* Visual Completion Progress Bar */}
                      <div className="pt-1 max-w-md w-full">
                        <div className="flex justify-between items-center text-[10px] font-semibold mb-1">
                          <span className="text-slate-500 font-mono uppercase flex items-center gap-1">
                            <Clock className="w-3 h-3 text-slate-400" /> Resolution Progress
                          </span>
                          <span className={`font-bold ${progress.textColor} px-2 py-0.5 rounded-full ${progress.bgColor} border ${progress.borderColor}`}>
                            {progress.label}
                          </span>
                        </div>
                        <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden border border-slate-200/80 p-0.5 shadow-inner">
                          <div
                            className={`h-full rounded-full transition-all duration-700 ease-out ${progress.color}`}
                            style={{ width: `${progress.percentage}%` }}
                          />
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-400 pt-1 font-sans">
                        <span className="flex items-center gap-1 font-semibold text-slate-500">
                          🏢 {complaint.department}
                        </span>
                        <span>•</span>
                        <span>👥 Citizen: {complaint.citizenName}</span>
                        <span>•</span>
                        <span className="flex items-center gap-1 font-mono">
                          📅 {new Date(complaint.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    {/* Quick list actions: Bookmark, Duplicate, Share QR */}
                    <div className="flex items-center gap-2 self-end md:self-auto">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenShareModal(complaint);
                        }}
                        className="p-2 rounded-lg border bg-white text-slate-500 hover:text-blue-600 hover:border-blue-200 transition-colors cursor-pointer"
                        title="Share Complaint & QR Code"
                      >
                        <QrCode className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleBookmark(complaint.id);
                        }}
                        className="p-2 rounded-lg border bg-white text-slate-400 hover:text-amber-500 transition-colors"
                        title="Pin Complaint"
                      >
                        <Star className={`w-3.5 h-3.5 ${complaint.bookmarked ? "fill-amber-400 text-amber-400" : ""}`} />
                      </button>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onDuplicateComplaint(complaint);
                          setToast({
                            message: "Complaint successfully duplicated & added to docket list!",
                            type: "success"
                          });
                          setTimeout(() => setToast(null), 2000);
                        }}
                        className="p-2 rounded-lg border bg-white text-slate-400 hover:text-blue-600 transition-colors"
                        title="Duplicate Dossier"
                      >
                        <Layers className="w-3.5 h-3.5" />
                      </button>

                      <button className="px-3.5 py-2 rounded-lg bg-slate-50 hover:bg-blue-50 text-slate-600 group-hover:text-blue-600 border border-slate-150 transition-all text-xs font-semibold flex items-center gap-1 cursor-pointer">
                        Examine <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Pagination Footer Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-slate-100 pt-4 text-xs font-semibold text-slate-500">
              <button
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className="px-3.5 py-2 rounded-xl border bg-white hover:bg-slate-50 disabled:opacity-40"
              >
                ← Previous Page
              </button>
              <span>Page {currentPage} of {totalPages}</span>
              <button
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
                className="px-3.5 py-2 rounded-xl border bg-white hover:bg-slate-50 disabled:opacity-40"
              >
                Next Page →
              </button>
            </div>
          )}
        </div>
      )}

      {/* Toast Notification / Feedback Overlay */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="fixed bottom-6 right-6 z-50 max-w-sm w-full"
          >
            <div className={`p-4 rounded-2xl border backdrop-blur-xl shadow-xl flex items-start gap-3.5 ${
              toast.type === "loading"
                ? "bg-slate-900/95 text-white border-slate-800"
                : toast.type === "success"
                ? "bg-emerald-900/95 text-emerald-100 border-emerald-800/80"
                : "bg-red-900/95 text-red-100 border-red-800/80"
            }`}>
              {/* Icon / Status Indicator */}
              <div className="flex-shrink-0 mt-0.5">
                {toast.type === "loading" && (
                  <Loader2 className="w-5 h-5 text-blue-400 animate-spin" />
                )}
                {toast.type === "success" && (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                )}
                {toast.type === "error" && (
                  <AlertCircle className="w-5 h-5 text-red-400" />
                )}
              </div>

              {/* Message Content */}
              <div className="flex-1 space-y-0.5">
                <p className="text-[10px] uppercase font-mono tracking-wider text-slate-400 font-bold">
                  {toast.type === "loading" ? "System Operation" : toast.type === "success" ? "Operation Success" : "Operation Failed"}
                </p>
                <p className="text-xs font-semibold leading-relaxed font-sans">
                  {toast.message}
                </p>
              </div>

              {/* Close Button (Except for loading) */}
              {toast.type !== "loading" && (
                <button
                  onClick={() => setToast(null)}
                  className="text-slate-400 hover:text-white transition-colors p-0.5 rounded-md hover:bg-white/10"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* Share Complaint QR Code Modal */}
      <AnimatePresence>
        {shareModalComplaint && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-xl w-full overflow-hidden my-8"
            >
              {/* Header */}
              <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white p-6 relative">
                <button
                  onClick={() => setShareModalComplaint(null)}
                  className="absolute top-5 right-5 p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
                <div className="flex items-center gap-2 text-blue-400 font-mono text-[10px] uppercase font-bold tracking-widest mb-1">
                  <ShieldCheck className="w-4 h-4" /> Official Grievance Pass
                </div>
                <h3 className="text-xl font-display font-bold text-white">
                  Share Complaint & QR Code
                </h3>
                <p className="text-xs text-slate-300 mt-1">
                  Instantly present or share this verified grievance ticket with local authorities, field inspectors, or online portals.
                </p>
              </div>

              {/* Body */}
              <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
                {/* QR Code Card Frame */}
                <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200 flex flex-col items-center justify-center text-center space-y-4 relative shadow-inner">
                  {/* Badge */}
                  <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold font-mono border border-emerald-200">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    CivicAI Authenticated Ticket #{shareModalComplaint.id}
                  </div>

                  {/* QR Code Container */}
                  <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-md relative group">
                    <QRCodeSVG
                      id="complaint-qr-code-svg"
                      value={getQRValue(shareModalComplaint)}
                      size={180}
                      level="H"
                      includeMargin={true}
                      fgColor="#0f172a"
                    />
                  </div>

                  {/* Format Selector */}
                  <div className="flex bg-slate-200/80 p-1 rounded-xl text-xs font-semibold">
                    <button
                      onClick={() => setQrFormat("url")}
                      className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                        qrFormat === "url" 
                          ? "bg-white text-slate-900 shadow-sm" 
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      🔗 Web Verification URL
                    </button>
                    <button
                      onClick={() => setQrFormat("officerPayload")}
                      className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                        qrFormat === "officerPayload" 
                          ? "bg-white text-slate-900 shadow-sm" 
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      ⚡ Inspector Offline Payload
                    </button>
                  </div>

                  {/* Key Complaint Quick Info */}
                  <div className="grid grid-cols-2 gap-2 w-full text-left pt-2 border-t border-slate-200/60">
                    <div className="bg-white p-2.5 rounded-xl border border-slate-200/80">
                      <span className="text-[9px] uppercase font-bold text-slate-400 block">Department</span>
                      <p className="text-xs font-bold text-slate-800 truncate">{shareModalComplaint.department}</p>
                    </div>
                    <div className="bg-white p-2.5 rounded-xl border border-slate-200/80">
                      <span className="text-[9px] uppercase font-bold text-slate-400 block">Category</span>
                      <p className="text-xs font-bold text-slate-800 truncate">{shareModalComplaint.category}</p>
                    </div>
                  </div>
                </div>

                {/* Quick Share Buttons */}
                <div className="space-y-3">
                  <span className="text-xs font-bold uppercase text-slate-400 tracking-wider block">Quick Share Actions</span>
                  
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <button
                      onClick={() => handleCopyShareLink(shareModalComplaint)}
                      className="p-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold flex flex-col items-center justify-center gap-1.5 transition-all shadow-sm active:scale-95 cursor-pointer"
                    >
                      {copiedLink ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4 text-blue-600" />}
                      <span>{copiedLink ? "Link Copied!" : "Copy Link"}</span>
                    </button>

                    <button
                      onClick={handleDownloadQR}
                      className="p-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold flex flex-col items-center justify-center gap-1.5 transition-all shadow-sm active:scale-95 cursor-pointer"
                    >
                      <Download className="w-4 h-4 text-purple-600" />
                      <span>Download QR</span>
                    </button>

                    <button
                      onClick={() => handleShareWhatsApp(shareModalComplaint)}
                      className="p-3 rounded-xl border border-emerald-200 bg-emerald-50/50 hover:bg-emerald-100/80 text-emerald-800 text-xs font-bold flex flex-col items-center justify-center gap-1.5 transition-all shadow-sm active:scale-95 cursor-pointer"
                    >
                      <Smartphone className="w-4 h-4 text-emerald-600" />
                      <span>WhatsApp</span>
                    </button>

                    <button
                      onClick={() => handleShareEmail(shareModalComplaint)}
                      className="p-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold flex flex-col items-center justify-center gap-1.5 transition-all shadow-sm active:scale-95 cursor-pointer"
                    >
                      <Mail className="w-4 h-4 text-rose-600" />
                      <span>Email Share</span>
                    </button>
                  </div>

                  <div className="flex gap-2.5 pt-1">
                    <button
                      onClick={() => handleCopySummary(shareModalComplaint)}
                      className="flex-1 py-2.5 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-sm cursor-pointer"
                    >
                      {copiedSummary ? <Check className="w-4 h-4 text-emerald-600" /> : <FileText className="w-4 h-4 text-slate-600" />}
                      {copiedSummary ? "Summary Copied!" : "Copy Full Dispatch Text"}
                    </button>

                    <button
                      onClick={handlePrintPass}
                      className="py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-sm cursor-pointer"
                    >
                      <Printer className="w-4 h-4 text-slate-300" />
                      Print Pass
                    </button>
                  </div>
                </div>

                {/* Authority Notice */}
                <div className="p-3 bg-blue-50/60 border border-blue-100 rounded-xl text-[11px] text-blue-800 leading-relaxed space-y-1">
                  <p className="font-bold flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-blue-600" /> For Municipal Field Inspectors & Desk Officers
                  </p>
                  <p className="text-blue-700 text-[10px]">
                    Presenting this QR code allows authorized municipal staff to instantly cross-reference statutory grievance dockets, statutory escalation timelines, and legal frameworks under the citizen charter.
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
