import { useState } from "react";
import { TRANSLATIONS, Language } from "../utils/translations";
import { 
  Building2, 
  MapPin, 
  Phone, 
  Clock, 
  Map, 
  Search, 
  ChevronRight, 
  ExternalLink,
  Navigation,
  CheckCircle,
  Copy,
  Check
} from "lucide-react";
import { motion } from "motion/react";

interface Office {
  id: string;
  name: string;
  department: string;
  sector: "Central Civil Lines" | "Tech Industrial Hub" | "North Lake Residential" | "South Suburban Sector";
  address: string;
  contact: string;
  timings: string;
  distance: string;
  coordinates: { x: number; y: number };
}

const OFFICES_DATA: Office[] = [
  {
    id: "off-1",
    name: "Municipal Corporation HQ (Zone 4)",
    department: "Sanitation & Waste Management",
    sector: "Central Civil Lines",
    address: "Admin Complex, Block B, Civil Lines Road, Sector 15",
    contact: "1800-419-5566 (Toll-Free)",
    timings: "9:30 AM to 5:00 PM, Mon-Sat",
    distance: "1.2 km",
    coordinates: { x: 140, y: 120 }
  },
  {
    id: "off-2",
    name: "PWD Divisional Roads & Highway Office",
    department: "Roads & Public Works",
    sector: "Central Civil Lines",
    address: "Public Works Building, Old Ring Road, Sector 12",
    contact: "011-23345892",
    timings: "9:30 AM to 5:00 PM, Mon-Fri",
    distance: "1.8 km",
    coordinates: { x: 190, y: 150 }
  },
  {
    id: "off-3",
    name: "Central Electricity Distribution Substation",
    department: "Electricity Distribution (Power Co.)",
    sector: "Tech Industrial Hub",
    address: "Power Grid Substation complex, Sector 22, Phase II",
    contact: "1912 (Emergency Hotline)",
    timings: "24/7 Support (Counter: 10:00 AM - 4:00 PM)",
    distance: "3.5 km",
    coordinates: { x: 280, y: 80 }
  },
  {
    id: "off-4",
    name: "District Cyber Crime Police Station",
    department: "Cyber Crime Cell",
    sector: "Tech Industrial Hub",
    address: "IT Park Police Station, Block A, Electronics City, Sector 25",
    contact: "1930 (Cyber Helpline) / 011-285642",
    timings: "24/7 Reporting (Desk: 9:00 AM - 6:00 PM)",
    distance: "4.1 km",
    coordinates: { x: 310, y: 110 }
  },
  {
    id: "off-5",
    name: "Municipal Water Works & Sewerage Office",
    department: "Water Supply & Sewerage",
    sector: "North Lake Residential",
    address: "Water Reservoir Compound, Lake View Road, Sector 4",
    contact: "011-2946571",
    timings: "9:30 AM to 4:30 PM, Mon-Sat",
    distance: "2.4 km",
    coordinates: { x: 110, y: 220 }
  },
  {
    id: "off-6",
    name: "Sadar District Consumer Disputes Redressal Forum",
    department: "Consumer Commission Desk",
    sector: "South Suburban Sector",
    address: "District Court Premises, Block C, Sector 34",
    contact: "1915 (National Consumer Help)",
    timings: "10:00 AM to 4:00 PM, Mon-Fri",
    distance: "5.0 km",
    coordinates: { x: 230, y: 270 }
  }
];

interface NearbyOfficesProps {
  language: Language;
  theme: "slate" | "emerald";
}

