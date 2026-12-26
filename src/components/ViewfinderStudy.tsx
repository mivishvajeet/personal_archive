import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  Camera,
  Contrast,
  Eye,
  Film,
  Grid3x3,
  Lightbulb,
  Move,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Sun,
  Trash2,
  User,
  Video,
  X,
  Zap,
} from 'lucide-react';

type StudyId = 'fraser' | 'deakins' | 'mehta';
type AspectRatioId = '2.39' | '1.85' | '16:9' | '1.33';
type FocalLengthMm = 24 | 35 | 50 | 85;
type ViewMode = 'lens' | 'overview';
type CameraHeightPreset = 'low' | 'eye' | 'high';
type ReticleMode = 'thirds' | 'cross' | 'off';
type CoveragePreset = 'wide' | 'medium' | 'closeup' | 'ots';
type ActorFacing = 'desk' | 'window' | 'camera';
type DollyMode = 'static' | 'push' | 'arc' | 'handheld';
type TouchDragMode = 'orbit' | 'key';
type KelvinPreset = 'tungsten' | 'amber' | 'daylight';
type LightingPresetId = 'motivated' | 'three_point' | 'noir' | 'practical' | 'blackout';

interface StudioLightingPreset {
  id: LightingPresetId;
  label: string;
  keyOn: boolean;
  keyDimmer: number;
  rimOn: boolean;
  rimDimmer: number;
  windowOn: boolean;
  lampOn: boolean;
  lampDimmer: number;
  negFill: boolean;
}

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
  tungsten: { label: '2900K', color: 0xffa65c, hex: '#ffa65c' },
  amber: { label: '3800K', color: 0xffd07a, hex: '#ffd07a' },
  daylight: { label: '5400K', color: 0xdcf0fc, hex: '#dcf0fc' },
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
    note: 'Tactile, atmospheric light—colossal scale carved out of dust, warm sodium glow, and clean shadow depth.',
    keyIntensity: 68,
    fillColor: 0xc5d8eb,
    fillIntensity: 0.62,
    ambientSky: 0x879099,
    ambientGround: 0x3b342d,
    fogColor: 0x1e2023,
    lampIntensity: 18,
    cityWindowColor: 0x7cbde8,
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
    note: 'Pure clarity and restraint. Motivated sources, sculpted silhouettes, and honest camera placement.',
    keyIntensity: 72,
    fillColor: 0xd0e0ec,
    fillIntensity: 0.5,
    ambientSky: 0x86929c,
    ambientGround: 0x363a3f,
    fogColor: 0x1b1e22,
    lampIntensity: 11,
    cityWindowColor: 0xaedbf7,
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
    note: 'Lived-in naturalism and expressive warmth—sunlit walls, gentle sky fill, and handheld intimacy.',
    keyIntensity: 70,
    fillColor: 0xc8d8e6,
    fillIntensity: 0.78,
    ambientSky: 0x948779,
    ambientGround: 0x42382e,
    fogColor: 0x221d18,
    lampIntensity: 20,
    cityWindowColor: 0xffc870,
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
const RIM_X = 1.45;
const RIM_Z = -2.05;

const STUDIO_LIGHTING_PRESETS: StudioLightingPreset[] = [
  {
    id: 'motivated',
    label: 'Motivated',
    keyOn: true,
    keyDimmer: 1,
    rimOn: true,
    rimDimmer: 0.85,
    windowOn: true,
    lampOn: true,
    lampDimmer: 0.85,
    negFill: false,
  },
  {
    id: 'three_point',
    label: '3-Point',
    keyOn: true,
    keyDimmer: 1,
    rimOn: true,
    rimDimmer: 1,
    windowOn: false,
    lampOn: true,
    lampDimmer: 0.45,
    negFill: false,
  },
  {
    id: 'noir',
    label: 'Chiaroscuro',
    keyOn: true,
    keyDimmer: 0.85,
    rimOn: true,
    rimDimmer: 0.7,
    windowOn: false,
    lampOn: false,
    lampDimmer: 0,
    negFill: true,
  },
  {
    id: 'practical',
    label: 'Practical',
    keyOn: false,
    keyDimmer: 0,
    rimOn: true,
    rimDimmer: 0.35,
    windowOn: true,
    lampOn: true,
    lampDimmer: 1,
    negFill: true,
  },
  {
    id: 'blackout',
    label: 'Blackout',
    keyOn: false,
    keyDimmer: 0,
    rimOn: false,
    rimDimmer: 0,
    windowOn: false,
    lampOn: false,
    lampDimmer: 0,
    negFill: true,
  },
];

let cachedSoftwareGl: boolean | null = null;
function detectSoftwareWebGL(): boolean {
  if (cachedSoftwareGl !== null) return cachedSoftwareGl;
  try {
    const probe = document.createElement('canvas').getContext('webgl2');
    if (!probe) {
      cachedSoftwareGl = true;
      return true;
    }
    const ext = probe.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
    const gpu = String(probe.getParameter(param));
    probe.getExtension('WEBGL_lose_context')?.loseContext();
    cachedSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return cachedSoftwareGl;
  } catch {
    cachedSoftwareGl = true;
    return true;
  }
}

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
  keyOn: boolean;
  keyDimmer: number;
  rimOn: boolean;
  rimDimmer: number;
  windowOn: boolean;
  lampOn: boolean;
  lampDimmer: number;
  negFill: boolean;
  camPos: { x: number; z: number };
  lightPos: { x: number; z: number };
  dataUrl: string;
}

interface ViewfinderStudyProps {
  soundEnabled?: boolean;
}

// Module-scope reusable math & physics helpers (zero GC allocations inside render loop)
const _camGoal = new THREE.Vector3();
const _lightGoal = new THREE.Vector3();
const _lookGoal = new THREE.Vector3(0.02, 1.08, -0.2);
const _lookCurrent = new THREE.Vector3(0.02, 1.08, -0.2);
const _overviewTarget = new THREE.Vector3(0, 0.88, -0.2);
const _camRigDir = new THREE.Vector3();
const _raycaster = new THREE.Raycaster();
const _pointerNdc = new THREE.Vector2();
const _springOut = { pos: 0, vel: 0 };

function stepSpring(
  pos: number,
  vel: number,
  target: number,
  stiffness: number,
  damping: number,
  dt: number
) {
  const accel = (target - pos) * stiffness - vel * damping;
  const nextVel = vel + accel * dt;
  _springOut.vel = nextVel;
  _springOut.pos = pos + nextVel * dt;
  return _springOut;
}

function triggerHaptic(ms = 8) {
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate(ms);
    } catch {
      // Ignore blocked vibration calls
    }
  }
}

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

function createWoodGrainTexture(baseHex: string, plankHex: string, streaks = 16): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 128, 128);
    for (let i = 0; i < streaks; i++) {
      const y = (i / streaks) * 128;
      ctx.fillStyle = i % 2 === 0 ? plankHex : 'rgba(255,255,255,0.025)';
      ctx.fillRect(0, y, 128, 128 / streaks - 0.8);
      ctx.fillStyle = 'rgba(0,0,0,0.14)';
      ctx.fillRect(0, y + 128 / streaks - 0.8, 128, 0.8);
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
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#928a7f';
    ctx.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 180; i++) {
      const x = (i * 53) % 128;
      const y = (i * 37) % 128;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.032)' : 'rgba(0,0,0,0.025)';
      ctx.fillRect(x, y, 2, 2);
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
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#62594e';
    ctx.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y += 3) {
      ctx.fillStyle = y % 6 === 0 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.06)';
      ctx.fillRect(0, y, 128, 1.5);
    }
    ctx.strokeStyle = 'rgba(235, 224, 206, 0.28)';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(5, 5, 118, 118);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWovenFabricTexture(
  baseHex: string,
  threadHex: string,
  repeatX = 3,
  repeatY = 3
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = threadHex;
    ctx.lineWidth = 1;
    for (let i = -128; i < 256; i += 5) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + 128, 128);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  return tex;
}

function createSkinMicroTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 96;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 96);
    grad.addColorStop(0, '#dfa785');
    grad.addColorStop(0.5, '#d69976');
    grad.addColorStop(1, '#c98a67');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 96, 96);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createHairStrandTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 96;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#2d231e';
    ctx.fillRect(0, 0, 96, 96);
    for (let x = 0; x < 96; x += 3) {
      ctx.fillStyle = x % 6 === 0 ? 'rgba(116, 92, 74, 0.22)' : 'rgba(12, 9, 8, 0.24)';
      ctx.fillRect(x, 0, 1.5, 96);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

function createFastStudioEnvDataTexture(): THREE.DataTexture {
  const w = 32;
  const h = 16;
  const data = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    const v = y / (h - 1);
    for (let x = 0; x < w; x++) {
      const u = x / (w - 1);
      const skyMix = Math.max(0, 1 - Math.abs(v - 0.72) * 2.4);
      const warmLobe = Math.exp(-Math.pow((u - 0.25) / 0.18, 2) - Math.pow((v - 0.65) / 0.22, 2));
      const coolLobe = Math.exp(-Math.pow((u - 0.75) / 0.2, 2) - Math.pow((v - 0.62) / 0.22, 2));
      const idx = (y * w + x) * 4;
      data[idx] = Math.min(255, Math.round(58 + skyMix * 36 + warmLobe * 105 + coolLobe * 42));
      data[idx + 1] = Math.min(255, Math.round(56 + skyMix * 34 + warmLobe * 78 + coolLobe * 64));
      data[idx + 2] = Math.min(255, Math.round(54 + skyMix * 38 + warmLobe * 45 + coolLobe * 98));
      data[idx + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(data, w, h, THREE.RGBAFormat);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createCinemaPosterTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 160;
  canvas.height = 112;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#ddd4c4';
    ctx.fillRect(0, 0, 160, 112);
    const sky = ctx.createLinearGradient(0, 12, 0, 88);
    sky.addColorStop(0, '#1e2836');
    sky.addColorStop(0.55, '#b65c36');
    sky.addColorStop(1, '#e8a65a');
    ctx.fillStyle = sky;
    ctx.fillRect(14, 14, 132, 74);
    ctx.fillStyle = '#181412';
    ctx.beginPath();
    ctx.moveTo(14, 88);
    ctx.lineTo(54, 62);
    ctx.lineTo(94, 74);
    ctx.lineTo(146, 56);
    ctx.lineTo(146, 88);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,222,165,0.8)';
    ctx.beginPath();
    ctx.arc(106, 46, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2d2823';
    ctx.fillRect(14, 94, 48, 3);
    ctx.fillStyle = 'rgba(45,40,35,0.45)';
    ctx.fillRect(14, 100, 76, 2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createLaptopScreenTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 192;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#12151a';
    ctx.fillRect(0, 0, 192, 128);
    // Widescreen preview monitor
    const frameGrad = ctx.createLinearGradient(16, 12, 176, 70);
    frameGrad.addColorStop(0, '#1f3246');
    frameGrad.addColorStop(0.6, '#965c34');
    frameGrad.addColorStop(1, '#e0a25a');
    ctx.fillStyle = frameGrad;
    ctx.fillRect(16, 12, 160, 62);
    // Scope / parade bars
    ctx.fillStyle = '#1b2028';
    ctx.fillRect(16, 80, 56, 36);
    ctx.fillStyle = '#e26c52';
    ctx.fillRect(22, 96, 6, 14);
    ctx.fillStyle = '#6ec47e';
    ctx.fillRect(36, 90, 6, 20);
    ctx.fillStyle = '#5da4df';
    ctx.fillRect(50, 94, 6, 16);
    // NLE timeline tracks
    ctx.fillStyle = '#1b2028';
    ctx.fillRect(78, 80, 98, 36);
    ctx.fillStyle = '#4e7da6';
    ctx.fillRect(82, 85, 42, 7);
    ctx.fillStyle = '#b4743e';
    ctx.fillRect(126, 85, 46, 7);
    ctx.fillStyle = '#4c8e64';
    ctx.fillRect(82, 96, 84, 6);
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(118, 80);
    ctx.lineTo(118, 116);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createClapperTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#171615';
    ctx.fillRect(0, 0, 128, 96);
    // Top chevron clapper bar
    for (let x = -20; x < 140; x += 24) {
      ctx.fillStyle = '#ebe6dc';
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 12, 0);
      ctx.lineTo(x + 4, 18);
      ctx.lineTo(x - 8, 18);
      ctx.closePath();
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(235,230,220,0.45)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(8, 26, 112, 62);
    ctx.beginPath();
    ctx.moveTo(8, 46);
    ctx.lineTo(120, 46);
    ctx.moveTo(8, 66);
    ctx.lineTo(120, 66);
    ctx.moveTo(64, 46);
    ctx.lineTo(64, 88);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createTaperedTubeGeometry(
  curve: THREE.Curve<THREE.Vector3>,
  tubularSegments: number,
  radialSegments: number,
  radiusFn: (t: number, theta: number) => number
): THREE.BufferGeometry {
  const pts = curve.getSpacedPoints(tubularSegments);
  const tangents: THREE.Vector3[] = [];
  for (let i = 0; i <= tubularSegments; i++) {
    const prev = pts[Math.max(0, i - 1)];
    const next = pts[Math.min(tubularSegments, i + 1)];
    tangents.push(new THREE.Vector3().subVectors(next, prev).normalize());
  }

  const normals: THREE.Vector3[] = [];
  const binormals: THREE.Vector3[] = [];
  const ref = Math.abs(tangents[0].y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
  const n0 = new THREE.Vector3().crossVectors(tangents[0], ref).normalize();
  normals.push(n0);
  binormals.push(new THREE.Vector3().crossVectors(tangents[0], n0).normalize());

  const stepQuat = new THREE.Quaternion();
  for (let i = 1; i <= tubularSegments; i++) {
    stepQuat.setFromUnitVectors(tangents[i - 1], tangents[i]);
    const ni = normals[i - 1].clone().applyQuaternion(stepQuat);
    ni.addScaledVector(tangents[i], -ni.dot(tangents[i])).normalize();
    normals.push(ni);
    binormals.push(new THREE.Vector3().crossVectors(tangents[i], ni).normalize());
  }

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= tubularSegments; i++) {
    const t = i / tubularSegments;
    const p = pts[i];
    const n = normals[i];
    const b = binormals[i];
    for (let j = 0; j <= radialSegments; j++) {
      const v = j / radialSegments;
      const theta = v * Math.PI * 2;
      const r = radiusFn(t, theta);
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);
      positions.push(
        p.x + r * (cosT * n.x + sinT * b.x),
        p.y + r * (cosT * n.y + sinT * b.y),
        p.z + r * (cosT * n.z + sinT * b.z)
      );
      uvs.push(v, t);
    }
  }

  const stride = radialSegments + 1;
  for (let i = 0; i < tubularSegments; i++) {
    for (let j = 0; j < radialSegments; j++) {
      const a = i * stride + j;
      const b = a + 1;
      const c = (i + 1) * stride + j;
      const d = c + 1;
      indices.push(a, b, c);
      indices.push(c, b, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function createSculptedTorsoGeometry(): THREE.BufferGeometry {
  const slices = [
    { y: 0.485, rx: 0.025, rz: 0.02, cz: 0.028 },
    { y: 0.505, rx: 0.146, rz: 0.106, cz: 0.026 },
    { y: 0.565, rx: 0.166, rz: 0.118, cz: 0.020 },
    { y: 0.66, rx: 0.148, rz: 0.102, cz: 0.008 },
    { y: 0.76, rx: 0.156, rz: 0.108, cz: -0.005 },
    { y: 0.87, rx: 0.180, rz: 0.116, cz: -0.018 },
    { y: 0.96, rx: 0.194, rz: 0.116, cz: -0.030 },
    { y: 1.025, rx: 0.186, rz: 0.095, cz: -0.036 },
    { y: 1.07, rx: 0.104, rz: 0.072, cz: -0.044 },
    { y: 1.105, rx: 0.056, rz: 0.054, cz: -0.050 },
    { y: 1.11, rx: 0.012, rz: 0.012, cz: -0.050 },
  ];

  const radialSegs = 30;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i < slices.length; i++) {
    const s = slices[i];
    const v = i / (slices.length - 1);
    const chestWeight = Math.max(0, 1 - Math.abs(s.y - 0.92) / 0.14);
    for (let j = 0; j <= radialSegs; j++) {
      const u = j / radialSegs;
      const theta = u * Math.PI * 2;
      const c = Math.cos(theta);
      const sn = Math.sin(theta);
      const sqC = Math.sign(c) * Math.pow(Math.abs(c), 0.9);
      const sqS = Math.sign(sn) * Math.pow(Math.abs(sn), 0.9);

      // Subtle pectoral fullness on front (-Z) and natural spinal hollow on back (+Z)
      const frontFactor = Math.max(0, -sn);
      const pecRelief = chestWeight * frontFactor * Math.pow(Math.abs(c), 0.55) * 0.012;
      const spineDip = chestWeight * Math.max(0, sn) * Math.exp(-c * c * 10) * 0.009;

      const x = s.rx * sqC;
      const z = s.cz + s.rz * sqS - pecRelief - spineDip;
      positions.push(x, s.y, z);
      uvs.push(u, v);
    }
  }

  const stride = radialSegs + 1;
  for (let i = 0; i < slices.length - 1; i++) {
    for (let j = 0; j < radialSegs; j++) {
      const a = i * stride + j;
      const b = a + 1;
      const c = (i + 1) * stride + j;
      const d = c + 1;
      indices.push(a, c, b);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function createSculptedHeadGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.102, 40, 30);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    // Overall anatomical skull proportions (-Z is face forward)
    x *= 0.84;
    y *= 1.18;
    z *= 1.04;

    // Slightly fuller upper cranium / occipital back, tapered chin & jaw below cheekbones
    if (y > 0.02) {
      const topT = Math.min(1, (y - 0.02) / 0.09);
      x *= 1 + 0.04 * Math.sin(topT * Math.PI);
    }
    if (y < -0.01) {
      const jawT = Math.min(1, (-y - 0.01) / 0.11);
      x *= 1 - 0.42 * Math.pow(jawT, 1.35);
      // Taper back of jaw upward cleanly toward neck
      if (z > 0.005) {
        z *= 1 - 0.48 * jawT;
      } else {
        // Project chin subtly forward along -Z
        z -= 0.012 * Math.sin(jawT * Math.PI * 0.85) * Math.max(0, 1 - Math.abs(x) / 0.065);
      }
    }

    // Mandible / jaw corner definition
    const jawAngle =
      Math.exp(-Math.pow((Math.abs(x) - 0.056) / 0.018, 2)) *
      Math.exp(-Math.pow((y + 0.058) / 0.022, 2)) *
      Math.exp(-Math.pow((z + 0.018) / 0.028, 2));
    x += Math.sign(x) * jawAngle * 0.007;

    // Brow ridge & eye orbital socket recesses (-Z front)
    if (z < -0.03) {
      const browRidge =
        Math.exp(-Math.pow((y - 0.028) / 0.013, 2)) *
        Math.exp(-Math.pow(x / 0.056, 2));
      z -= browRidge * 0.007;

      const leftOrbit =
        Math.exp(-Math.pow((x + 0.03) / 0.016, 2)) *
        Math.exp(-Math.pow((y - 0.01) / 0.013, 2));
      const rightOrbit =
        Math.exp(-Math.pow((x - 0.03) / 0.016, 2)) *
        Math.exp(-Math.pow((y - 0.01) / 0.013, 2));
      z += (leftOrbit + rightOrbit) * 0.009;

      // Cheekbone (zygomatic) prominence
      const cheek =
        Math.exp(-Math.pow((Math.abs(x) - 0.044) / 0.02, 2)) *
        Math.exp(-Math.pow((y + 0.008) / 0.018, 2));
      z -= cheek * 0.006;
      x += Math.sign(x) * cheek * 0.004;

      // Subtle chin mound
      const chin =
        Math.exp(-Math.pow(x / 0.022, 2)) *
        Math.exp(-Math.pow((y + 0.092) / 0.018, 2));
      z -= chin * 0.009;
    }

    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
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
  const [keyOn, setKeyOn] = useState<boolean>(true);
  const [keyDimmer, setKeyDimmer] = useState<number>(1);
  const [rimOn, setRimOn] = useState<boolean>(true);
  const [rimDimmer, setRimDimmer] = useState<number>(0.85);
  const [windowOn, setWindowOn] = useState<boolean>(true);
  const [lampOn, setLampOn] = useState<boolean>(true);
  const [lampDimmer, setLampDimmer] = useState<number>(0.85);
  const [negFill, setNegFill] = useState<boolean>(false);
  const [sceneReady, setSceneReady] = useState<boolean>(false);
  const [contextEpoch, setContextEpoch] = useState<number>(0);
  const [dollyMode, setDollyMode] = useState<DollyMode>('static');
  const [viewportDragMode, setViewportDragMode] = useState<TouchDragMode>('orbit');
  const [reticle, setReticle] = useState<ReticleMode>('thirds');
  const [viewMode, setViewMode] = useState<ViewMode>('lens');
  const [camPos, setCamPos] = useState<{ x: number; z: number }>({ x: 1.85, z: 2.15 });
  const [lightPos, setLightPos] = useState<{ x: number; z: number }>({ x: -2.35, z: -1.35 });
  const [draggingHandle, setDraggingHandle] = useState<'camera' | 'light' | null>(null);
  const [shutterFlash, setShutterFlash] = useState(false);
  const [tapHint, setTapHint] = useState<string | null>(null);
  const [shots, setShots] = useState<StoryboardShot[]>([]);
  const [shotCounter, setShotCounter] = useState(1);
  const [animaticPlaying, setAnimaticPlaying] = useState(false);
  const [animaticIdx, setAnimaticIdx] = useState<number | null>(null);

  const orbitDragRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    lastX: number;
    lastY: number;
    lastTs: number;
    moved: boolean;
  }>({ active: false, startX: 0, startY: 0, lastX: 0, lastY: 0, lastTs: 0, moved: false });
  const orbitDeltaRef = useRef<{ dx: number; dy: number }>({ dx: 0, dy: 0 });
  const orbitRafRef = useRef<number | null>(null);
  const orbitAngularVelRef = useRef<number>(0);
  const floorplanPendingRef = useRef<{ x: number; y: number; handle: 'camera' | 'light' } | null>(null);
  const floorplanRafRef = useRef<number | null>(null);
  const lastNonZeroDimmerRef = useRef<{ key: number; rim: number; lamp: number }>({
    key: 1,
    rim: 0.85,
    lamp: 0.85,
  });
  const dollyPhaseRef = useRef(0);
  const tapHintTimerRef = useRef<number | null>(null);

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
    keyOn,
    keyDimmer,
    rimOn,
    rimDimmer,
    windowOn,
    lampOn,
    lampDimmer,
    negFill,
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
    keyOn,
    keyDimmer,
    rimOn,
    rimDimmer,
    windowOn,
    lampOn,
    lampDimmer,
    negFill,
    dollyMode,
    viewMode,
    camPos,
    lightPos,
  };

  const requestRenderRef = useRef<() => void>(() => {});
  const snapFrameRef = useRef<() => string | null>(() => null);
  const triggerSlateClapRef = useRef<() => void>(() => {});
  const triggerImpulseRef = useRef<(kind: 'lamp' | 'rim' | 'reel') => void>(() => {});
  const raycastTapRef = useRef<(clientX: number, clientY: number) => 'lamp' | 'rim' | 'window' | 'clapper' | 'actor' | null>(() => null);

  const showTapFeedback = useCallback((label: string) => {
    setTapHint(label);
    if (tapHintTimerRef.current !== null) window.clearTimeout(tapHintTimerRef.current);
    tapHintTimerRef.current = window.setTimeout(() => {
      setTapHint(null);
      tapHintTimerRef.current = null;
    }, 1500);
  }, []);

  useEffect(() => {
    return () => {
      if (orbitRafRef.current !== null) window.cancelAnimationFrame(orbitRafRef.current);
      if (floorplanRafRef.current !== null) window.cancelAnimationFrame(floorplanRafRef.current);
      if (tapHintTimerRef.current !== null) window.clearTimeout(tapHintTimerRef.current);
    };
  }, []);

  // Three.js scene setup (deferred 1 frame so 2D floorplan & UI appear instantaneously; supports WebGL context recovery)
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let frameId = 0;
    let initRafId = 0;
    let disposed = false;
    let contextLost = false;
    let isViewportVisible = true;
    let docVisible = typeof document === 'undefined' ? true : !document.hidden;
    let cleanupScene = () => {};

    initRafId = window.requestAnimationFrame(() => {
      if (disposed) return;

      const isSoftwareGl = detectSoftwareWebGL();
      const renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.28;
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.shadowMap.enabled = !isSoftwareGl;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.domElement.className = 'block h-full w-full';
      container.appendChild(renderer.domElement);

      const maxAniso = Math.min(renderer.capabilities.getMaxAnisotropy(), 4);

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(stateRef.current.study.fogColor);
      scene.fog = new THREE.FogExp2(stateRef.current.study.fogColor, 0.012);

      // Fast < 2ms procedural studio environment via tiny 32x16 DataTexture
      const rawEnv = createFastStudioEnvDataTexture();
      const pmrem = new THREE.PMREMGenerator(renderer);
      const envTex = pmrem.fromEquirectangular(rawEnv).texture;
      scene.environment = envTex;
      scene.environmentIntensity = 0.45;
      rawEnv.dispose();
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

    const floorTex = track(createWoodGrainTexture('#624d3b', 'rgba(34,24,15,0.34)', 24));
    floorTex.anisotropy = maxAniso;
    const oakTex = track(createWoodGrainTexture('#a1754c', 'rgba(58,36,18,0.24)', 18));
    oakTex.anisotropy = maxAniso;
    const plasterTex = track(createPlasterTexture());
    plasterTex.anisotropy = maxAniso;
    const rugTex = track(createWovenRugTexture());
    rugTex.anisotropy = maxAniso;

    const floorMat = track(
      new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.68, metalness: 0.04 })
    );
    const wallMat = track(
      new THREE.MeshStandardMaterial({ map: plasterTex, roughness: 0.88, metalness: 0.02 })
    );
    const darkTrimMat = track(
      new THREE.MeshStandardMaterial({ color: 0x2c2824, roughness: 0.42, metalness: 0.25 })
    );
    const rugMat = track(
      new THREE.MeshStandardMaterial({ map: rugTex, roughness: 0.92, metalness: 0.0 })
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

    const gridHelper = new THREE.GridHelper(6.6, 11, 0x73695c, 0x564e44);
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

    const artFrame = new THREE.Mesh(track(new THREE.BoxGeometry(1.16, 0.82, 0.04)), darkTrimMat);
    artFrame.position.set(1.25, 1.74, -ROOM_D / 2 + 0.1);
    artFrame.castShadow = true;
    scene.add(artFrame);

    const posterTex = track(createCinemaPosterTexture());
    posterTex.anisotropy = maxAniso;
    const artCanvasMat = track(
      new THREE.MeshStandardMaterial({
        map: posterTex,
        roughness: 0.78,
        metalness: 0.02,
      })
    );
    const artInner = new THREE.Mesh(track(new THREE.BoxGeometry(1.02, 0.7, 0.046)), artCanvasMat);
    artInner.position.set(1.25, 1.74, -ROOM_D / 2 + 0.105);
    scene.add(artInner);

    // Gaffer Spike Tape "T" Mark on Studio Rug
    const tapeMat = track(new THREE.MeshStandardMaterial({ color: 0xddd4c0, roughness: 0.7 }));
    const spikeLong = new THREE.Mesh(track(new THREE.BoxGeometry(0.024, 0.004, 0.14)), tapeMat);
    spikeLong.position.set(TALENT_X, 0.011, TALENT_Z + 0.42);
    scene.add(spikeLong);
    const spikeCross = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.004, 0.024)), tapeMat);
    spikeCross.position.set(TALENT_X, 0.011, TALENT_Z + 0.35);
    scene.add(spikeCross);

    // Background Studio Bookshelf + Film Reel (Back-Right Corner)
    const shelfGroup = new THREE.Group();
    shelfGroup.position.set(2.38, 0, -2.56);
    const shelfWoodMat = track(new THREE.MeshStandardMaterial({ color: 0x3b2a1d, roughness: 0.65 }));
    [-0.4, 0.4].forEach((sx) => {
      const upright = new THREE.Mesh(track(new THREE.BoxGeometry(0.04, 1.48, 0.32)), shelfWoodMat);
      upright.position.set(sx, 0.74, 0);
      upright.castShadow = true;
      shelfGroup.add(upright);
    });
    [0.14, 0.62, 1.1, 1.46].forEach((sy) => {
      const board = new THREE.Mesh(track(new THREE.BoxGeometry(0.84, 0.032, 0.32)), shelfWoodMat);
      board.position.set(0, sy, 0);
      board.castShadow = true;
      board.receiveShadow = true;
      shelfGroup.add(board);
    });
    [
      { x: -0.26, y: 0.78, h: 0.28, c: 0x8d4a34 },
      { x: -0.2, y: 0.77, h: 0.26, c: 0x2d485a },
      { x: -0.14, y: 0.79, h: 0.3, c: 0xd4c8b4 },
      { x: -0.07, y: 0.76, h: 0.24, c: 0x4b5340 },
      { x: 0.14, y: 1.24, h: 0.26, c: 0x745842 },
      { x: 0.2, y: 1.26, h: 0.29, c: 0x243342 },
      { x: 0.26, y: 1.23, h: 0.24, c: 0x9c7244 },
    ].forEach((bk) => {
      const book = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.048, bk.h, 0.2)),
        track(new THREE.MeshStandardMaterial({ color: bk.c, roughness: 0.78 }))
      );
      book.position.set(bk.x, bk.y, 0.01);
      book.castShadow = true;
      shelfGroup.add(book);
    });
    const reelMat = track(new THREE.MeshStandardMaterial({ color: 0x8a8c90, roughness: 0.35, metalness: 0.72 }));
    const filmReel = new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.14, 0.035, 18)), reelMat);
    filmReel.position.set(-0.18, 1.61, 0.02);
    filmReel.rotation.x = Math.PI / 2;
    filmReel.rotation.z = 0.24;
    filmReel.castShadow = true;
    shelfGroup.add(filmReel);
    scene.add(shelfGroup);

    // Corner Studio Plant Near the Window (catches window rim light)
    const plantGroup = new THREE.Group();
    plantGroup.position.set(-2.55, 0, -2.42);
    const potMat = track(new THREE.MeshStandardMaterial({ color: 0x6f4e3c, roughness: 0.85 }));
    const plantPot = new THREE.Mesh(track(new THREE.CylinderGeometry(0.17, 0.13, 0.32, 16)), potMat);
    plantPot.position.y = 0.16;
    plantPot.castShadow = true;
    plantGroup.add(plantPot);
    const leafGroupMeshes: THREE.Mesh[] = [];
    const leafMat = track(new THREE.MeshStandardMaterial({ color: 0x2b4531, roughness: 0.62 }));
    for (let i = 0; i < 6; i++) {
      const ang = (i * Math.PI * 2) / 6;
      const leafStem = new THREE.Mesh(track(new THREE.CylinderGeometry(0.01, 0.014, 0.42 + (i % 2) * 0.12, 6)), leafMat);
      leafStem.position.set(Math.sin(ang) * 0.08, 0.46, Math.cos(ang) * 0.08);
      leafStem.rotation.z = -Math.sin(ang) * 0.34;
      leafStem.rotation.x = Math.cos(ang) * 0.34;
      plantGroup.add(leafStem);
      const leaf = new THREE.Mesh(track(new THREE.SphereGeometry(0.095, 10, 8)), leafMat);
      leaf.scale.set(1.2, 0.18, 1.75);
      leaf.position.set(Math.sin(ang) * 0.2, 0.64 + (i % 2) * 0.08, Math.cos(ang) * 0.2);
      leaf.rotation.y = ang;
      leaf.rotation.x = 0.45;
      leaf.castShadow = true;
      leaf.userData.baseRotX = 0.45;
      leaf.userData.phase = i * 1.05;
      leafGroupMeshes.push(leaf);
      plantGroup.add(leaf);
    }
    scene.add(plantGroup);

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

    const slatMeshes: THREE.Mesh[] = [];
    const slatGeo = track(new THREE.BoxGeometry(0.06, 0.03, 1.56));
    const initialBlindRot = stateRef.current.windowOn ? 0.2 : 1.08;
    for (let i = 0; i < 6; i++) {
      const slat = new THREE.Mesh(slatGeo, darkTrimMat);
      slat.position.set(-ROOM_W / 2 + 0.02, 1.05 + i * 0.26, 0);
      slat.rotation.z = initialBlindRot;
      slat.castShadow = true;
      slat.userData.interactiveType = 'window';
      slatMeshes.push(slat);
      scene.add(slat);
    }

    // Generous Invisible Raycast Hit Plane Across Window Frame for Easy Mobile Tap
    const windowHitMat = track(new THREE.MeshBasicMaterial({ visible: false }));
    const windowHitPlane = new THREE.Mesh(track(new THREE.PlaneGeometry(1.6, 1.65)), windowHitMat);
    windowHitPlane.rotation.y = Math.PI / 2;
    windowHitPlane.position.set(-ROOM_W / 2 + 0.08, 1.72, 0);
    windowHitPlane.userData.interactiveType = 'window';
    scene.add(windowHitPlane);

    // Subtle Window Light Shaft through Venetian Blinds (visible when Window On)
    const windowBeamMat = track(
      new THREE.MeshBasicMaterial({
        color: stateRef.current.study.cityWindowColor,
        transparent: true,
        opacity: 0.042,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    const windowBeam = new THREE.Mesh(track(new THREE.ConeGeometry(1.15, 3.6, 16, 1, true)), windowBeamMat);
    windowBeam.position.set(-1.6, 1.28, 0);
    windowBeam.rotation.z = Math.PI / 2 - 0.34;
    scene.add(windowBeam);

    // Exterior Apartment Building Across the Street
    const buildingMat = track(new THREE.MeshStandardMaterial({ color: 0x1d222b, roughness: 0.9 }));
    const cityWindowMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x262930,
        emissive: stateRef.current.study.cityWindowColor,
        emissiveIntensity: 1.9,
        roughness: 0.25,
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

    // Desk, Laptop (with NLE Grading UI), Clapperboard, 35mm Prime Lens, Script & Brass Lamp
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

    const laptopTex = track(createLaptopScreenTexture());
    laptopTex.anisotropy = maxAniso;
    const laptopScreenMat = track(
      new THREE.MeshStandardMaterial({
        map: laptopTex,
        emissiveMap: laptopTex,
        emissive: 0xffffff,
        emissiveIntensity: 0.9,
        roughness: 0.22,
        metalness: 0.2,
      })
    );
    const laptopLid = new THREE.Mesh(track(new THREE.BoxGeometry(0.36, 0.23, 0.012)), laptopScreenMat);
    laptopLid.position.set(0, 0.91, -0.04);
    laptopLid.rotation.x = -0.22;
    deskGroup.add(laptopLid);

    const paperMat = track(new THREE.MeshStandardMaterial({ color: 0xe6dfd1, roughness: 0.85 }));
    const scriptPad = new THREE.Mesh(track(new THREE.BoxGeometry(0.2, 0.016, 0.26)), paperMat);
    scriptPad.position.set(0.39, 0.798, 0.08);
    scriptPad.rotation.y = 0.22;
    deskGroup.add(scriptPad);

    const pen = new THREE.Mesh(track(new THREE.CylinderGeometry(0.005, 0.005, 0.14, 8)), darkTrimMat);
    pen.rotation.z = Math.PI / 2;
    pen.rotation.y = 0.55;
    pen.position.set(0.41, 0.812, 0.09);
    deskGroup.add(pen);

    // Clapperboard Production Slate + Physical Hinged Clap Stick on Right Side of Desk
    const clapperTex = track(createClapperTexture());
    const clapperMat = track(new THREE.MeshStandardMaterial({ map: clapperTex, roughness: 0.55 }));
    const slateGroup = new THREE.Group();
    slateGroup.position.set(0.58, 0.798, 0.16);
    slateGroup.rotation.y = -0.34;

    const slate = new THREE.Mesh(track(new THREE.BoxGeometry(0.22, 0.014, 0.17)), clapperMat);
    slate.castShadow = true;
    slate.userData.interactiveType = 'clapper';
    slateGroup.add(slate);

    const slateArmPivot = new THREE.Group();
    slateArmPivot.position.set(0, 0.012, -0.085);
    slateArmPivot.rotation.x = -0.04;
    const slateArm = new THREE.Mesh(track(new THREE.BoxGeometry(0.22, 0.012, 0.02)), clapperMat);
    slateArm.position.set(0, 0, 0.01);
    slateArm.castShadow = true;
    slateArm.userData.interactiveType = 'clapper';
    slateArmPivot.add(slateArm);
    slateGroup.add(slateArmPivot);
    deskGroup.add(slateGroup);

    // Spare 35mm Cinema Prime Lens on Desk
    const spareLens = new THREE.Mesh(track(new THREE.CylinderGeometry(0.042, 0.04, 0.08, 16)), darkTrimMat);
    spareLens.position.set(-0.34, 0.83, 0.14);
    spareLens.castShadow = true;
    deskGroup.add(spareLens);
    const spareGlass = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.032, 0.032, 0.006, 14)),
      track(new THREE.MeshStandardMaterial({ color: 0x679ec9, roughness: 0.12, metalness: 0.4 }))
    );
    spareGlass.position.set(-0.34, 0.871, 0.14);
    deskGroup.add(spareGlass);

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
    lampBase.userData.interactiveType = 'lamp';
    deskGroup.add(lampBase);

    const lampStem = new THREE.Mesh(track(new THREE.CylinderGeometry(0.014, 0.014, 0.34, 10)), brassMat);
    lampStem.position.set(-0.56, 0.97, -0.14);
    lampStem.userData.interactiveType = 'lamp';
    deskGroup.add(lampStem);

    // Pivot-mounted Brass Shade + Bulb so toggling or tapping imparts real physical pendulum wobble
    const lampShadePivot = new THREE.Group();
    lampShadePivot.position.set(-0.5, 1.13, -0.11);
    lampShadePivot.rotation.z = -0.35;

    const lampShade = new THREE.Mesh(
      track(new THREE.ConeGeometry(0.12, 0.14, 18, 1, true)),
      brassMat
    );
    lampShade.material.side = THREE.DoubleSide;
    lampShade.userData.interactiveType = 'lamp';
    lampShadePivot.add(lampShade);

    const bulbMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xfff3d4,
        emissive: 0xffc66e,
        emissiveIntensity: 1.9,
      })
    );
    const lampBulb = new THREE.Mesh(track(new THREE.SphereGeometry(0.036, 12, 12)), bulbMat);
    lampBulb.position.set(0, -0.04, 0);
    lampBulb.userData.interactiveType = 'lamp';
    lampShadePivot.add(lampBulb);
    deskGroup.add(lampShadePivot);

    scene.add(deskGroup);

    // Seated Filmmaker Figure + Ergonomic Studio Swivel Chair
    const skinTex = track(createSkinMicroTexture());
    skinTex.anisotropy = maxAniso;
    const jacketTex = track(createWovenFabricTexture('#5a6f7f', 'rgba(255,255,255,0.05)', 4, 4));
    jacketTex.anisotropy = maxAniso;
    const trouserTex = track(createWovenFabricTexture('#343c47', 'rgba(255,255,255,0.035)', 3, 4));
    trouserTex.anisotropy = maxAniso;
    const hairTex = track(createHairStrandTexture());
    hairTex.anisotropy = maxAniso;

    const skinMat = track(
      new THREE.MeshStandardMaterial({
        map: skinTex,
        roughness: 0.54,
        metalness: 0.02,
      })
    );
    const eyelidMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xc28a6c,
        roughness: 0.58,
        metalness: 0.02,
      })
    );
    const lipMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xa8695b,
        roughness: 0.44,
        metalness: 0.02,
      })
    );
    const hairMat = track(
      new THREE.MeshStandardMaterial({
        map: hairTex,
        roughness: 0.72,
        metalness: 0.04,
      })
    );
    const jacketMat = track(
      new THREE.MeshStandardMaterial({
        map: jacketTex,
        roughness: 0.78,
        metalness: 0.04,
      })
    );
    const teeMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xeee5d8,
        roughness: 0.85,
        metalness: 0.0,
      })
    );
    const trouserMat = track(
      new THREE.MeshStandardMaterial({
        map: trouserTex,
        roughness: 0.82,
        metalness: 0.04,
      })
    );
    const shoeMat = track(
      new THREE.MeshStandardMaterial({ color: 0x332b26, roughness: 0.48, metalness: 0.06 })
    );
    const soleMat = track(
      new THREE.MeshStandardMaterial({ color: 0xc8bfb2, roughness: 0.78, metalness: 0.02 })
    );
    const eyeScleraMat = track(
      new THREE.MeshStandardMaterial({ color: 0xeeebe4, roughness: 0.24, metalness: 0.0 })
    );
    const eyeIrisMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x2a1f19,
        roughness: 0.12,
        metalness: 0.2,
      })
    );
    const chairLeatherMat = track(
      new THREE.MeshStandardMaterial({ color: 0x2c2724, roughness: 0.58, metalness: 0.06 })
    );
    const chromeMat = track(
      new THREE.MeshStandardMaterial({ color: 0x9b9892, roughness: 0.24, metalness: 0.82 })
    );

    const talentGroup = new THREE.Group();
    talentGroup.position.set(TALENT_X, 0, TALENT_Z);

    // Fixed 5-Star Chair Base + Gas Lift (grounded flush at y = 0)
    const chairBaseGroup = new THREE.Group();
    chairBaseGroup.position.set(0, 0, 0.05);

    const gasLift = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.024, 0.028, 0.35, 14)),
      chromeMat
    );
    gasLift.position.set(0, 0.265, 0);
    gasLift.castShadow = true;
    chairBaseGroup.add(gasLift);

    const centerHub = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.044, 0.05, 0.06, 16)),
      darkTrimMat
    );
    centerHub.position.set(0, 0.1, 0);
    chairBaseGroup.add(centerHub);

    const casterGeo = track(new THREE.CylinderGeometry(0.024, 0.024, 0.022, 14));
    casterGeo.rotateZ(Math.PI / 2);
    for (let i = 0; i < 5; i++) {
      const ang = (i * Math.PI * 2) / 5 + 0.3;
      const sx = Math.sin(ang);
      const sz = Math.cos(ang);
      const spokeCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(sx * 0.03, 0.1, sz * 0.03),
        new THREE.Vector3(sx * 0.15, 0.08, sz * 0.15),
        new THREE.Vector3(sx * 0.26, 0.048, sz * 0.26),
      ]);
      const spoke = new THREE.Mesh(
        track(createTaperedTubeGeometry(spokeCurve, 8, 8, (t) => 0.018 - t * 0.005)),
        darkTrimMat
      );
      chairBaseGroup.add(spoke);

      const caster = new THREE.Mesh(casterGeo, darkTrimMat);
      caster.position.set(sx * 0.26, 0.024, sz * 0.26);
      caster.rotation.y = ang;
      chairBaseGroup.add(caster);
    }
    talentGroup.add(chairBaseGroup);

    // Swivel Upper Seat + Seated Human Figure (rotates together cleanly)
    const actorBody = new THREE.Group();
    actorBody.position.set(0, 0, 0.05);

    // Ergonomic Seat Cushion & Contoured Backrest
    const seatFrame = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.41, 0.032, 0.39)),
      darkTrimMat
    );
    seatFrame.position.set(0, 0.448, 0.01);
    seatFrame.rotation.x = 0.03;
    actorBody.add(seatFrame);

    const seatCushion = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.43, 0.048, 0.41)),
      chairLeatherMat
    );
    seatCushion.position.set(0, 0.476, 0.005);
    seatCushion.rotation.x = 0.03;
    seatCushion.castShadow = true;
    seatCushion.receiveShadow = true;
    actorBody.add(seatCushion);

    const spineCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.445, 0.14),
      new THREE.Vector3(0, 0.46, 0.235),
      new THREE.Vector3(0, 0.68, 0.235),
      new THREE.Vector3(0, 0.88, 0.205),
    ]);
    const chairSpine = new THREE.Mesh(
      track(createTaperedTubeGeometry(spineCurve, 14, 10, () => 0.018)),
      darkTrimMat
    );
    chairSpine.castShadow = true;
    actorBody.add(chairSpine);

    // Curved ergonomic backrest pad wrapping gently around upper back
    const backrestGeo = track(
      new THREE.CylinderGeometry(0.32, 0.32, 0.36, 18, 4, true, -0.58, 1.16)
    );
    const backPad = new THREE.Mesh(backrestGeo, chairLeatherMat);
    backPad.material.side = THREE.DoubleSide;
    backPad.position.set(0, 0.78, -0.105);
    backPad.rotation.x = -0.08;
    backPad.castShadow = true;
    actorBody.add(backPad);

    [-1, 1].forEach((side) => {
      const armCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.21, 0.46, 0.02),
        new THREE.Vector3(side * 0.26, 0.56, 0.01),
        new THREE.Vector3(side * 0.26, 0.65, -0.01),
        new THREE.Vector3(side * 0.26, 0.655, -0.14),
      ]);
      const armRest = new THREE.Mesh(
        track(createTaperedTubeGeometry(armCurve, 14, 10, (t) => (t > 0.6 ? 0.022 : 0.015))),
        darkTrimMat
      );
      armRest.castShadow = true;
      actorBody.add(armRest);
    });

    // Sculpted Torso (Tailored Overshirt + Undershirt V-Neck + Lapels)
    const torsoMesh = new THREE.Mesh(track(createSculptedTorsoGeometry()), jacketMat);
    torsoMesh.castShadow = true;
    torsoMesh.receiveShadow = true;
    actorBody.add(torsoMesh);

    // Warm ecru undershirt visible at collar opening
    const teeChest = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.058, 0.082, 0.14, 16)),
      teeMat
    );
    teeChest.scale.set(0.95, 1, 0.76);
    teeChest.position.set(0, 1.035, -0.068);
    teeChest.rotation.x = 0.26;
    actorBody.add(teeChest);

    // Left & right folded overshirt collar lapels
    [-1, 1].forEach((side) => {
      const collarCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.032, 1.095, -0.015),
        new THREE.Vector3(side * 0.064, 1.09, -0.048),
        new THREE.Vector3(side * 0.056, 1.04, -0.114),
        new THREE.Vector3(side * 0.014, 0.965, -0.132),
      ]);
      const collar = new THREE.Mesh(
        track(createTaperedTubeGeometry(collarCurve, 14, 10, (t) => 0.016 - t * 0.004)),
        jacketMat
      );
      collar.castShadow = true;
      actorBody.add(collar);
    });

    // Subtle front overshirt placket & left chest pocket
    const placket = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.022, 0.36, 0.014)),
      jacketMat
    );
    placket.position.set(0, 0.77, -0.122);
    placket.rotation.x = -0.11;
    actorBody.add(placket);

    const chestPocket = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.082, 0.095, 0.012)),
      jacketMat
    );
    chestPocket.position.set(-0.092, 0.92, -0.138);
    chestPocket.rotation.y = -0.24;
    chestPocket.rotation.x = -0.1;
    actorBody.add(chestPocket);

    // Neck & Sculpted Realistic Head, Face & Hair
    const neckCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 1.075, -0.046),
      new THREE.Vector3(0, 1.135, -0.056),
      new THREE.Vector3(0, 1.195, -0.066),
    ]);
    const neckMesh = new THREE.Mesh(
      track(createTaperedTubeGeometry(neckCurve, 10, 18, (t) => 0.054 - t * 0.007)),
      skinMat
    );
    neckMesh.castShadow = true;
    actorBody.add(neckMesh);

    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.248, -0.068);
    headGroup.rotation.x = 0.11;

    const headMesh = new THREE.Mesh(track(createSculptedHeadGeometry()), skinMat);
    headMesh.castShadow = true;
    headMesh.receiveShadow = true;
    headGroup.add(headMesh);

    // Sculpted Nose (bridge + rounded tip + subtle nostril wings)
    const noseBridge = new THREE.Mesh(
      track(new THREE.CapsuleGeometry(0.0082, 0.028, 6, 10)),
      skinMat
    );
    noseBridge.position.set(0, -0.002, -0.108);
    noseBridge.rotation.x = -0.26;
    noseBridge.castShadow = true;
    headGroup.add(noseBridge);

    const noseTip = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.0105, 12, 10)),
      skinMat
    );
    noseTip.scale.set(1.0, 0.84, 1.05);
    noseTip.position.set(0, -0.019, -0.116);
    noseTip.castShadow = true;
    headGroup.add(noseTip);

    [-1, 1].forEach((side) => {
      const nostril = new THREE.Mesh(
        track(new THREE.SphereGeometry(0.0062, 8, 8)),
        skinMat
      );
      nostril.position.set(side * 0.0082, -0.022, -0.109);
      headGroup.add(nostril);
    });

    // Subtle contoured upper & lower lips
    const upperLip = new THREE.Mesh(
      track(new THREE.CapsuleGeometry(0.0044, 0.02, 4, 8)),
      lipMat
    );
    upperLip.rotation.z = Math.PI / 2;
    upperLip.position.set(0, -0.044, -0.1);
    headGroup.add(upperLip);

    const lowerLip = new THREE.Mesh(
      track(new THREE.CapsuleGeometry(0.0048, 0.016, 4, 8)),
      lipMat
    );
    lowerLip.rotation.z = Math.PI / 2;
    lowerLip.position.set(0, -0.052, -0.098);
    headGroup.add(lowerLip);

    // Eyes, Eyelids, Eyebrows & Ears
    [-1, 1].forEach((side) => {
      const sclera = new THREE.Mesh(
        track(new THREE.SphereGeometry(0.011, 12, 10)),
        eyeScleraMat
      );
      sclera.scale.set(1.1, 0.72, 0.75);
      sclera.position.set(side * 0.03, 0.011, -0.086);
      headGroup.add(sclera);

      const iris = new THREE.Mesh(
        track(new THREE.SphereGeometry(0.0062, 12, 10)),
        eyeIrisMat
      );
      iris.position.set(side * 0.03, 0.01, -0.092);
      headGroup.add(iris);

      const eyelid = new THREE.Mesh(
        track(new THREE.SphereGeometry(0.0118, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.45)),
        eyelidMat
      );
      eyelid.scale.set(1.12, 0.78, 0.85);
      eyelid.position.set(side * 0.03, 0.012, -0.086);
      eyelid.rotation.x = 0.25;
      headGroup.add(eyelid);

      const browCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.012, 0.027, -0.103),
        new THREE.Vector3(side * 0.03, 0.031, -0.101),
        new THREE.Vector3(side * 0.049, 0.025, -0.09),
      ]);
      const brow = new THREE.Mesh(
        track(createTaperedTubeGeometry(browCurve, 8, 6, (t) => 0.0036 - t * 0.0012)),
        hairMat
      );
      headGroup.add(brow);

      // Sculpted ear shell + inner fold
      const ear = new THREE.Mesh(
        track(new THREE.CapsuleGeometry(0.011, 0.022, 6, 10)),
        skinMat
      );
      ear.scale.set(0.55, 1.0, 0.88);
      ear.position.set(side * 0.082, -0.004, 0.004);
      ear.rotation.y = side * 0.24;
      ear.rotation.x = 0.14;
      ear.castShadow = true;
      headGroup.add(ear);
    });

    // Natural Sculpted Hair (Cranial Cap + Back Nape + Tapered Sideburns + Swept Forehead Locks)
    const hairCapGeo = track(new THREE.SphereGeometry(0.107, 32, 24));
    const hairPos = hairCapGeo.attributes.position;
    for (let i = 0; i < hairPos.count; i++) {
      let x = hairPos.getX(i);
      let y = hairPos.getY(i);
      let z = hairPos.getZ(i);
      x *= 0.88;
      y *= 1.16;
      z *= 1.07;
      // Push front vertices smoothly back above hairline so forehead & face stay clear
      if (z < -0.02 && y < 0.056) {
        const pullBack = Math.min(1, (0.056 - y) / 0.1);
        z += pullBack * 0.068;
      }
      if (y < -0.048 && z > 0) {
        y = -0.048 - (y + 0.048) * 0.2;
      }
      hairPos.setXYZ(i, x, y, z);
    }
    hairCapGeo.computeVertexNormals();
    const hairCap = new THREE.Mesh(hairCapGeo, hairMat);
    hairCap.position.set(0, 0.011, 0.006);
    hairCap.castShadow = true;
    headGroup.add(hairCap);

    // Tapered temple sideburns + soft swept front hair waves
    [-1, 1].forEach((side) => {
      const sideburn = new THREE.Mesh(
        track(new THREE.CapsuleGeometry(0.01, 0.032, 4, 8)),
        hairMat
      );
      sideburn.scale.set(0.45, 1, 0.85);
      sideburn.position.set(side * 0.079, 0.026, -0.016);
      sideburn.rotation.x = -0.15;
      headGroup.add(sideburn);
    });

    [
      { x0: -0.048, x1: -0.008, y0: 0.072, y1: 0.052, z0: -0.068, z1: -0.089, r: 0.018 },
      { x0: -0.02, x1: 0.028, y0: 0.082, y1: 0.056, z0: -0.062, z1: -0.087, r: 0.02 },
      { x0: 0.012, x1: 0.054, y0: 0.076, y1: 0.048, z0: -0.058, z1: -0.078, r: 0.017 },
    ].forEach((lock) => {
      const lockCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(lock.x0, lock.y0, lock.z0),
        new THREE.Vector3((lock.x0 + lock.x1) * 0.5, (lock.y0 + lock.y1) * 0.5 + 0.006, (lock.z0 + lock.z1) * 0.5 - 0.006),
        new THREE.Vector3(lock.x1, lock.y1, lock.z1),
      ]);
      const lockMesh = new THREE.Mesh(
        track(createTaperedTubeGeometry(lockCurve, 10, 8, (t) => lock.r * (1 - t * 0.48))),
        hairMat
      );
      lockMesh.castShadow = true;
      headGroup.add(lockMesh);
    });

    actorBody.add(headGroup);

    // Continuous Anatomically Tapered Arms, Wrists, Hands & Seated Trousers/Shoes
    [-1, 1].forEach((side) => {
      // Shoulder deltoid cap blending seamlessly into torso
      const shoulderCap = new THREE.Mesh(
        track(new THREE.SphereGeometry(0.058, 14, 12)),
        jacketMat
      );
      shoulderCap.scale.set(0.95, 1.05, 0.95);
      shoulderCap.position.set(side * 0.188, 1.0, -0.032);
      shoulderCap.castShadow = true;
      actorBody.add(shoulderCap);

      // Single continuous curved sleeve from shoulder -> bent elbow -> wrist cuff near desk
      const armCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.194, 1.0, -0.032),
        new THREE.Vector3(side * 0.228, 0.885, -0.024),
        new THREE.Vector3(side * 0.232, 0.785, -0.036),
        new THREE.Vector3(side * 0.185, 0.8, -0.175),
        new THREE.Vector3(side * 0.128, 0.826, -0.295),
      ]);
      const sleeve = new THREE.Mesh(
        track(
          createTaperedTubeGeometry(armCurve, 22, 14, (t) => {
            if (t < 0.45) return 0.056 - t * 0.024;
            return 0.045 - (t - 0.45) * 0.018;
          })
        ),
        jacketMat
      );
      sleeve.castShadow = true;
      sleeve.receiveShadow = true;
      actorBody.add(sleeve);

      // Folded jacket cuff
      const cuffRing = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.036, 0.038, 0.024, 14)),
        jacketMat
      );
      cuffRing.position.set(side * 0.126, 0.826, -0.3);
      cuffRing.rotation.x = Math.PI / 2 - 0.16;
      cuffRing.rotation.z = side * 0.34;
      actorBody.add(cuffRing);

      // Subtle watch on left wrist
      if (side === -1) {
        const watch = new THREE.Mesh(
          track(new THREE.CylinderGeometry(0.029, 0.029, 0.014, 14)),
          darkTrimMat
        );
        watch.position.set(side * 0.116, 0.825, -0.322);
        watch.rotation.x = Math.PI / 2 - 0.16;
        watch.rotation.z = side * 0.34;
        actorBody.add(watch);
      }

      // Wrist + Arched Palm + Sculpted Fingers resting cleanly beside laptop keyboard
      const handGroup = new THREE.Group();
      handGroup.position.set(side * 0.106, 0.822, -0.345);
      handGroup.rotation.y = side * 0.28;
      handGroup.rotation.x = 0.08;

      const wrist = new THREE.Mesh(
        track(new THREE.CapsuleGeometry(0.021, 0.024, 4, 10)),
        skinMat
      );
      wrist.rotation.x = Math.PI / 2;
      wrist.position.set(0, 0.002, 0.022);
      handGroup.add(wrist);

      const palm = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.062, 0.02, 0.072)),
        skinMat
      );
      palm.position.set(0, 0, -0.016);
      palm.castShadow = true;
      handGroup.add(palm);

      const thumb = new THREE.Mesh(
        track(new THREE.CapsuleGeometry(0.0072, 0.028, 4, 8)),
        skinMat
      );
      thumb.position.set(-side * 0.032, -0.003, -0.028);
      thumb.rotation.x = Math.PI / 2 + 0.18;
      thumb.rotation.z = side * 0.45;
      handGroup.add(thumb);

      [-0.021, -0.007, 0.007, 0.021].forEach((fx, fIdx) => {
        const len = fIdx === 1 || fIdx === 2 ? 0.044 : fIdx === 0 ? 0.039 : 0.033;
        const finger = new THREE.Mesh(
          track(new THREE.CapsuleGeometry(0.0064, len, 4, 8)),
          skinMat
        );
        finger.position.set(fx * -side, -0.006, -0.064 - (fIdx === 1 || fIdx === 2 ? 0.004 : 0));
        finger.rotation.x = Math.PI / 2 + 0.28;
        finger.castShadow = true;
        handGroup.add(finger);
      });

      actorBody.add(handGroup);

      // Continuous Seated Trouser Leg (Hip -> Thigh -> Knee -> Tapered Calf -> Ankle)
      const legCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.098, 0.528, 0.01),
        new THREE.Vector3(side * 0.118, 0.515, -0.175),
        new THREE.Vector3(side * 0.132, 0.486, -0.328),
        new THREE.Vector3(side * 0.134, 0.305, -0.338),
        new THREE.Vector3(side * 0.134, 0.082, -0.322),
      ]);
      const legMesh = new THREE.Mesh(
        track(
          createTaperedTubeGeometry(legCurve, 26, 16, (t) => {
            if (t < 0.46) return 0.086 - t * 0.056;
            return 0.06 - (t - 0.46) * 0.034;
          })
        ),
        trouserMat
      );
      legMesh.castShadow = true;
      legMesh.receiveShadow = true;
      actorBody.add(legMesh);

      // Ankle + Sculpted Sneaker/Boot grounded flush on y = 0
      const ankle = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.031, 0.029, 0.045, 12)),
        darkTrimMat
      );
      ankle.position.set(side * 0.134, 0.062, -0.322);
      actorBody.add(ankle);

      const shoeGroup = new THREE.Group();
      shoeGroup.position.set(side * 0.136, 0, -0.365);
      shoeGroup.rotation.y = -side * 0.11;

      const sole = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.086, 0.018, 0.228)),
        soleMat
      );
      sole.position.set(0, 0.009, 0);
      sole.castShadow = true;
      shoeGroup.add(sole);

      const shoeUpper = new THREE.Mesh(
        track(new THREE.CapsuleGeometry(0.039, 0.136, 6, 12)),
        shoeMat
      );
      shoeUpper.scale.set(1.04, 0.72, 1);
      shoeUpper.rotation.x = Math.PI / 2;
      shoeUpper.position.set(0, 0.032, 0.004);
      shoeUpper.castShadow = true;
      shoeGroup.add(shoeUpper);

      const heelCup = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.036, 0.039, 0.052, 12)),
        shoeMat
      );
      heelCup.position.set(0, 0.042, 0.054);
      heelCup.castShadow = true;
      shoeGroup.add(heelCup);

      actorBody.add(shoeGroup);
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
      new THREE.MeshStandardMaterial({ color: 0x7cb8e8, roughness: 0.1, metalness: 0.45 })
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

    // Key Light Stand Fixture + Floor Stinger Cable
    const lightStandGroup = new THREE.Group();
    const standPole = new THREE.Mesh(track(new THREE.CylinderGeometry(0.02, 0.025, 2.2, 10)), darkTrimMat);
    standPole.position.set(0, 1.1, 0);
    lightStandGroup.add(standPole);

    const cableRing = new THREE.Mesh(track(new THREE.TorusGeometry(0.18, 0.011, 6, 18)), darkTrimMat);
    cableRing.rotation.x = Math.PI / 2;
    cableRing.position.set(0, 0.014, 0);
    lightStandGroup.add(cableRing);

    const lampHeadPivot = new THREE.Group();
    lampHeadPivot.position.set(0, 2.22, 0);

    const lampHeadGroup = new THREE.Group();

    const lampHead = new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.18, 0.24, 14)), camBodyMat);
    lampHead.rotation.x = Math.PI / 2;
    lampHeadGroup.add(lampHead);

    const initState = stateRef.current;
    const initialKeyColor = KELVIN_MAP[initState.kelvin].color;
    const lampEmitterMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: initialKeyColor,
        emissiveIntensity: initState.keyOn ? Math.max(0.06, 2.2 * initState.keyDimmer) : 0.03,
      })
    );
    const lampLens = new THREE.Mesh(track(new THREE.CircleGeometry(0.13, 16)), lampEmitterMat);
    lampLens.position.set(0, 0, 0.122);
    lampHeadGroup.add(lampLens);

    const beamMat = track(
      new THREE.MeshBasicMaterial({
        color: initialKeyColor,
        transparent: true,
        opacity: initState.keyOn ? 0.075 * initState.keyDimmer : 0,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    const beamCone = new THREE.Mesh(track(new THREE.ConeGeometry(1.1, 3.2, 20, 1, true)), beamMat);
    beamCone.rotation.x = -Math.PI / 2;
    beamCone.position.set(0, 0, 1.72);
    lampHeadGroup.add(beamCone);

    lampHeadPivot.add(lampHeadGroup);
    lightStandGroup.add(lampHeadPivot);
    scene.add(lightStandGroup);

    // Cinema Back Rim LED Tube Stand (visible in frame / back-right corner)
    const rimStandGroup = new THREE.Group();
    rimStandGroup.position.set(RIM_X, 0, RIM_Z);
    const rimPole = new THREE.Mesh(track(new THREE.CylinderGeometry(0.016, 0.02, 1.9, 8)), darkTrimMat);
    rimPole.position.y = 0.95;
    rimPole.userData.interactiveType = 'rim';
    rimStandGroup.add(rimPole);

    const rimTubeMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xffe6c2,
        emissive: initState.study.cityWindowColor,
        emissiveIntensity: initState.rimOn ? Math.max(0.06, 1.85 * initState.rimDimmer) : 0.03,
        roughness: 0.25,
      })
    );
    const rimTube = new THREE.Mesh(track(new THREE.CylinderGeometry(0.022, 0.022, 0.72, 12)), rimTubeMat);
    rimTube.position.set(0, 1.88, 0.04);
    rimTube.rotation.z = 0.55;
    rimTube.userData.interactiveType = 'rim';
    rimStandGroup.add(rimTube);

    const rimBeamMat = track(
      new THREE.MeshBasicMaterial({
        color: initState.study.cityWindowColor,
        transparent: true,
        opacity: initState.rimOn ? 0.068 * initState.rimDimmer : 0,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    const rimBeamCone = new THREE.Mesh(track(new THREE.ConeGeometry(0.82, 2.55, 16, 1, true)), rimBeamMat);
    rimBeamCone.rotation.x = -Math.PI / 2;
    rimBeamCone.position.set(0, 1.88, 1.32);
    rimStandGroup.add(rimBeamCone);
    rimStandGroup.lookAt(TALENT_X, 0, TALENT_Z);
    scene.add(rimStandGroup);

    // Atmospheric Floating Cinema Dust Motes inside Light Beams (1 Draw Call, Zero GC)
    const DUST_COUNT = 52;
    const dustPositions = new Float32Array(DUST_COUNT * 3);
    const dustBase = new Float32Array(DUST_COUNT * 3);
    const dustPhases = new Float32Array(DUST_COUNT);
    for (let i = 0; i < DUST_COUNT; i++) {
      const bx = -2.4 + ((i * 73) % 100) / 100 * 4.5;
      const by = 0.35 + ((i * 41) % 100) / 100 * 2.15;
      const bz = -2.0 + ((i * 89) % 100) / 100 * 3.8;
      dustBase[i * 3] = bx;
      dustBase[i * 3 + 1] = by;
      dustBase[i * 3 + 2] = bz;
      dustPositions[i * 3] = bx;
      dustPositions[i * 3 + 1] = by;
      dustPositions[i * 3 + 2] = bz;
      dustPhases[i] = i * 0.63;
    }
    const dustGeo = track(new THREE.BufferGeometry());
    const dustPosAttr = new THREE.BufferAttribute(dustPositions, 3);
    dustGeo.setAttribute('position', dustPosAttr);
    const dustMat = track(
      new THREE.PointsMaterial({
        color: 0xf7e3c4,
        size: isSoftwareGl ? 0.032 : 0.026,
        transparent: true,
        opacity: 0.25,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    const dustPoints = new THREE.Points(dustGeo, dustMat);
    dustPoints.frustumCulled = false;
    scene.add(dustPoints);

    const raycastTargets: THREE.Object3D[] = [
      lampBase,
      lampStem,
      lampShade,
      lampBulb,
      rimPole,
      rimTube,
      windowHitPlane,
      ...slatMeshes,
      slate,
      slateArm,
      torsoMesh,
      headMesh,
    ];

    // 5-Point Cinematography Lighting Rig (Calibrated So Subject & Every Light Source Read Clearly)
    const hemiLight = new THREE.HemisphereLight(
      initState.study.ambientSky,
      initState.study.ambientGround,
      initState.negFill ? 0.62 : 1.1
    );
    scene.add(hemiLight);

    const keyLight = new THREE.SpotLight(
      initialKeyColor,
      initState.keyOn ? initState.study.keyIntensity * initState.keyDimmer : 0,
      18,
      Math.PI / 4.2,
      0.64,
      1.45
    );
    keyLight.position.set(initState.lightPos.x, 2.25, initState.lightPos.z);
    keyLight.target.position.copy(_lookCurrent);
    keyLight.castShadow = !isSoftwareGl && initState.keyOn && initState.keyDimmer > 0.01;
    keyLight.shadow.mapSize.set(512, 512);
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);
    scene.add(keyLight.target);

    // Hair / Shoulder Rim SpotLight (3-point separation)
    const rimLight = new THREE.SpotLight(
      initState.study.cityWindowColor,
      initState.rimOn ? 38 * initState.rimDimmer : 0,
      11,
      Math.PI / 4.6,
      0.65,
      1.45
    );
    rimLight.position.set(RIM_X, 1.98, RIM_Z);
    rimLight.target.position.set(TALENT_X, 1.18, TALENT_Z);
    scene.add(rimLight);
    scene.add(rimLight.target);

    // Exterior motivated window light
    const windowRimLight = new THREE.DirectionalLight(
      initState.study.cityWindowColor,
      initState.windowOn ? 1.55 : 0
    );
    windowRimLight.position.set(-7.2, 2.8, 0.15);
    windowRimLight.target.position.set(0.6, 0.4, -0.1);
    scene.add(windowRimLight);
    scene.add(windowRimLight.target);

    const fillLight = new THREE.DirectionalLight(
      initState.study.fillColor,
      initState.negFill ? 0.18 : initState.study.fillIntensity
    );
    fillLight.position.set(3.2, 2.4, 2.8);
    scene.add(fillLight);

    const practicalPoint = new THREE.PointLight(
      0xffc66e,
      initState.lampOn ? initState.study.lampIntensity * 0.42 * initState.lampDimmer : 0,
      5.2,
      1.65
    );
    practicalPoint.position.set(-0.48, 1.05, -0.66);
    scene.add(practicalPoint);

    // Coalesced On-Demand + rAF-Throttled Dolly Render Loop + Context Recovery
    let renderBusy = false;
    let renderDirty = false;
    let lastTs = performance.now();
    let lastDrawTs = 0;

    const canRenderNow = () => !disposed && !contextLost && isViewportVisible && docVisible;

    // Second-Order Physics State Variables (Camera Track Spring + Flick Coast + Prop Pendulums)
    const curCamPos = new THREE.Vector3(stateRef.current.camPos.x, initialH, stateRef.current.camPos.z);
    let camVelX = 0;
    let camVelY = 0;
    let camVelZ = 0;
    const curLightPos = new THREE.Vector3(stateRef.current.lightPos.x, 2.25, stateRef.current.lightPos.z);
    let lightVelX = 0;
    let lightVelZ = 0;
    let lampSwayX = 0;
    let lampSwayVelX = 0;
    let lampSwayZ = 0;
    let lampSwayVelZ = 0;
    let curFov = focalToVerticalFov(stateRef.current.focal);
    let curActorRot = facingToRadians(stateRef.current.actorFacing);
    let actorRotVel = 0;
    let headLagYaw = 0;
    let headLagVel = 0;
    let blindAngle = initialBlindRot;
    let blindVel = 0;
    let shadeSwing = 0;
    let shadeSwingVel = 0;
    let rimPoleWobble = 0;
    let rimPoleVel = 0;
    let slateAngle = -0.04;
    let slateVel = 0;
    let reelSpinVel = 0;
    let physicsClock = 0;
    let prevWindowOn = stateRef.current.windowOn;
    let prevLampOn = stateRef.current.lampOn;
    let prevRimOn = stateRef.current.rimOn;

    triggerSlateClapRef.current = () => {
      slateAngle = -0.58;
      slateVel = 8.4;
      requestRender();
    };

    triggerImpulseRef.current = (kind: 'lamp' | 'rim' | 'reel') => {
      if (kind === 'lamp') shadeSwingVel += 2.6;
      else if (kind === 'rim') rimPoleVel += 2.2;
      else reelSpinVel += 4.2;
      requestRender();
    };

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
          if (disposed || contextLost) return;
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
        keyOn: kOn,
        keyDimmer: kDim,
        rimOn: rOn,
        rimDimmer: rDim,
        windowOn: wOn,
        lampOn: lOn,
        lampDimmer: lDim,
        negFill: nFill,
        dollyMode: dm,
        viewMode: vm,
        camPos: cp,
        lightPos: lp,
      } = stateRef.current;

      physicsClock += dt;

      // Trigger natural mechanical impulses when studio fixtures switch states
      if (wOn !== prevWindowOn) {
        prevWindowOn = wOn;
        blindVel += wOn ? -1.4 : 1.4;
      }
      if (lOn !== prevLampOn) {
        prevLampOn = lOn;
        shadeSwingVel += lOn ? 2.4 : -2.0;
      }
      if (rOn !== prevRimOn) {
        prevRimOn = rOn;
        rimPoleVel += rOn ? 1.8 : -1.5;
      }

      // Inertial Flick-to-Coast Camera Orbit Physics when released after swipe
      let activeCamX = cp.x;
      let activeCamZ = cp.z;
      const coastSpeed = Math.abs(orbitAngularVelRef.current);
      const isCoasting = coastSpeed > 0.008 && !orbitDragRef.current.active && vm === 'lens';
      if (isCoasting) {
        const dAng = orbitAngularVelRef.current * dt;
        const rx = cp.x - TALENT_X;
        const rz = cp.z - TALENT_Z;
        const cos = Math.cos(dAng);
        const sin = Math.sin(dAng);
        const nextCam = clampCamOutsideActor(
          TALENT_X + rx * cos - rz * sin,
          TALENT_Z + rx * sin + rz * cos
        );
        // If blocked softly against a room wall, damp angular impulse sharply
        if (Math.hypot(nextCam.x - cp.x, nextCam.z - cp.z) < 0.001) {
          orbitAngularVelRef.current *= 0.25;
        } else {
          stateRef.current.camPos = nextCam;
          activeCamX = nextCam.x;
          activeCamZ = nextCam.z;
        }
        orbitAngularVelRef.current *= Math.exp(-5.4 * dt);
        if (Math.abs(orbitAngularVelRef.current) <= 0.015) {
          orbitAngularVelRef.current = 0;
          setCamPos(nextCam);
        }
      }

      const lightDampRate = 11;
      const keyHex = KELVIN_MAP[kv].color;
      hemiLight.color.setHex(st.ambientSky);
      hemiLight.groundColor.setHex(st.ambientGround);
      const anyActiveSource = kOn || rOn || wOn || lOn;
      const targetHemi = !anyActiveSource ? 0.36 : nFill ? 0.62 : 1.1;
      hemiLight.intensity = THREE.MathUtils.damp(hemiLight.intensity, targetHemi, lightDampRate, dt);

      keyLight.color.setHex(keyHex);
      const targetKey = kOn ? st.keyIntensity * kDim : 0;
      const targetKeyEmit = kOn ? Math.max(0.08, 2.4 * kDim) : 0.03;
      const targetBeamOp = kOn ? (vm === 'overview' ? 0.105 : 0.028) * kDim : 0;
      keyLight.intensity = THREE.MathUtils.damp(keyLight.intensity, targetKey, lightDampRate, dt);
      keyLight.castShadow = !isSoftwareGl && keyLight.intensity > 0.25;
      lampEmitterMat.emissive.setHex(keyHex);
      lampEmitterMat.emissiveIntensity = THREE.MathUtils.damp(
        lampEmitterMat.emissiveIntensity,
        targetKeyEmit,
        lightDampRate,
        dt
      );
      beamMat.color.setHex(keyHex);
      beamMat.opacity = THREE.MathUtils.damp(beamMat.opacity, targetBeamOp, lightDampRate, dt);

      rimLight.color.setHex(st.cityWindowColor);
      const targetRim = rOn ? 38 * rDim : 0;
      const targetRimEmit = rOn ? Math.max(0.08, 2.0 * rDim) : 0.03;
      const targetRimBeamOp = rOn ? 0.072 * rDim : 0;
      rimLight.intensity = THREE.MathUtils.damp(rimLight.intensity, targetRim, lightDampRate, dt);
      rimTubeMat.emissive.setHex(st.cityWindowColor);
      rimTubeMat.emissiveIntensity = THREE.MathUtils.damp(
        rimTubeMat.emissiveIntensity,
        targetRimEmit,
        lightDampRate,
        dt
      );
      rimBeamMat.color.setHex(st.cityWindowColor);
      rimBeamMat.opacity = THREE.MathUtils.damp(rimBeamMat.opacity, targetRimBeamOp, lightDampRate, dt);

      fillLight.color.setHex(st.fillColor);
      const targetFill = !anyActiveSource ? 0.14 : nFill ? 0.18 : st.fillIntensity;
      fillLight.intensity = THREE.MathUtils.damp(fillLight.intensity, targetFill, lightDampRate, dt);

      windowRimLight.color.setHex(st.cityWindowColor);
      const targetWin = wOn ? 1.55 : 0;
      const targetWinBeamOp = wOn ? 0.062 : 0;
      const targetCityEmit = wOn ? 1.9 : 0.12;
      windowRimLight.intensity = THREE.MathUtils.damp(windowRimLight.intensity, targetWin, lightDampRate, dt);
      windowBeamMat.color.setHex(st.cityWindowColor);
      windowBeamMat.opacity = THREE.MathUtils.damp(windowBeamMat.opacity, targetWinBeamOp, lightDampRate, dt);
      cityWindowMat.emissive.setHex(st.cityWindowColor);
      cityWindowMat.emissiveIntensity = THREE.MathUtils.damp(
        cityWindowMat.emissiveIntensity,
        targetCityEmit,
        lightDampRate,
        dt
      );

      const targetLamp = lOn ? st.lampIntensity * 0.42 * lDim : 0;
      const targetBulbEmit = lOn ? Math.max(0.08, 2.2 * lDim) : 0.03;
      practicalPoint.intensity = THREE.MathUtils.damp(
        practicalPoint.intensity,
        targetLamp,
        lightDampRate,
        dt
      );
      bulbMat.emissiveIntensity = THREE.MathUtils.damp(
        bulbMat.emissiveIntensity,
        targetBulbEmit,
        lightDampRate,
        dt
      );

      if (scene.background instanceof THREE.Color) {
        scene.background.setHex(st.fogColor);
      }
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.setHex(st.fogColor);
      }

      // Camera Rig Motion: Static / Dolly Push / Arc / Organic Handheld Physics
      let dollyX = activeCamX;
      let dollyZ = activeCamZ;
      let handheldBobY = 0;
      let handheldSwayX = 0;
      let handheldRoll = 0;
      const dollyActive = dm !== 'static' && vm === 'lens';
      if (dollyActive) {
        dollyPhaseRef.current += dt * (dm === 'handheld' ? 1.35 : 0.65);
        const p = dollyPhaseRef.current;
        if (dm === 'push') {
          const s = 0.5 - 0.5 * Math.cos(p);
          dollyX = activeCamX + (TALENT_X - activeCamX) * s * 0.34;
          dollyZ = activeCamZ + (TALENT_Z - activeCamZ) * s * 0.34;
        } else if (dm === 'arc') {
          const ang = Math.sin(p) * 0.34;
          const rx = activeCamX - TALENT_X;
          const rz = activeCamZ - TALENT_Z;
          const clamped = clampCamOutsideActor(
            TALENT_X + rx * Math.cos(ang) - rz * Math.sin(ang),
            TALENT_Z + rx * Math.sin(ang) + rz * Math.cos(ang)
          );
          dollyX = clamped.x;
          dollyZ = clamped.z;
        } else if (dm === 'handheld') {
          // Multi-harmonic shoulder breathing & gentle weight shift physics
          handheldSwayX = Math.sin(p) * 0.032 + Math.sin(p * 2.17) * 0.014;
          handheldBobY = Math.sin(p * 1.43) * 0.024 + Math.cos(p * 0.72) * 0.014;
          handheldRoll = Math.sin(p * 0.88) * 0.014;
          dollyX = activeCamX + handheldSwayX;
          dollyZ = activeCamZ + Math.cos(p * 0.91) * 0.022;
        }
      }

      const camH = heightPresetToMeters(ch);
      const targetCam =
        vm === 'overview'
          ? _camGoal.set(3.4, 3.6, 4.1)
          : _camGoal.set(dollyX, camH + handheldBobY, dollyZ);
      _lightGoal.set(lp.x, 2.25, lp.z);
      const targetFov = vm === 'overview' ? 46 : focalToVerticalFov(fl);
      const targetLook =
        vm === 'overview'
          ? _lookGoal.copy(_overviewTarget)
          : _lookGoal.set(
              0.02 + handheldSwayX * 0.45,
              coverageLookTargetY(cov) + handheldBobY * 0.55,
              -0.15
            );

      // Second-order mass-spring camera dolly/track solver (zero GC)
      const camStiffness = 122;
      const camDamping = 20;
      const sx = stepSpring(curCamPos.x, camVelX, targetCam.x, camStiffness, camDamping, dt);
      curCamPos.x = sx.pos;
      camVelX = sx.vel;
      const sy = stepSpring(curCamPos.y, camVelY, targetCam.y, camStiffness, camDamping, dt);
      curCamPos.y = sy.pos;
      camVelY = sy.vel;
      const sz = stepSpring(curCamPos.z, camVelZ, targetCam.z, camStiffness, camDamping, dt);
      curCamPos.z = sz.pos;
      camVelZ = sz.vel;

      syncLiveSvgMarkers(curCamPos.x, curCamPos.z, fl, dollyActive || isCoasting);

      const dampRate = 12;
      _lookCurrent.x = THREE.MathUtils.damp(_lookCurrent.x, targetLook.x, dampRate, dt);
      _lookCurrent.y = THREE.MathUtils.damp(_lookCurrent.y, targetLook.y, dampRate, dt);
      _lookCurrent.z = THREE.MathUtils.damp(_lookCurrent.z, targetLook.z, dampRate, dt);
      curFov = THREE.MathUtils.damp(curFov, targetFov, dampRate, dt);

      // Key Light C-Stand Mass-Spring + Head Pendulum Inertia
      const slx = stepSpring(curLightPos.x, lightVelX, _lightGoal.x, 118, 18.5, dt);
      curLightPos.x = slx.pos;
      lightVelX = slx.vel;
      const slz = stepSpring(curLightPos.z, lightVelZ, _lightGoal.z, 118, 18.5, dt);
      curLightPos.z = slz.pos;
      lightVelZ = slz.vel;

      const pendulumTargetZ = THREE.MathUtils.clamp(-lightVelX * 0.085, -0.28, 0.28);
      const pendulumTargetX = THREE.MathUtils.clamp(lightVelZ * 0.085, -0.28, 0.28);
      const lpz = stepSpring(lampSwayZ, lampSwayVelZ, pendulumTargetZ, 95, 7.5, dt);
      lampSwayZ = lpz.pos;
      lampSwayVelZ = lpz.vel;
      const lpx = stepSpring(lampSwayX, lampSwayVelX, pendulumTargetX, 95, 7.5, dt);
      lampSwayX = lpx.pos;
      lampSwayVelX = lpx.vel;

      // Seated Actor Swivel Spring + Secondary Head Follow-Through
      const goalActorRot = facingToRadians(af);
      const sa = stepSpring(curActorRot, actorRotVel, goalActorRot, 92, 14.5, dt);
      curActorRot = sa.pos;
      actorRotVel = sa.vel;
      actorBody.rotation.y = curActorRot;
      actorBody.rotation.z = THREE.MathUtils.clamp(-actorRotVel * 0.022, -0.06, 0.06);

      const sh = stepSpring(headLagYaw, headLagVel, -actorRotVel * 0.07, 130, 12, dt);
      headLagYaw = sh.pos;
      headLagVel = sh.vel;
      headGroup.rotation.y = headLagYaw;
      headGroup.rotation.x = 0.11 + Math.sin(physicsClock * 1.45) * 0.014;

      // Venetian Blinds Spring + Leaf Airflow Flutter
      const targetBlindRot = wOn ? 0.2 : 1.08;
      const sb = stepSpring(blindAngle, blindVel, targetBlindRot, 120, 12.5, dt);
      blindAngle = sb.pos;
      blindVel = sb.vel;
      for (let i = 0; i < slatMeshes.length; i++) {
        slatMeshes[i].rotation.z = blindAngle;
      }

      const windImpulse = Math.abs(blindVel) * 0.085;
      for (let i = 0; i < leafGroupMeshes.length; i++) {
        const lm = leafGroupMeshes[i];
        lm.rotation.x =
          (lm.userData.baseRotX as number) +
          Math.sin(physicsClock * 1.8 + (lm.userData.phase as number)) * (0.018 + windImpulse);
      }

      // Practical Brass Lamp Shade Pendulum + Rim LED Pole Flex + Film Reel Inertia
      const ss = stepSpring(shadeSwing, shadeSwingVel, 0, 140, 8.2, dt);
      shadeSwing = ss.pos;
      shadeSwingVel = ss.vel;
      lampShadePivot.rotation.z = -0.35 + shadeSwing;

      const sr = stepSpring(rimPoleWobble, rimPoleVel, 0, 135, 8.5, dt);
      rimPoleWobble = sr.pos;
      rimPoleVel = sr.vel;
      rimStandGroup.rotation.z = rimPoleWobble * 0.05;

      // Clapperboard Stick Physical Snap & Bounce
      const sc = stepSpring(slateAngle, slateVel, -0.04, 240, 16, dt);
      slateAngle = sc.pos;
      slateVel = sc.vel;
      slateArmPivot.rotation.x = Math.min(0.02, slateAngle);

      if (Math.abs(reelSpinVel) > 0.01) {
        filmReel.rotation.z += reelSpinVel * dt;
        reelSpinVel *= Math.exp(-2.8 * dt);
      }

      // Airborne Cinema Dust Motes Convection Physics (active whenever studio illumination exists)
      const totalRoomLight =
        keyLight.intensity / 60 + rimLight.intensity / 30 + windowRimLight.intensity + practicalPoint.intensity / 5;
      const dustVisible = totalRoomLight > 0.05;
      dustPoints.visible = dustVisible;
      if (dustVisible) {
        dustMat.opacity = Math.min(0.38, totalRoomLight * 0.14);
        for (let i = 0; i < DUST_COUNT; i++) {
          const ph = dustPhases[i];
          const rise = ((physicsClock * 0.06 + i * 0.07) % 1.0) - 0.5;
          dustPositions[i * 3] = dustBase[i * 3] + Math.sin(physicsClock * 0.55 + ph) * 0.09;
          dustPositions[i * 3 + 1] = dustBase[i * 3 + 1] + rise * 0.32;
          dustPositions[i * 3 + 2] = dustBase[i * 3 + 2] + Math.cos(physicsClock * 0.48 + ph) * 0.09;
        }
        dustPosAttr.needsUpdate = true;
      }

      camera.position.copy(curCamPos);
      camera.lookAt(_lookCurrent);
      if (Math.abs(handheldRoll) > 0.0002) {
        camera.rotateZ(handheldRoll);
      }
      if (Math.abs(camera.fov - curFov) > 0.01) {
        camera.fov = curFov;
        camera.updateProjectionMatrix();
      }

      keyLight.position.copy(curLightPos);
      lightStandGroup.position.set(curLightPos.x, 0, curLightPos.z);
      lampHeadGroup.lookAt(_lookCurrent);
      lampHeadPivot.rotation.set(lampSwayX, 0, lampSwayZ);
      beamCone.visible = beamMat.opacity > 0.002;
      rimBeamCone.visible = vm === 'overview' && rimBeamMat.opacity > 0.002;
      windowBeam.visible = windowBeamMat.opacity > 0.002;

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
      const springsActive =
        isCoasting ||
        Math.abs(camVelX) > 0.01 ||
        Math.abs(camVelY) > 0.01 ||
        Math.abs(camVelZ) > 0.01 ||
        Math.abs(lightVelX) > 0.01 ||
        Math.abs(lightVelZ) > 0.01 ||
        Math.abs(lampSwayZ) > 0.004 ||
        Math.abs(lampSwayVelZ) > 0.01 ||
        Math.abs(blindVel) > 0.01 ||
        Math.abs(blindAngle - targetBlindRot) > 0.005 ||
        Math.abs(shadeSwing) > 0.004 ||
        Math.abs(shadeSwingVel) > 0.01 ||
        Math.abs(rimPoleWobble) > 0.004 ||
        Math.abs(rimPoleVel) > 0.01 ||
        Math.abs(slateAngle + 0.04) > 0.004 ||
        Math.abs(slateVel) > 0.01 ||
        Math.abs(headLagYaw) > 0.004 ||
        Math.abs(actorRotVel) > 0.01 ||
        Math.abs(reelSpinVel) > 0.01 ||
        (dustVisible && dm !== 'static');
      const lightsSettling =
        Math.abs(keyLight.intensity - targetKey) > 0.08 ||
        Math.abs(rimLight.intensity - targetRim) > 0.06 ||
        Math.abs(practicalPoint.intensity - targetLamp) > 0.02 ||
        Math.abs(windowRimLight.intensity - targetWin) > 0.01 ||
        Math.abs(fillLight.intensity - targetFill) > 0.02 ||
        Math.abs(hemiLight.intensity - targetHemi) > 0.01;
      return (
        dollyActive ||
        springsActive ||
        lightsSettling ||
        distCam > 0.006 ||
        distLook > 0.006 ||
        distLight > 0.006 ||
        diffFov > 0.04 ||
        diffActor > 0.01
      );
    };

    let markedReady = false;
    const requestRender = () => {
      if (disposed) return;
      if (!canRenderNow()) {
        renderDirty = true;
        return;
      }
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;

      const step = (now: number) => {
        if (!canRenderNow()) {
          renderBusy = false;
          if (!disposed) renderDirty = true;
          return;
        }
        // Adaptive rAF throttling: cap hardware draws to ~60fps (15ms) and passive dolly to ~38fps (26ms)
        const minInterval = stateRef.current.dollyMode !== 'static' && !renderDirty ? 26 : 15;
        if (lastDrawTs !== 0 && now - lastDrawTs < minInterval) {
          frameId = window.requestAnimationFrame(step);
          return;
        }
        lastDrawTs = now;
        renderDirty = false;
        const dt = Math.min(0.05, Math.max(0.004, (now - lastTs) / 1000));
        lastTs = now;
        const needsMore = syncSceneAndStep(dt);
        renderer.render(scene, camera);
        if (!markedReady) {
          markedReady = true;
          setSceneReady(true);
        }

        const done = () => {
          renderBusy = false;
          if (canRenderNow() && (renderDirty || needsMore)) {
            requestRender();
          } else if (!disposed && (renderDirty || needsMore)) {
            renderDirty = true;
          }
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      };

      frameId = window.requestAnimationFrame(step);
    };

    requestRenderRef.current = requestRender;
    snapFrameRef.current = () => {
      if (disposed || contextLost) return null;
      syncSceneAndStep(0.016);
      renderer.render(scene, camera);
      return captureWithAspectGate(renderer.domElement, stateRef.current.aspect);
    };

    raycastTapRef.current = (clientX: number, clientY: number) => {
      if (disposed || contextLost) return null;
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return null;
      _pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      _pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      _raycaster.setFromCamera(_pointerNdc, camera);
      const hits = _raycaster.intersectObjects(raycastTargets, false);
      if (hits.length === 0) return null;
      const kind = hits[0].object.userData.interactiveType as
        | 'lamp'
        | 'rim'
        | 'window'
        | 'clapper'
        | 'actor'
        | undefined;
      return kind ?? null;
    };

    const resumeIfVisible = () => {
      if (canRenderNow() && renderDirty) {
        lastTs = performance.now();
        requestRender();
      }
    };

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
      renderBusy = false;
      renderDirty = true;
      if (frameId) {
        window.cancelAnimationFrame(frameId);
        window.clearTimeout(frameId);
        frameId = 0;
      }
    };

    const handleContextRestored = () => {
      if (disposed) return;
      contextLost = false;
      setSceneReady(false);
      setContextEpoch((epoch) => epoch + 1);
    };

    renderer.domElement.addEventListener('webglcontextlost', handleContextLost, false);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored, false);

    requestRender();

    const handleResize = () => {
      const parent = mountRef.current;
      if (!parent || disposed || contextLost) return;
      const w = Math.max(320, parent.clientWidth);
      const h = Math.max(180, parent.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      requestRender();
    };

    const handleVisibilityChange = () => {
      docVisible = !document.hidden;
      if (docVisible) resumeIfVisible();
    };

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              isViewportVisible = entries.some((entry) => entry.isIntersecting);
              if (isViewportVisible) resumeIfVisible();
            },
            { threshold: 0.02 }
          )
        : null;
    io?.observe(container);

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(handleResize) : null;
    ro?.observe(container);
    window.addEventListener('resize', handleResize);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    cleanupScene = () => {
      io?.disconnect();
      ro?.disconnect();
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
    });

    return () => {
      disposed = true;
      window.cancelAnimationFrame(initRafId);
      if (frameId) {
        window.cancelAnimationFrame(frameId);
        window.clearTimeout(frameId);
      }
      cleanupScene();
    };
  }, [contextEpoch]);

  useEffect(() => {
    requestRenderRef.current();
  }, [
    activeStudyId,
    focal,
    camHeight,
    coverage,
    kelvin,
    actorFacing,
    keyOn,
    keyDimmer,
    rimOn,
    rimDimmer,
    windowOn,
    lampOn,
    lampDimmer,
    negFill,
    dollyMode,
    viewMode,
    camPos,
    lightPos,
    contextEpoch,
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
    setKeyOn(true);
    setKeyDimmer(1);
    setRimOn(true);
    setRimDimmer(0.85);
    setWindowOn(true);
    setLampOn(nextId !== 'deakins');
    setLampDimmer(nextId !== 'deakins' ? 0.85 : 0);
    setNegFill(nextId === 'deakins');
    lastNonZeroDimmerRef.current = { key: 1, rim: 0.85, lamp: 0.85 };
    setCamPos(found.defaultCam);
    setLightPos(found.defaultLight);
    setViewMode('lens');
  }, []);

  const handleApplyLightingPreset = useCallback((presetId: LightingPresetId) => {
    const preset = STUDIO_LIGHTING_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setKeyOn(preset.keyOn);
    setKeyDimmer(preset.keyDimmer);
    setRimOn(preset.rimOn);
    setRimDimmer(preset.rimDimmer);
    setWindowOn(preset.windowOn);
    setLampOn(preset.lampOn);
    setLampDimmer(preset.lampDimmer);
    setNegFill(preset.negFill);
    if (preset.keyDimmer > 0) lastNonZeroDimmerRef.current.key = preset.keyDimmer;
    if (preset.rimDimmer > 0) lastNonZeroDimmerRef.current.rim = preset.rimDimmer;
    if (preset.lampDimmer > 0) lastNonZeroDimmerRef.current.lamp = preset.lampDimmer;
  }, []);

  const handleToggleChannel = useCallback(
    (channel: 'key' | 'rim' | 'lamp') => {
      if (channel === 'key') {
        if (keyOn) {
          if (keyDimmer > 0) lastNonZeroDimmerRef.current.key = keyDimmer;
          setKeyOn(false);
        } else {
          setKeyOn(true);
          if (keyDimmer <= 0) setKeyDimmer(lastNonZeroDimmerRef.current.key || 0.85);
        }
      } else if (channel === 'rim') {
        if (rimOn) {
          if (rimDimmer > 0) lastNonZeroDimmerRef.current.rim = rimDimmer;
          setRimOn(false);
        } else {
          setRimOn(true);
          if (rimDimmer <= 0) setRimDimmer(lastNonZeroDimmerRef.current.rim || 0.8);
        }
      } else {
        if (lampOn) {
          if (lampDimmer > 0) lastNonZeroDimmerRef.current.lamp = lampDimmer;
          setLampOn(false);
        } else {
          setLampOn(true);
          if (lampDimmer <= 0) setLampDimmer(lastNonZeroDimmerRef.current.lamp || 0.85);
        }
      }
    },
    [keyDimmer, keyOn, lampDimmer, lampOn, rimDimmer, rimOn]
  );

  const handleDimmerSlide = useCallback((channel: 'key' | 'rim' | 'lamp', pct: number) => {
    const clamped = Math.max(0, Math.min(1, Number((pct / 100).toFixed(2))));
    if (channel === 'key') {
      setKeyDimmer(clamped);
      setKeyOn(clamped > 0);
      if (clamped > 0) lastNonZeroDimmerRef.current.key = clamped;
    } else if (channel === 'rim') {
      setRimDimmer(clamped);
      setRimOn(clamped > 0);
      if (clamped > 0) lastNonZeroDimmerRef.current.rim = clamped;
    } else {
      setLampDimmer(clamped);
      setLampOn(clamped > 0);
      if (clamped > 0) lastNonZeroDimmerRef.current.lamp = clamped;
    }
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
      floorplanPendingRef.current = { x: e.clientX, y: e.clientY, handle: draggingHandle };
      if (floorplanRafRef.current !== null) return;
      floorplanRafRef.current = window.requestAnimationFrame(() => {
        floorplanRafRef.current = null;
        const pending = floorplanPendingRef.current;
        if (!pending) return;
        floorplanPendingRef.current = null;
        updateFloorplanDrag(pending.x, pending.y, pending.handle);
      });
    };
    const onUp = () => {
      if (floorplanRafRef.current !== null) {
        window.cancelAnimationFrame(floorplanRafRef.current);
        floorplanRafRef.current = null;
      }
      floorplanPendingRef.current = null;
      setDraggingHandle(null);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      if (floorplanRafRef.current !== null) {
        window.cancelAnimationFrame(floorplanRafRef.current);
        floorplanRafRef.current = null;
      }
    };
  }, [draggingHandle, updateFloorplanDrag]);

  const handleSnapShot = useCallback(() => {
    setShutterFlash(true);
    triggerSlateClapRef.current();
    triggerHaptic(10);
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
        keyOn,
        keyDimmer,
        rimOn,
        rimDimmer,
        windowOn,
        lampOn,
        lampDimmer,
        negFill,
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
    keyDimmer,
    keyOn,
    lampDimmer,
    lampOn,
    lightPos,
    negFill,
    rimDimmer,
    rimOn,
    shotCounter,
    soundEnabled,
    windowOn,
  ]);

  const handleViewportPointerDown = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    orbitAngularVelRef.current = 0;
    const now = performance.now();
    orbitDragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastY: e.clientY,
      lastTs: now,
      moved: false,
    };
  }, []);

  const handleViewportPointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const drag = orbitDragRef.current;
      if (!drag.active) return;
      const dx = e.clientX - drag.lastX;
      const dy = e.clientY - drag.lastY;
      if (Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) > 6) {
        drag.moved = true;
      }
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;

      const now = performance.now();
      const dtSec = Math.max(0.008, (now - drag.lastTs) / 1000);
      drag.lastX = e.clientX;
      drag.lastY = e.clientY;
      drag.lastTs = now;

      if (viewportDragMode === 'orbit') {
        const instAngVel = (-dx * 0.0068) / dtSec;
        orbitAngularVelRef.current = orbitAngularVelRef.current * 0.45 + THREE.MathUtils.clamp(instAngVel, -5.5, 5.5) * 0.55;
      }

      orbitDeltaRef.current.dx += dx;
      orbitDeltaRef.current.dy += dy;

      if (orbitRafRef.current !== null) return;
      orbitRafRef.current = window.requestAnimationFrame(() => {
        orbitRafRef.current = null;
        const { dx: totalDx, dy: totalDy } = orbitDeltaRef.current;
        orbitDeltaRef.current.dx = 0;
        orbitDeltaRef.current.dy = 0;

        if (viewportDragMode === 'key') {
          setLightPos((prev) => ({
            x: Number(Math.max(ROOM_MIN_X, Math.min(ROOM_MAX_X, prev.x + totalDx * 0.014)).toFixed(2)),
            z: Number(Math.max(ROOM_MIN_Z, Math.min(ROOM_MAX_Z, prev.z + totalDy * 0.014)).toFixed(2)),
          }));
          if (!stateRef.current.keyOn) {
            setKeyOn(true);
            setKeyDimmer(lastNonZeroDimmerRef.current.key || 1);
          }
          return;
        }

        if (Math.abs(totalDx) < 0.5) return;
        const deltaAngle = -totalDx * 0.0068;
        setCamPos((prev) => {
          const rx = prev.x - TALENT_X;
          const rz = prev.z - TALENT_Z;
          const cos = Math.cos(deltaAngle);
          const sin = Math.sin(deltaAngle);
          return clampCamOutsideActor(TALENT_X + rx * cos - rz * sin, TALENT_Z + rx * sin + rz * cos);
        });
      });
    },
    [viewportDragMode]
  );

  const handleViewportPointerUp = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const drag = orbitDragRef.current;
      const wasActive = drag.active;
      const wasTap = wasActive && !drag.moved;
      drag.active = false;
      orbitDeltaRef.current.dx = 0;
      orbitDeltaRef.current.dy = 0;
      if (orbitRafRef.current !== null) {
        window.cancelAnimationFrame(orbitRafRef.current);
        orbitRafRef.current = null;
      }

      if (wasTap) {
        orbitAngularVelRef.current = 0;
        const hit = raycastTapRef.current(e.clientX, e.clientY);
        if (hit) {
          triggerHaptic(8);
          if (hit === 'lamp') {
            handleToggleChannel('lamp');
            triggerImpulseRef.current('lamp');
            showTapFeedback(stateRef.current.lampOn ? 'Lamp switched off' : 'Lamp switched on');
          } else if (hit === 'rim') {
            handleToggleChannel('rim');
            triggerImpulseRef.current('rim');
            showTapFeedback(stateRef.current.rimOn ? 'Rim LED off' : 'Rim LED on');
          } else if (hit === 'window') {
            setWindowOn((v) => !v);
            showTapFeedback(stateRef.current.windowOn ? 'Blinds closed' : 'Window light open');
          } else if (hit === 'clapper') {
            handleSnapShot();
            showTapFeedback('Slate snapped to strip');
          } else if (hit === 'actor') {
            triggerImpulseRef.current('reel');
            setActorFacing(
              (prev) => FACING_ORDER[(FACING_ORDER.indexOf(prev) + 1) % FACING_ORDER.length]
            );
            showTapFeedback('Rotated subject look');
          }
        }
        return;
      }

      // Kick render loop so post-release flick inertia coasts cleanly
      if (wasActive && viewportDragMode === 'orbit' && Math.abs(orbitAngularVelRef.current) > 0.08) {
        requestRenderRef.current();
      }
    },
    [handleSnapShot, handleToggleChannel, showTapFeedback, viewportDragMode]
  );

  const stopViewportDrag = useCallback(() => {
    orbitDragRef.current.active = false;
    orbitDeltaRef.current.dx = 0;
    orbitDeltaRef.current.dy = 0;
    if (orbitRafRef.current !== null) {
      window.cancelAnimationFrame(orbitRafRef.current);
      orbitRafRef.current = null;
    }
  }, []);

  const handleLoadShot = useCallback((shot: StoryboardShot) => {
    setActiveStudyId(shot.studyId);
    setFocal(shot.focal);
    setAspect(shot.aspect);
    setCamHeight(shot.camHeight);
    setCoverage(shot.coverage);
    setKelvin(shot.kelvin);
    setActorFacing(shot.actorFacing);
    setKeyOn(shot.keyOn);
    setKeyDimmer(shot.keyDimmer);
    setRimOn(shot.rimOn);
    setRimDimmer(shot.rimDimmer);
    setWindowOn(shot.windowOn);
    setLampOn(shot.lampOn);
    setLampDimmer(shot.lampDimmer);
    setNegFill(shot.negFill);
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
  const rimSvg = toSvg(RIM_X, RIM_Z);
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
  const winHex = `#${study.cityWindowColor.toString(16).padStart(6, '0')}`;

  const activeLightingPresetId = useMemo<LightingPresetId | null>(() => {
    const match = STUDIO_LIGHTING_PRESETS.find(
      (p) =>
        p.keyOn === keyOn &&
        (!p.keyOn || Math.abs(p.keyDimmer - keyDimmer) < 0.03) &&
        p.rimOn === rimOn &&
        (!p.rimOn || Math.abs(p.rimDimmer - rimDimmer) < 0.03) &&
        p.windowOn === windowOn &&
        p.lampOn === lampOn &&
        (!p.lampOn || Math.abs(p.lampDimmer - lampDimmer) < 0.03) &&
        p.negFill === negFill
    );
    return match ? match.id : null;
  }, [keyDimmer, keyOn, lampDimmer, lampOn, negFill, rimDimmer, rimOn, windowOn]);

  const activeLightTags = [
    keyOn ? `KEY ${Math.round(keyDimmer * 100)}%` : null,
    rimOn ? `RIM ${Math.round(rimDimmer * 100)}%` : null,
    windowOn ? 'WIN' : null,
    lampOn ? `LAMP ${Math.round(lampDimmer * 100)}%` : null,
  ].filter(Boolean);
  const lightingBadge = activeLightTags.length > 0 ? activeLightTags.join(' · ') : 'BLACKOUT';

  return (
    <section
      aria-labelledby="mess-cinematography-heading"
      className="border-b border-[var(--border-subtle)] pb-12 sm:pb-14 space-y-8 sm:space-y-9"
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
          I love cameras, taking short videos, and pausing cinema just to study a single frame. Inspired by lensflare.io, this mini 2D-to-3D previs stage lets you move the camera or key light, tap props in frame, and dial studio dimmers.
        </p>
      </div>

      {/* Lensflare-inspired Interactive 2D/3D Previs Workspace */}
      <div className="overflow-hidden rounded-[10px] border border-[var(--border-strong)]/65 bg-[#14110C] text-[#eae4da] shadow-[0_24px_54px_-26px_rgba(0,0,0,0.5)]">
        {/* Top Director Slate Bar */}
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
                setDollyMode((m) =>
                  m === 'static' ? 'push' : m === 'push' ? 'arc' : m === 'arc' ? 'handheld' : 'static'
                )
              }
              className={`inline-flex h-10 sm:h-7 items-center gap-1.5 rounded-md border px-2.5 font-mono-code text-[10.5px] transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                dollyMode !== 'static'
                  ? 'border-amber-400/45 bg-amber-400/15 text-amber-200'
                  : 'border-white/15 bg-white/5 text-[#e8dfd1] hover:bg-white/10'
              }`}
            >
              <Video className="size-3" aria-hidden="true" />
              <span>
                {dollyMode === 'static'
                  ? 'Tripod'
                  : dollyMode === 'push'
                    ? 'Push'
                    : dollyMode === 'arc'
                      ? 'Arc'
                      : 'Handheld'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setViewMode((v) => (v === 'lens' ? 'overview' : 'lens'))}
              className="inline-flex h-10 sm:h-7 items-center gap-1.5 rounded-md border border-white/15 bg-white/5 px-2.5 font-mono-code text-[10.5px] text-[#e8dfd1] transition-colors hover:bg-white/10 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Eye className="size-3" aria-hidden="true" />
              <span>{viewMode === 'lens' ? 'Set view' : 'Lens view'}</span>
            </button>

            <button
              type="button"
              onClick={() => handleSelectStudy(activeStudyId)}
              aria-label="Reset camera and light blocking"
              className="inline-flex h-10 sm:h-7 items-center gap-1 rounded-md border border-white/15 bg-white/5 px-2.5 sm:px-2 font-mono-code text-[10.5px] text-[#c7bfb2] transition-colors hover:text-white cursor-pointer whitespace-nowrap shrink-0"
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
              <line
                x1="12"
                y1="68"
                x2="12"
                y2="112"
                stroke={windowOn ? winHex : 'rgba(255,255,255,0.2)'}
                strokeWidth="4"
              />
              {windowOn && (
                <line x1="16" y1="90" x2="38" y2="90" stroke={winHex} strokeOpacity="0.65" strokeWidth="1.2" strokeDasharray="2 2" />
              )}

              {/* Desk + Practical Lamp + Filmmaker Mark */}
              <rect x="82" y="48" width="56" height="24" rx="2" fill="rgba(255,255,255,0.1)" stroke="rgba(255,255,255,0.25)" />
              <circle
                cx="91"
                cy="57"
                r="4"
                fill={lampOn ? '#ffc66e' : '#332d25'}
                fillOpacity={lampOn ? 0.35 + lampDimmer * 0.65 : 1}
              />
              <circle cx={talentSvg.x} cy={talentSvg.y} r="7" fill="#dfa785" stroke="#14110C" strokeWidth="1.5" />
              <text x={talentSvg.x + 11} y={talentSvg.y + 3} fontSize="8" fill="#bfb6a8" fontFamily="monospace">
                Actor
              </text>

              {/* Back Corner Rim LED Stand Indicator */}
              <line
                x1={rimSvg.x}
                y1={rimSvg.y}
                x2={talentSvg.x}
                y2={talentSvg.y}
                stroke={winHex}
                strokeOpacity={rimOn ? 0.12 + rimDimmer * 0.32 : 0.05}
                strokeWidth="1.1"
                strokeDasharray="2 3"
              />
              <circle
                cx={rimSvg.x}
                cy={rimSvg.y}
                r="4.5"
                fill={rimOn ? winHex : '#2a241d'}
                fillOpacity={rimOn ? 0.4 + rimDimmer * 0.6 : 1}
                stroke="#14110C"
                strokeWidth="1.2"
              />
              <text x={rimSvg.x + 7} y={rimSvg.y + 3} fontSize="7.5" fill={rimOn ? winHex : '#6f675c'} fontFamily="monospace">
                Rim
              </text>

              {/* Key Light Sightline & Generous Mobile Touch Target */}
              <line
                x1={lightSvg.x}
                y1={lightSvg.y}
                x2={talentSvg.x}
                y2={talentSvg.y}
                stroke={kelvinMeta.hex}
                strokeOpacity={keyOn ? 0.1 + keyDimmer * 0.34 : 0.07}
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
                <circle cx={lightSvg.x} cy={lightSvg.y} r="24" fill="transparent" />
                <circle
                  cx={lightSvg.x}
                  cy={lightSvg.y}
                  r="14"
                  fill={kelvinMeta.hex}
                  fillOpacity={!keyOn ? 0.05 : (draggingHandle === 'light' ? 0.34 : 0.2) * (0.4 + keyDimmer * 0.6)}
                />
                <circle
                  cx={lightSvg.x}
                  cy={lightSvg.y}
                  r="7"
                  fill={keyOn ? kelvinMeta.hex : '#241f19'}
                  fillOpacity={keyOn ? 0.4 + keyDimmer * 0.6 : 1}
                  stroke={keyOn ? '#14110C' : kelvinMeta.hex}
                  strokeWidth="1.5"
                />
                <text x={lightSvg.x - 10} y={lightSvg.y - 12} fontSize="8" fill={keyOn ? kelvinMeta.hex : '#787065'} fontFamily="monospace">
                  Key
                </text>
              </g>

              {/* Camera FOV Frustum Cone + Sightline + Live Dolly/Coast Ghost Cone */}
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
                <circle cx={camSvg.x} cy={camSvg.y} r="24" fill="transparent" />
                <circle
                  cx={camSvg.x}
                  cy={camSvg.y}
                  r="14"
                  fill={draggingHandle === 'camera' ? 'rgba(255,255,255,0.24)' : 'rgba(255,255,255,0.1)'}
                />
                <rect
                  x={camSvg.x - 6.5}
                  y={camSvg.y - 6.5}
                  width="13"
                  height="13"
                  rx="2.5"
                  fill="#eae4da"
                  stroke="#14110C"
                  strokeWidth="1.5"
                />
                <text x={camSvg.x - 14} y={camSvg.y + 19} fontSize="8" fill="#eae4da" fontFamily="monospace">
                  Cam {focal}mm
                </text>
              </g>
            </svg>

            <div className="flex items-center justify-between font-mono-code text-[10px] text-[#8f877b] tabular-nums">
              <span>{negFill ? 'NEG FILL' : 'BOUNCE'} · {camHeight.toUpperCase()}</span>
              <span>{kelvinMeta.label} · ({lightPos.x.toFixed(1)}, {lightPos.z.toFixed(1)})</span>
            </div>
          </div>

          {/* Live 3D Previs Viewport */}
          <div
            onPointerDown={handleViewportPointerDown}
            onPointerMove={handleViewportPointerMove}
            onPointerUp={handleViewportPointerUp}
            onPointerCancel={stopViewportDrag}
            onPointerLeave={stopViewportDrag}
            className={`order-1 lg:order-2 relative aspect-[4/3] sm:aspect-[16/9] w-full overflow-hidden bg-[#0e0c09] cursor-grab active:cursor-grabbing select-none ${
              viewportDragMode === 'key' ? 'touch-none' : 'touch-pan-y'
            }`}
          >
            <div
              ref={mountRef}
              className={`h-full w-full transition-opacity duration-300 ${
                sceneReady ? 'opacity-100' : 'opacity-0'
              }`}
            />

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

            {/* Static Viewfinder Badge + Tap Feedback (Zero backdrop-blur over WebGL) */}
            <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between gap-2 px-3 sm:px-4 py-2 font-mono-code text-[10px] sm:text-[10.5px] text-white/85">
              <span className="rounded bg-black/65 px-2 py-0.5 tabular-nums truncate">
                {viewMode === 'lens'
                  ? `${focal}mm · ${aspect} · ${lightingBadge}`
                  : '3D SET OVERVIEW'}
              </span>
              <span className="rounded bg-black/65 px-2 py-0.5 shrink-0">
                {tapHint ??
                  (viewportDragMode === 'key'
                    ? 'Drag frame to aim key light'
                    : 'Flick to orbit · tap props')}
              </span>
            </div>

            {/* Mobile-Friendly Bottom Viewfinder Toolbar */}
            <div className="absolute inset-x-2.5 sm:inset-x-3 bottom-2.5 sm:bottom-3 z-20 flex items-center justify-between gap-1.5">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    setReticle((r) => (r === 'thirds' ? 'cross' : r === 'cross' ? 'off' : 'thirds'))
                  }
                  aria-label={`Framing guide: ${reticle}`}
                  className="inline-flex h-10 sm:h-8 items-center gap-1.5 rounded-full border border-white/20 bg-black/75 px-3 sm:px-2.5 font-mono-code text-[10.5px] sm:text-[10px] text-white/90 transition-colors hover:border-white/45 cursor-pointer whitespace-nowrap"
                >
                  <Grid3x3 className="size-3.5 sm:size-3" aria-hidden="true" />
                  <span className="capitalize">{reticle}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setViewportDragMode((m) => (m === 'orbit' ? 'key' : 'orbit'))}
                  aria-pressed={viewportDragMode === 'key'}
                  className={`inline-flex h-10 sm:h-8 items-center gap-1.5 rounded-full border px-3 sm:px-2.5 font-mono-code text-[10.5px] sm:text-[10px] transition-colors cursor-pointer whitespace-nowrap ${
                    viewportDragMode === 'key'
                      ? 'border-amber-400/60 bg-amber-400/25 text-amber-100'
                      : 'border-white/20 bg-black/75 text-white/90 hover:border-white/45'
                  }`}
                >
                  <Move className="size-3.5 sm:size-3" aria-hidden="true" />
                  <span>{viewportDragMode === 'key' ? 'Touch: Move Key' : 'Touch: Orbit'}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={handleSnapShot}
                className="inline-flex h-10 sm:h-8 items-center gap-1.5 rounded-full border border-white/25 bg-[#eae4da] px-3.5 sm:px-3 font-mono-code text-[11px] sm:text-[10.5px] font-medium text-[#14110C] transition-transform active:scale-95 hover:bg-white cursor-pointer whitespace-nowrap shrink-0"
              >
                <Camera className="size-3.5 sm:size-3" aria-hidden="true" />
                <span>Add to storyboard</span>
              </button>
            </div>
          </div>
        </div>

        {/* Camera + Gaffer Lighting Console (Mobile 44px Touch Targets) */}
        <div className="space-y-2.5 border-t border-white/10 bg-[#110e0a] px-3.5 sm:px-4 py-3 sm:py-2.5">
          {/* Row 1: Lens + Coverage + Angle + Gate */}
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
                  className={`h-11 sm:h-7 shrink-0 rounded px-3 sm:px-2 font-mono-code text-[11px] tabular-nums transition-colors cursor-pointer whitespace-nowrap ${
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
                  className={`h-11 sm:h-7 shrink-0 rounded px-3 sm:px-2 font-mono-code text-[11px] transition-colors cursor-pointer whitespace-nowrap ${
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
                  className={`h-11 sm:h-7 shrink-0 rounded px-3 sm:px-2 font-mono-code text-[11px] transition-colors cursor-pointer whitespace-nowrap ${
                    camHeight === opt.id
                      ? 'bg-white/15 text-white border border-white/25'
                      : 'text-[#b5ada0] hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
              <span className="font-mono-code text-[10px] text-[#8f877b] mr-1 shrink-0">GATE</span>
              {ASPECT_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setAspect(opt.id)}
                  className={`h-11 sm:h-7 shrink-0 rounded px-3 sm:px-2 font-mono-code text-[11px] tabular-nums transition-colors cursor-pointer whitespace-nowrap ${
                    aspect === opt.id
                      ? 'bg-white/15 text-white border border-white/25'
                      : 'text-[#b5ada0] hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Row 2: Studio Lighting Presets + Ambient/Window/Actor Controls */}
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t border-white/5 pt-2.5 sm:pt-2">
            <div className="flex items-center gap-1.5 sm:gap-1 overflow-x-auto no-scrollbar">
              <span className="font-mono-code text-[10px] text-[#8f877b] mr-1 shrink-0">LIGHTING</span>
              {STUDIO_LIGHTING_PRESETS.map((preset) => {
                const isActive = activeLightingPresetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      triggerHaptic(6);
                      handleApplyLightingPreset(preset.id);
                    }}
                    className={`h-11 sm:h-7 shrink-0 rounded px-3 sm:px-2 font-mono-code text-[10.5px] transition-colors cursor-pointer whitespace-nowrap ${
                      isActive
                        ? 'border border-amber-400/50 bg-amber-400/18 text-amber-200 font-medium'
                        : 'border border-white/10 text-[#b5ada0] hover:border-white/25 hover:text-white'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              <button
                type="button"
                onClick={() =>
                  setKelvin((prev) => KELVIN_ORDER[(KELVIN_ORDER.indexOf(prev) + 1) % KELVIN_ORDER.length])
                }
                disabled={!keyOn}
                className={`inline-flex h-11 sm:h-7 shrink-0 items-center gap-1.5 rounded border border-white/12 px-3 sm:px-2 font-mono-code text-[10.5px] transition-colors tabular-nums whitespace-nowrap ${
                  keyOn
                    ? 'text-[#e8dfd1] hover:border-white/25 cursor-pointer'
                    : 'text-[#6c655c] opacity-55 cursor-not-allowed'
                }`}
              >
                <span
                  aria-hidden="true"
                  style={{ backgroundColor: kelvinMeta.hex }}
                  className="size-2 rounded-full"
                />
                <span>{kelvinMeta.label}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  triggerHaptic(6);
                  setWindowOn((v) => !v);
                }}
                className={`inline-flex h-11 sm:h-7 shrink-0 items-center gap-1 rounded px-3 sm:px-2 font-mono-code text-[10.5px] transition-colors cursor-pointer whitespace-nowrap ${
                  windowOn
                    ? 'border border-sky-400/40 bg-sky-400/12 text-sky-200'
                    : 'border border-white/12 text-[#8f877b] hover:text-white'
                }`}
              >
                <Sun className="size-3" aria-hidden="true" />
                <span>{windowOn ? 'Window On' : 'Window Off'}</span>
              </button>

              <button
                type="button"
                onClick={() => setNegFill((v) => !v)}
                className={`inline-flex h-11 sm:h-7 shrink-0 items-center gap-1 rounded px-3 sm:px-2 font-mono-code text-[10.5px] transition-colors cursor-pointer whitespace-nowrap ${
                  negFill
                    ? 'border border-white/40 bg-white/15 text-white'
                    : 'border border-white/12 text-[#b5ada0] hover:text-white'
                }`}
              >
                <Contrast className="size-3" aria-hidden="true" />
                <span>{negFill ? 'Neg Fill' : 'Bounce'}</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setActorFacing(
                    (prev) => FACING_ORDER[(FACING_ORDER.indexOf(prev) + 1) % FACING_ORDER.length]
                  )
                }
                className="inline-flex h-11 sm:h-7 shrink-0 items-center gap-1 rounded border border-white/12 px-3 sm:px-2 font-mono-code text-[10.5px] text-[#e8dfd1] transition-colors hover:border-white/25 cursor-pointer whitespace-nowrap"
              >
                <User className="size-3" aria-hidden="true" />
                <span className="capitalize">Face: {actorFacing}</span>
              </button>
            </div>
          </div>

          {/* Row 3: Interactive Gaffer Dimmer Rack (44px Touch Buttons + Wide Dimmer Faders) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 border-t border-white/5 pt-2.5 sm:pt-2">
            {(
              [
                {
                  id: 'key' as const,
                  label: 'Key',
                  on: keyOn,
                  dimmer: keyDimmer,
                  icon: Zap,
                  accentClass: 'border-amber-400/45 bg-amber-400/15 text-amber-200',
                  rangeClass: 'accent-amber-400',
                },
                {
                  id: 'rim' as const,
                  label: 'Rim LED',
                  on: rimOn,
                  dimmer: rimDimmer,
                  icon: Sparkles,
                  accentClass: 'border-amber-300/40 bg-amber-300/12 text-amber-100',
                  rangeClass: 'accent-amber-300',
                },
                {
                  id: 'lamp' as const,
                  label: 'Brass Lamp',
                  on: lampOn,
                  dimmer: lampDimmer,
                  icon: Lightbulb,
                  accentClass: 'border-amber-400/45 bg-amber-400/15 text-amber-200',
                  rangeClass: 'accent-amber-400',
                },
              ] as const
            ).map((ch) => {
              const Icon = ch.icon;
              const pct = ch.on ? Math.round(ch.dimmer * 100) : 0;
              return (
                <div
                  key={ch.id}
                  className="flex items-center gap-2.5 rounded-md border border-white/10 bg-[#17130e] px-2.5 py-1.5"
                >
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic(6);
                      handleToggleChannel(ch.id);
                    }}
                    aria-pressed={ch.on}
                    className={`inline-flex h-10 sm:h-6 shrink-0 items-center gap-1 rounded px-2.5 sm:px-2 font-mono-code text-[10.5px] sm:text-[10px] transition-colors cursor-pointer whitespace-nowrap ${
                      ch.on
                        ? `border ${ch.accentClass}`
                        : 'border border-white/12 text-[#8f877b] hover:text-white'
                    }`}
                  >
                    <Icon className="size-3.5 sm:size-3" aria-hidden="true" />
                    <span>{ch.label}</span>
                  </button>

                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={pct}
                    aria-label={`${ch.label} dimmer`}
                    onChange={(e) => handleDimmerSlide(ch.id, Number(e.target.value))}
                    className={`h-8 sm:h-5 w-full min-w-0 cursor-pointer touch-pan-x rounded-full bg-white/15 ${ch.rangeClass}`}
                  />

                  <span className="w-9 shrink-0 text-right font-mono-code text-[10.5px] sm:text-[10px] text-[#c7bfb2] tabular-nums">
                    {ch.on ? `${pct}%` : 'OFF'}
                  </span>
                </div>
              );
            })}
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
