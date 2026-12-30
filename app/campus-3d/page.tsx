"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { Box, Sliders, RotateCcw } from "lucide-react";

type MaterialFinish = "standard" | "gold" | "titanium";
type TimeOfDay = "day" | "sunset" | "night";
type CameraPreset = "overview" | "admin" | "labs" | "stadium";

const CAMERA_PRESETS: Record<CameraPreset, { pos: [number, number, number]; target: [number, number, number] }> = {
  overview: { pos: [30, 25, 45], target: [0, 4, -4] },
  admin: { pos: [12, 16, 26], target: [0, 8, 0] },
  labs: { pos: [-30, 14, 24], target: [-18, 4, 10] },
  stadium: { pos: [0, 20, -40], target: [0, 1, -22] },
};

const TIME_CONFIGS: Record<
  TimeOfDay,
  {
    bg: number;
    exposure: number;
    ambientColor: number;
    ambientIntensity: number;
    dirColor: number;
    dirIntensity: number;
    dirPos: [number, number, number];
    groundColor: number;
  }
> = {
  day: {
    bg: 0xe2e8f0,
    exposure: 1.1,
    ambientColor: 0xffffff,
    ambientIntensity: 0.85,
    dirColor: 0xfffbeb,
    dirIntensity: 2.0,
    dirPos: [30, 40, 25],
    groundColor: 0xcbd5e1,
  },
  sunset: {
    bg: 0x261712,
    exposure: 1.0,
    ambientColor: 0xfdba74,
    ambientIntensity: 0.75,
    dirColor: 0xf97316,
    dirIntensity: 2.1,
    dirPos: [-40, 28, 20],
    groundColor: 0x3b2319,
  },
  night: {
    bg: 0x050b14,
    exposure: 0.85,
    ambientColor: 0x1e293b,
    ambientIntensity: 0.45,
    dirColor: 0x38bdf8,
    dirIntensity: 1.1,
    dirPos: [25, 40, 25],
    groundColor: 0x0f172a,
  },
};

interface MaterialEntry {
  material: THREE.MeshStandardMaterial;
  baseColor: number;
  baseRoughness: number;
  baseMetalness: number;
}

