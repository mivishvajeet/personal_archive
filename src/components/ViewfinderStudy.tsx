import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  Camera,
  Eye,
  Film,
  Grid3x3,
  Lightbulb,
  Pause,
  Play,
  RotateCcw,
  Trash2,
  User,
  Video,
  X,
} from 'lucide-react';

type StudyId = 'fraser' | 'deakins' | 'mehta';
type AspectRatioId = '2.39' | '1.85' | '16:9' | '1.33';
type FocalLengthMm = 24 | 35 | 50 | 85;
type ViewMode = 'lens' | 'overview';
type CameraHeightPreset = 'low' | 'eye' | 'high';
type ReticleMode = 'thirds' | 'cross' | 'off';
type CoveragePreset = 'wide' | 'medium' | 'closeup' | 'ots';
type ActorFacing = 'desk' | 'window' | 'camera';
type DollyMode = 'static' | 'push' | 'arc';
type KelvinPreset = 'tungsten' | 'amber' | 'daylight';

interface CinematographerStudy {
  id: StudyId;
  num: string;
  name: string;
  credits: string;
  moodTitle: string;
  defaultFocal: FocalLengthMm;
  defaultAspect: AspectRatioId;
  defaultHeight: CameraHeightPreset;
  defaultCoverage: CoveragePreset;
  defaultKelvin: KelvinPreset;
  defaultCam: { x: number; z: number };
  defaultLight: { x: number; z: number };
  films: string[];
  note: string;
  keyIntensity: number;
  fillColor: number;
  fillIntensity: number;
  ambientSky: number;
  ambientGround: number;
  fogColor: number;
  lampIntensity: number;
  cityWindowColor: number;
}

const KELVIN_MAP: Record<KelvinPreset, { label: string; color: number; hex: string }> = {
  tungsten: { label: '2900K', color: 0xf49248, hex: '#f49248' },
  amber: { label: '3800K', color: 0xffc66e, hex: '#ffc66e' },
  daylight: { label: '5400K', color: 0xcde7f6, hex: '#cde7f6' },
};

const CINEMATOGRAPHER_STUDIES: CinematographerStudy[] = [
  {
    id: 'fraser',
    num: '01',
    name: 'Greig Fraser',
    credits: 'ASC · ACS',
    moodTitle: 'Sodium Dusk',
    defaultFocal: 35,
    defaultAspect: '2.39',
    defaultHeight: 'low',
    defaultCoverage: 'medium',
    defaultKelvin: 'tungsten',
    defaultCam: { x: 1.85, z: 2.15 },
    defaultLight: { x: -2.35, z: -1.35 },
    films: ['Dune', 'The Batman', 'Rogue One', 'Lion'],
    note: 'Tactile, atmospheric light—colossal scale carved out of dust, rain-slicked sodium glow, and deep shadow that still feels physical.',
    keyIntensity: 58,
    fillColor: 0x26384a,
    fillIntensity: 11,
    ambientSky: 0x3b2c26,
    ambientGround: 0x110d0b,
    fogColor: 0x14110c,
    lampIntensity: 22,
    cityWindowColor: 0xe68d46,
  },
  {
    id: 'deakins',
    num: '02',
    name: 'Roger Deakins',
    credits: 'CBE · ASC · BSC',
    moodTitle: 'Window Silhouette',
    defaultFocal: 50,
    defaultAspect: '1.85',
    defaultHeight: 'eye',
    defaultCoverage: 'medium',
    defaultKelvin: 'daylight',
    defaultCam: { x: 1.45, z: 2.35 },
    defaultLight: { x: -2.65, z: -0.25 },
    films: ['Blade Runner 2049', '1917', 'Sicario', 'No Country for Old Men'],
    note: 'Pure clarity and restraint. Single motivated sources, bold silhouettes, and camera placement so honest it never calls attention to itself.',
    keyIntensity: 64,
    fillColor: 0x1a2633,
    fillIntensity: 6,
    ambientSky: 0x273540,
    ambientGround: 0x0b0e12,
    fogColor: 0x101316,
    lampIntensity: 8,
    cityWindowColor: 0x8fc5e8,
  },
  {
    id: 'mehta',
    num: '03',
    name: 'Anil Mehta',
    credits: 'ISC',
    moodTitle: 'Golden Hour Room',
    defaultFocal: 50,
    defaultAspect: '2.39',
    defaultHeight: 'eye',
    defaultCoverage: 'medium',
    defaultKelvin: 'amber',
    defaultCam: { x: -1.4, z: 2.1 },
    defaultLight: { x: 2.35, z: -1.4 },
    films: ['Lagaan', 'Dil Chahta Hai', 'Rockstar', 'Highway'],
    note: 'Lived-in Indian naturalism and emotional color—moving effortlessly from sun-baked earth and monsoon warmth to quiet handheld closeness.',
    keyIntensity: 60,
    fillColor: 0x453224,
    fillIntensity: 14,
    ambientSky: 0x4c3622,
    ambientGround: 0x1a120b,
    fogColor: 0x16110b,
    lampIntensity: 25,
    cityWindowColor: 0xf7b95c,
  },
];

const FOCAL_OPTIONS: FocalLengthMm[] = [24, 35, 50, 85];
const ASPECT_OPTIONS: Array<{ id: AspectRatioId; label: string }> = [
  { id: '2.39', label: '2.39:1' },
  { id: '1.85', label: '1.85:1' },
  { id: '16:9', label: '16:9' },
  { id: '1.33', label: '4:3' },
];
const HEIGHT_OPTIONS: Array<{ id: CameraHeightPreset; label: string }> = [
  { id: 'low', label: 'Low' },
  { id: 'eye', label: 'Eye' },
  { id: 'high', label: 'High' },
];
const COVERAGE_OPTIONS: Array<{ id: CoveragePreset; label: string }> = [
  { id: 'wide', label: 'Wide' },
  { id: 'medium', label: 'Med' },
  { id: 'closeup', label: 'CU' },
  { id: 'ots', label: 'OTS' },
];
const KELVIN_ORDER: KelvinPreset[] = ['tungsten', 'amber', 'daylight'];
const FACING_ORDER: ActorFacing[] = ['desk', 'window', 'camera'];

function heightPresetToMeters(preset: CameraHeightPreset): number {
  if (preset === 'low') return 0.92;
  if (preset === 'high') return 2.08;
  return 1.36;
}

function facingToRadians(facing: ActorFacing): number {
  if (facing === 'window') return Math.PI / 2;
  if (facing === 'camera') return Math.PI;
  return 0;
}

function coverageLookTargetY(coverage: CoveragePreset): number {
  if (coverage === 'closeup') return 1.24;
  if (coverage === 'wide') return 0.94;
  if (coverage === 'ots') return 1.06;
  return 1.08;
}

function focalToVerticalFov(focalMm: FocalLengthMm): number {
  return (2 * Math.atan(24 / (2 * focalMm)) * 180) / Math.PI;
}

function focalToHorizontalHalfAngle(focalMm: FocalLengthMm): number {
  return Math.atan(36 / (2 * focalMm));
}

function clampCamOutsideActor(wx: number, wz: number): { x: number; z: number } {
  let x = Math.max(ROOM_MIN_X, Math.min(ROOM_MAX_X, wx));
  let z = Math.max(ROOM_MIN_Z, Math.min(ROOM_MAX_Z, wz));
  const dx = x - TALENT_X;
  const dz = z - TALENT_Z;
  const dist = Math.hypot(dx, dz);
  const minClearance = 0.78;
  if (dist < minClearance) {
    const angle = dist > 0.001 ? Math.atan2(dz, dx) : Math.PI / 2;
    x = TALENT_X + Math.cos(angle) * minClearance;
    z = TALENT_Z + Math.sin(angle) * minClearance;
  }
  return { x: Number(x.toFixed(2)), z: Number(z.toFixed(2)) };
}

const ROOM_W = 6.8;
const ROOM_D = 6.0;
const ROOM_MIN_X = -2.85;
const ROOM_MAX_X = 2.85;
const ROOM_MIN_Z = -2.35;
const ROOM_MAX_Z = 2.75;
const TALENT_X = 0.05;
const TALENT_Z = -0.05;

interface StoryboardShot {
  id: number;
  shotNo: string;
  studyId: StudyId;
  focal: FocalLengthMm;
  aspect: AspectRatioId;
  camHeight: CameraHeightPreset;
  coverage: CoveragePreset;
  kelvin: KelvinPreset;
  actorFacing: ActorFacing;
  lampOn: boolean;
  camPos: { x: number; z: number };
  lightPos: { x: number; z: number };
  dataUrl: string;
}

interface ViewfinderStudyProps {
  soundEnabled?: boolean;
}

// Module-scope reusable math objects (zero GC allocations inside render loop)
const _camGoal = new THREE.Vector3();
const _lightGoal = new THREE.Vector3();
const _lookGoal = new THREE.Vector3(0.02, 1.08, -0.2);
const _lookCurrent = new THREE.Vector3(0.02, 1.08, -0.2);
const _overviewTarget = new THREE.Vector3(0, 0.88, -0.2);
const _camRigDir = new THREE.Vector3();

function playShutterClick(enabled: boolean) {
  if (!enabled || typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    [0, 0.036].forEach((offset, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(i === 0 ? 1140 : 740, now + offset);
      osc.frequency.exponentialRampToValueAtTime(140, now + offset + 0.025);
      gain.gain.setValueAtTime(0.055, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.028);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.03);
    });
    window.setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 180);
  } catch {
    // Ignore browser audio restrictions
  }
}

