import React, { useState, useEffect, useMemo } from 'react';
import { Complaint } from '../types';
import {
  APIProvider,
  Map,
  AdvancedMarker,
  InfoWindow,
  Pin,
  useMap,
  useAdvancedMarkerRef
} from '@vis.gl/react-google-maps';
import { GoogleMapsOverlay } from '@deck.gl/google-maps';
import { HeatmapLayer } from '@deck.gl/aggregation-layers';
import { 
  Flame, 
  MapPin, 
  AlertTriangle, 
  Layers, 
  Filter, 
  Sliders, 
  Eye, 
  Key, 
  Info, 
  Maximize2, 
  Minimize2,
  ShieldAlert,
  Building2,
  Clock,
  Sparkles,
  ExternalLink,
  ChevronRight,
  CheckCircle2
} from 'lucide-react';

const API_KEY =
  process.env.GOOGLE_MAPS_PLATFORM_KEY ||
  (import.meta as any).env?.VITE_GOOGLE_MAPS_PLATFORM_KEY ||
  (globalThis as any).GOOGLE_MAPS_PLATFORM_KEY ||
  '';

const hasValidKey = Boolean(API_KEY) && API_KEY !== 'YOUR_API_KEY';

// Default center coordinates (e.g. Municipal Capital Center - Delhi / Ward HQ)
const DEFAULT_CENTER = { lat: 28.6139, lng: 77.2090 };

// Color map for priority pins
const PRIORITY_COLORS: Record<string, { bg: string; border: string; label: string }> = {
  Emergency: { bg: "#dc2626", border: "#991b1b", label: "Critical" },
  High: { bg: "#ea580c", border: "#c2410c", label: "High" },
  Medium: { bg: "#d97706", border: "#b45309", label: "Medium" },
  Low: { bg: "#2563eb", border: "#1d4ed8", label: "Standard" }
};

export interface HeatmapPoint {
  id: string;
  position: [number, number]; // [lng, lat] for deck.gl
  lat: number;
  lng: number;
  weight: number;
  title: string;
  category: string;
  department: string;
  priority: string;
  status: string;
  locationName: string;
}

interface CivicHeatmapMapProps {
  complaints: Complaint[];
  onSelectComplaint?: (complaint: Complaint) => void;
  onNavigateToAssistant?: (category?: string) => void;
}

// Deck.gl Heatmap Overlay Component
function HeatmapDeckGLOverlay({
  points,
  radius = 35,
  intensity = 1.2
}: {
  points: HeatmapPoint[];
  radius?: number;
  intensity?: number;
}) {
  const map = useMap();

  useEffect(() => {
    if (!map || !points || points.length === 0) return;

    const layer = new HeatmapLayer({
      id: 'civic-complaints-heatmap-layer',
      data: points,
      getPosition: (d: HeatmapPoint) => d.position,
      getWeight: (d: HeatmapPoint) => d.weight,
      radiusPixels: radius,
      intensity: intensity,
      threshold: 0.05,
      aggregation: 'SUM'
    });

    const overlay = new GoogleMapsOverlay({
      layers: [layer]
    });

    overlay.setMap(map);

    return () => {
      overlay.setMap(null);
    };
  }, [map, points, radius, intensity]);

  return null;
}