export default function Campus3DPage() {
  const mountRef = useRef<HTMLDivElement>(null);
  const [explodedFactor, setExplodedFactor] = useState(0);
  const [activeMaterialFinish, setActiveMaterialFinish] = useState<MaterialFinish>("standard");
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>("day");
  const [activePreset, setActivePreset] = useState<CameraPreset>("overview");

  const explodedRef = useRef(explodedFactor);
  const finishRef = useRef<MaterialFinish>(activeMaterialFinish);
  const timeRef = useRef<TimeOfDay>(timeOfDay);
  const transitionTargetRef = useRef<{ pos: THREE.Vector3; target: THREE.Vector3 } | null>(null);
  const applyEnvironmentRef = useRef<((time: TimeOfDay) => void) | null>(null);
  const applyFinishRef = useRef<((finish: MaterialFinish) => void) | null>(null);

  useEffect(() => {
    explodedRef.current = explodedFactor;
  }, [explodedFactor]);

  useEffect(() => {
    finishRef.current = activeMaterialFinish;
    applyFinishRef.current?.(activeMaterialFinish);
  }, [activeMaterialFinish]);

  useEffect(() => {
    timeRef.current = timeOfDay;
    applyEnvironmentRef.current?.(timeOfDay);
  }, [timeOfDay]);

  const handleSelectPreset = (preset: CameraPreset) => {
    setActivePreset(preset);
    const spec = CAMERA_PRESETS[preset];
    transitionTargetRef.current = {
      pos: new THREE.Vector3(...spec.pos),
      target: new THREE.Vector3(...spec.target),
    };
  };

  const handleResetView = () => {
    setExplodedFactor(0);
    handleSelectPreset("overview");
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      try {
        const gl = document.createElement("canvas").getContext("webgl2");
        if (!gl) return true;
        const ext = gl.getExtension("WEBGL_debug_renderer_info");
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension("WEBGL_lose_context")?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);

    const scene = new THREE.Scene();
    const initialEnv = TIME_CONFIGS[timeRef.current];
    const bgColor = new THREE.Color(initialEnv.bg);
    scene.background = bgColor;
    scene.fog = new THREE.FogExp2(bgColor.getHex(), 0.012);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(...CAMERA_PRESETS.overview.pos);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = initialEnv.exposure;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.05;
    controls.maxPolarAngle = Math.PI / 2 - 0.05;
    controls.minDistance = 10;
    controls.maxDistance = 120;
    controls.target.set(...CAMERA_PRESETS.overview.target);
    controls.update();

    const cancelPresetTransition = () => {
      transitionTargetRef.current = null;
    };
    controls.addEventListener("start", cancelPresetTransition);

    // PMREM Studio Environment
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // Lighting Rig
    const ambientLight = new THREE.AmbientLight(initialEnv.ambientColor, initialEnv.ambientIntensity);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(initialEnv.dirColor, initialEnv.dirIntensity);
    dirLight.position.set(...initialEnv.dirPos);
    dirLight.castShadow = !isSoftwareGl;
    if (dirLight.castShadow) {
      dirLight.shadow.mapSize.width = 2048;
      dirLight.shadow.mapSize.height = 2048;
      dirLight.shadow.bias = -0.0005;
    }
    scene.add(dirLight);

    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x475569, 0.6);
    scene.add(hemiLight);

    // Track disposable resources
    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const materialEntries: MaterialEntry[] = [];

    const registerGeo = <T extends THREE.BufferGeometry>(geo: T): T => {
      geometries.push(geo);
      return geo;
    };

    const createTrackedMaterial = (baseColor: number, roughness = 0.3, metalness = 0.5) => {
      const mat = new THREE.MeshStandardMaterial({ color: baseColor, roughness, metalness });
      materials.push(mat);
      materialEntries.push({
        material: mat,
        baseColor,
        baseRoughness: roughness,
        baseMetalness: metalness,
      });
      return mat;
    };

    // Ground Plane
    const groundGeo = registerGeo(new THREE.PlaneGeometry(140, 140));
    const groundMat = new THREE.MeshStandardMaterial({
      color: initialEnv.groundColor,
      roughness: 0.85,
      metalness: 0.08,
    });
    materials.push(groundMat);
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = !isSoftwareGl;
    scene.add(ground);

    // Subtle Architectural Grid
    const gridHelper = new THREE.GridHelper(100, 25, 0x64748b, 0x94a3b8);
    gridHelper.position.y = 0.02;
    scene.add(gridHelper);

    // Campus Group
    const campusGroup = new THREE.Group();
    scene.add(campusGroup);

    // 1. Administration Tower
    const adminGroup = new THREE.Group();
    const baseMesh = new THREE.Mesh(
      registerGeo(new THREE.BoxGeometry(10, 1, 10)),
      createTrackedMaterial(0x1e3a8a, 0.4, 0.3)
    );
    baseMesh.position.y = 0.5;
    baseMesh.castShadow = true;
    baseMesh.receiveShadow = true;
    adminGroup.add(baseMesh);

    const towerMesh = new THREE.Mesh(
      registerGeo(new THREE.BoxGeometry(7, 14, 7)),
      createTrackedMaterial(0x3b82f6, 0.2, 0.78)
    );
    towerMesh.position.y = 8;
    towerMesh.castShadow = true;
    towerMesh.receiveShadow = true;
    adminGroup.add(towerMesh);

    const roofMesh = new THREE.Mesh(
      registerGeo(new THREE.ConeGeometry(5, 4, 4)),
      createTrackedMaterial(0xf59e0b, 0.14, 0.88)
    );
    roofMesh.position.y = 17;
    roofMesh.rotation.y = Math.PI / 4;
    roofMesh.castShadow = true;
    adminGroup.add(roofMesh);
    campusGroup.add(adminGroup);

    // 2. Compliance & Scrutiny Wing
    const wingGroup = new THREE.Group();
    wingGroup.position.set(18, 0, -5);
    const wingBase = new THREE.Mesh(
      registerGeo(new THREE.BoxGeometry(12, 6, 8)),
      createTrackedMaterial(0x0f766e, 0.48, 0.4)
    );
    wingBase.position.y = 3;
    wingBase.castShadow = true;
    wingBase.receiveShadow = true;
    wingGroup.add(wingBase);

    const wingRoof = new THREE.Mesh(
      registerGeo(new THREE.BoxGeometry(13, 0.8, 9)),
      createTrackedMaterial(0x14b8a6, 0.28, 0.6)
    );
    wingRoof.position.y = 6.4;
    wingRoof.castShadow = true;
    wingGroup.add(wingRoof);
    campusGroup.add(wingGroup);

    // 3. Laboratories & Research Block
    const labGroup = new THREE.Group();
    labGroup.position.set(-18, 0, 10);
    const labBase = new THREE.Mesh(
      registerGeo(new THREE.CylinderGeometry(5, 5, 8, 24)),
      createTrackedMaterial(0x7c2d12, 0.42, 0.45)
    );
    labBase.position.y = 4;
    labBase.castShadow = true;
    labBase.receiveShadow = true;
    labGroup.add(labBase);

    const labDome = new THREE.Mesh(
      registerGeo(new THREE.SphereGeometry(5, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2)),
      createTrackedMaterial(0xea580c, 0.22, 0.78)
    );
    labDome.position.y = 8;
    labDome.castShadow = true;
    labGroup.add(labDome);
    campusGroup.add(labGroup);

    // 4. Stadium / Amphitheatre
    const stadiumGroup = new THREE.Group();
    stadiumGroup.position.set(0, 0, -22);
    const ringMesh = new THREE.Mesh(
      registerGeo(new THREE.TorusGeometry(8, 2, 16, 36)),
      createTrackedMaterial(0x475569, 0.58, 0.25)
    );
    ringMesh.rotation.x = Math.PI / 2;
    ringMesh.position.y = 1;
    ringMesh.castShadow = true;
    stadiumGroup.add(ringMesh);
    campusGroup.add(stadiumGroup);

    const applyFinish = (finish: MaterialFinish) => {
      for (const entry of materialEntries) {
        if (finish === "gold") {
          entry.material.color.setHex(0xd97706);
          entry.material.metalness = 0.9;
          entry.material.roughness = 0.16;
        } else if (finish === "titanium") {
          entry.material.color.setHex(0x64748b);
          entry.material.metalness = 0.94;
          entry.material.roughness = 0.12;
        } else {
          entry.material.color.setHex(entry.baseColor);
          entry.material.metalness = entry.baseMetalness;
          entry.material.roughness = entry.baseRoughness;
        }
        entry.material.needsUpdate = true;
      }
    };

    const applyEnvironment = (time: TimeOfDay) => {
      const cfg = TIME_CONFIGS[time];
      scene.background = new THREE.Color(cfg.bg);
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.setHex(cfg.bg);
      }
      renderer.toneMappingExposure = cfg.exposure;
      ambientLight.color.setHex(cfg.ambientColor);
      ambientLight.intensity = cfg.ambientIntensity;
      dirLight.color.setHex(cfg.dirColor);
      dirLight.intensity = cfg.dirIntensity;
      dirLight.position.set(...cfg.dirPos);
      groundMat.color.setHex(cfg.groundColor);
      groundMat.needsUpdate = true;
    };

    applyFinishRef.current = applyFinish;
    applyEnvironmentRef.current = applyEnvironment;

    // Sync initial refs
    applyFinish(finishRef.current);
    applyEnvironment(timeRef.current);

    const handleResize = () => {
      if (!container) return;
      const w = Math.max(container.clientWidth, 1);
      const h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener("resize", handleResize);
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    let disposed = false;
    let animationFrameId = 0;
    let timeoutId: ReturnType<typeof setTimeout> | null = null;
    let lastTime = performance.now();
    let currentExploded = explodedRef.current;

    const scheduleNext = () => {
      if (disposed) return;
      if (isSoftwareGl) {
        timeoutId = setTimeout(() => {
          if (!disposed) {
            animationFrameId = requestAnimationFrame(renderFrame);
          }
        }, 40);
      } else {
        animationFrameId = requestAnimationFrame(renderFrame);
      }
    };

    const renderFrame = (now: number) => {
      if (disposed) return;
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;
      const damp = 1 - Math.exp(-8 * dt);

      currentExploded += (explodedRef.current - currentExploded) * damp;
      adminGroup.position.y = currentExploded * 4;
      wingGroup.position.x = 18 + currentExploded * 6;
      labGroup.position.x = -18 - currentExploded * 6;
      stadiumGroup.position.z = -22 - currentExploded * 8;

      const goal = transitionTargetRef.current;
      if (goal) {
        const camDamp = 1 - Math.exp(-5.5 * dt);
        camera.position.lerp(goal.pos, camDamp);
        controls.target.lerp(goal.target, camDamp);
        if (
          camera.position.distanceTo(goal.pos) < 0.08 &&
          controls.target.distanceTo(goal.target) < 0.08
        ) {
          camera.position.copy(goal.pos);
          controls.target.copy(goal.target);
          transitionTargetRef.current = null;
        }
      }

      controls.update();
      renderer.render(scene, camera);
      scheduleNext();
    };

    animationFrameId = requestAnimationFrame(renderFrame);

    return () => {
      disposed = true;
      applyFinishRef.current = null;
      applyEnvironmentRef.current = null;
      window.removeEventListener("resize", handleResize);
      resizeObserver.disconnect();
      controls.removeEventListener("start", cancelPresetTransition);
      cancelAnimationFrame(animationFrameId);
      if (timeoutId) clearTimeout(timeoutId);
      controls.dispose();
      geometries.forEach((geo) => geo.dispose());
      materials.forEach((mat) => mat.dispose());
      gridHelper.geometry.dispose();
      if (Array.isArray(gridHelper.material)) {
        gridHelper.material.forEach((m) => m.dispose());
      } else {
        gridHelper.material.dispose();
      }
      envTarget.dispose();
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="flex h-screen bg-slate-950 text-slate-100 overflow-hidden font-sans">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 relative">
        <Header />

        {/* 3D Viewport Container */}
        <div
          ref={mountRef}
          className="flex-1 relative w-full h-full overflow-hidden cursor-grab active:cursor-grabbing"
        >
          {/* Top Title / Spec Overlay */}
          <div className="absolute top-4 left-4 z-10 bg-slate-900/95 border border-slate-700 rounded-xl p-3 shadow-xl">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
                <Box className="w-4 h-4" />
              </div>
              <div>
                <h1 className="text-sm font-bold text-white flex items-center gap-2">
                  Samadhan360 Digital Twin 3D
                  <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.5 rounded font-mono">
                    PBR Active
                  </span>
                </h1>
                <p className="text-xs text-slate-400">
                  Interactive AICTE Institution Campus &amp; Compliance Simulation
                </p>
              </div>
            </div>
          </div>

          {/* Floating Bottom Control Dock */}
          <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 w-full max-w-4xl px-4">
            <div className="bg-slate-900/95 border border-slate-700 rounded-2xl p-4 shadow-2xl flex flex-col gap-3.5">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5" />
                  Digital Twin Inspector &amp; Controls
                </span>
                <button
                  onClick={handleResetView}
                  className="text-[11px] bg-slate-800 hover:bg-slate-700 text-slate-200 px-2.5 py-1 rounded transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" /> Reset View
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-[1fr_1.1fr_1.6fr_1fr] gap-4 text-xs">
                {/* Exploded View Slider */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-slate-300 font-medium flex justify-between">
                    <span>Exploded View</span>
                    <span className="text-amber-400 font-mono">
                      {(explodedFactor * 100).toFixed(0)}%
                    </span>
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={explodedFactor}
                    onChange={(e) => setExplodedFactor(parseFloat(e.target.value))}
                    className="accent-amber-500 cursor-pointer"
                    aria-label="Exploded View"
                  />
                </div>

                {/* Material Finishes */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-slate-300 font-medium">Material Finish</label>
                  <div className="grid grid-cols-3 gap-1">
                    {(["standard", "gold", "titanium"] as const).map((finish) => (
                      <button
                        key={finish}
                        onClick={() => setActiveMaterialFinish(finish)}
                        className={`py-1.5 px-1.5 rounded text-[11px] font-semibold capitalize whitespace-nowrap transition-all cursor-pointer ${
                          activeMaterialFinish === finish
                            ? "bg-amber-500 text-slate-950 font-bold"
                            : "bg-slate-800 text-slate-200 hover:bg-slate-700"
                        }`}
                      >
                        {finish}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Camera Presets */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-slate-300 font-medium">Camera Preset</label>
                  <div className="grid grid-cols-4 gap-1">
                    {(["overview", "admin", "labs", "stadium"] as const).map((preset) => (
                      <button
                        key={preset}
                        onClick={() => handleSelectPreset(preset)}
                        className={`py-1.5 px-1.5 rounded text-[11px] font-semibold capitalize whitespace-nowrap transition-all cursor-pointer ${
                          activePreset === preset
                            ? "bg-amber-500 text-slate-950 font-bold"
                            : "bg-slate-800 text-slate-200 hover:bg-slate-700"
                        }`}
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Atmosphere / Time */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-slate-300 font-medium">Environment</label>
                  <div className="grid grid-cols-3 gap-1">
                    {(["day", "sunset", "night"] as const).map((time) => (
                      <button
                        key={time}
                        onClick={() => setTimeOfDay(time)}
                        className={`py-1.5 px-1.5 rounded text-[11px] font-semibold capitalize whitespace-nowrap transition-all cursor-pointer ${
                          timeOfDay === time
                            ? "bg-amber-500 text-slate-950 font-bold"
                            : "bg-slate-800 text-slate-200 hover:bg-slate-700"
                        }`}
                      >
                        {time}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