function createWoodGrainTexture(baseHex: string, plankHex: string, streaks = 38): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < streaks; i++) {
      const y = (i / streaks) * 512;
      ctx.fillStyle = i % 2 === 0 ? plankHex : 'rgba(255,255,255,0.025)';
      ctx.fillRect(0, y, 512, 512 / streaks - 1);
      ctx.fillStyle = 'rgba(0,0,0,0.14)';
      ctx.fillRect(0, y + 512 / streaks - 1, 512, 1.2);
    }
    ctx.strokeStyle = 'rgba(0,0,0,0.08)';
    ctx.lineWidth = 1;
    for (let j = 0; j < 70; j++) {
      const yy = (j * 43) % 512;
      ctx.beginPath();
      ctx.moveTo(0, yy);
      ctx.bezierCurveTo(170, yy + ((j % 5) - 2) * 3, 340, yy - ((j % 4) - 2) * 3, 512, yy);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

function createPlasterTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#474037';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 650; i++) {
      const x = (i * 97) % 256;
      const y = (i * 53) % 256;
      const r = 1 + (i % 4);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.024)' : 'rgba(0,0,0,0.032)';
      ctx.fillRect(x, y, r, r);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  return tex;
}

function createWovenRugTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#332b24';
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 4) {
      ctx.fillStyle = y % 8 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.08)';
      ctx.fillRect(0, y, 256, 2);
    }
    ctx.strokeStyle = 'rgba(218, 198, 168, 0.14)';
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 10, 236, 236);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function captureWithAspectGate(webglCanvas: HTMLCanvasElement, aspectId: AspectRatioId): string | null {
  try {
    const out = document.createElement('canvas');
    const w = 480;
    const h = 270;
    out.width = w;
    out.height = h;
    const ctx = out.getContext('2d');
    if (!ctx) return webglCanvas.toDataURL('image/jpeg', 0.86);

    ctx.drawImage(webglCanvas, 0, 0, w, h);
    ctx.fillStyle = '#050504';
    if (aspectId === '2.39') {
      const bar = Math.round(h * 0.128);
      ctx.fillRect(0, 0, w, bar);
      ctx.fillRect(0, h - bar, w, bar);
    } else if (aspectId === '1.85') {
      const bar = Math.round(h * 0.042);
      ctx.fillRect(0, 0, w, bar);
      ctx.fillRect(0, h - bar, w, bar);
    } else if (aspectId === '1.33') {
      const pillar = Math.round(w * 0.125);
      ctx.fillRect(0, 0, pillar, h);
      ctx.fillRect(w - pillar, 0, pillar, h);
    }
    return out.toDataURL('image/jpeg', 0.86);
  } catch {
    return null;
  }
}