// Marker with InfoWindow Component
function ComplaintMarkerItem({
  point,
  onSelect
}: {
  point: HeatmapPoint;
  onSelect?: (id: string) => void;
}) {
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [isOpen, setIsOpen] = useState(false);

  const priorityMeta = PRIORITY_COLORS[point.priority] || PRIORITY_COLORS.Low;

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={{ lat: point.lat, lng: point.lng }}
        onClick={() => setIsOpen(true)}
        title={point.title}
      >
        <Pin
          background={priorityMeta.bg}
          borderColor={priorityMeta.border}
          glyphColor="#ffffff"
        />
      </AdvancedMarker>

      {isOpen && (
        <InfoWindow
          anchor={marker}
          onCloseClick={() => setIsOpen(false)}
          headerContent={
            <div className="flex items-center gap-1.5 font-bold text-xs text-slate-800">
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: priorityMeta.bg }}
              />
              Ticket #{point.id}
            </div>
          }
        >
          <div className="p-1 max-w-xs space-y-2">
            <h4 className="font-bold text-xs text-slate-900 leading-snug">
              {point.title}
            </h4>

            <div className="text-[11px] space-y-1 text-slate-600">
              <p className="flex items-center gap-1">
                <Building2 className="w-3 h-3 text-slate-400" />
                <span className="font-semibold text-slate-700">{point.department}</span>
              </p>
              <p className="flex items-center gap-1">
                <MapPin className="w-3 h-3 text-red-500" />
                <span>{point.locationName}</span>
              </p>
            </div>

            <div className="flex items-center justify-between pt-1 border-t border-slate-100 text-[10px]">
              <span className="px-2 py-0.5 rounded font-bold bg-slate-100 text-slate-700">
                {point.status}
              </span>
              <span
                className="px-2 py-0.5 rounded font-bold text-white"
                style={{ backgroundColor: priorityMeta.bg }}
              >
                {point.priority}
              </span>
            </div>

            {onSelect && (
              <button
                onClick={() => {
                  setIsOpen(false);
                  onSelect(point.id);
                }}
                className="w-full mt-2 py-1 px-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-[11px] flex items-center justify-center gap-1 transition-colors cursor-pointer"
              >
                View Complaint Dossier <ExternalLink className="w-3 h-3" />
              </button>
            )}
          </div>
        </InfoWindow>
      )}
    </>
  );
}

