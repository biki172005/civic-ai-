import { useState } from "react";
import { TRANSLATIONS, Language } from "../utils/translations";
import { 
  Building2, 
  Search, 
  Phone, 
  Mail, 
  Clock, 
  MapPin, 
  ChevronRight, 
  Star, 
  BookOpen, 
  Scale, 
  Info,
  CheckCircle,
  Award
} from "lucide-react";
import { motion } from "motion/react";

interface DepartmentDirectoryProps {
  language: Language;
  theme: "slate" | "emerald";
  onPrefillAssistant: (category: string) => void;
}

interface GovernmentDept {
  id: string;
  name: string;
  nameHi: string;
  category: string;
  headOffice: string;
  headOfficeHi: string;
  helpline: string;
  email: string;
  timings: string;
  timingsHi: string;
  escalationOfficer: string;
  resolutionsResolved: number;
}

const GOV_DEPARTMENTS: GovernmentDept[] = [
  {
    id: "dept-1",
    name: "Municipal Sanitation Department",
    nameHi: "नगर स्वच्छता विभाग (नगर निगम)",
    category: "Sanitation",
    headOffice: "Block B, Room 204, Civic Lines Administration Complex, Sector 15",
    headOfficeHi: "ब्लॉक बी, कमरा 204, सिविक लाइन्स प्रशासनिक परिसर, सेक्टर 15",
    helpline: "1800-419-5566 (Toll-Free)",
    email: "sanitation@municipal.gov.in",
    timings: "9:30 AM to 5:00 PM (Mon-Sat)",
    timingsHi: "सुबह 9:30 से शाम 5:00 बजे (सोमवार-शनिवार)",
    escalationOfficer: "Smt. Vandana Rao (Chief Sanitation Inspector)",
    resolutionsResolved: 4850
  },
  {
    id: "dept-2",
    name: "Public Works Highway & Roads Division",
    nameHi: "लोक निर्माण मुख्य सड़क एवं राजमार्ग प्रभाग (PWD)",
    category: "Roads & Infrastructure",
    headOffice: "PWD Divisional HQ, Block C, Room 102, Old Ring Road, Sector 12",
    headOfficeHi: "पीडब्ल्यूडी विभागीय मुख्यालय, ब्लॉक सी, कमरा 102, ओल्ड रिंग रोड, सेक्टर 12",
    helpline: "011-23345892",
    email: "pwd.roads@state.gov.in",
    timings: "9:30 AM to 5:00 PM (Mon-Fri)",
    timingsHi: "सुबह 9:30 से शाम 5:00 बजे (सोमवार-शुक्रवार)",
    escalationOfficer: "Shri Rajeshwar Verma (Superintending Engineer)",
    resolutionsResolved: 3120
  },
  {
    id: "dept-3",
    name: "State Electricity Distribution Board",
    nameHi: "राज्य विद्युत वितरण बोर्ड (Power Co.)",
    category: "Electricity",
    headOffice: "Central Electricity Complex, Grid Cabin 4, Sector 22, Phase II",
    headOfficeHi: "केंद्रीय विद्युत परिसर, ग्रिड केबिन 4, सेक्टर 22, फेज II",
    helpline: "1912 (Emergency Support)",
    email: "customercare@electricityboard.co.in",
    timings: "24/7 Operations Desk (Counters: 10:00 AM - 4:00 PM)",
    timingsHi: "24/7 आपातकालीन डेस्क (काउंटर: सुबह 10:00 से शाम 4:00 बजे)",
    escalationOfficer: "Shri K. K. Sharma (General Manager Operations)",
    resolutionsResolved: 6240
  },
  {
    id: "dept-4",
    name: "Municipal Water Supply & Sewerage Authority",
    nameHi: "जल आपूर्ति एवं सीवरेज बोर्ड",
    category: "Water Supply & Drainage",
    headOffice: "Water Works Head Compound, Gate 1, Lake View Road, Sector 4",
    headOfficeHi: "जल कार्य मुख्य परिसर, गेट 1, लेक व्यू रोड, सेक्टर 4",
    helpline: "011-2946571",
    email: "watersupply.board@municipal.gov.in",
    timings: "9:30 AM to 4:30 PM (Mon-Sat)",
    timingsHi: "सुबह 9:30 से शाम 4:30 बजे (सोमवार-शनिवार)",
    escalationOfficer: "Smt. Sunita Sen (Divisional Water Engineer)",
    resolutionsResolved: 2950
  },
  {
    id: "dept-5",
    name: "Cyber Crime Specialized Investigation Cell",
    nameHi: "साइबर अपराध विशेष जांच सेल (पुलिस)",
    category: "Cyber Crime",
    headOffice: "IT Park Police Station, Block A, Electronics City, Sector 25",
    headOfficeHi: "आईटी पार्क पुलिस स्टेशन, ब्लॉक ए, इलेक्ट्रॉनिक्स सिटी, सेक्टर 25",
    helpline: "1930 (National Cyber Fraud Portal)",
    email: "cyberpolice@cell.gov.in",
    timings: "24/7 Reporting Desk (In-Person Office: 9 AM - 6 PM)",
    timingsHi: "24/7 रिपोर्टिंग डेस्क (कार्यालय समय: सुबह 9 से शाम 6 बजे)",
    escalationOfficer: "Inspector Devendra Patel (Cyber Cell In-Charge)",
    resolutionsResolved: 1890
  },
  {
    id: "dept-6",
    name: "District Consumer Disputes Redressal Commission",
    nameHi: "जिला उपभोक्ता विवाद निवारण आयोग",
    category: "Consumer Dispute",
    headOffice: "District Court Premises, Block C, Civil Lines Sector 34",
    headOfficeHi: "जिला न्यायालय परिसर, ब्लॉक सी, सिविल लाइन्स सेक्टर 34",
    helpline: "1915 (National Consumer Help Desk)",
    email: "consumer.forum@reg.gov.in",
    timings: "10:00 AM to 4:00 PM (Mon-Fri)",
    timingsHi: "सुबह 10:00 से शाम 4:00 बजे (सोमवार-शुक्रवार)",
    escalationOfficer: "Hon'ble Justice M. K. Gupta (District Commission President)",
    resolutionsResolved: 1420
  }
];

