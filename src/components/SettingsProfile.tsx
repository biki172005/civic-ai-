import { useState, useEffect } from "react";
import { TRANSLATIONS, Language } from "../utils/translations";
import { useAuth } from "../context/AuthContext";
import { Complaint } from "../types";
import { 
  User, 
  Settings, 
  Bell, 
  ShieldCheck, 
  Trash2, 
  Check, 
  Globe, 
  Key,
  Database,
  Lock,
  Mail,
  Smartphone,
  Eye,
  Activity,
  LogIn,
  LogOut,
  Award,
  Trophy,
  Medal,
  Star,
  Zap,
  Crown,
  Sparkles,
  CheckCircle2,
  TrendingUp,
  Flame
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { User as FirebaseUser } from "firebase/auth";

interface SettingsProfileProps {
  language: Language;
  theme: "slate" | "emerald";
  onLanguageChange: (lang: Language) => void;
  onThemeChange: (theme: "slate" | "emerald") => void;
  complaints?: Complaint[];
}

export default function SettingsProfile({
  language,
  theme,
  onLanguageChange,
  onThemeChange,
  complaints = []
}: SettingsProfileProps) {
  const t = TRANSLATIONS[language];
  const { currentUser: user, updateProfile, loginWithGoogle: onSignIn, logout: onSignOut } = useAuth();

  const [profile, setProfile] = useState({
    name: user?.displayName || "",
    email: user?.email || "",
    phone: user?.phone || "",
    sector: user?.sector || "Central Civil Lines"
  });

  const [notifications, setNotifications] = useState({
    emailAlerts: true,
    smsAlerts: false,
    resolutionReminders: true
  });

  const [copiedKey, setCopiedKey] = useState(false);
  const [deleteStage, setDeleteStage] = useState(0); // 0: init, 1: confirm
  const [successMsg, setSuccessMsg] = useState("");

  // Citizen Score & Gamified Badges Logic
  const resolvedCount = complaints.filter((c) => c.status === "Resolved").length;
  const totalReported = complaints.length;
  const emergencyResolved = complaints.filter((c) => c.status === "Resolved" && c.priority === "Emergency").length;

  // Calculate Citizen Points
  const citizenPoints = (resolvedCount * 120) + (totalReported * 25) + (emergencyResolved * 50);

  // Level thresholds
  let level = 1;
  let levelTitleEnglish = "Civic Novice";
  let levelTitleHindi = "नागरिक नवागंतुक";
  let nextLevelPoints = 150;

  if (citizenPoints >= 600) {
    level = 5;
    levelTitleEnglish = "Civic Legend";
    levelTitleHindi = "नागरिक दिग्गज";
    nextLevelPoints = 1000;
  } else if (citizenPoints >= 350) {
    level = 4;
    levelTitleEnglish = "Community Reformer";
    levelTitleHindi = "समुदाय सुधारक";
    nextLevelPoints = 600;
  } else if (citizenPoints >= 200) {
    level = 3;
    levelTitleEnglish = "Civic Champion";
    levelTitleHindi = "नागरिक चैंपियन";
    nextLevelPoints = 350;
  } else if (citizenPoints >= 100) {
    level = 2;
    levelTitleEnglish = "Vigilant Sentinel";
    levelTitleHindi = "सतर्क प्रहरी";
    nextLevelPoints = 200;
  }

  const levelProgress = Math.min(100, Math.round((citizenPoints / nextLevelPoints) * 100));

  const badges = [
    {
      id: "b1",
      titleEnglish: "Civic Observer",
      titleHindi: "नागरिक प्रेक्षक",
      descEnglish: "Filed your first verified civic grievance report in the municipality.",
      descHindi: "नगर पालिका में अपनी पहली सत्यापित नागरिक शिकायत रिपोर्ट दर्ज की।",
      icon: Award,
      unlocked: totalReported >= 1,
      progressText: `${totalReported}/1 Reported`,
      badgeColor: "text-amber-700 bg-amber-50 border-amber-300 ring-amber-400/20",
      iconBg: "bg-amber-500 text-white",
      pts: 25
    },
    {
      id: "b2",
      titleEnglish: "Vigilant Sentinel",
      titleHindi: "सतर्क प्रहरी",
      descEnglish: "Successfully achieved resolution for at least 1 reported civic issue.",
      descHindi: "कम से कम 1 रिपोर्ट की गई नागरिक समस्या का सफलतापूर्वक समाधान प्राप्त किया।",
      icon: ShieldCheck,
      unlocked: resolvedCount >= 1,
      progressText: `${resolvedCount}/1 Resolved`,
      badgeColor: "text-blue-700 bg-blue-50 border-blue-300 ring-blue-400/20",
      iconBg: "bg-blue-600 text-white",
      pts: 120
    },
    {
      id: "b3",
      titleEnglish: "Community Guardian",
      titleHindi: "सामुदायिक संरक्षक",
      descEnglish: "Resolved 2 or more public infrastructure defects in your ward sector.",
      descHindi: "अपने वार्ड सेक्टर में 2 या अधिक सार्वजनिक अवसंरचना दोषों का समाधान किया।",
      icon: Trophy,
      unlocked: resolvedCount >= 2,
      progressText: `${resolvedCount}/2 Resolved`,
      badgeColor: "text-indigo-700 bg-indigo-50 border-indigo-300 ring-indigo-400/20",
      iconBg: "bg-indigo-600 text-white",
      pts: 240
    },
    {
      id: "b4",
      titleEnglish: "Emergency First Responder",
      titleHindi: "आपातकालीन प्रतिक्रियाकर्ता",
      descEnglish: "Reported and achieved resolution for a high-risk emergency hazard.",
      descHindi: "उच्च जोखिम वाले आपातकालीन खतरे की रिपोर्ट की और उसका समाधान कराया।",
      icon: Zap,
      unlocked: emergencyResolved >= 1,
      progressText: `${emergencyResolved}/1 Emergency Resolved`,
      badgeColor: "text-rose-700 bg-rose-50 border-rose-300 ring-rose-400/20",
      iconBg: "bg-rose-600 text-white",
      pts: 170
    },
    {
      id: "b5",
      titleEnglish: "Civic Champion",
      titleHindi: "नागरिक चैंपियन",
      descEnglish: "Resolved 3+ complaints through continuous ward advocacy.",
      descHindi: "निरंतर वार्ड वकालत के माध्यम से 3+ शिकायतों का समाधान किया।",
      icon: Star,
      unlocked: resolvedCount >= 3,
      progressText: `${resolvedCount}/3 Resolved`,
      badgeColor: "text-purple-700 bg-purple-50 border-purple-300 ring-purple-400/20",
      iconBg: "bg-purple-600 text-white",
      pts: 360
    },
    {
      id: "b6",
      titleEnglish: "Master Reformer",
      titleHindi: "मुख्य सुधारक",
      descEnglish: "Achieved 5+ resolved complaints. Highest honor in municipal civic action.",
      descHindi: "5+ हल की गई शिकायतें प्राप्त कीं। नगर नागरिक कार्यवाही में सर्वोच्च सम्मान।",
      icon: Crown,
      unlocked: resolvedCount >= 5,
      progressText: `${resolvedCount}/5 Resolved`,
      badgeColor: "text-emerald-700 bg-emerald-50 border-emerald-300 ring-emerald-400/20",
      iconBg: "bg-emerald-600 text-white",
      pts: 600
    }
  ];

  // Sync profile when Auth user changes
  useEffect(() => {
    if (user) {
      setProfile({
        name: user.displayName || "",
        email: user.email || "",
        phone: user.phone || "",
        sector: user.sector || "Central Civil Lines"
      });
    }
  }, [user]);

  const handleCopySecret = () => {
    navigator.clipboard.writeText("sk_live_civicai_secret_token_placeholder");
    setCopiedKey(true);
    setTimeout(() => setCopiedKey(false), 2000);
  };

  const handleSaveProfile = () => {
    try {
      if (updateProfile) {
        updateProfile({
          displayName: profile.name,
          email: profile.email,
          phone: profile.phone,
          sector: profile.sector
        });
      }
      setSuccessMsg("Profile configurations saved successfully!");
      setTimeout(() => setSuccessMsg(""), 3500);
    } catch (e) {
      console.error(e);
      alert("Error saving profile config.");
    }
  };

  const primaryBtn = theme === "emerald" ? "bg-emerald-600 hover:bg-emerald-700" : "bg-blue-600 hover:bg-blue-700";
  const primaryText = theme === "emerald" ? "text-emerald-600" : "text-blue-600";
  const primaryBg = theme === "emerald" ? "bg-emerald-50 text-emerald-700 border-emerald-100" : "bg-blue-50 text-blue-700 border-blue-100";

  return (
    <div className="space-y-6 animate-fadeIn" id="settings-profile-page">
      {/* Header Panel */}
      <div>
        <h2 className="text-2xl font-display font-bold text-slate-800 flex items-center gap-2">
          <Settings className={`w-6 h-6 ${primaryText}`} /> {language === "english" ? "Portal Settings & Profile" : "पोर्टल सेटिंग्स और प्रोफ़ाइल"}
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Customize your civic profile, notifications, system themes, or manage your stored application data.
        </p>
      </div>

      {successMsg && (
        <div className="p-3 bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-semibold rounded-xl flex items-center gap-2 animate-pulse">
          <Check className="w-4 h-4 text-emerald-600" /> {successMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Side: Profile Form Card & Citizen Score (Col span 2) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Gamified Citizen Score & Badges Card */}
          <div className="p-6 rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-900 via-slate-850 to-slate-900 text-white shadow-lg space-y-6 overflow-hidden relative">
            {/* Background Accent Graphic Elements */}
            <div className="absolute -top-12 -right-12 w-48 h-48 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-12 -left-12 w-48 h-48 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

            {/* Top Bar: Title & Total Score */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-800/80 pb-5">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-400/20 text-amber-300 border border-amber-400/30 flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-amber-300" /> CITIZEN GAMIFICATION
                  </span>
                  <span className="text-xs text-slate-400 font-mono">Ward Rank #12</span>
                </div>
                <h3 className="text-lg font-display font-bold text-white flex items-center gap-2">
                  <Medal className="w-5 h-5 text-amber-400" />
                  {language === "english" ? "Citizen Score & Badges" : "नागरिक स्कोर और बैज"}
                </h3>
                <p className="text-xs text-slate-300 max-w-md leading-normal">
                  {language === "english"
                    ? "Earn virtual civic impact badges and citizen points by reporting and successfully resolving municipal issues."
                    : "नगर पालिका समस्याओं की रिपोर्टिंग और सफलतापूर्वक समाधान प्राप्त करके आभासी नागरिक प्रभाव बैज और नागरिक अंक प्राप्त करें।"}
                </p>
              </div>

              {/* Total Score Display Pill */}
              <div className="bg-slate-800/90 border border-slate-700/80 rounded-2xl p-3.5 px-5 flex items-center gap-3 shadow-inner self-stretch sm:self-auto justify-between">
                <div>
                  <span className="text-[9px] uppercase font-mono font-bold text-slate-400 block tracking-wider">Citizen Score</span>
                  <div className="text-2xl font-black font-mono text-amber-400 flex items-center gap-1">
                    {citizenPoints} <span className="text-xs font-normal text-slate-300">PTS</span>
                  </div>
                </div>
                <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-yellow-400 text-slate-950 flex items-center justify-center font-bold shadow-md">
                  <Trophy className="w-5 h-5" />
                </div>
              </div>
            </div>

            {/* Level & Progress Bar */}
            <div className="space-y-2.5 bg-slate-800/50 p-4 rounded-xl border border-slate-800">
              <div className="flex justify-between items-center text-xs">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-500/30 font-mono font-bold text-[10px]">
                    LEVEL {level}
                  </span>
                  <span className="font-bold text-slate-200">
                    {language === "english" ? levelTitleEnglish : levelTitleHindi}
                  </span>
                </div>
                <span className="text-[11px] font-mono text-slate-400">
                  {citizenPoints} / {nextLevelPoints} PTS ({levelProgress}% to Level {level < 5 ? level + 1 : 5})
                </span>
              </div>

              <div className="w-full bg-slate-900 rounded-full h-2.5 overflow-hidden p-0.5 border border-slate-800">
                <motion.div
                  className="bg-gradient-to-r from-blue-500 via-indigo-400 to-amber-400 h-full rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${levelProgress}%` }}
                  transition={{ duration: 1, ease: "easeOut" }}
                />
              </div>

              <div className="flex justify-between items-center text-[10px] text-slate-400 pt-0.5">
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-emerald-400" /> {resolvedCount} Resolved Complaints
                </span>
                <span className="flex items-center gap-1">
                  <Flame className="w-3 h-3 text-rose-400" /> +120 PTS per Resolved Complaint
                </span>
              </div>
            </div>

            {/* Badges Grid Header */}
            <div className="space-y-3 pt-1">
              <div className="flex justify-between items-center">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 font-mono flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5 text-amber-400" />
                  {language === "english" ? "Earned Civic Badges" : "अर्जित नागरिक बैज"}
                </h4>
                <span className="text-[10px] font-mono text-slate-400">
                  {badges.filter((b) => b.unlocked).length} of {badges.length} Unlocked
                </span>
              </div>

              {/* Badges Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {badges.map((badge) => {
                  const Icon = badge.icon;
                  return (
                    <motion.div
                      key={badge.id}
                      whileHover={{ scale: 1.02 }}
                      transition={{ type: "spring", stiffness: 300, damping: 20 }}
                      className={`p-3.5 rounded-xl border transition-all flex flex-col justify-between gap-2.5 relative overflow-hidden ${
                        badge.unlocked
                          ? "bg-slate-800/90 border-slate-700 shadow-sm ring-1 ring-white/10"
                          : "bg-slate-900/60 border-slate-800/80 opacity-60"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 shadow-xs ${
                            badge.unlocked ? badge.iconBg : "bg-slate-800 text-slate-500"
                          }`}>
                            <Icon className="w-4 h-4" />
                          </div>
                          <div>
                            <h5 className="text-xs font-bold text-white leading-snug">
                              {language === "english" ? badge.titleEnglish : badge.titleHindi}
                            </h5>
                            <span className="text-[9px] font-mono font-bold text-amber-400">
                              +{badge.pts} PTS
                            </span>
                          </div>
                        </div>

                        {badge.unlocked ? (
                          <span className="px-1.5 py-0.5 rounded text-[8px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 uppercase flex items-center gap-0.5">
                            <Check className="w-2.5 h-2.5" /> EARNED
                          </span>
                        ) : (
                          <span className="px-1.5 py-0.5 rounded text-[8px] font-mono font-bold bg-slate-800 text-slate-400 border border-slate-700 uppercase flex items-center gap-0.5">
                            <Lock className="w-2.5 h-2.5" /> LOCKED
                          </span>
                        )}
                      </div>

                      <p className="text-[10px] text-slate-300 leading-normal">
                        {language === "english" ? badge.descEnglish : badge.descHindi}
                      </p>

                      <div className="pt-1 border-t border-slate-800/60 flex justify-between items-center text-[9px] font-mono text-slate-400">
                        <span>Requirement:</span>
                        <span className={badge.unlocked ? "text-emerald-400 font-bold" : "text-slate-400"}>
                          {badge.progressText}
                        </span>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </div>
          {/* Google Account Status Card */}
          <div className="p-6 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <ShieldCheck className={`w-4 h-4 ${primaryText}`} /> 
              {language === "english" ? "Google Account Status" : "गूगल खाता स्थिति"}
            </h3>

            {user ? (
              <div className="p-4 rounded-xl border border-emerald-100 bg-emerald-50/40 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="flex items-center gap-3">
                  {user.photoURL ? (
                    <img 
                      src={user.photoURL} 
                      alt={user.displayName || "User"} 
                      className="w-12 h-12 rounded-full border border-slate-200 shadow-sm"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-sm font-bold text-blue-700">
                      {user.displayName ? user.displayName.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase() : "G"}
                    </div>
                  )}
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-xs font-bold text-slate-800">{user.displayName}</span>
                      {user.isGuest ? (
                        <span className="px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[8px] font-bold uppercase tracking-wider">
                          Guest Badge
                        </span>
                      ) : (
                        <span className="px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[8px] font-bold uppercase tracking-wider">
                          Connected
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-slate-500 font-mono">{user.email}</p>
                    <div className="flex flex-col gap-0.5 text-[9px] text-slate-500 font-mono pt-1">
                      <span>Last Login: {user.lastLogin ? new Date(user.lastLogin).toLocaleString() : "N/A"}</span>
                      <span>Login Count: {user.loginCount || 1}</span>
                    </div>
                    <p className="text-[9px] text-emerald-600 font-medium">
                      {user.isGuest 
                        ? "✓ Running in temporary Guest Sandbox session" 
                        : "✓ Authenticated via secure Google Single Sign-On"}
                    </p>
                  </div>
                </div>

                <button
                  onClick={onSignOut}
                  className="px-3.5 py-2 rounded-lg border border-red-200 bg-white text-red-700 hover:bg-red-50 text-[11px] font-bold transition-all shadow-sm flex items-center gap-1.5 active:scale-95 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5 text-red-500" />
                  {language === "english" ? "Disconnect" : "डिस्कनेक्ट"}
                </button>
              </div>
            ) : (
              <div className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="space-y-1">
                  <span className="text-xs font-bold text-slate-700">
                    {language === "english" ? "Secure Cloud Sync is Unlocked" : "सुरक्षित क्लाउड सिंक अनलॉक है"}
                  </span>
                  <p className="text-[10px] text-slate-500 max-w-md leading-normal">
                    {language === "english" 
                      ? "Connect your Google Account to save drafts, track complaint letters across multiple devices, and access personalized local office data securely."
                      : "ड्राफ्ट को सहेजने, शिकायत पत्रों को कई उपकरणों पर ट्रैक करने और स्थानीय कार्यालय के डेटा तक सुरक्षित रूप से पहुंचने के लिए अपने गूगल खाते को कनेक्ट करें।"}
                  </p>
                </div>

                <button
                  onClick={onSignIn}
                  className={`px-4 py-2.5 rounded-xl text-white font-bold text-xs transition-all shadow-md active:scale-95 flex items-center gap-2 cursor-pointer ${primaryBtn}`}
                >
                  <LogIn className="w-4 h-4" />
                  {language === "english" ? "Connect Google" : "गूगल कनेक्ट करें"}
                </button>
              </div>
            )}
          </div>

          {/* Profile Form */}
          <div className="p-6 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-5">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <User className={`w-4 h-4 ${primaryText}`} /> Citizen Profile Details
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <label className="font-semibold text-slate-600">Full Legal Name</label>
                  {user && <span className="text-[9px] font-bold text-emerald-600 uppercase">Synced with Google</span>}
                </div>
                <input
                  type="text"
                  value={profile.name}
                  disabled={!!user}
                  onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                  className={`w-full px-3.5 py-2.5 rounded-lg border border-slate-200 bg-slate-50/30 text-slate-700 focus:outline-none focus:border-blue-500 ${user ? "cursor-not-allowed opacity-80" : ""}`}
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <label className="font-semibold text-slate-600">Email Address</label>
                  {user && <span className="text-[9px] font-bold text-emerald-600 uppercase">Synced with Google</span>}
                </div>
                <input
                  type="email"
                  value={profile.email}
                  disabled={!!user}
                  onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                  className={`w-full px-3.5 py-2.5 rounded-lg border border-slate-200 bg-slate-50/30 text-slate-700 focus:outline-none focus:border-blue-500 ${user ? "cursor-not-allowed opacity-80" : ""}`}
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-600">Mobile Phone Number</label>
                <input
                  type="text"
                  value={profile.phone}
                  onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 bg-slate-50/30 text-slate-700 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-600">Primary Ward Sector</label>
                <select
                  value={profile.sector}
                  onChange={(e) => setProfile({ ...profile, sector: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 bg-white text-slate-700 focus:outline-none focus:border-blue-500 cursor-pointer"
                >
                  <option value="Central Civil Lines">Central Civil Lines</option>
                  <option value="Tech Industrial Hub">Tech Industrial Hub</option>
                  <option value="North Lake Residential">North Lake Residential</option>
                  <option value="South Suburban Sector">South Suburban Sector</option>
                </select>
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={handleSaveProfile}
                className={`px-4 py-2 ${primaryBtn} text-white font-bold text-xs rounded-lg shadow-md transition-all active:scale-95 cursor-pointer`}
              >
                Save Profile Configuration
              </button>
            </div>
          </div>

          {/* Preferences Card */}
          <div className="p-6 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-5">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <Globe className={`w-4 h-4 ${primaryText}`} /> System Preferences
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs text-slate-700">
              {/* Language toggle */}
              <div className="space-y-2">
                <span className="font-semibold text-slate-700 block">Default System Language</span>
                <p className="text-[11px] text-slate-400 leading-tight">Switch whole interface text language and layout</p>
                <div className="flex gap-2">
                  <button
                    onClick={() => onLanguageChange("english")}
                    className={`px-3 py-1.5 rounded-lg font-bold border transition-all cursor-pointer ${
                      language === "english" 
                        ? `${primaryBg} border-blue-400` 
                        : "bg-white border-slate-200 text-slate-500"
                    }`}
                  >
                    English
                  </button>
                  <button
                    onClick={() => onLanguageChange("hindi")}
                    className={`px-3 py-1.5 rounded-lg font-bold border transition-all cursor-pointer ${
                      language === "hindi" 
                        ? `${primaryBg} border-emerald-400` 
                        : "bg-white border-slate-200 text-slate-500"
                    }`}
                  >
                    हिन्दी
                  </button>
                </div>
              </div>

              {/* Theme toggle */}
              <div className="space-y-2">
                <span className="font-semibold text-slate-700 block">System Visual Palette</span>
                <p className="text-[11px] text-slate-400 leading-tight">Visual skin rendering the citizen dashboard controls</p>
                <div className="flex gap-2">
                  <button
                    onClick={() => onThemeChange("slate")}
                    className={`px-3 py-1.5 rounded-lg font-bold border transition-all cursor-pointer ${
                      theme === "slate" 
                        ? "bg-blue-50 border-blue-400 text-blue-700 font-bold" 
                        : "bg-white border-slate-200 text-slate-500"
                    }`}
                  >
                    SaaS Slate
                  </button>
                  <button
                    onClick={() => onThemeChange("emerald")}
                    className={`px-3 py-1.5 rounded-lg font-bold border transition-all cursor-pointer ${
                      theme === "emerald" 
                        ? "bg-emerald-50 border-emerald-400 text-emerald-700 font-bold" 
                        : "bg-white border-slate-200 text-slate-500"
                    }`}
                  >
                    Classic Emerald
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Security, Notification toggles (Col span 1) */}
        <div className="space-y-6">
          {/* Notifications toggles */}
          <div className="p-5 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-4 text-xs">
            <h3 className="font-bold text-slate-800 flex items-center gap-1.5">
              <Bell className={`w-4 h-4 ${primaryText}`} /> Notification Channels
            </h3>
            
            <div className="space-y-3.5">
              <label className="flex items-start justify-between cursor-pointer group">
                <div className="space-y-0.5">
                  <span className="font-semibold text-slate-700">Email Progress Alerts</span>
                  <p className="text-[10px] text-slate-400 max-w-[200px]">Receive notifications when department status is updated.</p>
                </div>
                <input
                  type="checkbox"
                  checked={notifications.emailAlerts}
                  onChange={(e) => setNotifications({ ...notifications, emailAlerts: e.target.checked })}
                  className="w-4 h-4 rounded text-blue-600 border-slate-300 focus:ring-blue-500 mt-1 cursor-pointer"
                />
              </label>

              <label className="flex items-start justify-between cursor-pointer group">
                <div className="space-y-0.5">
                  <span className="font-semibold text-slate-700">SMS Direct Reminders</span>
                  <p className="text-[10px] text-slate-400 max-w-[200px]">Send direct text message on mobile when on-site inspection is scheduled.</p>
                </div>
                <input
                  type="checkbox"
                  checked={notifications.smsAlerts}
                  onChange={(e) => setNotifications({ ...notifications, smsAlerts: e.target.checked })}
                  className="w-4 h-4 rounded text-blue-600 border-slate-300 focus:ring-blue-500 mt-1 cursor-pointer"
                />
              </label>

              <label className="flex items-start justify-between cursor-pointer group">
                <div className="space-y-0.5">
                  <span className="font-semibold text-slate-700">Periodic Escalation Reminders</span>
                  <p className="text-[10px] text-slate-400 max-w-[200px]">Ping automatically when the legal escalation timeline expires.</p>
                </div>
                <input
                  type="checkbox"
                  checked={notifications.resolutionReminders}
                  onChange={(e) => setNotifications({ ...notifications, resolutionReminders: e.target.checked })}
                  className="w-4 h-4 rounded text-blue-600 border-slate-300 focus:ring-blue-500 mt-1 cursor-pointer"
                />
              </label>
            </div>
          </div>

          {/* Security details & database credentials */}
          <div className="p-5 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-4 text-xs">
            <h3 className="font-bold text-slate-800 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" /> Verification Credentials
            </h3>
            <p className="text-[11px] text-slate-400 leading-normal">
              Your session holds a certified digital civic credential. Use this private token for automated submission APIs or RTI tracking portals.
            </p>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between gap-4 font-mono text-[10px]">
              <span className="text-slate-500 truncate">sk_live_civicai_secret_token_...</span>
              <button
                onClick={handleCopySecret}
                className="text-blue-600 font-semibold flex items-center gap-1 flex-shrink-0 cursor-pointer"
              >
                {copiedKey ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" /> Copied
                  </>
                ) : (
                  <>
                    <Eye className="w-3.5 h-3.5" /> Copy
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Delete Account Danger Box */}
          <div className="p-5 rounded-2xl border border-red-150 bg-red-50/10 shadow-sm space-y-3 text-xs">
            <h3 className="font-bold text-red-700 flex items-center gap-1.5">
              <Trash2 className="w-4 h-4 text-red-600" /> Danger Zone
            </h3>
            <p className="text-[11px] text-red-500 leading-normal font-sans">
              Permanently wipe all saved complaint drafts, historical tracking timeline databases, and user profile logs from this local container.
            </p>

            {deleteStage === 0 ? (
              <button
                onClick={() => setDeleteStage(1)}
                className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold transition-all active:scale-95 cursor-pointer"
              >
                Clear Sandbox Storage
              </button>
            ) : (
              <div className="p-3 bg-red-50 rounded-lg border border-red-200 space-y-2">
                <span className="font-bold text-red-800 block">Are you absolutely sure? This is irreversible.</span>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      localStorage.clear();
                      window.location.reload();
                    }}
                    className="px-3 py-1.5 bg-red-600 text-white rounded font-bold text-[10px] uppercase cursor-pointer"
                  >
                    Yes, Delete Everything
                  </button>
                  <button
                    onClick={() => setDeleteStage(0)}
                    className="px-3 py-1.5 bg-white border rounded text-slate-600 font-semibold text-[10px] uppercase cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