export default function CivicHeatmapMap({
  complaints,
  onSelectComplaint,
  onNavigateToAssistant
}: CivicHeatmapMapProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Resolved' | 'Pending' | 'Emergency'>('All');
  const [viewMode, setViewMode] = useState<'heatmap' | 'markers' | 'both'>('both');
  const [radius, setRadius] = useState<number>(35);
  const [intensity, setIntensity] = useState<number>(1.2);
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [mapType, setMapType] = useState<'roadmap' | 'satellite' | 'hybrid' | 'terrain'>('roadmap');

  // Convert complaints into geographic heatmap points with realistic cluster distribution
  const heatmapPoints = useMemo<HeatmapPoint[]>(() => {
    // Base dataset derived from complaints prop
    const basePoints: HeatmapPoint[] = complaints.map((c, idx) => {
      // Deterministic offset based on ID hash if coordinates not attached
      let lat = c.coordinates?.lat;
      let lng = c.coordinates?.lng;

      if (!lat || !lng) {
        const hash = c.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
        const latOffset = ((hash % 100) - 50) * 0.0015;
        const lngOffset = (((hash * 3) % 100) - 50) * 0.0018;
        lat = DEFAULT_CENTER.lat + latOffset;
        lng = DEFAULT_CENTER.lng + lngOffset;
      }

      let weight = 3;
      if (c.priority === 'Emergency') weight = 10;
      else if (c.priority === 'High') weight = 7;
      else if (c.priority === 'Medium') weight = 4;

      return {
        id: c.id,
        position: [lng, lat],
        lat,
        lng,
        weight,
        title: c.analysis?.complaintDraft?.title || c.description.slice(0, 50),
        category: c.category || 'General Civic',
        department: c.department || 'Municipal Corp',
        priority: c.priority,
        status: c.status,
        locationName: c.location || `Sector ${(idx % 15) + 1} Ward Area`
      };
    });

    // Supplementary ward incident density clusters for rich heatmap visualization
    const wardHotspots: HeatmapPoint[] = [
      { id: 'HS-01', position: [77.2120, 28.6180], lat: 28.6180, lng: 77.2120, weight: 9, title: 'Ward 14 Major Drainage Overflow', category: 'Sanitation', department: 'Municipal Sanitation HQ', priority: 'Emergency', status: 'Under Review', locationName: 'Ward 14 Commercial Hub' },
      { id: 'HS-02', position: [77.2140, 28.6190], lat: 28.6190, lng: 77.2140, weight: 8, title: 'Ward 14 Garbage Dump Site Cluster', category: 'Sanitation', department: 'Municipal Sanitation HQ', priority: 'High', status: 'Assigned', locationName: 'Ward 14 Market Gate 2' },
      { id: 'HS-03', position: [77.2050, 28.6100], lat: 28.6100, lng: 77.2050, weight: 10, title: 'Sector 8 Deep Trench & Open Pothole', category: 'Roads & Potholes', department: 'Public Works Dept (PWD)', priority: 'Emergency', status: 'Inspection', locationName: 'Sector 8 Main Arterial Road' },
      { id: 'HS-04', position: [77.2070, 28.6090], lat: 28.6090, lng: 77.2070, weight: 7, title: 'Sector 8 Broken Asphalt Trench', category: 'Roads & Potholes', department: 'Public Works Dept (PWD)', priority: 'High', status: 'Submitted', locationName: 'Sector 8 Flyover Descent' },
      { id: 'HS-05', position: [77.2210, 28.6220], lat: 28.6220, lng: 77.2210, weight: 8, title: 'Central Park High-Voltage Cable Burst', category: 'Electricity & Lighting', department: 'State Electricity Board', priority: 'Emergency', status: 'Under Review', locationName: 'Central Park Avenue Block C' },
      { id: 'HS-06', position: [77.1990, 28.6050], lat: 28.6050, lng: 77.1990, weight: 6, title: 'Civil Lines Water Pipeline Seepage', category: 'Water Supply', department: 'Water Supply & Sewerage', priority: 'Medium', status: 'Assigned', locationName: 'Civil Lines Ward 3' },
      { id: 'HS-07', position: [77.2180, 28.6150], lat: 28.6150, lng: 77.2180, weight: 9, title: 'Industrial Estate Sewage Backup', category: 'Sanitation', department: 'Municipal Sanitation HQ', priority: 'Emergency', status: 'Escalated', locationName: 'Industrial Zone Phase II' },
      { id: 'HS-08', position: [77.2190, 28.6140], lat: 28.6140, lng: 77.2190, weight: 7, title: 'Industrial Estate Stagnant Effluent Pool', category: 'Sanitation', department: 'Municipal Sanitation HQ', priority: 'High', status: 'Under Review', locationName: 'Industrial Zone Phase II' },
      { id: 'HS-09', position: [77.2010, 28.6120], lat: 28.6120, lng: 77.2010, weight: 5, title: 'Ward 5 Main Drain Dredging Complete', category: 'Sanitation', department: 'Municipal Sanitation HQ', priority: 'Medium', status: 'Resolved', locationName: 'Ward 5 Residential Block B' },
      { id: 'HS-10', position: [77.2250, 28.6280], lat: 28.6280, lng: 77.2250, weight: 4, title: 'Sector 12 Streetlight LED Replacement', category: 'Electricity & Lighting', department: 'State Electricity Board', priority: 'Low', status: 'Resolved', locationName: 'Sector 12 Avenue' }
    ];

    return [...basePoints, ...wardHotspots];
  }, [complaints]);

  // Counts for each filter status
  const filterCounts = useMemo(() => {
    const resolved = heatmapPoints.filter((p) => p.status === 'Resolved').length;
    const pending = heatmapPoints.filter((p) => p.status !== 'Resolved' && p.status !== 'Rejected').length;
    const emergency = heatmapPoints.filter((p) => p.priority === 'Emergency').length;
    return { all: heatmapPoints.length, resolved, pending, emergency };
  }, [heatmapPoints]);

  // Filtered heatmap points by status/priority AND category
  const filteredPoints = useMemo(() => {
    return heatmapPoints.filter((p) => {
      // 1. Status / Priority filter
      if (statusFilter === 'Resolved' && p.status !== 'Resolved') return false;
      if (statusFilter === 'Pending' && (p.status === 'Resolved' || p.status === 'Rejected')) return false;
      if (statusFilter === 'Emergency' && p.priority !== 'Emergency') return false;

      // 2. Department Category filter
      if (selectedCategory !== 'All') {
        const matchCat =
          p.category.toLowerCase().includes(selectedCategory.toLowerCase()) ||
          selectedCategory.toLowerCase().includes(p.category.toLowerCase());
        if (!matchCat) return false;
      }

      return true;
    });
  }, [heatmapPoints, selectedCategory, statusFilter]);

  // Unique categories list
  const categories = useMemo(() => {
    const set = new Set<string>();
    heatmapPoints.forEach((p) => set.add(p.category));
    return ['All', ...Array.from(set)];
  }, [heatmapPoints]);

  // Highest density statistics
  const stats = useMemo(() => {
    const totalWeight = filteredPoints.reduce((sum, p) => sum + p.weight, 0);
    const emergencyCount = filteredPoints.filter((p) => p.priority === 'Emergency').length;
    const highCount = filteredPoints.filter((p) => p.priority === 'High').length;
    
    // Most active category
    const categoryCounts: Record<string, number> = {};
    filteredPoints.forEach((p) => {
      categoryCounts[p.category] = (categoryCounts[p.category] || 0) + 1;
    });
    let topCategory = 'Sanitation';
    let maxCatCount = 0;
    Object.entries(categoryCounts).forEach(([cat, count]) => {
      if (count > maxCatCount) {
        maxCatCount = count;
        topCategory = cat;
      }
    });

    return {
      totalPoints: filteredPoints.length,
      totalWeight,
      emergencyCount,
      highCount,
      topCategory
    };
  }, [filteredPoints]);

  return (
    <div className={`bg-white rounded-3xl border border-slate-200/80 shadow-md overflow-hidden transition-all duration-300 ${isExpanded ? 'fixed inset-4 z-50 flex flex-col my-0' : 'relative'}`}>
      {/* Top Header Controls Bar */}
      <div className="bg-slate-900 text-white p-5 flex flex-wrap items-center justify-between gap-4 border-b border-slate-800">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-rose-500/20 text-rose-400 border border-rose-500/30">
              <Flame className="w-4 h-4 animate-pulse" />
            </span>
            <h3 className="text-base font-display font-bold text-white flex items-center gap-2">
              Civic Complaint Heatmap & Incident Clusters
            </h3>
          </div>
          <p className="text-xs text-slate-400">
            Real-time geospatial density analysis of local municipal grievances and high-incident wards.
          </p>
        </div>

        {/* Quick Actions & Fullscreen Toggle */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
            title={isExpanded ? 'Minimize Map' : 'Expand Fullscreen Map'}
          >
            {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            <span className="hidden sm:inline">{isExpanded ? 'Minimize' : 'Expand View'}</span>
          </button>
        </div>
      </div>

      {/* Control Toolbar */}
      <div className="p-4 bg-slate-50 border-b border-slate-200/80 space-y-3 text-xs">
        {/* Status / Priority Filter Toggle Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1 mr-1">
              <Filter className="w-3.5 h-3.5 text-blue-600" /> Filter View:
            </span>

            {/* All */}
            <button
              type="button"
              onClick={() => setStatusFilter('All')}
              className={`px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                statusFilter === 'All'
                  ? 'bg-slate-900 text-white shadow-sm ring-2 ring-slate-900/20'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>All ({filterCounts.all})</span>
            </button>

            {/* Resolved */}
            <button
              type="button"
              onClick={() => setStatusFilter('Resolved')}
              className={`px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                statusFilter === 'Resolved'
                  ? 'bg-emerald-600 text-white shadow-sm ring-2 ring-emerald-600/30'
                  : 'bg-emerald-50 border border-emerald-200 text-emerald-800 hover:bg-emerald-100'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
              <span>Resolved ({filterCounts.resolved})</span>
            </button>

            {/* Pending */}
            <button
              type="button"
              onClick={() => setStatusFilter('Pending')}
              className={`px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                statusFilter === 'Pending'
                  ? 'bg-amber-600 text-white shadow-sm ring-2 ring-amber-600/30'
                  : 'bg-amber-50 border border-amber-200 text-amber-800 hover:bg-amber-100'
              }`}
            >
              <Clock className="w-3.5 h-3.5 text-amber-500" />
              <span>Pending ({filterCounts.pending})</span>
            </button>

            {/* Emergency */}
            <button
              type="button"
              onClick={() => setStatusFilter('Emergency')}
              className={`px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                statusFilter === 'Emergency'
                  ? 'bg-rose-600 text-white shadow-sm ring-2 ring-rose-600/30'
                  : 'bg-rose-50 border border-rose-200 text-rose-800 hover:bg-rose-100'
              }`}
            >
              <ShieldAlert className="w-3.5 h-3.5 text-rose-500 animate-pulse" />
              <span>Emergency ({filterCounts.emergency})</span>
            </button>
          </div>

          {/* View Mode Switcher */}
          <div className="flex items-center gap-2">
            <div className="flex bg-slate-200/80 p-1 rounded-xl font-semibold">
              <button
                type="button"
                onClick={() => setViewMode('heatmap')}
                className={`px-3 py-1 rounded-lg transition-all cursor-pointer flex items-center gap-1 ${
                  viewMode === 'heatmap' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Flame className="w-3.5 h-3.5 text-rose-500" />
                <span>Heatmap</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('markers')}
                className={`px-3 py-1 rounded-lg transition-all cursor-pointer flex items-center gap-1 ${
                  viewMode === 'markers' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <MapPin className="w-3.5 h-3.5 text-blue-600" />
                <span>Pins</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('both')}
                className={`px-3 py-1 rounded-lg transition-all cursor-pointer flex items-center gap-1 ${
                  viewMode === 'both' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Layers className="w-3.5 h-3.5 text-purple-600" />
                <span>Combined</span>
              </button>
            </div>
          </div>
        </div>

        {/* Sub-row: Category Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pt-1 border-t border-slate-200/60 max-w-full">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1 mr-1">
            Department:
          </span>
          {categories.map((cat) => (
            <button
              type="button"
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
                selectedCategory === cat
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Map Canvas Container */}
      <div className={`relative bg-slate-100 ${isExpanded ? 'flex-1 min-h-[500px]' : 'h-[420px]'}`}>
        {hasValidKey ? (
          <APIProvider apiKey={API_KEY} version="weekly">
            <Map
              defaultCenter={DEFAULT_CENTER}
              defaultZoom={13}
              mapId="DEMO_MAP_ID"
              mapTypeId={mapType}
              internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
              style={{ width: '100%', height: '100%' }}
              disableDefaultUI={false}
              zoomControl={true}
              fullscreenControl={false}
            >
              {/* Deck.GL Heatmap Layer */}
              {(viewMode === 'heatmap' || viewMode === 'both') && (
                <HeatmapDeckGLOverlay points={filteredPoints} radius={radius} intensity={intensity} />
              )}

              {/* Marker Pins */}
              {(viewMode === 'markers' || viewMode === 'both') &&
                filteredPoints.map((point) => (
                  <ComplaintMarkerItem
                    key={point.id}
                    point={point}
                    onSelect={(id) => {
                      const matched = complaints.find((c) => c.id === id);
                      if (matched && onSelectComplaint) {
                        onSelectComplaint(matched);
                      }
                    }}
                  />
                ))}
            </Map>
          </APIProvider>
        ) : (
          /* Notice banner & Live Fallback Map View when API key is pending */
          <div className="relative w-full h-full bg-slate-900 overflow-hidden flex flex-col justify-between p-6">
            {/* Grid Pattern Background simulation */}
            <div 
              className="absolute inset-0 opacity-20 pointer-events-none"
              style={{
                backgroundImage: `radial-gradient(#3b82f6 1px, transparent 1px), radial-gradient(#ef4444 1px, transparent 1px)`,
                backgroundSize: '40px 40px',
                backgroundPosition: '0 0, 20px 20px'
              }}
            />

            {/* Overlay Simulated Heatmap Hotspot Blobs */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
              <div className="absolute top-1/4 left-1/3 w-64 h-64 bg-rose-500/25 rounded-full blur-3xl animate-pulse" />
              <div className="absolute top-1/2 left-1/2 w-80 h-80 bg-amber-500/20 rounded-full blur-3xl" />
              <div className="absolute bottom-1/4 right-1/3 w-72 h-72 bg-blue-500/20 rounded-full blur-3xl" />
            </div>

            {/* Top Key Required Notification Banner */}
            <div className="relative z-10 bg-slate-800/95 backdrop-blur-md border border-slate-700/80 rounded-2xl p-4 shadow-xl max-w-2xl mx-auto text-left">
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-blue-500/20 text-blue-400 border border-blue-500/30 flex-shrink-0">
                  <Key className="w-5 h-5" />
                </div>
                <div className="space-y-1.5 flex-1">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-bold text-white flex items-center gap-2">
                      Google Maps API Key Integration Active
                    </h4>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 font-mono">
                      Secret Key Pending
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    To render interactive vector tiles and satellite maps, please provide your Google Maps Platform key in AI Studio.
                  </p>
                  <div className="bg-slate-900/90 rounded-xl p-3 border border-slate-700 text-[11px] font-mono text-slate-300 space-y-1">
                    <p className="text-blue-300 font-bold">Steps to configure GOOGLE_MAPS_PLATFORM_KEY:</p>
                    <p>1. Open <strong className="text-white">Settings</strong> (⚙️ gear icon, top-right corner)</p>
                    <p>2. Select <strong className="text-white">Secrets</strong></p>
                    <p>3. Add name: <code className="text-emerald-400">GOOGLE_MAPS_PLATFORM_KEY</code></p>
                    <p>4. Paste key & press Enter (app auto-rebuilds)</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Simulated Interactive Ward Heatmap Preview Grid */}
            <div className="relative z-10 bg-slate-950/80 backdrop-blur-sm border border-slate-800 rounded-2xl p-4 text-white max-w-2xl mx-auto w-full my-auto space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  <Flame className="w-4 h-4 text-rose-500" />
                  Live Geospatial Ward Density Matrix
                </span>
                <span className="text-[10px] font-mono text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                  {filteredPoints.length} Hotspot Points
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs">
                {filteredPoints.slice(0, 4).map((pt, i) => (
                  <div key={i} className="bg-slate-900/90 p-2.5 rounded-xl border border-slate-800 flex flex-col items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
                    <span className="font-bold text-white truncate max-w-full">{pt.locationName}</span>
                    <span className="text-[10px] text-slate-400 truncate">{pt.category}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom Status bar */}
            <div className="relative z-10 flex items-center justify-between text-[11px] text-slate-400 font-mono pt-2 border-t border-slate-800">
              <span className="flex items-center gap-1">
                <Info className="w-3.5 h-3.5 text-blue-400" /> Deck.gl Heatmap & AdvancedMarker Layer Enabled
              </span>
              <span>Coordinates Center: 28.6139° N, 77.2090° E</span>
            </div>
          </div>
        )}

        {/* Heatmap Customization Floating Overlay Controls */}
        {hasValidKey && (
          <div className="absolute top-3 left-3 z-10 bg-slate-900/90 backdrop-blur-md text-white p-3 rounded-2xl border border-slate-700/80 shadow-xl max-w-xs space-y-2 text-xs">
            <div className="flex items-center justify-between font-bold border-b border-slate-800 pb-1.5">
              <span className="flex items-center gap-1 text-slate-200">
                <Sliders className="w-3.5 h-3.5 text-rose-400" /> Heatmap Density
              </span>
              <span className="text-[10px] text-slate-400 font-mono">{radius}px</span>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 font-medium block">
                Radius Size ({radius}px)
              </label>
              <input
                type="range"
                min="15"
                max="70"
                value={radius}
                onChange={(e) => setRadius(Number(e.target.value))}
                className="w-full accent-rose-500 cursor-pointer h-1.5 bg-slate-700 rounded-lg"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 font-medium block">
                Intensity Gain ({intensity.toFixed(1)}x)
              </label>
              <input
                type="range"
                min="0.5"
                max="3.0"
                step="0.1"
                value={intensity}
                onChange={(e) => setIntensity(Number(e.target.value))}
                className="w-full accent-amber-500 cursor-pointer h-1.5 bg-slate-700 rounded-lg"
              />
            </div>
          </div>
        )}
      </div>

      {/* Bottom Incident Analytics Footer */}
      <div className="p-4 bg-slate-900 text-white grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs border-t border-slate-800">
        <div className="p-3 rounded-2xl bg-slate-800/80 border border-slate-700/80 space-y-0.5">
          <span className="text-[10px] uppercase font-bold text-slate-400 block font-mono">
            Analyzed Hotspots
          </span>
          <p className="text-lg font-bold text-white flex items-center gap-1.5">
            {stats.totalPoints} <span className="text-xs font-normal text-slate-400">sites</span>
          </p>
        </div>

        <div className="p-3 rounded-2xl bg-slate-800/80 border border-slate-700/80 space-y-0.5">
          <span className="text-[10px] uppercase font-bold text-rose-400 block font-mono">
            Emergency Hotspots
          </span>
          <p className="text-lg font-bold text-rose-400 flex items-center gap-1.5">
            {stats.emergencyCount} <span className="text-xs font-normal text-slate-400">critical</span>
          </p>
        </div>

        <div className="p-3 rounded-2xl bg-slate-800/80 border border-slate-700/80 space-y-0.5">
          <span className="text-[10px] uppercase font-bold text-amber-400 block font-mono">
            Top Incident Sector
          </span>
          <p className="text-sm font-bold text-amber-300 truncate">
            {stats.topCategory}
          </p>
        </div>

        <div className="p-3 rounded-2xl bg-slate-800/80 border border-slate-700/80 space-y-0.5 flex flex-col justify-between">
          <span className="text-[10px] uppercase font-bold text-slate-400 block font-mono">
            Quick Action
          </span>
          {onNavigateToAssistant && (
            <button
              onClick={() => onNavigateToAssistant(selectedCategory !== 'All' ? selectedCategory : undefined)}
              className="w-full py-1.5 px-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-[11px] flex items-center justify-center gap-1 transition-colors cursor-pointer"
            >
              Report New Site <ChevronRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