export default function NearbyOffices({ language, theme }: NearbyOfficesProps) {
  const t = TRANSLATIONS[language];
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSector, setSelectedSector] = useState<string>("All");
  const [selectedOffice, setSelectedOffice] = useState<Office | null>(OFFICES_DATA[0]);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const sectors = ["All", "Central Civil Lines", "Tech Industrial Hub", "North Lake Residential", "South Suburban Sector"];

  const filteredOffices = OFFICES_DATA.filter(office => {
    const matchesSearch = 
      office.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      office.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
      office.address.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesSector = selectedSector === "All" || office.sector === selectedSector;
    
    return matchesSearch && matchesSector;
  });

  const handleCopyAddress = (office: Office) => {
    navigator.clipboard.writeText(`${office.name}, ${office.address}`);
    setCopiedId(office.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const primaryBtn = theme === "emerald" ? "bg-emerald-600 hover:bg-emerald-700" : "bg-blue-600 hover:bg-blue-700";
  const primaryText = theme === "emerald" ? "text-emerald-600" : "text-blue-600";
  const primaryBg = theme === "emerald" ? "bg-emerald-50 text-emerald-700 border-emerald-100" : "bg-blue-50 text-blue-700 border-blue-100";

  return (
    <div className="space-y-6 animate-fadeIn" id="nearby-offices-page">
      {/* Header Panel */}
      <div>
        <h2 className="text-2xl font-display font-bold text-slate-800 flex items-center gap-2">
          <MapPin className={`w-6 h-6 ${primaryText}`} /> {language === "english" ? "Administrative Office Directory" : "प्रशासनिक कार्यालय निर्देशिका"}
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          {t.publicOfficesDesc}
        </p>
        <p className="text-[11px] text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-1.5 mt-2 inline-block">
          Demonstration Office Directory: Sample addresses and regional numbers shown below are for sandbox demonstration; official national helplines (112, 1912, 1930, 1915) are active across India.
        </p>
      </div>

      {/* Main split dashboard: Map + Directory */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Left side: Directory List (Col span 3) */}
        <div className="lg:col-span-3 space-y-4">
          {/* Controls */}
          <div className="p-4 rounded-xl border border-slate-200/60 bg-white shadow-sm flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
              <input
                type="text"
                placeholder="Search branches by name, department..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 focus:border-blue-500 bg-white text-xs"
                id="office-search"
              />
            </div>
            
            <select
              value={selectedSector}
              onChange={(e) => setSelectedSector(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs text-slate-700 font-medium focus:outline-none cursor-pointer"
            >
              {sectors.map(s => (
                <option key={s} value={s}>{s === "All" ? (language === "english" ? "All Sectors" : "सभी क्षेत्र") : s}</option>
              ))}
            </select>
          </div>

          {/* Office Cards List */}
          <div className="space-y-3 max-h-[480px] overflow-y-auto pr-1">
            {filteredOffices.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-sm">
                No matching administrative branches located.
              </div>
            ) : (
              filteredOffices.map((office) => {
                const isSelected = selectedOffice?.id === office.id;
                return (
                  <div
                    key={office.id}
                    onClick={() => setSelectedOffice(office)}
                    className={`p-4 rounded-xl border transition-all cursor-pointer flex justify-between items-start gap-4 ${
                      isSelected 
                        ? "border-blue-500 bg-blue-50/20 shadow-sm" 
                        : "border-slate-200/60 bg-white hover:border-slate-350"
                    }`}
                  >
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-slate-100 text-[10px] font-semibold text-slate-600">
                          {office.sector}
                        </span>
                        <span className="text-xs font-medium text-slate-400">
                          📍 {office.distance}
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-slate-800 truncate">{office.name}</h4>
                      <p className="text-xs text-slate-500 truncate">Dept: {office.department}</p>
                      <p className="text-[11px] text-slate-400 flex items-center gap-1">
                        <MapPin className="w-3 h-3 flex-shrink-0" /> {office.address}
                      </p>
                    </div>

                    <button className="p-1 rounded bg-slate-100 text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors cursor-pointer">
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right side: Interactive SVG Map (Col span 2) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Schematic SVG Map */}
          <div className="p-4 rounded-2xl border border-slate-200/60 bg-white shadow-sm space-y-4">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
              <Map className={`w-4 h-4 ${primaryText}`} /> {language === "english" ? "City Administrative Sectors Map" : "शहर प्रशासनिक क्षेत्र मानचित्र"}
            </h3>

            {/* SVG Canvas Map */}
            <div className="w-full h-56 bg-slate-50 rounded-xl border border-slate-200 relative overflow-hidden flex items-center justify-center">
              <svg 
                viewBox="0 0 400 320" 
                className="w-full h-full select-none"
              >
                {/* Background Grid */}
                <defs>
                  <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                    <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(0,0,0,0.03)" strokeWidth="1" />
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#grid)" />

                {/* Sector 1 (Top Left) - North Lake */}
                <path 
                  d="M 20 20 L 220 20 L 160 180 L 20 180 Z" 
                  className={`transition-colors cursor-pointer ${
                    selectedSector === "North Lake Residential" 
                      ? "fill-blue-100/70 stroke-blue-500" 
                      : "fill-slate-100/60 stroke-slate-200 hover:fill-slate-100"
                  }`}
                  strokeWidth="2"
                  onClick={() => setSelectedSector("North Lake Residential")}
                />
                <text x="70" y="80" className="text-[10px] font-bold fill-slate-500 pointer-events-none">North Lake Sector</text>

                {/* Sector 2 (Top Right) - Tech Hub */}
                <path 
                  d="M 220 20 L 380 20 L 380 180 L 160 180 Z" 
                  className={`transition-colors cursor-pointer ${
                    selectedSector === "Tech Industrial Hub" 
                      ? "fill-indigo-100/70 stroke-indigo-500" 
                      : "fill-slate-100/60 stroke-slate-200 hover:fill-slate-100"
                  }`}
                  strokeWidth="2"
                  onClick={() => setSelectedSector("Tech Industrial Hub")}
                />
                <text x="250" y="80" className="text-[10px] font-bold fill-slate-500 pointer-events-none">Tech Industrial Hub</text>

                {/* Sector 3 (Bottom Left) - Civil Lines */}
                <path 
                  d="M 20 180 L 160 180 L 200 300 L 20 300 Z" 
                  className={`transition-colors cursor-pointer ${
                    selectedSector === "Central Civil Lines" 
                      ? "fill-emerald-100/70 stroke-emerald-500" 
                      : "fill-slate-100/60 stroke-slate-200 hover:fill-slate-100"
                  }`}
                  strokeWidth="2"
                  onClick={() => setSelectedSector("Central Civil Lines")}
                />
                <text x="60" y="240" className="text-[10px] font-bold fill-slate-500 pointer-events-none">Central Civil Lines</text>

                {/* Sector 4 (Bottom Right) - South Suburban */}
                <path 
                  d="M 160 180 L 380 180 L 380 300 L 200 300 Z" 
                  className={`transition-colors cursor-pointer ${
                    selectedSector === "South Suburban Sector" 
                      ? "fill-orange-100/70 stroke-orange-500" 
                      : "fill-slate-100/60 stroke-slate-200 hover:fill-slate-100"
                  }`}
                  strokeWidth="2"
                  onClick={() => setSelectedSector("South Suburban Sector")}
                />
                <text x="230" y="240" className="text-[10px] font-bold fill-slate-500 pointer-events-none">South Suburban</text>

                {/* Interactive Pins */}
                {filteredOffices.map((office) => {
                  const isHighlighted = selectedOffice?.id === office.id;
                  return (
                    <g 
                      key={office.id} 
                      className="cursor-pointer group"
                      onClick={() => setSelectedOffice(office)}
                    >
                      <circle 
                        cx={office.coordinates.x} 
                        cy={office.coordinates.y} 
                        r={isHighlighted ? "8" : "5"} 
                        className={`transition-all ${
                          isHighlighted 
                            ? "fill-red-500 stroke-white stroke-2 animate-ping" 
                            : "fill-blue-600 stroke-white stroke-1 group-hover:fill-red-500"
                        }`}
                      />
                      <circle 
                        cx={office.coordinates.x} 
                        cy={office.coordinates.y} 
                        r={isHighlighted ? "5" : "3"} 
                        className={isHighlighted ? "fill-red-600" : "fill-white"}
                      />
                    </g>
                  );
                })}
              </svg>

              <div className="absolute bottom-2 right-2 bg-white/90 backdrop-blur-sm px-2 py-1 rounded text-[10px] text-slate-500 font-mono flex items-center gap-1 border">
                <span>⚡ {language === "english" ? "Interactive sector map" : "इंटरैक्टिव क्षेत्र मानचित्र"}</span>
              </div>
            </div>
          </div>

          {/* Office Detail Card */}
          {selectedOffice && (
            <div className="p-5 rounded-2xl border border-blue-150 bg-blue-50/10 shadow-sm space-y-4 animate-fadeIn">
              <div className="flex justify-between items-start">
                <div className="space-y-0.5">
                  <span className="text-[9px] font-bold uppercase tracking-wider text-blue-600 font-mono">Selected Branch</span>
                  <h4 className="text-sm font-bold text-slate-800">{selectedOffice.name}</h4>
                  <p className="text-xs text-slate-500">Department: {selectedOffice.department}</p>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-50 text-emerald-700 border border-emerald-200">
                  Active Now
                </span>
              </div>

              <div className="space-y-2 text-xs text-slate-600 pt-2 border-t border-slate-100 font-sans">
                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-slate-400 mt-0.5 flex-shrink-0" />
                  <p className="leading-relaxed">{selectedOffice.address}</p>
                </div>
                <div className="flex items-center gap-2 font-mono">
                  <Phone className="w-4 h-4 text-slate-400 flex-shrink-0" />
                  <p>{selectedOffice.contact}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-slate-400 flex-shrink-0" />
                  <p>{selectedOffice.timings}</p>
                </div>
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  onClick={() => handleCopyAddress(selectedOffice)}
                  className="flex-1 py-2 text-xs font-semibold rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {copiedId === selectedOffice.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" /> Copied Address!
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" /> Copy Full Address
                    </>
                  )}
                </button>
                <a
                  href={`https://www.openstreetmap.org/#map=16/28.6/77.2`}
                  target="_blank"
                  rel="noreferrer"
                  className={`py-2 px-3 text-xs font-semibold rounded-lg text-white transition-all flex items-center justify-center gap-1 ${primaryBtn}`}
                >
                  <Navigation className="w-3.5 h-3.5" /> Direct
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