export const ViewfinderStudy: React.FC<ViewfinderStudyProps> = ({ soundEnabled = true }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const floorplanRef = useRef<SVGSVGElement | null>(null);
  const liveCamConeRef = useRef<SVGPolygonElement | null>(null);
  const liveCamDotRef = useRef<SVGCircleElement | null>(null);

  const [activeStudyId, setActiveStudyId] = useState<StudyId>('fraser');
  const [focal, setFocal] = useState<FocalLengthMm>(35);
  const [aspect, setAspect] = useState<AspectRatioId>('2.39');
  const [camHeight, setCamHeight] = useState<CameraHeightPreset>('low');
  const [coverage, setCoverage] = useState<CoveragePreset>('medium');
  const [kelvin, setKelvin] = useState<KelvinPreset>('tungsten');
  const [actorFacing, setActorFacing] = useState<ActorFacing>('desk');
  const [lampOn, setLampOn] = useState<boolean>(true);
  const [dollyMode, setDollyMode] = useState<DollyMode>('static');
  const [reticle, setReticle] = useState<ReticleMode>('thirds');
  const [viewMode, setViewMode] = useState<ViewMode>('lens');
  const [camPos, setCamPos] = useState<{ x: number; z: number }>({ x: 1.85, z: 2.15 });
  const [lightPos, setLightPos] = useState<{ x: number; z: number }>({ x: -2.35, z: -1.35 });
  const [draggingHandle, setDraggingHandle] = useState<'camera' | 'light' | null>(null);
  const [shutterFlash, setShutterFlash] = useState(false);
  const [shots, setShots] = useState<StoryboardShot[]>([]);
  const [shotCounter, setShotCounter] = useState(1);
  const [animaticPlaying, setAnimaticPlaying] = useState(false);
  const [animaticIdx, setAnimaticIdx] = useState<number | null>(null);

  const orbitDragRef = useRef<{ active: boolean; lastX: number }>({ active: false, lastX: 0 });
  const dollyPhaseRef = useRef(0);

  const study = useMemo(
    () => CINEMATOGRAPHER_STUDIES.find((s) => s.id === activeStudyId) ?? CINEMATOGRAPHER_STUDIES[0],
    [activeStudyId]
  );

  // Synced mutable state for the WebGL render loop
  const stateRef = useRef({
    study,
    focal,
    aspect,
    camHeight,
    coverage,
    kelvin,
    actorFacing,
    lampOn,
    dollyMode,
    viewMode,
    camPos,
    lightPos,
  });
  stateRef.current = {
    study,
    focal,
    aspect,
    camHeight,
    coverage,
    kelvin,
    actorFacing,
    lampOn,
    dollyMode,
    viewMode,
    camPos,
    lightPos,
  };

  const requestRenderRef = useRef<() => void>(() => {});
  const snapFrameRef = useRef<() => string | null>(() => null);

  // Three.js scene setup (mounted once into dedicated empty container ref)
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.className = 'block h-full w-full';
    container.appendChild(renderer.domElement);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(stateRef.current.study.fogColor);
    scene.fog = new THREE.FogExp2(stateRef.current.study.fogColor, 0.032);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTex = pmrem.fromScene(roomEnv, 0.04).texture;
    scene.environment = envTex;
    roomEnv.dispose();
    pmrem.dispose();

    const width = Math.max(320, container.clientWidth);
    const height = Math.max(180, container.clientHeight);
    renderer.setSize(width, height, false);

    const initialH = heightPresetToMeters(stateRef.current.camHeight);
    const camera = new THREE.PerspectiveCamera(
      focalToVerticalFov(stateRef.current.focal),
      width / height,
      0.1,
      55
    );
    camera.position.set(stateRef.current.camPos.x, initialH, stateRef.current.camPos.z);
    camera.lookAt(_lookCurrent);

    const disposables: Array<{ dispose: () => void }> = [envTex];
    const track = <T extends { dispose: () => void }>(item: T): T => {
      disposables.push(item);
      return item;
    };

    const floorTex = track(createWoodGrainTexture('#29221b', 'rgba(18,14,10,0.45)', 24));
    floorTex.anisotropy = maxAniso;
    const oakTex = track(createWoodGrainTexture('#855e3c', 'rgba(54,35,18,0.28)', 18));
    oakTex.anisotropy = maxAniso;
    const plasterTex = track(createPlasterTexture());
    plasterTex.anisotropy = maxAniso;
    const rugTex = track(createWovenRugTexture());
    rugTex.anisotropy = maxAniso;

    const floorMat = track(
      new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.72, metalness: 0.06 })
    );
    const wallMat = track(
      new THREE.MeshStandardMaterial({ map: plasterTex, roughness: 0.9, metalness: 0.02 })
    );
    const darkTrimMat = track(
      new THREE.MeshStandardMaterial({ color: 0x1a1714, roughness: 0.42, metalness: 0.28 })
    );
    const rugMat = track(
      new THREE.MeshStandardMaterial({ map: rugTex, roughness: 0.94, metalness: 0.0 })
    );

    const floor = new THREE.Mesh(track(new THREE.PlaneGeometry(ROOM_W + 1.4, ROOM_D + 1.4)), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const rug = new THREE.Mesh(track(new THREE.PlaneGeometry(3.2, 2.3)), rugMat);
    rug.rotation.x = -Math.PI / 2;
    rug.position.set(0.05, 0.008, -0.15);
    rug.receiveShadow = true;
    scene.add(rug);

    const gridHelper = new THREE.GridHelper(6.6, 11, 0x3f372e, 0x2c2620);
    gridHelper.position.y = 0.004;
    scene.add(gridHelper);

    const backWall = new THREE.Mesh(track(new THREE.BoxGeometry(ROOM_W + 0.4, 3.6, 0.16)), wallMat);
    backWall.position.set(0, 1.8, -ROOM_D / 2);
    backWall.receiveShadow = true;
    scene.add(backWall);

    const rightWall = new THREE.Mesh(track(new THREE.BoxGeometry(0.16, 3.6, ROOM_D + 0.2)), wallMat);
    rightWall.position.set(ROOM_W / 2, 1.8, 0);
    rightWall.receiveShadow = true;
    scene.add(rightWall);

    const artFrame = new THREE.Mesh(track(new THREE.BoxGeometry(1.12, 0.8, 0.04)), darkTrimMat);
    artFrame.position.set(1.25, 1.74, -ROOM_D / 2 + 0.1);
    artFrame.castShadow = true;
    scene.add(artFrame);

    const artCanvasMat = track(
      new THREE.MeshStandardMaterial({ color: 0xb9ae9c, roughness: 0.85, metalness: 0.02 })
    );
    const artInner = new THREE.Mesh(track(new THREE.BoxGeometry(0.96, 0.64, 0.046)), artCanvasMat);
    artInner.position.set(1.25, 1.74, -ROOM_D / 2 + 0.105);
    scene.add(artInner);

    const backBase = new THREE.Mesh(track(new THREE.BoxGeometry(ROOM_W, 0.14, 0.04)), darkTrimMat);
    backBase.position.set(0, 0.07, -ROOM_D / 2 + 0.09);
    scene.add(backBase);

    const rightBase = new THREE.Mesh(track(new THREE.BoxGeometry(0.04, 0.14, ROOM_D)), darkTrimMat);
    rightBase.position.set(ROOM_W / 2 - 0.09, 0.07, 0);
    scene.add(rightBase);

    // Left wall + recessed window + venetian blinds
    const leftWallBack = new THREE.Mesh(track(new THREE.BoxGeometry(0.16, 3.6, 2.2)), wallMat);
    leftWallBack.position.set(-ROOM_W / 2, 1.8, -1.9);
    leftWallBack.receiveShadow = true;
    scene.add(leftWallBack);

    const leftWallFront = new THREE.Mesh(track(new THREE.BoxGeometry(0.16, 3.6, 2.2)), wallMat);
    leftWallFront.position.set(-ROOM_W / 2, 1.8, 1.9);
    leftWallFront.receiveShadow = true;
    scene.add(leftWallFront);

    const leftSillBottom = new THREE.Mesh(track(new THREE.BoxGeometry(0.16, 0.9, 1.6)), wallMat);
    leftSillBottom.position.set(-ROOM_W / 2, 0.45, 0);
    scene.add(leftSillBottom);

    const leftSillTop = new THREE.Mesh(track(new THREE.BoxGeometry(0.16, 1.0, 1.6)), wallMat);
    leftSillTop.position.set(-ROOM_W / 2, 3.1, 0);
    scene.add(leftSillTop);

    const slatGeo = track(new THREE.BoxGeometry(0.06, 0.03, 1.56));
    for (let i = 0; i < 6; i++) {
      const slat = new THREE.Mesh(slatGeo, darkTrimMat);
      slat.position.set(-ROOM_W / 2 + 0.02, 1.05 + i * 0.26, 0);
      slat.rotation.z = 0.22;
      slat.castShadow = true;
      scene.add(slat);
    }

    // Exterior Apartment Building Across the Street
    const buildingMat = track(new THREE.MeshStandardMaterial({ color: 0x0b0b0c, roughness: 0.95 }));
    const cityWindowMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x151515,
        emissive: stateRef.current.study.cityWindowColor,
        emissiveIntensity: 1.4,
        roughness: 0.3,
      })
    );
    const extBuilding = new THREE.Mesh(track(new THREE.BoxGeometry(0.6, 8, 9)), buildingMat);
    extBuilding.position.set(-9.5, 2.5, 0);
    scene.add(extBuilding);

    const cityWinGeo = track(new THREE.PlaneGeometry(0.55, 0.72));
    [
      [1.8, -1.6],
      [1.8, 0.4],
      [3.1, -0.5],
      [3.1, 1.7],
      [0.7, 1.3],
    ].forEach(([wy, wz]) => {
      const pane = new THREE.Mesh(cityWinGeo, cityWindowMat);
      pane.rotation.y = Math.PI / 2;
      pane.position.set(-9.18, wy, wz);
      scene.add(pane);
    });

    // Desk, Laptop, Script Pages, Coffee Mug & Brass Lamp
    const oakMat = track(
      new THREE.MeshStandardMaterial({ map: oakTex, roughness: 0.52, metalness: 0.05 })
    );
    const deskGroup = new THREE.Group();
    deskGroup.position.set(0, 0, -0.55);

    const deskTop = new THREE.Mesh(track(new THREE.BoxGeometry(1.68, 0.06, 0.8)), oakMat);
    deskTop.position.y = 0.76;
    deskTop.castShadow = true;
    deskTop.receiveShadow = true;
    deskGroup.add(deskTop);

    const legGeo = track(new THREE.CylinderGeometry(0.026, 0.02, 0.74, 10));
    [
      [-0.73, -0.31],
      [0.73, -0.31],
      [-0.73, 0.31],
      [0.73, 0.31],
    ].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(legGeo, darkTrimMat);
      leg.position.set(lx, 0.37, lz);
      leg.castShadow = true;
      deskGroup.add(leg);
    });

    const laptopBase = new THREE.Mesh(track(new THREE.BoxGeometry(0.36, 0.015, 0.24)), darkTrimMat);
    laptopBase.position.set(0, 0.8, 0.08);
    laptopBase.castShadow = true;
    deskGroup.add(laptopBase);

    const laptopScreenMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x1c2128,
        emissive: 0x6c87a8,
        emissiveIntensity: 0.65,
        roughness: 0.2,
        metalness: 0.6,
      })
    );
    const laptopLid = new THREE.Mesh(track(new THREE.BoxGeometry(0.36, 0.23, 0.012)), laptopScreenMat);
    laptopLid.position.set(0, 0.91, -0.04);
    laptopLid.rotation.x = -0.22;
    deskGroup.add(laptopLid);

    const paperMat = track(new THREE.MeshStandardMaterial({ color: 0xe6dfd1, roughness: 0.85 }));
    const scriptPad = new THREE.Mesh(track(new THREE.BoxGeometry(0.2, 0.016, 0.26)), paperMat);
    scriptPad.position.set(0.42, 0.798, 0.08);
    scriptPad.rotation.y = 0.22;
    deskGroup.add(scriptPad);

    const mugMat = track(new THREE.MeshStandardMaterial({ color: 0x9b5a3c, roughness: 0.38 }));
    const mug = new THREE.Mesh(track(new THREE.CylinderGeometry(0.04, 0.036, 0.09, 14)), mugMat);
    mug.position.set(0.56, 0.835, -0.1);
    mug.castShadow = true;
    deskGroup.add(mug);

    const brassMat = track(
      new THREE.MeshStandardMaterial({ color: 0xd4a454, roughness: 0.24, metalness: 0.88 })
    );
    const lampBase = new THREE.Mesh(track(new THREE.CylinderGeometry(0.09, 0.1, 0.025, 16)), brassMat);
    lampBase.position.set(-0.56, 0.805, -0.14);
    deskGroup.add(lampBase);

    const lampStem = new THREE.Mesh(track(new THREE.CylinderGeometry(0.014, 0.014, 0.34, 10)), brassMat);
    lampStem.position.set(-0.56, 0.97, -0.14);
    deskGroup.add(lampStem);

    const lampShade = new THREE.Mesh(
      track(new THREE.ConeGeometry(0.12, 0.14, 18, 1, true)),
      brassMat
    );
    lampShade.material.side = THREE.DoubleSide;
    lampShade.position.set(-0.5, 1.13, -0.11);
    lampShade.rotation.z = -0.35;
    deskGroup.add(lampShade);

    const bulbMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xfff3d4,
        emissive: 0xffc66e,
        emissiveIntensity: 1.9,
      })
    );
    const lampBulb = new THREE.Mesh(track(new THREE.SphereGeometry(0.036, 12, 12)), bulbMat);
    lampBulb.position.set(-0.5, 1.09, -0.11);
    deskGroup.add(lampBulb);

    scene.add(deskGroup);

    // Wooden Artist Mannequin + Stool
    const woodMat = track(
      new THREE.MeshStandardMaterial({ color: 0xcfa170, roughness: 0.45, metalness: 0.05 })
    );
    const jointMat = track(
      new THREE.MeshStandardMaterial({ color: 0x6f5136, roughness: 0.68, metalness: 0.08 })
    );

    const talentGroup = new THREE.Group();
    talentGroup.position.set(TALENT_X, 0, TALENT_Z);

    const stoolTop = new THREE.Mesh(track(new THREE.CylinderGeometry(0.22, 0.22, 0.04, 18)), darkTrimMat);
    stoolTop.position.set(0, 0.48, 0.08);
    stoolTop.castShadow = true;
    talentGroup.add(stoolTop);

    const stoolPost = new THREE.Mesh(track(new THREE.CylinderGeometry(0.03, 0.03, 0.46, 10)), darkTrimMat);
    stoolPost.position.set(0, 0.23, 0.08);
    talentGroup.add(stoolPost);

    const stoolFoot = new THREE.Mesh(track(new THREE.CylinderGeometry(0.18, 0.2, 0.03, 16)), darkTrimMat);
    stoolFoot.position.set(0, 0.015, 0.08);
    talentGroup.add(stoolFoot);

    const actorBody = new THREE.Group();
    actorBody.position.set(0, 0, 0.04);

    const pelvis = new THREE.Mesh(track(new THREE.CylinderGeometry(0.13, 0.14, 0.16, 14)), woodMat);
    pelvis.position.set(0, 0.58, 0.02);
    pelvis.castShadow = true;
    actorBody.add(pelvis);

    const waistJoint = new THREE.Mesh(track(new THREE.SphereGeometry(0.095, 12, 12)), jointMat);
    waistJoint.position.set(0, 0.69, 0.01);
    actorBody.add(waistJoint);

    const torso = new THREE.Mesh(track(new THREE.CylinderGeometry(0.18, 0.125, 0.36, 16)), woodMat);
    torso.position.set(0, 0.9, -0.02);
    torso.rotation.x = -0.14;
    torso.castShadow = true;
    actorBody.add(torso);

    const neck = new THREE.Mesh(track(new THREE.CylinderGeometry(0.042, 0.048, 0.1, 10)), jointMat);
    neck.position.set(0, 1.12, -0.06);
    actorBody.add(neck);

    const head = new THREE.Mesh(track(new THREE.SphereGeometry(0.115, 16, 16)), woodMat);
    head.scale.set(0.86, 1.12, 0.92);
    head.position.set(0, 1.27, -0.08);
    head.rotation.x = 0.12;
    head.castShadow = true;
    actorBody.add(head);

    [-1, 1].forEach((side) => {
      const shoulder = new THREE.Mesh(track(new THREE.SphereGeometry(0.055, 10, 10)), jointMat);
      shoulder.position.set(side * 0.21, 1.03, -0.04);
      actorBody.add(shoulder);

      const upperArm = new THREE.Mesh(track(new THREE.CylinderGeometry(0.04, 0.035, 0.26, 10)), woodMat);
      upperArm.position.set(side * 0.23, 0.91, -0.11);
      upperArm.rotation.x = 0.62;
      upperArm.rotation.z = side * 0.12;
      upperArm.castShadow = true;
      actorBody.add(upperArm);

      const forearm = new THREE.Mesh(track(new THREE.CylinderGeometry(0.034, 0.028, 0.24, 10)), woodMat);
      forearm.position.set(side * 0.16, 0.84, -0.26);
      forearm.rotation.x = 1.32;
      forearm.rotation.z = -side * 0.22;
      forearm.castShadow = true;
      actorBody.add(forearm);

      const hip = new THREE.Mesh(track(new THREE.SphereGeometry(0.06, 10, 10)), jointMat);
      hip.position.set(side * 0.1, 0.54, -0.01);
      actorBody.add(hip);

      const thigh = new THREE.Mesh(track(new THREE.CylinderGeometry(0.054, 0.046, 0.34, 10)), woodMat);
      thigh.position.set(side * 0.12, 0.52, -0.18);
      thigh.rotation.x = Math.PI / 2 - 0.12;
      thigh.rotation.z = side * 0.08;
      thigh.castShadow = true;
      actorBody.add(thigh);

      const knee = new THREE.Mesh(track(new THREE.SphereGeometry(0.048, 10, 10)), jointMat);
      knee.position.set(side * 0.14, 0.49, -0.34);
      actorBody.add(knee);

      const calf = new THREE.Mesh(track(new THREE.CylinderGeometry(0.044, 0.034, 0.44, 10)), woodMat);
      calf.position.set(side * 0.14, 0.25, -0.33);
      calf.castShadow = true;
      actorBody.add(calf);

      const foot = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 0.045, 0.16)), woodMat);
      foot.position.set(side * 0.14, 0.0225, -0.37);
      foot.castShadow = true;
      actorBody.add(foot);
    });

    talentGroup.add(actorBody);
    scene.add(talentGroup);

    // Camera Rig & Light Stand Props (Visible in Set Overview)
    const cameraRigGroup = new THREE.Group();
    const camHeadGroup = new THREE.Group();
    const camBodyMat = track(
      new THREE.MeshStandardMaterial({ color: 0x1e1e1c, roughness: 0.36, metalness: 0.65 })
    );
    const lensGlassMat = track(
      new THREE.MeshPhysicalMaterial({ color: 0x7cb8e8, roughness: 0.08, metalness: 0.1, clearcoat: 1 })
    );
    const camBody = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.2, 0.32)), camBodyMat);
    camBody.castShadow = true;
    camHeadGroup.add(camBody);

    const lensBarrel = new THREE.Mesh(track(new THREE.CylinderGeometry(0.072, 0.072, 0.16, 16)), darkTrimMat);
    lensBarrel.rotation.x = Math.PI / 2;
    lensBarrel.position.set(0, 0, -0.22);
    camHeadGroup.add(lensBarrel);

    const matteBox = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.16, 0.06)), darkTrimMat);
    matteBox.position.set(0, 0, -0.32);
    camHeadGroup.add(matteBox);

    const lensGlass = new THREE.Mesh(track(new THREE.CylinderGeometry(0.056, 0.056, 0.02, 16)), lensGlassMat);
    lensGlass.rotation.x = Math.PI / 2;
    lensGlass.position.set(0, 0, -0.31);
    camHeadGroup.add(lensGlass);

    camHeadGroup.position.set(0, initialH, 0);
    cameraRigGroup.add(camHeadGroup);

    const legSpreader = new THREE.Mesh(track(new THREE.CylinderGeometry(0.05, 0.05, 0.06, 12)), darkTrimMat);
    legSpreader.position.set(0, initialH - 0.14, 0);
    cameraRigGroup.add(legSpreader);

    const tripodLegGeo = track(new THREE.CylinderGeometry(0.016, 0.012, 1.35, 8));
    [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].forEach((ang) => {
      const leg = new THREE.Mesh(tripodLegGeo, darkTrimMat);
      leg.position.set(Math.sin(ang) * 0.22, 0.62, Math.cos(ang) * 0.22);
      leg.rotation.z = Math.sin(ang) * 0.26;
      leg.rotation.x = -Math.cos(ang) * 0.26;
      cameraRigGroup.add(leg);
    });
    scene.add(cameraRigGroup);

    // Key Light Stand Fixture
    const lightStandGroup = new THREE.Group();
    const standPole = new THREE.Mesh(track(new THREE.CylinderGeometry(0.02, 0.025, 2.2, 10)), darkTrimMat);
    standPole.position.set(0, 1.1, 0);
    lightStandGroup.add(standPole);

    const lampHeadGroup = new THREE.Group();
    lampHeadGroup.position.set(0, 2.22, 0);

    const lampHead = new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.18, 0.24, 14)), camBodyMat);
    lampHead.rotation.x = Math.PI / 2;
    lampHeadGroup.add(lampHead);

    const initialKeyColor = KELVIN_MAP[stateRef.current.kelvin].color;
    const lampEmitterMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: initialKeyColor,
        emissiveIntensity: 2.2,
      })
    );
    const lampLens = new THREE.Mesh(track(new THREE.CircleGeometry(0.13, 16)), lampEmitterMat);
    lampLens.position.set(0, 0, 0.122);
    lampHeadGroup.add(lampLens);

    const beamMat = track(
      new THREE.MeshBasicMaterial({
        color: initialKeyColor,
        transparent: true,
        opacity: 0.075,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    const beamCone = new THREE.Mesh(track(new THREE.ConeGeometry(1.1, 3.2, 20, 1, true)), beamMat);
    beamCone.rotation.x = -Math.PI / 2;
    beamCone.position.set(0, 0, 1.72);
    lampHeadGroup.add(beamCone);

    lightStandGroup.add(lampHeadGroup);
    scene.add(lightStandGroup);

    // Cinematography Lighting Rig (Key + Fill + Practical + Subtle Exterior Window Rim)
    const hemiLight = new THREE.HemisphereLight(
      stateRef.current.study.ambientSky,
      stateRef.current.study.ambientGround,
      0.92
    );
    scene.add(hemiLight);

    const keyLight = new THREE.SpotLight(
      initialKeyColor,
      stateRef.current.study.keyIntensity,
      18,
      Math.PI / 4.6,
      0.58,
      1.55
    );
    keyLight.position.set(stateRef.current.lightPos.x, 2.25, stateRef.current.lightPos.z);
    keyLight.target.position.copy(_lookCurrent);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.bias = -0.0004;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);
    scene.add(keyLight.target);

    // Exterior motivated window rim casting delicate blind-slat shadow stripes across room
    const windowRimLight = new THREE.DirectionalLight(0x9ec5e6, 0.85);
    windowRimLight.position.set(-7.2, 2.8, 0.15);
    windowRimLight.target.position.set(0.6, 0.4, -0.1);
    scene.add(windowRimLight);
    scene.add(windowRimLight.target);

    const fillLight = new THREE.DirectionalLight(
      stateRef.current.study.fillColor,
      stateRef.current.study.fillIntensity * 0.18
    );
    fillLight.position.set(3.2, 2.4, 2.8);
    scene.add(fillLight);

    const practicalPoint = new THREE.PointLight(
      0xffc66e,
      stateRef.current.study.lampIntensity * 0.16,
      4.8,
      2
    );
    practicalPoint.position.set(-0.5, 1.05, -0.66);
    scene.add(practicalPoint);

    // Coalesced On-Demand + Smooth Dolly Render Loop
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let disposed = false;
    let lastTs = performance.now();

    const curCamPos = new THREE.Vector3(stateRef.current.camPos.x, initialH, stateRef.current.camPos.z);
    const curLightPos = new THREE.Vector3(stateRef.current.lightPos.x, 2.25, stateRef.current.lightPos.z);
    let curFov = focalToVerticalFov(stateRef.current.focal);
    let curActorRot = facingToRadians(stateRef.current.actorFacing);

    const afterDraw = (cb: () => void) => {
      try {
        const gl = renderer.getContext() as WebGL2RenderingContext;
        if (!gl || typeof gl.fenceSync !== 'function') {
          frameId = window.setTimeout(cb, 80);
          return;
        }
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) return;
          const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (status === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } catch {
        frameId = window.setTimeout(cb, 80);
      }
    };

    const syncLiveSvgMarkers = (wx: number, wz: number, fl: FocalLengthMm, active: boolean) => {
      const cone = liveCamConeRef.current;
      const dot = liveCamDotRef.current;
      if (!cone || !dot) return;
      if (!active) {
        cone.style.opacity = '0';
        dot.style.opacity = '0';
        return;
      }
      const cx = ((wx - ROOM_MIN_X) / (ROOM_MAX_X - ROOM_MIN_X)) * 196 + 12;
      const cy = ((wz - ROOM_MIN_Z) / (ROOM_MAX_Z - ROOM_MIN_Z)) * 176 + 12;
      const tx = ((TALENT_X - ROOM_MIN_X) / (ROOM_MAX_X - ROOM_MIN_X)) * 196 + 12;
      const ty = ((TALENT_Z - ROOM_MIN_Z) / (ROOM_MAX_Z - ROOM_MIN_Z)) * 176 + 12;
      const angle = Math.atan2(ty - cy, tx - cx);
      const halfFov = focalToHorizontalHalfAngle(fl);
      const len = 104;
      const x1 = cx + Math.cos(angle - halfFov) * len;
      const y1 = cy + Math.sin(angle - halfFov) * len;
      const x2 = cx + Math.cos(angle + halfFov) * len;
      const y2 = cy + Math.sin(angle + halfFov) * len;
      cone.setAttribute('points', `${cx.toFixed(1)},${cy.toFixed(1)} ${x1.toFixed(1)},${y1.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`);
      cone.style.opacity = '1';
      dot.setAttribute('cx', cx.toFixed(1));
      dot.setAttribute('cy', cy.toFixed(1));
      dot.style.opacity = '1';
    };

    const syncSceneAndStep = (dt: number): boolean => {
      const {
        study: st,
        focal: fl,
        camHeight: ch,
        coverage: cov,
        kelvin: kv,
        actorFacing: af,
        lampOn: lOn,
        dollyMode: dm,
        viewMode: vm,
        camPos: cp,
        lightPos: lp,
      } = stateRef.current;

      const keyHex = KELVIN_MAP[kv].color;
      hemiLight.color.setHex(st.ambientSky);
      hemiLight.groundColor.setHex(st.ambientGround);
      keyLight.color.setHex(keyHex);
      keyLight.intensity = st.keyIntensity;
      fillLight.color.setHex(st.fillColor);
      fillLight.intensity = st.fillIntensity * 0.18;
      windowRimLight.color.setHex(st.cityWindowColor);
      practicalPoint.intensity = lOn ? st.lampIntensity * 0.16 : 0;
      bulbMat.emissiveIntensity = lOn ? 1.9 : 0.04;
      lampEmitterMat.emissive.setHex(keyHex);
      beamMat.color.setHex(keyHex);
      cityWindowMat.emissive.setHex(st.cityWindowColor);

      if (scene.background instanceof THREE.Color) {
        scene.background.setHex(st.fogColor);
      }
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.setHex(st.fogColor);
      }

      let dollyX = cp.x;
      let dollyZ = cp.z;
      const dollyActive = dm !== 'static' && vm === 'lens';
      if (dollyActive) {
        dollyPhaseRef.current += dt * 0.65;
        const p = dollyPhaseRef.current;
        if (dm === 'push') {
          const s = 0.5 - 0.5 * Math.cos(p);
          dollyX = cp.x + (TALENT_X - cp.x) * s * 0.34;
          dollyZ = cp.z + (TALENT_Z - cp.z) * s * 0.34;
        } else {
          const ang = Math.sin(p) * 0.34;
          const rx = cp.x - TALENT_X;
          const rz = cp.z - TALENT_Z;
          const clamped = clampCamOutsideActor(
            TALENT_X + rx * Math.cos(ang) - rz * Math.sin(ang),
            TALENT_Z + rx * Math.sin(ang) + rz * Math.cos(ang)
          );
          dollyX = clamped.x;
          dollyZ = clamped.z;
        }
      }

      const camH = heightPresetToMeters(ch);
      const targetCam = vm === 'overview' ? _camGoal.set(3.4, 3.6, 4.1) : _camGoal.set(dollyX, camH, dollyZ);
      _lightGoal.set(lp.x, 2.25, lp.z);
      const targetFov = vm === 'overview' ? 46 : focalToVerticalFov(fl);
      const targetLook =
        vm === 'overview'
          ? _lookGoal.copy(_overviewTarget)
          : _lookGoal.set(0.02, coverageLookTargetY(cov), -0.15);

      const dampRate = 12;
      curCamPos.x = THREE.MathUtils.damp(curCamPos.x, targetCam.x, dampRate, dt);
      curCamPos.y = THREE.MathUtils.damp(curCamPos.y, targetCam.y, dampRate, dt);
      curCamPos.z = THREE.MathUtils.damp(curCamPos.z, targetCam.z, dampRate, dt);

      // Update live SVG ghost camera marker smoothly when Dolly is running
      syncLiveSvgMarkers(curCamPos.x, curCamPos.z, fl, dollyActive);

      _lookCurrent.x = THREE.MathUtils.damp(_lookCurrent.x, targetLook.x, dampRate, dt);
      _lookCurrent.y = THREE.MathUtils.damp(_lookCurrent.y, targetLook.y, dampRate, dt);
      _lookCurrent.z = THREE.MathUtils.damp(_lookCurrent.z, targetLook.z, dampRate, dt);

      curLightPos.x = THREE.MathUtils.damp(curLightPos.x, _lightGoal.x, dampRate, dt);
      curLightPos.z = THREE.MathUtils.damp(curLightPos.z, _lightGoal.z, dampRate, dt);
      curFov = THREE.MathUtils.damp(curFov, targetFov, dampRate, dt);

      const goalActorRot = facingToRadians(af);
      curActorRot = THREE.MathUtils.damp(curActorRot, goalActorRot, 10, dt);
      actorBody.rotation.y = curActorRot;

      camera.position.copy(curCamPos);
      camera.lookAt(_lookCurrent);
      if (Math.abs(camera.fov - curFov) > 0.01) {
        camera.fov = curFov;
        camera.updateProjectionMatrix();
      }

      keyLight.position.copy(curLightPos);
      lightStandGroup.position.set(curLightPos.x, 0, curLightPos.z);
      lampHeadGroup.lookAt(_lookCurrent);
      beamCone.visible = vm === 'overview';

      cameraRigGroup.visible = vm === 'overview';
      cameraRigGroup.position.set(dollyX, 0, dollyZ);
      camHeadGroup.position.y = camH;
      legSpreader.position.y = Math.max(0.5, camH - 0.14);
      _camRigDir.set(_lookCurrent.x - dollyX, 0, _lookCurrent.z - dollyZ);
      if (_camRigDir.lengthSq() > 0.001) {
        cameraRigGroup.rotation.y = Math.atan2(-_camRigDir.x, -_camRigDir.z);
        camHeadGroup.lookAt(_lookCurrent);
      }

      const distCam = curCamPos.distanceTo(targetCam);
      const distLook = _lookCurrent.distanceTo(targetLook);
      const distLight = Math.hypot(curLightPos.x - _lightGoal.x, curLightPos.z - _lightGoal.z);
      const diffFov = Math.abs(curFov - targetFov);
      const diffActor = Math.abs(curActorRot - goalActorRot);
      return (
        dollyActive ||
        distCam > 0.006 ||
        distLook > 0.006 ||
        distLight > 0.006 ||
        diffFov > 0.04 ||
        diffActor > 0.01
      );
    };

    const requestRender = () => {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = window.requestAnimationFrame((now) => {
        if (disposed) return;
        renderDirty = false;
        const dt = Math.min(0.05, Math.max(0.004, (now - lastTs) / 1000));
        lastTs = now;
        const needsMore = syncSceneAndStep(dt);
        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (!disposed && (renderDirty || needsMore)) {
            requestRender();
          }
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    };

    requestRenderRef.current = requestRender;
    snapFrameRef.current = () => {
      syncSceneAndStep(0.016);
      renderer.render(scene, camera);
      return captureWithAspectGate(renderer.domElement, stateRef.current.aspect);
    };

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    requestRender();

    const handleResize = () => {
      const parent = mountRef.current;
      if (!parent || disposed) return;
      const w = Math.max(320, parent.clientWidth);
      const h = Math.max(180, parent.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      requestRender();
    };

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(handleResize) : null;
    ro?.observe(container);
    window.addEventListener('resize', handleResize);

    return () => {
      disposed = true;
      if (frameId) {
        window.cancelAnimationFrame(frameId);
        window.clearTimeout(frameId);
      }
      ro?.disconnect();
      window.removeEventListener('resize', handleResize);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  useEffect(() => {
    requestRenderRef.current();
  }, [
    activeStudyId,
    focal,
    camHeight,
    coverage,
    kelvin,
    actorFacing,
    lampOn,
    dollyMode,
    viewMode,
    camPos,
    lightPos,
  ]);

  const handleSelectCoverage = useCallback((nextCov: CoveragePreset) => {
    setCoverage(nextCov);
    setViewMode('lens');
    if (nextCov === 'wide') {
      setFocal(24);
      setCamPos({ x: 1.9, z: 2.55 });
    } else if (nextCov === 'medium') {
      setFocal(50);
      setCamPos({ x: 1.45, z: 2.1 });
    } else if (nextCov === 'closeup') {
      setFocal(85);
      setCamPos({ x: 0.72, z: 1.68 });
      setCamHeight('eye');
    } else if (nextCov === 'ots') {
      setFocal(50);
      setCamPos({ x: -1.15, z: 1.15 });
      setCamHeight('eye');
    }
  }, []);

  const handleSelectStudy = useCallback((nextId: StudyId) => {
    const found = CINEMATOGRAPHER_STUDIES.find((s) => s.id === nextId);
    if (!found) return;
    setAnimaticPlaying(false);
    setAnimaticIdx(null);
    setActiveStudyId(nextId);
    setFocal(found.defaultFocal);
    setAspect(found.defaultAspect);
    setCamHeight(found.defaultHeight);
    setCoverage(found.defaultCoverage);
    setKelvin(found.defaultKelvin);
    setCamPos(found.defaultCam);
    setLightPos(found.defaultLight);
    setViewMode('lens');
  }, []);

  const updateFloorplanDrag = useCallback(
    (clientX: number, clientY: number, handle: 'camera' | 'light') => {
      const svg = floorplanRef.current;
      if (!svg) return;
      const rect = svg.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const nx = Math.max(0.06, Math.min(0.94, (clientX - rect.left) / rect.width));
      const ny = Math.max(0.08, Math.min(0.92, (clientY - rect.top) / rect.height));
      const rawX = ROOM_MIN_X + nx * (ROOM_MAX_X - ROOM_MIN_X);
      const rawZ = ROOM_MIN_Z + ny * (ROOM_MAX_Z - ROOM_MIN_Z);
      if (handle === 'camera') {
        setCamPos(clampCamOutsideActor(rawX, rawZ));
      } else {
        setLightPos({ x: Number(rawX.toFixed(2)), z: Number(rawZ.toFixed(2)) });
      }
    },
    []
  );

  useEffect(() => {
    if (!draggingHandle) return;
    const onMove = (e: PointerEvent) => {
      updateFloorplanDrag(e.clientX, e.clientY, draggingHandle);
    };
    const onUp = () => setDraggingHandle(null);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [draggingHandle, updateFloorplanDrag]);

  const handleViewportPointerDown = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    orbitDragRef.current = { active: true, lastX: e.clientX };
  }, []);

  const handleViewportPointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (!orbitDragRef.current.active) return;
    const dx = e.clientX - orbitDragRef.current.lastX;
    if (Math.abs(dx) < 1) return;
    orbitDragRef.current.lastX = e.clientX;
    const deltaAngle = -dx * 0.0065;

    setCamPos((prev) => {
      const rx = prev.x - TALENT_X;
      const rz = prev.z - TALENT_Z;
      const cos = Math.cos(deltaAngle);
      const sin = Math.sin(deltaAngle);
      return clampCamOutsideActor(TALENT_X + rx * cos - rz * sin, TALENT_Z + rx * sin + rz * cos);
    });
  }, []);

  const stopViewportDrag = useCallback(() => {
    orbitDragRef.current.active = false;
  }, []);

  const handleSnapShot = useCallback(() => {
    setShutterFlash(true);
    playShutterClick(soundEnabled);
    window.setTimeout(() => setShutterFlash(false), 140);

    const dataUrl = snapFrameRef.current();
    if (!dataUrl) return;
    const shotNo = String(shotCounter).padStart(2, '0');
    setShotCounter((n) => n + 1);
    setShots((prev) => [
      {
        id: Date.now(),
        shotNo,
        studyId: activeStudyId,
        focal,
        aspect,
        camHeight,
        coverage,
        kelvin,
        actorFacing,
        lampOn,
        camPos: { ...camPos },
        lightPos: { ...lightPos },
        dataUrl,
      },
      ...prev.slice(0, 5),
    ]);
  }, [
    activeStudyId,
    actorFacing,
    aspect,
    camHeight,
    camPos,
    coverage,
    focal,
    kelvin,
    lampOn,
    lightPos,
    shotCounter,
    soundEnabled,
  ]);

  const handleLoadShot = useCallback((shot: StoryboardShot) => {
    setActiveStudyId(shot.studyId);
    setFocal(shot.focal);
    setAspect(shot.aspect);
    setCamHeight(shot.camHeight);
    setCoverage(shot.coverage);
    setKelvin(shot.kelvin);
    setActorFacing(shot.actorFacing);
    setLampOn(shot.lampOn);
    setCamPos(shot.camPos);
    setLightPos(shot.lightPos);
    setViewMode('lens');
  }, []);

  useEffect(() => {
    if (!animaticPlaying || shots.length < 2) {
      setAnimaticPlaying(false);
      setAnimaticIdx(null);
      return;
    }

    const ordered = [...shots].reverse();
    let idx = 0;
    setAnimaticIdx(0);
    handleLoadShot(ordered[0]);

    const timer = window.setInterval(() => {
      idx = (idx + 1) % ordered.length;
      setAnimaticIdx(idx);
      handleLoadShot(ordered[idx]);
    }, 2000);

    return () => window.clearInterval(timer);
  }, [animaticPlaying, handleLoadShot, shots]);

  const toSvg = useCallback((wx: number, wz: number) => {
    const x = ((wx - ROOM_MIN_X) / (ROOM_MAX_X - ROOM_MIN_X)) * 196 + 12;
    const y = ((wz - ROOM_MIN_Z) / (ROOM_MAX_Z - ROOM_MIN_Z)) * 176 + 12;
    return { x, y };
  }, []);

  const camSvg = toSvg(camPos.x, camPos.z);
  const lightSvg = toSvg(lightPos.x, lightPos.z);
  const talentSvg = toSvg(TALENT_X, TALENT_Z);

  const camDistanceMeters = useMemo(
    () => Math.hypot(camPos.x - TALENT_X, camPos.z - TALENT_Z).toFixed(1),
    [camPos.x, camPos.z]
  );

  const conePoints = useMemo(() => {
    const dx = talentSvg.x - camSvg.x;
    const dy = talentSvg.y - camSvg.y;
    const angle = Math.atan2(dy, dx);
    const halfFov = focalToHorizontalHalfAngle(focal);
    const len = 104;
    const x1 = camSvg.x + Math.cos(angle - halfFov) * len;
    const y1 = camSvg.y + Math.sin(angle - halfFov) * len;
    const x2 = camSvg.x + Math.cos(angle + halfFov) * len;
    const y2 = camSvg.y + Math.sin(angle + halfFov) * len;
    return `${camSvg.x.toFixed(1)},${camSvg.y.toFixed(1)} ${x1.toFixed(1)},${y1.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`;
  }, [camSvg.x, camSvg.y, focal, talentSvg.x, talentSvg.y]);

  const letterboxPct = aspect === '2.39' ? 12.8 : aspect === '1.85' ? 4.2 : 0;
  const pillarboxPct = aspect === '1.33' ? 12.5 : 0;
  const kelvinMeta = KELVIN_MAP[kelvin];

  return (
    <section
      aria-labelledby="mess-cinematography-heading"
      className="border-b border-[var(--border-subtle)] py-12 sm:py-14 space-y-8 sm:space-y-9"
    >
      {/* Editorial Section Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <p className="font-mono-code text-[11px] text-[var(--text-faint)]">
            Hobby · cameras, shooting videos &amp; observing frames
          </p>
          <h4
            id="mess-cinematography-heading"
            className="font-serif-editorial text-[34px] sm:text-[44px] leading-[1.06] tracking-[-0.022em] text-[var(--text-primary)] text-balance"
          >
            Behind the viewfinder.
          </h4>
        </div>
        <p className="max-w-[46ch] text-[14.5px] leading-[1.74] text-[var(--text-secondary)]">
          I love cameras, taking short videos, and pausing cinema just to study a single frame. Inspired by lensflare.io, this mini 2D-to-3D previs stage lets you move a camera and key light around a room to see how lens and shadow shape a shot.
        </p>
      </div>

      {/* Lensflare-inspired Interactive 2D/3D Previs Workspace */}
      <div className="overflow-hidden rounded-[10px] border border-[var(--border-strong)]/65 bg-[#14110C] text-[#eae4da] shadow-[0_24px_54px_-26px_rgba(0,0,0,0.5)]">
        {/* Top Director Slate Bar (Streamlined: 3 crisp mode actions) */}
        <div className="flex items-center justify-between gap-2 border-b border-white/10 px-3.5 sm:px-4 py-2.5">
          <div className="flex items-center gap-2 font-mono-code text-[11px] text-[#e8dfd1] min-w-0">
            <span className="inline-flex size-4 shrink-0 items-center justify-center rounded-[3px] border border-white/25 text-[9px] font-medium">
              L
            </span>
            <span className="truncate">{study.moodTitle} · {camDistanceMeters}m</span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() =>
                setDollyMode((m) => (m === 'static' ? 'push' : m === 'push' ? 'arc' : 'static'))
              }
              className={`inline-flex h-8 sm:h-7 items-center gap-1.5 rounded-md border px-2.5 font-mono-code text-[10.5px] transition-colors cursor-pointer ${
                dollyMode !== 'static'
                  ? 'border-amber-400/45 bg-amber-400/15 text-amber-200'
                  : 'border-white/15 bg-white/5 text-[#e8dfd1] hover:bg-white/10'
              }`}
            >
              <Video className="size-3" aria-hidden="true" />
              <span>{dollyMode === 'static' ? 'Dolly' : dollyMode === 'push' ? 'Push' : 'Arc'}</span>
            </button>

            <button
              type="button"
              onClick={() => setViewMode((v) => (v === 'lens' ? 'overview' : 'lens'))}
              className="inline-flex h-8 sm:h-7 items-center gap-1.5 rounded-md border border-white/15 bg-white/5 px-2.5 font-mono-code text-[10.5px] text-[#e8dfd1] transition-colors hover:bg-white/10 cursor-pointer"
            >
              <Eye className="size-3" aria-hidden="true" />
              <span>{viewMode === 'lens' ? 'Set view' : 'Lens view'}</span>
            </button>

            <button
              type="button"
              onClick={() => handleSelectStudy(activeStudyId)}
              aria-label="Reset camera and light blocking"
              className="inline-flex h-8 sm:h-7 items-center gap-1 rounded-md border border-white/15 bg-white/5 px-2 font-mono-code text-[10.5px] text-[#c7bfb2] transition-colors hover:text-white cursor-pointer"
            >
              <RotateCcw className="size-3" aria-hidden="true" />
              <span className="hidden sm:inline">Reset</span>
            </button>
          </div>
        </div>

        {/* Main Split Grid: Live 3D Viewfinder FIRST on Mobile, 2D Floorplan LEFT on Desktop */}
        <div className="grid grid-cols-1 lg:grid-cols-[248px_minmax(0,1fr)]">
          {/* 2D Overhead Blocking Floor Plan */}
          <div className="order-2 lg:order-1 border-t lg:border-t-0 lg:border-r border-white/10 p-3.5 flex flex-col justify-between gap-2.5 bg-[#110e0a]">
            <div className="flex items-center justify-between font-mono-code text-[10px] text-[#a59d90]">
              <span>2D FLOOR PLAN</span>
              <span>DRAG CAM / KEY</span>
            </div>

            <svg
              ref={floorplanRef}
              viewBox="0 0 220 200"
              className="w-full max-w-[270px] mx-auto aspect-[11/10] rounded-[6px] border border-white/10 bg-[#17130e] select-none touch-none"
            >
              <defs>
                <pattern id="lf-grid" width="20" height="20" patternUnits="userSpaceOnUse">
                  <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="0.7" />
                </pattern>
              </defs>
              <rect x="0" y="0" width="220" height="200" fill="url(#lf-grid)" />

              {/* Room Walls & Window Light Indicator */}
              <rect x="12" y="12" width="196" height="176" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" />
              <line x1="12" y1="68" x2="12" y2="112" stroke="#7cb8e8" strokeWidth="3.5" />
              <line x1="16" y1="90" x2="34" y2="90" stroke="rgba(124,184,232,0.5)" strokeWidth="1" strokeDasharray="2 2" />

              {/* Desk + Mannequin Mark */}
              <rect x="82" y="48" width="56" height="24" rx="2" fill="rgba(255,255,255,0.1)" stroke="rgba(255,255,255,0.25)" />
              <circle cx={talentSvg.x} cy={talentSvg.y} r="7" fill="#cfa170" stroke="#14110C" strokeWidth="1.5" />
              <text x={talentSvg.x + 11} y={talentSvg.y + 3} fontSize="8" fill="#bfb6a8" fontFamily="monospace">
                Actor
              </text>

              {/* Key Light Sightline & Generous Mobile Touch Target */}
              <line
                x1={lightSvg.x}
                y1={lightSvg.y}
                x2={talentSvg.x}
                y2={talentSvg.y}
                stroke={kelvinMeta.hex}
                strokeOpacity={0.38}
                strokeWidth="1.2"
                strokeDasharray="3 3"
              />
              <g
                onPointerDown={(e) => {
                  e.preventDefault();
                  setDraggingHandle('light');
                  updateFloorplanDrag(e.clientX, e.clientY, 'light');
                }}
                className="cursor-grab active:cursor-grabbing"
              >
                <circle cx={lightSvg.x} cy={lightSvg.y} r="20" fill="transparent" />
                <circle
                  cx={lightSvg.x}
                  cy={lightSvg.y}
                  r="13"
                  fill={kelvinMeta.hex}
                  fillOpacity={draggingHandle === 'light' ? 0.3 : 0.16}
                />
                <circle
                  cx={lightSvg.x}
                  cy={lightSvg.y}
                  r="6.5"
                  fill={kelvinMeta.hex}
                  stroke="#14110C"
                  strokeWidth="1.5"
                />
                <text x={lightSvg.x - 10} y={lightSvg.y - 11} fontSize="8" fill={kelvinMeta.hex} fontFamily="monospace">
                  Key
                </text>
              </g>

              {/* Camera FOV Frustum Cone + Sightline + Live Dolly Ghost Cone */}
              <polygon points={conePoints} fill="rgba(234, 228, 218, 0.12)" stroke="rgba(234, 228, 218, 0.28)" strokeWidth="0.8" />
              <polygon
                ref={liveCamConeRef}
                points={conePoints}
                fill="rgba(245, 158, 11, 0.14)"
                stroke="rgba(245, 158, 11, 0.55)"
                strokeWidth="0.9"
                style={{ opacity: 0 }}
              />
              <circle
                ref={liveCamDotRef}
                cx={camSvg.x}
                cy={camSvg.y}
                r="4"
                fill="#f59e0b"
                style={{ opacity: 0 }}
              />

              <line
                x1={camSvg.x}
                y1={camSvg.y}
                x2={talentSvg.x}
                y2={talentSvg.y}
                stroke="rgba(234, 228, 218, 0.25)"
                strokeWidth="0.9"
                strokeDasharray="2 2"
              />
              <g
                onPointerDown={(e) => {
                  e.preventDefault();
                  setDraggingHandle('camera');
                  updateFloorplanDrag(e.clientX, e.clientY, 'camera');
                }}
                className="cursor-grab active:cursor-grabbing"
              >
                <circle cx={camSvg.x} cy={camSvg.y} r="22" fill="transparent" />
                <circle
                  cx={camSvg.x}
                  cy={camSvg.y}
                  r="13"
                  fill={draggingHandle === 'camera' ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.1)'}
                />
                <rect
                  x={camSvg.x - 6}
                  y={camSvg.y - 6}
                  width="12"
                  height="12"
                  rx="2.5"
                  fill="#eae4da"
                  stroke="#14110C"
                  strokeWidth="1.5"
                />
                <text x={camSvg.x - 14} y={camSvg.y + 18} fontSize="8" fill="#eae4da" fontFamily="monospace">
                  Cam {focal}mm
                </text>
              </g>
            </svg>

            <div className="flex items-center justify-between font-mono-code text-[10px] text-[#8f877b] tabular-nums">
              <span>CAM {camDistanceMeters}m · {camHeight.toUpperCase()}</span>
              <span>{kelvinMeta.label} · ({lightPos.x.toFixed(1)}, {lightPos.z.toFixed(1)})</span>
            </div>
          </div>

          {/* Live 3D Previs Viewport */}
          <div
            onPointerDown={handleViewportPointerDown}
            onPointerMove={handleViewportPointerMove}
            onPointerUp={stopViewportDrag}
            onPointerCancel={stopViewportDrag}
            onPointerLeave={stopViewportDrag}
            className="order-1 lg:order-2 relative aspect-[16/10] sm:aspect-[16/9] w-full overflow-hidden bg-[#0e0c09] touch-pan-y cursor-grab active:cursor-grabbing select-none"
          >
            <div ref={mountRef} className="h-full w-full" />

            {/* Mechanical Shutter Flash */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 z-30 bg-white transition-opacity duration-150 ${
                shutterFlash ? 'opacity-70' : 'opacity-0'
              }`}
            />

            {/* Cinema Aspect Gate Matte Bars */}
            <div
              aria-hidden="true"
              style={{ height: `${letterboxPct}%` }}
              className="pointer-events-none absolute inset-x-0 top-0 z-10 bg-black/95 transition-[height] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
            />
            <div
              aria-hidden="true"
              style={{ height: `${letterboxPct}%` }}
              className="pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-black/95 transition-[height] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
            />
            <div
              aria-hidden="true"
              style={{ width: `${pillarboxPct}%` }}
              className="pointer-events-none absolute inset-y-0 left-0 z-10 bg-black/95 transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
            />
            <div
              aria-hidden="true"
              style={{ width: `${pillarboxPct}%` }}
              className="pointer-events-none absolute inset-y-0 right-0 z-10 bg-black/95 transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
            />

            {/* Active Gate Brackets + Optical Reticle */}
            <div
              aria-hidden="true"
              style={{
                top: `${letterboxPct}%`,
                bottom: `${letterboxPct}%`,
                left: `${pillarboxPct}%`,
                right: `${pillarboxPct}%`,
              }}
              className="pointer-events-none absolute z-20 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
            >
              <span className="absolute top-3 left-3 h-3 w-3 border-t border-l border-white/50" />
              <span className="absolute top-3 right-3 h-3 w-3 border-t border-r border-white/50" />
              <span className="absolute bottom-3 left-3 h-3 w-3 border-b border-l border-white/50" />
              <span className="absolute bottom-3 right-3 h-3 w-3 border-b border-r border-white/50" />

              {reticle === 'thirds' && (
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="h-full w-full opacity-25">
                  <line x1="33.33" y1="0" x2="33.33" y2="100" stroke="white" strokeWidth="0.25" />
                  <line x1="66.66" y1="0" x2="66.66" y2="100" stroke="white" strokeWidth="0.25" />
                  <line x1="0" y1="33.33" x2="100" y2="33.33" stroke="white" strokeWidth="0.25" />
                  <line x1="0" y1="66.66" x2="100" y2="66.66" stroke="white" strokeWidth="0.25" />
                </svg>
              )}

              {reticle === 'cross' && (
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="h-full w-full opacity-30">
                  <line x1="50" y1="42" x2="50" y2="58" stroke="white" strokeWidth="0.35" />
                  <line x1="45" y1="50" x2="55" y2="50" stroke="white" strokeWidth="0.35" />
                </svg>
              )}
            </div>

            {/* Static Viewfinder Badge + Reticle + Snap Storyboard Button (Zero backdrop-blur over WebGL) */}
            <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between px-3.5 sm:px-4 py-2.5 font-mono-code text-[10.5px] text-white/85">
              <span className="rounded bg-black/65 px-2 py-0.5 tabular-nums">
                {viewMode === 'lens'
                  ? `${focal}mm · ${aspect} · ${kelvinMeta.label}`
                  : '3D SET OVERVIEW'}
              </span>
              <span className="rounded bg-black/65 px-2 py-0.5 hidden sm:inline">
                Drag sideways to orbit camera
              </span>
            </div>

            <div className="absolute inset-x-3 bottom-3 z-20 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() =>
                  setReticle((r) => (r === 'thirds' ? 'cross' : r === 'cross' ? 'off' : 'thirds'))
                }
                aria-label={`Framing guide: ${reticle}`}
                className="inline-flex h-8 items-center gap-1.5 rounded-full border border-white/20 bg-black/70 px-2.5 font-mono-code text-[10px] text-white/90 transition-colors hover:border-white/45 cursor-pointer"
              >
                <Grid3x3 className="size-3" aria-hidden="true" />
                <span className="capitalize">{reticle}</span>
              </button>

              <button
                type="button"
                onClick={handleSnapShot}
                className="inline-flex h-9 sm:h-8 items-center gap-1.5 rounded-full border border-white/25 bg-[#eae4da] px-3.5 sm:px-3 font-mono-code text-[11px] sm:text-[10.5px] font-medium text-[#14110C] transition-transform active:scale-95 hover:bg-white cursor-pointer"
              >
                <Camera className="size-3.5 sm:size-3" aria-hidden="true" />
                <span>Add to storyboard</span>
              </button>
            </div>
          </div>
        </div>

        {/* Streamlined 2-Row Camera Console (Clean Separation, Mobile 36px Targets) */}
        <div className="space-y-2 border-t border-white/10 bg-[#110e0a] px-3.5 sm:px-4 py-2.5">
          {/* Row 1: Lens + Coverage + Angle */}
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
              <span className="font-mono-code text-[10px] text-[#8f877b] mr-1 shrink-0">LENS</span>
              {FOCAL_OPTIONS.map((mm) => (
                <button
                  key={mm}
                  type="button"
                  onClick={() => {
                    setFocal(mm);
                    setViewMode('lens');
                  }}
                  className={`h-9 sm:h-7 shrink-0 rounded px-2.5 sm:px-2 font-mono-code text-[11px] tabular-nums transition-colors cursor-pointer ${
                    focal === mm
                      ? 'bg-[#eae4da] text-[#14110C] font-medium'
                      : 'text-[#b5ada0] hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {mm}mm
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
              <span className="font-mono-code text-[10px] text-[#8f877b] mr-1 shrink-0">SHOT</span>
              {COVERAGE_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleSelectCoverage(opt.id)}
                  className={`h-9 sm:h-7 shrink-0 rounded px-2.5 sm:px-2 font-mono-code text-[11px] transition-colors cursor-pointer ${
                    coverage === opt.id
                      ? 'bg-white/15 text-white border border-white/25'
                      : 'text-[#b5ada0] hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
              <span className="font-mono-code text-[10px] text-[#8f877b] mr-1 shrink-0">ANGLE</span>
              {HEIGHT_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setCamHeight(opt.id);
                    setViewMode('lens');
                  }}
                  className={`h-9 sm:h-7 shrink-0 rounded px-2.5 sm:px-2 font-mono-code text-[11px] transition-colors cursor-pointer ${
                    camHeight === opt.id
                      ? 'bg-white/15 text-white border border-white/25'
                      : 'text-[#b5ada0] hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Row 2: Aspect Gate + Gaffer / Actor Controls */}
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-white/5 pt-2">
            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
              <span className="font-mono-code text-[10px] text-[#8f877b] mr-1 shrink-0">GATE</span>
              {ASPECT_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setAspect(opt.id)}
                  className={`h-9 sm:h-7 shrink-0 rounded px-2.5 sm:px-2 font-mono-code text-[11px] tabular-nums transition-colors cursor-pointer ${
                    aspect === opt.id
                      ? 'bg-white/15 text-white border border-white/25'
                      : 'text-[#b5ada0] hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              <button
                type="button"
                onClick={() =>
                  setKelvin((prev) => KELVIN_ORDER[(KELVIN_ORDER.indexOf(prev) + 1) % KELVIN_ORDER.length])
                }
                className="inline-flex h-9 sm:h-7 shrink-0 items-center gap-1.5 rounded border border-white/12 px-2.5 sm:px-2 font-mono-code text-[10.5px] text-[#e8dfd1] transition-colors hover:border-white/25 cursor-pointer tabular-nums"
              >
                <span
                  aria-hidden="true"
                  style={{ backgroundColor: kelvinMeta.hex }}
                  className="size-2 rounded-full"
                />
                <span>Key {kelvinMeta.label}</span>
              </button>

              <button
                type="button"
                onClick={() => setLampOn((v) => !v)}
                className={`inline-flex h-9 sm:h-7 shrink-0 items-center gap-1 rounded px-2.5 sm:px-2 font-mono-code text-[10.5px] transition-colors cursor-pointer ${
                  lampOn
                    ? 'border border-amber-400/45 bg-amber-400/15 text-amber-200'
                    : 'border border-white/12 text-[#b5ada0] hover:text-white'
                }`}
              >
                <Lightbulb className="size-3" aria-hidden="true" />
                <span>{lampOn ? 'Lamp On' : 'Lamp Off'}</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setActorFacing(
                    (prev) => FACING_ORDER[(FACING_ORDER.indexOf(prev) + 1) % FACING_ORDER.length]
                  )
                }
                className="inline-flex h-9 sm:h-7 shrink-0 items-center gap-1 rounded border border-white/12 px-2.5 sm:px-2 font-mono-code text-[10.5px] text-[#e8dfd1] transition-colors hover:border-white/25 cursor-pointer"
              >
                <User className="size-3" aria-hidden="true" />
                <span className="capitalize">Face: {actorFacing}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Storyboard Strip (Populated with Aspect-Cropped Stills) */}
      {shots.length > 0 && (
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono-code text-[11px] text-[var(--text-faint)]">
            <span className="inline-flex items-center gap-1.5">
              <Film className="size-3.5" aria-hidden="true" />
              Storyboard setups · tap any frame to reload blocking
            </span>
            <div className="flex items-center gap-3">
              {shots.length >= 2 && (
                <button
                  type="button"
                  onClick={() => setAnimaticPlaying((p) => !p)}
                  className="inline-flex items-center gap-1 rounded border border-[var(--border-strong)] px-2 py-0.5 text-[10.5px] text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] cursor-pointer"
                >
                  {animaticPlaying ? <Pause className="size-3" /> : <Play className="size-3" />}
                  <span>{animaticPlaying ? 'Stop animatic' : 'Play animatic'}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setAnimaticPlaying(false);
                  setShots([]);
                }}
                className="inline-flex items-center gap-1 hover:text-[var(--text-primary)] cursor-pointer"
              >
                <Trash2 className="size-3" aria-hidden="true" />
                Clear strip
              </button>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {shots.map((shot, i) => {
              const reversedIdx = shots.length - 1 - i;
              const isPlayingThis = animaticPlaying && animaticIdx === reversedIdx;
              return (
                <div
                  key={shot.id}
                  className={`group relative overflow-hidden rounded-[6px] border bg-[var(--bg-surface)] transition-colors ${
                    isPlayingThis
                      ? 'border-[var(--text-primary)]'
                      : 'border-[var(--border-subtle)]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setAnimaticPlaying(false);
                      handleLoadShot(shot);
                    }}
                    className="block w-full text-left cursor-pointer"
                  >
                    <img
                      src={shot.dataUrl}
                      alt={`Storyboard shot ${shot.shotNo} on ${shot.focal}mm`}
                      className="aspect-[16/9] w-full object-cover"
                    />
                    <div className="flex items-center justify-between px-2 py-1 font-mono-code text-[10px] text-[var(--text-muted)] tabular-nums">
                      <span>SHOT {shot.shotNo}</span>
                      <span>{shot.focal}mm · {shot.aspect}</span>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShots((prev) => prev.filter((item) => item.id !== shot.id))}
                    aria-label={`Remove shot ${shot.shotNo}`}
                    className="absolute top-1.5 right-1.5 inline-flex size-6 items-center justify-center rounded-full bg-black/70 text-white opacity-90 hover:bg-black cursor-pointer"
                  >
                    <X className="size-3" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Cinematographers Whose Frames I Study (Also acts as direct preset selector!) */}
      <div className="space-y-4 pt-1">
        <p className="font-mono-code text-[11px] text-[var(--text-faint)]">
          Cinematographers whose frames I pause &amp; study (tap a card to load their lighting setup)
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 border-t border-[var(--border-subtle)]">
          {CINEMATOGRAPHER_STUDIES.map((dp, idx) => {
            const isSelected = dp.id === activeStudyId;
            return (
              <button
                key={dp.num}
                type="button"
                onClick={() => handleSelectStudy(dp.id)}
                className={`group text-left py-6 sm:py-7 space-y-3 border-b border-[var(--border-subtle)] md:border-b-0 transition-colors cursor-pointer ${
                  idx === 0
                    ? 'md:pr-7 md:border-r'
                    : idx === 1
                      ? 'md:px-7 md:border-r'
                      : 'md:pl-7'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-code text-[11px] text-[var(--text-faint)] tabular-nums">
                    {dp.num} · {dp.credits}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 font-mono-code text-[10px] tabular-nums ${
                      isSelected ? 'text-[var(--text-primary)]' : 'text-[var(--text-faint)]'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`size-1.5 rounded-full ${
                        isSelected ? 'bg-[var(--text-primary)]' : 'bg-[var(--border-strong)]'
                      }`}
                    />
                    {dp.moodTitle}
                  </span>
                </div>

                <div className="space-y-1.5">
                  <h5 className="font-serif-editorial text-[26px] sm:text-[28px] leading-[1.12] tracking-[-0.015em] text-[var(--text-primary)] group-hover:opacity-80 transition-opacity">
                    {dp.name}
                  </h5>
                  <p className="font-mono-code text-[11px] leading-[1.5] text-[var(--text-muted)]">
                    {dp.films.join(' · ')}
                  </p>
                </div>

                <p className="text-[14px] leading-[1.74] text-[var(--text-secondary)]">
                  {dp.note}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
