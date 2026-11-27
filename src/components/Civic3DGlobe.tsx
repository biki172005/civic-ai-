import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Complaint } from "../types";
import { 
  RotateCcw, 
  Sparkles, 
  Eye, 
  Zap, 
  MapPin, 
  ShieldAlert, 
  Maximize2, 
  Minimize2,
  Compass,
  Layers,
  Activity
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface Civic3DGlobeProps {
  complaints: Complaint[];
  onSelectComplaint?: (complaint: Complaint) => void;
  className?: string;
}

export const Civic3DGlobe: React.FC<Civic3DGlobeProps> = ({
  complaints,
  onSelectComplaint,
  className = "",
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Mode & Animation Controls
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [themeMode, setThemeMode] = useState<"globe" | "hologram" | "grid">("globe");
  const [exploded, setExploded] = useState<boolean>(false);
  const [selectedNode, setSelectedNode] = useState<Complaint | null>(null);
  const [hoveredNode, setHoveredNode] = useState<Complaint | null>(null);
  const [rotationSpeed, setRotationSpeed] = useState<number>(0.003);

  // References to keep Three.js state persistent across re-renders
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const globeGroupRef = useRef<THREE.Group | null>(null);
  const pinsGroupRef = useRef<THREE.Group | null>(null);
  const particlesGroupRef = useRef<THREE.Group | null>(null);
  const ringsGroupRef = useRef<THREE.Group | null>(null);

  // Mouse interaction state for dragging
  const isDraggingRef = useRef<boolean>(false);
  const previousMousePositionRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const raycasterRef = useRef<THREE.Raycaster>(new THREE.Raycaster());
  const mouseVecRef = useRef<THREE.Vector2>(new THREE.Vector2());

  useEffect(() => {
    if (!containerRef.current || !canvasRef.current) return;

    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight || 420;

    // 1. Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // 2. Camera
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.z = 7;
    cameraRef.current = camera;

    // 3. Renderer
    const renderer = new THREE.WebGLRenderer({
      canvas: canvasRef.current,
      alpha: true,
      antialias: true,
      powerPreference: "high-performance"
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    rendererRef.current = renderer;

    // 4. Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.2);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0x3b82f6, 2.5);
    dirLight1.position.set(5, 5, 5);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0x8b5cf6, 2);
    dirLight2.position.set(-5, -5, -2);
    scene.add(dirLight2);

    const pointLight = new THREE.PointLight(0x60a5fa, 3, 10);
    pointLight.position.set(0, 0, 4);
    scene.add(pointLight);

    // 5. Main Globe Group
    const globeGroup = new THREE.Group();
    scene.add(globeGroup);
    globeGroupRef.current = globeGroup;

    // Core Sphere Base
    const radius = 2.2;
    const sphereGeo = new THREE.SphereGeometry(radius, 48, 48);
    const sphereMat = new THREE.MeshPhongMaterial({
      color: themeMode === "globe" ? 0x0f172a : themeMode === "hologram" ? 0x0284c7 : 0x1e293b,
      wireframe: themeMode === "hologram",
      transparent: true,
      opacity: themeMode === "globe" ? 0.92 : 0.6,
      shininess: 80,
      emissive: themeMode === "hologram" ? 0x0284c7 : 0x0284c7,
      emissiveIntensity: themeMode === "hologram" ? 0.3 : 0.05
    });
    const coreSphere = new THREE.Mesh(sphereGeo, sphereMat);
    globeGroup.add(coreSphere);

    // Atmosphere Ring/Glow
    const atmosGeo = new THREE.SphereGeometry(radius * 1.12, 32, 32);
    const atmosMat = new THREE.MeshBasicMaterial({
      color: 0x60a5fa,
      wireframe: true,
      transparent: true,
      opacity: 0.12
    });
    const atmosphere = new THREE.Mesh(atmosGeo, atmosMat);
    globeGroup.add(atmosphere);

    // Orbital Tech Rings
    const ringsGroup = new THREE.Group();
    globeGroup.add(ringsGroup);
    ringsGroupRef.current = ringsGroup;

    const ring1Geo = new THREE.TorusGeometry(radius * 1.28, 0.012, 16, 100);
    const ring1Mat = new THREE.MeshBasicMaterial({ color: 0x3b82f6, transparent: true, opacity: 0.6 });
    const ring1 = new THREE.Mesh(ring1Geo, ring1Mat);
    ring1.rotation.x = Math.PI / 3;
    ringsGroup.add(ring1);

    const ring2Geo = new THREE.TorusGeometry(radius * 1.45, 0.008, 16, 100);
    const ring2Mat = new THREE.MeshBasicMaterial({ color: 0x8b5cf6, transparent: true, opacity: 0.4 });
    const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
    ring2.rotation.y = Math.PI / 4;
    ring2.rotation.x = -Math.PI / 6;
    ringsGroup.add(ring2);

    // Floating Particles Starfield
    const particlesGroup = new THREE.Group();
    scene.add(particlesGroup);
    particlesGroupRef.current = particlesGroup;

    const particlesGeo = new THREE.BufferGeometry();
    const particleCount = 200;
    const posArray = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount * 3; i += 3) {
      posArray[i] = (Math.random() - 0.5) * 15;
      posArray[i + 1] = (Math.random() - 0.5) * 15;
      posArray[i + 2] = (Math.random() - 0.5) * 15;
    }

    particlesGeo.setAttribute("position", new THREE.BufferAttribute(posArray, 3));
    const particlesMat = new THREE.PointsMaterial({
      size: 0.04,
      color: 0x93c5fd,
      transparent: true,
      opacity: 0.6
    });
    const particlesMesh = new THREE.Points(particlesGeo, particlesMat);
    particlesGroup.add(particlesMesh);

    // Pins Group (Complaint Nodes)
    const pinsGroup = new THREE.Group();
    globeGroup.add(pinsGroup);
    pinsGroupRef.current = pinsGroup;

    // Generate 3D nodes for complaints mapped across latitude/longitude sphere positions
    const displayComplaints = complaints.slice(0, 30);
    displayComplaints.forEach((item, index) => {
      // Deterministic lat/lng mapping based on complaint coordinates or index hash
      const lat = item.coordinates ? item.coordinates.lat : 20 + (index * 13.7) % 50 - 25;
      const lng = item.coordinates ? item.coordinates.lng : 77 + (index * 19.3) % 80 - 40;

      const phi = (90 - lat) * (Math.PI / 180);
      const theta = (lng + 180) * (Math.PI / 180);

      const nodeRadius = exploded ? radius * 1.55 : radius * 1.02;
      const x = -(nodeRadius * Math.sin(phi) * Math.cos(theta));
      const z = nodeRadius * Math.sin(phi) * Math.sin(theta);
      const y = nodeRadius * Math.cos(phi);

      // Color coding based on priority
      let colorHex = 0x3b82f6; // Medium/Low = Blue
      if (item.priority === "Emergency") colorHex = 0xef4444; // Red
      else if (item.priority === "High") colorHex = 0xf59e0b; // Amber
      else if (item.status === "Resolved") colorHex = 0x10b981; // Green

      // Node Mesh (Sphere Pin)
      const pinGeo = new THREE.SphereGeometry(0.08, 16, 16);
      const pinMat = new THREE.MeshPhongMaterial({
        color: colorHex,
        emissive: colorHex,
        emissiveIntensity: 0.6,
        shininess: 100
      });
      const pinMesh = new THREE.Mesh(pinGeo, pinMat);
      pinMesh.position.set(x, y, z);
      pinMesh.userData = { complaint: item };

      // Stalk line connecting node to globe surface
      const stalkGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(x * 0.9, y * 0.9, z * 0.9),
        new THREE.Vector3(x, y, z)
      ]);
      const stalkMat = new THREE.LineBasicMaterial({ color: colorHex, transparent: true, opacity: 0.7 });
      const stalkLine = new THREE.Line(stalkGeo, stalkMat);

      pinsGroup.add(pinMesh);
      pinsGroup.add(stalkLine);
    });

    // 6. Animation Loop
    let animationFrameId: number;

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      if (globeGroupRef.current && autoRotate && !isDraggingRef.current) {
        globeGroupRef.current.rotation.y += rotationSpeed;
      }

      if (ringsGroupRef.current) {
        ringsGroupRef.current.rotation.z += 0.005;
        ringsGroupRef.current.rotation.x += 0.002;
      }

      if (particlesGroupRef.current) {
        particlesGroupRef.current.rotation.y -= 0.0005;
      }

      renderer.render(scene, camera);
    };

    animate();

    // 7. Resize Observer
    const handleResize = () => {
      if (!containerRef.current || !rendererRef.current || !cameraRef.current) return;
      const newW = containerRef.current.clientWidth;
      const newH = containerRef.current.clientHeight || 420;
      cameraRef.current.aspect = newW / newH;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(newW, newH);
    };

    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", handleResize);
      renderer.dispose();
    };
  }, [complaints, themeMode, exploded]);

  // Handle Mouse Drag & Wheel Events for Moveable 3D Globe
  const handleMouseDown = (e: React.MouseEvent) => {
    isDraggingRef.current = true;
    previousMousePositionRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!containerRef.current || !canvasRef.current || !cameraRef.current) return;

    // Raycast for Hover detection
    const rect = canvasRef.current.getBoundingClientRect();
    const mouseX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const mouseY = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    mouseVecRef.current.set(mouseX, mouseY);
    raycasterRef.current.setFromCamera(mouseVecRef.current, cameraRef.current);

    if (pinsGroupRef.current) {
      const pinMeshes = pinsGroupRef.current.children.filter(c => c instanceof THREE.Mesh);
      const intersects = raycasterRef.current.intersectObjects(pinMeshes);

      if (intersects.length > 0) {
        const target = intersects[0].object as THREE.Mesh;
        if (target.userData?.complaint) {
          setHoveredNode(target.userData.complaint);
          containerRef.current.style.cursor = "pointer";
        }
      } else {
        setHoveredNode(null);
        if (!isDraggingRef.current) {
          containerRef.current.style.cursor = "grab";
        }
      }
    }

    // Drag Rotation
    if (!isDraggingRef.current || !globeGroupRef.current) return;

    const deltaX = e.clientX - previousMousePositionRef.current.x;
    const deltaY = e.clientY - previousMousePositionRef.current.y;

    globeGroupRef.current.rotation.y += deltaX * 0.008;
    globeGroupRef.current.rotation.x += deltaY * 0.008;

    previousMousePositionRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseUp = () => {
    isDraggingRef.current = false;
    if (containerRef.current) {
      containerRef.current.style.cursor = "grab";
    }
  };

  const handleWheel = (e: React.WheelEvent) => {
    if (!cameraRef.current) return;
    cameraRef.current.position.z = Math.max(3.8, Math.min(12, cameraRef.current.position.z + e.deltaY * 0.005));
  };

  const handleClick = (e: React.MouseEvent) => {
    if (!canvasRef.current || !cameraRef.current || !pinsGroupRef.current) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const mouseX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const mouseY = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    mouseVecRef.current.set(mouseX, mouseY);
    raycasterRef.current.setFromCamera(mouseVecRef.current, cameraRef.current);

    const pinMeshes = pinsGroupRef.current.children.filter(c => c instanceof THREE.Mesh);
    const intersects = raycasterRef.current.intersectObjects(pinMeshes);

    if (intersects.length > 0) {
      const target = intersects[0].object as THREE.Mesh;
      const comp = target.userData?.complaint as Complaint;
      if (comp) {
        setSelectedNode(comp);
        if (onSelectComplaint) onSelectComplaint(comp);
      }
    }
  };

  const handleResetCamera = () => {
    if (cameraRef.current && globeGroupRef.current) {
      cameraRef.current.position.set(0, 0, 7);
      globeGroupRef.current.rotation.set(0, 0, 0);
    }
  };

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-[420px] rounded-3xl bg-slate-950/90 border border-slate-800/80 overflow-hidden shadow-2xl group ${className}`}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onWheel={handleWheel}
      onClick={handleClick}
      style={{ cursor: "grab" }}
    >
      {/* 3D Canvas Context */}
      <canvas ref={canvasRef} className="w-full h-full block" />

      {/* Futuristic Background Grid Effect */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(59,130,246,0.1)_0%,transparent_70%)] pointer-events-none" />

      {/* Top HUD Controls Overlay */}
      <div className="absolute top-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2 z-10 pointer-events-none">
        <div className="flex items-center gap-2 bg-slate-900/85 backdrop-blur-md px-3 py-1.5 rounded-2xl border border-slate-700/80 shadow-lg pointer-events-auto">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-blue-500"></span>
          </span>
          <span className="text-xs font-mono font-extrabold text-white uppercase tracking-wider flex items-center gap-1.5">
            <Compass className="w-3.5 h-3.5 text-blue-400" /> Interactive 3D Civic Globe
          </span>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1.5 bg-slate-900/85 backdrop-blur-md p-1 rounded-2xl border border-slate-700/80 shadow-lg pointer-events-auto">
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); setAutoRotate(!autoRotate); }}
            className={`p-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              autoRotate ? "bg-blue-600 text-white shadow-xs" : "text-slate-400 hover:text-white"
            }`}
            title="Toggle 3D Auto Spin"
          >
            <RotateCcw className={`w-3.5 h-3.5 ${autoRotate ? "animate-spin-slow" : ""}`} />
          </button>

          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); setExploded(!exploded); }}
            className={`p-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              exploded ? "bg-purple-600 text-white shadow-xs" : "text-slate-400 hover:text-white"
            }`}
            title="Toggle 3D Explosive Node Expansion"
          >
            <Layers className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); handleResetCamera(); }}
            className="p-2 rounded-xl text-xs font-bold text-slate-400 hover:text-white transition-all cursor-pointer"
            title="Reset 3D Camera Position"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Bottom Mode Selector Bar */}
      <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between z-10 pointer-events-none">
        <div className="flex items-center gap-1 bg-slate-900/85 backdrop-blur-md p-1 rounded-2xl border border-slate-700/80 shadow-lg pointer-events-auto">
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); setThemeMode("globe"); }}
            className={`px-2.5 py-1 rounded-xl text-[11px] font-bold transition-all cursor-pointer ${
              themeMode === "globe" ? "bg-blue-600 text-white" : "text-slate-400 hover:text-white"
            }`}
          >
            Municipal Globe
          </button>
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); setThemeMode("hologram"); }}
            className={`px-2.5 py-1 rounded-xl text-[11px] font-bold transition-all cursor-pointer ${
              themeMode === "hologram" ? "bg-sky-600 text-white" : "text-slate-400 hover:text-white"
            }`}
          >
            3D Hologram
          </button>
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); setThemeMode("grid"); }}
            className={`px-2.5 py-1 rounded-xl text-[11px] font-bold transition-all cursor-pointer ${
              themeMode === "grid" ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-white"
            }`}
          >
            Smart Mesh
          </button>
        </div>

        <div className="hidden sm:flex items-center gap-3 text-[10px] text-slate-400 font-mono bg-slate-900/85 backdrop-blur-md px-3 py-1.5 rounded-2xl border border-slate-800 pointer-events-auto">
          <span>DRAG: Rotate 3D Globe</span>
          <span className="text-slate-600">•</span>
          <span>SCROLL: Zoom Camera</span>
          <span className="text-slate-600">•</span>
          <span>CLICK NODE: Inspect</span>
        </div>
      </div>

      {/* Hovered Node Tooltip HUD */}
      <AnimatePresence>
        {hoveredNode && !selectedNode && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 10 }}
            className="absolute top-16 left-1/2 -translate-x-1/2 bg-slate-900/95 text-white p-3 rounded-2xl border border-blue-500/50 shadow-2xl backdrop-blur-xl pointer-events-none z-20 max-w-xs space-y-1.5 text-xs"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] text-blue-400 font-bold">{hoveredNode.id}</span>
              <span className={`px-2 py-0.5 rounded text-[9px] font-extrabold uppercase ${
                hoveredNode.priority === "Emergency" ? "bg-red-500 text-white animate-pulse" :
                hoveredNode.priority === "High" ? "bg-amber-500 text-white" : "bg-blue-600 text-white"
              }`}>
                {hoveredNode.priority}
              </span>
            </div>
            <p className="font-bold text-slate-100 line-clamp-1">
              {hoveredNode.analysis?.complaintDraft?.subject || hoveredNode.category}
            </p>
            <p className="text-[11px] text-slate-400 flex items-center gap-1">
              <MapPin className="w-3 h-3 text-blue-400" /> {hoveredNode.location}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Selected Node 3D Interactive Modal Overlay */}
      <AnimatePresence>
        {selectedNode && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="absolute bottom-16 left-4 right-4 sm:left-auto sm:right-6 sm:w-96 bg-slate-900/95 text-white p-4.5 rounded-3xl border border-blue-400/60 shadow-2xl backdrop-blur-2xl z-30 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
              <div className="flex items-center gap-2">
                <span className="p-1.5 rounded-xl bg-blue-600/30 text-blue-400 border border-blue-500/40">
                  <ShieldAlert className="w-4 h-4" />
                </span>
                <div>
                  <span className="text-[10px] font-mono text-blue-400 font-bold block">{selectedNode.id}</span>
                  <span className="text-xs font-bold text-white">{selectedNode.category}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedNode(null)}
                className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <p className="text-xs font-bold text-slate-100 leading-snug">
              {selectedNode.analysis?.complaintDraft?.subject || selectedNode.category}
            </p>
            <p className="text-[11px] text-slate-300 line-clamp-2 leading-relaxed">{selectedNode.description}</p>

            <div className="flex items-center justify-between pt-1 text-[11px]">
              <div className="flex items-center gap-1 text-slate-400">
                <MapPin className="w-3.5 h-3.5 text-blue-400" />
                <span className="truncate max-w-[150px]">{selectedNode.location}</span>
              </div>
              <span className="font-extrabold px-2.5 py-0.5 rounded-full bg-blue-600/40 text-blue-300 border border-blue-500/40">
                {selectedNode.status}
              </span>
            </div>

            {onSelectComplaint && (
              <button
                type="button"
                onClick={() => {
                  onSelectComplaint(selectedNode);
                  setSelectedNode(null);
                }}
                className="w-full py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer mt-2"
              >
                <span>Inspect Full Grievance File</span>
                <Eye className="w-3.5 h-3.5" />
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Civic3DGlobe;