export default function DepartmentDirectory({ language, theme, onPrefillAssistant }: DepartmentDirectoryProps) {
  const t = TRANSLATIONS[language];
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [favorites, setFavorites] = useState<string[]>(() => {
    const saved = localStorage.getItem("civicai_favorite_depts");
    return saved ? JSON.parse(saved) : [];
  });

  const categories = ["All", "Sanitation", "Roads & Infrastructure", "Electricity", "Water Supply & Drainage", "Cyber Crime", "Consumer Dispute"];

  const handleToggleFavorite = (id: string) => {
    let next: string[];
    if (favorites.includes(id)) {
      next = favorites.filter(f => f !== id);
    } else {
      next = [...favorites, id];
    }
    setFavorites(next);
    localStorage.setItem("civicai_favorite_depts", JSON.stringify(next));
  };

  const filteredDepts = GOV_DEPARTMENTS.filter(dept => {
    const nameToSearch = language === "english" ? dept.name.toLowerCase() : dept.nameHi.toLowerCase();
    const matchesSearch = 
      nameToSearch.includes(searchQuery.toLowerCase()) ||
      dept.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      dept.headOffice.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCat = selectedCategory === "All" || dept.category === selectedCategory;
    
    return matchesSearch && matchesCat;
  });

  const primaryBtn = theme === "emerald" ? "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/10" : "bg-blue-600 hover:bg-blue-700 shadow-blue-500/10";
  const primaryText = theme === "emerald" ? "text-emerald-600" : "text-blue-600";
  const primaryBg = theme === "emerald" ? "bg-emerald-50 text-emerald-700 border-emerald-100" : "bg-blue-50 text-blue-700 border-blue-100";

  return (
    <div className="space-y-6 animate-fadeIn" id="department-directory-page">
      {/* Header Panel */}
      <div>
        <h2 className="text-2xl font-display font-bold text-slate-800 flex items-center gap-2">
          <Building2 className={`w-6 h-6 ${primaryText}`} /> {language === "english" ? "Official Public Directory" : "सार्वजनिक कार्यालय निर्देशिका"}
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          {language === "english" 
            ? "Search through administrative departments, find contacts, direct operational times, and draft legal filings." 
            : "प्रशासनिक विभागों में खोजें, संपर्क सूत्र, परिचालन समय का पता लगाएं और शिकायत प्रारूप तैयार करें।"}
        </p>
      </div>

      {/* Controls */}
      <div className="p-4 rounded-xl border border-slate-200 bg-white/60 backdrop-blur-md shadow-sm flex flex-col md:flex-row gap-3.5 items-stretch md:items-center">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
          <input
            type="text"
            placeholder={language === "english" ? "Search departments by name or services..." : "विभाग का नाम या सेवाओं द्वारा खोजें..."}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:border-blue-500 bg-white text-xs"
          />
        </div>

        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-xs text-slate-750 font-medium focus:outline-none"
        >
          {categories.map(c => (
            <option key={c} value={c}>
              {c === "All" ? (language === "english" ? "All Categories" : "सभी श्रेणियां") : c}
            </option>
          ))}
        </select>
      </div>

      {/* Grid of Departments */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredDepts.length === 0 ? (
          <div className="col-span-2 p-12 text-center text-slate-400 text-xs">
            No matching administrative departments located.
          </div>
        ) : (
          filteredDepts.map((dept) => {
            const isFav = favorites.includes(dept.id);
            return (
              <div
                key={dept.id}
                className="p-6 rounded-2xl border border-slate-200 bg-white shadow-xs hover:shadow-md transition-all space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-3.5">
                  <div className="flex justify-between items-start">
                    <span className={`px-2.5 py-0.5 rounded text-[10px] font-mono font-bold uppercase tracking-wide ${primaryBg}`}>
                      {dept.category}
                    </span>

                    <button
                      onClick={() => handleToggleFavorite(dept.id)}
                      className="p-1.5 rounded-lg border border-slate-100 hover:bg-slate-50 text-slate-400 hover:text-amber-500 transition-colors cursor-pointer"
                    >
                      <Star className={`w-4 h-4 ${isFav ? "fill-amber-400 text-amber-400" : ""}`} />
                    </button>
                  </div>

                  <div className="space-y-1">
                    <h4 className="text-sm font-bold text-slate-800">
                      {language === "english" ? dept.name : dept.nameHi}
                    </h4>
                    <span className="text-[10px] font-mono text-slate-400 block">
                      ID Ref: {dept.id.toUpperCase()} • {dept.resolutionsResolved} resolved complaints
                    </span>
                  </div>

                  <div className="space-y-2 pt-1.5 text-xs text-slate-650 border-t border-slate-50">
                    <div className="flex items-start gap-2">
                      <MapPin className="w-4 h-4 text-slate-400 mt-0.5 flex-shrink-0" />
                      <p className="leading-tight text-slate-600">
                        {language === "english" ? dept.headOffice : dept.headOfficeHi}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-slate-400 flex-shrink-0" />
                      <p className="font-mono text-slate-600 font-medium">{dept.helpline}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-slate-400 flex-shrink-0" />
                      <p className="font-mono text-slate-500">{dept.email}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-slate-400 flex-shrink-0" />
                      <p className="text-slate-600">
                        {language === "english" ? dept.timings : dept.timingsHi}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex gap-2.5">
                  <div className="flex-1 p-2 bg-slate-50/60 rounded-lg text-[10px] text-slate-500">
                    <span className="font-bold text-slate-700 block mb-0.5">Escalation Authority:</span>
                    {dept.escalationOfficer}
                  </div>
                  <button
                    onClick={() => onPrefillAssistant(dept.category)}
                    className={`px-4 py-2.5 rounded-xl ${primaryBtn} text-white text-xs font-bold transition-all active:scale-95 flex items-center justify-center gap-1 cursor-pointer`}
                  >
                    {language === "english" ? "Draft File" : "फ़ाइल लिखें"} <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
