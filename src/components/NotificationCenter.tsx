import { useState, useEffect } from "react";
import { 
  Bell, 
  X, 
  Check, 
  Trash2, 
  Search, 
  Sparkles, 
  FileText, 
  Settings, 
  Clock, 
  ShieldAlert, 
  CheckSquare 
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export interface Notification {
  id: string;
  title: string;
  message: string;
  category: "AI Alerts" | "Complaint Updates" | "System" | "Reminders";
  timestamp: string;
  read: boolean;
}

const INITIAL_NOTIFICATIONS: Notification[] = [
  {
    id: "notif-1",
    title: "AI Identity Shield Active",
    message: "Potential identity numbers formatted in draft complaint have been automatically masked to ensure privacy.",
    category: "AI Alerts",
    timestamp: "2026-07-10T14:15:00.000Z",
    read: false
  },
  {
    id: "notif-2",
    title: "Complaint CIVIC-849521 Resolved",
    message: "Ward Inspector Verma successfully closed sewerage overflow complaint. Citizen feedback rating collected.",
    category: "Complaint Updates",
    timestamp: "2026-07-10T11:30:00.000Z",
    read: false
  },
  {
    id: "notif-3",
    title: "Monsoon Season SLAs Enforced",
    message: "Municipal standard resolution SLAs for sanitation hazards have been optimized to 24 hours.",
    category: "System",
    timestamp: "2026-07-09T09:00:00.000Z",
    read: true
  },
  {
    id: "notif-4",
    title: "Escalation Deadline Warning",
    message: "Water supply pipeline leakage draft Escalation timeline expires in 2 days. Complete your physical submission.",
    category: "Reminders",
    timestamp: "2026-07-08T15:45:00.000Z",
    read: true
  }
];

interface NotificationCenterProps {
  isOpen: boolean;
  onClose: () => void;
  language: "english" | "hindi";
  theme: "slate" | "emerald";
  onUnreadCountChange: (count: number) => void;
}

export default function NotificationCenter({
  isOpen,
  onClose,
  language,
  theme,
  onUnreadCountChange
}: NotificationCenterProps) {
  const [notifications, setNotifications] = useState<Notification[]>(() => {
    try {
      const saved = localStorage.getItem("civicai_notifications");
      return saved ? JSON.parse(saved) : INITIAL_NOTIFICATIONS;
    } catch (e) {
      return INITIAL_NOTIFICATIONS;
    }
  });

  const [filter, setFilter] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const itemsPerPage = 5;

  // Sync unread count with parent component
  useEffect(() => {
    const unreadCount = notifications.filter(n => !n.read).length;
    onUnreadCountChange(unreadCount);
    try {
      localStorage.setItem("civicai_notifications", JSON.stringify(notifications));
    } catch (e) {
      console.error("Error saving notifications to localStorage:", e);
    }
  }, [notifications, onUnreadCountChange]);

  const handleMarkAsRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const handleMarkAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const handleDelete = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const handleResetNotifications = () => {
    setNotifications(INITIAL_NOTIFICATIONS);
    setPage(1);
  };

  // Filter notifications
  const filteredNotifications = notifications.filter(n => {
    const matchesFilter = filter === "All" || 
      (filter === "Unread" && !n.read) || 
      n.category === filter;

    const matchesSearch = n.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      n.message.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.category.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  // Pagination calculations
  const totalPages = Math.ceil(filteredNotifications.length / itemsPerPage) || 1;
  const paginatedNotifications = filteredNotifications.slice((page - 1) * itemsPerPage, page * itemsPerPage);

  const formatTime = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleDateString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
  };

  const categories = ["All", "Unread", "AI Alerts", "Complaint Updates", "System", "Reminders"];

  const accentColor = theme === "emerald" ? "text-emerald-600 border-emerald-500 bg-emerald-50/50" : "text-blue-600 border-blue-500 bg-blue-50/50";
  const buttonAccent = theme === "emerald" ? "bg-emerald-600 hover:bg-emerald-700 text-white" : "bg-blue-600 hover:bg-blue-700 text-white";

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop blur overlay */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/30 backdrop-blur-sm z-40 cursor-pointer"
          />

          {/* Drawer Panel */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 220 }}
            className="fixed inset-y-0 right-0 w-full max-w-md bg-white/90 backdrop-blur-2xl border-l border-slate-200/50 shadow-2xl z-50 flex flex-col justify-between overflow-hidden font-sans text-slate-800"
            id="notification-center-drawer"
          >
            {/* Header */}
            <div className="p-5 border-b border-slate-200/50 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className={`p-2 rounded-xl bg-slate-100 ${theme === "emerald" ? "text-emerald-600" : "text-blue-600"}`}>
                  <Bell className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-950">
                    {language === "english" ? "Notification Hub" : "अधिसूचना केंद्र"}
                  </h3>
                  <p className="text-[10px] text-slate-400">
                    {language === "english" ? "Track your citizen alerts in real-time" : "वास्तविक समय में अपने अलर्ट ट्रैक करें"}
                  </p>
                </div>
              </div>
              <button 
                onClick={onClose}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Toolbar: Search, Filters */}
            <div className="p-4 bg-slate-50/50 border-b border-slate-100 space-y-3">
              {/* Search input */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder={language === "english" ? "Search alerts..." : "अलर्ट खोजें..."}
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setPage(1);
                  }}
                  className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-slate-300"
                />
              </div>

              {/* Filters Scroll container */}
              <div className="flex gap-1 overflow-x-auto pb-1 scrollbar-none -mx-2 px-2">
                {categories.map(cat => (
                  <button
                    key={cat}
                    onClick={() => {
                      setFilter(cat);
                      setPage(1);
                    }}
                    className={`px-3 py-1.5 rounded-full text-[10px] font-semibold whitespace-nowrap transition-all border ${
                      filter === cat 
                        ? `${accentColor} font-bold` 
                        : "bg-white border-slate-200 text-slate-500 hover:bg-slate-50"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* List Body */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              <div className="flex justify-between items-center text-[10px] text-slate-400 px-1">
                <span>{filteredNotifications.length} alerts matching</span>
                {notifications.some(n => !n.read) && (
                  <button 
                    onClick={handleMarkAllAsRead}
                    className={`font-bold flex items-center gap-1 hover:underline ${theme === "emerald" ? "text-emerald-600" : "text-blue-600"}`}
                  >
                    <CheckSquare className="w-3.5 h-3.5" /> Mark all read
                  </button>
                )}
              </div>

              {paginatedNotifications.length === 0 ? (
                <div className="py-12 text-center space-y-2">
                  <div className="w-12 h-12 bg-slate-50 border border-slate-200/50 rounded-2xl flex items-center justify-center mx-auto text-slate-300">
                    <Bell className="w-5 h-5" />
                  </div>
                  <p className="text-xs text-slate-500 font-medium">No alerts found</p>
                  <p className="text-[10px] text-slate-400">Your filters or search query returned empty.</p>
                  <button 
                    onClick={handleResetNotifications}
                    className="text-[10px] font-bold text-slate-600 hover:underline mt-2 block mx-auto"
                  >
                    Reset standard alerts
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  {paginatedNotifications.map((notif) => {
                    let catIcon = <Bell className="w-4 h-4 text-slate-400" />;
                    let catBg = "bg-slate-100";
                    if (notif.category === "AI Alerts") {
                      catIcon = <Sparkles className="w-4 h-4 text-purple-600" />;
                      catBg = "bg-purple-50";
                    } else if (notif.category === "Complaint Updates") {
                      catIcon = <FileText className="w-4 h-4 text-emerald-600" />;
                      catBg = "bg-emerald-50";
                    } else if (notif.category === "Reminders") {
                      catIcon = <Clock className="w-4 h-4 text-amber-600" />;
                      catBg = "bg-amber-50";
                    } else if (notif.category === "System") {
                      catIcon = <ShieldAlert className="w-4 h-4 text-blue-600" />;
                      catBg = "bg-blue-50";
                    }

                    return (
                      <motion.div
                        key={notif.id}
                        layout
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className={`p-4 rounded-2xl border transition-all flex gap-3 relative ${
                          notif.read 
                            ? "bg-white border-slate-200 text-slate-700 opacity-80" 
                            : "bg-white border-slate-350/80 text-slate-900 shadow-sm"
                        }`}
                      >
                        {/* Unread Indicator Bar */}
                        {!notif.read && (
                          <div className={`absolute top-0 left-0 w-1.5 h-full rounded-l-2xl ${theme === "emerald" ? "bg-emerald-500" : "bg-blue-500"}`} />
                        )}

                        <div className={`w-8 h-8 rounded-xl ${catBg} flex items-center justify-center flex-shrink-0`}>
                          {catIcon}
                        </div>

                        <div className="flex-1 space-y-1 pr-6">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-bold text-slate-400 font-mono tracking-wider uppercase">
                              {notif.category}
                            </span>
                            <span className="text-[9px] text-slate-400 font-mono">
                              {formatTime(notif.timestamp)}
                            </span>
                          </div>
                          <h4 className="text-xs font-bold leading-snug">{notif.title}</h4>
                          <p className="text-[11px] text-slate-500 leading-normal">{notif.message}</p>
                        </div>

                        {/* Slide-in Quick action overlay triggers */}
                        <div className="absolute right-3 top-3 flex flex-col gap-1.5 opacity-60 hover:opacity-100 transition-opacity">
                          {!notif.read && (
                            <button
                              onClick={() => handleMarkAsRead(notif.id)}
                              className="p-1 rounded bg-slate-50 hover:bg-emerald-50 text-slate-400 hover:text-emerald-600 border border-slate-200 transition-colors"
                              title="Mark read"
                            >
                              <Check className="w-3 h-3" />
                            </button>
                          )}
                          <button
                            onClick={() => handleDelete(notif.id)}
                            className="p-1 rounded bg-slate-50 hover:bg-red-50 text-slate-400 hover:text-red-600 border border-slate-200 transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Footer with Pagination controls */}
            {totalPages > 1 && (
              <div className="p-4 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between text-xs text-slate-500">
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white font-semibold disabled:opacity-50"
                >
                  Prev
                </button>
                <span>Page <strong>{page}</strong> of <strong>{totalPages}</strong></span>
                <button
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white font-semibold disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
