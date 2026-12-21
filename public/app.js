import * as THREE from "./vendor/three.module.js";
import { GLTFLoader } from "./vendor/loaders/GLTFLoader.js";
import { clone as cloneSkeleton } from "./vendor/utils/SkeletonUtils.js";
import {
  getLang,
  t,
  characterLabel,
  trackLabel,
  randomGuestName,
  seatLabelById,
  getPresetChatPhrases,
  applyDomTranslations,
  toggleLang,
  onLangChange
} from "./i18n.js?v=20261221b";

const ASSET_BASE = String(window.__STILLROOM_ASSET_BASE__ || "").replace(/\/+$/, "");
function assetUrl(relPath) {
  if (!relPath || !ASSET_BASE || !relPath.startsWith("/")) return relPath;
  return `${ASSET_BASE}${relPath}`;
}

applyDomTranslations();

const params = new URLSearchParams(location.search);
const demoMode = params.get("demo");
const sequenceMode = demoMode === "sunrise-sequence" || demoMode === "sunset-sequence";
const sequenceRealSpeed = sequenceMode && params.get("speed") === "real";
const sequencePhaseOverride = params.has("phase")
  ? clamp(Number(params.get("phase")), 0, 1)
  : null;
const captureMode = params.get("capture") === "1";
const viewMode = params.get("view") || "reference";
const explicitRoomParam = (params.get("room") || "").replace(/[^\p{L}\p{N}_-]/gu, "").slice(0, 32);
let roomId = explicitRoomParam || (getLang() === "en" ? "mountain-en" : "mountain-zh");

if (captureMode) document.body.classList.add("capture");

const canvas = document.querySelector("#world");
const clockElement = document.querySelector("#clock");
const weatherElement = document.querySelector("#weather");
const demoBadge = document.querySelector("#demoBadge");
const rainLayer = document.querySelector("#rain");
const postureButton = document.querySelector("#postureButton");
const musicButton = document.querySelector("#musicButton");
const musicPanel = document.querySelector("#musicPanel");
const musicTabCurated = document.querySelector("#musicTabCurated");
const musicTabLocal = document.querySelector("#musicTabLocal");
const musicClose = document.querySelector("#musicClose");
const musicTrackTitle = document.querySelector("#musicTrackTitle");
const musicTrackArtist = document.querySelector("#musicTrackArtist");
const musicCurrentTime = document.querySelector("#musicCurrentTime");
const musicSeek = document.querySelector("#musicSeek");
const musicDuration = document.querySelector("#musicDuration");
const musicModeBtn = document.querySelector("#musicModeBtn");
const musicPrevBtn = document.querySelector("#musicPrevBtn");
const musicPlayBtn = document.querySelector("#musicPlayBtn");
const musicNextBtn = document.querySelector("#musicNextBtn");
const musicVolumeInput = document.querySelector("#musicVolume");
const ambienceToggle = document.querySelector("#ambienceToggle");
const ambienceLabel = document.querySelector("#ambienceLabel");
const ambienceVolumeInput = document.querySelector("#ambienceVolume");
const musicExternalCard = document.querySelector("#musicExternalCard");
const musicExternalLinks = document.querySelector("#musicExternalLinks");
const musicCuratedPane = document.querySelector("#musicCuratedPane");
const musicCuratedList = document.querySelector("#musicCuratedList");
const musicLocalPane = document.querySelector("#musicLocalPane");
const musicLocalDrop = document.querySelector("#musicLocalDrop");
const musicLocalInput = document.querySelector("#musicLocalInput");
const musicPickLocalBtn = document.querySelector("#musicPickLocalBtn");
const musicClearLocalBtn = document.querySelector("#musicClearLocalBtn");
const musicLocalList = document.querySelector("#musicLocalList");
const viewButton = document.querySelector("#viewButton");
const controlHint = document.querySelector("#controlHint");
const viewHint = document.querySelector("#viewHint");
const talk = document.querySelector("#talk");
const talkToggle = document.querySelector("#talkToggle");
const talkPanel = document.querySelector("#talkPanel");
const talkClose = document.querySelector("#talkClose");
const talkInput = document.querySelector("#talkInput");
const talkForm = document.querySelector("#talkForm");
const messagesElement = document.querySelector("#messages");
const presenceElement = document.querySelector("#presence");
const connectionElement = document.querySelector("#connection");
const lookHint = document.querySelector("#lookHint");
const sitPromptButton = document.querySelector("#sitPromptButton");
const audioVisualizerWrap = document.querySelector("#audioVisualizerWrap");
const audioVisualizerCanvas = document.querySelector("#audioVisualizer");
const entryScreen = document.querySelector("#entryScreen");
const characterScreen = document.querySelector("#characterScreen");
const characterGrid = document.querySelector("#characterGrid");
const characterPreviewCanvas = document.querySelector("#characterPreviewCanvas");
const characterPreviewLabel = document.querySelector("#characterPreviewLabel");
const registrationForm = document.querySelector("#registrationForm");
const registrationName = document.querySelector("#registrationName");
const registerButton = document.querySelector("#registerButton");
const quickEnterButton = document.querySelector("#quickEnterButton");
const langToggleButton = document.querySelector("#langToggle");
const leaveButton = document.querySelector("#leaveButton");
const webviewBanner = document.querySelector("#webviewBanner");
const webviewBannerClose = document.querySelector("#webviewBannerClose");
const postcardButton = document.querySelector("#postcardButton");
const shareButton = document.querySelector("#shareButton");
const shareModal = document.querySelector("#shareModal");
const shareCloseBtn = document.querySelector("#shareCloseBtn");
const shareQrImg = document.querySelector("#shareQrImg");
const shareQrLongPressHint = document.querySelector("#shareQrLongPressHint");
const shareUrlText = document.querySelector("#shareUrlText");
const shareCopyBtn = document.querySelector("#shareCopyBtn");
const shareDownloadQrBtn = document.querySelector("#shareDownloadQrBtn");
const sharePrivateRoomBtn = document.querySelector("#sharePrivateRoomBtn");
const pwaInstallBtn = document.querySelector("#pwaInstallBtn");
const sharePwaTip = document.querySelector("#sharePwaTip");
const postcardQrCheckbox = document.querySelector("#postcardQrCheckbox");
const imageSaveModal = document.querySelector("#imageSaveModal");
const imageSaveTitle = document.querySelector("#imageSaveTitle");
const imageSaveTip = document.querySelector("#imageSaveTip");
const imageSavePreview = document.querySelector("#imageSavePreview");
const imageSaveNativeShareBtn = document.querySelector("#imageSaveNativeShareBtn");
const imageSaveCloseBtn = document.querySelector("#imageSaveCloseBtn");
const imageSaveDoneBtn = document.querySelector("#imageSaveDoneBtn");
const hintSitBtn = document.querySelector("#hintSitBtn");
const hintChatBtn = document.querySelector("#hintChatBtn");
const hintMusicBtn = document.querySelector("#hintMusicBtn");
const backToRegistration = document.querySelector("#backToRegistration");
const enterButton = document.querySelector("#enterButton");
let pendingQuickEnter = false;
let sceneEnteredAt = 0;
langToggleButton?.addEventListener("click", () => toggleLang());

const isInAppWebView =
  params.get("testWebview") === "1" ||
  /MicroMessenger|Weibo|QQ\/|XiaoHongShu|Aweme|BytedanceWebview|baiduboxapp/i.test(
    navigator.userAgent || ""
  );
if (isInAppWebView && webviewBanner && !captureMode) {
  webviewBanner.hidden = false;
}
webviewBannerClose?.addEventListener("click", () => {
  if (webviewBanner) webviewBanner.hidden = true;
});

const peoplePanel = document.querySelector("#peoplePanel");
const peopleToggle = document.querySelector("#peopleToggle");
const peopleCount = document.querySelector("#peopleCount");
const peopleList = document.querySelector("#peopleList");
const chatTargetBar = document.querySelector("#chatTargetBar");
const chatWith = document.querySelector("#chatWith");
const chatPresets = document.querySelector("#chatPresets");
const chatPresetNote = document.querySelector("#chatPresetNote");
const talkInputWrap = document.querySelector("#talkInputWrap");
const mentionMenu = document.querySelector("#mentionMenu");
canvas.tabIndex = -1;

const MUSIC_PREFERENCE_KEY = "still-room-music-enabled";
const MUSIC_VOLUME_KEY = "still-room-music-volume-v4";
const MUSIC_MODE_KEY = "still-room-music-mode";
const MUSIC_TRACK_KEY = "still-room-music-track-v2";
const AMBIENCE_ENABLED_KEY = "still-room-ambience-enabled-v3";
const AMBIENCE_VOLUME_KEY = "still-room-ambience-volume-v2";

function toAudioGain(uiVolume) {
  const v = Math.max(0, Math.min(1, Number(uiVolume) || 0));
  return Math.pow(v, 1.55) * 0.78;
}

function toAmbienceGain(uiVolume) {
  const v = Math.max(0, Math.min(1, Number(uiVolume) || 0));
  return Math.pow(v, 1.25) * 0.65;
}

function readMusicPreference() {
  try {
    return localStorage.getItem(MUSIC_PREFERENCE_KEY) !== "off";
  } catch {
    return true;
  }
}

function readMusicVolume() {
  try {
    const stored = localStorage.getItem(MUSIC_VOLUME_KEY);
    if (stored !== null && stored !== "") {
      const raw = Number(stored);
      if (Number.isFinite(raw) && raw >= 0 && raw <= 1) return raw;
    }
  } catch {
    // ignore storage errors
  }
  return 0.32;
}

function readAmbienceEnabled() {
  try {
    return localStorage.getItem(AMBIENCE_ENABLED_KEY) !== "off";
  } catch {
    return true;
  }
}

function readAmbienceVolume() {
  try {
    const stored = localStorage.getItem(AMBIENCE_VOLUME_KEY);
    if (stored !== null && stored !== "") {
      const raw = Number(stored);
      if (Number.isFinite(raw) && raw >= 0 && raw <= 1) return raw;
    }
  } catch {
    // ignore storage errors
  }
  return 0.55;
}

function readMusicMode() {
  try {
    const mode = localStorage.getItem(MUSIC_MODE_KEY);
    if (mode === "list" || mode === "single" || mode === "shuffle") return mode;
  } catch {
    // ignore storage errors
  }
  return "list";
}

let musicEnabled = readMusicPreference();
let musicPlayer = null;
let ambiencePlayer = null;
window.__stillRoomMusicStatus = () => ({
  enabled: musicEnabled,
  active: Boolean(musicPlayer && !musicPlayer.audio.paused),
  source: musicPlayer?.activeSource || "curated",
  trackTitle: musicPlayer?.currentTrack()?.title || null,
  trackUrl: musicPlayer?.currentTrack()?.url || null,
  currentTime: Number((musicPlayer?.audio.currentTime || 0).toFixed(2)),
  duration: Number.isFinite(musicPlayer?.audio.duration)
    ? Number(musicPlayer.audio.duration.toFixed(2))
    : null,
  volume: musicPlayer?.targetVolume ?? readMusicVolume(),
  mode: musicPlayer?.mode || readMusicMode(),
  curatedCount: musicPlayer?.curatedTracks.length || 0,
  localCount: musicPlayer?.localTracks.length || 0,
  panelOpen: Boolean(musicPanel && !musicPanel.hidden),
  ambience: ambiencePlayer?.getStatus() || null
});

const MODEL_VIEW_PREFERENCE_KEY = "still-room-model-view";

function readModelViewPreference() {
  try {
    return localStorage.getItem(MODEL_VIEW_PREFERENCE_KEY) !== "first";
  } catch {
    return true;
  }
}

let modelViewEnabled = !captureMode && readModelViewPreference();
let firstPersonFov = 18;
let selectedCharacterId = captureMode
  ? "male-stone"
  : sessionStorage.getItem("still-room-character");
let chatTargetId = null;
let chatTargetName = null;
let chatStarted = false;

const characterOptions = [
  {
    id: "male-stone",
    name: "岚川",
    gender: "男",
    note: "沉静的远行者",
    file: "/models/stillroom-cast/character-01.glb",
    portraitFile: "/character-portraits/character-01-face.webp?v=2",
    height: 1.78,
    skinWarmth: 0.48,
    skinnedModel: true,
    animationRig: "standard22",
    posture: { chestRelax: 0.08 }
  },
  {
    id: "male-pine",
    name: "远山",
    gender: "男",
    note: "从林线走来",
    file: "/models/stillroom-cast/character-02.glb",
    portraitFile: "/character-portraits/character-02-face.webp",
    height: 1.8,
    skinWarmth: 0,
    skinnedModel: true,
    animationRig: "standard22",
    posture: { chestRelax: 0.09, hipAdduct: 0.045, shinAdduct: 0.045, hipPitchFix: 0.055, armTuck: 0.032 }
  },
  {
    id: "male-frost",
    name: "墨岩",
    gender: "男",
    note: "稳重而克制",
    file: "/models/stillroom-cast/character-03.glb",
    portraitFile: "/character-portraits/character-03-face.webp",
    height: 1.79,
    skinWarmth: 0.22,
    skinnedModel: true,
    animationRig: "standard22",
    posture: { chestRelax: 0.06, hipAdduct: 0.068, shinAdduct: 0.072, armTuck: 0.032 }
  },
  {
    id: "female-moon",
    name: "晚禾",
    gender: "女",
    note: "温润从容",
    file: "/models/stillroom-cast/character-04.glb",
    portraitFile: "/character-portraits/character-04-face.webp?v=2",
    height: 1.66,
    skinWarmth: 0.62,
    skinnedModel: true,
    animationRig: "standard22"
  },
  {
    id: "female-star",
    name: "清和",
    gender: "女",
    note: "在草甸上停一停",
    file: "/models/stillroom-cast/character-05.glb",
    portraitFile: "/character-portraits/character-05-face.webp?v=2",
    height: 1.67,
    skinWarmth: 1.0,
    skinnedModel: true,
    animationRig: "standard22"
  },
  {
    id: "female-snow",
    name: "雪宁",
    gender: "女",
    note: "向着金山沉默",
    file: "/models/stillroom-cast/character-06.glb",
    portraitFile: "/character-portraits/character-06-face.webp?v=2",
    height: 1.66,
    skinWarmth: 1.0,
    skinnedModel: true,
    animationRig: "standard22"
  }
];

function createSafeWebGLRenderer() {
  const attempts = [
    { canvas, alpha: true, antialias: true, powerPreference: "default" },
    { canvas, alpha: true, antialias: false, powerPreference: "low-power" }
  ];
  let lastErr = null;
  for (const opts of attempts) {
    try {
      return new THREE.WebGLRenderer(opts);
    } catch (err) {
      lastErr = err;
    }
  }
  const msg = t("webglUnavailableMsg");
  if (weatherElement) weatherElement.textContent = t("webglUnavailableShort");
  const noteEl = document.querySelector(".registration-copy small");
  if (noteEl) {
    noteEl.textContent = msg;
    noteEl.style.color = "#f6c98e";
  }
  if (registrationForm) {
    registrationForm.addEventListener("submit", (e) => {
      e.preventDefault();
      if (noteEl) noteEl.textContent = msg;
    });
  }
  throw lastErr || new Error("WebGL context unavailable");
}

function detectSoftwareRenderer(gl) {
  try {
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    const rendererStr = String(
      (ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : "") ||
        gl.getParameter(gl.RENDERER) ||
        ""
    );
    return /SwiftShader|Software|llvmpipe|Basic Render Driver|Mesa OffScreen|ANGLE.*Warp/i.test(
      rendererStr
    );
  } catch {
    return false;
  }
}

function computeTargetPixelRatio(width, height, softMode) {
  const dpr = window.devicePixelRatio || 1;
  const maxPixels = softMode ? 1024 * 600 : 1920 * 1080;
  const maxDpr = softMode ? 0.75 : 1.15;
  const areaScale = Math.sqrt(maxPixels / Math.max(1, width * height));
  return Math.max(0.5, Math.min(dpr, maxDpr, areaScale));
}

const renderer = createSafeWebGLRenderer();
const isSoftwareRenderer = detectSoftwareRenderer(renderer.getContext());
renderer.setPixelRatio(
  computeTargetPixelRatio(window.innerWidth, window.innerHeight, isSoftwareRenderer)
);
renderer.setSize(window.innerWidth, window.innerHeight, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
// Bespoke contact shadows ground avatars/campground props; sunLight's peak shadow frustum
// doesn't reach the meadow anyway, so disabling the shadow pass cuts GPU load & shader churn.
renderer.shadowMap.enabled = false;
window.__stillRoomPerfMode = isSoftwareRenderer ? "software-light" : "hardware-balanced";

if (isSoftwareRenderer && webviewBanner && !captureMode && webviewBanner.hidden) {
  const bannerSpan = webviewBanner.querySelector("span");
  if (bannerSpan) {
    bannerSpan.dataset.i18n = "softwareGpuHint";
    bannerSpan.textContent = t("softwareGpuHint");
  }
  webviewBanner.hidden = false;
}

function createSafe2DCanvas(width, height) {
  const c = document.createElement("canvas");
  c.width = width;
  c.height = height;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  return { canvas: c, ctx };
}

// Convert procedural 2D canvases to raw CPU-backed DataTextures so Windows/Chromium GPU
// 2D-canvas->WebGL mailbox transfers can never silently upload blank (0,0,0,0) black textures.
function canvasToSafeTexture(
  sourceCanvas,
  {
    colorSpace = THREE.SRGBColorSpace,
    wrapS = THREE.ClampToEdgeWrapping,
    wrapT = THREE.ClampToEdgeWrapping,
    repeat = null,
    anisotropy = 1,
    generateMipmaps = true
  } = {}
) {
  const w = sourceCanvas.width;
  const h = sourceCanvas.height;
  const ctx = sourceCanvas.getContext("2d", { willReadFrequently: true });
  const imgData = ctx.getImageData(0, 0, w, h);
  const bytes = new Uint8Array(imgData.data.buffer.slice(0));
  const tex = new THREE.DataTexture(bytes, w, h, THREE.RGBAFormat);
  const isPOT = (n) => n > 0 && (n & (n - 1)) === 0;
  const canMip = generateMipmaps && (renderer.capabilities.isWebGL2 || (isPOT(w) && isPOT(h)));
  tex.flipY = true;
  tex.colorSpace = colorSpace;
  tex.wrapS = wrapS;
  tex.wrapT = wrapT;
  if (repeat) tex.repeat.set(repeat[0], repeat[1]);
  tex.generateMipmaps = canMip;
  tex.minFilter = canMip ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  // Release temporary 2D canvas backing store immediately to keep browser GPU/RAM lean.
  sourceCanvas.width = 0;
  sourceCanvas.height = 0;
  return tex;
}

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x8095ab, 0.0022);

const camera = new THREE.PerspectiveCamera(37, window.innerWidth / window.innerHeight, 0.1, 700);
camera.position.set(0, 8.6, 78);
camera.rotation.order = "YXZ";
const firstPersonPosition = camera.position.clone();

let yaw = -0.018;
let pitch = 0.105;
let yawTarget = yaw;
let pitchTarget = pitch;
let defaultYaw = yaw;
let sceneEntered = captureMode;
let seated = false;
let targetEyeY = camera.position.y;
let cameraEyeY = camera.position.y;
let standingEyeY = camera.position.y;
let seatedEyeY = camera.position.y - 3.25;
let realTerrainReady = false;
let realTerrainShader = null;
let snowSparkles = null;
let snowSparkleUniforms = null;
let meadowGrassWind = null;
let meadowHeightFunction = null;
let meadowCampground = null;
const meadowObstacles = [];
const meadowSeats = [];
const meadowSeatPickables = [];
let activeSeat = null;
let nearbySeat = null;
let standExitTarget = null;
let walkTarget = null;
let lastSeatPromptKey = "";
const seatRaycaster = new THREE.Raycaster();
const seatPointerNdc = new THREE.Vector2();
const walkGroundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const walkHitPoint = new THREE.Vector3();
let avatarSceneReady = false;
let localAvatar = null;
let selfAvatarId = null;
let avatarSendAt = 0;
const activeMoveKeys = new Set();
const remoteAvatars = new Map();
const avatarWalkOrigin = new THREE.Vector3();
const avatarForward = new THREE.Vector3(0, 0, -1);
const avatarLateral = new THREE.Vector3(1, 0, 0);
const avatarViewForward = new THREE.Vector3(0, 0, -1);
const avatarViewRight = new THREE.Vector3(1, 0, 0);
const avatarMoveVector = new THREE.Vector3();
const avatarCameraTarget = new THREE.Vector3();
const avatarCameraLook = new THREE.Vector3();
const avatarCameraDesired = new THREE.Vector3();
const alpenglowDirectionWorld = new THREE.Vector3();
const activeLookKeys = new Set();
let lastFrameTime = performance.now();
if (captureMode) {
  entryScreen.hidden = true;
  characterScreen.hidden = true;
}

function applyCameraRotation() {
  camera.rotation.set(pitch, yaw, 0, "YXZ");
}

applyCameraRotation();

const DEFAULT_CURATED_TRACKS = [
  {
    id: "debussy-clair-de-lune",
    title: "月光",
    titleEn: "Clair de Lune",
    artist: "德彪西 · 钢琴实录 (Public Domain)",
    artistEn: "Debussy · Solo Piano (Public Domain)",
    url: "/audio/01-debussy-clair-de-lune.mp3",
    duration: 303.2
  },
  {
    id: "satie-gymnopedie-1",
    title: "吉诺佩蒂第一号",
    titleEn: "Gymnopédie No. 1",
    artist: "萨蒂 · 钢琴实录 (Public Domain)",
    artistEn: "Satie · Solo Piano (Public Domain)",
    url: "/audio/02-satie-gymnopedie-1.mp3",
    duration: 181.7
  },
  {
    id: "bach-cello-suite-1",
    title: "大提琴前奏曲",
    titleEn: "Cello Suite No. 1",
    artist: "巴赫 · 无伴奏大提琴 (CC0)",
    artistEn: "Bach · Solo Cello (CC0)",
    url: "/audio/04-bach-cello-suite-1-prelude.mp3",
    duration: 154.7
  },
  {
    id: "chopin-nocturne-op9-no2",
    title: "降E大调夜曲",
    titleEn: "Nocturne Op. 9",
    artist: "肖邦 · 钢琴实录 (Public Domain)",
    artistEn: "Chopin · Solo Piano (Public Domain)",
    url: "/audio/03-chopin-nocturne-op9-no2.mp3",
    duration: 270.7
  },
  {
    id: "satie-gnossienne-1",
    title: "玄秘曲第一号",
    titleEn: "Gnossienne No. 1",
    artist: "萨蒂 · 钢琴实录 (Public Domain)",
    artistEn: "Satie · Solo Piano (Public Domain)",
    url: "/audio/05-satie-gnossienne-1.mp3",
    duration: 218.0
  },
  {
    id: "beethoven-moonlight-1",
    title: "月光奏鸣曲",
    titleEn: "Moonlight Sonata",
    artist: "贝多芬 · 钢琴实录 (Public Domain)",
    artistEn: "Beethoven · Solo Piano (Public Domain)",
    url: "/audio/06-beethoven-moonlight-1.mp3",
    duration: 331.6
  }
];

const DEFAULT_EXTERNAL_PLAYLISTS = [
  {
    id: "netease",
    labelZh: "网易云音乐 · 治愈民谣",
    labelEn: "NetEase Cloud Music",
    lang: "zh",
    url: "https://music.163.com/#/discover/playlist/?cat=%E6%B0%91%E8%B0%A3"
  },
  {
    id: "qqmusic",
    labelZh: "QQ 音乐 · 华语经典",
    labelEn: "QQ Music",
    lang: "zh",
    url: "https://y.qq.com/n/ryqq/category"
  },
  {
    id: "spotify",
    labelZh: "Spotify · 静心原声",
    labelEn: "Spotify · Acoustic Calm",
    lang: "all",
    url: "https://open.spotify.com/search/peaceful%20acoustic%20mountain/playlists"
  },
  {
    id: "youtube",
    labelZh: "YouTube · Lofi 电台",
    labelEn: "YouTube · Lofi & Calm",
    lang: "en",
    url: "https://www.youtube.com/results?search_query=peaceful+mountain+acoustic+lofi"
  }
];

function formatMusicTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const whole = Math.floor(seconds);
  const mins = Math.floor(whole / 60);
  const secs = whole % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

function createMusicPlayer() {
  const audio = new Audio();
  audio.preload = "metadata";
  audio.crossOrigin = "anonymous";

  const tabId = `tab-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const audioSyncChannel =
    typeof BroadcastChannel !== "undefined"
      ? new BroadcastChannel("stillroom-audio-sync")
      : null;

  const state = {
    audio,
    audioCtx: null,
    analyser: null,
    mediaSource: null,
    freqBins: null,
    smoothedBars: new Float32Array(32),
    audioEnergy: 0,
    curatedTracks: DEFAULT_CURATED_TRACKS.map((t) => ({ ...t })),
    externalPlaylists: DEFAULT_EXTERNAL_PLAYLISTS.map((p) => ({ ...p })),
    localTracks: [],
    activeSource: "curated",
    viewingTab: "curated",
    curatedIndex: 0,
    localIndex: 0,
    targetVolume: readMusicVolume(),
    mode: readMusicMode(),
    fadeRaf: 0,
    seeking: false,
    autoplayPending: false,
    loadedKey: "",
    activeList() {
      return state.activeSource === "local" && state.localTracks.length
        ? state.localTracks
        : state.curatedTracks;
    },
    activeIndex() {
      return state.activeSource === "local" && state.localTracks.length
        ? state.localIndex
        : state.curatedIndex;
    },
    currentTrack() {
      const list = state.activeList();
      if (!list.length) return null;
      const idx = Math.max(0, Math.min(state.activeIndex(), list.length - 1));
      return list[idx];
    }
  };

  function claimAudioOwnership() {
    try {
      audioSyncChannel?.postMessage({ type: "claim", tabId });
      localStorage.setItem("still-room-audio-owner", `${tabId}:${Date.now()}`);
    } catch {
      // ignore cross-tab sync errors
    }
  }

  function handleExternalClaim(otherTabId) {
    if (!otherTabId || otherTabId === tabId) return;
    if (!audio.paused) {
      pauseCurrent(false);
    }
  }

  audioSyncChannel?.addEventListener("message", (event) => {
    if (event.data?.type === "claim") {
      handleExternalClaim(event.data.tabId);
    }
  });
  window.addEventListener("storage", (event) => {
    if (event.key === "still-room-audio-owner" && typeof event.newValue === "string") {
      handleExternalClaim(event.newValue.split(":")[0]);
    }
  });

  function ensureAudioAnalyser() {
    if (state.analyser) {
      if (state.audioCtx?.state === "suspended") {
        state.audioCtx.resume().catch(() => {});
      }
      return state.analyser;
    }
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      const ctx = new AudioCtx();
      const source = ctx.createMediaElementSource(audio);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 128;
      analyser.smoothingTimeConstant = 0.78;
      source.connect(analyser);
      analyser.connect(ctx.destination);
      state.audioCtx = ctx;
      state.mediaSource = source;
      state.analyser = analyser;
      state.freqBins = new Uint8Array(analyser.frequencyBinCount);
      if (ctx.state === "suspended") {
        ctx.resume().catch(() => {});
      }
      return analyser;
    } catch {
      return null;
    }
  }

  try {
    const savedId = localStorage.getItem(MUSIC_TRACK_KEY);
    if (savedId) {
      const idx = state.curatedTracks.findIndex((t) => t.id === savedId);
      if (idx >= 0) state.curatedIndex = idx;
    }
  } catch {
    // ignore storage errors
  }

  audio.volume = toAudioGain(state.targetVolume);
  if (musicVolumeInput) {
    musicVolumeInput.value = String(Math.round(state.targetVolume * 100));
  }

  function cancelFade() {
    if (state.fadeRaf) {
      cancelAnimationFrame(state.fadeRaf);
      state.fadeRaf = 0;
    }
  }

  function fadeVolumeTo(target, durationMs, onDone) {
    cancelFade();
    const startVol = audio.volume;
    const clampedTarget = Math.max(0, Math.min(1, target));
    if (durationMs <= 16 || Math.abs(clampedTarget - startVol) < 0.005) {
      audio.volume = clampedTarget;
      onDone?.();
      return;
    }
    const startAt = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - startAt) / durationMs);
      audio.volume = Math.max(0, Math.min(1, startVol + (clampedTarget - startVol) * t));
      if (t < 1) {
        state.fadeRaf = requestAnimationFrame(step);
      } else {
        state.fadeRaf = 0;
        onDone?.();
      }
    };
    state.fadeRaf = requestAnimationFrame(step);
  }

  function updateButtonAndNowPlaying() {
    const modeLabels = {
      list: t("musicModeList"),
      single: t("musicModeSingle"),
      shuffle: t("musicModeShuffle")
    };
    const track = state.currentTrack();
    const label = track ? trackLabel(track) : null;
    const isPlaying = musicEnabled && !audio.paused;
    if (musicButton) {
      const maxLen = getLang() === "en" ? 14 : 8;
      const shortTitle = label?.title
        ? label.title.length > maxLen
          ? `${label.title.slice(0, maxLen)}…`
          : label.title
        : t("musicPlay");
      musicButton.textContent = isPlaying
        ? t("musicBtnOn", { title: shortTitle })
        : musicEnabled && state.autoplayPending
          ? t("musicBtnTap")
          : t("musicBtnOff");
      musicButton.setAttribute("aria-pressed", String(isPlaying));
      musicButton.setAttribute(
        "aria-label",
        isPlaying ? t("musicBtnPlayingAria", { title: label?.title || "" }) : t("musicBtnOpenAria")
      );
    }
    if (musicTrackTitle) {
      musicTrackTitle.textContent = label ? label.title : t("musicNoTrack");
    }
    if (musicTrackArtist) {
      const prefix = state.activeSource === "local" ? t("musicSourceLocal") : t("musicSourceCurated");
      musicTrackArtist.textContent = label
        ? `${prefix} · ${label.artist || t("musicLocalAudio")}`
        : t("musicSelectPrompt");
    }
    if (musicPlayBtn) {
      musicPlayBtn.textContent = isPlaying ? t("musicPause") : t("musicPlay");
    }
    if (musicModeBtn) {
      musicModeBtn.textContent = modeLabels[state.mode] || modeLabels.list;
    }
    const dur = Number.isFinite(audio.duration) ? audio.duration : track?.duration || 0;
    if (musicDuration) {
      musicDuration.textContent = formatMusicTime(dur);
    }
    if (!state.seeking) {
      if (musicCurrentTime) {
        musicCurrentTime.textContent = formatMusicTime(audio.currentTime || 0);
      }
      if (musicSeek) {
        const ratio = dur > 0 ? Math.min(1, Math.max(0, (audio.currentTime || 0) / dur)) : 0;
        musicSeek.value = String(Math.round(ratio * 1000));
      }
    }
  }

  function renderLists() {
    if (musicTabCurated && musicTabLocal && musicCuratedPane && musicLocalPane) {
      const showLocal = state.viewingTab === "local";
      musicTabCurated.classList.toggle("is-active", !showLocal);
      musicTabLocal.classList.toggle("is-active", showLocal);
      musicTabCurated.setAttribute("aria-selected", String(!showLocal));
      musicTabLocal.setAttribute("aria-selected", String(showLocal));
      musicTabLocal.textContent = state.localTracks.length
        ? t("musicTabLocalCount", { n: state.localTracks.length })
        : t("musicTabLocal");
      musicCuratedPane.hidden = showLocal;
      musicLocalPane.hidden = !showLocal;
    }

    if (musicClearLocalBtn) {
      musicClearLocalBtn.hidden = state.localTracks.length === 0;
    }

    if (musicCuratedList) {
      musicCuratedList.replaceChildren();
      state.curatedTracks.forEach((track, idx) => {
        const active = state.activeSource === "curated" && state.curatedIndex === idx;
        const label = trackLabel(track);
        const row = document.createElement("button");
        row.type = "button";
        row.className = `music-item${active ? " is-active" : ""}`;
        row.setAttribute("role", "option");
        row.setAttribute("aria-selected", String(active));
        const main = document.createElement("span");
        main.className = "music-item-main";
        const strong = document.createElement("strong");
        strong.textContent = label.title;
        const sub = document.createElement("span");
        sub.textContent = label.artist || t("musicDefaultArtist");
        main.append(strong, sub);
        const right = document.createElement("span");
        right.className = "music-item-right";
        right.textContent = track.duration ? formatMusicTime(track.duration) : "";
        row.append(main, right);
        row.addEventListener("click", () => {
          selectTrack("curated", idx, true);
        });
        musicCuratedList.append(row);
      });
    }

    if (musicLocalList) {
      musicLocalList.replaceChildren();
      if (!state.localTracks.length) {
        const empty = document.createElement("p");
        empty.className = "music-empty";
        empty.textContent = t("musicLocalEmpty");
        musicLocalList.append(empty);
      } else {
        state.localTracks.forEach((track, idx) => {
          const active = state.activeSource === "local" && state.localIndex === idx;
          const row = document.createElement("div");
          row.className = `music-item${active ? " is-active" : ""}`;
          row.setAttribute("role", "option");
          row.setAttribute("aria-selected", String(active));
          row.tabIndex = 0;

          const main = document.createElement("span");
          main.className = "music-item-main";
          const strong = document.createElement("strong");
          strong.textContent = track.title;
          const sub = document.createElement("span");
          sub.textContent = track.artist || t("musicLocalFile");
          main.append(strong, sub);

          const right = document.createElement("span");
          right.className = "music-item-right";
          const durSpan = document.createElement("span");
          durSpan.textContent = track.duration ? formatMusicTime(track.duration) : "--:--";
          const rmBtn = document.createElement("button");
          rmBtn.type = "button";
          rmBtn.className = "music-item-remove";
          rmBtn.setAttribute("aria-label", t("musicRemoveAria", { title: track.title }));
          rmBtn.textContent = "×";
          rmBtn.addEventListener("click", (ev) => {
            ev.stopPropagation();
            removeLocalTrack(idx);
          });
          right.append(durSpan, rmBtn);

          row.append(main, right);
          row.addEventListener("click", () => selectTrack("local", idx, true));
          row.addEventListener("keydown", (ev) => {
            if (ev.key === "Enter" || ev.key === " ") {
              ev.preventDefault();
              selectTrack("local", idx, true);
            }
          });
          musicLocalList.append(row);
        });
      }
    }
    renderExternalPlaylists();
  }

  function renderExternalPlaylists() {
    if (!musicExternalCard || !musicExternalLinks) return;
    const lang = getLang();
    const items = (state.externalPlaylists || []).filter(
      (item) => item && item.url && (!item.lang || item.lang === "all" || item.lang === lang)
    );
    musicExternalCard.hidden = items.length === 0;
    musicExternalLinks.replaceChildren();
    for (const item of items) {
      const a = document.createElement("a");
      a.className = "music-external-pill";
      a.href = item.url;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.textContent = lang === "en" ? item.labelEn || item.labelZh : item.labelZh || item.labelEn;
      a.addEventListener("click", () => {
        // Pause built-in classical piano cleanly so user's external music app plays without clashing
        if (!audio.paused) {
          pauseCurrent(true);
        }
        const titleEl = musicExternalCard.querySelector(".music-external-title");
        if (titleEl) titleEl.textContent = t("musicExternalPausedHint");
      });
      musicExternalLinks.append(a);
    }
  }

  function loadCurrentTrack(resetTime = false) {
    const track = state.currentTrack();
    if (!track) return false;
    const key = `${state.activeSource}:${track.id}:${track.url}`;
    if (state.loadedKey !== key) {
      state.loadedKey = key;
      audio.src = state.activeSource === "curated" ? assetUrl(track.url) : track.url;
    } else if (resetTime) {
      audio.currentTime = 0;
    }
    if (state.activeSource === "curated") {
      try {
        localStorage.setItem(MUSIC_TRACK_KEY, track.id);
      } catch {
        // ignore
      }
    }
    renderLists();
    updateButtonAndNowPlaying();
    return true;
  }

  function playCurrent(fadeMs = 360) {
    if (captureMode) return;
    if (!loadCurrentTrack(false)) return;
    ensureAudioAnalyser();
    claimAudioOwnership();
    musicEnabled = true;
    try {
      localStorage.setItem(MUSIC_PREFERENCE_KEY, "on");
    } catch {
      // ignore
    }
    cancelFade();
    audio.volume = 0;
    const promise = audio.play();
    if (promise && typeof promise.then === "function") {
      promise
        .then(() => {
          state.autoplayPending = false;
          fadeVolumeTo(toAudioGain(state.targetVolume), fadeMs);
          updateButtonAndNowPlaying();
        })
        .catch(() => {
          state.autoplayPending = true;
          updateButtonAndNowPlaying();
          const resumeOnce = () => {
            window.removeEventListener("pointerdown", resumeOnce, true);
            window.removeEventListener("keydown", resumeOnce, true);
            if (musicEnabled && sceneEntered && state.autoplayPending) {
              playCurrent(300);
            }
          };
          window.addEventListener("pointerdown", resumeOnce, true);
          window.addEventListener("keydown", resumeOnce, true);
        });
    } else {
      state.autoplayPending = false;
      fadeVolumeTo(toAudioGain(state.targetVolume), fadeMs);
      updateButtonAndNowPlaying();
    }
  }

  function pauseCurrent(persistOff = true) {
    state.autoplayPending = false;
    if (persistOff) {
      musicEnabled = false;
      try {
        localStorage.setItem(MUSIC_PREFERENCE_KEY, "off");
      } catch {
        // ignore
      }
    }
    fadeVolumeTo(0, 260, () => {
      audio.pause();
      audio.volume = toAudioGain(state.targetVolume);
      updateButtonAndNowPlaying();
    });
    updateButtonAndNowPlaying();
  }

  function selectTrack(source, index, autoPlay = true) {
    const list = source === "local" ? state.localTracks : state.curatedTracks;
    if (!list.length) return;
    state.activeSource = source;
    const safeIdx = ((index % list.length) + list.length) % list.length;
    if (source === "local") state.localIndex = safeIdx;
    else state.curatedIndex = safeIdx;
    loadCurrentTrack(true);
    if (autoPlay) playCurrent(280);
  }

  function stepTrack(deltaStep) {
    const list = state.activeList();
    if (!list.length) return;
    if (state.mode === "shuffle" && list.length > 1) {
      const cur = state.activeIndex();
      let next = cur;
      while (next === cur) {
        next = Math.floor(Math.random() * list.length);
      }
      selectTrack(state.activeSource, next, true);
      return;
    }
    selectTrack(state.activeSource, state.activeIndex() + deltaStep, true);
  }

  function probeLocalDuration(track) {
    const probe = new Audio();
    probe.preload = "metadata";
    probe.src = track.url;
    probe.addEventListener("loadedmetadata", () => {
      if (Number.isFinite(probe.duration) && probe.duration > 0) {
        track.duration = probe.duration;
        renderLists();
        updateButtonAndNowPlaying();
      }
      probe.src = "";
    });
  }

  function importLocalFiles(fileList) {
    const files = [...(fileList || [])].filter((file) => {
      if (!file) return false;
      if (file.type && file.type.startsWith("audio/")) return true;
      return /\.(mp3|m4a|wav|flac|ogg|aac|opus|webm)$/i.test(file.name || "");
    });
    if (!files.length) return false;

    const startIndex = state.localTracks.length;
    for (const file of files) {
      const url = URL.createObjectURL(file);
      const cleanTitle = (file.name || t("musicTabLocal")).replace(/\.[^.]+$/, "");
      const sizeMb = (file.size / 1048576).toFixed(1);
      const track = {
        id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        title: cleanTitle,
        artist: t("musicLocalWithSize", { size: sizeMb }),
        url,
        duration: null
      };
      state.localTracks.push(track);
      probeLocalDuration(track);
    }

    state.viewingTab = "local";
    renderLists();
    selectTrack("local", startIndex, true);
    return true;
  }

  function removeLocalTrack(idx) {
    const removed = state.localTracks[idx];
    if (!removed) return;
    const wasPlayingRemoved = state.activeSource === "local" && state.localIndex === idx;
    URL.revokeObjectURL(removed.url);
    state.localTracks.splice(idx, 1);

    if (state.activeSource === "local") {
      if (!state.localTracks.length) {
        state.localIndex = 0;
        state.activeSource = "curated";
        loadCurrentTrack(false);
        if (musicEnabled && !audio.paused) playCurrent(260);
      } else {
        if (idx < state.localIndex) state.localIndex -= 1;
        state.localIndex = Math.min(state.localIndex, state.localTracks.length - 1);
        if (wasPlayingRemoved) {
          selectTrack("local", state.localIndex, musicEnabled);
        }
      }
    }
    renderLists();
    updateButtonAndNowPlaying();
  }

  function clearLocalTracks() {
    for (const track of state.localTracks) {
      URL.revokeObjectURL(track.url);
    }
    state.localTracks = [];
    state.localIndex = 0;
    if (state.activeSource === "local") {
      state.activeSource = "curated";
      loadCurrentTrack(false);
      if (musicEnabled) playCurrent(260);
    }
    renderLists();
    updateButtonAndNowPlaying();
  }

  async function refreshCuratedPlaylist() {
    const endpoints = ["/api/playlist", "/audio/playlist.json"];
    for (const endpoint of endpoints) {
      try {
        const res = await fetch(endpoint, { cache: "no-store" });
        const ct = res.headers.get("content-type") || "";
        if (!res.ok || !ct.includes("json")) continue;
        const data = await res.json();
        if (Array.isArray(data?.externalPlaylists) && data.externalPlaylists.length) {
          state.externalPlaylists = data.externalPlaylists;
        }
        if (Array.isArray(data?.tracks) && data.tracks.length) {
          const currentId = state.curatedTracks[state.curatedIndex]?.id;
          state.curatedTracks = data.tracks;
          const keepIdx = currentId
            ? state.curatedTracks.findIndex((t) => t.id === currentId)
            : 0;
          state.curatedIndex = keepIdx >= 0 ? keepIdx : 0;
          renderLists();
          updateButtonAndNowPlaying();
          return;
        }
      } catch {
        // try next source
      }
    }
  }

  audio.addEventListener("timeupdate", updateButtonAndNowPlaying);
  audio.addEventListener("loadedmetadata", updateButtonAndNowPlaying);
  audio.addEventListener("play", updateButtonAndNowPlaying);
  audio.addEventListener("pause", updateButtonAndNowPlaying);
  audio.addEventListener("ended", () => {
    if (state.mode === "single") {
      audio.currentTime = 0;
      playCurrent(120);
      return;
    }
    stepTrack(1);
  });
  audio.addEventListener("error", () => {
    const list = state.activeList();
    if (musicEnabled && list.length > 1) {
      window.setTimeout(() => stepTrack(1), 600);
    }
  });

  musicTabCurated?.addEventListener("click", () => {
    state.viewingTab = "curated";
    renderLists();
  });
  musicTabLocal?.addEventListener("click", () => {
    state.viewingTab = "local";
    renderLists();
  });
  musicClose?.addEventListener("click", () => setMusicPanelOpen(false));
  musicPlayBtn?.addEventListener("click", () => {
    if (musicEnabled && !audio.paused) pauseCurrent(true);
    else playCurrent(260);
  });
  musicPrevBtn?.addEventListener("click", () => stepTrack(-1));
  musicNextBtn?.addEventListener("click", () => stepTrack(1));
  musicModeBtn?.addEventListener("click", () => {
    const order = ["list", "single", "shuffle"];
    state.mode = order[(order.indexOf(state.mode) + 1) % order.length];
    try {
      localStorage.setItem(MUSIC_MODE_KEY, state.mode);
    } catch {
      // ignore
    }
    updateButtonAndNowPlaying();
  });

  musicVolumeInput?.addEventListener("input", () => {
    const vol = Math.max(0, Math.min(1, Number(musicVolumeInput.value) / 100));
    state.targetVolume = vol;
    cancelFade();
    audio.volume = toAudioGain(vol);
    try {
      localStorage.setItem(MUSIC_VOLUME_KEY, String(vol));
    } catch {
      // ignore
    }
  });

  musicSeek?.addEventListener("pointerdown", () => {
    state.seeking = true;
  });
  musicSeek?.addEventListener("input", () => {
    const dur = Number.isFinite(audio.duration)
      ? audio.duration
      : state.currentTrack()?.duration || 0;
    if (dur > 0 && musicCurrentTime) {
      musicCurrentTime.textContent = formatMusicTime((Number(musicSeek.value) / 1000) * dur);
    }
  });
  const commitSeek = () => {
    state.seeking = false;
    const dur = Number.isFinite(audio.duration) ? audio.duration : 0;
    if (dur > 0 && musicSeek) {
      audio.currentTime = Math.min(dur - 0.1, Math.max(0, (Number(musicSeek.value) / 1000) * dur));
    }
    updateButtonAndNowPlaying();
  };
  musicSeek?.addEventListener("change", commitSeek);
  musicSeek?.addEventListener("pointerup", commitSeek);

  musicPickLocalBtn?.addEventListener("click", () => {
    musicLocalInput?.click();
  });
  musicLocalInput?.addEventListener("change", () => {
    if (musicLocalInput.files?.length) {
      importLocalFiles(musicLocalInput.files);
      musicLocalInput.value = "";
    }
  });
  musicClearLocalBtn?.addEventListener("click", clearLocalTracks);

  // Drag-and-drop local music files onto the music panel or drop zone
  const attachDropTarget = (el) => {
    if (!el) return;
    el.addEventListener("dragover", (event) => {
      event.preventDefault();
      musicPanel?.classList.add("is-dragover");
    });
    el.addEventListener("dragleave", (event) => {
      if (event.currentTarget === event.target) {
        musicPanel?.classList.remove("is-dragover");
      }
    });
    el.addEventListener("drop", (event) => {
      event.preventDefault();
      musicPanel?.classList.remove("is-dragover");
      if (event.dataTransfer?.files?.length) {
        importLocalFiles(event.dataTransfer.files);
      }
    });
  };
  attachDropTarget(musicPanel);
  attachDropTarget(musicLocalDrop);

  renderLists();
  updateButtonAndNowPlaying();
  refreshCuratedPlaylist();

  return Object.assign(state, {
    playCurrent,
    pauseCurrent,
    selectTrack,
    importLocalFiles,
    updateButtonAndNowPlaying,
    renderLists
  });
}

function setMusicPanelOpen(open) {
  if (!musicPanel || !musicButton) return;
  musicPanel.hidden = !open;
  musicButton.setAttribute("aria-expanded", String(open));
  document.body.classList.toggle("music-open", open);
}

function ensureMusicPlayer() {
  if (!musicPlayer) musicPlayer = createMusicPlayer();
  return musicPlayer;
}

function updateMusicButton() {
  if (musicPlayer) {
    musicPlayer.updateButtonAndNowPlaying();
    return;
  }
  if (!musicButton) return;
  musicButton.textContent = musicEnabled ? t("musicBtnDefaultOn") : t("musicBtnOff");
  musicButton.setAttribute("aria-pressed", String(musicEnabled));
}

function startBackgroundMusic() {
  if (captureMode || !sceneEntered || !musicEnabled) return;
  ensureMusicPlayer().playCurrent(420);
}

function stopBackgroundMusic() {
  musicPlayer?.pauseCurrent(false);
}

function setMusicEnabled(enabled) {
  musicEnabled = Boolean(enabled);
  try {
    localStorage.setItem(MUSIC_PREFERENCE_KEY, musicEnabled ? "on" : "off");
  } catch {
    // ignore
  }
  if (musicEnabled && sceneEntered && !captureMode) {
    startBackgroundMusic();
  } else {
    musicPlayer?.pauseCurrent(true);
    updateMusicButton();
  }
}

function createAmbiencePlayer() {
  const windAudio = new Audio();
  windAudio.loop = true;
  windAudio.preload = "none";
  windAudio.crossOrigin = "anonymous";

  const rainAudio = new Audio();
  rainAudio.loop = true;
  rainAudio.preload = "none";
  rainAudio.crossOrigin = "anonymous";

  let enabled = readAmbienceEnabled();
  let uiVolume = readAmbienceVolume();
  let isRainy = false;
  let started = false;
  let windSrcSet = false;
  let rainSrcSet = false;
  let autoplayBlocked = false;
  let fadeRaf = 0;

  function cancelFade() {
    if (fadeRaf) {
      cancelAnimationFrame(fadeRaf);
      fadeRaf = 0;
    }
  }

  function updateUi() {
    if (ambienceToggle) {
      ambienceToggle.setAttribute("aria-pressed", String(enabled));
    }
    if (ambienceLabel) {
      ambienceLabel.textContent = enabled ? t("ambienceWindOn") : t("ambienceWindOff");
    }
    if (ambienceVolumeInput) {
      ambienceVolumeInput.value = String(Math.round(uiVolume * 100));
    }
  }

  function applyVolumes(durationMs = 420) {
    cancelFade();
    const targetWind = enabled ? toAmbienceGain(uiVolume) : 0;
    const targetRain = enabled && isRainy ? targetWind * 0.78 : 0;
    const startWind = windAudio.volume;
    const startRain = rainAudio.volume;
    if (durationMs <= 16) {
      windAudio.volume = targetWind;
      rainAudio.volume = targetRain;
      if (!enabled) {
        windAudio.pause();
        rainAudio.pause();
      } else if (!isRainy) {
        rainAudio.pause();
      }
      return;
    }
    const startAt = performance.now();
    const step = (now) => {
      const k = Math.min(1, (now - startAt) / durationMs);
      windAudio.volume = Math.max(0, Math.min(1, startWind + (targetWind - startWind) * k));
      rainAudio.volume = Math.max(0, Math.min(1, startRain + (targetRain - startRain) * k));
      if (k < 1) {
        fadeRaf = requestAnimationFrame(step);
      } else {
        fadeRaf = 0;
        if (!enabled) {
          windAudio.pause();
          rainAudio.pause();
        } else if (!isRainy) {
          rainAudio.pause();
        }
      }
    };
    fadeRaf = requestAnimationFrame(step);
  }

  function armAutoplayUnlock() {
    if (autoplayBlocked) return;
    autoplayBlocked = true;
    const resume = () => {
      window.removeEventListener("pointerdown", resume, true);
      window.removeEventListener("keydown", resume, true);
      autoplayBlocked = false;
      if (enabled && sceneEntered && !captureMode) {
        start();
      }
    };
    window.addEventListener("pointerdown", resume, true);
    window.addEventListener("keydown", resume, true);
  }

  function start() {
    if (captureMode || !sceneEntered || !enabled) return;
    started = true;
    if (!windSrcSet) {
      windSrcSet = true;
      windAudio.src = assetUrl("/audio/ambience/alpine-wind-v2.mp3");
    }
    if (windAudio.paused) {
      windAudio.volume = 0;
      const p = windAudio.play();
      if (p && typeof p.then === "function") {
        p.then(() => applyVolumes(900)).catch(() => armAutoplayUnlock());
      } else {
        applyVolumes(900);
      }
    } else {
      applyVolumes(450);
    }
    updateUi();
  }

  function setEnabled(next) {
    enabled = Boolean(next);
    try {
      localStorage.setItem(AMBIENCE_ENABLED_KEY, enabled ? "on" : "off");
    } catch {
      // ignore
    }
    if (enabled && sceneEntered && !captureMode) {
      start();
    } else {
      applyVolumes(320);
    }
    updateUi();
  }

  function ensurePlaying() {
    if (!enabled) setEnabled(true);
    else if (sceneEntered && !captureMode) start();
  }

  function setRainy() {
    // Rain ambience intentionally disabled per user preference so the scene stays crisp & noise-free
    isRainy = false;
  }

  function stop() {
    cancelFade();
    windAudio.pause();
    rainAudio.pause();
  }

  ambienceToggle?.addEventListener("click", () => {
    setEnabled(!enabled);
  });

  ambienceVolumeInput?.addEventListener("input", () => {
    uiVolume = Math.max(0, Math.min(1, Number(ambienceVolumeInput.value) / 100));
    try {
      localStorage.setItem(AMBIENCE_VOLUME_KEY, String(uiVolume));
    } catch {
      // ignore
    }
    if (!enabled && uiVolume > 0.02) {
      setEnabled(true);
      return;
    }
    applyVolumes(80);
  });

  updateUi();
  return {
    start,
    stop,
    setEnabled,
    ensurePlaying,
    setRainy,
    updateUi,
    getStatus: () => ({
      enabled,
      volume: uiVolume,
      rainy: isRainy,
      windActive: !windAudio.paused,
      rainActive: !rainAudio.paused
    })
  };
}

ensureMusicPlayer();
ambiencePlayer = createAmbiencePlayer();

audioVisualizerWrap?.addEventListener("click", () => {
  const opening = musicPanel ? musicPanel.hidden : false;
  setMusicPanelOpen(opening);
  if (opening && musicPlayer?.autoplayPending && musicEnabled && sceneEntered) {
    musicPlayer.playCurrent(260);
  }
});

let audioVisualizerCtx = null;
let cachedVisualizerCssW = 224;
let cachedVisualizerCssH = 28;
let lastVisualizerDrawAt = 0;

function syncVisualizerCanvasSize() {
  if (!audioVisualizerCanvas) return;
  const w = audioVisualizerCanvas.clientWidth;
  const h = audioVisualizerCanvas.clientHeight;
  if (w > 0) cachedVisualizerCssW = w;
  if (h > 0) cachedVisualizerCssH = h;
}

function renderAudioVisualizer(elapsed) {
  const player = musicPlayer;
  if (!player) return 0;

  const isPlaying = Boolean(musicEnabled && !player.audio.paused);
  if (audioVisualizerWrap) {
    audioVisualizerWrap.classList.toggle("is-playing", isPlaying);
  }
  const bars = player.smoothedBars;
  const count = bars.length; // 32 symmetric bars
  const half = count / 2;

  let energySum = 0;
  if (isPlaying && player.analyser && player.freqBins) {
    player.analyser.getByteFrequencyData(player.freqBins);
    // Keep visualizer bars expressive even at gentle low background volume
    const visualGainBoost = clamp(0.45 / Math.max(0.08, player.audio.volume || toAudioGain(player.targetVolume)), 1.0, 2.8);
    for (let i = 0; i < half; i += 1) {
      // Sample rich musical spectrum (bass + Tibetan vocals + flute/strings) from bins 1..28
      const binIdx = Math.min(player.freqBins.length - 1, 1 + Math.floor(i * 1.65));
      const nextIdx = Math.min(player.freqBins.length - 1, binIdx + 1);
      const raw = (((player.freqBins[binIdx] + player.freqBins[nextIdx]) * 0.5) / 255) * visualGainBoost;
      // Shape gently so vocals & low-mid feel expressive and outer highs stay delicate
      const envelope = 1 - (i / half) * 0.34;
      const target = Math.pow(clamp(raw * 1.28, 0, 1), 1.12) * envelope;
      const leftIdx = half - 1 - i;
      const rightIdx = half + i;
      // Tiny organic left-right micro-variation
      const targetL = target * (0.94 + 0.06 * Math.sin(elapsed * 4.3 + i * 0.7));
      const targetR = target * (0.94 + 0.06 * Math.cos(elapsed * 4.1 + i * 0.9));
      bars[leftIdx] += (targetL - bars[leftIdx]) * (targetL > bars[leftIdx] ? 0.42 : 0.16);
      bars[rightIdx] += (targetR - bars[rightIdx]) * (targetR > bars[rightIdx] ? 0.42 : 0.16);
      if (i < 8) energySum += raw;
    }
    const targetEnergy = clamp((energySum / 8) * 1.35, 0, 1);
    player.audioEnergy += (targetEnergy - player.audioEnergy) * 0.18;
  } else if (isPlaying) {
    // Graceful fallback pulse if Web Audio analyser was unavailable
    for (let i = 0; i < half; i += 1) {
      const wave =
        (0.28 + 0.24 * Math.sin(elapsed * 3.1 + i * 0.55) + 0.16 * Math.sin(elapsed * 5.7 - i * 0.9)) *
        (1 - (i / half) * 0.45);
      const val = clamp(wave, 0.06, 0.85);
      bars[half - 1 - i] += (val - bars[half - 1 - i]) * 0.2;
      bars[half + i] += (val - bars[half + i]) * 0.2;
    }
    player.audioEnergy += (0.35 - player.audioEnergy) * 0.1;
  } else {
    for (let i = 0; i < count; i += 1) {
      bars[i] *= 0.84;
      if (bars[i] < 0.004) bars[i] = 0;
    }
    player.audioEnergy *= 0.86;
  }

  if (audioVisualizerCanvas && sceneEntered && !captureMode) {
    const nowMs = performance.now();
    if (nowMs - lastVisualizerDrawAt < (isSoftwareRenderer ? 90 : 48)) {
      return player.audioEnergy;
    }
    lastVisualizerDrawAt = nowMs;
    if (!audioVisualizerCtx) {
      audioVisualizerCtx = audioVisualizerCanvas.getContext("2d");
      syncVisualizerCanvasSize();
    }
    const ctx = audioVisualizerCtx;
    if (ctx) {
      const dpr = Math.min(window.devicePixelRatio || 1, isSoftwareRenderer ? 1 : 1.5);
      const cssW = cachedVisualizerCssW || 224;
      const cssH = cachedVisualizerCssH || 28;
      const targetW = Math.round(cssW * dpr);
      const targetH = Math.round(cssH * dpr);
      if (audioVisualizerCanvas.width !== targetW || audioVisualizerCanvas.height !== targetH) {
        audioVisualizerCanvas.width = targetW;
        audioVisualizerCanvas.height = targetH;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssW, cssH);

      const gap = 3.5;
      const barW = Math.max(2, (cssW - gap * (count - 1)) / count);
      const midY = cssH * 0.5;
      const maxH = cssH - 4;
      const grad = ctx.createLinearGradient(0, 2, 0, cssH - 2);
      grad.addColorStop(0, "rgba(255, 248, 243, 0.94)");
      grad.addColorStop(0.5, "rgba(235, 201, 184, 0.9)");
      grad.addColorStop(1, "rgba(214, 166, 144, 0.72)");
      ctx.fillStyle = grad;

      for (let i = 0; i < count; i += 1) {
        const level = bars[i];
        const idleWhisper = isPlaying ? 2.6 : 1.8 + 0.5 * Math.sin(elapsed * 1.4 + i * 0.25);
        const h = Math.max(idleWhisper, level * maxH);
        const x = i * (barW + gap);
        const y = midY - h * 0.5;
        const r = Math.min(barW * 0.5, h * 0.5);
        ctx.globalAlpha = isPlaying ? 0.52 + Math.min(0.48, level * 0.72) : 0.28;
        ctx.beginPath();
        ctx.roundRect(x, y, barW, h, r);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
  }

  return player.audioEnergy;
}

let localAvatarLoading = false;

function updateViewUi() {
  if (viewButton) {
    if (localAvatarLoading && !localAvatar && sceneEntered) {
      viewButton.textContent = t("viewLoadingAvatar");
      viewButton.disabled = true;
    } else {
      viewButton.disabled = false;
      viewButton.textContent = modelViewEnabled ? t("viewPerson") : t("viewFirst");
    }
    viewButton.setAttribute("aria-pressed", String(modelViewEnabled));
    viewButton.setAttribute(
      "aria-label",
      modelViewEnabled ? t("viewToFirst") : t("viewToPerson")
    );
  }
  if (controlHint) {
    controlHint.textContent = modelViewEnabled
      ? t("hintWalkOnly")
      : t("hintLookOnly");
  }
  if (viewHint) {
    viewHint.textContent = modelViewEnabled ? t("hintViewFirst") : t("hintViewPerson");
  }
}

function setModelView(enabled, persist = true) {
  modelViewEnabled = !captureMode && Boolean(enabled);
  if (persist) {
    try {
      localStorage.setItem(
        MODEL_VIEW_PREFERENCE_KEY,
        modelViewEnabled ? "model" : "first"
      );
    } catch {
      // View switching still works when storage is unavailable.
    }
  }
  updateViewUi();
  if (!avatarSceneReady) return;
  if (localAvatar) localAvatar.root.visible = modelViewEnabled;
  camera.fov = modelViewEnabled ? 46 : firstPersonFov;
  camera.updateProjectionMatrix();
  if (modelViewEnabled) {
    pitchTarget = clamp(pitchTarget, 0.02, 0.24);
  }
}

function stringHash(value) {
  let result = 2166136261;
  for (const character of String(value)) {
    result ^= character.codePointAt(0);
    result = Math.imul(result, 16777619);
  }
  return result >>> 0;
}

function makeAvatarNameplate(name, isSelf) {
  const { canvas: textureCanvas, ctx: context } = createSafe2DCanvas(512, 128);
  context.clearRect(0, 0, 512, 128);
  context.fillStyle = isSelf ? "rgba(87, 53, 43, 0.86)" : "rgba(18, 29, 42, 0.78)";
  context.beginPath();
  context.roundRect(54, 23, 404, 72, 36);
  context.fill();
  context.strokeStyle = "rgba(255, 235, 224, 0.38)";
  context.lineWidth = 2;
  context.stroke();
  context.fillStyle = "rgba(255, 250, 247, 0.94)";
  context.font = '600 30px "Microsoft YaHei UI", sans-serif';
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(isSelf ? t("selfNameplate", { name }) : name, 256, 60);

  const texture = canvasToSafeTexture(textureCanvas, {
    colorSpace: THREE.SRGBColorSpace,
    generateMipmaps: false
  });
  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
    opacity: 0.92
  });
  const sprite = new THREE.Sprite(material);
  sprite.position.set(0, 2.03, 0);
  sprite.scale.set(1.12, 0.28, 1);
  sprite.visible = !isSelf;
  return sprite;
}

const activeChatBubbles = new Map();

function disposeOverheadBubble(entry) {
  if (!entry) return;
  if (entry.sprite?.parent) entry.sprite.parent.remove(entry.sprite);
  entry.sprite?.material?.map?.dispose();
  entry.sprite?.material?.dispose();
}

function createOverheadBubbleSprite(text, { isSelf = false, isWhisper = false } = {}) {
  const canvasW = 768;
  const canvasH = 320;
  const { canvas: c, ctx } = createSafe2DCanvas(canvasW, canvasH);
  ctx.clearRect(0, 0, canvasW, canvasH);

  const fontSize = 32;
  const lineHeight = 44;
  const maxTextW = 584;
  ctx.font = `500 ${fontSize}px "Microsoft YaHei UI", "PingFang SC", sans-serif`;

  const displayText = isWhisper ? `${t("chatWhisperTag")}${text}` : text;
  const lines = [];
  let current = "";
  for (const ch of Array.from(displayText)) {
    const test = current + ch;
    if (ctx.measureText(test).width > maxTextW && current.length > 0) {
      lines.push(current);
      current = ch;
      if (lines.length === 3) break;
    } else {
      current = test;
    }
  }
  if (lines.length < 3 && current) lines.push(current);
  if (lines.length === 3 && displayText.length > lines.join("").length) {
    lines[2] = lines[2].slice(0, Math.max(1, lines[2].length - 1)) + "…";
  }

  let widest = 0;
  for (const line of lines) {
    widest = Math.max(widest, ctx.measureText(line).width);
  }
  const padX = 36;
  const padY = 22;
  const boxW = Math.min(canvasW - 44, Math.max(180, widest + padX * 2));
  const boxH = lines.length * lineHeight + padY * 2;
  const boxX = (canvasW - boxW) * 0.5;
  const tailH = 18;
  const boxY = canvasH - tailH - boxH - 12;
  const radius = Math.min(28, boxH * 0.45);

  // Frosted alpine glass speech bubble with subtle pointer tail
  ctx.save();
  ctx.shadowColor = "rgba(4, 9, 16, 0.36)";
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 5;
  ctx.fillStyle = isSelf
    ? "rgba(52, 37, 30, 0.88)"
    : "rgba(15, 24, 37, 0.86)";
  ctx.beginPath();
  ctx.roundRect(boxX, boxY, boxW, boxH, radius);
  ctx.fill();
  ctx.restore();

  // Pointer tail centered at bottom
  const tailTop = boxY + boxH - 2;
  const cx = canvasW * 0.5;
  ctx.fillStyle = isSelf
    ? "rgba(52, 37, 30, 0.88)"
    : "rgba(15, 24, 37, 0.86)";
  ctx.beginPath();
  ctx.moveTo(cx - 13, tailTop);
  ctx.lineTo(cx, tailTop + tailH);
  ctx.lineTo(cx + 13, tailTop);
  ctx.closePath();
  ctx.fill();

  const mentionsMe =
    Boolean(guestName) &&
    !isSelf &&
    displayText.includes(`@${guestName}`);
  ctx.strokeStyle = mentionsMe
    ? "rgba(250, 211, 158, 0.82)"
    : isWhisper
      ? "rgba(246, 198, 178, 0.62)"
      : isSelf
        ? "rgba(246, 221, 204, 0.48)"
        : "rgba(232, 238, 246, 0.36)";
  ctx.lineWidth = mentionsMe ? 3 : 2.4;
  ctx.beginPath();
  ctx.roundRect(boxX, boxY, boxW, boxH, radius);
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  const firstLineY = boxY + padY + lineHeight * 0.5;
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const lineW = ctx.measureText(line).width;
    let drawX = cx - lineW * 0.5;
    const drawY = firstLineY + i * lineHeight;
    const parts = line.split(/(@[^\s@]+)/g);
    for (const part of parts) {
      if (!part) continue;
      ctx.fillStyle = part.startsWith("@")
        ? "#f9d6a5"
        : "rgba(255, 250, 246, 0.96)";
      ctx.fillText(part, drawX, drawY);
      drawX += ctx.measureText(part).width;
    }
  }

  const texture = canvasToSafeTexture(c, {
    colorSpace: THREE.SRGBColorSpace,
    generateMipmaps: false
  });
  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    opacity: 0
  });
  const sprite = new THREE.Sprite(material);
  sprite.center.set(0.5, 0);
  sprite.renderOrder = 25;
  sprite.scale.set(1.92, 0.8, 1);
  return sprite;
}

function resolveAvatarRootForChat(fromId, senderName) {
  const idStr = fromId != null ? String(fromId) : "";
  if (
    localAvatar?.root &&
    (idStr === "__self__" ||
      (selfAvatarId && idStr === String(selfAvatarId)) ||
      (!idStr && senderName === guestName))
  ) {
    return { key: "__self__", root: localAvatar.root, isSelf: true };
  }
  if (idStr && remoteAvatars.has(idStr) && remoteAvatars.get(idStr).root) {
    return { key: idStr, root: remoteAvatars.get(idStr).root, isSelf: false };
  }
  if (senderName) {
    for (const [id, entry] of remoteAvatars.entries()) {
      if (entry.root && entry.target?.name === senderName) {
        return { key: id, root: entry.root, isSelf: false };
      }
    }
  }
  return null;
}

function showOverheadChatBubble({ fromId, name, text, isWhisper = false }) {
  const cleanText = String(text || "").trim();
  if (!cleanText) return;
  const resolved = resolveAvatarRootForChat(fromId, name);
  if (!resolved) return;

  const prev = activeChatBubbles.get(resolved.key);
  if (prev) disposeOverheadBubble(prev);

  const sprite = createOverheadBubbleSprite(cleanText, {
    isSelf: resolved.isSelf,
    isWhisper
  });
  resolved.root.add(sprite);
  const now = performance.now();
  const holdMs = clamp(5600 + cleanText.length * 130, 6200, 10500);
  activeChatBubbles.set(resolved.key, {
    root: resolved.root,
    sprite,
    createdAt: now,
    fadeOutAt: now + holdMs,
    removeAt: now + holdMs + 720,
    baseScaleX: 1.92,
    baseScaleY: 0.8
  });
}

function updateOverheadChatBubbles(now) {
  for (const [key, entry] of activeChatBubbles.entries()) {
    if (!entry.root || !entry.sprite.parent || now >= entry.removeAt) {
      disposeOverheadBubble(entry);
      activeChatBubbles.delete(key);
      continue;
    }
    const rig = entry.root.userData?.rig;
    const plateY = rig?.nameplate
      ? rig.nameplate.position.y + (rig.nameplate.visible ? 0.2 : -0.06)
      : 2.02;
    const age = now - entry.createdAt;
    const fadeIn = clamp(age / 240, 0, 1);
    const fadeOut =
      now > entry.fadeOutAt
        ? clamp(1 - (now - entry.fadeOutAt) / 720, 0, 1)
        : 1;
    const alpha = fadeIn * fadeOut;
    const popScale = 0.88 + 0.12 * (1 - Math.pow(1 - fadeIn, 3));
    const lift = (1 - fadeIn) * -0.08 + (1 - fadeOut) * 0.06;

    entry.sprite.position.set(0, plateY + lift, 0);
    entry.sprite.scale.set(
      entry.baseScaleX * popScale,
      entry.baseScaleY * popScale,
      1
    );
    entry.sprite.material.opacity = alpha * 0.96;
  }
}

const avatarLoader = new GLTFLoader();
const avatarTemplates = new Map();
const avatarTemplateLoads = new Map();
const avatarTemplateRefCount = new Map();
const avatarTemplateEvictTimers = new Map();
const avatarBoneAxis = new THREE.Vector3(1, 0, 0);
const avatarBoneEuler = new THREE.Euler();
const avatarQuaternionDelta = new THREE.Quaternion();
const avatarPoseOverrides = new Map();

function getCharacterOption(characterId) {
  return (
    characterOptions.find((character) => character.id === characterId) ||
    characterOptions[0]
  );
}

const characterPortraitCache = new Map();

function colorToCss(value) {
  return `#${Number(value).toString(16).padStart(6, "0")}`;
}

function makeCharacterPortrait(character) {
  if (characterPortraitCache.has(character.id)) {
    return characterPortraitCache.get(character.id);
  }
  const portrait = document.createElement("canvas");
  portrait.width = 240;
  portrait.height = 280;
  const context = portrait.getContext("2d");
  const background = context.createLinearGradient(0, 0, 0, portrait.height);
  background.addColorStop(0, "#1e3145");
  background.addColorStop(0.62, "#6d574e");
  background.addColorStop(1, "#1a2529");
  context.fillStyle = background;
  context.fillRect(0, 0, portrait.width, portrait.height);

  context.fillStyle = "rgba(255, 206, 151, 0.3)";
  context.beginPath();
  context.arc(190, 54, 34, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#263033";
  context.beginPath();
  context.moveTo(0, 208);
  context.lineTo(58, 154);
  context.lineTo(104, 190);
  context.lineTo(151, 134);
  context.lineTo(240, 206);
  context.lineTo(240, 280);
  context.lineTo(0, 280);
  context.closePath();
  context.fill();
  context.fillStyle = "rgba(255, 188, 91, 0.22)";
  context.beginPath();
  context.moveTo(151, 134);
  context.lineTo(182, 166);
  context.lineTo(151, 158);
  context.closePath();
  context.fill();

  const jacket = colorToCss(character.jacket);
  const accent = colorToCss(character.accent);
  context.fillStyle = jacket;
  context.beginPath();
  context.moveTo(42, 280);
  context.quadraticCurveTo(53, 208, 91, 196);
  context.quadraticCurveTo(120, 184, 149, 196);
  context.quadraticCurveTo(188, 209, 198, 280);
  context.closePath();
  context.fill();

  context.fillStyle = accent;
  context.beginPath();
  context.moveTo(91, 197);
  context.quadraticCurveTo(120, 213, 149, 197);
  context.lineTo(145, 214);
  context.quadraticCurveTo(120, 228, 95, 213);
  context.closePath();
  context.fill();

  context.fillStyle = "#b98770";
  context.fillRect(108, 174, 24, 31);

  const faceGradient = context.createLinearGradient(85, 82, 160, 184);
  faceGradient.addColorStop(0, "#c99b82");
  faceGradient.addColorStop(1, "#9e6d5c");
  context.fillStyle = faceGradient;
  context.beginPath();
  context.ellipse(120, 133, 42, 55, 0, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = character.hair === "long" ? "#47352f" : "#332d2b";
  if (character.hair === "long") {
    context.beginPath();
    context.ellipse(120, 112, 51, 54, 0, Math.PI, Math.PI * 2);
    context.lineTo(171, 188);
    context.quadraticCurveTo(155, 199, 146, 162);
    context.lineTo(94, 162);
    context.quadraticCurveTo(85, 198, 69, 188);
    context.closePath();
    context.fill();
  } else {
    context.beginPath();
    context.ellipse(120, 108, 47, 41, 0, Math.PI, Math.PI * 2);
    context.fill();
  }

  if (character.hair === "ponytail") {
    context.fillStyle = "#3d2e2a";
    context.beginPath();
    context.ellipse(120, 77, 23, 19, 0, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = "#3d2e2a";
    context.lineWidth = 13;
    context.lineCap = "round";
    context.beginPath();
    context.moveTo(146, 100);
    context.quadraticCurveTo(176, 140, 157, 183);
    context.stroke();
  }

  if (character.hair === "braid") {
    context.fillStyle = "#3d2e2a";
    for (let index = 0; index < 4; index += 1) {
      context.beginPath();
      context.arc(77 - index * 2, 143 + index * 20, 10 - index, 0, Math.PI * 2);
      context.fill();
    }
  }

  if (character.hair === "bun") {
    context.beginPath();
    context.arc(120, 70, 24, 0, Math.PI * 2);
    context.fill();
  }
  if (character.hair === "cap" || character.hair === "hood") {
    context.fillStyle = accent;
    context.beginPath();
    context.ellipse(120, 99, 49, 31, 0, Math.PI, Math.PI * 2);
    context.lineTo(171, 107);
    context.lineTo(69, 107);
    context.closePath();
    context.fill();
  }

  context.strokeStyle = "rgba(65, 43, 37, 0.8)";
  context.lineWidth = 3;
  context.beginPath();
  context.moveTo(99, 126);
  context.lineTo(109, 125);
  context.moveTo(131, 125);
  context.lineTo(141, 126);
  context.stroke();
  context.strokeStyle = "rgba(120, 72, 61, 0.6)";
  context.lineWidth = 2;
  context.beginPath();
  context.arc(120, 150, 12, 0.24, Math.PI - 0.24);
  context.stroke();

  const avatarImage = portrait.toDataURL("image/jpeg", 0.84);
  characterPortraitCache.set(character.id, avatarImage);
  return avatarImage;
}

function selectCharacter(characterId) {
  selectedCharacterId = getCharacterOption(characterId).id;
  sessionStorage.setItem("still-room-character", selectedCharacterId);
  for (const card of characterGrid.querySelectorAll(".character-card")) {
    const selected = card.dataset.character === selectedCharacterId;
    card.classList.toggle("is-selected", selected);
    card.setAttribute("aria-checked", String(selected));
  }
  enterButton.disabled = !realTerrainReady;
  enterButton.textContent = realTerrainReady ? t("charEnter") : t("charLoading");
  loadCharacterPreview(selectedCharacterId);
}

function renderCharacterOptions() {
  characterGrid.replaceChildren();
  for (const character of characterOptions) {
    const cLabel = characterLabel(character);
    const card = document.createElement("button");
    card.type = "button";
    card.className = "character-card";
    card.dataset.character = character.id;
    card.setAttribute("role", "radio");
    card.setAttribute("aria-checked", String(character.id === selectedCharacterId));
    card.classList.toggle("is-selected", character.id === selectedCharacterId);
    const portrait = document.createElement("img");
    portrait.src = character.portraitFile ? assetUrl(character.portraitFile) : makeCharacterPortrait(character);
    portrait.alt = t("avatarAlt", { name: cLabel.name });
    const copy = document.createElement("span");
    const name = document.createElement("strong");
    const note = document.createElement("span");
    name.textContent = cLabel.name;
    note.textContent = `${cLabel.gender} · ${cLabel.note}`;
    copy.append(name, note);
    card.append(portrait, copy);
    card.addEventListener("click", () => selectCharacter(character.id));
    characterGrid.append(card);
  }
}

let characterPreviewCtx = null;
let characterPreviewScene = null;
let characterPreviewCamera = null;
let characterPreviewModel = null;
let characterPreviewLoadToken = 0;
let characterPreviewYaw = Math.PI;
let characterPreviewYawTarget = Math.PI;

function resizeCharacterPreview() {
  if (!characterPreviewCanvas || !characterPreviewCamera) return;
  const width = Math.max(160, Math.min(characterPreviewCanvas.clientWidth || 300, window.innerWidth || 300));
  const height = Math.max(200, Math.min(characterPreviewCanvas.clientHeight || 380, window.innerHeight || 380));
  if (characterPreviewCanvas.width !== width || characterPreviewCanvas.height !== height) {
    characterPreviewCanvas.width = width;
    characterPreviewCanvas.height = height;
  }
  characterPreviewCamera.aspect = width / height;
  characterPreviewCamera.updateProjectionMatrix();
}

function disposeMaterialTextures(mat) {
  if (!mat) return;
  const texKeys = [
    "map",
    "normalMap",
    "roughnessMap",
    "metalnessMap",
    "emissiveMap",
    "aoMap",
    "alphaMap",
    "bumpMap",
    "lightMap",
    "displacementMap"
  ];
  for (const key of texKeys) {
    mat[key]?.dispose?.();
  }
  mat.dispose?.();
}

function retainAvatarTemplate(templateKey) {
  if (!templateKey) return;
  const pendingEvict = avatarTemplateEvictTimers.get(templateKey);
  if (pendingEvict) {
    clearTimeout(pendingEvict);
    avatarTemplateEvictTimers.delete(templateKey);
  }
  avatarTemplateRefCount.set(templateKey, (avatarTemplateRefCount.get(templateKey) || 0) + 1);
}

function releaseAvatarTemplate(templateKey) {
  if (!templateKey) return;
  const next = Math.max(0, (avatarTemplateRefCount.get(templateKey) || 0) - 1);
  if (next > 0) {
    avatarTemplateRefCount.set(templateKey, next);
    return;
  }
  avatarTemplateRefCount.delete(templateKey);
  if (avatarTemplateEvictTimers.has(templateKey)) return;
  const timer = window.setTimeout(() => {
    avatarTemplateEvictTimers.delete(templateKey);
    if ((avatarTemplateRefCount.get(templateKey) || 0) > 0) return;
    const cached = avatarTemplates.get(templateKey);
    if (!cached) return;
    avatarTemplates.delete(templateKey);
    cached.scene.traverse((object) => {
      if (!object.isMesh && !object.isSkinnedMesh) return;
      object.geometry?.dispose?.();
      const mats = Array.isArray(object.material) ? object.material : [object.material];
      for (const mat of mats) disposeMaterialTextures(mat);
    });
  }, 1500);
  avatarTemplateEvictTimers.set(templateKey, timer);
}

function disposeAvatarInstance(root) {
  if (!root || root.userData?._disposed) return;
  root.userData._disposed = true;
  const rig = root.userData?.rig;
  if (rig?.mixer) {
    rig.mixer.stopAllAction();
    if (rig.visual) rig.mixer.uncacheRoot(rig.visual);
  }
  if (rig?.visual) {
    rig.visual.traverse((object) => {
      if (!object.isMesh && !object.isSkinnedMesh) return;
      const mats = Array.isArray(object.material) ? object.material : [object.material];
      for (const mat of mats) {
        // Dispose cloned material instances; shared geometries & textures are released by releaseAvatarTemplate when refCount hits 0
        mat?.dispose?.();
      }
    });
  }
  if (rig?.shadow) {
    rig.shadow.geometry?.dispose?.();
    rig.shadow.material?.dispose?.();
  }
  if (rig?.seat) {
    rig.seat.geometry?.dispose?.();
    rig.seat.material?.dispose?.();
  }
  if (rig?.nameplate) {
    rig.nameplate.material?.map?.dispose?.();
    rig.nameplate.material?.dispose?.();
  }
  if (rig?.templateKey) {
    releaseAvatarTemplate(rig.templateKey);
  }
}

window.__stillRoomGpuStats = () => ({
  geometries: renderer.info.memory.geometries,
  textures: renderer.info.memory.textures,
  programs: renderer.info.programs?.length ?? 0,
  cachedCharacterTemplates: avatarTemplates.size,
  activeRemotes: remoteAvatars.size
});

function disposeCharacterPreview() {
  window.removeEventListener("resize", resizeCharacterPreview);
  ++characterPreviewLoadToken;
  if (characterPreviewScene && characterPreviewModel) {
    characterPreviewScene.remove(characterPreviewModel);
    disposeAvatarInstance(characterPreviewModel);
  }
  if (characterPreviewCtx && characterPreviewCanvas) {
    characterPreviewCtx.clearRect(0, 0, characterPreviewCanvas.width, characterPreviewCanvas.height);
  }
  characterPreviewModel = null;
  characterPreviewScene = null;
  characterPreviewCamera = null;
  characterPreviewCtx = null;
}

function initCharacterPreview() {
  if (!characterPreviewCanvas || characterPreviewScene) return;
  characterPreviewCtx = characterPreviewCanvas.getContext("2d");
  if (!characterPreviewCtx) return;

  characterPreviewScene = new THREE.Scene();
  characterPreviewCamera = new THREE.PerspectiveCamera(34, 1, 0.05, 30);
  characterPreviewCamera.position.set(0, 1.18, 7.2);
  characterPreviewCamera.lookAt(0, 1.05, 0);

  const key = new THREE.DirectionalLight(0xffd4b6, 3.1);
  key.position.set(-3.2, 4.5, 4.2);
  const fill = new THREE.DirectionalLight(0x9ebfe4, 1.35);
  fill.position.set(3.4, 2.6, 2.4);
  const rim = new THREE.DirectionalLight(0xffe1bd, 2.2);
  rim.position.set(1.2, 3.2, -3.8);
  const ambient = new THREE.HemisphereLight(0xbed8ef, 0x2a201b, 1.35);
  characterPreviewScene.add(key, fill, rim, ambient);

  window.addEventListener("resize", resizeCharacterPreview);
  resizeCharacterPreview();
}

function renderCharacterPreviewFrame(elapsed, delta) {
  if (
    !characterPreviewScene ||
    !characterPreviewCamera ||
    !characterPreviewModel ||
    !characterPreviewCtx ||
    characterScreen.hidden ||
    webglContextLost
  ) {
    return;
  }
  const cw = Math.max(160, Math.min(characterPreviewCanvas.clientWidth || 300, window.innerWidth || 300));
  const ch = Math.max(200, Math.min(characterPreviewCanvas.clientHeight || 380, window.innerHeight || 380));
  if (characterPreviewCanvas.width !== cw || characterPreviewCanvas.height !== ch) {
    characterPreviewCanvas.width = cw;
    characterPreviewCanvas.height = ch;
    characterPreviewCamera.aspect = cw / ch;
    characterPreviewCamera.updateProjectionMatrix();
  }
  poseAvatar(characterPreviewModel, false, false, elapsed, delta);

  const dpr = renderer.getPixelRatio();
  const srcW = Math.min(renderer.domElement.width, Math.max(1, Math.round(cw * dpr)));
  const srcH = Math.min(renderer.domElement.height, Math.max(1, Math.round(ch * dpr)));
  const prevExposure = renderer.toneMappingExposure;
  const rendererSize = renderer.getSize(new THREE.Vector2());

  renderer.toneMappingExposure = 1.18;
  renderer.setScissorTest(true);
  renderer.setViewport(0, 0, cw, ch);
  renderer.setScissor(0, 0, cw, ch);
  renderer.setClearColor(0x000000, 0);
  renderer.clear(true, true, true);
  renderer.render(characterPreviewScene, characterPreviewCamera);

  characterPreviewCtx.clearRect(0, 0, cw, ch);
  characterPreviewCtx.drawImage(
    renderer.domElement,
    0,
    Math.max(0, renderer.domElement.height - srcH),
    srcW,
    srcH,
    0,
    0,
    cw,
    ch
  );

  renderer.setScissorTest(false);
  renderer.setViewport(0, 0, rendererSize.x, rendererSize.y);
  renderer.setClearColor(0x000000, 1);
  renderer.toneMappingExposure = prevExposure;
}

async function loadCharacterPreview(characterId) {
  if (!characterPreviewScene || !characterId) return;
  const character = getCharacterOption(characterId);
  const cLabel = characterLabel(character);
  const token = ++characterPreviewLoadToken;
  characterPreviewLabel.textContent = `${cLabel.name} · ${cLabel.gender}`;
  try {
    const model = await createAvatarForCharacter(
      cLabel.name,
      true,
      character.id
    );
    if (token !== characterPreviewLoadToken || !characterPreviewScene) {
      disposeAvatarInstance(model);
      return;
    }
    if (characterPreviewModel) {
      characterPreviewScene.remove(characterPreviewModel);
      disposeAvatarInstance(characterPreviewModel);
    }
    characterPreviewModel = model;
    characterPreviewModel.position.set(0, 0, 0);
    characterPreviewYaw = Math.PI;
    characterPreviewYawTarget = Math.PI;
    characterPreviewModel.rotation.y = characterPreviewYaw;
    characterPreviewScene.add(characterPreviewModel);
    poseAvatar(characterPreviewModel, false, false, 0);
    resizeCharacterPreview();
  } catch (error) {
    console.error("Character preview failed to load.", error);
    characterPreviewLabel.textContent = t("charPreviewFailed");
  }
}

window.__stillRoomPreviewStatus = () => {
  if (!characterPreviewModel) return null;
  characterPreviewModel.updateMatrixWorld(true);
  const bounds = new THREE.Box3().setFromObject(characterPreviewModel);
  const size = bounds.getSize(new THREE.Vector3());
  const center = bounds.getCenter(new THREE.Vector3());
  const projectedCorners = [];
  for (const x of [bounds.min.x, bounds.max.x]) {
    for (const y of [bounds.min.y, bounds.max.y]) {
      for (const z of [bounds.min.z, bounds.max.z]) {
        const point = new THREE.Vector3(x, y, z).project(characterPreviewCamera);
        projectedCorners.push(point.toArray());
      }
    }
  }
  return {
    characterId: characterPreviewModel.userData.rig?.characterId,
    skinnedModel: Boolean(characterPreviewModel.userData.rig?.realistic),
    bounds: {
      min: bounds.min.toArray(),
      max: bounds.max.toArray(),
      center: center.toArray(),
      size: size.toArray()
    },
    camera: {
      position: characterPreviewCamera.position.toArray(),
      fov: characterPreviewCamera.fov,
      near: characterPreviewCamera.near,
      far: characterPreviewCamera.far,
      aspect: characterPreviewCamera.aspect
    },
    canvas: {
      width: characterPreviewCanvas.width,
      height: characterPreviewCanvas.height
    },
    projectedCorners,
    rootRotationY: characterPreviewModel.rotation.y,
    visualRotationY: characterPreviewModel.userData.rig?.visual?.rotation.y
  };
};

let activeChatMode = "free";

function updateChatTarget() {
  chatWith.textContent = chatTargetId
    ? t("chatWithTarget", { name: chatTargetName || t("guestFallback") })
    : activeChatMode === "presets"
      ? t("chatWithAllPreset")
      : t("chatWithAll");
  talkInput.placeholder = chatTargetId
    ? t("chatInputTarget", { name: chatTargetName || t("guestFallback") })
    : t("chatInputAll");
}

function applyChatModeUi() {
  const isPresets = activeChatMode === "presets";
  // Keep gentle preset pills available in BOTH modes for 1-tap mobile warmth,
  // while showing the free-text input whenever free mode is active.
  if (chatPresets) chatPresets.hidden = false;
  if (chatPresetNote) chatPresetNote.hidden = !isPresets;
  if (talkInputWrap) talkInputWrap.hidden = isPresets;
  updateChatTarget();
}

function clearChatTarget() {
  chatTargetId = null;
  chatTargetName = null;
  updateChatTarget();
  renderPeopleList();
}

function setChatTarget(id, name) {
  if (!id) {
    clearChatTarget();
    return;
  }
  chatTargetId = String(id);
  chatTargetName = name || t("guestFallback");
  updateChatTarget();
  renderPeopleList();
  setTalkOpen(true);
}

function renderChatTargetBar(people) {
  if (!chatTargetBar) return;
  chatTargetBar.replaceChildren();
  const allBtn = document.createElement("button");
  allBtn.type = "button";
  allBtn.className = "chat-target-pill";
  allBtn.classList.toggle("is-active", !chatTargetId);
  allBtn.textContent = t("chatAll");
  allBtn.addEventListener("click", () => {
    clearChatTarget();
    if (window.innerWidth > 720) talkInput.focus();
  });
  chatTargetBar.append(allBtn);

  for (const person of people) {
    if (person.isSelf) continue;
    const pill = document.createElement("button");
    pill.type = "button";
    pill.className = "chat-target-pill";
    pill.classList.toggle("is-active", person.id === chatTargetId);
    pill.textContent = `@${person.name}`;
    pill.addEventListener("click", () => {
      if (chatTargetId === person.id) {
        clearChatTarget();
      } else {
        setChatTarget(person.id, person.name);
      }
      if (window.innerWidth > 720) talkInput.focus();
    });
    chatTargetBar.append(pill);
  }
}

function renderPeopleList() {
  if (!peopleList) return;
  const people = [];
  if (localAvatar) {
    people.push({
      id: selfAvatarId,
      name: guestName,
      character: selectedCharacterId,
      isSelf: true,
      seated
    });
  }
  for (const entry of remoteAvatars.values()) {
    people.push({
      id: entry.target.id,
      name: entry.target.name,
      character: entry.target.character,
      isSelf: false,
      seated: entry.target.seated
    });
  }
  peopleCount.textContent = t("peopleCount", { n: Math.max(1, people.length) });
  peopleList.replaceChildren();
  for (const person of people) {
    const character = getCharacterOption(person.character);
    const card = document.createElement("button");
    card.type = "button";
    card.className = "person-card";
    card.classList.toggle("is-chatting", !person.isSelf && person.id === chatTargetId);
    card.disabled = person.isSelf;
    const portrait = document.createElement("img");
    portrait.src = character.portraitFile ? assetUrl(character.portraitFile) : makeCharacterPortrait(character);
    portrait.alt = t("avatarAlt", { name: person.name });
    const copy = document.createElement("span");
    const name = document.createElement("strong");
    const status = document.createElement("span");
    name.textContent = person.name;
    status.textContent = person.isSelf
      ? person.seated
        ? t("peopleSelfSeated")
        : t("peopleSelfLooking")
      : person.seated
        ? t("peopleOtherSeated")
        : t("peopleOtherLooking");
    copy.append(name, status);
    card.append(portrait, copy);
    if (!person.isSelf) {
      card.addEventListener("click", () => {
        setChatTarget(person.id, person.name);
      });
    }
    peopleList.append(card);
  }
  if (people.length <= 1) {
    const soloNote = document.createElement("p");
    soloNote.className = "people-solo-note";
    soloNote.textContent = t("peopleSoloNote");
    peopleList.append(soloNote);
  }
  renderChatTargetBar(people);
}

function loadAvatarTemplate(character) {
  const key = character.file;
  if (avatarTemplates.has(key)) {
    return Promise.resolve(avatarTemplates.get(key));
  }
  if (avatarTemplateLoads.has(key)) {
    return avatarTemplateLoads.get(key);
  }
  const load = avatarLoader
    .loadAsync(assetUrl(character.file))
    .then((gltf) => {
      const loadedTemplate = {
        scene: gltf.scene,
        animations: gltf.animations
      };
      loadedTemplate.scene.updateMatrixWorld(true);
      avatarTemplates.set(key, loadedTemplate);
      avatarTemplateLoads.delete(key);
      return loadedTemplate;
    })
    .catch((error) => {
      avatarTemplateLoads.delete(key);
      throw error;
    });
  avatarTemplateLoads.set(key, load);
  return load;
}

async function createAvatarModel(name, isSelf, characterId) {
  const character = getCharacterOption(characterId);
  const loadedTemplate = await loadAvatarTemplate(character);
  const template = loadedTemplate.scene;
  const root = new THREE.Group();
  const visual = cloneSkeleton(template);
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.42, 24),
    new THREE.MeshBasicMaterial({
      color: 0x05070a,
      transparent: true,
      opacity: 0.26,
      depthWrite: false
    })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.016;
  root.add(shadow);

  const seat = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.4, 0.46, 24),
    new THREE.MeshStandardMaterial({
      color: 0x565248,
      roughness: 1,
      metalness: 0
    })
  );
  seat.position.y = 0.05;
  seat.castShadow = true;
  seat.receiveShadow = true;
  seat.visible = false;
  root.add(seat);

  visual.updateMatrixWorld(true);
  const bounds = new THREE.Box3().setFromObject(visual);
  const size = bounds.getSize(new THREE.Vector3());
  const center = bounds.getCenter(new THREE.Vector3());
  const targetHeight = character.height || 1.72;
  const scale = targetHeight / Math.max(0.01, size.y);
  visual.scale.multiplyScalar(scale);
  visual.position.x -= center.x * scale;
  visual.position.z -= center.z * scale;
  visual.position.y -= bounds.min.y * scale;
  visual.rotation.y = Math.PI;
  root.add(visual);

  const skinWarmth = Number(character.skinWarmth || 0);
  const bones = new Map();
  visual.traverse((object) => {
    if (object.isMesh || object.isSkinnedMesh) {
      object.castShadow = true;
      object.receiveShadow = true;
      if (object.geometry && !object.geometry.boundingBox) {
        object.geometry.computeBoundingBox();
      }
      const gMinY = object.geometry?.boundingBox?.min?.y ?? 0;
      const gSpanY = Math.max(
        0.01,
        (object.geometry?.boundingBox?.max?.y ?? targetHeight) - gMinY
      );
      const sourceMaterials = Array.isArray(object.material)
        ? object.material
        : [object.material];
      const materials = sourceMaterials.map((material) => material?.clone());
      object.material = Array.isArray(object.material) ? materials : materials[0];
      for (const material of materials) {
        if (!material) continue;
        if ("roughness" in material) material.roughness = Math.max(0.72, material.roughness);
        if ("metalness" in material) material.metalness = Math.min(0.06, material.metalness);
        if (skinWarmth > 0.001) {
          material.customProgramCacheKey = () => "stillroom-avatar-skin-v1";
          material.onBeforeCompile = (shader) => {
            shader.uniforms.uSkinWarmth = { value: skinWarmth };
            shader.uniforms.uAvatarMinY = { value: gMinY };
            shader.uniforms.uAvatarSpanY = { value: gSpanY };
            shader.vertexShader = shader.vertexShader
              .replace(
                "#include <common>",
                "#include <common>\nvarying vec3 vAvatarLocalPos;"
              )
              .replace(
                "#include <begin_vertex>",
                "#include <begin_vertex>\nvAvatarLocalPos = position;"
              );
            shader.fragmentShader = shader.fragmentShader
              .replace(
                "#include <common>",
                "#include <common>\nvarying vec3 vAvatarLocalPos;\nuniform float uSkinWarmth;\nuniform float uAvatarMinY;\nuniform float uAvatarSpanY;"
              )
              .replace(
                "#include <map_fragment>",
                `#include <map_fragment>
                {
                  float yNorm = (vAvatarLocalPos.y - uAvatarMinY) / max(0.01, uAvatarSpanY);
                  float skinLuma = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));
                  float rb = diffuseColor.r - diffuseColor.b;
                  float rg = diffuseColor.r - diffuseColor.g;
                  float brightMask = smoothstep(0.11, 0.26, skinLuma);
                  float headNeckZone = smoothstep(0.79, 0.825, yNorm);
                  float headSkin = headNeckZone * smoothstep(0.012, 0.045, rb);
                  float limbZone = max(
                    smoothstep(0.18, 0.24, abs(vAvatarLocalPos.x)),
                    1.0 - smoothstep(0.18, 0.25, yNorm)
                  );
                  float bodySkin =
                    (1.0 - headNeckZone) *
                    smoothstep(0.036, 0.075, rb) *
                    smoothstep(-0.005, 0.018, rg) *
                    (0.35 + 0.65 * limbZone);
                  float skinMask = clamp(max(headSkin, bodySkin), 0.0, 1.0) * brightMask * uSkinWarmth;
                  diffuseColor.rgb *= mix(vec3(1.0), vec3(0.95, 0.70, 0.58), skinMask);
                }`
              );
          };
        }
        material.needsUpdate = true;
      }
    }
    if (object.isBone) bones.set(object.name, object);
  });

  const baseRotations = new Map();
  for (const [boneName, bone] of bones) {
    baseRotations.set(boneName, bone.quaternion.clone());
  }

  let mixer = null;
  let idleAction = null;
  if (loadedTemplate.animations.length && character.animationRig === "standard22") {
    mixer = new THREE.AnimationMixer(visual);
    idleAction = mixer.clipAction(loadedTemplate.animations[0]);
    idleAction.setLoop(THREE.LoopRepeat, Infinity);
    idleAction.play();
    mixer.update(0);
  }

  const nameplate = makeAvatarNameplate(name, isSelf);
  nameplate.position.y = targetHeight + 0.28;
  root.add(nameplate);

  root.updateMatrixWorld(true);
  const measureWorldPos = (boneName) => {
    const bone = bones.get(boneName);
    return bone ? bone.getWorldPosition(new THREE.Vector3()) : null;
  };
  const restLeftHip = measureWorldPos("LeftUpLeg");
  const restLeftKnee = measureWorldPos("LeftLeg");
  const restLeftFoot = measureWorldPos("LeftFoot");
  const restLeftToe = measureWorldPos("LeftToeBase");
  const restRightFoot = measureWorldPos("RightFoot");
  const restRightToe = measureWorldPos("RightToeBase");
  const legLen =
    restLeftHip && restLeftKnee && restLeftFoot
      ? restLeftHip.distanceTo(restLeftKnee) + restLeftKnee.distanceTo(restLeftFoot)
      : 0.78;
  const strideScale = character.id === "female-snow" ? 0.86 : 1.0;
  const strideCycle = Math.max(0.95, legLen * 1.56 * strideScale);
  const restFootY = {
    lf: restLeftFoot ? restLeftFoot.y : 0.085,
    lt: restLeftToe ? restLeftToe.y : 0.025,
    rf: restRightFoot ? restRightFoot.y : 0.085,
    rt: restRightToe ? restRightToe.y : 0.025
  };

  // Compute each character's exact local hand palm-back & finger basis from its actual SkinnedMesh
  // vertices (all 6 GLB rigs have different baked hand-bone roll angles from 6° to 55°).
  const prayHandLocalInv = {};
  if (character.animationRig === "standard22") {
    let skinnedMesh = null;
    visual.traverse((obj) => {
      if (!skinnedMesh && obj.isSkinnedMesh && obj.skeleton && obj.geometry?.attributes?.position) {
        skinnedMesh = obj;
      }
    });
    const spinePos = measureWorldPos("Spine2") || new THREE.Vector3(0, 1.3, 0);
    if (skinnedMesh) {
      const gPos = skinnedMesh.geometry.attributes.position;
      const gIdx = skinnedMesh.geometry.attributes.skinIndex;
      const gWgt = skinnedMesh.geometry.attributes.skinWeight;
      const skel = skinnedMesh.skeleton;
      const tmpV = new THREE.Vector3();
      const tmpQ = new THREE.Quaternion();
      for (const haN of ["LeftHand", "RightHand"]) {
        const bone = bones.get(haN);
        if (!bone) continue;
        const ji = skel.bones.indexOf(bone);
        if (ji < 0 || !skel.boneInverses[ji]) continue;
        const invB = skel.boneInverses[ji];
        const pts = [];
        for (let i = 0; i < gPos.count; i += 1) {
          const i0 = gIdx.getX(i), i1 = gIdx.getY(i), i2 = gIdx.getZ(i), i3 = gIdx.getW(i);
          const w0 = gWgt.getX(i), w1 = gWgt.getY(i), w2 = gWgt.getZ(i), w3 = gWgt.getW(i);
          if ((i0 === ji && w0 > 0.7) || (i1 === ji && w1 > 0.7) || (i2 === ji && w2 > 0.7) || (i3 === ji && w3 > 0.7)) {
            tmpV.set(gPos.getX(i), gPos.getY(i), gPos.getZ(i)).applyMatrix4(invB);
            pts.push(tmpV.clone());
          }
        }
        if (pts.length < 12) continue;
        pts.sort((a, b) => b.lengthSq() - a.lengthSq());
        const fDir = new THREE.Vector3();
        const topN = Math.max(5, Math.floor(pts.length * 0.25));
        for (let i = 0; i < topN; i += 1) fDir.add(pts[i]);
        fDir.normalize();
        const refA = Math.abs(fDir.x) < 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 0, 1);
        const u1 = new THREE.Vector3().crossVectors(fDir, refA).normalize();
        const u2 = new THREE.Vector3().crossVectors(fDir, u1).normalize();
        let bestSpan = 999;
        const bestN = new THREE.Vector3();
        const cand = new THREE.Vector3();
        for (let a = 0; a < 180; a += 2) {
          const rad = (a * Math.PI) / 180;
          cand.copy(u1).multiplyScalar(Math.cos(rad)).addScaledVector(u2, Math.sin(rad)).normalize();
          let mn = 9, mx = -9;
          for (let k = 0; k < pts.length; k += 1) {
            const d = pts[k].dot(cand);
            if (d < mn) mn = d;
            if (d > mx) mx = d;
          }
          if (mx - mn < bestSpan) {
            bestSpan = mx - mn;
            bestN.copy(cand);
          }
        }
        const hPos = bone.getWorldPosition(new THREE.Vector3());
        const outDir = new THREE.Vector3(hPos.x - spinePos.x, 0, hPos.z - spinePos.z);
        if (outDir.lengthSq() > 1e-4) outDir.normalize();
        outDir.y = 0.55;
        outDir.normalize();
        bone.getWorldQuaternion(tmpQ);
        if (bestN.clone().applyQuaternion(tmpQ).dot(outDir) < 0) bestN.negate();
        const a3 = new THREE.Vector3().crossVectors(bestN, fDir).normalize();
        prayHandLocalInv[haN] = new THREE.Matrix4().makeBasis(bestN, fDir, a3).transpose();
      }
    }
  }

  retainAvatarTemplate(character.file);
  root.userData.rig = {
    templateKey: character.file,
    visual,
    basePosition: visual.position.clone(),
    shadow,
    seat,
    bones,
    baseRotations,
    prayHandLocalInv,
    mixer,
    idleAction,
    animationRig: character.animationRig || null,
    realistic: true,
    wasSeated: false,
    walking: false,
    seated: false,
    isSelf,
    isFemale: character.gender === "女",
    posture: character.posture || null,
    legLen,
    strideScale,
    strideCycle,
    restFootY,
    restHipY: restLeftHip ? restLeftHip.y : 0.9,
    restKneeY: restLeftKnee ? restLeftKnee.y : 0.48,
    nameplate,
    baseNameplateY: nameplate.position.y,
    walkPhase: 0,
    walkWeight: 0,
    sitWeight: 0,
    lastWorldPos: null,
    characterId: character.id
  };
  return root;
}

async function createAvatarForCharacter(name, isSelf, characterId) {
  const character = getCharacterOption(characterId);
  return createAvatarModel(name, isSelf, character.id);
}

function createFallbackAvatarModel(name, isSelf = false) {
  const paletteOptions = [
    { jacket: 0x293a4b, accent: 0xb56d55, trousers: 0x161f29, pack: 0x635448 },
    { jacket: 0x3a4141, accent: 0x8d4c43, trousers: 0x20262b, pack: 0x4f5b59 },
    { jacket: 0x2d3c39, accent: 0xc1845e, trousers: 0x1b2222, pack: 0x685849 },
    { jacket: 0x3a3040, accent: 0xa9665c, trousers: 0x1d1b22, pack: 0x50485b }
  ];
  const palette = paletteOptions[stringHash(name) % paletteOptions.length];
  const root = new THREE.Group();
  const visual = new THREE.Group();
  root.add(visual);

  const jacketMaterial = new THREE.MeshStandardMaterial({
    color: palette.jacket,
    roughness: 0.82,
    metalness: 0.02,
    emissive: palette.jacket,
    emissiveIntensity: 0.09
  });
  const trouserMaterial = new THREE.MeshStandardMaterial({
    color: palette.trousers,
    roughness: 0.94,
    metalness: 0
  });
  const accentMaterial = new THREE.MeshStandardMaterial({
    color: palette.accent,
    roughness: 0.76,
    emissive: palette.accent,
    emissiveIntensity: 0.08
  });
  const skinMaterial = new THREE.MeshStandardMaterial({
    color: 0xb98b73,
    roughness: 0.9,
    emissive: 0x4d2e24,
    emissiveIntensity: 0.08
  });
  const bootMaterial = new THREE.MeshStandardMaterial({
    color: isSelf ? 0x4b332b : 0x25272a,
    roughness: 0.92
  });
  const packMaterial = new THREE.MeshStandardMaterial({
    color: palette.pack,
    roughness: 0.9
  });

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.46, 20),
    new THREE.MeshBasicMaterial({
      color: 0x05070a,
      transparent: true,
      opacity: 0.28,
      depthWrite: false
    })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.018;
  root.add(shadow);

  const torso = new THREE.Mesh(
    new THREE.CylinderGeometry(0.23, 0.31, 0.76, 7),
    jacketMaterial
  );
  torso.position.y = 1.22;
  visual.add(torso);

  const waist = new THREE.Mesh(
    new THREE.CylinderGeometry(0.27, 0.28, 0.18, 7),
    trouserMaterial
  );
  waist.position.y = 0.78;
  visual.add(waist);

  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.085, 0.095, 0.16, 7),
    skinMaterial
  );
  neck.position.y = 1.66;
  visual.add(neck);

  const scarf = new THREE.Mesh(
    new THREE.TorusGeometry(0.16, 0.044, 6, 14),
    accentMaterial
  );
  scarf.position.y = 1.62;
  scarf.rotation.x = Math.PI / 2;
  visual.add(scarf);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 7), skinMaterial);
  head.position.set(0, 1.84, -0.01);
  head.scale.set(0.92, 1.04, 0.94);
  visual.add(head);

  const beanie = new THREE.Mesh(
    new THREE.SphereGeometry(0.19, 10, 5, 0, Math.PI * 2, 0, Math.PI * 0.55),
    accentMaterial
  );
  beanie.position.set(0, 1.9, 0);
  visual.add(beanie);

  const backpack = new THREE.Mesh(new THREE.BoxGeometry(0.43, 0.55, 0.2), packMaterial);
  backpack.position.set(0, 1.27, 0.28);
  visual.add(backpack);

  const bedroll = new THREE.Mesh(
    new THREE.CylinderGeometry(0.105, 0.105, 0.5, 8),
    accentMaterial
  );
  bedroll.position.set(0, 1.48, 0.35);
  bedroll.rotation.z = Math.PI / 2;
  visual.add(bedroll);

  const makeLeg = (side) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.13, 0.79, 0);
    const leg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.075, 0.085, 0.64, 6),
      trouserMaterial
    );
    leg.position.y = -0.32;
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.26), bootMaterial);
    boot.position.set(0, -0.66, -0.055);
    pivot.add(leg, boot);
    visual.add(pivot);
    return pivot;
  };

  const makeArm = (side) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.34, 1.48, 0);
    pivot.rotation.z = side * -0.09;
    const arm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.065, 0.075, 0.57, 6),
      jacketMaterial
    );
    arm.position.y = -0.285;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 6), skinMaterial);
    hand.position.y = -0.59;
    pivot.add(arm, hand);
    visual.add(pivot);
    return pivot;
  };

  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  const chestLight = new THREE.PointLight(0xffc59d, isSelf ? 0.22 : 0.14, 3.2, 2);
  chestLight.position.set(0, 1.35, -0.22);
  visual.add(chestLight);

  const nameplate = makeAvatarNameplate(name, isSelf);
  root.add(nameplate);

  root.traverse((object) => {
    if (!object.isMesh) return;
    object.castShadow = true;
    object.receiveShadow = true;
  });

  root.userData.rig = {
    visual,
    leftLeg,
    rightLeg,
    leftArm,
    rightArm,
    nameplate,
    walking: false,
    seated: false
  };
  return root;
}

function avatarSpawnForName(name, occupiedPlayers = null) {
  const seed = stringHash(name);
  const connectionIndex = Number(selfAvatarId);
  const startSlot = Number.isFinite(connectionIndex)
    ? Math.max(0, connectionIndex - 1)
    : seed;

  // Spacious 9-spot open meadow spawn grid (well clear of bench, canopy, yaks & flags)
  const spawnSlots = [
    [2.0, 0.0],
    [2.2, -1.9],
    [2.2, 1.9],
    [0.6, -1.2],
    [0.6, 1.2],
    [3.5, -1.3],
    [3.5, 1.3],
    [0.4, -2.9],
    [0.4, 2.8]
  ];

  const others = [];
  if (Array.isArray(occupiedPlayers)) {
    for (const p of occupiedPlayers) {
      if (!p || String(p.id) === String(selfAvatarId)) continue;
      if (Number.isFinite(p.x) && Number.isFinite(p.z)) others.push({ x: p.x, z: p.z });
    }
  } else {
    for (const entry of remoteAvatars.values()) {
      const t = entry.target;
      if (t && Number.isFinite(t.x) && Number.isFinite(t.z)) others.push({ x: t.x, z: t.z });
    }
  }

  let bestPos = null;
  let bestClearance = -1;
  for (let i = 0; i < spawnSlots.length; i += 1) {
    const [along, lateral] = spawnSlots[(startSlot + i) % spawnSlots.length];
    const x = avatarWalkOrigin.x + avatarForward.x * along + avatarLateral.x * lateral;
    const z = avatarWalkOrigin.z + avatarForward.z * along + avatarLateral.z * lateral;
    let minD = Infinity;
    for (const o of others) {
      minD = Math.min(minD, Math.hypot(x - o.x, z - o.z));
    }
    if (minD >= 1.45) {
      return new THREE.Vector3(x, 0, z);
    }
    if (minD > bestClearance) {
      bestClearance = minD;
      bestPos = new THREE.Vector3(x, 0, z);
    }
  }
  return bestPos || new THREE.Vector3(avatarWalkOrigin.x, 0, avatarWalkOrigin.z);
}

function clampAvatarPoint(x, z) {
  let px = x;
  let pz = z;
  const avatarRadius = 0.44;
  for (let pass = 0; pass < 2; pass += 1) {
    for (const obs of meadowObstacles) {
      const dx = px - obs.x;
      const dz = pz - obs.z;
      const minDist = obs.radius + avatarRadius;
      const distSq = dx * dx + dz * dz;
      if (distSq < minDist * minDist) {
        const dist = Math.sqrt(distSq) || 0.001;
        const push = (minDist - dist) / dist;
        px += dx * push;
        pz += dz * push;
      }
    }
    // Gently separate standing visitors so two avatars never overlap and Z-fight
    for (const entry of remoteAvatars.values()) {
      const rx = entry.root ? entry.root.position.x : entry.target?.x;
      const rz = entry.root ? entry.root.position.z : entry.target?.z;
      if (!Number.isFinite(rx) || !Number.isFinite(rz)) continue;
      const dx = px - rx;
      const dz = pz - rz;
      const minDist = 0.82;
      const distSq = dx * dx + dz * dz;
      if (distSq < minDist * minDist) {
        const dist = Math.sqrt(distSq) || 0.001;
        const push = (minDist - dist) / dist;
        px += (dx || 0.001) * push;
        pz += dz * push;
      }
    }
  }
  const relativeX = px - avatarWalkOrigin.x;
  const relativeZ = pz - avatarWalkOrigin.z;
  const along = relativeX * avatarForward.x + relativeZ * avatarForward.z;
  const lateral = relativeX * avatarLateral.x + relativeZ * avatarLateral.z;
  const clampedAlong = clamp(along, -4, 18.5);
  const clampedLateral = clamp(lateral, -14.5, 24.0);
  return {
    x:
      avatarWalkOrigin.x +
      avatarForward.x * clampedAlong +
      avatarLateral.x * clampedLateral,
    z:
      avatarWalkOrigin.z +
      avatarForward.z * clampedAlong +
      avatarLateral.z * clampedLateral
  };
}

function placeAvatarAtGround(model, x, z) {
  const point = clampAvatarPoint(x, z);
  model.position.set(point.x, meadowHeightFunction(point.x, point.z), point.z);
  return point;
}

const STANDARD22_GAIT_KEYS = [
  // [t, hipPitch(+fwd), kneeFlex(>=0 back), footWorld(+toesUp), toeBend(+up)]
  [0.0, 0.36, 0.02, 0.14, 0.0],
  [0.1, 0.28, 0.06, 0.0, 0.0],
  [0.26, 0.02, 0.01, 0.0, 0.0],
  [0.42, -0.22, 0.03, -0.08, 0.08],
  [0.52, -0.26, 0.24, -0.56, 0.45],
  [0.62, -0.12, 0.72, -0.88, 0.12],
  [0.74, 0.14, 0.84, -0.62, 0.0],
  [0.88, 0.38, 0.1, 0.16, 0.0]
];

function samplePeriodicMonotone(phase01, keys, col) {
  const n = keys.length;
  const p = ((phase01 % 1) + 1) % 1;
  let seg = n - 1;
  for (let i = 0; i < n; i++) {
    const t0 = keys[i][0];
    const t1 = i + 1 < n ? keys[i + 1][0] : 1.0;
    if (p >= t0 && p <= t1) {
      seg = i;
      break;
    }
  }
  const idxPrev = (seg - 1 + n) % n;
  const idxNext = (seg + 1) % n;
  const idxNext2 = (seg + 2) % n;
  const t0 = keys[seg][0];
  const t1 = seg + 1 < n ? keys[seg + 1][0] : 1.0;
  const dt = Math.max(1e-5, t1 - t0);
  const dtPrev =
    seg === 0 ? 1.0 - keys[n - 1][0] : keys[seg][0] - keys[idxPrev][0];
  const dtNext =
    idxNext === n - 1
      ? 1.0 - keys[n - 1][0]
      : keys[idxNext2][0] - keys[idxNext][0];

  const yPrev = keys[idxPrev][col];
  const y0 = keys[seg][col];
  const y1 = keys[idxNext][col];
  const y2 = keys[idxNext2][col];

  const dPrev = (y0 - yPrev) / Math.max(1e-5, dtPrev);
  const d0 = (y1 - y0) / dt;
  const dNext = (y2 - y1) / Math.max(1e-5, dtNext);

  const m0 = dPrev * d0 <= 0 ? 0 : (2 * dPrev * d0) / (dPrev + d0);
  const m1 = d0 * dNext <= 0 ? 0 : (2 * d0 * dNext) / (d0 + dNext);

  const u = clamp((p - t0) / dt, 0, 1);
  const u2 = u * u;
  const u3 = u2 * u;
  return (
    (2 * u3 - 3 * u2 + 1) * y0 +
    (u3 - 2 * u2 + u) * dt * m0 +
    (-2 * u3 + 3 * u2) * y1 +
    (u3 - u2) * dt * m1
  );
}

const poseRightScratch = new THREE.Vector3();
const poseForwardScratch = new THREE.Vector3();
const poseUpScratch = new THREE.Vector3(0, 1, 0);
const poseTmpQuat = new THREE.Quaternion();
const poseTmpDelta = new THREE.Quaternion();
const poseTmpAxis = new THREE.Vector3();
const poseBoneStart = new THREE.Vector3();
const poseBoneEnd = new THREE.Vector3();
const poseBoneDir = new THREE.Vector3();
const prayHandMat = new THREE.Matrix4();
const prayHandWorldQ = new THREE.Quaternion();
const prayHandParentQ = new THREE.Quaternion();
const prayHandLocalQ = new THREE.Quaternion();
const prayHandX = new THREE.Vector3();
const prayHandY = new THREE.Vector3();
const prayHandZ = new THREE.Vector3();

function poseAvatar(model, walking, seated, elapsed, delta = 1 / 60) {
  const rig = model.userData.rig;
  if (!rig) return;
  if (rig.realistic) {
    if (rig.animationRig === "standard22") {
      const safeDelta = Math.min(Math.max(delta || 1 / 60, 0), 0.1);
      const isMoving = Boolean(walking) && !seated;

      if (!rig.lastWorldPos) {
        rig.lastWorldPos = model.position.clone();
      }
      const movedDist = Math.hypot(
        model.position.x - rig.lastWorldPos.x,
        model.position.z - rig.lastWorldPos.z
      );
      rig.lastWorldPos.copy(model.position);

      const targetWalkWeight = isMoving ? 1 : 0;
      const blendRate = isMoving ? 9.5 : 11.5;
      rig.walkWeight +=
        (targetWalkWeight - rig.walkWeight) * (1 - Math.exp(-safeDelta * blendRate));
      if (!isMoving && rig.walkWeight < 0.002) {
        rig.walkWeight = 0;
      }

      const targetSitWeight = seated ? 1 : 0;
      const sitBlendRate = seated ? 7.2 : 9.6;
      rig.sitWeight =
        (rig.sitWeight || 0) +
        (targetSitWeight - (rig.sitWeight || 0)) *
          (1 - Math.exp(-safeDelta * sitBlendRate));
      if (!seated && rig.sitWeight < 0.002) rig.sitWeight = 0;
      if (seated && rig.sitWeight > 0.998) rig.sitWeight = 1;
      const s = rig.sitWeight;
      const sEase = s * s * (3 - 2 * s);

      if (isMoving) {
        const strideCycle = rig.strideCycle || 1.22;
        const stepAdvance =
          movedDist > 1e-4 && movedDist < 0.6
            ? movedDist / strideCycle
            : safeDelta * 0.92;
        rig.walkPhase = (rig.walkPhase + stepAdvance) % 1;
      }

      const w = rig.walkWeight * (1 - sEase);
      const strideScale = rig.strideScale || 1.0;

      // Resolve nearby seat geometry so both local & remote seated avatars align cleanly
      let matchedSeat = null;
      if (sEase > 1e-4 && meadowSeats.length > 0) {
        let bestDistSq = 1.45 * 1.45;
        for (const candidate of meadowSeats) {
          const dSq =
            (model.position.x - candidate.x) ** 2 +
            (model.position.z - candidate.z) ** 2;
          if (dSq < bestDistSq) {
            bestDistSq = dSq;
            matchedSeat = candidate;
          }
        }
      }
      const seatHeight = matchedSeat ? matchedSeat.seatHeight : 0.415;
      const seatHasBackrest = matchedSeat ? matchedSeat.hasBackrest : true;

      for (const [boneName, bone] of rig.bones) {
        const baseRotation = rig.baseRotations.get(boneName);
        if (baseRotation) bone.quaternion.copy(baseRotation);
      }
      rig.visual.position.copy(rig.basePosition);
      rig.mixer?.update(safeDelta);
      model.updateMatrixWorld(true);

      const right = poseRightScratch
        .set(Math.cos(model.rotation.y), 0, -Math.sin(model.rotation.y))
        .normalize();
      const forward = poseForwardScratch
        .set(-Math.sin(model.rotation.y), 0, -Math.cos(model.rotation.y))
        .normalize();
      const up = poseUpScratch;
      const tmpQuat = poseTmpQuat;
      const tmpDelta = poseTmpDelta;
      const tmpAxis = poseTmpAxis;
      const boneStart = poseBoneStart;
      const boneEnd = poseBoneEnd;
      const boneDir = poseBoneDir;

      const rotateAroundWorldAxis = (logicalName, worldAxis, angle) => {
        if (Math.abs(angle) < 1e-5) return;
        const bone = rig.bones.get(logicalName);
        if (!bone?.parent) return;
        bone.parent.getWorldQuaternion(tmpQuat);
        tmpAxis
          .copy(worldAxis)
          .normalize()
          .applyQuaternion(tmpQuat.invert())
          .normalize();
        tmpDelta.setFromAxisAngle(tmpAxis, angle);
        bone.quaternion.premultiply(tmpDelta).normalize();
        bone.updateMatrixWorld(true);
      };

      const getBoneWorldDir = (fromName, toName) => {
        const a = rig.bones.get(fromName);
        const b = rig.bones.get(toName);
        if (!a || !b) return null;
        a.getWorldPosition(boneStart);
        b.getWorldPosition(boneEnd);
        return boneDir.copy(boneEnd).sub(boneStart).normalize();
      };

      rig.seat.visible = false;

      const phase01 = rig.walkPhase;
      const phi = phase01 * Math.PI * 2;
      const leftArmSide = (() => {
        const d = getBoneWorldDir("LeftArm", "LeftForeArm");
        return d && d.dot(right) >= 0 ? 1 : -1;
      })();
      const rightArmSide = (() => {
        const d = getBoneWorldDir("RightArm", "RightForeArm");
        return d && d.dot(right) >= 0 ? 1 : -1;
      })();

      const posture = rig.posture || null;
      const standFactor = 1 - sEase;

      // 0. Reversible per-character standing/walking chest softening (males only; females untouched)
      if (posture?.chestRelax && standFactor > 1e-4) {
        const cr = posture.chestRelax * standFactor;
        rotateAroundWorldAxis("Spine1", right, -0.45 * cr);
        rotateAroundWorldAxis("Spine2", right, -0.55 * cr);
        rotateAroundWorldAxis("Neck", right, 0.55 * cr);
      }

      // 1. Subtle pelvis & torso counter-motion during walking, or relaxed seated recline
      if (w > 1e-4) {
        const hipsYaw = -Math.cos(phi) * 0.058 * w * strideScale;
        const hipsRoll = Math.sin(phi) * 0.028 * w * strideScale;
        rotateAroundWorldAxis("Hips", up, hipsYaw);
        rotateAroundWorldAxis("Hips", forward, hipsRoll);

        // Gentle forward walking lean + upper-body counter-twist so shoulders oppose hips
        rotateAroundWorldAxis("Spine", right, -0.042 * w);
        rotateAroundWorldAxis("Spine1", up, Math.cos(phi) * 0.036 * w * strideScale);
        rotateAroundWorldAxis("Spine2", up, Math.cos(phi) * 0.036 * w * strideScale);
        rotateAroundWorldAxis("Neck", up, -Math.cos(phi) * 0.03 * w * strideScale);
        rotateAroundWorldAxis("Neck", right, 0.028 * w);
      }

      const maleSeatedChair = !rig.isFemale && seatHasBackrest;
      if (sEase > 1e-4) {
        const sitBreath = Math.sin(elapsed * 1.45) * 0.014 * sEase;
        const gazeDrift = Math.sin(elapsed * 0.42) * 0.038 * sEase;
        if (maleSeatedChair) {
          // Natural relaxed camp-chair lounge for males: hips recline while upper back softens forward (no stiff puffed chest)
          rotateAroundWorldAxis("Hips", right, 0.14 * sEase);
          rotateAroundWorldAxis("Spine", right, 0.03 * sEase);
          rotateAroundWorldAxis("Spine1", right, -0.055 * sEase);
          rotateAroundWorldAxis("Spine2", right, -0.085 * sEase + sitBreath);
          rotateAroundWorldAxis("Neck", right, 0.02 * sEase);
          rotateAroundWorldAxis("Head", right, -0.04 * sEase);
        } else if (seatHasBackrest) {
          // Relaxed camp-chair lounge recline (~19 deg total) nesting into the backward-tilted canvas backrest
          rotateAroundWorldAxis("Hips", right, 0.11 * sEase);
          rotateAroundWorldAxis("Spine", right, 0.1 * sEase);
          rotateAroundWorldAxis("Spine1", right, 0.08 * sEase);
          rotateAroundWorldAxis("Spine2", right, 0.04 * sEase + sitBreath);
          rotateAroundWorldAxis("Neck", right, -0.18 * sEase);
          rotateAroundWorldAxis("Head", right, -0.08 * sEase);
        } else {
          // Relaxed backless-bench mountain gaze (soft ~10 deg natural ease, never stiff military upright)
          const extraRelax = rig.isFemale ? 0 : -0.03;
          rotateAroundWorldAxis("Hips", right, 0.02 * sEase);
          rotateAroundWorldAxis("Spine", right, -0.08 * sEase);
          rotateAroundWorldAxis("Spine1", right, -0.07 * sEase);
          rotateAroundWorldAxis("Spine2", right, (-0.04 + extraRelax) * sEase + sitBreath);
          rotateAroundWorldAxis("Neck", right, (0.11 - extraRelax * 0.6) * sEase);
          rotateAroundWorldAxis("Head", right, 0.05 * sEase);
        }
        rotateAroundWorldAxis("Head", up, gazeDrift);
      }

      // 2. Reversible wide-stance leg adduction & knee alignment (ONLY Character #2 & #3; others untouched)
      if (posture && standFactor > 1e-4 && (posture.hipAdduct || posture.shinAdduct || posture.hipPitchFix)) {
        const leftHipDir = getBoneWorldDir("Hips", "LeftUpLeg");
        const leftLegSide = leftHipDir && leftHipDir.dot(right) >= 0 ? 1 : -1;
        const rightLegSide = -leftLegSide;
        if (posture.hipAdduct) {
          rotateAroundWorldAxis("LeftUpLeg", forward, leftLegSide * posture.hipAdduct * standFactor);
          rotateAroundWorldAxis("RightUpLeg", forward, rightLegSide * posture.hipAdduct * standFactor);
        }
        if (posture.hipPitchFix) {
          rotateAroundWorldAxis("LeftUpLeg", right, posture.hipPitchFix * standFactor);
          rotateAroundWorldAxis("RightUpLeg", right, posture.hipPitchFix * standFactor);
          rotateAroundWorldAxis("LeftLeg", right, -posture.hipPitchFix * standFactor);
          rotateAroundWorldAxis("RightLeg", right, -posture.hipPitchFix * standFactor);
        }
        if (posture.shinAdduct) {
          rotateAroundWorldAxis("LeftLeg", forward, leftLegSide * posture.shinAdduct * standFactor);
          rotateAroundWorldAxis("RightLeg", forward, rightLegSide * posture.shinAdduct * standFactor);
        }
      }

      // 2b. Biomechanical legs: walking gait OR natural seated bend with tall-person shin clearance
      if (w > 1e-4) {
        const applyLeg = (upName, lowName, footName, toeName, legPhase) => {
          const hipPitch =
            samplePeriodicMonotone(legPhase, STANDARD22_GAIT_KEYS, 1) *
            w *
            strideScale;
          const kneeFlex =
            Math.max(
              0,
              samplePeriodicMonotone(legPhase, STANDARD22_GAIT_KEYS, 2)
            ) *
            w *
            strideScale;
          const footWorld =
            samplePeriodicMonotone(legPhase, STANDARD22_GAIT_KEYS, 3) *
            w *
            strideScale;
          const toeBend =
            Math.max(
              0,
              samplePeriodicMonotone(legPhase, STANDARD22_GAIT_KEYS, 4)
            ) *
            w *
            strideScale;

          const shinPitch = hipPitch - kneeFlex;
          const anklePitch = clamp(footWorld - shinPitch, -0.34, 0.28);

          rotateAroundWorldAxis(upName, right, hipPitch);
          rotateAroundWorldAxis(lowName, right, -kneeFlex);
          rotateAroundWorldAxis(footName, right, anklePitch);
          rotateAroundWorldAxis(toeName, right, toeBend);
        };

        applyLeg("LeftUpLeg", "LeftLeg", "LeftFoot", "LeftToeBase", phase01);
        applyLeg(
          "RightUpLeg",
          "RightLeg",
          "RightFoot",
          "RightToeBase",
          (phase01 + 0.5) % 1
        );
      }

      if (sEase > 1e-4) {
        const hipToSeatOffset = rig.isFemale ? 0.092 : 0.102;
        const expectedKneeY = seatHeight + hipToSeatOffset - 0.02;
        const kneeClearance = expectedKneeY - (rig.restKneeY || 0.47);
        const tallShinExtend = clamp(-kneeClearance * 2.5, 0, 0.24);
        // Account for inherited Hips pitch so thighs slope naturally & shins kick gently forward
        const hipsRecline = (maleSeatedChair ? 0.14 : seatHasBackrest ? 0.11 : 0.02) * sEase;
        const worldThighTarget = (seatHasBackrest ? 1.44 : 1.46) * sEase;
        const sitThighPitch = worldThighTarget - hipsRecline;
        const sitKneeFlex = ((seatHasBackrest ? 1.22 : 1.3) - tallShinExtend) * sEase;
        const sitAnkleLevel = -(worldThighTarget - sitKneeFlex) * 0.85;
        const legSplay = (rig.isFemale ? 0.038 : 0.085) * sEase;

        rotateAroundWorldAxis("LeftUpLeg", right, sitThighPitch);
        rotateAroundWorldAxis("LeftUpLeg", up, legSplay);
        rotateAroundWorldAxis("LeftLeg", right, -sitKneeFlex);
        rotateAroundWorldAxis("LeftFoot", right, sitAnkleLevel);

        rotateAroundWorldAxis("RightUpLeg", right, sitThighPitch);
        rotateAroundWorldAxis("RightUpLeg", up, -legSplay);
        rotateAroundWorldAxis("RightLeg", right, -sitKneeFlex);
        rotateAroundWorldAxis("RightFoot", right, sitAnkleLevel);
      }

      // 3. Relaxed arms (pure frontal lowering + stroll swing, smoothly blending into lap/armrest pose when seated)
      const poseArm = (upperName, foreName, handName, side, swingWave) => {
        const upperDir = getBoneWorldDir(upperName, foreName);
        if (!upperDir) return;
        const curUpperAbduct = Math.atan2(
          side * upperDir.dot(right),
          Math.max(0.05, -upperDir.dot(up))
        );
        const standUpperAbduct =
          Math.max(0.085, (rig.isFemale ? 0.14 : 0.155) - (posture?.armTuck || 0)) + 0.015 * w;
        const sitUpperAbduct = seatHasBackrest ? 0.22 : 0.155;
        const targetUpperAbduct =
          standUpperAbduct * (1 - sEase) + sitUpperAbduct * sEase;
        rotateAroundWorldAxis(
          upperName,
          forward,
          side * (curUpperAbduct - targetUpperAbduct)
        );

        const upperDir2 = getBoneWorldDir(upperName, foreName);
        const curUpperPitch = upperDir2
          ? Math.atan2(
              upperDir2.dot(forward),
              Math.max(0.05, -upperDir2.dot(up))
            )
          : 0;
        const armSwing = swingWave * 0.28 * w * strideScale;
        const sitArmPitch = (seatHasBackrest ? 0.24 : 0.14) * sEase;
        rotateAroundWorldAxis(
          upperName,
          right,
          armSwing + sitArmPitch - curUpperPitch * 0.85
        );

        const foreDir = getBoneWorldDir(foreName, handName);
        if (foreDir) {
          const curForeAbduct = Math.atan2(
            side * foreDir.dot(right),
            Math.max(0.05, -foreDir.dot(up))
          );
          const standForeAbduct = (rig.isFemale ? 0.085 : 0.105) + 0.015 * w;
          const sitForeAbduct = seatHasBackrest ? -0.14 : -0.16;
          const targetForeAbduct =
            standForeAbduct * (1 - sEase) + sitForeAbduct * sEase;
          rotateAroundWorldAxis(
            foreName,
            forward,
            side * (curForeAbduct - targetForeAbduct)
          );
        }

        // Natural elbow bend: relaxed ~4.5 deg in Idle, resting gently down onto thighs/lap when seated
        const forwardCurl = Math.max(0, swingWave) * 0.16;
        const backRelax = Math.max(0, -swingWave) * 0.045;
        const standElbow = Math.max(0.035, 0.08 + (forwardCurl - backRelax) * w);
        const sitElbow = seatHasBackrest ? 0.48 : 0.46;
        const elbowFlex = standElbow * (1 - sEase) + sitElbow * sEase;
        rotateAroundWorldAxis(foreName, right, elbowFlex);

        if (sEase > 1e-4) {
          // Relax wrist gently downward so palms/fingers drape naturally on thighs instead of pointing upward
          rotateAroundWorldAxis(handName, right, -0.22 * sEase);
        }
      };

      const leftArmWave = -Math.cos(phi);
      const rightArmWave = Math.cos(phi);
      poseArm("LeftArm", "LeftForeArm", "LeftHand", leftArmSide, leftArmWave);
      poseArm("RightArm", "RightForeArm", "RightHand", rightArmSide, rightArmWave);

      // 3B. Ritual gestures:
      //   - pray (sustained 🙏 palms-together until user finishes)
      //   - wheel (sustained single bent-arm spin until user finishes, or brief swipe)
      //   - stone (auto two-stage: squat & place stone 0..2.1s -> stand & 🙏 pray 2.1..5.4s)
      let squatWeight = 0;
      if (rig.ritual) {
        if (isMoving || seated) {
          if (model === localAvatar?.root && rig.ritual.type === "wheel" && rig.ritual.sustained) {
            meadowCampground?.shrine?.setSustainedWheelSpin?.(false);
          }
          rig.ritual = null;
        } else {
          rig.ritual.elapsed += safeDelta;
          if (rig.ritual.sustained) {
            if (rig.ritual.ending) {
              rig.ritual.endElapsed = (rig.ritual.endElapsed || 0) + safeDelta;
              if (rig.ritual.endElapsed >= (rig.ritual.endDuration || 0.52)) {
                rig.ritual = null;
              }
            }
          } else if (rig.ritual.elapsed >= rig.ritual.duration) {
            rig.ritual = null;
          }
        }
      }
      if (rig.ritual && standFactor > 0.5 && w < 0.45) {
        const r = rig.ritual;
        const rBlend = 1 - clamp(w / 0.45, 0, 1);
        const smooth01 = (v) => {
          const c = clamp(v, 0, 1);
          return c * c * (3 - 2 * c);
        };
        const applyPrayPose = (p, breathPhase = elapsed) => {
          if (p <= 1e-4) return;
          const gentleBreath = Math.sin(breathPhase * 1.45) * 0.014 * p;
          rotateAroundWorldAxis("Spine2", right, -0.07 * p + gentleBreath);
          rotateAroundWorldAxis("Neck", right, -0.11 * p);
          rotateAroundWorldAxis("Head", right, -0.14 * p + gentleBreath * 0.5);
          for (const [upN, foN, side] of [
            ["LeftArm", "LeftForeArm", leftArmSide],
            ["RightArm", "RightForeArm", rightArmSide]
          ]) {
            // Elbows relaxed forward & slightly inward in front of lower ribs
            rotateAroundWorldAxis(upN, right, 0.48 * p);
            rotateAroundWorldAxis(upN, forward, side * 0.14 * p);
            // Forearms rise smoothly toward chest midline
            rotateAroundWorldAxis(foN, right, 1.52 * p);
            rotateAroundWorldAxis(foN, up, side * 1.14 * p);
          }
          // Closed-loop wrist convergence across all 6 character rigs until palms kiss cleanly at X=0
          const lhBone = rig.bones.get("LeftHand");
          const rhBone = rig.bones.get("RightHand");
          if (lhBone && rhBone) {
            lhBone.getWorldPosition(boneStart);
            rhBone.getWorldPosition(boneEnd);
            const wristGap = boneEnd.sub(boneStart).dot(right);
            if (wristGap > 0.036) {
              const extraIn = clamp((wristGap - 0.036) * 2.4, 0, 0.65) * p;
              rotateAroundWorldAxis("LeftForeArm", up, leftArmSide * extraIn);
              rotateAroundWorldAxis("RightForeArm", up, rightArmSide * extraIn);
            } else if (wristGap < 0.024) {
              const extraOut = clamp((0.024 - wristGap) * 2.4, 0, 0.4) * p;
              rotateAroundWorldAxis("LeftForeArm", up, -leftArmSide * extraOut);
              rotateAroundWorldAxis("RightForeArm", up, -rightArmSide * extraOut);
            }
          }
          // Per-character mesh-derived true palm basis (handles all 6 GLBs' distinct hand-bone roll angles):
          //   LeftHand:  targetBack = -right (palm faces +right), targetFingers = handY (70° upright)
          //   RightHand: targetBack = +right (palm faces -right), targetFingers = handY (70° upright)
          //   Both thumbs rest cleanly toward the sternum; palms press strictly 180° face-to-face!
          prayHandY.copy(up).multiplyScalar(0.94).addScaledVector(forward, 0.34).normalize();
          for (const [haN, side] of [
            ["LeftHand", leftArmSide],
            ["RightHand", rightArmSide]
          ]) {
            const handBone = rig.bones.get(haN);
            const localInv = rig.prayHandLocalInv?.[haN];
            if (!handBone?.parent || !localInv) continue;
            prayHandX.copy(right).multiplyScalar(side);
            prayHandZ.crossVectors(prayHandX, prayHandY).normalize();
            prayHandMat.makeBasis(prayHandX, prayHandY, prayHandZ).multiply(localInv);
            prayHandWorldQ.setFromRotationMatrix(prayHandMat);
            handBone.parent.getWorldQuaternion(prayHandParentQ);
            prayHandLocalQ.copy(prayHandParentQ).invert().multiply(prayHandWorldQ).normalize();
            handBone.quaternion.slerp(prayHandLocalQ, p).normalize();
            handBone.updateMatrixWorld(true);
          }
        };

        if (r.type === "pray") {
          const pIn = smooth01(r.elapsed / 0.42);
          const pOut = r.sustained
            ? r.ending
              ? 1 - smooth01((r.endElapsed || 0) / (r.endDuration || 0.52))
              : 1
            : smooth01((r.duration - r.elapsed) / 0.52);
          applyPrayPose(Math.min(pIn, pOut) * rBlend, elapsed);
        } else if (r.type === "wheel") {
          const wIn = smooth01(r.elapsed / 0.28);
          const wOut = r.sustained
            ? r.ending
              ? 1 - smooth01((r.endElapsed || 0) / (r.endDuration || 0.45))
              : 1
            : smooth01((r.duration - r.elapsed) / 0.4);
          const wh = Math.min(wIn, wOut) * rBlend;
          const wave = Math.sin(r.elapsed * (r.sustained ? 4.8 : 8.2));
          rotateAroundWorldAxis("Spine2", right, -0.05 * wh);
          rotateAroundWorldAxis("Spine2", up, 0.07 * wh);
          rotateAroundWorldAxis("Head", right, -0.04 * wh);
          rotateAroundWorldAxis("RightArm", right, (0.74 + wave * 0.08) * wh);
          rotateAroundWorldAxis("RightArm", forward, -rightArmSide * 0.06 * wh);
          rotateAroundWorldAxis("RightForeArm", right, (0.96 + wave * 0.14) * wh);
          rotateAroundWorldAxis("RightForeArm", up, rightArmSide * (0.24 + wave * 0.2) * wh);
          rotateAroundWorldAxis("RightHand", right, -0.14 * wh);
        } else if (r.type === "stone") {
          // Stage 1 (0..1.75s): kneel/squat down, lay mani stone, stand back up
          const squatDur = 1.75;
          if (r.elapsed < squatDur) {
            const u = clamp(r.elapsed / squatDur, 0, 1);
            const q = (u < 0.36 ? smooth01(u / 0.36) : u <= 0.58 ? 1 : smooth01((1 - u) / 0.42)) * rBlend;
            const placeDip = Math.sin(clamp((u - 0.28) / 0.38, 0, 1) * Math.PI) * rBlend;
            squatWeight = q;
            rotateAroundWorldAxis("LeftUpLeg", right, 1.3 * q);
            rotateAroundWorldAxis("LeftUpLeg", up, 0.16 * q);
            rotateAroundWorldAxis("LeftLeg", right, -1.96 * q);
            rotateAroundWorldAxis("LeftFoot", right, 0.64 * q);
            rotateAroundWorldAxis("RightUpLeg", right, 1.3 * q);
            rotateAroundWorldAxis("RightUpLeg", up, -0.16 * q);
            rotateAroundWorldAxis("RightLeg", right, -1.96 * q);
            rotateAroundWorldAxis("RightFoot", right, 0.64 * q);
            rotateAroundWorldAxis("Spine", right, -0.14 * q);
            rotateAroundWorldAxis("Spine1", right, -0.14 * q);
            rotateAroundWorldAxis("Spine2", right, -0.12 * q);
            rotateAroundWorldAxis("Neck", right, -0.08 * q);
            rotateAroundWorldAxis("Head", right, -0.16 * q);
            rotateAroundWorldAxis("RightArm", right, 0.68 * q + 0.24 * placeDip);
            rotateAroundWorldAxis("RightArm", forward, rightArmSide * 0.1 * q);
            rotateAroundWorldAxis("RightForeArm", right, 0.34 * q + 0.18 * placeDip);
            rotateAroundWorldAxis("RightForeArm", up, rightArmSide * 0.18 * q);
            rotateAroundWorldAxis("LeftArm", right, 0.3 * q);
            rotateAroundWorldAxis("LeftForeArm", right, 0.46 * q);
          }
          // Stage 2 (1.65..5.25s): rise straight into true 🙏 palms-together prayer for ~3.5 seconds
          if (r.elapsed >= 1.65) {
            const pt = r.elapsed - 1.65;
            const pDur = Math.max(0.9, r.duration - 1.65);
            const pIn = smooth01(pt / 0.38);
            const pOut = smooth01((pDur - pt) / 0.55);
            applyPrayPose(Math.min(pIn, pOut) * rBlend, elapsed);
          }
        }
      }

      // 4. Smooth ankle-based foot grounding (walking), squat foot pinning, OR exact hip-to-seat alignment (seated)
      rig.visual.updateMatrixWorld(true);
      let visualShiftY = 0;
      let nameplateShiftY = 0;
      const footLift = (boneName, restY) => {
        const b = rig.bones.get(boneName);
        if (!b) return 0;
        b.getWorldPosition(boneStart);
        return boneStart.y - model.position.y - restY;
      };
      if (sEase > 1e-4) {
        rig.walkShiftY = (rig.walkShiftY || 0) * Math.exp(-safeDelta * 12);
        const lh = rig.bones.get("LeftUpLeg");
        const rh = rig.bones.get("RightUpLeg");
        let currentHipY = rig.restHipY || 0.9;
        if (lh && rh) {
          lh.getWorldPosition(boneStart);
          rh.getWorldPosition(boneEnd);
          currentHipY = 0.5 * (boneStart.y + boneEnd.y) - model.position.y;
        }
        const targetHipY = seatHeight + (rig.isFemale ? 0.092 : 0.102);
        let seatDropY = (targetHipY - currentHipY) * sEase;
        if (rig.restFootY) {
          const minLift = Math.min(
            footLift("LeftFoot", rig.restFootY.lf),
            footLift("LeftToeBase", rig.restFootY.lt),
            footLift("RightFoot", rig.restFootY.rf),
            footLift("RightToeBase", rig.restFootY.rt)
          );
          // Prevent shoe soles from dipping beneath the grass surface
          if (minLift + seatDropY < -0.015) {
            seatDropY = -minLift - 0.015;
          }
        }
        visualShiftY = seatDropY;
        nameplateShiftY = seatDropY;
        rig.visual.position.x = rig.basePosition.x;
        rig.visual.position.y = rig.basePosition.y + seatDropY;
        rig.visual.updateMatrixWorld(true);
      } else if (squatWeight > 1e-4) {
        rig.walkShiftY = (rig.walkShiftY || 0) * Math.exp(-safeDelta * 12);
        let squatDropY = -0.44 * squatWeight;
        if (rig.restFootY) {
          const minLift = Math.min(
            footLift("LeftFoot", rig.restFootY.lf),
            footLift("LeftToeBase", rig.restFootY.lt),
            footLift("RightFoot", rig.restFootY.rf),
            footLift("RightToeBase", rig.restFootY.rt)
          );
          squatDropY = -minLift;
        }
        visualShiftY = squatDropY;
        nameplateShiftY = squatDropY;
        rig.visual.position.x = rig.basePosition.x;
        rig.visual.position.y = rig.basePosition.y + squatDropY;
        rig.visual.updateMatrixWorld(true);
      } else {
        // Use stance ankles only (excluding downward-pointed push-off toes that previously yanked the body upward)
        // and low-pass filter vertical grounding so walking glides smoothly without a double-spike hop.
        let targetWalkShiftY = 0;
        if (w > 1e-4 && rig.restFootY) {
          const stanceLift = Math.min(
            footLift("LeftFoot", rig.restFootY.lf),
            footLift("RightFoot", rig.restFootY.rf)
          );
          targetWalkShiftY = -clamp(stanceLift, 0, 0.024) * w;
        }
        const prevShift = rig.walkShiftY || 0;
        rig.walkShiftY =
          prevShift + (targetWalkShiftY - prevShift) * (1 - Math.exp(-safeDelta * 12));
        if (w <= 1e-4 && Math.abs(rig.walkShiftY) < 1e-4) {
          rig.walkShiftY = 0;
        }
        if (w > 1e-4 || Math.abs(rig.walkShiftY) > 1e-4) {
          visualShiftY = rig.walkShiftY;
          rig.visual.position.x =
            rig.basePosition.x - Math.sin(phi) * 0.013 * w * strideScale;
          rig.visual.position.y = rig.basePosition.y + visualShiftY;
          rig.visual.updateMatrixWorld(true);
        }
      }

      if (rig.nameplate && typeof rig.baseNameplateY === "number") {
        rig.nameplate.position.y = rig.baseNameplateY + nameplateShiftY;
      }

      rig.shadow.material.opacity = 0.24 + 0.06 * sEase;
      rig.shadow.scale.setScalar(1 + 0.08 * sEase);
      rig.walking = isMoving;
      rig.seated = Boolean(seated);
      rig.wasSeated = Boolean(seated);
      return;
    }
    const bone = (name) => rig.bones.get(name);
    const base = (name) => rig.baseRotations.get(name);
    const setPose = (name, x = 0, y = 0, z = 0) => {
      const target = bone(name);
      const baseRotation = base(name);
      if (!target || !baseRotation) return;
      avatarBoneEuler.set(x, y, z, "XYZ");
      avatarQuaternionDelta.setFromEuler(avatarBoneEuler);
      target.quaternion.copy(baseRotation).multiply(avatarQuaternionDelta);
    };
    const addPose = (name, x = 0, y = 0, z = 0) => {
      const target = bone(name);
      if (!target) return;
      avatarBoneEuler.set(x, y, z, "XYZ");
      avatarQuaternionDelta.setFromEuler(avatarBoneEuler);
      target.quaternion.multiply(avatarQuaternionDelta);
    };

    if (seated) {
      rig.idleAction?.stop();
      rig.seat.visible = true;
      setPose("Hips", -0.08);
      setPose("LeftUpLeg", -1.12);
      setPose("RightUpLeg", -1.12);
      setPose("LeftLeg", 1.42);
      setPose("RightLeg", 1.42);
      setPose("LeftArm", 0, 0, -1.2);
      setPose("RightArm", 0, 0, 1.2);
      setPose("LeftForeArm", 0.36, 0, 0);
      setPose("RightForeArm", 0.36, 0, 0);
      rig.visual.position.y +=
        (rig.basePosition.y - 0.66 - rig.visual.position.y) * 0.2;
    } else {
      rig.seat.visible = false;
      rig.visual.position.y +=
        (rig.basePosition.y - rig.visual.position.y) * 0.2;
      if (rig.mixer) {
        if (rig.wasSeated) rig.idleAction?.reset().play();
        rig.mixer.update(delta);
      } else {
        setPose("LeftArm", 0, 0, -1.3);
        setPose("RightArm", 0, 0, 1.3);
        setPose("LeftForeArm", 0, 0, 0);
        setPose("RightForeArm", 0, 0, 0);
        setPose("LeftHand", 0, 0, 0);
        setPose("RightHand", 0, 0, 0);
      }

      if (walking) {
        const stride = Math.sin(elapsed * 7.4) * 0.48;
        addPose("LeftUpLeg", stride);
        addPose("RightUpLeg", -stride);
        addPose("LeftLeg", Math.max(0, -stride) * 0.45);
        addPose("RightLeg", Math.max(0, stride) * 0.45);
        addPose("LeftArm", -stride * 0.38);
        addPose("RightArm", stride * 0.38);
      }
    }
    rig.shadow.material.opacity = seated ? 0.32 : 0.23;
    rig.shadow.scale.setScalar(seated ? 1.12 : 1);
    rig.walking = walking;
    rig.seated = seated;
    rig.wasSeated = seated;
    return;
  }
  if (!rig.bones) return;

  const rotateBone = (boneName, x = 0, y = 0, z = 0) => {
    const bone =
      rig.bones.get(boneName) ||
      rig.bones.get(boneName.replace(/\./g, ""));
    const base = bone ? rig.baseRotations.get(bone.name) : null;
    if (!bone || !base) return;
    const override = avatarPoseOverrides.get(boneName);
    avatarBoneEuler.set(
      override?.[0] ?? x,
      override?.[1] ?? y,
      override?.[2] ?? z,
      "XYZ"
    );
    avatarQuaternionDelta.setFromEuler(avatarBoneEuler);
    bone.quaternion.copy(base).multiply(avatarQuaternionDelta);
  };

  const stride = walking && !seated ? Math.sin(elapsed * 7.2) * 0.55 : 0;
  const idle = Math.sin(elapsed * 0.85) * 0.014;
  rotateBone("UpperLeg.L", 0, 0, seated ? -1.12 : -stride * 0.72);
  rotateBone("UpperLeg.R", 0, 0, seated ? -1.12 : stride * 0.72);
  rotateBone("LowerLeg.L", seated ? -2.65 : 0);
  rotateBone("LowerLeg.R", seated ? -2.65 : 0);
  rotateBone(
    "UpperArm.L",
    (seated ? -0.82 : -1.34) - stride * 0.55,
    idle * 0.35,
    0
  );
  rotateBone(
    "UpperArm.R",
    (seated ? -0.82 : -1.34) + stride * 0.55,
    -idle * 0.35,
    0
  );
  rotateBone("LowerArm.L", seated ? 0.35 : 0.08);
  rotateBone("LowerArm.R", seated ? 0.35 : 0.08);
  rotateBone("Abdomen", idle * 0.35);
  rotateBone("Chest", -idle * 0.22);
  rotateBone("Neck", 0, Math.sin(elapsed * 0.42) * 0.025, 0);

  const bob = walking && !seated ? Math.abs(Math.sin(elapsed * 7.2)) * 0.025 : 0;
  const targetY = rig.basePosition.y + bob + (seated ? -0.62 : 0);
  rig.visual.position.y += (targetY - rig.visual.position.y) * 0.22;
  rig.shadow.material.opacity = seated ? 0.32 : 0.24;
  rig.walking = walking;
  rig.seated = seated;
}

let localAvatarLoadToken = 0;

async function createLocalAvatar() {
  if (!avatarSceneReady || captureMode || !selectedCharacterId) return;
  const loadToken = ++localAvatarLoadToken;
  localAvatarLoading = true;
  updateViewUi();
  if (localAvatar) {
    scene.remove(localAvatar.root);
    localAvatar = null;
  }
  try {
    let model;
    try {
      model = await createAvatarForCharacter(
        guestName,
        true,
        selectedCharacterId
      );
    } catch (loadErr) {
      console.warn("Realistic avatar GLB failed, using fallback figure.", loadErr);
      model = createFallbackAvatarModel(guestName, true);
    }
    if (loadToken !== localAvatarLoadToken || !avatarSceneReady) return;
    const spawn = avatarSpawnForName(guestName);
    const point = placeAvatarAtGround(model, spawn.x, spawn.z);
    const heading = Math.atan2(-avatarForward.x, -avatarForward.z);
    model.rotation.y = heading;
    model.visible = modelViewEnabled;
    scene.add(model);
    localAvatar = {
      root: model,
      state: {
        x: point.x,
        z: point.z,
        heading,
        seated: false,
        walking: false
      }
    };
    avatarCameraTarget
      .copy(model.position)
      .addScaledVector(avatarForward, 4.8);
    avatarCameraTarget.y += 1.22;
    setModelView(modelViewEnabled, false);
    sendAvatarState(true);
    renderPeopleList();
  } catch (error) {
    console.error("Avatar model failed to load.", error);
  } finally {
    if (loadToken === localAvatarLoadToken) {
      localAvatarLoading = false;
      updateViewUi();
    }
    // Load heavy yak GLBs (5.26 MB) ONLY after the user's own character has finished downloading
    window.setTimeout(() => {
      meadowCampground?.loadYaks?.();
    }, 1500);
  }
}

async function createRemoteAvatar(entry) {
  const player = entry.target;
  if (!player || entry.loading) return;
  entry.loading = true;
  try {
    const model = await createAvatarForCharacter(
      player.name || "来客",
      false,
      player.character
    );
    if (!remoteAvatars.has(player.id)) {
      disposeAvatarInstance(model);
      return;
    }
    model.position.set(
      player.x,
      meadowHeightFunction(player.x, player.z),
      player.z
    );
    model.rotation.y = player.heading || 0;
    model.visible = true;
    model.userData.remotePlayerId = String(player.id);
    model.userData.remotePlayerName = player.name || "来客";
    scene.add(model);
    entry.root = model;
    entry.heading = player.heading || 0;
    renderPeopleList();
  } catch (error) {
    console.error("Remote avatar model failed to load.", error);
  } finally {
    entry.loading = false;
  }
}

function handleAvatarPlayer(player) {
  if (captureMode || !player?.id || player.id === selfAvatarId) return;
  const target = {
    id: String(player.id),
    name: String(player.name || "来客").slice(0, 20),
    x: clamp(Number(player.x) || 0, -1000, 1000),
    z: clamp(Number(player.z) || 0, -1000, 1000),
    heading: Number.isFinite(Number(player.heading)) ? Number(player.heading) : 0,
    seated: Boolean(player.seated),
    character: getCharacterOption(player.character).id
  };
  let entry = remoteAvatars.get(target.id);
  if (!entry) {
    entry = { target, root: null, heading: target.heading, loading: false };
    remoteAvatars.set(target.id, entry);
  } else {
    entry.target = target;
  }
  if (avatarSceneReady && !entry.root) createRemoteAvatar(entry);
  renderPeopleList();
}

function removeRemoteAvatar(id) {
  const key = String(id);
  const entry = remoteAvatars.get(key);
  if (!entry) return;
  const bubble = activeChatBubbles.get(key);
  if (bubble) {
    disposeOverheadBubble(bubble);
    activeChatBubbles.delete(key);
  }
  if (entry.root) {
    scene.remove(entry.root);
    disposeAvatarInstance(entry.root);
  }
  remoteAvatars.delete(key);
  if (chatTargetId === key) {
    chatTargetId = null;
    chatTargetName = null;
    updateChatTarget();
  }
  renderPeopleList();
}

function syncRoomPlayers(packet) {
  selfAvatarId = packet.selfId ? String(packet.selfId) : null;
  const seen = new Set();
  for (const player of packet.players || []) {
    if (!player?.id) continue;
    seen.add(String(player.id));
    handleAvatarPlayer(player);
  }
  for (const id of [...remoteAvatars.keys()]) {
    if (!seen.has(id) && id !== selfAvatarId) removeRemoteAvatar(id);
  }
  if (localAvatar && !activeSeat) {
    const spawn = avatarSpawnForName(guestName, packet.players || []);
    const point = placeAvatarAtGround(localAvatar.root, spawn.x, spawn.z);
    localAvatar.state.x = point.x;
    localAvatar.state.z = point.z;
    sendAvatarState(true);
  }
  renderPeopleList();
}

function isSeatOccupiedByRemote(seat) {
  if (!seat) return false;
  for (const entry of remoteAvatars.values()) {
    const t = entry.target;
    if (!t?.seated) continue;
    if (Math.hypot(t.x - seat.x, t.z - seat.z) < 0.65) return true;
  }
  return false;
}

function findNearestAvailableSeat(x, z, maxDist = 2.65) {
  let best = null;
  let bestDistSq = maxDist * maxDist;
  for (const seat of meadowSeats) {
    if (isSeatOccupiedByRemote(seat)) continue;
    const dSq = (x - seat.x) ** 2 + (z - seat.z) ** 2;
    if (dSq < bestDistSq) {
      bestDistSq = dSq;
      best = seat;
    }
  }
  return best;
}

function updateSitPromptUi() {
  if (!sitPromptButton) return;
  if (!sceneEntered || captureMode || !modelViewEnabled || !localAvatar) {
    if (lastSeatPromptKey !== "hidden") {
      lastSeatPromptKey = "hidden";
      sitPromptButton.hidden = true;
      sitPromptButton.classList.remove("is-seated");
    }
    return;
  }
  if (activeSeat) {
    const key = `seated:${activeSeat.id}:${getLang()}`;
    if (lastSeatPromptKey !== key) {
      lastSeatPromptKey = key;
      sitPromptButton.hidden = false;
      sitPromptButton.classList.add("is-seated");
      sitPromptButton.innerHTML = `<span class="sit-key">E</span><span></span>`;
      sitPromptButton.lastElementChild.textContent = t("sitStand");
      sitPromptButton.title = t("sitStandTitle");
    }
    return;
  }
  if (nearbySeat) {
    const key = `near:${nearbySeat.id}:${getLang()}`;
    if (lastSeatPromptKey !== key) {
      lastSeatPromptKey = key;
      sitPromptButton.hidden = false;
      sitPromptButton.classList.remove("is-seated");
      const sLabel = seatLabelById(nearbySeat.id) || nearbySeat.label;
      sitPromptButton.innerHTML = `<span class="sit-key">E</span><span></span>`;
      sitPromptButton.lastElementChild.textContent = t("sitDownAt", { label: sLabel });
      sitPromptButton.title = t("sitDownTitle", { label: sLabel });
    }
    return;
  }
  if (lastSeatPromptKey !== "hidden") {
    lastSeatPromptKey = "hidden";
    sitPromptButton.hidden = true;
    sitPromptButton.classList.remove("is-seated");
  }
}

function sitOnSeat(seat) {
  if (!seat || !localAvatar || !sceneEntered || captureMode) return false;
  if (isSeatOccupiedByRemote(seat)) return false;
  if (!modelViewEnabled) setModelView(true, false);
  activeSeat = seat;
  standExitTarget = null;
  walkTarget = null;
  seated = true;
  localAvatar.state.seated = true;
  localAvatar.state.walking = false;
  activeMoveKeys.clear();
  // Gently orient third-person camera near the seat's mountain-gazing direction if facing far away
  const yawDiff = Math.atan2(
    Math.sin(seat.heading - yawTarget),
    Math.cos(seat.heading - yawTarget)
  );
  if (Math.abs(yawDiff) > 0.72) {
    yawTarget = clamp(
      seat.heading,
      defaultYaw - 2.35,
      defaultYaw + 2.35
    );
  }
  sendAvatarState(true);
  renderPeopleList();
  updateSitPromptUi();
  return true;
}

function standUpFromSeat(moveImmediately = false) {
  if (!activeSeat || !localAvatar) return false;
  const exitPt = clampAvatarPoint(activeSeat.exitX, activeSeat.exitZ);
  activeSeat = null;
  seated = false;
  localAvatar.state.seated = false;
  if (moveImmediately) {
    // Immediately nudge safely outside the chair obstacle so WASD walks away cleanly
    localAvatar.state.x = exitPt.x;
    localAvatar.state.z = exitPt.z;
    standExitTarget = null;
  } else {
    standExitTarget = { x: exitPt.x, z: exitPt.z, remaining: 0.32 };
  }
  sendAvatarState(true);
  renderPeopleList();
  updateSitPromptUi();
  return true;
}

function initializeAvatarScene({ cameraXZ, flatDirection, lateralDirection, meadowHeight, fov }) {
  meadowHeightFunction = meadowHeight;
  avatarForward.copy(flatDirection).setY(0).normalize();
  avatarLateral.copy(lateralDirection).setY(0).normalize();
  avatarWalkOrigin.copy(cameraXZ).addScaledVector(avatarForward, 9.5);
  firstPersonFov = fov;
  avatarSceneReady = true;
  for (const entry of remoteAvatars.values()) {
    if (!entry.root) createRemoteAvatar(entry);
  }
  setModelView(modelViewEnabled, false);
}

function sendAvatarState(force = false) {
  if (!localAvatar || !selfAvatarId || socket?.readyState !== WebSocket.OPEN) return;
  const now = performance.now();
  if (!force && now - avatarSendAt < 120) return;
  avatarSendAt = now;
  const state = localAvatar.state;
  socket.send(JSON.stringify({
    type: "avatar",
    x: state.x,
    z: state.z,
    heading: state.heading,
    seated: Boolean(state.seated),
    character: selectedCharacterId
  }));
}

let ritualFaceHeading = null;

function triggerAvatarRitual(model, type, faceTarget = null, { sustained = false } = {}) {
  const rig = model?.userData?.rig;
  if (!rig) return;
  const durations = { pray: 3.2, wheel: 1.65, stone: 5.4 };
  const duration = durations[type] || 1.8;
  if (model === localAvatar?.root) {
    if (activeSeat) standUpFromSeat(true);
    walkTarget = null;
    if (faceTarget && Number.isFinite(faceTarget.x) && Number.isFinite(faceTarget.z)) {
      const dx = faceTarget.x - localAvatar.state.x;
      const dz = faceTarget.z - localAvatar.state.z;
      const dist = Math.hypot(dx, dz);
      if (dist > 0.25 && dist < 6.5) {
        ritualFaceHeading = Math.atan2(-dx, -dz);
      }
    }
  }
  if (!sustained && type === "wheel" && rig.ritual?.type === "wheel" && !rig.ritual.sustained) {
    // Smoothly extend active swipe wheel-turning gesture without snapping
    rig.ritual.elapsed = Math.min(rig.ritual.elapsed, 0.42);
    rig.ritual.duration = duration;
    return;
  }
  rig.ritual = {
    type,
    elapsed: 0,
    duration,
    sustained: Boolean(sustained),
    ending: false,
    endElapsed: 0,
    endDuration: type === "pray" ? 0.52 : 0.45
  };
}

function stopAvatarRitual(model, expectedType = null) {
  const rig = model?.userData?.rig;
  if (!rig?.ritual) return false;
  if (expectedType && rig.ritual.type !== expectedType) return false;
  if (rig.ritual.sustained && !rig.ritual.ending) {
    rig.ritual.ending = true;
    rig.ritual.endElapsed = 0;
    return true;
  }
  if (!rig.ritual.sustained) {
    rig.ritual = null;
    return true;
  }
  return false;
}

function isLocalSustainedRitual(type) {
  const r = localAvatar?.root?.userData?.rig?.ritual;
  return Boolean(r && r.type === type && r.sustained && !r.ending);
}

function updateLocalAvatar(delta, elapsed) {
  if (!localAvatar) return;
  const state = localAvatar.state;
  avatarMoveVector.set(0, 0, 0);

  if (activeSeat && modelViewEnabled && sceneEntered && !captureMode) {
    // If another visitor took this seat simultaneously, stand up gracefully
    if (isSeatOccupiedByRemote(activeSeat)) {
      standUpFromSeat(false);
    } else {
      const seatEase = 1 - Math.exp(-delta * 10);
      state.x += (activeSeat.x - state.x) * seatEase;
      state.z += (activeSeat.z - state.z) * seatEase;
      const headingDelta = Math.atan2(
        Math.sin(activeSeat.heading - state.heading),
        Math.cos(activeSeat.heading - state.heading)
      );
      state.heading += headingDelta * (1 - Math.exp(-delta * 11));
      state.walking = false;
      state.seated = true;
      seated = true;
    }
  } else if (modelViewEnabled && sceneEntered && !captureMode) {
    seated = false;
    state.seated = false;
    if (standExitTarget) {
      const exitEase = 1 - Math.exp(-delta * 12);
      state.x += (standExitTarget.x - state.x) * exitEase;
      state.z += (standExitTarget.z - state.z) * exitEase;
      standExitTarget.remaining -= delta;
      if (
        standExitTarget.remaining <= 0 ||
        Math.hypot(standExitTarget.x - state.x, standExitTarget.z - state.z) < 0.03
      ) {
        standExitTarget = null;
      }
    }
    avatarViewForward.set(-Math.sin(yaw), 0, -Math.cos(yaw));
    avatarViewRight.set(Math.cos(yaw), 0, -Math.sin(yaw));
    const forwardInput =
      (activeMoveKeys.has("forward") ? 1 : 0) -
      (activeMoveKeys.has("back") ? 1 : 0);
    const sideInput =
      (activeMoveKeys.has("right") ? 1 : 0) -
      (activeMoveKeys.has("left") ? 1 : 0);
    avatarMoveVector
      .addScaledVector(avatarViewForward, forwardInput)
      .addScaledVector(avatarViewRight, sideInput);
    let movedDist = 0;
    const hasKeyboardInput = avatarMoveVector.lengthSq() > 0.001;
    if (hasKeyboardInput) {
      walkTarget = null;
    } else if (walkTarget) {
      const dx = walkTarget.x - state.x;
      const dz = walkTarget.z - state.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 0.22) {
        walkTarget = null;
      } else {
        avatarMoveVector.set(dx / dist, 0, dz / dist);
      }
    }
    if (avatarMoveVector.lengthSq() > 0.001) {
      standExitTarget = null;
      ritualFaceHeading = null;
      if (isLocalSustainedRitual("pray") || isLocalSustainedRitual("wheel")) {
        clearSustainedRitualLoop();
        meadowCampground?.shrine?.setSustainedWheelSpin?.(false);
      }
      avatarMoveVector.normalize();
      const speed = 1.65;
      const prevX = state.x;
      const prevZ = state.z;
      const nextX = state.x + avatarMoveVector.x * speed * delta;
      const nextZ = state.z + avatarMoveVector.z * speed * delta;
      const point = clampAvatarPoint(nextX, nextZ);
      state.x = point.x;
      state.z = point.z;
      movedDist = Math.hypot(state.x - prevX, state.z - prevZ);
      if (!hasKeyboardInput && walkTarget && movedDist < speed * delta * 0.15) {
        walkTarget = null;
      }
      const desiredHeading = Math.atan2(-avatarMoveVector.x, -avatarMoveVector.z);
      const headingDelta = Math.atan2(
        Math.sin(desiredHeading - state.heading),
        Math.cos(desiredHeading - state.heading)
      );
      state.heading += headingDelta * (1 - Math.exp(-delta * 12));
    }
    state.walking = movedDist > Math.max(1e-4, delta * 0.08);
    if (!state.walking && ritualFaceHeading !== null) {
      const hDelta = Math.atan2(
        Math.sin(ritualFaceHeading - state.heading),
        Math.cos(ritualFaceHeading - state.heading)
      );
      state.heading += hDelta * (1 - Math.exp(-delta * 10));
      if (Math.abs(hDelta) < 0.015 || !localAvatar.root.userData.rig?.ritual) {
        ritualFaceHeading = null;
      }
    }
  } else {
    state.walking = false;
  }

  nearbySeat = activeSeat
    ? null
    : findNearestAvailableSeat(state.x, state.z, 2.65);
  updateSitPromptUi();
  updateShrinePromptUi(state.x, state.z);

  localAvatar.root.position.set(
    state.x,
    meadowHeightFunction(state.x, state.z),
    state.z
  );
  localAvatar.root.rotation.y = state.heading;
  poseAvatar(localAvatar.root, state.walking, state.seated, elapsed, delta);
  sendAvatarState();
}

function updateRemoteAvatars(delta, elapsed) {
  const positionEase = 1 - Math.exp(-delta * 8);
  const headingEase = 1 - Math.exp(-delta * 10);
  for (const entry of remoteAvatars.values()) {
    if (!entry.root) continue;
    const target = entry.target;
    const oldX = entry.root.position.x;
    const oldZ = entry.root.position.z;
    entry.root.position.x += (target.x - entry.root.position.x) * positionEase;
    entry.root.position.z += (target.z - entry.root.position.z) * positionEase;
    entry.root.position.y = meadowHeightFunction(
      entry.root.position.x,
      entry.root.position.z
    );
    const headingDelta = Math.atan2(
      Math.sin(target.heading - entry.heading),
      Math.cos(target.heading - entry.heading)
    );
    entry.heading += headingDelta * headingEase;
    entry.root.rotation.y = entry.heading;
    const moved = Math.hypot(
      entry.root.position.x - oldX,
      entry.root.position.z - oldZ
    ) > delta * 0.18;
    poseAvatar(
      entry.root,
      moved,
      target.seated,
      elapsed + stringHash(target.id) * 0.001,
      delta
    );
  }
}

function updateThirdPersonCamera(delta) {
  if (!localAvatar) return;
  avatarViewForward.set(-Math.sin(yaw), 0, -Math.cos(yaw));
  avatarViewRight.set(Math.cos(yaw), 0, -Math.sin(yaw));
  const position = localAvatar.root.position;
  const sitBlend = localAvatar.root.userData.rig?.sitWeight || 0;
  const seatedOffset = -0.36 * sitBlend;
  const horizontalDistance = 7.6 - 1.15 * sitBlend;

  avatarCameraDesired
    .copy(position)
    .addScaledVector(avatarViewForward, -horizontalDistance)
    .addScaledVector(avatarViewRight, 0.72 * (1 - 0.35 * sitBlend));
  avatarCameraDesired.y =
    position.y + 2.62 - pitchTarget * 5.2 + seatedOffset * 0.65;

  avatarCameraLook
    .copy(position)
    .addScaledVector(avatarViewForward, 4.8);
  avatarCameraLook.y =
    position.y + 1.22 + seatedOffset + Math.max(-0.08, pitchTarget) * 1.3;

  const cameraEase = 1 - Math.exp(-delta * 7);
  camera.position.lerp(avatarCameraDesired, cameraEase);
  avatarCameraTarget.lerp(avatarCameraLook, 1 - Math.exp(-delta * 9));
  camera.lookAt(avatarCameraTarget);
}

updateViewUi();
function avatarBoneWorldPosition(rig, logicalName) {
  const bone = rig?.bones?.get(logicalName);
  return bone ? bone.getWorldPosition(new THREE.Vector3()).toArray() : null;
}
window.__stillRoomAvatarStatus = () => ({
  modelViewEnabled,
  avatarSceneReady,
  selectedCharacterId,
  selfAvatarId,
  remoteCount: remoteAvatars.size,
  remotes: [...remoteAvatars.values()].map((entry) => ({
    name: entry.target.name,
    targetX: entry.target.x,
    targetZ: entry.target.z,
    rendered: Boolean(entry.root)
  })),
  local: localAvatar
    ? {
        characterId: localAvatar.root.userData.rig?.characterId,
        skinnedModel: Boolean(localAvatar.root.userData.rig?.realistic),
        retargeted: Boolean(localAvatar.root.userData.rig?.retargetController),
        animationTime:
          localAvatar.root.userData.rig?.idleAction?.time ?? null,
        seatVisible: Boolean(localAvatar.root.userData.rig?.seat?.visible),
        groundY: localAvatar.root.position.y,
        hipWorld: avatarBoneWorldPosition(localAvatar.root.userData.rig, "Hips"),
        leftShoulderWorld: avatarBoneWorldPosition(
          localAvatar.root.userData.rig,
          "LeftArm"
        ),
        leftElbowWorld: avatarBoneWorldPosition(
          localAvatar.root.userData.rig,
          "LeftForeArm"
        ),
        leftHandWorld: avatarBoneWorldPosition(
          localAvatar.root.userData.rig,
          "LeftHand"
        ),
        rightShoulderWorld: avatarBoneWorldPosition(
          localAvatar.root.userData.rig,
          "RightArm"
        ),
        rightElbowWorld: avatarBoneWorldPosition(
          localAvatar.root.userData.rig,
          "RightForeArm"
        ),
        rightHandWorld: avatarBoneWorldPosition(
          localAvatar.root.userData.rig,
          "RightHand"
        ),
        leftHipWorld: avatarBoneWorldPosition(
          localAvatar.root.userData.rig,
          "LeftUpLeg"
        ),
        leftKneeWorld: avatarBoneWorldPosition(
          localAvatar.root.userData.rig,
          "LeftLeg"
        ),
        rightHipWorld: avatarBoneWorldPosition(
          localAvatar.root.userData.rig,
          "RightUpLeg"
        ),
        rightKneeWorld: avatarBoneWorldPosition(
          localAvatar.root.userData.rig,
          "RightLeg"
        ),
        leftFootWorld: avatarBoneWorldPosition(
          localAvatar.root.userData.rig,
          "LeftFoot"
        ),
        rightFootWorld: avatarBoneWorldPosition(
          localAvatar.root.userData.rig,
          "RightFoot"
        ),
        x: localAvatar.state.x,
        z: localAvatar.state.z,
        heading: localAvatar.state.heading,
        walking: localAvatar.state.walking,
        walkWeight: localAvatar.root.userData.rig?.walkWeight ?? 0,
        walkPhase: localAvatar.root.userData.rig?.walkPhase ?? 0,
        sitWeight: localAvatar.root.userData.rig?.sitWeight ?? 0,
        activeSeatId: activeSeat?.id ?? null,
        nearbySeatId: nearbySeat?.id ?? null,
        seated: localAvatar.state.seated
      }
    : null,
  seats: meadowSeats.map((s) => ({
    id: s.id,
    label: s.label,
    x: s.x,
    z: s.z,
    seatHeight: s.seatHeight,
    occupied: isSeatOccupiedByRemote(s)
  }))
});
window.__stillRoomChatTarget = () => ({
  id: chatTargetId,
  name: chatTargetName
});

const SKY_TOP_DAY = new THREE.Color(0x5f90c7);
const SKY_HORIZON_DAY = new THREE.Color(0xdbe9f4);
const SKY_TOP_GOLD = new THREE.Color(0x102a52);
const SKY_HORIZON_GOLD = new THREE.Color(0x1f4168);
const SKY_TOP_NIGHT = new THREE.Color(0x01030a);
const SKY_HORIZON_NIGHT = new THREE.Color(0x060f22);
const SKY_TOP_RAIN_DAY = new THREE.Color(0x6f8496);
const SKY_HORIZON_RAIN_DAY = new THREE.Color(0xc2cdd5);
const SKY_TOP_RAIN_NIGHT = new THREE.Color(0x04080d);
const SKY_HORIZON_RAIN_NIGHT = new THREE.Color(0x101820);
const FOG_DAY = new THREE.Color(0x9cb3c9);
const FOG_GOLD = new THREE.Color(0x263a4d);
const FOG_NIGHT = new THREE.Color(0x091326);
const FOG_RAIN_DAY = new THREE.Color(0x99a8b3);
const FOG_RAIN_NIGHT = new THREE.Color(0x0b1118);

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function smoothstep(edge0, edge1, value) {
  const t = clamp((value - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function hash(value) {
  const n = Math.sin(value * 127.1 + 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function valueNoise(x, z) {
  const x0 = Math.floor(x);
  const z0 = Math.floor(z);
  const fx = x - x0;
  const fz = z - z0;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);
  const a = hash(x0 * 17.17 + z0 * 41.53);
  const b = hash((x0 + 1) * 17.17 + z0 * 41.53);
  const c = hash(x0 * 17.17 + (z0 + 1) * 41.53);
  const d = hash((x0 + 1) * 17.17 + (z0 + 1) * 41.53);
  return THREE.MathUtils.lerp(THREE.MathUtils.lerp(a, b, ux), THREE.MathUtils.lerp(c, d, ux), uz);
}

function fbm(x, z) {
  let value = 0;
  let amplitude = 0.56;
  let frequency = 1;
  for (let octave = 0; octave < 4; octave += 1) {
    value += valueNoise(x * frequency, z * frequency) * amplitude;
    frequency *= 2.03;
    amplitude *= 0.49;
  }
  return value;
}

function makeRockDetailTexture() {
  const size = 512;
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const broad = fbm(x * 0.026 + 2, y * 0.026 + 7);
      const fine = fbm(x * 0.085 + 13, y * 0.085 + 4);
      const vein = Math.pow(1 - Math.abs(2 * fbm(x * 0.052 + 21, y * 0.12 + 8) - 1), 5);
      const value = clamp(116 + broad * 88 + fine * 34 - vein * 52, 38, 244);
      const offset = (y * size + x) * 4;
      data[offset] = value;
      data[offset + 1] = value;
      data[offset + 2] = value;
      data[offset + 3] = 255;
    }
  }
  const texture = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  texture.flipY = true;
  texture.colorSpace = THREE.NoColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3.2, 3.2);
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  texture.needsUpdate = true;
  return texture;
}

const rockDetailTexture = makeRockDetailTexture();

function makeMeadowTexture() {
  const size = 512;
  const { canvas: textureCanvas, ctx: context } = createSafe2DCanvas(size, size);
  context.fillStyle = "#4c533a";
  context.fillRect(0, 0, size, size);

  for (let index = 0; index < 260; index += 1) {
    const x = seededRandom(index * 5 + 181) * size;
    const y = seededRandom(index * 5 + 182) * size;
    const radius = 8 + seededRandom(index * 5 + 183) * 52;
    const tone = seededRandom(index * 5 + 184) > 0.5 ? "91,91,62" : "40,55,40";
    const gradient = context.createRadialGradient(x, y, 0, x, y, radius);
    gradient.addColorStop(0, `rgba(${tone},0.22)`);
    gradient.addColorStop(1, `rgba(${tone},0)`);
    context.fillStyle = gradient;
    context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }

  for (let index = 0; index < 9800; index += 1) {
    const x = seededRandom(index * 7 + 601) * size;
    const y = seededRandom(index * 7 + 602) * size;
    const length = 1.8 + seededRandom(index * 7 + 603) * 8;
    const lean = (seededRandom(index * 7 + 604) - 0.5) * 3.2;
    const tone = seededRandom(index * 7 + 605);
    context.strokeStyle = tone > 0.68
      ? `rgba(154,148,100,${0.08 + seededRandom(index * 7 + 606) * 0.16})`
      : tone > 0.3
        ? `rgba(78,90,55,${0.12 + seededRandom(index * 7 + 607) * 0.22})`
        : `rgba(31,43,32,${0.1 + seededRandom(index * 7 + 608) * 0.2})`;
    context.lineWidth = 0.5 + seededRandom(index * 7 + 609) * 1.25;
    context.beginPath();
    context.moveTo(x, y);
    context.lineTo(x + lean, y - length);
    context.stroke();
  }

  return canvasToSafeTexture(textureCanvas, {
    colorSpace: THREE.SRGBColorSpace,
    wrapS: THREE.RepeatWrapping,
    wrapT: THREE.RepeatWrapping,
    repeat: [34, 30],
    anisotropy: Math.min(8, renderer.capabilities.getMaxAnisotropy()),
    generateMipmaps: true
  });
}

const meadowDetailTexture = makeMeadowTexture();

function peak(x, center, width, height, sharpness = 1.15) {
  return height * Math.exp(-Math.pow(Math.abs((x - center) / width), sharpness));
}

function surfaceNormal(x, z, heightFunction) {
  const e = 0.18;
  const dx = (heightFunction(x + e, z) - heightFunction(x - e, z)) / (2 * e);
  const dz = (heightFunction(x, z + e) - heightFunction(x, z - e)) / (2 * e);
  return new THREE.Vector3(-dx, 1, -dz).normalize();
}

function createGridMesh({
  xMin,
  xMax,
  zMin,
  zMax,
  xSegments,
  zSegments,
  heightFunction,
  colorFunction,
  material
}) {
  const positions = [];
  const colors = [];
  const uvs = [];
  const indices = [];

  for (let iz = 0; iz <= zSegments; iz += 1) {
    const z = THREE.MathUtils.lerp(zMin, zMax, iz / zSegments);
    for (let ix = 0; ix <= xSegments; ix += 1) {
      const x = THREE.MathUtils.lerp(xMin, xMax, ix / xSegments);
      const y = heightFunction(x, z);
      const normal = surfaceNormal(x, z, heightFunction);
      const color = colorFunction(x, z, y, normal);
      positions.push(x, y, z);
      colors.push(color.r, color.g, color.b);
      uvs.push((x - xMin) / (xMax - xMin), (z - zMin) / (zMax - zMin));
    }
  }

  for (let iz = 0; iz < zSegments; iz += 1) {
    for (let ix = 0; ix < xSegments; ix += 1) {
      const a = iz * (xSegments + 1) + ix;
      const b = a + 1;
      const c = a + xSegments + 1;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  return mesh;
}

function seededRandom(index) {
  return hash(index * 13.731 + 7.17);
}

function makeGrassTuftGeometry() {
  const positions = [];
  const uvs = [];
  const indices = [];

  const addCard = (axis) => {
    const start = positions.length / 3;
    if (axis === "x") {
      positions.push(-0.5, 0, 0, 0.5, 0, 0, -0.5, 1, 0, 0.5, 1, 0);
    } else {
      positions.push(0, 0, -0.5, 0, 0, 0.5, 0, 1, -0.5, 0, 1, 0.5);
    }
    uvs.push(0, 0, 1, 0, 0, 1, 1, 1);
    indices.push(start, start + 2, start + 1, start + 1, start + 2, start + 3);
  };

  addCard("x");
  addCard("z");
  for (const card of [1, 2]) {
    const start = positions.length / 3;
    const angle = card % 2 === 0 ? Math.PI * 0.25 : -Math.PI * 0.25;
    const cos = Math.cos(angle) * 0.5;
    const sin = Math.sin(angle) * 0.5;
    positions.push(
      -cos, 0, -sin,
      cos, 0, sin,
      -cos, 1, -sin,
      cos, 1, sin
    );
    uvs.push(0, 0, 1, 0, 0, 1, 1, 1);
    indices.push(start, start + 2, start + 1, start + 1, start + 2, start + 3);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function makeGrassClumpTexture() {
  const { canvas, ctx: context } = createSafe2DCanvas(256, 256);
  context.clearRect(0, 0, 256, 256);
  context.lineCap = "round";

  for (let index = 0; index < 24; index += 1) {
    const baseX = 118 + seededRandom(index * 8 + 501) * 20;
    const baseY = 252;
    const height = 70 + seededRandom(index * 8 + 502) * 160;
    const tipX = 34 + seededRandom(index * 8 + 503) * 188;
    const tipY = baseY - height;
    const controlX = THREE.MathUtils.lerp(baseX, tipX, 0.46) +
      (seededRandom(index * 8 + 504) - 0.5) * 28;
    const lightness = 30 + seededRandom(index * 8 + 505) * 28;
    const hue = 55 + seededRandom(index * 8 + 506) * 30;
    context.strokeStyle = `hsla(${hue}, 30%, ${lightness}%, ${0.62 + seededRandom(index * 8 + 507) * 0.32})`;
    context.lineWidth = 0.7 + seededRandom(index * 8 + 508) * 1.0;
    context.beginPath();
    context.moveTo(baseX, baseY);
    context.quadraticCurveTo(controlX, baseY - height * 0.55, tipX, tipY);
    context.stroke();
  }

  return canvasToSafeTexture(canvas, {
    colorSpace: THREE.SRGBColorSpace,
    generateMipmaps: true
  });
}

function makeSunTexture() {
  const { canvas: textureCanvas, ctx: context } = createSafe2DCanvas(128, 128);
  const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, "rgba(255,245,229,1)");
  gradient.addColorStop(0.08, "rgba(255,220,208,0.95)");
  gradient.addColorStop(0.26, "rgba(255,180,175,0.38)");
  gradient.addColorStop(1, "rgba(255,160,170,0)");
  context.fillStyle = gradient;
  context.fillRect(0, 0, 128, 128);
  return canvasToSafeTexture(textureCanvas, {
    colorSpace: THREE.SRGBColorSpace,
    generateMipmaps: false
  });
}

const sunSpriteMaterial = new THREE.SpriteMaterial({
  map: makeSunTexture(),
  color: 0xffd8cf,
  transparent: true,
  depthWrite: false,
  fog: false,
  blending: THREE.AdditiveBlending,
  opacity: 0.75
});
const sunSprite = new THREE.Sprite(sunSpriteMaterial);
sunSprite.scale.set(18, 18, 1);
scene.add(sunSprite);

const moonSpriteMaterial = new THREE.SpriteMaterial({
  map: makeSunTexture(),
  color: 0xc8d8ff,
  transparent: true,
  depthWrite: false,
  fog: false,
  blending: THREE.AdditiveBlending,
  opacity: 0
});
const moonSprite = new THREE.Sprite(moonSpriteMaterial);
moonSprite.scale.set(7, 7, 1);
scene.add(moonSprite);

const skyMaterial = new THREE.ShaderMaterial({
  side: THREE.BackSide,
  depthWrite: false,
  fog: false,
  uniforms: {
    topColor: { value: SKY_TOP_DAY.clone() },
    horizonColor: { value: SKY_HORIZON_DAY.clone() },
    sunDirection: { value: new THREE.Vector3(0, 0.2, -1) },
    sunColor: { value: new THREE.Color(0xffd5c2) },
    moonDirection: { value: new THREE.Vector3(0, -1, 0) },
    moonColor: { value: new THREE.Color(0xc8d9ff) },
    moonGlow: { value: 0 },
    night: { value: 0 },
    glow: { value: 0 },
    starTime: { value: 0 },
    peakForward: { value: new THREE.Vector3(0.85, 0, -0.52).normalize() }
  },
  vertexShader: `
    varying vec3 vDirection;
    void main() {
      vDirection = normalize(position);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    precision highp float;
    varying vec3 vDirection;
    uniform vec3 topColor;
    uniform vec3 horizonColor;
    uniform vec3 sunDirection;
    uniform vec3 sunColor;
    uniform vec3 moonDirection;
    uniform vec3 moonColor;
    uniform float moonGlow;
    uniform float night;
    uniform float glow;
    uniform float starTime;
    uniform vec3 peakForward;

    float hash31(vec3 p) {
      p = fract(p * vec3(443.897, 441.423, 437.195));
      p += dot(p, p.yzx + 19.19);
      return fract((p.x + p.y) * p.z);
    }

    vec3 hash33(vec3 p) {
      p = fract(p * vec3(443.8975, 397.2973, 491.1871));
      p += dot(p, p.yxz + 19.19);
      return fract((p.xxy + p.yxx) * p.zyx);
    }

    float noise3(vec3 p) {
      vec3 i = floor(p);
      vec3 f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      float n000 = hash31(i + vec3(0.0, 0.0, 0.0));
      float n100 = hash31(i + vec3(1.0, 0.0, 0.0));
      float n010 = hash31(i + vec3(0.0, 1.0, 0.0));
      float n110 = hash31(i + vec3(1.0, 1.0, 0.0));
      float n001 = hash31(i + vec3(0.0, 0.0, 1.0));
      float n101 = hash31(i + vec3(1.0, 0.0, 1.0));
      float n011 = hash31(i + vec3(0.0, 1.0, 1.0));
      float n111 = hash31(i + vec3(1.0, 1.0, 1.0));
      float nx00 = mix(n000, n100, f.x);
      float nx10 = mix(n010, n110, f.x);
      float nx01 = mix(n001, n101, f.x);
      float nx11 = mix(n011, n111, f.x);
      float nxy0 = mix(nx00, nx10, f.y);
      float nxy1 = mix(nx01, nx11, f.y);
      return mix(nxy0, nxy1, f.z);
    }

    float fbm3(vec3 p) {
      float sum = 0.0;
      float amp = 0.52;
      for (int i = 0; i < 4; i++) {
        sum += amp * noise3(p);
        p = p * 2.07 + vec3(17.3, -9.1, 11.7);
        amp *= 0.5;
      }
      return sum;
    }

    vec3 starLayer3D(vec3 dir, float scale, float threshold, float radius, float timeSec, float twinkleBoost, float sparkleAmt) {
      vec3 p = dir * scale;
      vec3 id = floor(p);
      vec3 f = fract(p) - 0.5;
      vec3 r = hash33(id);
      if (r.x < threshold) return vec3(0.0);
      vec3 offset = (r - 0.5) * 0.62;
      vec3 delta = f - offset;
      float d = length(delta);
      // Razor-sharp pinpoint core (Gaussian falloff) + delicate tight glow — no giant blurry blobs
      float rCore = max(0.006, radius);
      float core = exp(-(d * d) / (rCore * rCore));
      float glowHalo = exp(-d / (rCore * 2.15)) * 0.22;
      // Subtle 4-point optical diffraction glint on only the brightest 1st-magnitude stars
      float crossGlint = 0.0;
      if (sparkleAmt > 0.01) {
        float ax = exp(-abs(delta.x) / (rCore * 0.42)) * exp(-d / (rCore * 4.5));
        float ay = exp(-abs(delta.y) / (rCore * 0.42)) * exp(-d / (rCore * 4.5));
        crossGlint = (ax + ay) * 0.22 * sparkleAmt;
      }
      float mag = fract(r.x * 73.13);
      float brightness = mix(0.32, 1.0, mag * mag);
      float twinkleSpeed = 1.25 + r.y * 3.1;
      float twinkle = mix(1.0, 0.66 + 0.34 * sin(timeSec * twinkleSpeed + r.z * 62.8318), twinkleBoost);
      // True stellar color temperatures: sapphire-white (Rigel), diamond-white (Vega), champagne-gold (Arcturus)
      vec3 coolStar = vec3(0.72, 0.87, 1.0);
      vec3 midStar = vec3(0.98, 0.99, 1.0);
      vec3 warmStar = vec3(1.0, 0.84, 0.64);
      vec3 starCol = r.y < 0.42
        ? mix(coolStar, midStar, r.y / 0.42)
        : mix(midStar, warmStar, (r.y - 0.42) / 0.58);
      return starCol * (core + glowHalo + crossGlint) * brightness * twinkle;
    }

    void main() {
      vec3 direction = normalize(vDirection);
      float height = clamp(direction.y * 0.5 + 0.5, 0.0, 1.0);
      // At night, plunge quickly above the mountain horizon into velvety deep-space obsidian
      float nightGrad = smoothstep(0.49, 0.66, height);
      float dayGrad = smoothstep(0.43, 0.94, height);
      vec3 color = mix(horizonColor, topColor, mix(dayGrad, nightGrad, night));
      float sunDot = max(dot(direction, normalize(sunDirection)), 0.0);
      float moonDot = max(dot(direction, normalize(moonDirection)), 0.0);
      color += sunColor * pow(sunDot, 34.0) * (0.08 + glow * 0.42);
      color += sunColor * pow(sunDot, 420.0) * glow * 0.55;
      color += moonColor * pow(moonDot, 32.0) * moonGlow * 0.09;
      color += moonColor * pow(moonDot, 620.0) * moonGlow * 0.55;

      if (direction.y > 0.005 && night > 0.01) {
        // Align celestial coordinates to Namcha Barwa forward axis so the Milky Way arches over the peak
        vec3 fwd = normalize(vec3(peakForward.x, 0.0, peakForward.z));
        vec3 rt = normalize(cross(fwd, vec3(0.0, 1.0, 0.0)));
        vec3 viewDir = vec3(dot(direction, rt), direction.y, dot(direction, fwd));

        // Gentle celestial drift so the plateau night sky feels like a serene living timelapse
        float drift = starTime * 0.0042;
        float cd = cos(drift);
        float sd = sin(drift);
        vec3 rotDir = vec3(
          viewDir.x * cd - viewDir.y * sd * 0.45,
          viewDir.x * sd * 0.45 + viewDir.y * cd,
          viewDir.z
        );
        rotDir = normalize(rotDir);

        float horizonFade = smoothstep(0.01, 0.14, direction.y);
        float archHorizon = smoothstep(0.03, 0.22, direction.y);

        // 1. Crisp, restrained Himalayan Milky Way band (deep contrast, never milky gray wash)
        float archCurve = 0.25 + 0.13 * cos(rotDir.x * 1.85 + 0.12);
        float galDist = (rotDir.y - archCurve) + 0.12 * rotDir.x;
        float frontWeight = smoothstep(-0.2, 0.45, rotDir.z);
        float bandHalo = exp(-galDist * galDist * 24.0) * (0.38 + 0.62 * frontWeight);
        float bandCore = exp(-galDist * galDist * 88.0) * (0.35 + 0.65 * frontWeight);

        float cloudA = fbm3(rotDir * 5.6 + vec3(0.0, starTime * 0.0014, 0.0));
        float cloudB = fbm3(rotDir * 13.5 + vec3(cloudA * 1.4, -cloudA * 0.65, 1.8));
        float riftNoise = fbm3(rotDir * 9.2 + vec3(4.2, -2.3, 3.1));
        float dustRift = smoothstep(0.42, 0.68, riftNoise) * exp(-galDist * galDist * 165.0);

        float coreBulge = exp(-length(vec2(rotDir.x - 0.1, rotDir.y - 0.25)) * 3.1) * frontWeight;

        vec3 milkyWay =
          vec3(0.03, 0.06, 0.14) * bandHalo * (0.35 + 0.85 * cloudA) +
          vec3(0.18, 0.26, 0.44) * bandCore * (0.3 + 0.95 * cloudB) * (1.0 - dustRift * 0.88) +
          vec3(0.42, 0.31, 0.22) * bandCore * coreBulge * (0.45 + 0.75 * cloudB) * (1.0 - dustRift * 0.78);

        color += milkyWay * 0.46 * night * archHorizon;

        // 2. Four-tier razor-sharp pinpoint starfield (tiny blazing diamond cores on deep obsidian sky)
        float horizonScint = mix(0.95, 0.48, smoothstep(0.05, 0.55, direction.y));
        vec3 heroStars = starLayer3D(rotDir, 118.0, 0.991, 0.048, starTime, horizonScint, 1.0);
        vec3 brightStars = starLayer3D(rotDir + vec3(1.7, -0.9, 2.3), 215.0, 0.976, 0.052, starTime * 1.12, horizonScint * 0.82, 0.35);
        vec3 fieldStars = starLayer3D(rotDir + vec3(-2.4, 3.1, -1.2), 380.0, 0.946, 0.062, starTime * 0.9, 0.45, 0.0);
        vec3 milkyDust = starLayer3D(rotDir + vec3(3.6, 1.4, -2.9), 620.0, 0.875, 0.075, starTime * 0.75, 0.25, 0.0);

        float dustDensity = 0.34 + bandCore * 2.6 + bandHalo * 1.05;
        color += heroStars * 7.8 * night * horizonFade;
        color += brightStars * 4.8 * night * horizonFade;
        color += fieldStars * 2.6 * night * horizonFade;
        color += milkyDust * 1.65 * dustDensity * night * archHorizon;
      }

      gl_FragColor = vec4(color, 1.0);
    }
  `
});
const sky = new THREE.Mesh(new THREE.SphereGeometry(470, 48, 24), skyMaterial);
scene.add(sky);

// =========================================================================
// OCCASIONAL HIMALAYAN SHOOTING STARS (Meteors streaking across night sky)
// =========================================================================
function createNightMeteorSystem() {
  const meteorGroup = new THREE.Group();
  scene.add(meteorGroup);

  const meteorGeo = new THREE.PlaneGeometry(1, 1);
  const meteorShaderVert = `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `;
  const meteorShaderFrag = `
    precision highp float;
    varying vec2 vUv;
    uniform float opacity;
    uniform vec3 headColor;
    uniform vec3 tailColor;
    void main() {
      // vUv.x: 0 = fading tail tip, 1 = blazing leading meteor head
      float along = clamp(vUv.x, 0.0, 1.0);
      float taper = mix(0.14, 1.0, pow(along, 0.65));
      float across = abs(vUv.y - 0.5) * 2.0;
      float coreLine = 1.0 - smoothstep(0.0, taper, across);
      float softGlow = (1.0 - smoothstep(0.0, taper * 1.9, across)) * 0.32;
      float trailFade = pow(along, 2.25) * (1.0 - smoothstep(0.94, 1.0, along));
      float headFlash = smoothstep(0.86, 0.965, along) * (1.0 - smoothstep(0.955, 1.0, along)) * (1.0 - smoothstep(0.0, 0.75, across));
      vec3 col = mix(tailColor, headColor, smoothstep(0.55, 0.96, along));
      float alpha = (coreLine * trailFade + softGlow * trailFade + headFlash * 1.8) * opacity;
      if (alpha < 0.004) discard;
      gl_FragColor = vec4(col * (1.25 + headFlash * 2.2), alpha);
    }
  `;

  const pool = [];
  for (let i = 0; i < 3; i += 1) {
    const mat = new THREE.ShaderMaterial({
      vertexShader: meteorShaderVert,
      fragmentShader: meteorShaderFrag,
      transparent: true,
      depthWrite: false,
      fog: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: {
        opacity: { value: 0 },
        headColor: { value: new THREE.Color(0xfff8ee) },
        tailColor: { value: new THREE.Color(0xaed4ff) }
      }
    });
    const mesh = new THREE.Mesh(meteorGeo, mat);
    mesh.visible = false;
    mesh.frustumCulled = false;
    mesh.renderOrder = 3;
    meteorGroup.add(mesh);
    pool.push({
      mesh,
      mat,
      active: false,
      age: 0,
      duration: 1.0,
      startDir: new THREE.Vector3(),
      endDir: new THREE.Vector3(),
      length: 34,
      width: 1.35,
      brightness: 1.0
    });
  }

  let nextSpawnIn = 2.0;
  let queuedTwinIn = -1;
  const skyRadius = 385;
  const tmpFwd = new THREE.Vector3();
  const tmpRight = new THREE.Vector3();
  const tmpUp = new THREE.Vector3(0, 1, 0);
  const curDir = new THREE.Vector3();
  const prevDir = new THREE.Vector3();
  const velDir = new THREE.Vector3();
  const toCam = new THREE.Vector3();
  const sideAxis = new THREE.Vector3();
  const normalAxis = new THREE.Vector3();
  const rotMat = new THREE.Matrix4();

  const spawnMeteor = (isTwin = false) => {
    const slot = pool.find((m) => !m.active);
    if (!slot) return false;
    const baseFwd = skyMaterial.uniforms.peakForward.value;
    tmpFwd.set(baseFwd.x, 0, baseFwd.z);
    if (tmpFwd.lengthSq() < 1e-4) tmpFwd.set(0.85, 0, -0.52);
    tmpFwd.normalize();
    tmpRight.crossVectors(tmpFwd, tmpUp).normalize();

    // Pick natural upper-sky start point centered over Namcha Barwa
    const azStart = (Math.random() - 0.5) * 1.18;
    const elStart = 0.34 + Math.random() * 0.38; // ~20°..41° above horizon
    const sweepSign = Math.random() < 0.55 ? 1 : -1;
    const azEnd = azStart + sweepSign * (0.28 + Math.random() * 0.24);
    const elEnd = Math.max(0.11, elStart - (0.14 + Math.random() * 0.16));

    const dirFromAngles = (az, el, out) => {
      const cosEl = Math.cos(el);
      out
        .copy(tmpFwd)
        .multiplyScalar(Math.cos(az) * cosEl)
        .addScaledVector(tmpRight, Math.sin(az) * cosEl)
        .addScaledVector(tmpUp, Math.sin(el))
        .normalize();
      return out;
    };

    dirFromAngles(azStart, elStart, slot.startDir);
    dirFromAngles(azEnd, elEnd, slot.endDir);
    slot.active = true;
    slot.age = 0;
    slot.duration = isTwin ? 0.75 + Math.random() * 0.3 : 0.88 + Math.random() * 0.42;
    slot.length = isTwin ? 24 + Math.random() * 14 : 34 + Math.random() * 24;
    slot.width = isTwin ? 1.15 : 1.55 + Math.random() * 0.55;
    slot.brightness = isTwin ? 0.78 : 0.92 + Math.random() * 0.28;
    // Slight color variety: silver-cyan vs warm champagne-gold meteor
    const warmMeteor = Math.random() < 0.38;
    slot.mat.uniforms.tailColor.value.setHex(warmMeteor ? 0xffd5a6 : 0xaad4ff);
    slot.mesh.visible = true;
    return true;
  };

  const update = (delta, nightStrength) => {
    meteorGroup.position.copy(camera.position);
    const activeSky = nightStrength > 0.22;
    if (activeSky) {
      nextSpawnIn -= delta;
      if (nextSpawnIn <= 0) {
        spawnMeteor(false);
        nextSpawnIn = 4.2 + Math.random() * 5.3;
        if (Math.random() < 0.22) queuedTwinIn = 0.38 + Math.random() * 0.25;
      }
      if (queuedTwinIn > 0) {
        queuedTwinIn -= delta;
        if (queuedTwinIn <= 0) {
          spawnMeteor(true);
          queuedTwinIn = -1;
        }
      }
    } else {
      nextSpawnIn = Math.min(nextSpawnIn, 2.2);
      queuedTwinIn = -1;
    }

    for (const m of pool) {
      if (!m.active) continue;
      m.age += delta;
      const t = m.age / m.duration;
      if (t >= 1 || nightStrength < 0.05) {
        m.active = false;
        m.mesh.visible = false;
        m.mat.uniforms.opacity.value = 0;
        continue;
      }
      // Smooth burn-in and graceful exponential fade-out
      const easeT = 1 - Math.pow(1 - t, 1.45);
      const prevT = Math.max(0, easeT - 0.04);
      curDir.copy(m.startDir).lerp(m.endDir, easeT).normalize();
      prevDir.copy(m.startDir).lerp(m.endDir, prevT).normalize();

      velDir.copy(curDir).sub(prevDir);
      if (velDir.lengthSq() < 1e-8) velDir.copy(m.endDir).sub(m.startDir);
      velDir.normalize();

      // Orient ribbon so +X runs tail->head along velDir and +Z faces camera
      toCam.copy(curDir).negate().normalize();
      sideAxis.crossVectors(toCam, velDir).normalize();
      normalAxis.crossVectors(velDir, sideAxis).normalize();
      rotMat.makeBasis(velDir, sideAxis, normalAxis);
      m.mesh.quaternion.setFromRotationMatrix(rotMat);

      const env =
        smoothstep(0.0, 0.16, t) * (1 - smoothstep(0.56, 1.0, t)) * nightStrength * m.brightness;
      const curLen = m.length * (0.45 + 0.65 * smoothstep(0.0, 0.35, t));
      m.mesh.position.copy(curDir).multiplyScalar(skyRadius);
      m.mesh.scale.set(curLen, m.width, 1);
      m.mat.uniforms.opacity.value = clamp(env, 0, 1.25);
    }
  };

  window.__stillRoomTriggerMeteor = () => spawnMeteor(false);
  return { update, trigger: () => spawnMeteor(false) };
}

const nightMeteors = createNightMeteorSystem();

// =========================================================================
// 3D ALPINE PRECIPITATION SYSTEM (Crystalline tumbling snow & soft rain)
// Replaces legacy CSS diagonal stripes with smooth GPU-wrapped 3D particles
// =========================================================================
function makeSnowflakeAtlasTexture() {
  // 512x512 high-detail 2x2 atlas (256x256 per tile) of plush hexagonal goose-feather snowflakes
  const { canvas: atlas, ctx } = createSafe2DCanvas(512, 512);
  ctx.clearRect(0, 0, 512, 512);

  const drawSoftCore = (cx, cy, r, peakAlpha) => {
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    g.addColorStop(0, `rgba(255,255,255,${peakAlpha})`);
    g.addColorStop(0.42, `rgba(246,251,255,${peakAlpha * 0.65})`);
    g.addColorStop(0.78, `rgba(232,244,255,${peakAlpha * 0.2})`);
    g.addColorStop(1, "rgba(230,242,255,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  };

  const drawHexCore = (cx, cy, r, alpha) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = `rgba(255,255,255,${alpha})`;
    ctx.shadowColor = "rgba(235,246,255,0.85)";
    ctx.shadowBlur = 12;
    ctx.beginPath();
    for (let k = 0; k < 6; k += 1) {
      const a = (k * Math.PI) / 3;
      const x = Math.sin(a) * r;
      const y = -Math.cos(a) * r;
      if (k === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  const drawPlushArm = (armLen, spineW, branches, tipBlobR = 5.5) => {
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    // Outer downy feather glow + crisp snowy core
    for (const [blur, widthMul, alpha] of [
      [12, 1.9, 0.38],
      [4, 1.15, 0.72],
      [0, 0.78, 0.96]
    ]) {
      ctx.shadowColor = "rgba(240,249,255,0.9)";
      ctx.shadowBlur = blur;
      ctx.strokeStyle = `rgba(255,255,255,${alpha})`;
      ctx.fillStyle = `rgba(255,255,255,${alpha})`;

      ctx.lineWidth = spineW * widthMul;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -armLen);
      ctx.stroke();

      for (const [yOff, bLen, bW, subLen] of branches) {
        ctx.lineWidth = bW * widthMul;
        const bx = bLen * 0.76;
        const by = yOff - bLen * 0.66;
        ctx.beginPath();
        ctx.moveTo(0, yOff);
        ctx.lineTo(-bx, by);
        ctx.moveTo(0, yOff);
        ctx.lineTo(bx, by);
        ctx.stroke();

        if (subLen > 0) {
          ctx.lineWidth = bW * 0.68 * widthMul;
          const midX = bx * 0.56;
          const midY = yOff - bLen * 0.37;
          ctx.beginPath();
          ctx.moveTo(-midX, midY);
          ctx.lineTo(-midX - subLen * 0.32, midY - subLen * 0.92);
          ctx.moveTo(midX, midY);
          ctx.lineTo(midX + subLen * 0.32, midY - subLen * 0.92);
          ctx.stroke();
        }
      }

      if (tipBlobR > 0) {
        ctx.beginPath();
        ctx.arc(0, -armLen, tipBlobR * (0.7 + widthMul * 0.25), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.shadowBlur = 0;
  };

  // Tile 0 (top-left): Classic lush 6-branch goose-feather snowflake (鹅毛大雪主晶)
  {
    const cx = 128;
    const cy = 128;
    drawSoftCore(cx, cy, 88, 0.36);
    drawHexCore(cx, cy, 24, 0.72);
    ctx.save();
    ctx.translate(cx, cy);
    for (let k = 0; k < 6; k += 1) {
      ctx.save();
      ctx.rotate((k * Math.PI) / 3);
      drawPlushArm(
        92,
        7.4,
        [
          [-26, 32, 5.4, 13],
          [-48, 34, 5.2, 13],
          [-68, 25, 4.5, 9],
          [-82, 14, 3.8, 0]
        ],
        5.8
      );
      ctx.restore();
    }
    ctx.restore();
    drawSoftCore(cx, cy, 28, 0.95);
  }

  // Tile 1 (top-right): Broad plush 6-petal downy feather snowflake (丰盈羽绒六角雪)
  {
    const cx = 384;
    const cy = 128;
    drawSoftCore(cx, cy, 94, 0.42);
    drawHexCore(cx, cy, 32, 0.78);
    ctx.save();
    ctx.translate(cx, cy);
    for (let k = 0; k < 6; k += 1) {
      ctx.save();
      ctx.rotate((k * Math.PI) / 3);
      // Soft diamond plume petal along each arm
      ctx.fillStyle = "rgba(255,255,255,0.46)";
      ctx.shadowColor = "rgba(236,247,255,0.85)";
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.quadraticCurveTo(22, -46, 0, -90);
      ctx.quadraticCurveTo(-22, -46, 0, -14);
      ctx.fill();
      ctx.shadowBlur = 0;
      drawPlushArm(
        88,
        8.0,
        [
          [-30, 30, 5.8, 10],
          [-54, 28, 5.2, 8],
          [-74, 16, 4.4, 0]
        ],
        6.5
      );
      ctx.restore();
    }
    ctx.restore();
    drawSoftCore(cx, cy, 34, 0.96);
  }

  // Tile 2 (bottom-left): Frosted hexagonal rosette with feathery tips (六角冰花雪)
  {
    const cx = 128;
    const cy = 384;
    drawSoftCore(cx, cy, 90, 0.4);
    drawHexCore(cx, cy, 38, 0.65);
    ctx.save();
    ctx.translate(cx, cy);
    // Frosted hexagonal ring
    ctx.strokeStyle = "rgba(255,255,255,0.88)";
    ctx.lineWidth = 5.5;
    ctx.shadowColor = "rgba(238,248,255,0.9)";
    ctx.shadowBlur = 10;
    ctx.beginPath();
    for (let k = 0; k < 6; k += 1) {
      const a = (k * Math.PI) / 3;
      const hx = Math.sin(a) * 44;
      const hy = -Math.cos(a) * 44;
      if (k === 0) ctx.moveTo(hx, hy);
      else ctx.lineTo(hx, hy);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.shadowBlur = 0;

    for (let k = 0; k < 6; k += 1) {
      ctx.save();
      ctx.rotate((k * Math.PI) / 3);
      drawPlushArm(
        90,
        6.8,
        [
          [-44, 28, 5.0, 10],
          [-66, 24, 4.6, 0],
          [-80, 13, 3.8, 0]
        ],
        6.0
      );
      ctx.restore();
    }
    ctx.restore();
    drawSoftCore(cx, cy, 30, 0.94);
  }

  // Tile 3 (bottom-right): Soft 6-lobed fluffy snow blossom (柔和绒毛六瓣雪朵)
  {
    const cx = 384;
    const cy = 384;
    drawSoftCore(cx, cy, 86, 0.48);
    drawSoftCore(cx, cy, 38, 0.94);
    for (let k = 0; k < 6; k += 1) {
      const a = (k * Math.PI) / 3;
      drawSoftCore(cx + Math.sin(a) * 42, cy - Math.cos(a) * 42, 34, 0.78);
      drawSoftCore(cx + Math.sin(a) * 68, cy - Math.cos(a) * 68, 22, 0.56);
    }
  }

  const tex = canvasToSafeTexture(atlas, {
    colorSpace: THREE.SRGBColorSpace,
    generateMipmaps: true
  });
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  return tex;
}

function createWeatherPrecipitationSystem() {
  const snowAtlasTex = makeSnowflakeAtlasTexture();
  const snowCount = isSoftwareRenderer ? 1150 : 3600;
  const fgCount = Math.floor(snowCount * 0.16);
  const midCount = Math.floor(snowCount * 0.29);
  const snowPositions = new Float32Array(snowCount * 3);
  const snowSpeeds = new Float32Array(snowCount);
  const snowSizes = new Float32Array(snowCount);
  const snowPhases = new Float32Array(snowCount);
  const snowDrifts = new Float32Array(snowCount);
  const snowSpins = new Float32Array(snowCount);
  const snowTiles = new Float32Array(snowCount * 2);
  const snowLayers = new Float32Array(snowCount);

  for (let i = 0; i < snowCount; i += 1) {
    const isFg = i < fgCount;
    const isMid = !isFg && i < fgCount + midCount;
    const spanXZ = isFg ? 20 : isMid ? 38 : 92;
    const spanY = isFg ? 15 : isMid ? 22 : 44;
    snowPositions[i * 3] = (seededRandom(i * 11 + 8101) - 0.5) * spanXZ;
    snowPositions[i * 3 + 1] = seededRandom(i * 11 + 8102) * spanY;
    snowPositions[i * 3 + 2] = (seededRandom(i * 11 + 8103) - 0.5) * spanXZ;
    // Buoyant goose-feather snow drift across near / mid / deep far valley
    snowSpeeds[i] = isFg
      ? 0.72 + seededRandom(i * 11 + 8104) * 0.56
      : isMid
        ? 0.90 + seededRandom(i * 11 + 8104) * 0.68
        : 1.05 + seededRandom(i * 11 + 8104) * 0.85;
    // True 3-tier depth scale: crisp fg hexagonal flakes -> mid flakes -> dense distant valley flurries
    snowSizes[i] = isFg
      ? 5.6 + seededRandom(i * 11 + 8105) * 4.8
      : isMid
        ? 3.3 + seededRandom(i * 11 + 8105) * 3.0
        : 2.2 + seededRandom(i * 11 + 8105) * 2.4;
    snowPhases[i] = seededRandom(i * 11 + 8106) * Math.PI * 2;
    // Gentle, calm sway amplitude — serene alpine breeze without busy zig-zagging
    snowDrifts[i] = isFg
      ? 0.42 + seededRandom(i * 11 + 8107) * 0.34
      : isMid
        ? 0.38 + seededRandom(i * 11 + 8107) * 0.30
        : 0.48 + seededRandom(i * 11 + 8107) * 0.42;
    snowSpins[i] = (seededRandom(i * 11 + 8108) - 0.5) * (isFg ? 1.15 : 0.85);
    const tileIdx = isFg
      ? Math.floor(seededRandom(i * 11 + 8109) * 3)
      : isMid
        ? Math.floor(seededRandom(i * 11 + 8109) * 4)
        : seededRandom(i * 11 + 8109) < 0.72
          ? 3
          : Math.floor(seededRandom(i * 11 + 8113) * 3);
    snowTiles[i * 2] = (tileIdx % 2) * 0.5;
    snowTiles[i * 2 + 1] = Math.floor(tileIdx / 2) * 0.5;
    snowLayers[i] = isFg ? 1.0 : isMid ? 0.5 : 0.0;
  }

  const snowGeo = new THREE.BufferGeometry();
  snowGeo.setAttribute("position", new THREE.BufferAttribute(snowPositions, 3));
  snowGeo.setAttribute("aSpeed", new THREE.BufferAttribute(snowSpeeds, 1));
  snowGeo.setAttribute("aSize", new THREE.BufferAttribute(snowSizes, 1));
  snowGeo.setAttribute("aPhase", new THREE.BufferAttribute(snowPhases, 1));
  snowGeo.setAttribute("aDrift", new THREE.BufferAttribute(snowDrifts, 1));
  snowGeo.setAttribute("aSpin", new THREE.BufferAttribute(snowSpins, 1));
  snowGeo.setAttribute("aTile", new THREE.BufferAttribute(snowTiles, 2));
  snowGeo.setAttribute("aLayer", new THREE.BufferAttribute(snowLayers, 1));

  const snowUniforms = {
    uTime: { value: 0 },
    uCenter: { value: new THREE.Vector3() },
    uStrength: { value: 0 },
    uDaylight: { value: 0.4 },
    uPixelRatio: { value: renderer.getPixelRatio() },
    uAtlas: { value: snowAtlasTex }
  };

  const snowMat = new THREE.ShaderMaterial({
    uniforms: snowUniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
    vertexShader: `
      attribute float aSpeed;
      attribute float aSize;
      attribute float aPhase;
      attribute float aDrift;
      attribute float aSpin;
      attribute vec2 aTile;
      attribute float aLayer;
      uniform float uTime;
      uniform vec3 uCenter;
      uniform float uPixelRatio;
      varying float vAlpha;
      varying float vAngle;
      varying vec2 vTile;
      varying float vLayer;

      void main() {
        // 3 distinct depth volumes: far valley (92m) -> mid camp (38m) -> near fg (20m)
        float isNear = smoothstep(0.6, 0.9, aLayer);
        float isMid = smoothstep(0.2, 0.45, aLayer) * (1.0 - isNear);
        float spanXZ = 92.0 * (1.0 - isMid - isNear) + 38.0 * isMid + 20.0 * isNear;
        float spanY = 44.0 * (1.0 - isMid - isNear) + 22.0 * isMid + 15.0 * isNear;
        float halfXZ = spanXZ * 0.5;
        float baseY = uCenter.y - (7.5 * (1.0 - isMid - isNear) + 5.2 * isMid + 3.8 * isNear);

        // Serene highland breeze slant + gentle narrow sway
        float windX = mix(1.42, 0.96, aLayer);
        float gustSurge = sin(uTime * 0.32) * 0.24;
        float wx = mod(position.x - uTime * windX - gustSurge - uCenter.x + halfXZ, spanXZ) - halfXZ + uCenter.x;
        float wz = mod(position.z + uTime * 0.24 - uCenter.z + halfXZ, spanXZ) - halfXZ + uCenter.z;
        float wy = mod(position.y - uTime * aSpeed - baseY, spanY) + baseY;

        wx += (sin(uTime * 0.78 + aPhase) + 0.25 * sin(uTime * 1.45 + aPhase * 1.9)) * aDrift;
        wz += (cos(uTime * 0.68 + aPhase * 1.3) + 0.20 * cos(uTime * 1.25 + aPhase)) * aDrift * 0.55;
        wy += sin(uTime * 0.85 + aPhase * 1.6) * 0.04;

        vec4 mvPosition = modelViewMatrix * vec4(wx, wy, wz, 1.0);
        float dist = length(mvPosition.xyz);

        float relY = (wy - baseY) / spanY;
        float edgeY = smoothstep(0.0, 0.12, relY) * (1.0 - smoothstep(0.86, 1.0, relY));

        // Each tier covers its own depth band seamlessly all the way out to 72m in front of the peaks
        float nearIn = 14.0 * (1.0 - isMid - isNear) + 5.0 * isMid + 2.0 * isNear;
        float nearOut = 22.0 * (1.0 - isMid - isNear) + 8.5 * isMid + 4.4 * isNear;
        float farIn = 46.0 * (1.0 - isMid - isNear) + 19.0 * isMid + 9.5 * isNear;
        float farOut = 74.0 * (1.0 - isMid - isNear) + 29.0 * isMid + 14.5 * isNear;
        float nearFade = smoothstep(nearIn, nearOut, dist);
        float farFade = 1.0 - smoothstep(farIn, farOut, dist);

        // Steady non-twinkling far snow (never looks like stars); ultra-subtle gleam on near flakes
        float shimmer = mix(0.97, 0.90 + 0.10 * sin(uTime * 1.5 + aPhase * 2.3), isNear);
        vAlpha = edgeY * nearFade * farFade * shimmer;
        vAngle = aPhase + uTime * aSpin + sin(uTime * 0.8 + aPhase) * 0.14;
        vTile = aTile;
        vLayer = aLayer;

        float scaleFactor = 115.0 * (1.0 - isMid - isNear) + 74.0 * isMid + 56.0 * isNear;
        float scaleDist = scaleFactor / max(2.1, -mvPosition.z);
        float minPt = 1.7 * (1.0 - isMid - isNear) + 2.2 * isMid + 2.8 * isNear;
        float maxPt = 4.5 * (1.0 - isMid - isNear) + 8.2 * isMid + 13.5 * isNear;
        gl_PointSize = clamp(aSize * scaleDist, minPt, maxPt) * uPixelRatio;
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      precision highp float;
      uniform sampler2D uAtlas;
      uniform float uStrength;
      uniform float uDaylight;
      varying float vAlpha;
      varying float vAngle;
      varying vec2 vTile;
      varying float vLayer;

      void main() {
        vec2 p = gl_PointCoord - vec2(0.5);
        float c = cos(vAngle);
        float s = sin(vAngle);
        vec2 rp = vec2(p.x * c - p.y * s, p.x * s + p.y * c);
        if (abs(rp.x) > 0.48 || abs(rp.y) > 0.48) discard;

        // Map rotated local UV strictly inside the selected 2x2 canvas atlas tile (flipY=true)
        vec2 tileUv = vec2(rp.x + 0.5, 0.5 - rp.y);
        vec2 atlasUv = vec2(vTile.x + tileUv.x * 0.5, (0.5 - vTile.y) + tileUv.y * 0.5);

        vec4 tex = texture2D(uAtlas, atlasUv);
        if (tex.a < 0.02) discard;

        // Subtle atmospheric perspective: distant flakes slightly cooler/softer than crisp near flakes
        vec3 nearCol = mix(vec3(0.93, 0.97, 1.0), vec3(0.995, 0.998, 1.0), uDaylight);
        vec3 farCol = mix(vec3(0.76, 0.84, 0.94), vec3(0.91, 0.95, 0.99), uDaylight);
        vec3 snowCol = mix(farCol, nearCol, smoothstep(0.0, 0.8, vLayer));

        float layerGain = mix(0.62, 0.94, vLayer);
        float alpha = tex.a * vAlpha * uStrength * layerGain * mix(0.84, 0.96, uDaylight);
        if (alpha < 0.006) discard;
        gl_FragColor = vec4(snowCol, alpha);
      }
    `
  });

  const snowPoints = new THREE.Points(snowGeo, snowMat);
  snowPoints.frustumCulled = false;
  snowPoints.renderOrder = 3;
  snowPoints.visible = false;
  scene.add(snowPoints);

  const rainCount = isSoftwareRenderer ? 300 : 760;
  const rainPositions = new Float32Array(rainCount * 2 * 3);
  const rainSpeeds = new Float32Array(rainCount * 2);
  const rainLens = new Float32Array(rainCount * 2);
  const rainEnds = new Float32Array(rainCount * 2);
  const rainOpacities = new Float32Array(rainCount * 2);

  for (let i = 0; i < rainCount; i += 1) {
    const rx = (seededRandom(i * 13 + 9201) - 0.5) * 32;
    const ry = seededRandom(i * 13 + 9202) * 24;
    const rz = (seededRandom(i * 13 + 9203) - 0.5) * 32;
    const spd = 11.0 + seededRandom(i * 13 + 9204) * 5.8;
    const len = 0.56 + seededRandom(i * 13 + 9205) * 0.58;
    const opa = 0.58 + seededRandom(i * 13 + 9206) * 0.42;
    for (let v = 0; v < 2; v += 1) {
      const idx = i * 2 + v;
      rainPositions[idx * 3] = rx;
      rainPositions[idx * 3 + 1] = ry;
      rainPositions[idx * 3 + 2] = rz;
      rainSpeeds[idx] = spd;
      rainLens[idx] = len;
      rainEnds[idx] = v;
      rainOpacities[idx] = opa;
    }
  }

  const rainGeo = new THREE.BufferGeometry();
  rainGeo.setAttribute("position", new THREE.BufferAttribute(rainPositions, 3));
  rainGeo.setAttribute("aSpeed", new THREE.BufferAttribute(rainSpeeds, 1));
  rainGeo.setAttribute("aLen", new THREE.BufferAttribute(rainLens, 1));
  rainGeo.setAttribute("aEnd", new THREE.BufferAttribute(rainEnds, 1));
  rainGeo.setAttribute("aOpacity", new THREE.BufferAttribute(rainOpacities, 1));

  const rainUniforms = {
    uTime: { value: 0 },
    uCenter: { value: new THREE.Vector3() },
    uStrength: { value: 0 },
    uDaylight: { value: 0.4 }
  };

  const rainMat = new THREE.ShaderMaterial({
    uniforms: rainUniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
    vertexShader: `
      attribute float aSpeed;
      attribute float aLen;
      attribute float aEnd;
      attribute float aOpacity;
      uniform float uTime;
      uniform vec3 uCenter;
      varying float vAlpha;
      varying float vEnd;

      void main() {
        float spanX = 32.0;
        float spanY = 24.0;
        float spanZ = 32.0;
        float halfX = spanX * 0.5;
        float halfZ = spanZ * 0.5;
        float baseY = uCenter.y - 5.0;

        float wx = mod(position.x - uTime * 1.15 - uCenter.x + halfX, spanX) - halfX + uCenter.x;
        float wz = mod(position.z + uTime * 0.28 - uCenter.z + halfZ, spanZ) - halfZ + uCenter.z;
        float wy = mod(position.y - uTime * aSpeed - baseY, spanY) + baseY;

        vec3 streakDir = normalize(vec3(-0.11, -1.0, 0.03));
        vec3 worldPos = vec3(wx, wy, wz) + streakDir * (aLen * aEnd);

        vec4 mvPosition = modelViewMatrix * vec4(worldPos, 1.0);
        float dist = length(mvPosition.xyz);

        float relY = (wy - baseY) / spanY;
        float edgeY = smoothstep(0.0, 0.14, relY) * (1.0 - smoothstep(0.86, 1.0, relY));
        float nearFade = smoothstep(2.4, 5.2, dist);
        float farFade = 1.0 - smoothstep(13.5, 22.0, dist);

        vAlpha = edgeY * nearFade * farFade * aOpacity;
        vEnd = aEnd;
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      precision highp float;
      uniform float uStrength;
      uniform float uDaylight;
      varying float vAlpha;
      varying float vEnd;

      void main() {
        float taper = mix(0.14, 1.0, vEnd);
        vec3 rainCol = mix(vec3(0.74, 0.84, 0.94), vec3(0.88, 0.93, 0.98), uDaylight);
        float alpha = taper * vAlpha * uStrength * mix(0.34, 0.48, uDaylight);
        if (alpha < 0.004) discard;
        gl_FragColor = vec4(rainCol, alpha);
      }
    `
  });

  const rainLines = new THREE.LineSegments(rainGeo, rainMat);
  rainLines.frustumCulled = false;
  rainLines.renderOrder = 3;
  rainLines.visible = false;
  scene.add(rainLines);

  let snowStrength = 0;
  let rainStrength = 0;

  const update = (delta, elapsed, targetState) => {
    const ease = 1 - Math.exp(-Math.max(0.001, delta) * 2.2);
    const snowTarget = targetState?.snowTarget || 0;
    const rainTarget = targetState?.rainTarget || 0;
    const daylight = targetState?.daylight ?? 0.4;

    snowStrength += (snowTarget - snowStrength) * ease;
    rainStrength += (rainTarget - rainStrength) * ease;

    if (snowStrength > 0.004) {
      snowPoints.visible = true;
      snowUniforms.uTime.value = elapsed;
      snowUniforms.uCenter.value.copy(camera.position);
      snowUniforms.uStrength.value = snowStrength;
      snowUniforms.uDaylight.value = daylight;
      snowUniforms.uPixelRatio.value = renderer.getPixelRatio();
    } else {
      snowPoints.visible = false;
      snowStrength = 0;
    }

    if (rainStrength > 0.004) {
      rainLines.visible = true;
      rainUniforms.uTime.value = elapsed;
      rainUniforms.uCenter.value.copy(camera.position);
      rainUniforms.uStrength.value = rainStrength;
      rainUniforms.uDaylight.value = daylight;
    } else {
      rainLines.visible = false;
      rainStrength = 0;
    }
  };

  return { update };
}

const weatherPrecip = createWeatherPrecipitationSystem();
const precipState = { rainTarget: 0, snowTarget: 0, daylight: 0.4 };

function makeMistTexture() {
  const { canvas: textureCanvas, ctx: context } = createSafe2DCanvas(512, 192);
  context.clearRect(0, 0, 512, 192);
  for (let index = 0; index < 16; index += 1) {
    const x = 40 + seededRandom(index * 3 + 8) * 430;
    const y = 54 + seededRandom(index * 3 + 9) * 75;
    const radius = 50 + seededRandom(index * 3 + 10) * 135;
    const gradient = context.createRadialGradient(x, y, 0, x, y, radius);
    gradient.addColorStop(0, "rgba(255,255,255,0.22)");
    gradient.addColorStop(0.5, "rgba(255,255,255,0.09)");
    gradient.addColorStop(1, "rgba(255,255,255,0)");
    context.fillStyle = gradient;
    context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }
  return canvasToSafeTexture(textureCanvas, {
    colorSpace: THREE.SRGBColorSpace,
    generateMipmaps: false
  });
}

const mistTexture = makeMistTexture();
const mistSprites = [];
const mistPositions = [
  [-84, 7.5, -29, 104, 18, 0.18],
  [-18, 9.5, -54, 132, 22, 0.22],
  [66, 7.2, -42, 116, 17, 0.16],
  [-48, 15, -94, 154, 26, 0.12],
  [38, 17, -120, 178, 31, 0.12],
  [119, 10, -91, 150, 24, 0.13],
  [-144, 9, -108, 168, 27, 0.11]
];
for (const [x, y, z, sx, sy, opacity] of mistPositions) {
  const material = new THREE.SpriteMaterial({
    map: mistTexture,
    color: 0xc3cbd7,
    transparent: true,
    opacity,
    depthWrite: false,
    fog: true
  });
  const sprite = new THREE.Sprite(material);
  sprite.position.set(x, y, z);
  sprite.scale.set(sx, sy, 1);
  scene.add(sprite);
  mistSprites.push(sprite);
}

const hemisphere = new THREE.HemisphereLight(0x93a9ca, 0x303429, 1.15);
scene.add(hemisphere);

const sunLight = new THREE.DirectionalLight(0xffd4c3, 2.4);
sunLight.castShadow = false;
sunLight.target.position.set(-6, 23, -86);
scene.add(sunLight);
scene.add(sunLight.target);

const moonLight = new THREE.DirectionalLight(0x8ca7d7, 0);
moonLight.position.set(-70, 45, 40);
scene.add(moonLight);
scene.add(moonLight.target);

const fillLight = new THREE.DirectionalLight(0xc8d1e5, 0.28);
fillLight.position.set(80, 35, 100);
scene.add(fillLight);

const goldenScatter = new THREE.DirectionalLight(0xffa15f, 0);
goldenScatter.position.set(80, 12, 120);
scene.add(goldenScatter);
scene.add(goldenScatter.target);

const sunTargetPosition = new THREE.Vector3(-6, 24, -86);

function makeTimberTexture() {
  const { canvas: c, ctx } = createSafe2DCanvas(256, 256);
  ctx.fillStyle = "#7c5a41";
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 2) {
    const n = Math.sin(y * 0.14) * 8 + (seededRandom(y * 17 + 91) - 0.5) * 18;
    const r = clamp(Math.round(122 + n), 78, 160);
    const g = clamp(Math.round(88 + n * 0.78), 54, 122);
    const b = clamp(Math.round(62 + n * 0.56), 36, 92);
    ctx.fillStyle = `rgb(${r},${g},${b})`;
    ctx.fillRect(0, y, 256, 2);
  }
  ctx.globalAlpha = 0.16;
  ctx.fillStyle = "#3c2718";
  for (let i = 0; i < 24; i += 1) {
    const yy = Math.floor(seededRandom(i * 31 + 7) * 256);
    ctx.fillRect(0, yy, 256, 1 + (i % 2));
  }
  return canvasToSafeTexture(c, {
    colorSpace: THREE.SRGBColorSpace,
    wrapS: THREE.RepeatWrapping,
    wrapT: THREE.RepeatWrapping,
    generateMipmaps: true
  });
}

function makeFabricTexture(baseHex = "#e8dfd0", stripeHex = "#d9cebc") {
  const { canvas: c, ctx } = createSafe2DCanvas(256, 256);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = stripeHex;
  ctx.globalAlpha = 0.28;
  for (let i = 0; i < 256; i += 4) {
    ctx.fillRect(i, 0, 1, 256);
    ctx.fillRect(0, i, 256, 1);
  }
  ctx.globalAlpha = 0.08;
  for (let i = 0; i < 1600; i += 1) {
    const x = Math.floor(seededRandom(i * 11 + 5) * 256);
    const y = Math.floor(seededRandom(i * 19 + 13) * 256);
    ctx.fillStyle = i % 2 === 0 ? "#ffffff" : "#5a4d3f";
    ctx.fillRect(x, y, 2, 2);
  }
  return canvasToSafeTexture(c, {
    colorSpace: THREE.SRGBColorSpace,
    wrapS: THREE.RepeatWrapping,
    wrapT: THREE.RepeatWrapping,
    repeat: [3, 3],
    generateMipmaps: true
  });
}

function makeAlpineStoneTexture() {
  const { canvas: c, ctx } = createSafe2DCanvas(256, 256);
  ctx.fillStyle = "#6e7275";
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1800; i += 1) {
    const x = seededRandom(i * 13 + 3) * 256;
    const y = seededRandom(i * 29 + 17) * 256;
    const sz = 2 + seededRandom(i * 37 + 23) * 8;
    const shade = 86 + Math.floor(seededRandom(i * 41 + 5) * 48);
    ctx.fillStyle = `rgba(${shade},${shade + 2},${shade + 1},0.32)`;
    ctx.fillRect(x, y, sz, sz * 0.7);
  }
  return canvasToSafeTexture(c, {
    colorSpace: THREE.SRGBColorSpace,
    wrapS: THREE.RepeatWrapping,
    wrapT: THREE.RepeatWrapping,
    generateMipmaps: true
  });
}

// ===========================================================================
// THE PASS SHRINE (垭口祈福角): mani cairn + windproof stone lamp + rope of postcards + bronze bell
// Everything a visitor writes stays in localStorage on their own device (never uploaded).
// ===========================================================================
const SHRINE_STORAGE_KEY = "still-room-shrine-v1";
const SHRINE_MAX_OWN_CARDS = 14;
const SHRINE_CATEGORIES = ["family", "friend", "departed", "self"];

function loadShrineState() {
  try {
    const raw = JSON.parse(localStorage.getItem(SHRINE_STORAGE_KEY) || "null");
    if (raw && typeof raw === "object") {
      return {
        cards: Array.isArray(raw.cards)
          ? raw.cards
              .filter((c) => c && typeof c.text === "string" && SHRINE_CATEGORIES.includes(c.cat))
              .slice(0, SHRINE_MAX_OWN_CARDS)
          : [],
        stones: Math.max(0, Math.min(999, Number(raw.stones) || 0))
      };
    }
  } catch {
    // ignore corrupted storage
  }
  return { cards: [], stones: 0 };
}

function saveShrineState(state) {
  try {
    localStorage.setItem(SHRINE_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // storage may be unavailable (private mode); ritual still plays visually
  }
}

function getShrineAmbientCards() {
  const list = [];
  for (let i = 1; i <= 11; i += 1) {
    const raw = t(`shrineAmbient${i}`);
    const sep = raw.indexOf("|");
    if (sep < 0) continue;
    list.push({ id: `ambient-${i}`, cat: raw.slice(0, sep), text: raw.slice(sep + 1), ambient: true });
  }
  return list;
}

function wrapCanvasText(ctx, text, maxWidth, maxLines) {
  const lines = [];
  let line = "";
  for (const ch of Array.from(String(text || ""))) {
    if (ch === "\n") {
      lines.push(line);
      line = "";
      continue;
    }
    const test = line + ch;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = ch;
    } else {
      line = test;
    }
    if (lines.length >= maxLines) break;
  }
  if (line && lines.length < maxLines) lines.push(line);
  return lines.slice(0, maxLines);
}

const SHRINE_PAPER = {
  family: "#f4ead6",
  friend: "#efe8da",
  departed: "#e7e5e1",
  self: "#f2e5d2"
};

function makeShrineCardTexture(card) {
  const w = 320;
  const h = 224;
  const { canvas: c, ctx } = createSafe2DCanvas(w, h);
  ctx.fillStyle = SHRINE_PAPER[card.cat] || "#efe8da";
  ctx.fillRect(0, 0, w, h);
  // Fibrous handmade paper grain
  for (let i = 0; i < 260; i += 1) {
    const x = seededRandom(i * 13 + 7) * w;
    const y = seededRandom(i * 29 + 3) * h;
    ctx.fillStyle = i % 2 ? "rgba(90,70,50,0.05)" : "rgba(255,255,255,0.18)";
    ctx.fillRect(x, y, 6 + seededRandom(i) * 10, 1);
  }
  ctx.strokeStyle = "rgba(92, 74, 58, 0.28)";
  ctx.lineWidth = 2;
  ctx.strokeRect(10, 10, w - 20, h - 20);
  ctx.fillStyle = "rgba(96, 78, 62, 0.62)";
  ctx.font = `500 17px "Microsoft YaHei UI", "PingFang SC", system-ui, sans-serif`;
  ctx.textBaseline = "top";
  ctx.fillText(t(`shrineCat_${card.cat}`), 24, 22);
  ctx.fillStyle = "rgba(52, 42, 34, 0.9)";
  ctx.font = `400 25px "STKaiti", "KaiTi", "Kaiti SC", "STSong", "Songti SC", Georgia, serif`;
  const lines = wrapCanvasText(ctx, card.text, w - 52, 4);
  lines.forEach((ln, idx) => ctx.fillText(ln, 26, 58 + idx * 36));
  return canvasToSafeTexture(c, {
    colorSpace: THREE.SRGBColorSpace,
    anisotropy: 4,
    generateMipmaps: true
  });
}

function makeShrineGlowTexture() {
  const { canvas: c, ctx } = createSafe2DCanvas(128, 128);
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(255, 250, 236, 1)");
  g.addColorStop(0.18, "rgba(255, 228, 184, 0.85)");
  g.addColorStop(0.45, "rgba(255, 196, 132, 0.28)");
  g.addColorStop(1, "rgba(255, 180, 110, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return canvasToSafeTexture(c, { colorSpace: THREE.SRGBColorSpace, generateMipmaps: true });
}

function makeStupaPlasterTexture() {
  const w = 256;
  const h = 256;
  const { canvas: c, ctx } = createSafe2DCanvas(w, h);
  // Warm weathered Tibetan lime-plaster base (never harsh pure white)
  ctx.fillStyle = "#e6e2d8";
  ctx.fillRect(0, 0, w, h);

  // Subtle hand-laid stone & limewash horizontal masonry bands
  for (let row = 0; row < 16; row += 1) {
    const ry = row * 16;
    const tone = 224 + Math.floor((seededRandom(row * 19 + 5) - 0.5) * 14);
    ctx.fillStyle = `rgba(${tone}, ${tone - 3}, ${tone - 9}, 0.42)`;
    ctx.fillRect(0, ry, w, 15);
    ctx.fillStyle = "rgba(138, 134, 124, 0.14)";
    ctx.fillRect(0, ry + 15, w, 1);
  }

  // Subtle vertical highland rain-streak & plaster weathering
  for (let i = 0; i < 65; i += 1) {
    const x = seededRandom(i * 23 + 11) * w;
    const y = seededRandom(i * 31 + 3) * h * 0.4;
    const len = 45 + seededRandom(i * 17 + 7) * 150;
    const width = 1.5 + seededRandom(i * 13 + 19) * 4.5;
    const grad = ctx.createLinearGradient(x, y, x, y + len);
    grad.addColorStop(0, "rgba(126, 122, 114, 0.12)");
    grad.addColorStop(0.5, "rgba(140, 136, 128, 0.07)");
    grad.addColorStop(1, "rgba(140, 136, 128, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, width, len);
  }

  // Fine mineral plaster trowel grain
  for (let i = 0; i < 1600; i += 1) {
    const x = seededRandom(i * 11 + 29) * w;
    const y = seededRandom(i * 29 + 7) * h;
    const sz = 1 + seededRandom(i * 37 + 13) * 3;
    ctx.fillStyle = i % 2 === 0 ? "rgba(255,252,244,0.16)" : "rgba(118,112,104,0.11)";
    ctx.fillRect(x, y, sz, sz);
  }

  return canvasToSafeTexture(c, {
    colorSpace: THREE.SRGBColorSpace,
    wrapS: THREE.RepeatWrapping,
    wrapT: THREE.RepeatWrapping,
    anisotropy: 4,
    generateMipmaps: true
  });
}

function makeStupaCanopyTexture() {
  const w = 256;
  const h = 128;
  const { canvas: c, ctx } = createSafe2DCanvas(w, h);
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, "#d9af52");
  grad.addColorStop(0.55, "#c49438");
  grad.addColorStop(1, "#a67928");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Embossed Tibetan canopy scrollwork & scalloped lower fringe
  ctx.strokeStyle = "rgba(68, 44, 12, 0.55)";
  ctx.lineWidth = 3;
  ctx.strokeRect(0, 8, w, 10);
  ctx.strokeRect(0, h - 18, w, 10);

  const arches = 8;
  const step = w / arches;
  for (let i = 0; i < arches; i += 1) {
    const cx = (i + 0.5) * step;
    ctx.strokeStyle = "rgba(62, 38, 10, 0.62)";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(cx, 58, step * 0.36, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = "rgba(255, 224, 138, 0.42)";
    ctx.beginPath();
    ctx.arc(cx, 58, step * 0.16, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "rgba(74, 46, 12, 0.55)";
    ctx.beginPath();
    ctx.arc(cx, h - 8, step * 0.44, Math.PI, Math.PI * 2);
    ctx.stroke();
  }

  return canvasToSafeTexture(c, {
    colorSpace: THREE.SRGBColorSpace,
    wrapS: THREE.RepeatWrapping,
    wrapT: THREE.ClampToEdgeWrapping,
    anisotropy: 4,
    generateMipmaps: true
  });
}

function makePrayerWheelTexture() {
  const w = 256;
  const h = 256;
  const { canvas: c, ctx } = createSafe2DCanvas(w, h);

  // Burnished antique bronze-gold drum body
  const bodyGrad = ctx.createLinearGradient(0, 0, 0, h);
  bodyGrad.addColorStop(0, "#b8893c");
  bodyGrad.addColorStop(0.18, "#cfa454");
  bodyGrad.addColorStop(0.5, "#be9042");
  bodyGrad.addColorStop(0.82, "#cfa454");
  bodyGrad.addColorStop(1, "#9f722d");
  ctx.fillStyle = bodyGrad;
  ctx.fillRect(0, 0, w, h);

  // Subtle muted Tibetan crimson accent bands top & bottom
  ctx.fillStyle = "rgba(116, 42, 34, 0.72)";
  ctx.fillRect(0, 26, w, 16);
  ctx.fillRect(0, h - 42, w, 16);

  // Embossed gold bead borders
  ctx.fillStyle = "#e8c476";
  ctx.fillRect(0, 18, w, 5);
  ctx.fillRect(0, 44, w, 4);
  ctx.fillRect(0, h - 48, w, 4);
  ctx.fillRect(0, h - 23, w, 5);

  // 6 repeating sacred ornamental relief panels around circumference so spinning reads crisply
  const panels = 6;
  const step = w / panels;
  for (let i = 0; i < panels; i += 1) {
    const x0 = i * step;
    const cx = x0 + step * 0.5;
    // Crisp dark-bronze & bright-gold vertical divider flutes so rotation is clearly visible at distance
    ctx.fillStyle = "rgba(42, 24, 8, 0.82)";
    ctx.fillRect(x0, 48, 5, h - 96);
    ctx.fillStyle = "rgba(255, 232, 168, 0.65)";
    ctx.fillRect(x0 + 5, 48, 3, h - 96);

    // Subtle lotus medallion & stylized carved relief motif inside each panel
    ctx.strokeStyle = "rgba(52, 30, 10, 0.78)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(cx, h * 0.5, step * 0.29, 38, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = "rgba(255, 234, 170, 0.65)";
    ctx.beginPath();
    ctx.arc(cx, h * 0.5 - 15, 5.5, 0, Math.PI * 2);
    ctx.arc(cx, h * 0.5 + 15, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Stylized horizontal embossed strokes
    ctx.fillStyle = "rgba(58, 34, 10, 0.78)";
    ctx.fillRect(cx - 11, h * 0.5 - 4, 22, 4.5);
    ctx.fillRect(cx - 8, h * 0.5 + 4, 16, 3.5);
    ctx.fillRect(cx - 9, 64, 18, 4.5);
    ctx.fillRect(cx - 9, h - 68, 18, 4.5);
  }

  // Fine patina grain
  for (let i = 0; i < 600; i += 1) {
    const x = seededRandom(i * 17 + 3) * w;
    const y = seededRandom(i * 29 + 11) * h;
    ctx.fillStyle = i % 2 === 0 ? "rgba(255,236,188,0.08)" : "rgba(50,32,12,0.1)";
    ctx.fillRect(x, y, 3, 2);
  }

  return canvasToSafeTexture(c, {
    colorSpace: THREE.SRGBColorSpace,
    wrapS: THREE.RepeatWrapping,
    wrapT: THREE.ClampToEdgeWrapping,
    anisotropy: 4,
    generateMipmaps: true
  });
}

function buildPassShrine({
  group,
  worldPoint,
  meadowHeight,
  baseHeading,
  flatDirection,
  registerObstacle,
  stoneMat,
  lightStoneMat,
  darkWoodMat,
  warmWoodMat,
  ropeMat,
  brassMat
}) {
  const shrineState = loadShrineState();

  // Four distinct, wide-open meadow zones:
  //   1. White Stupa (藏式白塔):             (13.2, -7.2) — open left pasture ahead of the grazing yak
  //   2. Tall 6-Wheel Prayer Rack (转经筒):  (13.2,  7.6) — open front-right meadow (left of circular flags)
  //   3. Compact Mani Cairn + Lamp (玛尼堆): (13.2, 14.2) — right of circular prayer flags, aligned with wheels
  //   4. Postcard Wind-Rope (风绳明信片):    ( 4.6,  8.8) — independent right-side zone clear of canopy
  const stupaOrigin = worldPoint(13.2, -7.2);
  const stupaRoot = new THREE.Group();
  stupaRoot.position.copy(stupaOrigin);
  stupaRoot.rotation.y = baseHeading + 0.28;
  group.add(stupaRoot);

  const wheelOrigin = worldPoint(11.6, 11.4);
  const wheelRoot = new THREE.Group();
  wheelRoot.position.copy(wheelOrigin);
  wheelRoot.rotation.y = baseHeading - 0.34;
  group.add(wheelRoot);

  const cairnOrigin = worldPoint(11.6, 19.6);
  const cairnRoot = new THREE.Group();
  cairnRoot.position.copy(cairnOrigin);
  cairnRoot.rotation.y = baseHeading - 0.56;
  group.add(cairnRoot);

  const ropeOrigin = worldPoint(4.6, 8.8);
  const ropeRoot = new THREE.Group();
  ropeRoot.position.copy(ropeOrigin);
  ropeRoot.rotation.y = baseHeading - 0.52;
  group.add(ropeRoot);

  const pickables = [];
  const wheelPickables = [];
  const tagPick = (obj, kind, extra = {}) => {
    obj.traverse((node) => {
      if (node.isMesh) {
        node.userData.shrineKind = kind;
        Object.assign(node.userData, extra);
        pickables.push(node);
      }
    });
  };

  const groundDeltaFor = (parentGroup, lx, lz) => {
    parentGroup.updateMatrixWorld(true);
    const wp = parentGroup.localToWorld(new THREE.Vector3(lx, 0, lz));
    return meadowHeight(wp.x, wp.z) - parentGroup.position.y;
  };

  // =========================================================================
  // ZONE A1: Tibetan White Stupa (藏式白塔, ~3.58m tall, faithful to ref photo)
  // =========================================================================
  const stupaPlasterTex = makeStupaPlasterTexture();
  const stupaWhiteMat = new THREE.MeshStandardMaterial({
    map: stupaPlasterTex,
    bumpMap: isSoftwareRenderer ? null : stupaPlasterTex,
    bumpScale: isSoftwareRenderer ? 0 : 0.025,
    color: 0xf4f1ea,
    roughness: 0.9,
    metalness: 0.01
  });
  const stupaGoldMat = new THREE.MeshStandardMaterial({
    color: 0xd6ab4f,
    roughness: 0.34,
    metalness: 0.78,
    emissive: 0x241706,
    emissiveIntensity: 0.14
  });
  const stupaCanopyMat = new THREE.MeshStandardMaterial({
    map: makeStupaCanopyTexture(),
    color: 0xe6c16d,
    roughness: 0.38,
    metalness: 0.74,
    emissive: 0x241706,
    emissiveIntensity: 0.12
  });
  const stupaDarkBronzeMat = new THREE.MeshStandardMaterial({
    color: 0x4d3c27,
    roughness: 0.62,
    metalness: 0.55
  });

  const stupa = new THREE.Group();
  stupaRoot.add(stupa);

  // Soft contact shadow grounding the stupa onto the alpine grass
  const stupaShade = new THREE.Mesh(
    new THREE.CircleGeometry(1.38, 32),
    new THREE.MeshBasicMaterial({ color: 0x091016, transparent: true, opacity: 0.16, depthWrite: false })
  );
  stupaShade.rotation.x = -Math.PI / 2;
  stupaShade.position.y = 0.018;
  stupa.add(stupaShade);

  // Stepped square white stone plinth base (y: -0.04 -> 0.88m)
  const stoneFooting = new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.1, 1.64), stoneMat);
  stoneFooting.position.y = 0.01;
  stoneFooting.receiveShadow = true;
  stupa.add(stoneFooting);

  const plinthTiers = [
    [1.54, 0.24, 1.54, 0.16],
    [1.34, 0.2, 1.34, 0.38],
    [1.14, 0.16, 1.14, 0.56],
    [1.22, 0.065, 1.22, 0.672],
    [1.04, 0.16, 1.04, 0.785],
    [0.94, 0.05, 0.94, 0.89]
  ];
  for (const [bw, bh, bd, by] of plinthTiers) {
    const tier = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), stupaWhiteMat);
    tier.position.y = by;
    tier.castShadow = true;
    tier.receiveShadow = true;
    stupa.add(tier);
  }

  // Plump whitewashed bumpa dome (覆钵塔身, y: 0.91 -> 2.02m)
  const bumpaProfile = [
    new THREE.Vector2(0.49, 0.91),
    new THREE.Vector2(0.55, 0.96),
    new THREE.Vector2(0.59, 1.06),
    new THREE.Vector2(0.66, 1.22),
    new THREE.Vector2(0.715, 1.42),
    new THREE.Vector2(0.73, 1.60),
    new THREE.Vector2(0.695, 1.76),
    new THREE.Vector2(0.59, 1.89),
    new THREE.Vector2(0.44, 1.97),
    new THREE.Vector2(0.28, 2.01),
    new THREE.Vector2(0.01, 2.02)
  ];
  const bumpaGeo = new THREE.LatheGeometry(bumpaProfile, 26);
  // Subtle organic hand-plastered highland surface unevenness (matches ref photo)
  const bPos = bumpaGeo.attributes.position;
  for (let i = 0; i < bPos.count; i += 1) {
    const bx = bPos.getX(i);
    const by = bPos.getY(i);
    const bz = bPos.getZ(i);
    const rad = Math.hypot(bx, bz);
    if (rad < 0.05) continue;
    const wobble =
      1 +
      0.011 * Math.sin(by * 14.0 + Math.atan2(bz, bx) * 3.0) +
      0.007 * Math.cos(by * 23.0 - Math.atan2(bz, bx) * 5.0);
    bPos.setXYZ(i, bx * wobble, by, bz * wobble);
  }
  bumpaGeo.computeVertexNormals();
  const bumpa = new THREE.Mesh(bumpaGeo, stupaWhiteMat);
  bumpa.castShadow = true;
  bumpa.receiveShadow = true;
  stupa.add(bumpa);

  // Subtle base collar around bumpa foot
  const bumpaCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.56, 0.06, 24), stupaWhiteMat);
  bumpaCollar.position.y = 0.93;
  stupa.add(bumpaCollar);

  // Square Harmika / tower neck (方形塔脖, y: 2.00 -> 2.25m)
  const harmika = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.22, 0.45), stupaWhiteMat);
  harmika.position.y = 2.11;
  harmika.castShadow = true;
  harmika.receiveShadow = true;
  stupa.add(harmika);

  const harmikaLip = new THREE.Mesh(new THREE.BoxGeometry(0.49, 0.04, 0.49), stupaWhiteMat);
  harmikaLip.position.y = 2.235;
  stupa.add(harmikaLip);

  const spireFoot = new THREE.Mesh(new THREE.CylinderGeometry(0.195, 0.215, 0.05, 20), stupaGoldMat);
  spireFoot.position.y = 2.28;
  stupa.add(spireFoot);

  // Golden 13-ring conical spire (金色十三天相轮, single clean LatheGeometry, y: 2.30 -> 3.08m)
  const spirePts = [];
  const ringCount = 13;
  const spireStartY = 2.30;
  const spireEndY = 3.08;
  const ringH = (spireEndY - spireStartY) / ringCount;
  for (let r = 0; r < ringCount; r += 1) {
    const t0 = r / ringCount;
    const t1 = (r + 1) / ringCount;
    const y0 = spireStartY + r * ringH;
    const y1 = y0 + ringH;
    const outerR = THREE.MathUtils.lerp(0.196, 0.106, (t0 + t1) * 0.5);
    const innerR = outerR * 0.84;
    spirePts.push(
      new THREE.Vector2(innerR, y0 + ringH * 0.04),
      new THREE.Vector2(outerR, y0 + ringH * 0.2),
      new THREE.Vector2(outerR * 0.985, y1 - ringH * 0.16),
      new THREE.Vector2(innerR * 0.985, y1 - ringH * 0.02)
    );
  }
  const spireGeo = new THREE.LatheGeometry(spirePts, 22);
  const spireMesh = new THREE.Mesh(spireGeo, stupaGoldMat);
  spireMesh.castShadow = true;
  stupa.add(spireMesh);

  // Inner dark-bronze core behind grooves so all 13 rings read sharply against bright skies
  const spireCore = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.164, 0.76, 16), stupaDarkBronzeMat);
  spireCore.position.y = (spireStartY + spireEndY) * 0.5;
  stupa.add(spireCore);

  // Ornate golden canopy skirt / parasol collar (华盖, y: 3.08 -> 3.26m)
  const canopyPts = [
    new THREE.Vector2(0.095, 3.08),
    new THREE.Vector2(0.152, 3.09),
    new THREE.Vector2(0.144, 3.14),
    new THREE.Vector2(0.125, 3.21),
    new THREE.Vector2(0.094, 3.26)
  ];
  const canopyMesh = new THREE.Mesh(new THREE.LatheGeometry(canopyPts, 20), stupaCanopyMat);
  canopyMesh.castShadow = true;
  stupa.add(canopyMesh);

  // Lotus petal crown (莲瓣, y: 3.26 -> 3.36m)
  const lotusBase = new THREE.Mesh(new THREE.CylinderGeometry(0.102, 0.082, 0.065, 16), stupaGoldMat);
  lotusBase.position.y = 3.29;
  stupa.add(lotusBase);
  const petalGeo = new THREE.ConeGeometry(0.028, 0.085, 5);
  for (let p = 0; p < 8; p += 1) {
    const ang = (p / 8) * Math.PI * 2;
    const petal = new THREE.Mesh(petalGeo, stupaGoldMat);
    petal.position.set(Math.cos(ang) * 0.092, 3.315, Math.sin(ang) * 0.092);
    petal.rotation.z = -Math.cos(ang) * 0.34;
    petal.rotation.x = Math.sin(ang) * 0.34;
    stupa.add(petal);
  }

  // Crescent moon, golden sun disc & flame jewel finial (日月金顶刹, y: 3.35 -> 3.60m)
  const moonCrescent = new THREE.Mesh(
    new THREE.TorusGeometry(0.068, 0.015, 8, 18, Math.PI * 1.15),
    stupaGoldMat
  );
  moonCrescent.position.y = 3.415;
  moonCrescent.rotation.z = Math.PI * 0.925;
  stupa.add(moonCrescent);

  const sunDisc = new THREE.Mesh(new THREE.SphereGeometry(0.046, 14, 12), stupaGoldMat);
  sunDisc.scale.set(1, 1, 0.68);
  sunDisc.position.y = 3.455;
  stupa.add(sunDisc);

  const flameTipPts = [
    new THREE.Vector2(0.001, 3.495),
    new THREE.Vector2(0.028, 3.52),
    new THREE.Vector2(0.022, 3.555),
    new THREE.Vector2(0.001, 3.605)
  ];
  const flameTip = new THREE.Mesh(new THREE.LatheGeometry(flameTipPts, 12), stupaGoldMat);
  stupa.add(flameTip);

  tagPick(stupa, "stupa");

  // Small windproof butter lamp resting on the stupa's front step (source for stupa prayer light)
  const glowTex = makeShrineGlowTexture();
  const stupaLamp = new THREE.Group();
  stupaLamp.position.set(0, 0.28, 0.72);
  const stupaCup = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.028, 0.042, 14), brassMat);
  stupaCup.position.y = 0.021;
  stupaLamp.add(stupaCup);
  const stupaFlameMat = new THREE.MeshBasicMaterial({ color: 0xffc887, transparent: true, opacity: 0.95 });
  const stupaFlame = new THREE.Mesh(new THREE.ConeGeometry(0.011, 0.046, 10), stupaFlameMat);
  stupaFlame.position.y = 0.064;
  stupaLamp.add(stupaFlame);
  const stupaHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTex,
      color: 0xffcf95,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    })
  );
  stupaHalo.scale.setScalar(0.24);
  stupaHalo.position.y = 0.068;
  stupaLamp.add(stupaHalo);
  const stupaLampLight = new THREE.PointLight(0xffb468, 0.9, 4.4, 1.55);
  stupaLampLight.position.y = 0.14;
  stupaLamp.add(stupaLampLight);
  stupaRoot.add(stupaLamp);
  tagPick(stupaLamp, "stupa");

  // =========================================================================
  // ZONE 2: Compact Mani Stone Cairn + Butter Lamp in front of the Circular Prayer Flags
  // =========================================================================
  const cairnAnchor = new THREE.Group();
  cairnAnchor.scale.setScalar(0.82);
  cairnRoot.add(cairnAnchor);

  const cairnShade = new THREE.Mesh(
    new THREE.CircleGeometry(0.68, 22),
    new THREE.MeshBasicMaterial({ color: 0x091016, transparent: true, opacity: 0.16, depthWrite: false })
  );
  cairnShade.rotation.x = -Math.PI / 2;
  cairnShade.position.y = 0.016;
  cairnAnchor.add(cairnShade);

  const cairn = new THREE.Group();
  const makeSlab = (r, sx, sy, sz, seed, light) => {
    const geo = new THREE.SphereGeometry(r, 14, 10);
    const pos = geo.attributes.position;
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i += 1) {
      v.fromBufferAttribute(pos, i);
      const n =
        1 +
        0.12 * Math.sin(v.x * 5.1 + seed) * Math.cos(v.z * 4.6 - seed) +
        0.06 * Math.sin(v.y * 6.3 + seed * 0.7);
      v.multiplyScalar(n);
      pos.setXYZ(i, v.x * sx, v.y * sy, v.z * sz);
    }
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, light ? lightStoneMat : stoneMat);
    m.rotation.y = seededRandom(seed * 17) * Math.PI * 2;
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  };
  const cairnSpecs = [
    [0, 0.07, 0, 0.36, 1.25, 0.42, 1.05, 3, false],
    [0.22, 0.06, 0.16, 0.2, 1.2, 0.5, 1.0, 5, true],
    [-0.24, 0.06, 0.12, 0.19, 1.15, 0.5, 1.1, 7, false],
    [0.02, 0.19, -0.02, 0.27, 1.2, 0.36, 1.0, 9, true],
    [-0.04, 0.29, 0.03, 0.21, 1.25, 0.36, 1.0, 11, false],
    [0.03, 0.37, -0.01, 0.16, 1.2, 0.4, 1.05, 13, true],
    [-0.01, 0.44, 0.01, 0.11, 1.15, 0.45, 1.0, 15, false]
  ];
  for (const [x, y, z, r, sx, sy, sz, seed, light] of cairnSpecs) {
    const s = makeSlab(r, sx, sy, sz, seed, light);
    s.position.set(x, y, z);
    cairn.add(s);
  }
  cairnAnchor.add(cairn);
  tagPick(cairn, "cairn");

  // Stones that visitors have added (persisted count, capped mesh pool)
  const addedStones = [];
  const MAX_ADDED_STONE_MESHES = 22;
  const stoneSlot = (i) => {
    const ring = Math.floor(i / 7);
    const ang = i * 2.399 + ring * 0.6;
    const rad = 0.2 + (i % 3) * 0.05 + ring * 0.035;
    return new THREE.Vector3(Math.cos(ang) * rad, 0.12 + ring * 0.05 + (i % 2) * 0.02, Math.sin(ang) * rad * 0.85);
  };
  const fallingStones = [];
  const spawnAddedStone = (index, animate) => {
    let mesh;
    if (addedStones.length >= MAX_ADDED_STONE_MESHES) {
      mesh = addedStones.shift();
    } else {
      const seed = 40 + index * 3;
      mesh = makeSlab(0.06 + seededRandom(seed) * 0.025, 1.3, 0.5, 1.05, seed, index % 2 === 0);
      cairn.add(mesh);
      tagPick(mesh, "cairn");
    }
    const slot = stoneSlot(index % 30);
    mesh.position.copy(slot);
    mesh.userData.restY = slot.y;
    addedStones.push(mesh);
    if (animate) {
      mesh.position.y = slot.y + 0.75;
      fallingStones.push({ mesh, t: 0, from: slot.y + 0.75, to: slot.y });
    }
    return mesh;
  };
  for (let i = 0; i < Math.min(shrineState.stones, MAX_ADDED_STONE_MESHES); i += 1) {
    spawnAddedStone(i, false);
  }
  let stoneIndex = shrineState.stones;

  // Windproof butter lamp tucked into the cairn's front niche
  const lamp = new THREE.Group();
  lamp.position.set(0.3, 0.12, 0.3);
  const lampSlab = makeSlab(0.09, 1.3, 0.35, 1.1, 77, true);
  lampSlab.position.y = 0;
  lamp.add(lampSlab);
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.026, 0.04, 14), brassMat);
  cup.position.y = 0.04;
  cup.castShadow = true;
  lamp.add(cup);
  const flameMat = new THREE.MeshBasicMaterial({ color: 0xffc887, transparent: true, opacity: 0.95 });
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.011, 0.045, 10), flameMat);
  flame.position.y = 0.083;
  lamp.add(flame);
  const lampHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTex,
      color: 0xffcf95,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    })
  );
  lampHalo.scale.setScalar(0.22);
  lampHalo.position.y = 0.085;
  lamp.add(lampHalo);
  const lampLight = new THREE.PointLight(0xffb468, 0.95, 4.2, 1.55);
  lampLight.position.y = 0.12;
  lamp.add(lampLight);
  cairnAnchor.add(lamp);
  tagPick(lamp, "lamp");

  // =========================================================================
  // ZONE 3: Tall Row of 6 Interactive Spinning Tibetan Prayer Wheels (加高版藏式转经筒)
  // =========================================================================
  const wheelRack = new THREE.Group();
  wheelRoot.add(wheelRack);

  const wheelShade = new THREE.Mesh(
    new THREE.CircleGeometry(1.04, 24),
    new THREE.MeshBasicMaterial({ color: 0x091016, transparent: true, opacity: 0.14, depthWrite: false })
  );
  wheelShade.rotation.x = -Math.PI / 2;
  wheelShade.scale.set(1.16, 0.46, 1);
  wheelShade.position.y = 0.016;
  wheelRack.add(wheelShade);

  // Taller deep timber frame with rain eave roof (~1.73m tall; drums sit at chest/hand height y=1.18m)
  const rackHalfW = 0.88;
  const rackPostH = 1.58;
  const tibetanFriezeMat = new THREE.MeshStandardMaterial({
    color: 0x6a2e27,
    roughness: 0.86,
    metalness: 0.04
  });

  for (const px of [-rackHalfW, rackHalfW]) {
    const dy = groundDeltaFor(wheelRoot, px, 0);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.18), stoneMat);
    foot.position.set(px, dy + 0.035, 0);
    wheelRack.add(foot);
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.074, rackPostH, 0.074), darkWoodMat);
    post.position.set(px, dy + rackPostH * 0.5 + 0.04, 0);
    post.castShadow = true;
    wheelRack.add(post);
  }
  const lowTie = new THREE.Mesh(new THREE.BoxGeometry(rackHalfW * 2 + 0.04, 0.05, 0.06), darkWoodMat);
  lowTie.position.set(0, 0.34, 0);
  wheelRack.add(lowTie);

  const lowerRail = new THREE.Mesh(new THREE.BoxGeometry(rackHalfW * 2 + 0.08, 0.072, 0.14), darkWoodMat);
  lowerRail.position.set(0, 0.88, 0);
  lowerRail.castShadow = true;
  wheelRack.add(lowerRail);

  const upperRail = new THREE.Mesh(new THREE.BoxGeometry(rackHalfW * 2 + 0.1, 0.072, 0.14), darkWoodMat);
  upperRail.position.set(0, 1.48, 0);
  upperRail.castShadow = true;
  wheelRack.add(upperRail);

  const friezeBar = new THREE.Mesh(new THREE.BoxGeometry(rackHalfW * 2 + 0.14, 0.06, 0.155), tibetanFriezeMat);
  friezeBar.position.set(0, 1.56, 0);
  wheelRack.add(friezeBar);

  // Sloped timber rain eave roof (front & back roof planks + ridge beam)
  const eaveW = rackHalfW * 2 + 0.38;
  const eavePlankGeo = new THREE.BoxGeometry(eaveW, 0.032, 0.34);
  const frontEave = new THREE.Mesh(eavePlankGeo, darkWoodMat);
  frontEave.position.set(0, 1.665, 0.145);
  frontEave.rotation.x = 0.32;
  frontEave.castShadow = true;
  wheelRack.add(frontEave);

  const backEave = new THREE.Mesh(eavePlankGeo, darkWoodMat);
  backEave.position.set(0, 1.665, -0.145);
  backEave.rotation.x = -0.32;
  backEave.castShadow = true;
  wheelRack.add(backEave);

  const ridgeBeam = new THREE.Mesh(new THREE.BoxGeometry(eaveW + 0.04, 0.046, 0.062), warmWoodMat);
  ridgeBeam.position.set(0, 1.725, 0);
  wheelRack.add(ridgeBeam);

  // 6 antique bronze/gilt spinning prayer wheel cylinders (aligned with standing bent-arm height y=1.18m)
  const prayerWheelTex = makePrayerWheelTexture();
  const WHEEL_COUNT = 6;
  const wheelDrumGeo = new THREE.CylinderGeometry(0.088, 0.088, 0.42, 18);
  const wheelCapTopGeo = new THREE.CylinderGeometry(0.062, 0.095, 0.042, 16);
  const wheelCapBotGeo = new THREE.CylinderGeometry(0.095, 0.062, 0.042, 16);
  const wheelSpindleGeo = new THREE.CylinderGeometry(0.01, 0.01, 0.58, 8);
  const wheelHitGeo = new THREE.CylinderGeometry(0.125, 0.125, 0.54, 10);
  const wheelHitMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });
  const prayerWheels = [];
  const wheelWaveQueue = [];
  const wheelStepX = 0.265;
  const wheelStartX = -((WHEEL_COUNT - 1) * wheelStepX) * 0.5;

  for (let i = 0; i < WHEEL_COUNT; i += 1) {
    const wx = wheelStartX + i * wheelStepX;
    const pivot = new THREE.Group();
    pivot.position.set(wx, 1.18, 0);
    pivot.rotation.y = seededRandom(i * 41 + 9) * Math.PI * 2;

    const drumMat = new THREE.MeshStandardMaterial({
      map: prayerWheelTex,
      color: 0xf2d79c,
      roughness: 0.36,
      metalness: 0.72,
      emissive: 0x3b2408,
      emissiveIntensity: 0.1
    });

    const spindle = new THREE.Mesh(wheelSpindleGeo, stupaDarkBronzeMat);
    pivot.add(spindle);

    const drum = new THREE.Mesh(wheelDrumGeo, drumMat);
    drum.castShadow = true;
    pivot.add(drum);

    const topCap = new THREE.Mesh(wheelCapTopGeo, stupaGoldMat);
    topCap.position.y = 0.228;
    pivot.add(topCap);

    const botCap = new THREE.Mesh(wheelCapBotGeo, stupaGoldMat);
    botCap.position.y = -0.228;
    pivot.add(botCap);

    const topRim = new THREE.Mesh(new THREE.TorusGeometry(0.092, 0.007, 6, 18), stupaGoldMat);
    topRim.rotation.x = Math.PI / 2;
    topRim.position.y = 0.208;
    pivot.add(topRim);

    const botRim = topRim.clone();
    botRim.position.y = -0.208;
    pivot.add(botRim);

    // Generous invisible touch/swipe hit cylinder for effortless mobile & desktop spinning
    const hitMesh = new THREE.Mesh(wheelHitGeo, wheelHitMat);
    hitMesh.userData.shrineKind = "wheel";
    hitMesh.userData.wheelIndex = i;
    pivot.add(hitMesh);

    wheelRack.add(pivot);
    tagPick(pivot, "wheel", { wheelIndex: i });
    wheelPickables.push(hitMesh, drum);
    prayerWheels.push({ pivot, drumMat, speed: 0, phase: i * 0.7 });
  }

  // Rack-wide invisible swipe hit-box so dragging/swiping anywhere across the timber rack spins wheels smoothly
  const rackHitBox = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.84, 0.42), wheelHitMat);
  rackHitBox.position.set(0, 1.18, 0);
  rackHitBox.userData.shrineKind = "wheel";
  rackHitBox.userData.wheelRackBox = true;
  wheelRack.add(rackHitBox);
  wheelPickables.push(rackHitBox);
  pickables.push(rackHitBox);

  const wheelIndexFromWorldPoint = (worldPt) => {
    const localPt = wheelRack.worldToLocal(worldPt.clone());
    return clamp(Math.round((localPt.x - wheelStartX) / wheelStepX), 0, WHEEL_COUNT - 1);
  };

  // =========================================================================
  // ZONE B: Independent Postcard Wind-Rope Zone (4.5–6.5m away from Stupa & Canopy)
  // =========================================================================
  const ropeShade = new THREE.Mesh(
    new THREE.CircleGeometry(1.25, 24),
    new THREE.MeshBasicMaterial({ color: 0x091016, transparent: true, opacity: 0.13, depthWrite: false })
  );
  ropeShade.rotation.x = -Math.PI / 2;
  ropeShade.scale.set(1.25, 0.42, 1);
  ropeShade.position.set(0, 0.017, 0);
  ropeRoot.add(ropeShade);

  const postH = 1.62;
  const postX = 1.05;
  const postZ = 0;
  const ropeYs = [1.46, 1.1];
  const ropeSag = [0.08, 0.065];
  const posts = new THREE.Group();
  for (const px of [-postX, postX]) {
    const dy = groundDeltaFor(ropeRoot, px, postZ);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.05, postH, 9), darkWoodMat);
    post.position.set(px, dy + postH / 2 - 0.02, postZ);
    post.rotation.z = px > 0 ? -0.025 : 0.03;
    post.castShadow = true;
    posts.add(post);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.03, 9), darkWoodMat);
    cap.position.set(px, dy + postH - 0.02, postZ);
    posts.add(cap);
  }
  ropeRoot.add(posts);
  tagPick(posts, "rope");

  const ropePoint = (ropeIdx, u) => {
    const x = -postX + 0.05 + u * (postX * 2 - 0.1);
    const y = ropeYs[ropeIdx] - Math.sin(u * Math.PI) * ropeSag[ropeIdx];
    return new THREE.Vector3(x, y, postZ + 0.01);
  };
  const ropes = new THREE.Group();
  for (let r = 0; r < ropeYs.length; r += 1) {
    const pts = [];
    for (let i = 0; i <= 14; i += 1) pts.push(ropePoint(r, i / 14));
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 18, 0.0065, 5, false),
      ropeMat
    );
    ropes.add(tube);
  }
  ropeRoot.add(ropes);
  tagPick(ropes, "rope");

  // Small bronze bell hanging from the upper rope near the right post
  const bellPivot = new THREE.Group();
  bellPivot.position.copy(ropePoint(0, 0.97));
  const bellCord = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.07, 5), ropeMat);
  bellCord.position.y = -0.035;
  bellPivot.add(bellCord);
  const bell = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.034, 0.055, 14, 1, true), brassMat);
  bell.material = brassMat;
  bell.position.y = -0.095;
  bell.castShadow = true;
  bellPivot.add(bell);
  const bellCap = new THREE.Mesh(new THREE.SphereGeometry(0.015, 10, 8), brassMat);
  bellCap.position.y = -0.068;
  bellPivot.add(bellCap);
  ropeRoot.add(bellPivot);
  tagPick(bellPivot, "rope");
  let bellSwing = 0;

  // Card slots: 7 per rope, 14 total. Clip + swinging card on a pivot.
  const SLOT_COUNT = 14;
  const SLOT_ORDER = [3, 10, 1, 8, 5, 12, 0, 7, 2, 9, 4, 11, 6, 13];
  const cardGeo = new THREE.PlaneGeometry(0.13, 0.091);
  cardGeo.translate(0, -0.052, 0);
  const clipGeo = new THREE.BoxGeometry(0.014, 0.03, 0.012);
  const slots = [];
  for (let i = 0; i < SLOT_COUNT; i += 1) {
    const ropeIdx = i < 7 ? 0 : 1;
    const local = i % 7;
    const u = (local + 0.5) / 7 + (ropeIdx ? 0.035 : -0.02);
    const anchor = ropePoint(ropeIdx, u);
    const pivot = new THREE.Group();
    pivot.position.copy(anchor);
    const clip = new THREE.Mesh(clipGeo, warmWoodMat);
    clip.position.y = -0.008;
    pivot.add(clip);
    clip.userData.shrineKind = "rope";
    pickables.push(clip);
    const mat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.92,
      metalness: 0,
      side: THREE.DoubleSide,
      emissive: 0x2b241c,
      emissiveIntensity: 0.6
    });
    const mesh = new THREE.Mesh(cardGeo, mat);
    mesh.castShadow = true;
    mesh.visible = false;
    mesh.userData.shrineKind = "card";
    mesh.userData.slotIndex = i;
    pivot.add(mesh);
    pickables.push(mesh);
    ropeRoot.add(pivot);
    slots.push({ pivot, mesh, mat, card: null, phase: i * 0.83, boost: 0 });
  }

  const ownCards = () => shrineState.cards;
  const refreshCards = () => {
    const own = ownCards();
    const ambient = getShrineAmbientCards();
    const ambientCount = Math.max(0, Math.min(ambient.length, SLOT_COUNT - 3 - own.length));
    const assignment = new Array(SLOT_COUNT).fill(null);
    let cursor = 0;
    for (const card of own) {
      if (cursor >= SLOT_COUNT) break;
      assignment[SLOT_ORDER[cursor]] = card;
      cursor += 1;
    }
    for (let a = 0; a < ambientCount && cursor < SLOT_COUNT; a += 1) {
      assignment[SLOT_ORDER[cursor]] = ambient[a];
      cursor += 1;
    }
    slots.forEach((slot, idx) => {
      const card = assignment[idx];
      const sameCard = slot.card && card && slot.card.id === card.id && slot.card.text === card.text;
      if (sameCard) return;
      if (slot.mat.map) {
        slot.mat.map.dispose();
        slot.mat.map = null;
      }
      slot.card = card;
      if (card) {
        slot.mat.map = makeShrineCardTexture(card);
        slot.mat.needsUpdate = true;
        slot.mesh.visible = true;
      } else {
        slot.mesh.visible = false;
      }
    });
  };
  refreshCards();

  // Collisions: smooth circular obstacle around stupa for clockwise kora, plus cairn, prayer wheels & rope posts
  stupaRoot.updateMatrixWorld(true);
  wheelRoot.updateMatrixWorld(true);
  cairnRoot.updateMatrixWorld(true);
  ropeRoot.updateMatrixWorld(true);
  const regObj = (obj, lx, lz, radius) => {
    const wp = obj.localToWorld(new THREE.Vector3(lx, 0, lz));
    registerObstacle(wp.x, wp.z, radius);
  };
  regObj(stupaRoot, 0, 0, 1.12); // Tibetan white stupa (wide 360° clockwise kora clearance)
  regObj(cairnRoot, 0, 0, 0.42); // Compact mani stone cairn & lamp before circular prayer flags
  regObj(wheelRack, -0.5, 0, 0.36); // Tall prayer wheel rack left half
  regObj(wheelRack, 0.5, 0, 0.36); // Tall prayer wheel rack right half
  regObj(ropeRoot, -postX, postZ, 0.14); // Postcard rope left post
  regObj(ropeRoot, postX, postZ, 0.14); // Postcard rope right post
  regObj(ropeRoot, 0, postZ, 0.16); // Postcard rope center

  const stupaWorld = stupaRoot.localToWorld(new THREE.Vector3(0, 0, 0));
  const prayerCenter = stupaRoot.localToWorld(new THREE.Vector3(0, 0, 1.35));
  const cairnCenter = cairnRoot.localToWorld(new THREE.Vector3(0, 0, 0.35));
  const wheelCenter = wheelRack.localToWorld(new THREE.Vector3(0, 0, 0.48));
  const ropeCenter = ropeRoot.localToWorld(new THREE.Vector3(0, 0, 0.35));
  const promptAnchors = {
    prayer: stupaRoot.localToWorld(new THREE.Vector3(1.12, 1.48, 0.55)),
    wheel: wheelRoot.localToWorld(new THREE.Vector3(0, 2.02, 0.22)),
    cairn: cairnRoot.localToWorld(new THREE.Vector3(0, 0.96, 0)),
    rope: ropeRoot.localToWorld(new THREE.Vector3(0, 1.88, 0))
  };
  const stupaLampWorld = () => stupaLamp.localToWorld(new THREE.Vector3(0, 0.1, 0));
  const lampWorld = () => lamp.localToWorld(new THREE.Vector3(0, 0.1, 0));

  // --- Rising remembrance glows (rises from the White Stupa lamp) ---------
  const glows = [];
  const glowMatBase = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0xfff0d6,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  const releaseGlow = (strength = 1, fromCairn = false) => {
    const sprite = new THREE.Sprite(glowMatBase.clone());
    const start = fromCairn ? lampWorld() : stupaLampWorld();
    sprite.position.copy(start);
    sprite.scale.setScalar(0.08);
    scene.add(sprite);
    const lateralJitter = (Math.random() - 0.5) * 3.2;
    const drift = new THREE.Vector3(
      flatDirection.x * 14 + flatDirection.z * lateralJitter,
      8.5 + Math.random() * 2.5,
      flatDirection.z * 14 - flatDirection.x * lateralJitter
    );
    glows.push({ sprite, start, drift, t: 0, dur: 12 + Math.random() * 2, strength, phase: Math.random() * 6 });
  };

  const ringBell = (strength = 1) => {
    bellSwing = Math.max(bellSwing, 0.55 * strength);
    for (const slot of slots) slot.boost = Math.max(slot.boost, 0.6 * strength);
  };

  const spinWheel = (index, impulse = 5.6, withNeighbors = false) => {
    const idx = Math.floor(Number(index));
    if (idx < 0 || idx >= prayerWheels.length) return false;
    const w = prayerWheels[idx];
    w.speed = Math.min(11.8, Math.max(w.speed + impulse * 0.65, impulse));
    if (withNeighbors) {
      if (idx > 0) prayerWheels[idx - 1].speed = Math.min(11.8, prayerWheels[idx - 1].speed + impulse * 0.22);
      if (idx + 1 < prayerWheels.length) {
        prayerWheels[idx + 1].speed = Math.min(11.8, prayerWheels[idx + 1].speed + impulse * 0.22);
      }
    }
    return true;
  };

  const spinAllWheels = (strength = 1) => {
    const s = clamp(Number(strength) || 1, 0.35, 1.4);
    for (let i = 0; i < prayerWheels.length; i += 1) {
      wheelWaveQueue.push({
        index: i,
        delay: i * 0.082,
        impulse: (5.6 + seededRandom(i * 19 + 3) * 1.1) * s
      });
    }
  };

  let sustainedWheelSpin = false;
  const setSustainedWheelSpin = (active) => {
    sustainedWheelSpin = Boolean(active);
    if (sustainedWheelSpin) spinAllWheels(0.92);
  };

  const isWheelSpinning = () =>
    sustainedWheelSpin || wheelWaveQueue.length > 0 || prayerWheels.some((w) => w.speed > 0.02);

  const addStone = (persist = true) => {
    spawnAddedStone(stoneIndex, true);
    stoneIndex += 1;
    if (persist) {
      shrineState.stones = Math.min(999, shrineState.stones + 1);
      saveShrineState(shrineState);
    }
  };

  const hangCard = (cat, text) => {
    if (shrineState.cards.length >= SHRINE_MAX_OWN_CARDS) return null;
    const weatherText = (weatherElement?.textContent || "").split("·")[0].trim();
    const card = {
      id: `own-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      cat,
      text,
      at: Date.now(),
      weather: weatherText
    };
    shrineState.cards.unshift(card);
    saveShrineState(shrineState);
    refreshCards();
    ringBell(1);
    return card;
  };

  const removeCard = (id) => {
    const before = shrineState.cards.length;
    shrineState.cards = shrineState.cards.filter((c) => c.id !== id);
    if (shrineState.cards.length !== before) {
      saveShrineState(shrineState);
      refreshCards();
      return true;
    }
    return false;
  };

  const remoteRitual = (action) => {
    if (action === "stone") addStone(false);
    else if (action === "glow") releaseGlow(0.75);
    else if (action === "card") ringBell(0.7);
    else if (action === "wheel") spinAllWheels(0.72);
  };

  let lastElapsed = -1;
  const update = (elapsed) => {
    const dt = lastElapsed < 0 ? 0.016 : Math.min(0.1, Math.max(0, elapsed - lastElapsed));
    lastElapsed = elapsed;
    const nightStrength = skyMaterial.uniforms.night.value || 0;

    // Lamp flames breathing in the wind (both mani cairn lamp & white stupa step lamp)
    const flick = Math.sin(elapsed * 9.3) * 0.08 + Math.sin(elapsed * 23.7) * 0.05 + Math.sin(elapsed * 3.1) * 0.06;
    flame.scale.set(1 + flick * 0.4, 1 + flick, 1 + flick * 0.4);
    flame.rotation.z = Math.sin(elapsed * 2.2) * 0.12;
    lampLight.intensity = (0.55 + nightStrength * 0.78) * (1 + flick * 0.5);
    lampHalo.material.opacity = 0.32 + nightStrength * 0.4 + flick * 0.12;
    stupaFlame.scale.set(1 + flick * 0.4, 1 + flick, 1 + flick * 0.4);
    stupaFlame.rotation.z = -Math.sin(elapsed * 2.4 + 0.8) * 0.11;
    stupaLampLight.intensity = (0.52 + nightStrength * 0.82) * (1 + flick * 0.45);
    stupaHalo.material.opacity = 0.32 + nightStrength * 0.42 + flick * 0.12;

    // Cascading prayer wheel wave queue
    for (let i = wheelWaveQueue.length - 1; i >= 0; i -= 1) {
      const item = wheelWaveQueue[i];
      item.delay -= dt;
      if (item.delay <= 0) {
        spinWheel(item.index, item.impulse, false);
        wheelWaveQueue.splice(i, 1);
      }
    }

    // Prayer wheels clockwise inertial rotation & smooth wooden-axle deceleration
    for (let wi = 0; wi < prayerWheels.length; wi += 1) {
      const w = prayerWheels[wi];
      if (sustainedWheelSpin) {
        const targetSpd = 4.5 + Math.sin(elapsed * 1.4 + w.phase) * 0.45;
        w.speed += (targetSpd - w.speed) * (1 - Math.exp(-dt * 4.5));
      }
      if (w.speed > 0.002) {
        w.pivot.rotation.y -= w.speed * dt; // Clockwise when viewed from above
        if (!sustainedWheelSpin) {
          w.speed *= Math.exp(-dt * 0.58);
          w.speed = Math.max(0, w.speed - dt * 0.18);
        }
        w.drumMat.emissiveIntensity = 0.1 + Math.min(0.16, (w.speed / 8) * 0.16);
      } else if (w.speed !== 0) {
        w.speed = 0;
        w.drumMat.emissiveIntensity = 0.1;
      }
    }

    // Postcards swaying on the hemp rope
    for (const slot of slots) {
      slot.boost = Math.max(0, slot.boost - dt * 0.35);
      const amp = 0.1 + slot.boost * 0.35;
      slot.pivot.rotation.x =
        Math.sin(elapsed * 1.35 + slot.phase) * amp + Math.sin(elapsed * 2.9 + slot.phase * 1.7) * amp * 0.3;
      slot.pivot.rotation.z = Math.sin(elapsed * 1.1 + slot.phase * 0.6) * amp * 0.35;
    }

    // Bell swing
    bellSwing = Math.max(0, bellSwing - dt * 0.28);
    bellPivot.rotation.x = Math.sin(elapsed * 7.5) * bellSwing + Math.sin(elapsed * 1.4) * 0.03;
    bellPivot.rotation.z = Math.cos(elapsed * 6.1) * bellSwing * 0.4;

    // Falling stones settling onto the cairn
    for (let i = fallingStones.length - 1; i >= 0; i -= 1) {
      const f = fallingStones[i];
      f.t += dt / 0.6;
      const k = Math.min(1, f.t);
      const eased = 1 - Math.pow(1 - k, 3);
      const settle = k > 0.82 ? Math.sin((k - 0.82) / 0.18 * Math.PI) * 0.012 : 0;
      f.mesh.position.y = f.from + (f.to - f.from) * eased + settle;
      if (k >= 1) {
        f.mesh.position.y = f.to;
        fallingStones.splice(i, 1);
      }
    }

    // Remembrance glows drifting over the snowline
    for (let i = glows.length - 1; i >= 0; i -= 1) {
      const g = glows[i];
      g.t += dt;
      const k = g.t / g.dur;
      if (k >= 1) {
        scene.remove(g.sprite);
        g.sprite.material.dispose();
        glows.splice(i, 1);
        continue;
      }
      const rise = 1 - Math.pow(1 - k, 1.6);
      g.sprite.position.set(
        g.start.x + g.drift.x * rise + Math.sin(g.t * 0.9 + g.phase) * 0.35 * k,
        g.start.y + g.drift.y * rise,
        g.start.z + g.drift.z * rise + Math.cos(g.t * 0.7 + g.phase) * 0.35 * k
      );
      const fadeIn = Math.min(1, g.t / 1.2);
      const fadeOut = 1 - Math.max(0, (k - 0.62) / 0.38);
      const pulse = 0.88 + Math.sin(g.t * 2.4 + g.phase) * 0.12;
      g.sprite.material.opacity = fadeIn * fadeOut * pulse * (0.55 + nightStrength * 0.45) * g.strength;
      g.sprite.scale.setScalar(0.09 + k * 0.2);
    }
  };

  return {
    pickables,
    wheelPickables,
    center: prayerCenter,
    stupaWorld,
    prayerCenter,
    cairnCenter,
    wheelCenter,
    ropeCenter,
    promptAnchors,
    update,
    addStone,
    releaseGlow,
    ringBell,
    spinWheel,
    spinAllWheels,
    setSustainedWheelSpin,
    isWheelSpinning,
    wheelIndexFromWorldPoint,
    hangCard,
    removeCard,
    remoteRitual,
    slotCard: (idx) => slots[idx]?.card || null,
    ownCardCount: () => shrineState.cards.length,
    refreshCards,
    getDebugInfo: () => {
      stupa.updateMatrixWorld(true);
      const sb = new THREE.Box3().setFromObject(stupa);
      return {
        stupaPos: stupaWorld.toArray(),
        stupaHeight: Number((sb.max.y - sb.min.y).toFixed(3)),
        cairnPos: cairnCenter.toArray(),
        wheelPos: wheelCenter.toArray(),
        ropePos: ropeCenter.toArray(),
        stupaToRopeDist: Number(Math.hypot(stupaWorld.x - ropeCenter.x, stupaWorld.z - ropeCenter.z).toFixed(2)),
        wheelCount: prayerWheels.length,
        wheelSpeeds: prayerWheels.map((w) => Number(w.speed.toFixed(2))),
        wheelAngles: prayerWheels.map((w) => Number(w.pivot.rotation.y.toFixed(3)))
      };
    }
  };
}

function buildMeadowCampground({ flatDirection, lateralDirection, meadowHeight }) {
  meadowObstacles.length = 0;
  meadowSeats.length = 0;
  meadowSeatPickables.length = 0;
  const group = new THREE.Group();
  const baseHeading = Math.atan2(-flatDirection.x, -flatDirection.z);

  const worldPoint = (along, lateral) => {
    const x = avatarWalkOrigin.x + flatDirection.x * along + lateralDirection.x * lateral;
    const z = avatarWalkOrigin.z + flatDirection.z * along + lateralDirection.z * lateral;
    return new THREE.Vector3(x, meadowHeight(x, z), z);
  };

  const registerObstacle = (x, z, radius) => {
    meadowObstacles.push({ x, z, radius });
  };

  const timberTex = makeTimberTexture();
  const tarpTex = makeFabricTexture("#ece3d3", "#d8ccb8");
  const chairFabricTex = makeFabricTexture("#d8cebc", "#c3b7a1");
  const stoneTex = makeAlpineStoneTexture();

  const warmWoodMat = new THREE.MeshStandardMaterial({
    map: timberTex,
    roughness: 0.86,
    metalness: 0.04
  });
  const darkWoodMat = new THREE.MeshStandardMaterial({
    map: timberTex,
    color: 0x6f5542,
    roughness: 0.9,
    metalness: 0.04
  });
  const charcoalMetalMat = new THREE.MeshStandardMaterial({
    color: 0x26292d,
    roughness: 0.56,
    metalness: 0.36
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xb7925b,
    roughness: 0.38,
    metalness: 0.68
  });
  const tarpMat = new THREE.MeshStandardMaterial({
    map: tarpTex,
    roughness: 0.91,
    metalness: 0.02,
    side: THREE.DoubleSide
  });
  const chairClothMat = new THREE.MeshStandardMaterial({
    map: chairFabricTex,
    roughness: 0.92,
    metalness: 0.02,
    side: THREE.DoubleSide
  });
  const ropeMat = new THREE.MeshStandardMaterial({
    color: 0xd9cfc0,
    roughness: 0.95,
    metalness: 0
  });
  const ceramicMat = new THREE.MeshStandardMaterial({
    color: 0xeae4da,
    roughness: 0.42,
    metalness: 0.05
  });
  const kettleMat = new THREE.MeshStandardMaterial({
    color: 0x2a2d31,
    roughness: 0.48,
    metalness: 0.42
  });
  const stoneMat = new THREE.MeshStandardMaterial({
    map: stoneTex,
    roughness: 0.94,
    metalness: 0.02
  });

  const lanterns = [];
  const createCampLantern = () => {
    const lantern = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.078, 0.04, 16), charcoalMetalMat);
    base.position.y = 0.02;
    base.castShadow = true;
    lantern.add(base);

    const glassMat = new THREE.MeshStandardMaterial({
      color: 0xffe4b8,
      emissive: 0xffa852,
      emissiveIntensity: 1.0,
      roughness: 0.25,
      metalness: 0.05,
      transparent: true,
      opacity: 0.9
    });
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.056, 0.13, 16), glassMat);
    glass.position.y = 0.105;
    lantern.add(glass);

    const hood = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.042, 16), brassMat);
    hood.position.y = 0.19;
    hood.castShadow = true;
    lantern.add(hood);

    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.032, 0.035, 12), charcoalMetalMat);
    cap.position.y = 0.215;
    lantern.add(cap);

    const guard = new THREE.Mesh(new THREE.TorusGeometry(0.064, 0.004, 6, 20), brassMat);
    guard.rotation.x = Math.PI / 2;
    guard.position.y = 0.11;
    lantern.add(guard);

    const light = new THREE.PointLight(0xffb566, 1.1, 9.2, 1.55);
    light.position.set(0, 0.14, 0);
    lantern.add(light);

    lanterns.push({ light, glassMat });
    return lantern;
  };

  const createFoldingChair = () => {
    const chair = new THREE.Group();
    const legGeo = new THREE.CylinderGeometry(0.015, 0.014, 0.44, 8);
    // Front legs: slight forward flare at bottom (-Z is front of chair)
    const frontLeft = new THREE.Mesh(legGeo, warmWoodMat);
    frontLeft.position.set(-0.24, 0.21, -0.2);
    frontLeft.rotation.x = 0.12;
    frontLeft.castShadow = true;
    chair.add(frontLeft);

    const frontRight = frontLeft.clone();
    frontRight.position.x = 0.24;
    chair.add(frontRight);

    // Rear lower legs: slight backward flare at bottom (+Z is rear) for camp-chair stability
    const rearLegGeo = new THREE.CylinderGeometry(0.015, 0.014, 0.42, 8);
    const rearLeft = new THREE.Mesh(rearLegGeo, warmWoodMat);
    rearLeft.position.set(-0.24, 0.2, 0.235);
    rearLeft.rotation.x = -0.13;
    rearLeft.castShadow = true;
    chair.add(rearLeft);

    const rearRight = rearLeft.clone();
    rearRight.position.x = 0.24;
    chair.add(rearRight);

    // Backrest upright posts: +rotation.x leans TOP backward toward +Z (~16 deg relaxed lounge angle)
    const backPostGeo = new THREE.CylinderGeometry(0.015, 0.015, 0.48, 8);
    const backLeft = new THREE.Mesh(backPostGeo, warmWoodMat);
    backLeft.position.set(-0.24, 0.61, 0.275);
    backLeft.rotation.x = 0.28;
    backLeft.castShadow = true;
    chair.add(backLeft);

    const backRight = backLeft.clone();
    backRight.position.x = 0.24;
    chair.add(backRight);

    const armGeo = new THREE.BoxGeometry(0.04, 0.022, 0.48);
    for (const sx of [-0.24, 0.24]) {
      const arm = new THREE.Mesh(armGeo, warmWoodMat);
      arm.position.set(sx, 0.56, 0.03);
      arm.castShadow = true;
      chair.add(arm);

      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.18, 8), warmWoodMat);
      post.position.set(sx, 0.48, -0.18);
      chair.add(post);
    }

    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.47, 0.026, 0.44), chairClothMat);
    seat.position.set(0, 0.39, 0.01);
    seat.rotation.x = 0.08;
    seat.castShadow = true;
    seat.receiveShadow = true;
    chair.add(seat);

    const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.34, 0.024), chairClothMat);
    backrest.position.set(0, 0.66, 0.29);
    backrest.rotation.x = 0.28;
    backrest.castShadow = true;
    backrest.receiveShadow = true;
    chair.add(backrest);

    return chair;
  };

  // =========================================================================
  // 1. RIGHT LOUNGE: Tensioned Canvas Canopy + Slatted Tea Table + 2 Chairs
  // =========================================================================
  const loungeOrigin = worldPoint(6.0, 3.8);
  const lounge = new THREE.Group();
  lounge.position.copy(loungeOrigin);
  lounge.rotation.y = baseHeading + 0.3;

  // Soft canopy contact shade on the meadow
  const canopyShade = new THREE.Mesh(
    new THREE.CircleGeometry(2.15, 32),
    new THREE.MeshBasicMaterial({
      color: 0x1a231c,
      transparent: true,
      opacity: 0.11,
      depthWrite: false
    })
  );
  canopyShade.rotation.x = -Math.PI / 2;
  canopyShade.scale.set(1.15, 0.88, 1);
  canopyShade.position.y = 0.02;
  lounge.add(canopyShade);

  // Sculpted catenary camping tarp (animated gentle breeze in update loop)
  const tarpW = 3.7;
  const tarpD = 2.85;
  const tarpGeo = new THREE.PlaneGeometry(tarpW, tarpD, 18, 14);
  tarpGeo.rotateX(-Math.PI / 2);
  const tarpPos = tarpGeo.attributes.position;
  const tarpBaseY = new Float32Array(tarpPos.count);
  const tarpRippleWeight = new Float32Array(tarpPos.count);
  for (let i = 0; i < tarpPos.count; i += 1) {
    const lx = tarpPos.getX(i);
    const lz = tarpPos.getZ(i);
    const nx = lx / (tarpW * 0.5); // -1..1
    const nz = lz / (tarpD * 0.5); // -1..1
    // Authentic ridge-peak A-tarp with soft catenary sag along sides
    const ridgeHeight = 2.42 - 0.08 * (nx * nx);
    const sideDrop = 0.52 * Math.pow(Math.abs(nz), 1.35);
    const wingLift = 0.06 * (nx * nx) * (nz * nz);
    const y = ridgeHeight - sideDrop + wingLift;
    tarpPos.setY(i, y);
    tarpBaseY[i] = y;
    // Pin poles at (-1,0), (+1,0), and 4 corners; ripple strongest along free eaves
    const distCorner = Math.min(
      Math.hypot(Math.abs(nx) - 1, Math.abs(nz) - 1),
      Math.hypot(Math.abs(nx) - 1, nz)
    );
    tarpRippleWeight[i] = clamp(distCorner * 1.15, 0, 1) * (0.25 + 0.75 * Math.abs(nz));
  }
  tarpGeo.computeVertexNormals();
  const tarpMesh = new THREE.Mesh(tarpGeo, tarpMat);
  tarpMesh.castShadow = true;
  tarpMesh.receiveShadow = true;
  lounge.add(tarpMesh);

  // 2 Center ridge poles + 4 corner poles + guy-lines
  const addPole = (px, pz, height, tiltX = 0, tiltZ = 0) => {
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.025, height, 10),
      charcoalMetalMat
    );
    pole.position.set(px, height * 0.5, pz);
    pole.rotation.set(tiltX, 0, tiltZ);
    pole.castShadow = true;
    lounge.add(pole);

    const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.02, 0.06, 10), brassMat);
    tip.position.set(px, height + 0.015, pz);
    lounge.add(tip);
  };
  addPole(-tarpW * 0.5, 0, 2.34);
  addPole(tarpW * 0.5, 0, 2.34);
  const cornerH = 1.92;
  const corners = [
    [-tarpW * 0.5, -tarpD * 0.5],
    [tarpW * 0.5, -tarpD * 0.5],
    [-tarpW * 0.5, tarpD * 0.5],
    [tarpW * 0.5, tarpD * 0.5]
  ];
  for (const [cx, cz] of corners) {
    addPole(cx, cz, cornerH);
    // Guy-line angled out to a ground stake
    const sx = cx * 1.32;
    const sz = cz * 1.32;
    const pTop = new THREE.Vector3(cx, cornerH - 0.04, cz);
    const pBot = new THREE.Vector3(sx, 0.02, sz);
    const len = pTop.distanceTo(pBot);
    const lineMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.004, 0.004, len, 5),
      ropeMat
    );
    lineMesh.position.copy(pTop).add(pBot).multiplyScalar(0.5);
    lineMesh.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      pBot.clone().sub(pTop).normalize()
    );
    lounge.add(lineMesh);
  }

  // Slatted walnut camp tea table
  const table = new THREE.Group();
  const tableH = 0.48;
  for (let s = 0; s < 6; s += 1) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.024, 0.098), warmWoodMat);
    slat.position.set(0, tableH, -0.28 + s * 0.112);
    slat.castShadow = true;
    slat.receiveShadow = true;
    table.add(slat);
  }
  for (const lx of [-0.46, 0.46]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.028, 0.58), darkWoodMat);
    rail.position.set(lx, tableH - 0.024, 0);
    table.add(rail);
    for (const tilt of [-0.44, 0.44]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.56, 8), charcoalMetalMat);
      leg.position.set(lx, tableH * 0.5 - 0.01, 0);
      leg.rotation.x = tilt;
      leg.castShadow = true;
      table.add(leg);
    }
  }
  // Matte black kettle + 2 stoneware tea cups + glowing brass lantern
  const kettle = new THREE.Group();
  const potBody = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.082, 0.135, 16), kettleMat);
  potBody.position.y = 0.068;
  potBody.castShadow = true;
  kettle.add(potBody);
  const potLid = new THREE.Mesh(new THREE.SphereGeometry(0.02, 10, 8), warmWoodMat);
  potLid.position.y = 0.145;
  kettle.add(potLid);
  const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.014, 0.09, 8), kettleMat);
  spout.position.set(0.08, 0.085, 0);
  spout.rotation.z = -0.78;
  kettle.add(spout);
  kettle.position.set(-0.26, tableH + 0.012, -0.04);
  table.add(kettle);

  for (const [cx, cz] of [[-0.04, 0.08], [0.14, -0.07]]) {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.026, 0.058, 14), ceramicMat);
    cup.position.set(cx, tableH + 0.041, cz);
    cup.castShadow = true;
    table.add(cup);
  }
  const tableLantern = createCampLantern();
  tableLantern.position.set(0.34, tableH + 0.012, 0.04);
  table.add(tableLantern);
  lounge.add(table);

  // Two folding camp chairs facing Namcha Barwa across the table
  const chairLeft = createFoldingChair();
  chairLeft.position.set(-0.82, 0, 0.56);
  chairLeft.rotation.y = -0.28;
  lounge.add(chairLeft);

  const chairRight = createFoldingChair();
  chairRight.position.set(0.84, 0, 0.48);
  chairRight.rotation.y = 0.34;
  lounge.add(chairRight);

  group.add(lounge);

  // =========================================================================
  // 2. LEFT VIEWING REST: Weathered Cedar Bench + Side Lantern Stump
  // =========================================================================
  const benchOrigin = worldPoint(4.9, -4.1);
  const benchGroup = new THREE.Group();
  benchGroup.position.copy(benchOrigin);
  benchGroup.rotation.y = baseHeading - 0.28;

  const benchShade = new THREE.Mesh(
    new THREE.CircleGeometry(1.05, 24),
    new THREE.MeshBasicMaterial({
      color: 0x091016,
      transparent: true,
      opacity: 0.18,
      depthWrite: false
    })
  );
  benchShade.rotation.x = -Math.PI / 2;
  benchShade.scale.set(1.25, 0.55, 1);
  benchShade.position.y = 0.018;
  benchGroup.add(benchShade);

  const benchSeat = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.065, 0.44), warmWoodMat);
  benchSeat.position.set(0, 0.415, 0);
  benchSeat.castShadow = true;
  benchSeat.receiveShadow = true;
  benchGroup.add(benchSeat);

  for (const bx of [-0.62, 0.62]) {
    for (const bz of [-0.14, 0.14]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.415, 0.065), darkWoodMat);
      leg.position.set(bx, 0.2075, bz);
      leg.rotation.x = bz > 0 ? -0.14 : 0.14;
      leg.castShadow = true;
      benchGroup.add(leg);
    }
    const cross = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.05, 0.34), darkWoodMat);
    cross.position.set(bx, 0.145, 0);
    benchGroup.add(cross);
  }
  const stretcher = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.048, 0.052), darkWoodMat);
  stretcher.position.set(0, 0.145, 0);
  benchGroup.add(stretcher);

  // Small rustic side timber stump + second warm lantern
  const stump = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 0.38, 12), darkWoodMat);
  stump.position.set(1.12, 0.19, 0.04);
  stump.castShadow = true;
  stump.receiveShadow = true;
  benchGroup.add(stump);
  const benchLantern = createCampLantern();
  benchLantern.position.set(1.12, 0.38, 0.04);
  benchGroup.add(benchLantern);

  group.add(benchGroup);

  // Register snug individual obstacles and 4 real sittable seats (2 canopy chairs + 2 bench seats)
  group.updateMatrixWorld(true);
  const registerLocalObstacle = (obj, lx, lz, radius) => {
    const wp = obj.localToWorld(new THREE.Vector3(lx, 0, lz));
    registerObstacle(wp.x, wp.z, radius);
  };
  registerLocalObstacle(lounge, 0, 0, 0.62); // walnut tea table
  registerLocalObstacle(chairLeft, 0, 0, 0.36);
  registerLocalObstacle(chairRight, 0, 0, 0.36);
  registerLocalObstacle(benchGroup, -0.42, 0, 0.38);
  registerLocalObstacle(benchGroup, 0.42, 0, 0.38);
  registerLocalObstacle(benchGroup, 1.12, 0.04, 0.26); // side lantern stump

  const tagPickable = (rootObj, seatKey) => {
    rootObj.traverse((node) => {
      if (node.isMesh) {
        node.userData.seatKey = seatKey;
        meadowSeatPickables.push(node);
      }
    });
  };
  const registerSeat = ({ id, label, obj, localPos, localExit, heading, seatHeight, hasBackrest }) => {
    const pos = obj.localToWorld(localPos.clone());
    const exit = obj.localToWorld(localExit.clone());
    meadowSeats.push({
      id,
      label,
      x: pos.x,
      z: pos.z,
      exitX: exit.x,
      exitZ: exit.z,
      heading,
      seatHeight,
      hasBackrest
    });
  };

  registerSeat({
    id: "canopy-left",
    label: "天幕左椅",
    obj: chairLeft,
    localPos: new THREE.Vector3(0, 0, 0.03),
    localExit: new THREE.Vector3(-0.56, 0, -0.52),
    heading: lounge.rotation.y + chairLeft.rotation.y,
    seatHeight: 0.405,
    hasBackrest: true
  });
  tagPickable(chairLeft, "canopy-left");

  registerSeat({
    id: "canopy-right",
    label: "天幕右椅",
    obj: chairRight,
    localPos: new THREE.Vector3(0, 0, 0.03),
    localExit: new THREE.Vector3(0.56, 0, -0.52),
    heading: lounge.rotation.y + chairRight.rotation.y,
    seatHeight: 0.405,
    hasBackrest: true
  });
  tagPickable(chairRight, "canopy-right");

  registerSeat({
    id: "bench-left",
    label: "木凳左座",
    obj: benchGroup,
    localPos: new THREE.Vector3(-0.42, 0, 0.0),
    localExit: new THREE.Vector3(-0.42, 0, -0.78),
    heading: benchGroup.rotation.y,
    seatHeight: 0.447,
    hasBackrest: false
  });
  registerSeat({
    id: "bench-right",
    label: "木凳右座",
    obj: benchGroup,
    localPos: new THREE.Vector3(0.42, 0, 0.0),
    localExit: new THREE.Vector3(0.42, 0, -0.78),
    heading: benchGroup.rotation.y,
    seatHeight: 0.447,
    hasBackrest: false
  });
  tagPickable(benchSeat, "bench");

  // =========================================================================
  // 3. NATURAL ALPINE BOULDERS (grounding edges into plateau landscape)
  // =========================================================================
  const boulderSpecs = [
    { along: 6.7, lateral: -5.5, r: 0.62, sx: 1.35, sy: 0.62, sz: 1.05, seed: 11 },
    { along: 6.2, lateral: -6.2, r: 0.36, sx: 1.2, sy: 0.72, sz: 0.9, seed: 23 },
    { along: 7.8, lateral: 6.4, r: 0.58, sx: 1.4, sy: 0.65, sz: 1.1, seed: 37 },
    { along: 7.3, lateral: 5.7, r: 0.3, sx: 1.15, sy: 0.68, sz: 0.95, seed: 49 },
    { along: 1.6, lateral: -5.1, r: 0.44, sx: 1.28, sy: 0.56, sz: 1.0, seed: 61 }
  ];
  for (const b of boulderSpecs) {
    const geo = new THREE.SphereGeometry(b.r, 22, 16);
    const pos = geo.attributes.position;
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i += 1) {
      v.fromBufferAttribute(pos, i);
      const n =
        1 +
        0.14 * Math.sin(v.x * 4.2 + b.seed) * Math.cos(v.z * 3.9 - b.seed) +
        0.08 * Math.sin(v.y * 5.8 + b.seed * 0.7);
      v.multiplyScalar(n);
      pos.setXYZ(i, v.x * b.sx, v.y * b.sy, v.z * b.sz);
    }
    geo.computeVertexNormals();
    const rock = new THREE.Mesh(geo, stoneMat);
    const wp = worldPoint(b.along, b.lateral);
    rock.position.set(wp.x, wp.y + b.r * b.sy * 0.32, wp.z);
    rock.rotation.y = seededRandom(b.seed * 19) * Math.PI * 2;
    rock.castShadow = true;
    rock.receiveShadow = true;
    group.add(rock);
    registerObstacle(wp.x, wp.z, b.r * 0.95);
  }

  // =========================================================================
  // 4. TIBETAN PRAYER FLAGS (Left linear span + Right circular mountain-pass shrine)
  // =========================================================================
  const makePrayerClothTexture = () => {
    const { canvas: c, ctx } = createSafe2DCanvas(128, 128);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, 128, 128);
    // Subtle cotton weave grain
    for (let i = 0; i < 420; i += 1) {
      const x = seededRandom(i * 17 + 3) * 128;
      const y = seededRandom(i * 23 + 9) * 128;
      ctx.fillStyle = i % 2 === 0 ? "rgba(0,0,0,0.035)" : "rgba(255,255,255,0.06)";
      ctx.fillRect(x, y, 8, 1);
    }
    // Delicate faded woodblock prayer border & center medallion motif
    ctx.strokeStyle = "rgba(42, 34, 28, 0.22)";
    ctx.lineWidth = 2;
    ctx.strokeRect(11, 11, 106, 106);
    ctx.lineWidth = 1.2;
    ctx.strokeRect(16, 16, 96, 96);
    ctx.beginPath();
    ctx.arc(64, 46, 16, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(64, 46, 7, 0, Math.PI * 2);
    ctx.stroke();
    // Faded horizontal woodblock script bands
    ctx.fillStyle = "rgba(42, 34, 28, 0.2)";
    for (let row = 0; row < 5; row += 1) {
      const ry = 72 + row * 8;
      for (let seg = 0; seg < 6; seg += 1) {
        const sx = 22 + seg * 14 + seededRandom(row * 19 + seg * 7) * 3;
        const sw = 7 + seededRandom(row * 31 + seg * 11) * 5;
        ctx.fillRect(sx, ry, sw, 2.2);
      }
    }
    return canvasToSafeTexture(c, {
      colorSpace: THREE.SRGBColorSpace,
      anisotropy: 4,
      generateMipmaps: true
    });
  };

  const flagPalette = [0x5d7fa1, 0xe8e2d5, 0xa8554a, 0x587c60, 0xd0a756];
  const prayerClothTex = makePrayerClothTexture();
  const flagMaterials = flagPalette.map(
    (hex) =>
      new THREE.MeshStandardMaterial({
        color: hex,
        map: prayerClothTex,
        roughness: 0.93,
        metalness: 0,
        side: THREE.DoubleSide
      })
  );
  const prayerFlags = [];

  // 4A. Distant-left linear prayer flag span
  const flagA = worldPoint(9.1, -6.7);
  const flagB = worldPoint(8.8, -3.7);
  const flagPoleH = 2.25;
  for (const fp of [flagA, flagB]) {
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.028, 0.036, flagPoleH, 8),
      darkWoodMat
    );
    pole.position.set(fp.x, fp.y + flagPoleH * 0.5, fp.z);
    pole.castShadow = true;
    group.add(pole);
  }
  const flagTopA = new THREE.Vector3(flagA.x, flagA.y + flagPoleH - 0.08, flagA.z);
  const flagTopB = new THREE.Vector3(flagB.x, flagB.y + flagPoleH - 0.08, flagB.z);
  const flagCordPts = [];
  for (let i = 0; i <= 16; i += 1) {
    const t = i / 16;
    const pt = new THREE.Vector3().lerpVectors(flagTopA, flagTopB, t);
    pt.y -= Math.sin(t * Math.PI) * 0.24;
    flagCordPts.push(pt);
  }
  const flagCord = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(flagCordPts), 20, 0.005, 5, false),
    ropeMat
  );
  group.add(flagCord);

  const flagSpanDir = flagTopB.clone().sub(flagTopA).setY(0).normalize();
  const flagYaw = Math.atan2(flagSpanDir.x, flagSpanDir.z);
  const linearFlagGeo = new THREE.PlaneGeometry(0.21, 0.26, 1, 1);
  linearFlagGeo.translate(0, -0.13, 0);
  const flagCount = 11;
  for (let i = 0; i < flagCount; i += 1) {
    const t = (i + 0.7) / (flagCount + 0.4);
    const anchor = new THREE.Vector3().lerpVectors(flagTopA, flagTopB, t);
    anchor.y -= Math.sin(t * Math.PI) * 0.24;
    const pivot = new THREE.Group();
    pivot.position.copy(anchor);
    pivot.rotation.y = flagYaw;

    const fMesh = new THREE.Mesh(linearFlagGeo, flagMaterials[i % flagMaterials.length]);
    fMesh.rotation.y = Math.PI / 2;
    fMesh.castShadow = true;
    pivot.add(fMesh);
    group.add(pivot);
    prayerFlags.push({ pivot, phase: i * 0.65, baseAngle: 0.24 });
  }

  // 4B. Right-side Circular Tibetan Prayer Flag Shrine (圆形经幡阵 + 玛尼石底座)
  const circleOrigin = worldPoint(6.0, 15.2);
  const circleGroup = new THREE.Group();
  circleGroup.position.copy(circleOrigin);

  // Soft circular ground shade anchoring the shrine into the plateau meadow
  const shrineShade = new THREE.Mesh(
    new THREE.CircleGeometry(2.35, 32),
    new THREE.MeshBasicMaterial({
      color: 0x091016,
      transparent: true,
      opacity: 0.14,
      depthWrite: false
    })
  );
  shrineShade.rotation.x = -Math.PI / 2;
  shrineShade.position.y = 0.018;
  circleGroup.add(shrineShade);

  // Layered Mani Stone Cairn Base (玛尼石堆底座)
  const maniLightStoneMat = new THREE.MeshStandardMaterial({
    map: stoneTex,
    color: 0xd8d1c5,
    roughness: 0.92,
    metalness: 0.02
  });
  const addCairnStone = (lx, ly, lz, r, sx, sy, sz, seed, light = false) => {
    const geo = new THREE.SphereGeometry(r, 16, 12);
    const pos = geo.attributes.position;
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i += 1) {
      v.fromBufferAttribute(pos, i);
      const n =
        1 +
        0.13 * Math.sin(v.x * 4.8 + seed) * Math.cos(v.z * 4.3 - seed) +
        0.07 * Math.sin(v.y * 5.2 + seed * 0.8);
      v.multiplyScalar(n);
      pos.setXYZ(i, v.x * sx, v.y * sy, v.z * sz);
    }
    geo.computeVertexNormals();
    const stone = new THREE.Mesh(geo, light ? maniLightStoneMat : stoneMat);
    stone.position.set(lx, ly, lz);
    stone.rotation.y = seededRandom(seed * 13) * Math.PI * 2;
    stone.castShadow = true;
    stone.receiveShadow = true;
    circleGroup.add(stone);
  };
  // Base ring of 7 alpine boulders
  for (let s = 0; s < 7; s += 1) {
    const ang = (s / 7) * Math.PI * 2 + 0.2;
    const dist = 0.44 + seededRandom(s * 29 + 5) * 0.16;
    const r = 0.23 + seededRandom(s * 17 + 11) * 0.08;
    addCairnStone(
      Math.cos(ang) * dist,
      r * 0.42,
      Math.sin(ang) * dist,
      r,
      1.28,
      0.66,
      1.06,
      s * 19 + 7,
      s % 3 === 1
    );
  }
  // Upper Mani stone mound tier around pole foot
  for (let s = 0; s < 5; s += 1) {
    const ang = (s / 5) * Math.PI * 2 + 0.55;
    const dist = 0.2 + seededRandom(s * 31 + 3) * 0.1;
    const r = 0.17 + seededRandom(s * 13 + 17) * 0.05;
    addCairnStone(
      Math.cos(ang) * dist,
      0.24 + r * 0.42,
      Math.sin(ang) * dist,
      r,
      1.22,
      0.56,
      1.02,
      s * 23 + 41,
      s % 2 === 0
    );
  }

  // Tall Center Timber Pole (中心大经杆 + 哈达布圈 + 鎏金宝顶)
  const centerPoleH = 3.92;
  const centerPole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.056, centerPoleH, 12),
    darkWoodMat
  );
  centerPole.position.y = centerPoleH * 0.5;
  centerPole.castShadow = true;
  circleGroup.add(centerPole);

  // Traditional white cloth wrap collar + brass tie rings near top
  const khataWrap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.044, 0.048, 0.22, 12),
    flagMaterials[1]
  );
  khataWrap.position.y = 3.44;
  circleGroup.add(khataWrap);

  for (const ry of [3.56, 3.31]) {
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.008, 8, 18), brassMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = ry;
    circleGroup.add(collar);
  }

  // Ornamental Himalayan brass finial (宝顶)
  const finialBase = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.04, 0.06, 14), brassMat);
  finialBase.position.y = centerPoleH + 0.03;
  circleGroup.add(finialBase);
  const finialOrb = new THREE.Mesh(new THREE.SphereGeometry(0.068, 16, 12), brassMat);
  finialOrb.position.y = centerPoleH + 0.11;
  finialOrb.castShadow = true;
  circleGroup.add(finialOrb);
  const finialSpire = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.2, 12), brassMat);
  finialSpire.position.y = centerPoleH + 0.25;
  circleGroup.add(finialSpire);

  group.add(circleGroup);

  // 8 Perimeter Timber Anchor Posts arranged in a clean circle around the center pole
  const ringRadius = 2.08;
  const spokeCount = 8;
  const postHeight = 1.06;
  const poleTieWorld = new THREE.Vector3(circleOrigin.x, circleOrigin.y + 3.55, circleOrigin.z);
  const postTopWorlds = [];
  const midRingWorlds = [];

  for (let k = 0; k < spokeCount; k += 1) {
    const ang = (k / spokeCount) * Math.PI * 2 + 0.22;
    const px = circleOrigin.x + Math.cos(ang) * ringRadius;
    const pz = circleOrigin.z + Math.sin(ang) * ringRadius;
    const py = meadowHeight(px, pz);

    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.03, postHeight, 8),
      darkWoodMat
    );
    post.position.set(px, py + postHeight * 0.5 - 0.02, pz);
    post.castShadow = true;
    group.add(post);

    const capRing = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.005, 6, 12), brassMat);
    capRing.rotation.x = Math.PI / 2;
    capRing.position.set(px, py + postHeight - 0.06, pz);
    group.add(capRing);

    const topPt = new THREE.Vector3(px, py + postHeight - 0.06, pz);
    postTopWorlds.push(topPt);

    // Mid-height circular halo anchor halfway down each spoke
    const midPt = new THREE.Vector3().lerpVectors(poleTieWorld, topPt, 0.5);
    midPt.y -= 0.18;
    midRingWorlds.push(midPt);
  }

  const circleFlagGeo = new THREE.PlaneGeometry(0.185, 0.225, 1, 1);
  circleFlagGeo.translate(0, -0.112, 0);
  const haloFlagGeo = new THREE.PlaneGeometry(0.155, 0.19, 1, 1);
  haloFlagGeo.translate(0, -0.095, 0);

  const addPrayerSpan = (startPt, endPt, sag, count, geo, colorOffset, phaseOffset, baseAngle = 0.22) => {
    const pts = [];
    for (let i = 0; i <= 10; i += 1) {
      const t = i / 10;
      const pt = new THREE.Vector3().lerpVectors(startPt, endPt, t);
      pt.y -= Math.sin(t * Math.PI) * sag;
      pts.push(pt);
    }
    const cord = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, 0.004, 4, false),
      ropeMat
    );
    group.add(cord);

    const spanDir = endPt.clone().sub(startPt).setY(0);
    const spanYaw = spanDir.lengthSq() > 1e-6 ? Math.atan2(spanDir.x, spanDir.z) : 0;
    for (let i = 0; i < count; i += 1) {
      const t = (i + 0.62) / (count + 0.24);
      const anchor = new THREE.Vector3().lerpVectors(startPt, endPt, t);
      anchor.y -= Math.sin(t * Math.PI) * sag;
      const pivot = new THREE.Group();
      pivot.position.copy(anchor);
      pivot.rotation.y = spanYaw;

      const fMesh = new THREE.Mesh(
        geo,
        flagMaterials[(colorOffset + i) % flagMaterials.length]
      );
      fMesh.rotation.y = Math.PI / 2;
      fMesh.castShadow = true;
      pivot.add(fMesh);
      group.add(pivot);
      prayerFlags.push({ pivot, phase: phaseOffset + i * 0.52, baseAngle });
    }
  };

  // 8 Radiating Conical Spokes (center pole apex -> 8 perimeter wooden stakes)
  for (let k = 0; k < spokeCount; k += 1) {
    const endPt = postTopWorlds[k];
    const radialDir = endPt.clone().sub(poleTieWorld).setY(0).normalize();
    const startPt = poleTieWorld.clone().addScaledVector(radialDir, 0.055);
    addPrayerSpan(startPt, endPt, 0.18, 7, circleFlagGeo, k * 2, k * 0.9, 0.2);
  }

  // Outer Circular Perimeter Ring + Mid-Upper Circular Halo Ring (unmistakable 360° circle!)
  for (let k = 0; k < spokeCount; k += 1) {
    const nextK = (k + 1) % spokeCount;
    addPrayerSpan(
      postTopWorlds[k],
      postTopWorlds[nextK],
      0.065,
      4,
      circleFlagGeo,
      k * 4,
      k * 1.15 + 0.4,
      0.24
    );
    addPrayerSpan(
      midRingWorlds[k],
      midRingWorlds[nextK],
      0.045,
      2,
      haloFlagGeo,
      k * 2 + 1,
      k * 0.85 + 2.1,
      0.26
    );
  }

  // Smooth circular collision around the shrine so visitors can walk a kora around it cleanly
  registerObstacle(circleOrigin.x, circleOrigin.z, ringRadius + 0.08);

  // =========================================================================
  // 5. ALPINE GRASS TUFTS & GESANG WILDFLOWERS (3-plane crossed botanical cards)
  // =========================================================================
  const createCrossedTuftGeometry = (width, height, planes = 3) => {
    const positions = [];
    const normals = [];
    const uvs = [];
    const indices = [];
    const hw = width * 0.5;
    const y0 = -0.025;
    const y1 = height - 0.025;
    for (let p = 0; p < planes; p += 1) {
      const angle = (p / planes) * Math.PI;
      const c = Math.cos(angle);
      const s = Math.sin(angle);
      const base = p * 4;
      positions.push(
        -hw * c, y0, -hw * s,
        hw * c, y0, hw * s,
        hw * c, y1, hw * s,
        -hw * c, y1, -hw * s
      );
      // Upward normals prevent dark X-card seams so tufts blend seamlessly into the meadow
      normals.push(0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0);
      uvs.push(0, 0, 1, 0, 1, 1, 0, 1);
      indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    return geo;
  };

  const createMeadowTuftTexture = (flowerColors = null, seedOffset = 0) => {
    const { canvas, ctx } = createSafe2DCanvas(256, 256);
    ctx.clearRect(0, 0, 256, 256);

    // Paint 16 slender curved plateau grass blades fanning outward from ground base
    const bladeCount = flowerColors ? 14 : 18;
    for (let b = 0; b < bladeCount; b += 1) {
      const frac = b / (bladeCount - 1);
      const baseX = 76 + frac * 104 + (seededRandom(b * 13 + seedOffset + 7) - 0.5) * 14;
      const lean = (frac - 0.5) * 118 + (seededRandom(b * 19 + seedOffset + 3) - 0.5) * 34;
      const tipX = clamp(baseX + lean, 14, 242);
      const tipY = 82 + seededRandom(b * 29 + seedOffset + 11) * 92;
      const ctrlX = baseX + lean * 0.42;
      const ctrlY = 256 - (256 - tipY) * 0.62;
      const halfW = 3.2 + seededRandom(b * 37 + seedOffset + 5) * 2.4;

      const grad = ctx.createLinearGradient(baseX, 256, tipX, tipY);
      grad.addColorStop(0, "#2f3d23");
      grad.addColorStop(0.55, "#4c5f39");
      grad.addColorStop(1, b % 3 === 0 ? "#7a8d5a" : "#64784a");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(baseX - halfW, 256);
      ctx.quadraticCurveTo(ctrlX - halfW * 0.45, ctrlY, tipX, tipY);
      ctx.quadraticCurveTo(ctrlX + halfW * 0.45, ctrlY, baseX + halfW, 256);
      ctx.closePath();
      ctx.fill();
    }

    // Optional multi-petal Gesang cosmos blossoms on slender arching stems
    if (flowerColors && flowerColors.length > 0) {
      const blossoms = [
        { bx: 112, tx: 74, ty: 78, r: 15, cIdx: 0 },
        { bx: 128, tx: 132, ty: 54, r: 17, cIdx: 1 % flowerColors.length },
        { bx: 146, tx: 184, ty: 88, r: 14, cIdx: 0 },
        { bx: 122, tx: 102, ty: 112, r: 12, cIdx: 1 % flowerColors.length }
      ];
      for (let i = 0; i < blossoms.length; i += 1) {
        const bl = blossoms[i];
        ctx.strokeStyle = "#4c623a";
        ctx.lineWidth = 3.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(bl.bx, 254);
        ctx.quadraticCurveTo((bl.bx + bl.tx) * 0.5, (254 + bl.ty) * 0.5 - 12, bl.tx, bl.ty);
        ctx.stroke();

        // 8-petal alpine Gesang flower
        const petalColor = flowerColors[bl.cIdx];
        ctx.save();
        ctx.translate(bl.tx, bl.ty);
        ctx.fillStyle = petalColor;
        const petals = 8;
        for (let p = 0; p < petals; p += 1) {
          ctx.save();
          ctx.rotate((p / petals) * Math.PI * 2 + i * 0.25);
          ctx.beginPath();
          ctx.ellipse(0, -bl.r * 0.62, bl.r * 0.28, bl.r * 0.52, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        // Soft warm golden center
        ctx.fillStyle = "#e3b94e";
        ctx.beginPath();
        ctx.arc(0, 0, bl.r * 0.28, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    return canvasToSafeTexture(canvas, {
      colorSpace: THREE.SRGBColorSpace,
      anisotropy: 4,
      generateMipmaps: true
    });
  };

  const grassTuftGeo = createCrossedTuftGeometry(0.42, 0.22, 3);
  const flowerTuftGeo = createCrossedTuftGeometry(0.38, 0.26, 3);

  const grassTuftMat = new THREE.MeshStandardMaterial({
    map: createMeadowTuftTexture(null, 11),
    alphaTest: 0.34,
    roughness: 0.94,
    metalness: 0,
    side: THREE.DoubleSide
  });
  const whiteGesangMat = new THREE.MeshStandardMaterial({
    map: createMeadowTuftTexture(["#f6f1e9", "#f4e3b8"], 37),
    alphaTest: 0.34,
    roughness: 0.88,
    metalness: 0,
    side: THREE.DoubleSide
  });
  const pinkGesangMat = new THREE.MeshStandardMaterial({
    map: createMeadowTuftTexture(["#f2cad8", "#dcd0ec"], 73),
    alphaTest: 0.34,
    roughness: 0.88,
    metalness: 0,
    side: THREE.DoubleSide
  });

  // Natural botanical clusters hugging boulders, bench edges, canopy border & meadow margins
  const floraClusters = [
    { along: 1.6, lateral: -5.1, radius: 1.45, grass: 9, white: 5, pink: 4 },   // near front-left boulder
    { along: 6.4, lateral: -5.7, radius: 1.75, grass: 11, white: 5, pink: 4 },  // behind left bench & boulders
    { along: 4.5, lateral: -4.2, radius: 1.15, grass: 6, white: 3, pink: 2 },   // around cedar bench edge
    { along: 8.7, lateral: -5.2, radius: 1.65, grass: 8, white: 3, pink: 3 },   // under prayer flags
    { along: 7.5, lateral: 6.1, radius: 1.65, grass: 10, white: 4, pink: 4 },   // around right rear boulders
    { along: 3.1, lateral: 5.5, radius: 1.5, grass: 8, white: 4, pink: 3 },     // right meadow outside canopy
    { along: 0.6, lateral: 4.3, radius: 1.35, grass: 7, white: 3, pink: 2 },    // front-right natural edge
    { along: -0.3, lateral: -3.9, radius: 1.25, grass: 7, white: 3, pink: 2 },  // front-left natural edge
    { along: 10.2, lateral: 1.8, radius: 2.1, grass: 9, white: 3, pink: 2 },    // distant subtle alpine patch
    { along: 6.0, lateral: 15.2, radius: 2.85, grass: 14, white: 6, pink: 5 },  // circling right prayer flag shrine
    { along: 13.2, lateral: -7.2, radius: 2.8, grass: 12, white: 5, pink: 4 },  // circling left Tibetan white stupa margin
    { along: 11.6, lateral: 11.4, radius: 2.1, grass: 8, white: 4, pink: 3 },   // around tall prayer wheels margin
    { along: 11.6, lateral: 19.6, radius: 1.8, grass: 7, white: 3, pink: 3 },   // around mani cairn right of prayer flags
    { along: 4.6, lateral: 8.8, radius: 2.1, grass: 9, white: 4, pink: 3 },     // around independent postcard rope posts
    { along: 8.8, lateral: -8.6, radius: 2.5, grass: 16, white: 5, pink: 4 }    // grazing pasture around left yaks
  ];

  const grassSpecs = [];
  const whiteFlowerSpecs = [];
  const pinkFlowerSpecs = [];
  let floraSeed = 101;
  const pushFloraPatch = (targetArr, cluster, count, minScale, maxScale) => {
    for (let i = 0; i < count; i += 1) {
      floraSeed += 17;
      const angle = seededRandom(floraSeed) * Math.PI * 2;
      const dist = (0.38 + Math.sqrt(seededRandom(floraSeed + 5)) * 0.88) * cluster.radius;
      const along = cluster.along + Math.cos(angle) * dist;
      const lateral = cluster.lateral + Math.sin(angle) * dist;
      // Keep central walking path, interior canopy floor, stupa plinth, prayer wheels, cairn & postcard path clean
      if (Math.abs(lateral) < 2.25 && along < 7.2) continue;
      if (Math.hypot(along - 6.0, lateral - 3.8) < 2.15) continue;
      if (Math.hypot(along - 6.0, lateral - 15.2) < 1.05) continue;
      if (Math.hypot(along - 13.2, lateral + 7.2) < 1.85) continue;
      if (Math.hypot(along - 11.6, lateral - 19.6) < 0.85) continue;
      if (Math.hypot(along - 11.6, lateral - 11.4) < 1.35) continue;
      if (Math.hypot(along - 4.6, lateral - 8.8) < 1.25) continue;
      const wp = worldPoint(along, lateral);
      const scale = minScale + seededRandom(floraSeed + 11) * (maxScale - minScale);
      const rotY = seededRandom(floraSeed + 23) * Math.PI * 2;
      targetArr.push({
        x: wp.x,
        y: wp.y,
        z: wp.z,
        scale,
        rotY,
        phase: wp.x * 0.55 + wp.z * 0.45
      });
    }
  };
  for (const cl of floraClusters) {
    pushFloraPatch(grassSpecs, cl, cl.grass, 0.82, 1.38);
    pushFloraPatch(whiteFlowerSpecs, cl, cl.white, 0.78, 1.24);
    pushFloraPatch(pinkFlowerSpecs, cl, cl.pink, 0.78, 1.22);
  }

  const floraDummy = new THREE.Object3D();
  const buildFloraInstanced = (geo, mat, specs) => {
    const mesh = new THREE.InstancedMesh(geo, mat, Math.max(1, specs.length));
    for (let i = 0; i < specs.length; i += 1) {
      const sp = specs[i];
      floraDummy.position.set(sp.x, sp.y, sp.z);
      floraDummy.rotation.set(0, sp.rotY, 0);
      floraDummy.scale.setScalar(sp.scale);
      floraDummy.updateMatrix();
      mesh.setMatrixAt(i, floraDummy.matrix);
    }
    mesh.computeBoundingSphere();
    group.add(mesh);
    return mesh;
  };
  const grassTuftMesh = buildFloraInstanced(grassTuftGeo, grassTuftMat, grassSpecs);
  const whiteGesangMesh = buildFloraInstanced(flowerTuftGeo, whiteGesangMat, whiteFlowerSpecs);
  const pinkGesangMesh = buildFloraInstanced(flowerTuftGeo, pinkGesangMat, pinkFlowerSpecs);
  const floraLayers = [
    { mesh: grassTuftMesh, specs: grassSpecs, amp: 0.055 },
    { mesh: whiteGesangMesh, specs: whiteFlowerSpecs, amp: 0.085 },
    { mesh: pinkGesangMesh, specs: pinkFlowerSpecs, amp: 0.085 }
  ];

  // =========================================================================
  // 6. TIBETAN PLATEAU YAKS (2 realistic rigged yaks on the left meadow)
  // =========================================================================
  const yakConfigs = [
    {
      id: "yak-standing",
      url: "/models/stillroom-props/yak-01-standing.glb",
      along: 8.4,
      lateral: -7.5,
      heading: baseHeading - 1.12, // 3/4 regal profile gazing gently across snow peaks
      grazing: false,
      phase: 0.4,
      obstacleRadius: 1.05
    },
    {
      id: "yak-grazing",
      url: "/models/stillroom-props/yak-02-grazing.glb",
      along: 10.4,
      lateral: -10.0,
      heading: baseHeading + 0.65, // peaceful companion grazing cleanly separated on left pasture
      grazing: true,
      phase: 2.3,
      obstacleRadius: 0.98
    }
  ];
  const meadowYaks = [];
  const yakTmpQ = new THREE.Quaternion();
  const yakDeltaQ = new THREE.Quaternion();
  const yakAxisLocal = new THREE.Vector3();
  const yakWorldUp = new THREE.Vector3(0, 1, 0);
  const yakWorldRight = new THREE.Vector3();
  const yakWorldFwd = new THREE.Vector3();

  const rotateYakBoneWorldAxis = (bone, baseQuat, worldAxis, angle) => {
    if (!bone || !bone.parent || Math.abs(angle) < 1e-5) return;
    bone.parent.getWorldQuaternion(yakTmpQ);
    yakAxisLocal
      .copy(worldAxis)
      .normalize()
      .applyQuaternion(yakTmpQ.invert())
      .normalize();
    yakDeltaQ.setFromAxisAngle(yakAxisLocal, angle);
    bone.quaternion.premultiply(yakDeltaQ).normalize();
    bone.updateMatrixWorld(true);
  };

  const yakSlots = [];
  for (const cfg of yakConfigs) {
    const wp = worldPoint(cfg.along, cfg.lateral);
    const holder = new THREE.Group();
    holder.position.set(wp.x, wp.y, wp.z);
    holder.rotation.y = cfg.heading;

    // Grounded soft oval shadow beneath hooves & long shaggy skirt (stays hidden until lazy GLB loads)
    const yakShadow = new THREE.Mesh(
      new THREE.CircleGeometry(1.12, 24),
      new THREE.MeshBasicMaterial({
        color: 0x091016,
        transparent: true,
        opacity: 0.25,
        depthWrite: false
      })
    );
    yakShadow.rotation.x = -Math.PI / 2;
    yakShadow.scale.set(0.56, 1.05, 1);
    yakShadow.position.y = 0.02;
    yakShadow.visible = false;
    holder.add(yakShadow);
    group.add(holder);
    registerObstacle(wp.x, wp.z, cfg.obstacleRadius);
    yakSlots.push({ cfg, holder, yakShadow });
  }

  let yaksLoadStarted = false;
  const loadYaks = () => {
    if (yaksLoadStarted) return;
    yaksLoadStarted = true;
    for (const { cfg, holder, yakShadow } of yakSlots) {
      avatarLoader
        .loadAsync(assetUrl(cfg.url))
        .then((gltf) => {
          const model = gltf.scene;
          const bones = new Map();
          const baseQuats = new Map();
          model.traverse((node) => {
            if (node.isMesh) {
              node.castShadow = false;
              node.receiveShadow = false;
              node.frustumCulled = false;
              const mats = Array.isArray(node.material) ? node.material : [node.material];
              for (const m of mats) {
                if (m && m.isMeshStandardMaterial) {
                  // Keep dark shaggy fur subtly readable in cloudy dawn/dusk twilight without glowing
                  m.emissive = new THREE.Color(0x28211b);
                  m.emissiveIntensity = 0.14;
                }
              }
            }
            if (node.isBone) {
              bones.set(node.name, node);
              baseQuats.set(node.name, node.quaternion.clone());
            }
          });
          model.scale.setScalar(captureMode ? 1 : 0.01);
          holder.add(model);
          yakShadow.visible = true;
          meadowYaks.push({
            holder,
            model,
            bones,
            baseQuats,
            grazing: cfg.grazing,
            phase: cfg.phase,
            heading: cfg.heading,
            spawnScale: captureMode ? 1 : 0.01
          });
        })
        .catch((err) => {
          console.warn(`[StillRoom] Yak model not ready yet (${cfg.url}):`, err?.message || err);
        });
    }
  };
  if (captureMode) loadYaks();

  const passShrine = buildPassShrine({
    group,
    worldPoint,
    meadowHeight,
    baseHeading,
    flatDirection,
    registerObstacle,
    stoneMat,
    lightStoneMat: maniLightStoneMat,
    darkWoodMat,
    warmWoodMat,
    ropeMat,
    brassMat
  });

  scene.add(group);

  let lastFoliageUpdateAt = -1;
  let lastYakUpdateAt = -1;
  const foliageStepSec = isSoftwareRenderer ? 0.14 : 0.066;
  const yakStepSec = isSoftwareRenderer ? 0.085 : 0.04;

  const update = (elapsed, audioEnergy = 0) => {
    const doFoliage = lastFoliageUpdateAt < 0 || elapsed - lastFoliageUpdateAt >= foliageStepSec;
    if (doFoliage) {
      lastFoliageUpdateAt = elapsed;
      // 1. Gentle Himalayan breeze rippling the canopy canvas eaves (skip per-frame normal rebuild)
      for (let i = 0; i < tarpPos.count; i += 1) {
        const w = tarpRippleWeight[i];
        if (w < 0.01) continue;
        const lx = tarpPos.getX(i);
        const lz = tarpPos.getZ(i);
        const ripple =
          Math.sin(elapsed * 2.1 + lx * 1.45 + lz * 1.1) * 0.022 +
          Math.sin(elapsed * 3.4 - lx * 2.1) * 0.009;
        tarpPos.setY(i, tarpBaseY[i] + ripple * w);
      }
      tarpPos.needsUpdate = true;
    }

    // 2. Tibetan prayer flags fluttering organically in the mountain breeze
    for (const f of prayerFlags) {
      f.pivot.rotation.z =
        (f.baseAngle ?? 0.24) +
        Math.sin(elapsed * 3.1 + f.phase) * 0.16 +
        Math.sin(elapsed * 5.2 + f.phase * 1.7) * 0.07;
    }

    // 3. Soft warm camp lanterns glowing richly at night & subtly breathing with live audio energy
    const nightStrength = skyMaterial.uniforms.night.value || 0;
    const duskBoost = clamp(1.35 - (sunLight?.intensity || 0) * 0.34, 0.52, 1.45) + nightStrength * 0.95;
    for (let i = 0; i < lanterns.length; i += 1) {
      const l = lanterns[i];
      const slowBreath = Math.sin(elapsed * 1.9 + i * 1.4) * 0.06;
      const musicPulse = audioEnergy * 0.45;
      l.light.intensity = (1.15 + slowBreath + musicPulse) * duskBoost;
      l.glassMat.emissiveIntensity = 0.9 + nightStrength * 0.65 + slowBreath + audioEnergy * 0.55;
    }

    // 4. Gentle plateau breeze rippling across grass tufts & Gesang wildflowers (15Hz paced)
    if (doFoliage) {
      for (const layer of floraLayers) {
        for (let i = 0; i < layer.specs.length; i += 1) {
          const sp = layer.specs[i];
          const sway =
            Math.sin(elapsed * 1.75 + sp.phase) * layer.amp +
            Math.sin(elapsed * 3.1 + sp.phase * 1.6) * (layer.amp * 0.32);
          floraDummy.position.set(sp.x, sp.y, sp.z);
          floraDummy.rotation.set(sway, sp.rotY, sway * 0.55);
          floraDummy.scale.setScalar(sp.scale);
          floraDummy.updateMatrix();
          layer.mesh.setMatrixAt(i, floraDummy.matrix);
        }
        layer.mesh.instanceMatrix.needsUpdate = true;
      }
    }

    // 5. Calm living motion on the two left-meadow Tibetan yaks (paced so CPU stays cool)
    if (meadowYaks.length > 0 && (lastYakUpdateAt < 0 || elapsed - lastYakUpdateAt >= yakStepSec)) {
      lastYakUpdateAt = elapsed;
      for (const yak of meadowYaks) {
        if (yak.model && yak.spawnScale < 1) {
          yak.spawnScale = Math.min(1, yak.spawnScale + 0.08);
          const eased = 1 - Math.pow(1 - yak.spawnScale, 3);
          yak.model.scale.setScalar(eased);
        }
        for (const [bName, b] of yak.bones) {
          const bq = yak.baseQuats.get(bName);
          if (bq) b.quaternion.copy(bq);
        }
        yak.holder.updateMatrixWorld(true);
        yakWorldRight.set(Math.cos(yak.heading), 0, -Math.sin(yak.heading));
        yakWorldFwd.set(-Math.sin(yak.heading), 0, -Math.cos(yak.heading));

        const t = elapsed + yak.phase;
        const torso = yak.bones.get("Torso");
        const neck = yak.bones.get("NeckHead");
        const tail = yak.bones.get("Tail");

        if (torso) {
          const breath = Math.sin(t * 0.95) * 0.012;
          rotateYakBoneWorldAxis(torso, yak.baseQuats.get("Torso"), yakWorldRight, breath);
        }
        if (neck) {
          if (yak.grazing) {
            const chewPitch = Math.sin(t * 1.6) * 0.048 + Math.sin(t * 0.55) * 0.032;
            const browseYaw = Math.sin(t * 0.42) * 0.085;
            rotateYakBoneWorldAxis(neck, yak.baseQuats.get("NeckHead"), yakWorldUp, browseYaw);
            rotateYakBoneWorldAxis(neck, yak.baseQuats.get("NeckHead"), yakWorldRight, chewPitch);
          } else {
            const gazeYaw = Math.sin(t * 0.32) * 0.14;
            const gentleNod = Math.sin(t * 0.65) * 0.038;
            rotateYakBoneWorldAxis(neck, yak.baseQuats.get("NeckHead"), yakWorldUp, gazeYaw);
            rotateYakBoneWorldAxis(neck, yak.baseQuats.get("NeckHead"), yakWorldRight, gentleNod);
          }
        }
        if (tail) {
          const swishEnv = Math.pow(Math.max(0, Math.sin(t * 0.38)), 4);
          const swish = Math.sin(t * 3.8) * 0.16 * swishEnv + Math.sin(t * 0.9) * 0.025;
          rotateYakBoneWorldAxis(tail, yak.baseQuats.get("Tail"), yakWorldFwd, swish);
        }
      }
    }

    passShrine.update(elapsed);
  };

  return { group, update, loadYaks, shrine: passShrine };
}

async function loadRealTerrain() {
  const [metadataResponse, heightsResponse] = await Promise.all([
    fetch(assetUrl("/terrain/namcha-metadata.json")),
    fetch(assetUrl("/terrain/namcha-heights.bin"))
  ]);
  if (!metadataResponse.ok || !heightsResponse.ok) throw new Error("terrain data unavailable");

  const metadata = await metadataResponse.json();
  const sourceHeights = new Float32Array(await heightsResponse.arrayBuffer());
  const sourceRows = metadata.rows;
  const sourceCols = metadata.cols;
  const terrainBounds = metadata.terrainBounds || metadata.bounds;
  const sourceColStart = clamp(
    Math.floor(
      ((terrainBounds.west - metadata.bounds.west) /
        (metadata.bounds.east - metadata.bounds.west)) *
        (sourceCols - 1)
    ),
    0,
    sourceCols - 1
  );
  const sourceColEnd = clamp(
    Math.ceil(
      ((terrainBounds.east - metadata.bounds.west) /
        (metadata.bounds.east - metadata.bounds.west)) *
        (sourceCols - 1)
    ),
    sourceColStart,
    sourceCols - 1
  );
  const sourceRowStart = clamp(
    Math.floor(
      ((metadata.bounds.north - terrainBounds.north) /
        (metadata.bounds.north - metadata.bounds.south)) *
        (sourceRows - 1)
    ),
    0,
    sourceRows - 1
  );
  const sourceRowEnd = clamp(
    Math.ceil(
      ((metadata.bounds.north - terrainBounds.south) /
        (metadata.bounds.north - metadata.bounds.south)) *
        (sourceRows - 1)
    ),
    sourceRowStart,
    sourceRows - 1
  );
  // Adaptive terrain density: 320x320 (~204K tris) on GPU, 200x200 (~80K tris) on CPU software fallback
  const step = isSoftwareRenderer ? 8 : 5;
  const croppedRows = sourceRowEnd - sourceRowStart + 1;
  const croppedCols = sourceColEnd - sourceColStart + 1;
  const rows = Math.floor((croppedRows - 1) / step) + 1;
  const cols = Math.floor((croppedCols - 1) / step) + 1;
  const positions = [];
  const uvs = [];
  const indices = [];
  const elevations = new Float32Array(rows * cols);
  const latitudeCenter = (metadata.bounds.north + metadata.bounds.south) / 2;
  const unitsPerDegree = (111_320 * Math.cos(THREE.MathUtils.degToRad(latitudeCenter))) / 100;
  const unitsPerLatitude = 111_320 / 100;
  const reliefScale = 1;
  const reliefBaseElevation = 3000;
  const lateralStretch = 1;
  const elevationToSceneY = (elevation) =>
    elevation / 100 +
    (Math.max(0, elevation - reliefBaseElevation) / 100) * (reliefScale - 1);

  const sourceHeight = (row, col) => {
    const rr = clamp(row, 0, sourceRows - 1);
    const cc = clamp(col, 0, sourceCols - 1);
    return sourceHeights[rr * sourceCols + cc];
  };

  const heightAtLatLon = (lat, lon) => {
    const col = ((lon - metadata.bounds.west) / (metadata.bounds.east - metadata.bounds.west)) * (sourceCols - 1);
    const row = ((metadata.bounds.north - lat) / (metadata.bounds.north - metadata.bounds.south)) * (sourceRows - 1);
    const c0 = Math.floor(col);
    const r0 = Math.floor(row);
    const fx = col - c0;
    const fy = row - r0;
    const a = THREE.MathUtils.lerp(sourceHeight(r0, c0), sourceHeight(r0, c0 + 1), fx);
    const b = THREE.MathUtils.lerp(sourceHeight(r0 + 1, c0), sourceHeight(r0 + 1, c0 + 1), fx);
    return THREE.MathUtils.lerp(a, b, fy);
  };

  const toWorldXZ = (lat, lon) => ({
    x: (lon - metadata.peak.lon) * unitsPerDegree,
    z: -(lat - metadata.peak.lat) * unitsPerLatitude
  });
  const originalMountainWestLon = 94.8779296875;
  const mountainWestBoundary =
    (originalMountainWestLon - metadata.peak.lon) * unitsPerDegree;
  const cameraWorld = toWorldXZ(metadata.camera.lat, metadata.camera.lon);
  const cameraToPeakLength = Math.hypot(cameraWorld.x, cameraWorld.z);
  const cameraForwardX = -cameraWorld.x / cameraToPeakLength;
  const cameraForwardZ = -cameraWorld.z / cameraToPeakLength;

  for (let row = 0; row < rows; row += 1) {
    const sourceRow = Math.min(sourceRowEnd, sourceRowStart + row * step);
    const lat = THREE.MathUtils.lerp(metadata.bounds.north, metadata.bounds.south, sourceRow / (sourceRows - 1));
    for (let col = 0; col < cols; col += 1) {
      const sourceCol = Math.min(sourceColEnd, sourceColStart + col * step);
      const lon = THREE.MathUtils.lerp(metadata.bounds.west, metadata.bounds.east, sourceCol / (sourceCols - 1));
      const world = toWorldXZ(lat, lon);
      const sourceElevation = sourceHeights[sourceRow * sourceCols + sourceCol];
      const cameraDx = world.x - cameraWorld.x;
      const cameraDz = world.z - cameraWorld.z;
      const cameraDistance = Math.hypot(cameraDx, cameraDz);
      const basinMask = 1 - smoothstep(30, 80, cameraDistance);
      const cameraAlong = cameraDx * cameraForwardX + cameraDz * cameraForwardZ;
      const cameraLateral = Math.abs(
        cameraDx * cameraForwardZ - cameraDz * cameraForwardX
      );
      const forwardMask =
        (1 - smoothstep(26, 62, cameraLateral)) *
        smoothstep(8, 38, cameraAlong);
      const westMask =
        1 - smoothstep(mountainWestBoundary - 18, mountainWestBoundary - 2, world.x);
      const meadowEdge = Math.max(basinMask, forwardMask * westMask);
      const meadowElevation =
        3490 +
        (fbm(world.x * 0.025 + 91, world.z * 0.022 + 17) - 0.5) * 36;
      const elevation = THREE.MathUtils.lerp(
        sourceElevation,
        meadowElevation,
        meadowEdge
      );
      const highFace = smoothstep(4700, 6200, elevation);
      const cragDetail =
        (fbm(world.x * 0.32 + 41, world.z * 0.62 + 18) - 0.5) * 0.58 +
        (fbm(world.x * 0.82 + 7, world.z * 1.15 + 33) - 0.5) * 0.26;
      const verticalGullies =
        -Math.pow(
          Math.abs(
            Math.sin(
              world.z * 0.54 +
                world.x * 0.07 +
                fbm(world.x * 0.18 + 5, world.z * 0.22 + 9) * 4.2
            )
          ),
          9
        ) * 0.42;
      positions.push(
        world.x,
        elevationToSceneY(elevation) + (cragDetail + verticalGullies) * highFace,
        world.z
      );
      uvs.push(col / (cols - 1), row / (rows - 1));
      elevations[row * cols + col] = elevation;
    }
  }

  for (let row = 0; row < rows - 1; row += 1) {
    for (let col = 0; col < cols - 1; col += 1) {
      const a = row * cols + col;
      const b = a + 1;
      const c = a + cols;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();

  const normal = geometry.getAttribute("normal");
  const colors = [];
  const forest = new THREE.Color(0x10231e);
  const rock = new THREE.Color(0x4a5464);
  const darkRock = new THREE.Color(0x202b3b);
  const snow = new THREE.Color(0xd1d9df);
  const ice = new THREE.Color(0x89a4b5);
  for (let index = 0; index < rows * cols; index += 1) {
    const row = Math.floor(index / cols);
    const col = index % cols;
    const sourceRow = sourceRowStart + row * step;
    const sourceCol = sourceColStart + col * step;
    const lat = THREE.MathUtils.lerp(
      metadata.bounds.north,
      metadata.bounds.south,
      sourceRow / (sourceRows - 1)
    );
    const lon = THREE.MathUtils.lerp(
      metadata.bounds.west,
      metadata.bounds.east,
      sourceCol / (sourceCols - 1)
    );
    const altitude = elevations[index];
    const faceY = Math.abs(normal.getY(index));
    const textureNoise = fbm(lon * 310 + 12, lat * 310 + 4);
    const snowLine = 4880 + (textureNoise - 0.5) * 650;
    const exposedRock = smoothstep(
      0.5,
      0.82,
      textureNoise * 0.62 + (1 - faceY) * 0.82 + smoothstep(5800, 6900, altitude) * 0.16
    );
    const snowMask =
      smoothstep(snowLine - 240, snowLine + 620, altitude) *
      smoothstep(0.49, 0.87, faceY) *
      (1 - exposedRock * 0.4);
    const vegetation = 1 - smoothstep(3100, 4200, altitude);
    const rockTone = darkRock.clone().lerp(rock, clamp(0.22 + textureNoise * 0.8, 0, 1));
    const base = rockTone.lerp(forest, vegetation * 0.72);
    const snowTone = snow.clone().lerp(ice, clamp((0.62 - faceY) * 0.7, 0, 0.38));
    const color = base.lerp(snowTone, clamp(snowMask, 0, 1));
    colors.push(color.r, color.g, color.b);
  }
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));

  const realRockTexture = rockDetailTexture.clone();
  realRockTexture.repeat.set(18, 14);
  realRockTexture.needsUpdate = true;
  const realTerrainMaterial = new THREE.MeshStandardMaterial({
    vertexColors: true,
    color: 0xf5f3f0,
    roughness: 0.91,
    metalness: 0.015,
    bumpMap: isSoftwareRenderer ? null : realRockTexture,
    bumpScale: isSoftwareRenderer ? 0 : 0.9,
    roughnessMap: isSoftwareRenderer ? null : realRockTexture,
    dithering: !isSoftwareRenderer
  });
  realTerrainMaterial.onBeforeCompile = (shader) => {
    shader.uniforms.terrainAlpenglowDirection = { value: new THREE.Vector3(0, 0, 1) };
    shader.uniforms.terrainAlpenglowColor = { value: new THREE.Color(0xf5be7c) };
    shader.uniforms.terrainAlpenglowLowColor = { value: new THREE.Color(0xdf8856) };
    shader.uniforms.terrainAlpenglowStrength = { value: 0 };
    shader.uniforms.terrainAlpenglowLower = { value: 32 };
    shader.uniforms.terrainSparkleTime = { value: 0 };
    shader.uniforms.terrainLowPower = { value: isSoftwareRenderer ? 1.0 : 0.0 };
    shader.vertexShader = shader.vertexShader
      .replace(
        "void main() {",
        "varying vec3 vTerrainWorld;\nvarying vec3 vTerrainNormal;\nvoid main() {"
      )
      .replace(
        "#include <beginnormal_vertex>",
        "#include <beginnormal_vertex>\nvTerrainNormal = normalize(mat3(modelMatrix) * objectNormal);"
      )
      .replace(
        "#include <worldpos_vertex>",
        "#include <worldpos_vertex>\nvTerrainWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;"
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "void main() {",
        `
          varying vec3 vTerrainWorld;
          varying vec3 vTerrainNormal;
          uniform vec3 terrainAlpenglowDirection;
          uniform vec3 terrainAlpenglowColor;
          uniform vec3 terrainAlpenglowLowColor;
          uniform float terrainAlpenglowStrength;
          uniform float terrainAlpenglowLower;
          uniform float terrainSparkleTime;
          uniform float terrainLowPower;
          float terrainHash(vec2 p) {
            p = fract(p * vec2(123.34, 456.21));
            p += dot(p, p + 45.32);
            return fract(p.x * p.y);
          }
          float terrainNoise(vec2 p) {
            vec2 i = floor(p);
            vec2 f = fract(p);
            vec2 u = f * f * (3.0 - 2.0 * f);
            return mix(
              mix(terrainHash(i), terrainHash(i + vec2(1.0, 0.0)), u.x),
              mix(terrainHash(i + vec2(0.0, 1.0)), terrainHash(i + vec2(1.0, 1.0)), u.x),
              u.y
            );
          }
          void main() {
        `
      )
      .replace(
        "#include <color_fragment>",
        `
          #include <color_fragment>
          float terrainFine = 0.5;
          float strata = 0.5;
          if (terrainLowPower < 0.5) {
            terrainFine =
              terrainNoise(vTerrainWorld.xz * 1.55) * 0.68 +
              terrainNoise(vTerrainWorld.xz * 4.3 + 9.0) * 0.32;
            strata = sin(
              vTerrainWorld.y * 2.7 +
              vTerrainWorld.x * 0.31 +
              vTerrainWorld.z * 0.23
            ) * 0.5 + 0.5;
          }
          float brightness = dot(diffuseColor.rgb, vec3(0.3333));
          float snowLike = smoothstep(0.45, 0.76, brightness);
          float rockDetail = 0.76 + terrainFine * 0.34 + strata * 0.08;
          float snowDetail = 0.91 + terrainFine * 0.11;
          diffuseColor.rgb *= mix(rockDetail, snowDetail, snowLike);
          if (terrainAlpenglowStrength > 0.005) {
            float highSnowGlow =
              smoothstep(31.0, 50.0, vTerrainWorld.y) *
              smoothstep(0.44, 0.68, brightness) *
              clamp(terrainAlpenglowStrength / 1.2, 0.0, 1.0);
            vec3 alpenglowTint = mix(
              terrainAlpenglowLowColor,
              terrainAlpenglowColor,
              clamp(terrainFine * 0.55 + strata * 0.22 + brightness * 0.18, 0.0, 1.0)
            );
            diffuseColor.rgb = mix(
              diffuseColor.rgb,
              alpenglowTint * (0.82 + brightness * 0.26),
              highSnowGlow * 0.52
            );
          }
        `
      )
      .replace(
        "#include <roughnessmap_fragment>",
        `
          #include <roughnessmap_fragment>
          float terrainSnowSignal = smoothstep(
            0.62,
            0.84,
            dot(diffuseColor.rgb, vec3(0.3333))
          );
          roughnessFactor = mix(
            roughnessFactor,
            min(roughnessFactor, 0.12),
            terrainSnowSignal
          );
        `
      )
      .replace(
        "#include <emissivemap_fragment>",
        `
          #include <emissivemap_fragment>
          if (terrainAlpenglowStrength > 0.005) {
            float alpenglowHeight = smoothstep(
              terrainAlpenglowLower,
              terrainAlpenglowLower + 21.0,
              vTerrainWorld.y
            );
            vec3 alpenglowNormal = normalize(vTerrainNormal);
            vec3 alpenglowLightDirection = normalize(terrainAlpenglowDirection);
            float alpenglowNdotL = clamp(
              dot(alpenglowNormal, alpenglowLightDirection),
              0.0,
              1.0
            );
            float alpenglowSnow = smoothstep(
              0.56,
              0.78,
              dot(diffuseColor.rgb, vec3(0.3333))
            );
            float alpenglowLit =
              alpenglowHeight *
              smoothstep(-0.12, 0.68, alpenglowNdotL) *
              (0.62 + terrainFine * 0.48 + strata * 0.1) *
              mix(0.3, 1.0, alpenglowSnow);
            vec3 alpenglowTone = mix(
              terrainAlpenglowLowColor,
              terrainAlpenglowColor,
              smoothstep(0.45, 0.82, alpenglowSnow) *
              smoothstep(0.15, 0.9, alpenglowHeight)
            );
            totalEmissiveRadiance +=
              alpenglowTone *
              terrainAlpenglowStrength *
              alpenglowLit *
              1.45;
            if (terrainLowPower < 0.5) {
              vec3 alpenglowViewDirection = normalize(cameraPosition - vTerrainWorld);
              vec3 alpenglowHalfDirection = normalize(
                alpenglowLightDirection + alpenglowViewDirection
              );
              float alpenglowNdotH = clamp(
                dot(alpenglowNormal, alpenglowHalfDirection),
                0.0,
                1.0
              );
              float alpenglowHighlight =
                alpenglowHeight *
                alpenglowSnow *
                smoothstep(0.2, 0.7, alpenglowNdotL) *
                pow(alpenglowNdotH, 7.0) *
                (0.3 + terrainFine * terrainFine * 1.35);
              float alpenglowSharp =
                alpenglowHeight *
                alpenglowSnow *
                smoothstep(0.08, 0.62, alpenglowNdotL) *
                pow(alpenglowNdotH, 42.0) *
                (0.12 + terrainFine * terrainFine * terrainFine * 1.7);
              float sparkleFieldA = terrainNoise(
                vec2(
                  vTerrainWorld.x * 17.0 + vTerrainWorld.y * 9.0,
                  vTerrainWorld.z * 19.0 - vTerrainWorld.y * 7.0
                )
              );
              float sparkleCells = smoothstep(0.66, 0.91, sparkleFieldA);
              float sparkleTwinkle =
                0.72 + 0.28 * sin(terrainSparkleTime * 2.4 + sparkleFieldA * 37.0);
              float alpenglowSparkle =
                alpenglowHeight *
                alpenglowSnow *
                smoothstep(0.05, 0.66, alpenglowNdotL) *
                sparkleCells *
                sparkleTwinkle;
              vec3 alpenglowHighlightColor = mix(
                terrainAlpenglowLowColor,
                terrainAlpenglowColor,
                0.78
              );
              totalEmissiveRadiance +=
                alpenglowHighlightColor *
                terrainAlpenglowStrength *
                alpenglowHighlight *
                4.2 +
                vec3(1.0, 0.78, 0.48) *
                terrainAlpenglowStrength *
                alpenglowSharp *
                5.5 +
                vec3(1.0, 0.84, 0.56) *
                terrainAlpenglowStrength *
                alpenglowSparkle *
                4.0;
            }
          }
        `
      )
      .replace(
        "#include <colorspace_fragment>",
        `
          #include <colorspace_fragment>
          float warmSurfaceMask =
            smoothstep(26.0, 44.0, vTerrainWorld.y) *
            clamp(terrainAlpenglowStrength / 1.2, 0.0, 1.0);
          gl_FragColor.rgb = mix(
            gl_FragColor.rgb,
            gl_FragColor.rgb * vec3(1.0, 0.86, 0.68),
            warmSurfaceMask * 0.32
          );
        `
      );
    realTerrainShader = shader;
  };
  const realTerrain = new THREE.Mesh(geometry, realTerrainMaterial);
  realTerrain.castShadow = false;
  realTerrain.receiveShadow = true;
  scene.add(realTerrain);

  const sparklePositions = [];
  const sparklePhases = [];
  const sparkleScales = [];
  const sparkleNormal = new THREE.Vector3();
  for (let index = 0; index < rows * cols; index += 1) {
    if (elevations[index] < 4850) continue;
    const normalY = Math.abs(normal.getY(index));
    if (normalY < 0.36) continue;
    const colorBrightness =
      colors[index * 3] * 0.3333 +
      colors[index * 3 + 1] * 0.3333 +
      colors[index * 3 + 2] * 0.3333;
    if (colorBrightness < 0.56) continue;
    if (hash(index * 1.917 + 4.13) < 0.66) continue;
    sparkleNormal
      .set(normal.getX(index), normal.getY(index), normal.getZ(index))
      .normalize();
    sparklePositions.push(
      positions[index * 3] + sparkleNormal.x * 0.12,
      positions[index * 3 + 1] + sparkleNormal.y * 0.12,
      positions[index * 3 + 2] + sparkleNormal.z * 0.12
    );
    sparklePhases.push(hash(index * 0.77 + 9.2) * Math.PI * 2);
    sparkleScales.push(0.9 + hash(index * 1.31 + 2.8) * 1.8);
  }

  if (sparklePositions.length > 0) {
    const sparkleGeometry = new THREE.BufferGeometry();
    sparkleGeometry.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(sparklePositions, 3)
    );
    sparkleGeometry.setAttribute(
      "phase",
      new THREE.Float32BufferAttribute(sparklePhases, 1)
    );
    sparkleGeometry.setAttribute(
      "pointScale",
      new THREE.Float32BufferAttribute(sparkleScales, 1)
    );
    const sparkleMaterial = new THREE.ShaderMaterial({
      uniforms: {
        time: { value: 0 },
        strength: { value: 0 }
      },
      vertexShader: `
        attribute float phase;
        attribute float pointScale;
        uniform float time;
        varying float vTwinkle;
        void main() {
          vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
          float pulse = 0.5 + 0.5 * sin(time * 2.4 + phase);
          vTwinkle = 0.3 + 0.7 * pow(pulse, 5.0);
          gl_PointSize = pointScale * (280.0 / max(1.0, -viewPosition.z));
          gl_Position = projectionMatrix * viewPosition;
        }
      `,
      fragmentShader: `
        uniform float strength;
        varying float vTwinkle;
        void main() {
          vec2 local = gl_PointCoord - 0.5;
          float radius = length(local);
          float core = smoothstep(0.33, 0.015, radius);
          float halo = smoothstep(0.5, 0.1, radius);
          float alpha = (core * 0.9 + halo * 0.22) * vTwinkle * strength;
          if (alpha < 0.012) discard;
          vec3 color = mix(vec3(1.0, 0.42, 0.04), vec3(1.0, 0.9, 0.58), core);
          gl_FragColor = vec4(color, alpha);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      depthTest: true
    });
    snowSparkleUniforms = sparkleMaterial.uniforms;
    snowSparkles = new THREE.Points(sparkleGeometry, sparkleMaterial);
    snowSparkles.frustumCulled = false;
    snowSparkles.renderOrder = 2;
    scene.add(snowSparkles);
  }

  // The source DEM is a finite height-field sheet. Build a continuous foothill
  // apron from its exact perimeter so oblique views cannot expose the sheet edge.
  const terrainFoundationBase = (metadata.camera.elevation || 3500) / 100 - 0.018;
  const perimeter = [];
  const innerMinX = positions[0];
  const innerMaxX = positions[(cols - 1) * 3];
  const innerMinZ = positions[2];
  const innerMaxZ = positions[((rows - 1) * cols) * 3 + 2];
  const addPerimeterPoint = (row, col) => {
    const index = row * cols + col;
    perimeter.push({
      x: positions[index * 3],
      y: positions[index * 3 + 1],
      z: positions[index * 3 + 2],
      r: colors[index * 3],
      g: colors[index * 3 + 1],
      b: colors[index * 3 + 2]
    });
  };
  for (let col = 0; col < cols; col += 1) addPerimeterPoint(0, col);
  for (let row = 1; row < rows; row += 1) addPerimeterPoint(row, cols - 1);
  for (let col = cols - 2; col >= 0; col -= 1) addPerimeterPoint(rows - 1, col);
  for (let row = rows - 2; row >= 1; row -= 1) addPerimeterPoint(row, 0);
  perimeter.push({ ...perimeter[0] });

  const perimeterCount = perimeter.length;
  const foundationColorLow = new THREE.Color(0x26342f);

  const skirtPositions = [];
  const skirtColors = [];
  const skirtIndices = [];
  const skirtDepth = terrainFoundationBase - 18;
  for (const point of perimeter) {
    skirtPositions.push(point.x, point.y, point.z, point.x, skirtDepth, point.z);
    skirtColors.push(
      point.r,
      point.g,
      point.b,
      foundationColorLow.r * 0.62,
      foundationColorLow.g * 0.62,
      foundationColorLow.b * 0.62
    );
  }
  for (let index = 0; index < perimeterCount - 1; index += 1) {
    const a = index * 2;
    const b = a + 1;
    const c = a + 2;
    const d = a + 3;
    skirtIndices.push(a, c, b, b, c, d);
  }
  const skirtGeometry = new THREE.BufferGeometry();
  skirtGeometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(skirtPositions, 3)
  );
  skirtGeometry.setAttribute(
    "color",
    new THREE.Float32BufferAttribute(skirtColors, 3)
  );
  skirtGeometry.setIndex(skirtIndices);
  skirtGeometry.computeVertexNormals();
  const terrainSkirt = new THREE.Mesh(
    skirtGeometry,
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 1,
      metalness: 0,
      side: THREE.DoubleSide
    })
  );
  terrainSkirt.receiveShadow = true;
  scene.add(terrainSkirt);

  const peakElevation = heightAtLatLon(metadata.peak.lat, metadata.peak.lon);
  const peakPosition = new THREE.Vector3(0, elevationToSceneY(peakElevation), 0);
  const viewPresets = {
    reference: {
      lat: metadata.camera.lat,
      lon: metadata.camera.lon,
      elevation: metadata.camera.elevation || 3500,
      fov: 18,
      yawOffset: -0.025
    },
    west: {
      lat: metadata.peak.lat + 0.002,
      lon: 94.64,
      elevation: 3300,
      fov: 15.5,
      yawOffset: -0.018,
      pitch: 0.115
    },
    southwest: {
      lat: metadata.peak.lat - 0.18,
      lon: 94.69,
      elevation: 3200,
      fov: 14.5,
      yawOffset: -0.012,
      pitch: 0.09
    },
    northwest: {
      lat: metadata.peak.lat + 0.09,
      lon: 94.82,
      elevation: 4200,
      fov: 18,
      yawOffset: -0.018
    },
    south: {
      lat: metadata.peak.lat - 0.19,
      lon: metadata.peak.lon,
      elevation: 3500,
      fov: 18,
      yawOffset: -0.02
    }
  };
  const azimuthParam = Number(params.get("az"));
  const distanceParam = clamp(Number(params.get("dist") || 27), 12, 45);
  const elevationParam = clamp(Number(params.get("eye") || 3800), 2800, 6500);
  const fovParam = clamp(Number(params.get("fov") || 16), 9, 28);
  const selectedView = Number.isFinite(azimuthParam) && params.has("az")
    ? {
        lat:
          metadata.peak.lat -
          (Math.cos(THREE.MathUtils.degToRad(azimuthParam)) * distanceParam) / 111.32,
        lon:
          metadata.peak.lon +
          (Math.sin(THREE.MathUtils.degToRad(azimuthParam)) *
            distanceParam) /
            (111.32 * Math.cos(THREE.MathUtils.degToRad(metadata.peak.lat))),
        elevation: elevationParam,
        fov: fovParam,
        yawOffset: 0
      }
    : viewPresets[viewMode] || viewPresets.reference;
  const cameraLat = selectedView.lat;
  const cameraLon = selectedView.lon;
  const cameraXZ = toWorldXZ(cameraLat, cameraLon);
  const cameraGround = selectedView.elevation;
  camera.position.set(cameraXZ.x, cameraGround / 100 + 0.018, cameraXZ.z);
  firstPersonPosition.copy(camera.position);
  cameraEyeY = camera.position.y;
  standingEyeY = camera.position.y;
  seatedEyeY = camera.position.y - 0.009;
  targetEyeY = cameraEyeY;
  camera.fov = selectedView.fov;
  camera.near = 0.05;
  camera.far = 900;
  camera.updateProjectionMatrix();

  const flatDirection = new THREE.Vector3(
    peakPosition.x - camera.position.x,
    0,
    peakPosition.z - camera.position.z
  ).normalize();
  const meadowCenterX = camera.position.x + flatDirection.x * 92;
  const meadowCenterZ = camera.position.z + flatDirection.z * 92;
  const groundDrop = clamp(Number(params.get("groundDrop") || 0), 0, 10);
  const meadowBase = cameraGround / 100 - groundDrop;
  const meadowHeight = (x, z) =>
    meadowBase -
    0.018 +
    (fbm(x * 0.035 + 31, z * 0.032 + 17) - 0.5) * 0.18;
  const meadowSurfaceTexture = meadowDetailTexture;
  const viewMeadow = createGridMesh({
    xMin: meadowCenterX - 135,
    xMax: meadowCenterX + 135,
    zMin: meadowCenterZ - 125,
    zMax: meadowCenterZ + 125,
    xSegments: isSoftwareRenderer ? 32 : 56,
    zSegments: isSoftwareRenderer ? 40 : 72,
    heightFunction: meadowHeight,
    colorFunction: (x, z, y, normal) => {
      const patch = fbm(x * 0.06 + 7, z * 0.055 + 12);
      const dry = fbm(x * 0.17 + 21, z * 0.15 + 9);
      return new THREE.Color(0x344a38)
        .lerp(new THREE.Color(0x71684c), clamp(patch * 0.7 + dry * 0.13, 0, 0.68))
        .lerp(new THREE.Color(0x7b8788), smoothstep(0.76, 0.94, dry) * 0.08);
    },
    material: new THREE.MeshStandardMaterial({
      map: meadowSurfaceTexture,
      bumpMap: isSoftwareRenderer ? null : meadowSurfaceTexture,
      bumpScale: isSoftwareRenderer ? 0 : 0.16,
      roughness: 0.98,
      emissive: 0x11160f,
      emissiveIntensity: 0.16
    })
  });
  viewMeadow.castShadow = false;
  viewMeadow.receiveShadow = false;
  scene.add(viewMeadow);

  const grassTuftGeometry = makeGrassTuftGeometry();
  const grassClumpTexture = makeGrassClumpTexture();
  const meadowGrassMaterial = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: grassClumpTexture,
    alphaTest: 0.16,
    roughness: 1,
    metalness: 0,
    side: THREE.DoubleSide
  });
  meadowGrassMaterial.onBeforeCompile = (shader) => {
    shader.uniforms.windTime = { value: 0 };
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        "#include <common>\nuniform float windTime;"
      )
      .replace(
        "#include <begin_vertex>",
        `
          #include <begin_vertex>
          #ifdef USE_INSTANCING
            float grassPhase =
              instanceMatrix[3].x * 0.31 +
              instanceMatrix[3].z * 0.27;
            float grassBend = position.y * position.y;
            transformed.x += sin(windTime * 1.15 + grassPhase) * 0.12 * grassBend;
            transformed.z += cos(windTime * 0.82 + grassPhase * 1.4) * 0.055 * grassBend;
          #endif
        `
      );
    meadowGrassWind = shader;
  };

  const lateralDirection = new THREE.Vector3(
    -flatDirection.z,
    0,
    flatDirection.x
  ).normalize();
  const maxGrassTufts = isSoftwareRenderer ? 400 : 2200;
  const grassPlacements = [];
  const grassDensity = new THREE.Vector3();
  const maxGrassCandidates = isSoftwareRenderer ? 3000 : 14000;
  for (let candidate = 0; candidate < maxGrassCandidates && grassPlacements.length < maxGrassTufts; candidate += 1) {
    const distance =
      0.9 + Math.pow(seededRandom(candidate * 7 + 3101), 2.55) * 54;
    const width = 18 + distance * 0.82;
    const lateral = (seededRandom(candidate * 7 + 3102) - 0.5) * width;
    const x =
      cameraXZ.x +
      flatDirection.x * distance +
      lateralDirection.x * lateral;
    const z =
      cameraXZ.z +
      flatDirection.z * distance +
      lateralDirection.z * lateral;
    const density =
      fbm(x * 0.052 + 41, z * 0.047 + 17) *
      (0.72 + (1 - distance / 120) * 0.42);
    if (seededRandom(candidate * 7 + 3103) > density * 1.42) continue;
    grassDensity.set(x, 0, z);
    grassPlacements.push({
      x,
      z,
      scale: (0.0032 + seededRandom(candidate * 7 + 3104) * 0.0108),
      rotation: seededRandom(candidate * 7 + 3105) * Math.PI * 2,
      color: 0.72 + seededRandom(candidate * 7 + 3106) * 0.38
    });
  }

  const nearGrass = new THREE.InstancedMesh(
    grassTuftGeometry,
    meadowGrassMaterial,
    grassPlacements.length
  );
  const nearGrassDummy = new THREE.Object3D();
  const nearGrassColor = new THREE.Color();
  for (let index = 0; index < grassPlacements.length; index += 1) {
    const placement = grassPlacements[index];
    const horizontalScale = 0.75 + seededRandom(index * 9 + 4201) * 0.55;
    nearGrassDummy.position.set(
      placement.x,
      meadowHeight(placement.x, placement.z) + 0.003,
      placement.z
    );
    nearGrassDummy.rotation.y = placement.rotation;
    nearGrassDummy.scale.set(
      placement.scale * horizontalScale,
      placement.scale * (0.8 + seededRandom(index * 9 + 4202) * 0.7),
      placement.scale * horizontalScale
    );
    nearGrassDummy.updateMatrix();
    nearGrass.setMatrixAt(index, nearGrassDummy.matrix);
    nearGrassColor.setHSL(
      0.15 + seededRandom(index * 9 + 4203) * 0.035,
      0.24,
      0.52 + seededRandom(index * 9 + 4204) * 0.22
    );
    nearGrass.setColorAt(index, nearGrassColor);
  }
  nearGrass.instanceMatrix.setUsage(THREE.StaticDrawUsage);
  nearGrass.computeBoundingSphere();
  nearGrass.receiveShadow = true;
  scene.add(nearGrass);

  initializeAvatarScene({
    cameraXZ,
    flatDirection,
    lateralDirection,
    meadowHeight,
    fov: selectedView.fov
  });

  meadowCampground = buildMeadowCampground({
    flatDirection,
    lateralDirection,
    meadowHeight
  });
  skyMaterial.uniforms.peakForward.value.copy(flatDirection).setY(0).normalize();
  // Aim soft open-sky fill light from behind-left-above the viewer so backlit figures & canopy chairs stay dimensional
  fillLight.position
    .copy(avatarWalkOrigin)
    .addScaledVector(flatDirection, -78)
    .addScaledVector(lateralDirection, -28)
    .add(new THREE.Vector3(0, 52, 0));
  fillLight.target.position.copy(avatarWalkOrigin).addScaledVector(flatDirection, 10);
  if (!fillLight.target.parent) scene.add(fillLight.target);
  fillLight.target.updateMatrixWorld();

  if (false && flatDirection.x > 0.72 && (viewMode === "west" || viewMode === "reference")) {
    const lateral = new THREE.Vector3(-flatDirection.z, 0, flatDirection.x).normalize();
    const createDepthRidge = (distance, height, tone, seed) => {
      const lateralSegments = 190;
      const depthSegments = 12;
      const positions = [];
      const colors = [];
      const indices = [];
      const center = camera.position.clone().addScaledVector(flatDirection, distance);
      for (let depthIndex = 0; depthIndex <= depthSegments; depthIndex += 1) {
        const depthT = depthIndex / depthSegments;
        const radial = (depthT - 0.5) * 18;
        const depthEnvelope = Math.pow(Math.sin(Math.PI * depthT), 1.15);
        for (let lateralIndex = 0; lateralIndex <= lateralSegments; lateralIndex += 1) {
          const lateralT = lateralIndex / lateralSegments;
          const side = (lateralT - 0.5) * 290;
          const ridgeLine =
            peak(side, -82 + seed * 8, 58, 0.34, 1.45) +
            peak(side, -18 + seed * 5, 46, 0.5, 1.4) +
            peak(side, 66 - seed * 4, 52, 0.27, 1.55) +
            (fbm(side * 0.035 + seed, seed * 0.7) - 0.5) * 0.12;
          const x =
            center.x +
            lateral.x * side +
            flatDirection.x * radial;
          const z =
            center.z +
            lateral.z * side +
            flatDirection.z * radial;
          const y = meadowBase - 0.25 + ridgeLine * height * depthEnvelope;
          const shade = clamp(0.28 + depthEnvelope * 0.36 + ridgeLine * 0.35, 0, 0.82);
          const color = new THREE.Color(tone).multiplyScalar(0.72 + shade * 0.48);
          positions.push(x, y, z);
          colors.push(color.r, color.g, color.b);
        }
      }
      for (let depthIndex = 0; depthIndex < depthSegments; depthIndex += 1) {
        for (let lateralIndex = 0; lateralIndex < lateralSegments; lateralIndex += 1) {
          const a = depthIndex * (lateralSegments + 1) + lateralIndex;
          const b = a + 1;
          const c = a + lateralSegments + 1;
          const d = c + 1;
          indices.push(a, c, b, b, c, d);
        }
      }
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
      geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
      geometry.setIndex(indices);
      geometry.computeVertexNormals();
      const ridge = new THREE.Mesh(
        geometry,
        new THREE.MeshStandardMaterial({
          vertexColors: true,
          roughness: 1,
          metalness: 0
        })
      );
      ridge.receiveShadow = true;
      scene.add(ridge);
    };

    createDepthRidge(62, 1.8, 0x34464e, 2.1);
    createDepthRidge(106, 3.1, 0x2b3d48, 5.7);
  }

  const directionToPeak = peakPosition.clone().sub(camera.position).normalize();
  const yawOverride = params.has("yaw") ? clamp(Number(params.get("yaw")), -0.18, 0.18) : null;
  yaw =
    Math.atan2(-directionToPeak.x, -directionToPeak.z) +
    (Number.isFinite(yawOverride) ? yawOverride : selectedView.yawOffset);
  pitch = selectedView.pitch ?? 0.07;
  defaultYaw = yaw;
  yawTarget = yaw;
  pitchTarget = pitch;
  applyCameraRotation();
  camera.updateMatrixWorld(true);

  if (params.get("peakFix") !== "0") {
    const positionAttribute = geometry.getAttribute("position");
    const projected = new THREE.Vector3();
    for (let index = 0; index < positionAttribute.count; index += 1) {
      const originalY = positionAttribute.getY(index);
      if (originalY < 45) continue;
      projected
        .set(
          positionAttribute.getX(index),
          originalY,
          positionAttribute.getZ(index)
        )
        .project(camera);
      const screenX = (projected.x + 1) * 0.5;
      const screenY = (1 - projected.y) * 0.5;
      if (screenX < 0.32 || screenX > 0.47 || screenY < 0.18 || screenY > 0.43) continue;
      const windowWeight =
        smoothstep(0.32, 0.35, screenX) *
        (1 - smoothstep(0.43, 0.47, screenX)) *
        smoothstep(0.18, 0.22, screenY) *
        (1 - smoothstep(0.36, 0.43, screenY));
      const lift =
        Math.exp(-Math.pow((screenX - 0.39) / 0.035, 2)) *
        Math.exp(-Math.pow((screenY - 0.31) / 0.06, 2)) *
        windowWeight;
      positionAttribute.setY(index, originalY + lift * 0.75);
    }
    positionAttribute.needsUpdate = true;
    geometry.computeVertexNormals();
  }

  const peakWorld = toWorldXZ(metadata.peak.lat, metadata.peak.lon);
  sunTargetPosition.set(peakWorld.x, elevationToSceneY(peakElevation) * 0.72, peakWorld.z);
  sunLight.target.position.copy(sunTargetPosition);
  sunLight.target.updateMatrixWorld();

  realTerrainReady = true;
  enterButton.disabled = !selectedCharacterId;
  enterButton.textContent = t("charEnter");
  if (pendingQuickEnter && !sceneEntered) {
    pendingQuickEnter = false;
    enterScene();
  }
  try {
    if (
      !captureMode &&
      !sceneEntered &&
      sessionStorage.getItem("still-room-auto-enter") === "1" &&
      guestName.trim()
    ) {
      sessionStorage.removeItem("still-room-auto-enter");
      if (!selectedCharacterId) selectedCharacterId = characterOptions[0].id;
      entryScreen.hidden = true;
      characterScreen.hidden = true;
      enterScene();
    }
  } catch {
    // Ignore sessionStorage restrictions.
  }
  window.__stillRoomTerrain = "loaded";
}

const APPROX_LOCATION = { lat: 29.47, lon: 94.9 };
let weatherState = {
  cloudCover: 22,
  visibility: 24000,
  code: 1,
  available: false,
  fallback: false,
  description: t("weatherLoading")
};

function weatherDescription(code) {
  if (code === 0) return t("weather_0");
  if (code <= 2) return t("weather_few");
  if (code === 3) return t("weather_3");
  if (code === 45 || code === 48) return t("weather_fog");
  if (code >= 51 && code <= 67) return t("weather_rain");
  if (code >= 71 && code <= 77) return t("weather_snow");
  if (code >= 80 && code <= 82) return t("weather_shower");
  if (code >= 85 && code <= 86) return t("weather_snowShower");
  if (code >= 95) return t("weather_storm");
  return t("weather_other");
}

async function refreshWeather(attempt = 0) {
  try {
    const response = await fetch(`/api/weather?lat=${APPROX_LOCATION.lat}&lon=${APPROX_LOCATION.lon}`);
    if (!response.ok) throw new Error("weather unavailable");
    const data = await response.json();
    const current = data.current || {};
    weatherState = {
      cloudCover: Number(current.cloud_cover ?? 22),
      visibility: Number(current.visibility ?? 24000),
      code: Number(current.weather_code ?? 1),
      available: !data.fallback,
      fallback: Boolean(data.fallback),
      stale: Boolean(data.stale),
      description: data.fallback
        ? t("weatherFallback")
        : weatherDescription(Number(current.weather_code ?? 1))
    };
  } catch {
    if (attempt < 1) {
      await new Promise((resolve) => window.setTimeout(resolve, 1200));
      await refreshWeather(attempt + 1);
      return;
    }
    if (weatherState.available) return;
    weatherState = {
      cloudCover: 22,
      visibility: 24000,
      code: 1,
      available: false,
      fallback: true,
      description: t("weatherFallback")
    };
  }
  updateAtmosphere(new Date(), true);
}

function toRadians(value) {
  return (value * Math.PI) / 180;
}

function normalizeDegrees(value) {
  return ((value % 360) + 360) % 360;
}

function solarPosition(date, latitude, longitude) {
  const julianDate = date.getTime() / 86400000 + 2440587.5;
  const days = julianDate - 2451545.0;
  const meanLongitude = normalizeDegrees(280.46 + 0.9856474 * days);
  const meanAnomaly = toRadians(normalizeDegrees(357.528 + 0.9856003 * days));
  const eclipticLongitude = toRadians(
    meanLongitude + 1.915 * Math.sin(meanAnomaly) + 0.02 * Math.sin(2 * meanAnomaly)
  );
  const obliquity = toRadians(23.439 - 0.0000004 * days);
  const rightAscension = Math.atan2(
    Math.cos(obliquity) * Math.sin(eclipticLongitude),
    Math.cos(eclipticLongitude)
  );
  const declination = Math.asin(Math.sin(obliquity) * Math.sin(eclipticLongitude));
  const gmstHours = (18.697374558 + 24.06570982441908 * days) % 24;
  const localSidereal = toRadians(normalizeDegrees(gmstHours * 15 + longitude));
  const hourAngle = localSidereal - rightAscension;
  const latitudeRad = toRadians(latitude);
  const altitude = Math.asin(
    Math.sin(latitudeRad) * Math.sin(declination) +
      Math.cos(latitudeRad) * Math.cos(declination) * Math.cos(hourAngle)
  );
  const azimuth = normalizeDegrees(
    (Math.atan2(
      Math.sin(hourAngle),
      Math.cos(hourAngle) * Math.sin(latitudeRad) - Math.tan(declination) * Math.cos(latitudeRad)
    ) *
      180) /
      Math.PI +
      180
  );
  return {
    altitude,
    azimuth,
    direction: new THREE.Vector3(
      Math.sin(toRadians(azimuth)) * Math.cos(altitude),
      Math.sin(altitude),
      -Math.cos(toRadians(azimuth)) * Math.cos(altitude)
    ).normalize()
  };
}

function fixedDemoDate() {
  const datePart = new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Shanghai" });
  if (demoMode === "sunrise") return new Date(`${datePart}T08:18:00+08:00`);
  if (demoMode === "clear-night" || demoMode === "night") return new Date(`${datePart}T23:20:00+08:00`);
  if (demoMode === "clear-day") return new Date(`${datePart}T12:30:00+08:00`);
  if (demoMode === "rain-day") return new Date(`${datePart}T11:30:00+08:00`);
  if (demoMode === "rain-night") return new Date(`${datePart}T22:30:00+08:00`);
  if (demoMode === "snow-day") return new Date(`${datePart}T11:30:00+08:00`);
  if (demoMode === "snow-night") return new Date(`${datePart}T22:30:00+08:00`);
  if (demoMode === "2am") return new Date(`${datePart}T02:00:00+08:00`);
  return new Date(`${datePart}T18:20:00+08:00`);
}

function demoLabel(mode) {
  const keyMap = {
    "clear-day": "demo_clear_day",
    "clear-night": "demo_clear_night",
    "rain-day": "demo_rain_day",
    "rain-night": "demo_rain_night",
    "snow-day": "demo_snow_day",
    "snow-night": "demo_snow_night",
    sunrise: "demo_sunrise",
    sunset: "demo_sunset",
    "sunrise-sequence": "demo_sunrise_sequence",
    "sunset-sequence": "demo_sunset_sequence",
    golden: "demo_golden",
    night: "demo_night",
    "2am": "demo_2am"
  };
  return t(keyMap[mode] || "demo_golden");
}

const sequenceDatePart = new Date().toLocaleDateString("sv-SE", {
  timeZone: "Asia/Shanghai"
});
const sequenceReferenceDate = new Date(`${sequenceDatePart}T12:00:00+08:00`);
const sequenceTimes = window.SunCalc?.getTimes(
  sequenceReferenceDate,
  APPROX_LOCATION.lat,
  APPROX_LOCATION.lon
);
const sequenceDurationMs = 24000;

function sequenceDemoDate() {
  const isSunrise = demoMode === "sunrise-sequence";
  const anchor =
    (isSunrise ? sequenceTimes?.sunrise : sequenceTimes?.sunset) ||
    new Date(`${sequenceDatePart}T${isSunrise ? "08:07" : "18:46"}:00+08:00`);
  const startMinutes = isSunrise ? -4 : -45;
  const endMinutes = isSunrise ? 50 : 12;

  if (sequenceRealSpeed) {
    const elapsedMinutes = performance.now() / 60000;
    return new Date(
      anchor.getTime() +
        THREE.MathUtils.clamp(
          startMinutes + elapsedMinutes,
          startMinutes,
          endMinutes
        ) *
          60 *
          1000
    );
  }

  const phase = Number.isFinite(sequencePhaseOverride)
    ? sequencePhaseOverride
    : (performance.now() % sequenceDurationMs) / sequenceDurationMs;
  const eased = phase * phase * (3 - 2 * phase);
  return new Date(
    anchor.getTime() +
      THREE.MathUtils.lerp(startMinutes, endMinutes, eased) * 60 * 1000
  );
}

function updateDemoBadgeText() {
  if (!demoMode) return;
  const playbackLabel = sequenceMode
    ? sequenceRealSpeed
      ? t("demoSpeedReal")
      : t("demoSpeedPreview")
    : "";
  demoBadge.textContent = t("demoBadgeText", {
    label: demoLabel(demoMode),
    playback: playbackLabel
  });
}

const fixedDate = demoMode && !sequenceMode ? fixedDemoDate() : null;
if (demoMode) {
  demoBadge.hidden = false;
  const rainDemo = demoMode === "rain-day" || demoMode === "rain-night";
  const snowDemo = demoMode === "snow-day" || demoMode === "snow-night";
  weatherState.cloudCover = rainDemo || snowDemo ? 98 : demoMode === "2am" || demoMode === "clear-night" || demoMode === "night" ? 6 : 12;
  weatherState.code = snowDemo ? 73 : rainDemo ? 63 : 1;
  weatherState.description = demoLabel(demoMode);
  weatherState.available = true;
  updateDemoBadgeText();
} else {
  refreshWeather();
  window.setInterval(refreshWeather, 2 * 60 * 1000);
}

const tempColorA = new THREE.Color();
const tempColorB = new THREE.Color();
const nightSkyAmbient = new THREE.Color();
const nightGroundBounce = new THREE.Color();
const daylightSkyAmbient = new THREE.Color();
const daylightGroundBounce = new THREE.Color();
const daylightFillTint = new THREE.Color(0xf6ece1);
const goldenFillTint = new THREE.Color(0xe6d3bf);
const SKY_SUN_GOLD_TINT = new THREE.Color(0xff9d5e);
const DIRECT_SUN_GOLD_TINT = new THREE.Color(0xff8330);
const SUN_SPRITE_GOLD_TINT = new THREE.Color(0xff929f);
const MIST_GOLD_TINT = new THREE.Color(0xd0bdc6);
const MIST_NIGHT_TINT = new THREE.Color(0x1b2639);
const moonDirScratch = new THREE.Vector3();
const shanghaiClockFormatter = new Intl.DateTimeFormat("zh-CN", {
  timeZone: "Asia/Shanghai",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false
});
let lastAtmosphereRunAt = 0;
let lastClockText = "";
let lastWeatherText = "";
let lastRainOpacity = "";

function updateAtmosphere(now, force = false) {
  const perfNow = performance.now();
  if (realTerrainShader) {
    realTerrainShader.uniforms.terrainSparkleTime.value = perfNow * 0.001;
  }
  if (snowSparkles && snowSparkleUniforms && snowSparkles.visible) {
    snowSparkleUniforms.time.value = perfNow * 0.001;
  }
  if (!force && !sequenceMode && lastAtmosphereRunAt > 0 && perfNow - lastAtmosphereRunAt < 1000) {
    return;
  }
  lastAtmosphereRunAt = perfNow;

  const date = sequenceMode ? sequenceDemoDate() : fixedDate || now;
  const sun = solarPosition(date, APPROX_LOCATION.lat, APPROX_LOCATION.lon);
  const moonPosition =
    window.SunCalc?.getMoonPosition(date, APPROX_LOCATION.lat, APPROX_LOCATION.lon) || {
      altitude: -1,
      azimuth: 0
    };
  const moonIllumination =
    window.SunCalc?.getMoonIllumination(date) || { fraction: 0, phase: 0 };
  const moonAzimuth = normalizeDegrees((moonPosition.azimuth * 180) / Math.PI + 180);
  const moonDirection = moonDirScratch.set(
    Math.sin(toRadians(moonAzimuth)) * Math.cos(moonPosition.altitude),
    Math.sin(moonPosition.altitude),
    -Math.cos(toRadians(moonAzimuth)) * Math.cos(moonPosition.altitude)
  ).normalize();
  const altitude = sun.altitude;
  const sunsetSequenceBalance = demoMode === "sunset-sequence" ? 0.14 : 1;
  const daylight = smoothstep(-0.09, 0.16, altitude);
  const night = 1 - smoothstep(-0.15, 0.02, altitude);
  const cloud = clamp(weatherState.cloudCover / 100, 0, 1);
  const snowy =
    (weatherState.code >= 71 && weatherState.code <= 77) ||
    (weatherState.code >= 85 && weatherState.code <= 86);
  const rainy =
    (weatherState.code >= 51 && weatherState.code <= 67) ||
    (weatherState.code >= 80 && weatherState.code <= 82) ||
    (weatherState.code >= 95 && weatherState.code <= 99);
  const stormy = rainy || snowy;
  const golden =
    smoothstep(-0.04, 0.09, altitude) *
    (1 - smoothstep(0.2, 0.56, altitude)) *
    (stormy ? 0 : 1) *
    (1 - cloud * 0.58);
  const cloudSoftening = Math.pow(Math.max(0, 1 - cloud), 1.2);
  const cloudClear = 1 - smoothstep(0.32, 0.9, cloud);
  const moonVisible =
    !stormy &&
    altitude < -0.048 &&
    moonPosition.altitude > 0.015 &&
    moonIllumination.fraction > 0.01;
  const moonStrength = moonVisible
    ? clamp((moonPosition.altitude + 0.04) * 4.2, 0, 1) *
      moonIllumination.fraction *
      (1 - cloud * 0.78)
    : 0;
  const starVisibility = stormy
    ? 0
    : night * cloudClear * (1 - moonStrength * 0.2);

  if (stormy) {
    tempColorA.copy(SKY_TOP_RAIN_NIGHT).lerp(SKY_TOP_RAIN_DAY, daylight);
    tempColorB.copy(SKY_HORIZON_RAIN_NIGHT).lerp(SKY_HORIZON_RAIN_DAY, daylight);
  } else {
    tempColorA.copy(SKY_TOP_NIGHT).lerp(SKY_TOP_DAY, daylight).lerp(SKY_TOP_GOLD, golden * 0.22);
    tempColorB.copy(SKY_HORIZON_NIGHT).lerp(SKY_HORIZON_DAY, daylight).lerp(SKY_HORIZON_GOLD, golden * 0.72);
  }
  skyMaterial.uniforms.topColor.value.copy(tempColorA);

  skyMaterial.uniforms.horizonColor.value.copy(tempColorB);
  skyMaterial.uniforms.sunDirection.value.copy(sun.direction);
  skyMaterial.uniforms.night.value = starVisibility;
  skyMaterial.uniforms.moonDirection.value.copy(moonDirection);
  skyMaterial.uniforms.moonGlow.value = moonStrength;
  skyMaterial.uniforms.glow.value = (0.1 + golden * 1.12) * daylight;
  skyMaterial.uniforms.sunColor.value.set(0xffe0bd).lerp(SKY_SUN_GOLD_TINT, golden * 0.82);

  if (stormy) {
    scene.fog.color.copy(FOG_RAIN_NIGHT).lerp(FOG_RAIN_DAY, daylight);
  } else {
    scene.fog.color.copy(FOG_NIGHT).lerp(FOG_DAY, daylight).lerp(FOG_GOLD, golden * 0.42);
  }
  scene.fog.density =
    (rainy ? 0.0019 : snowy ? 0.00145 : 0.001) +
    cloud * (rainy ? 0.0013 : snowy ? 0.0011 : 0.0011) +
    (1 - daylight) * 0.0003;

  if (realTerrainShader) {
    alpenglowDirectionWorld.copy(sun.direction).normalize();
    realTerrainShader.uniforms.terrainAlpenglowDirection.value.copy(alpenglowDirectionWorld);
    const alpenglowLower = clamp(
      42 - Math.max(0, (altitude * 180) / Math.PI) * 5.6,
      12,
      58
    );
    const terrainAlpenglowStrength = stormy
      ? 0
      : Math.min(1.2, golden * cloudSoftening * 1.8 * sunsetSequenceBalance);
    realTerrainShader.uniforms.terrainAlpenglowLower.value = alpenglowLower;
    realTerrainShader.uniforms.terrainAlpenglowStrength.value = terrainAlpenglowStrength;
    realTerrainShader.uniforms.terrainSparkleTime.value = performance.now() * 0.001;
  }
  if (snowSparkles && snowSparkleUniforms) {
    snowSparkleUniforms.time.value = performance.now() * 0.001;
    snowSparkleUniforms.strength.value =
      stormy ? 0 : golden * cloudSoftening * sunsetSequenceBalance;
    snowSparkles.visible = snowSparkleUniforms.strength.value > 0.02;
  }

  sunLight.position.copy(sun.direction).multiplyScalar(360).add(sunTargetPosition);
  const directSun = smoothstep(-0.035, 0.015, altitude);
  // Keep plateau daytime crisp under scattered clouds & overcast without losing sunrise/sunset contrast
  const dayCloudTransmit = stormy
    ? 0.34
    : 0.44 + 0.56 * Math.pow(Math.max(0, 1 - cloud), 0.85);
  const sunTransmit = THREE.MathUtils.lerp(
    dayCloudTransmit,
    cloudSoftening,
    clamp((golden - 0.12) * 1.4, 0, 1)
  );
  sunLight.intensity = Math.max(
    0,
    directSun * sunTransmit * (3.15 - golden * 1.2) * sunsetSequenceBalance
  );
  sunLight.color.set(0xfff4e6).lerp(DIRECT_SUN_GOLD_TINT, golden * 0.92);
  sunLight.visible = sunLight.intensity > 0.008;

  const clearNightBoost = stormy ? 0 : night * (1 - cloud * 0.72);

  hemisphere.intensity =
    ((rainy ? 0.54 : snowy ? 0.86 : 0.84 + clearNightBoost * 0.48) +
      daylight * (rainy ? 1.02 : snowy ? 1.1 : 1.12)) *
    (1 - golden * 0.24);
  nightSkyAmbient.set(rainy ? 0x26323e : snowy ? 0x567094 : 0x6f94cf);
  daylightSkyAmbient.set(rainy ? 0xa5b4bf : snowy ? 0xc6d5e2 : 0xcfdff0);
  hemisphere.color.copy(nightSkyAmbient).lerp(daylightSkyAmbient, daylight);
  nightGroundBounce.set(rainy ? 0x151b1f : snowy ? 0x28384a : 0x2d4059);
  daylightGroundBounce.set(stormy ? 0x596256 : 0x73795c);
  hemisphere.groundColor.copy(nightGroundBounce).lerp(daylightGroundBounce, daylight);

  fillLight.intensity =
    (rainy ? 0.14 : snowy ? 0.28 : 0.26 + clearNightBoost * 0.32) +
    daylight * (stormy ? 0.42 : 0.5) * (1 - golden * 0.65);
  fillLight.color
    .set(0x9ab8e8)
    .lerp(daylightFillTint, daylight * (1 - golden * 0.5))
    .lerp(goldenFillTint, golden * 0.32);
  goldenScatter.position.copy(sun.direction).multiplyScalar(300).add(sunTargetPosition);
  goldenScatter.target.position.copy(sunTargetPosition);
  goldenScatter.target.updateMatrixWorld();
  goldenScatter.intensity =
    stormy ? 0 : golden * cloudSoftening * 0.3 * sunsetSequenceBalance;
  goldenScatter.visible = goldenScatter.intensity > 0.008;

  // High-altitude silvery starlight / moonlight key so snow peaks & meadow glow cleanly on starry/snowy nights
  if (moonStrength > 0.08) {
    moonLight.position.copy(moonDirection).multiplyScalar(300).add(sunTargetPosition);
  } else {
    moonLight.position.set(-140, 220, 175).add(sunTargetPosition);
  }
  moonLight.target.position.copy(sunTargetPosition);
  moonLight.target.updateMatrixWorld();
  moonLight.color.set(moonStrength > 0.08 ? 0xb4ccf5 : 0x9ec0f2);
  const snowNightLift = snowy ? night * 0.42 : 0;
  moonLight.intensity = Math.max(moonStrength * 1.18, clearNightBoost * 0.95, snowNightLift);
  moonLight.visible = moonLight.intensity > 0.01;

  const sunVisible = sun.direction.y > -0.045;
  sunSprite.visible = sunVisible && daylight > 0.01;
  sunSprite.position.copy(camera.position).addScaledVector(sun.direction, 410);
  sunSpriteMaterial.opacity = clamp((altitude + 0.05) * 2.8, 0, 0.78) * cloudSoftening;
  sunSpriteMaterial.color.set(0xffd1c2).lerp(SUN_SPRITE_GOLD_TINT, golden * 0.45);

  moonSprite.visible = moonVisible;
  moonSprite.position.copy(camera.position).addScaledVector(moonDirection, 410);
  moonSpriteMaterial.opacity = moonVisible ? clamp(moonStrength * 1.15, 0, 0.72) : 0;

  // Keep legacy CSS stripe layer disabled; drive seamless 3D snow/rain particles instead
  if (lastRainOpacity !== "0") {
    lastRainOpacity = "0";
    if (rainLayer) rainLayer.style.opacity = "0";
  }
  precipState.rainTarget = rainy ? 1 : 0;
  precipState.snowTarget = snowy ? 1 : 0;
  precipState.daylight = daylight;
  ambiencePlayer?.setRainy(rainy);

  for (const sprite of mistSprites) {
    sprite.material.color.set(0x8e9bae).lerp(MIST_GOLD_TINT, golden * 0.38).lerp(MIST_NIGHT_TINT, night);
    sprite.material.opacity = sprite.userData.baseOpacity ?? sprite.material.opacity;
  }

  renderer.toneMappingExposure =
    (rainy ? 0.76 : snowy ? 0.94 : 1.06) +
    daylight * (rainy ? 0.58 : 0.60) -
    golden * daylight * 0.18;

  const nextClock = shanghaiClockFormatter.format(date);
  if (nextClock !== lastClockText) {
    lastClockText = nextClock;
    clockElement.textContent = nextClock;
  }

  let nextWeather = "";
  if (demoMode) {
    nextWeather =
      demoMode === "2am"
        ? moonVisible
          ? t("weatherDemo2amMoon")
          : t("weatherDemo2amNoMoon")
        : t("weatherDemoSuffix", { label: demoLabel(demoMode) });
  } else if (weatherState.available) {
    const desc = weatherDescription(weatherState.code);
    nextWeather = t("weatherCloud", {
      desc,
      cloud: Math.round(weatherState.cloudCover),
      stale: weatherState.stale ? t("weatherStale") : ""
    });
  } else {
    nextWeather = weatherState.fallback
      ? t("weatherFallback")
      : t("weatherLoading");
  }
  if (nextWeather !== lastWeatherText) {
    lastWeatherText = nextWeather;
    weatherElement.textContent = nextWeather;
  }
}

for (const sprite of mistSprites) {
  sprite.userData.baseOpacity = sprite.material.opacity;
}

function resize() {
  const stageEl = document.querySelector("#stage");
  const width = Math.round(stageEl?.clientWidth || window.innerWidth);
  const height = Math.round(stageEl?.clientHeight || window.innerHeight);
  renderer.setPixelRatio(computeTargetPixelRatio(width, height, isSoftwareRenderer));
  renderer.setSize(width, height, false);
  camera.aspect = width / Math.max(1, height);
  camera.updateProjectionMatrix();
  syncVisualizerCanvasSize();
}

window.addEventListener("resize", resize);
window.visualViewport?.addEventListener("resize", resize);
window.addEventListener("orientationchange", () => window.setTimeout(resize, 250));
if (typeof ResizeObserver !== "undefined") {
  const stageEl = document.querySelector("#stage");
  if (stageEl) {
    new ResizeObserver(() => resize()).observe(stageEl);
  }
}
for (const inp of [talkInput, registrationName]) {
  inp?.addEventListener("blur", () => {
    window.scrollTo(0, 0);
    window.setTimeout(resize, 180);
  });
}
// Prevent accidental two-finger Safari pinch-zoom on the 3D scene canvas from misaligning HUD buttons
for (const evtName of ["gesturestart", "gesturechange"]) {
  document.querySelector("#stage")?.addEventListener(
    evtName,
    (event) => {
      event.preventDefault();
    },
    { passive: false }
  );
}

let dragging = false;
let pointerX = 0;
let pointerY = 0;
let pointerDownX = 0;
let pointerDownY = 0;

function trySitAtPointer(clientX, clientY) {
  if (!sceneEntered || captureMode || !localAvatar) return false;
  const rect = canvas.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return false;
  seatPointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
  seatPointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  seatRaycaster.setFromCamera(seatPointerNdc, camera);

  // Check remote 3D visitors first so clicking someone on the meadow opens @mention chat
  const remoteRoots = [];
  for (const entry of remoteAvatars.values()) {
    if (entry.root && entry.root.visible) remoteRoots.push(entry.root);
  }
  const avatarHits = remoteRoots.length
    ? seatRaycaster.intersectObjects(remoteRoots, true)
    : [];
  const seatHits = meadowSeatPickables.length
    ? seatRaycaster.intersectObjects(meadowSeatPickables, false)
    : [];

  if (
    avatarHits.length > 0 &&
    (seatHits.length === 0 || avatarHits[0].distance <= seatHits[0].distance)
  ) {
    let cur = avatarHits[0].object;
    while (cur && !cur.userData?.remotePlayerId) cur = cur.parent;
    if (cur?.userData?.remotePlayerId) {
      setChatTarget(cur.userData.remotePlayerId, cur.userData.remotePlayerName);
      return true;
    }
  }

  if (seatHits.length) {
    const hit = seatHits[0];
    const seatKey = hit.object.userData?.seatKey;
    if (seatKey) {
      let chosenSeat = null;
      if (seatKey === "bench") {
        const benchSeats = meadowSeats.filter(
          (s) => (s.id === "bench-left" || s.id === "bench-right") && !isSeatOccupiedByRemote(s)
        );
        benchSeats.sort(
          (a, b) =>
            Math.hypot(a.x - hit.point.x, a.z - hit.point.z) -
            Math.hypot(b.x - hit.point.x, b.z - hit.point.z)
        );
        chosenSeat = benchSeats[0] || null;
      } else {
        const target = meadowSeats.find((s) => s.id === seatKey);
        if (target && !isSeatOccupiedByRemote(target)) chosenSeat = target;
      }
      if (chosenSeat && (!activeSeat || activeSeat.id !== chosenSeat.id)) {
        return sitOnSeat(chosenSeat);
      }
    }
  }

  const shrinePickables = meadowCampground?.shrine?.pickables;
  if (shrinePickables?.length) {
    const shrineHits = seatRaycaster.intersectObjects(shrinePickables, false);
    if (shrineHits.length) {
      const u = shrineHits[0].object.userData || {};
      if (u.shrineKind === "wheel") {
        const idx = Number.isInteger(u.wheelIndex)
          ? u.wheelIndex
          : meadowCampground.shrine.wheelIndexFromWorldPoint(shrineHits[0].point);
        spinPrayerWheelInteractive(idx, 5.8, true);
        return true;
      }
      if (u.shrineKind === "cairn" || u.shrineKind === "lamp") {
        triggerPlaceManiStone(false);
        return true;
      }
      if (u.shrineKind === "stupa") {
        toggleStupaPrayer(false);
        return true;
      }
      if (u.shrineKind === "card") {
        const card = meadowCampground.shrine.slotCard(u.slotIndex);
        if (card) {
          openShrineCardModal(card);
          return true;
        }
      }
      if (u.shrineKind === "rope") {
        openShrineModal();
        return true;
      }
      return true;
    }
  }

  // Tap/click open meadow ground to walk there (especially handy on mobile touchscreens)
  if (!modelViewEnabled || !meadowHeightFunction) return false;
  if (seatRaycaster.ray.direction.y >= -0.02) return false;
  let planeY = localAvatar.root.position.y;
  let hitGround = null;
  for (let i = 0; i < 2; i += 1) {
    walkGroundPlane.constant = -planeY;
    hitGround = seatRaycaster.ray.intersectPlane(walkGroundPlane, walkHitPoint);
    if (!hitGround) return false;
    planeY = meadowHeightFunction(hitGround.x, hitGround.z);
  }
  if (!hitGround) return false;
  if (Math.hypot(hitGround.x - avatarWalkOrigin.x, hitGround.z - avatarWalkOrigin.z) > 28) {
    return false;
  }
  if (activeSeat) standUpFromSeat(true);
  walkTarget = clampAvatarPoint(hitGround.x, hitGround.z);
  return true;
}

let suppressTapAction = false;
let wheelDragActive = false;
let lastSwipedWheelIdx = -1;
let wheelLastSoundAt = 0;
let wheelLastBroadcastAt = 0;

function raycastPrayerWheel(clientX, clientY) {
  const shrine = meadowCampground?.shrine;
  const wheelPickables = shrine?.wheelPickables;
  if (!wheelPickables?.length) return -1;
  const rect = canvas.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return -1;
  seatPointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
  seatPointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  seatRaycaster.setFromCamera(seatPointerNdc, camera);
  const hits = seatRaycaster.intersectObjects(wheelPickables, false);
  if (!hits.length) return -1;
  const u = hits[0].object.userData || {};
  if (Number.isInteger(u.wheelIndex)) return u.wheelIndex;
  if (u.wheelRackBox && shrine.wheelIndexFromWorldPoint) {
    return shrine.wheelIndexFromWorldPoint(hits[0].point);
  }
  return -1;
}

function spinPrayerWheelInteractive(wheelIndex, impulse = 5.6, withNeighbors = false) {
  if (!meadowCampground?.shrine?.spinWheel?.(wheelIndex, impulse, withNeighbors)) return false;
  if (localAvatar?.root) {
    triggerAvatarRitual(localAvatar.root, "wheel", meadowCampground?.shrine?.wheelCenter);
  }
  const now = performance.now();
  if (now - wheelLastSoundAt > 95) {
    wheelLastSoundAt = now;
    playShrineSound("wheel", 0.92, wheelIndex);
  }
  if (now - wheelLastBroadcastAt > 1250) {
    wheelLastBroadcastAt = now;
    sendShrineAction("wheel");
  }
  return true;
}

canvas.addEventListener("pointerdown", (event) => {
  if (!sceneEntered) return;
  suppressTapAction = Boolean(
    (musicPanel && !musicPanel.hidden) || (talkPanel && !talkPanel.hidden)
  );
  pointerX = event.clientX;
  pointerY = event.clientY;
  pointerDownX = event.clientX;
  pointerDownY = event.clientY;

  if (!suppressTapAction && !captureMode) {
    const hitWheel = raycastPrayerWheel(event.clientX, event.clientY);
    if (hitWheel >= 0) {
      wheelDragActive = true;
      lastSwipedWheelIdx = hitWheel;
      dragging = false;
      spinPrayerWheelInteractive(hitWheel, 7.2, true);
      canvas.classList.add("dragging");
      canvas.setPointerCapture(event.pointerId);
      return;
    }
  }

  wheelDragActive = false;
  lastSwipedWheelIdx = -1;
  dragging = true;
  canvas.classList.add("dragging");
  canvas.setPointerCapture(event.pointerId);
});

canvas.addEventListener("pointermove", (event) => {
  if (!sceneEntered) return;
  const dx = event.clientX - pointerX;
  const dy = event.clientY - pointerY;
  pointerX = event.clientX;
  pointerY = event.clientY;

  if (wheelDragActive) {
    const hitWheel = raycastPrayerWheel(event.clientX, event.clientY);
    if (hitWheel >= 0 && hitWheel !== lastSwipedWheelIdx) {
      const swipeBoost = 7.2 + Math.min(4.0, Math.hypot(dx, dy) * 0.16);
      if (lastSwipedWheelIdx >= 0 && Math.abs(hitWheel - lastSwipedWheelIdx) > 1) {
        const step = hitWheel > lastSwipedWheelIdx ? 1 : -1;
        for (let wi = lastSwipedWheelIdx + step; wi !== hitWheel; wi += step) {
          meadowCampground?.shrine?.spinWheel?.(wi, swipeBoost * 0.92, false);
        }
      }
      lastSwipedWheelIdx = hitWheel;
      spinPrayerWheelInteractive(hitWheel, swipeBoost, false);
    } else if (hitWheel >= 0 && Math.abs(dx) >= 4) {
      const nudge = Math.min(3.6, Math.abs(dx) * 0.16);
      meadowCampground?.shrine?.spinWheel?.(hitWheel, nudge, true);
    }
    return;
  }

  if (!dragging) return;
  const yawLimit = modelViewEnabled ? 2.45 : 1.18;
  yawTarget = clamp(yawTarget - dx * 0.0032, defaultYaw - yawLimit, defaultYaw + yawLimit);
  pitchTarget = clamp(pitchTarget - dy * 0.00235, -0.02, 0.22);
});

function endDrag(event) {
  const wasWheelDrag = wheelDragActive;
  const wasDragging = dragging;
  const shouldSuppressTap = suppressTapAction;
  wheelDragActive = false;
  lastSwipedWheelIdx = -1;
  dragging = false;
  suppressTapAction = false;
  canvas.classList.remove("dragging");
  if (canvas.hasPointerCapture?.(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
  if (wasWheelDrag) return;
  if (wasDragging && event.type === "pointerup" && !shouldSuppressTap) {
    const moveDist = Math.hypot(event.clientX - pointerDownX, event.clientY - pointerDownY);
    if (moveDist < 6) {
      trySitAtPointer(event.clientX, event.clientY);
    }
  }
}

canvas.addEventListener("pointerup", endDrag);
canvas.addEventListener("pointercancel", endDrag);

function updateRegistrationState() {
  registerButton.disabled = registrationName.value.trim().length === 0;
}

function showCharacterScreen() {
  const name = registrationName.value.trim().slice(0, 20);
  if (!name) {
    registrationName.focus();
    return;
  }
  guestName = name;
  sessionStorage.setItem("still-room-name", guestName);
  entryScreen.classList.add("is-leaving");
  window.setTimeout(() => {
    entryScreen.hidden = true;
  }, 700);
  characterScreen.hidden = false;
  characterScreen.classList.remove("is-leaving");
  window.requestAnimationFrame(() => {
    initCharacterPreview();
    resizeCharacterPreview();
    if (!selectedCharacterId) {
      selectCharacter(characterOptions[0].id);
    } else {
      loadCharacterPreview(selectedCharacterId);
    }
  });
}

function showRegistrationScreen() {
  characterScreen.hidden = true;
  disposeCharacterPreview();
  entryScreen.hidden = false;
  entryScreen.classList.remove("is-leaving");
  if (window.innerWidth > 720) registrationName.focus();
}

let enterHideTimer = null;

function leaveScene() {
  if (!sceneEntered || captureMode) return;
  clearTimeout(enterHideTimer);
  sceneEntered = false;
  pendingQuickEnter = false;
  activeSeat = null;
  nearbySeat = null;
  standExitTarget = null;
  walkTarget = null;
  seated = false;
  activeMoveKeys.clear();
  activeLookKeys.clear();
  setTalkOpen(false);
  setMusicPanelOpen(false);
  setShareModalOpen(false);
  closeShrineModal();
  closeShrineCardModal();
  stopActiveSustainedRituals();
  lastShrinePromptKey = "hidden";
  nearbyShrineZone = null;
  if (shrinePromptButton) {
    shrinePromptButton.hidden = true;
    shrinePromptButton.classList.remove("is-active-ritual", "is-anchored");
    shrinePromptButton.style.left = "";
    shrinePromptButton.style.top = "";
  }
  musicPlayer?.pauseCurrent(false);
  ambiencePlayer?.stop();

  clearTimeout(reconnectTimer);
  chatStarted = false;
  if (socket) {
    const closing = socket;
    socket = null;
    try {
      closing.close();
    } catch {
      // ignore
    }
  }
  for (const id of [...remoteAvatars.keys()]) {
    removeRemoteAvatar(id);
  }
  if (localAvatar) {
    scene.remove(localAvatar.root);
    disposeAvatarInstance(localAvatar.root);
    localAvatar = null;
  }
  document.body.classList.remove("entered");
  if (peoplePanel) peoplePanel.hidden = true;
  if (sitPromptButton) sitPromptButton.hidden = true;
  if (leaveButton) leaveButton.hidden = true;
  if (quickEnterButton) {
    quickEnterButton.disabled = false;
    quickEnterButton.textContent = t("quickEnterBtn");
  }
  if (characterScreen) {
    characterScreen.hidden = true;
    characterScreen.classList.remove("is-leaving");
  }
  if (entryScreen) {
    entryScreen.hidden = false;
    entryScreen.classList.remove("is-leaving");
  }
  updateRegistrationState();
  updateSitPromptUi();
}

leaveButton?.addEventListener("click", leaveScene);

function enterScene() {
  if (
    !realTerrainReady ||
    sceneEntered ||
    !selectedCharacterId ||
    !guestName.trim()
  ) {
    return;
  }
  clearTimeout(enterHideTimer);
  sceneEntered = true;
  sceneEnteredAt = Date.now();
  pendingQuickEnter = false;
  document.body.classList.add("entered");
  entryScreen.classList.add("is-leaving");
  characterScreen.classList.add("is-leaving");
  peoplePanel.hidden = false;
  if (leaveButton) leaveButton.hidden = false;
  createLocalAvatar();
  if (!chatStarted) {
    chatStarted = true;
    connectChat();
  }
  if (musicEnabled) startBackgroundMusic();
  ambiencePlayer?.start();
  enterHideTimer = window.setTimeout(() => {
    if (!sceneEntered) return;
    entryScreen.hidden = true;
    characterScreen.hidden = true;
    disposeCharacterPreview();
    syncVisualizerCanvasSize();
  }, 720);
  // Safety fallback in case avatar load didn't trigger yaks
  window.setTimeout(() => {
    meadowCampground?.loadYaks?.();
  }, 8500);
  canvas.focus();
}

function quickEnterScene() {
  if (sceneEntered) return;
  const typed = registrationName.value.trim().slice(0, 20);
  if (typed) {
    guestName = typed;
  } else if (!guestName || !guestName.trim()) {
    guestName = randomGuestName();
  }
  sessionStorage.setItem("still-room-name", guestName);
  if (!selectedCharacterId) {
    const pick = characterOptions[Math.floor(Math.random() * characterOptions.length)];
    selectedCharacterId = pick.id;
    sessionStorage.setItem("still-room-character", selectedCharacterId);
  }
  if (!realTerrainReady) {
    pendingQuickEnter = true;
    if (quickEnterButton) {
      quickEnterButton.disabled = true;
      quickEnterButton.textContent = t("quickEnterLoading");
    }
    return;
  }
  enterScene();
}

enterButton.addEventListener("click", enterScene);
quickEnterButton?.addEventListener("click", quickEnterScene);
registrationName.addEventListener("input", updateRegistrationState);
registrationForm.addEventListener("submit", (event) => {
  event.preventDefault();
  showCharacterScreen();
});
backToRegistration.addEventListener("click", showRegistrationScreen);

function updatePosture() {
  if (activeSeat) {
    standUpFromSeat(false);
  } else if (nearbySeat) {
    sitOnSeat(nearbySeat);
  }
}

postureButton?.addEventListener("click", updatePosture);
sitPromptButton?.addEventListener("click", updatePosture);
musicButton.addEventListener("click", () => {
  const opening = musicPanel ? musicPanel.hidden : false;
  setMusicPanelOpen(opening);
  if (opening && musicPlayer?.autoplayPending && musicEnabled && sceneEntered) {
    musicPlayer.playCurrent(260);
  }
});
document.addEventListener("pointerdown", (event) => {
  if (!musicPanel || musicPanel.hidden) return;
  if (
    musicPanel.contains(event.target) ||
    musicButton.contains(event.target) ||
    audioVisualizerWrap?.contains(event.target)
  ) {
    return;
  }
  setMusicPanelOpen(false);
});
viewButton.addEventListener("click", () => {
  if (localAvatarLoading && !localAvatar) return;
  setModelView(!modelViewEnabled);
});

function formatStayDuration(ms) {
  const totalSec = Math.max(1, Math.round(ms / 1000));
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return m > 0 ? t("durationMinSec", { m, s }) : t("durationSec", { s });
}

let postcardResetTimer = null;
function exportMountainPostcard() {
  if (!renderer || webglContextLost) return;
  try {
    // Render a fresh frame synchronously before reading the WebGL canvas (no preserveDrawingBuffer overhead)
    renderer.render(scene, camera);
    const srcW = renderer.domElement.width || window.innerWidth;
    const srcH = renderer.domElement.height || window.innerHeight;
    const { canvas: outCanvas, ctx } = createSafe2DCanvas(srcW, srcH);
    ctx.drawImage(renderer.domElement, 0, 0, srcW, srcH);

    // Subtle bottom atmospheric gradient for crisp postcard typography
    const barH = Math.max(110, Math.round(srcH * 0.22));
    const grad = ctx.createLinearGradient(0, srcH - barH, 0, srcH);
    grad.addColorStop(0, "rgba(8, 13, 22, 0)");
    grad.addColorStop(1, "rgba(8, 13, 22, 0.72)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, srcH - barH, srcW, barH);

    const padX = Math.max(24, Math.round(srcW * 0.036));
    const padY = Math.max(22, Math.round(srcH * 0.038));
    const titleSize = Math.max(20, Math.round(Math.min(srcW, srcH) * 0.034));
    const metaSize = Math.max(12, Math.round(titleSize * 0.54));

    const timeText = clockElement?.textContent?.trim() || "--:--";
    const weatherText = (weatherElement?.textContent || "").split("·")[0].trim() || t("weather_0");
    const stayText = formatStayDuration(sceneEnteredAt ? Date.now() - sceneEnteredAt : 1000);
    const metaLine = t("postcardMeta", {
      time: timeText,
      weather: weatherText,
      duration: stayText
    });

    ctx.textAlign = "left";
    ctx.textBaseline = "bottom";
    ctx.fillStyle = "rgba(255, 250, 246, 0.94)";
    ctx.font = `500 ${titleSize}px "STSong", "Songti SC", Georgia, serif`;
    ctx.fillText(t("postcardBrandZh"), padX, srcH - padY - metaSize - 8);

    ctx.fillStyle = "rgba(242, 236, 232, 0.78)";
    ctx.font = `400 ${metaSize}px "Microsoft YaHei UI", "PingFang SC", system-ui, sans-serif`;
    ctx.fillText(metaLine, padX, srcH - padY);

    // Anti-ban watermark split: EN shows short domain; ZH NEVER prints URLs unless user explicitly enables QR
    const isLocalHost = location.hostname === "127.0.0.1" || location.hostname === "localhost";
    const rightMark =
      getLang() === "en"
        ? isLocalHost
          ? "stillbarwa.com"
          : location.host
        : t("postcardFooterZh");

    if (includePostcardQr) {
      const qrSize = Math.max(76, Math.round(Math.min(srcW, srcH) * 0.115));
      drawQrOnCanvas(ctx, getShareTargetUrl(shareOverrideRoom), srcW - padX - qrSize, srcH - padY - qrSize - metaSize - 8, qrSize, 6);
    }

    ctx.textAlign = "right";
    ctx.fillStyle = "rgba(242, 236, 232, 0.56)";
    ctx.font = `400 ${Math.max(11, Math.round(metaSize * 0.92))}px "Microsoft YaHei UI", system-ui, sans-serif`;
    ctx.fillText(rightMark, srcW - padX, srcH - padY);

    const dataUrl = outCanvas.toDataURL("image/png");
    outCanvas.width = 0;
    outCanvas.height = 0;

    const now = new Date();
    const stamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}-${String(now.getHours()).padStart(2, "0")}${String(now.getMinutes()).padStart(2, "0")}`;
    const outcome = presentOrDownloadImage({
      dataUrl,
      filename: `still-room-${stamp}.png`,
      titleKey: "imageSavePostcardTitle"
    });

    if (postcardButton && outcome === "downloaded") {
      postcardButton.classList.add("is-saved");
      postcardButton.textContent = t("postcardSaved");
      clearTimeout(postcardResetTimer);
      postcardResetTimer = window.setTimeout(() => {
        postcardButton.classList.remove("is-saved");
        postcardButton.textContent = t("postcardBtn");
      }, 2400);
    }
  } catch (err) {
    console.warn("[StillRoom] Postcard export failed:", err);
  }
}

postcardButton?.addEventListener("click", exportMountainPostcard);

// ===========================================================================
// Pass Shrine UI, WebAudio ritual chimes, and postcard souvenir export
// ===========================================================================
const shrinePromptButton = document.querySelector("#shrinePromptButton");
const shrinePromptLabel = document.querySelector("#shrinePromptLabel");
const shrineModal = document.querySelector("#shrineModal");
const shrineCloseBtn = document.querySelector("#shrineCloseBtn");
const shrineCatBar = document.querySelector("#shrineCatBar");
const shrineCardForm = document.querySelector("#shrineCardForm");
const shrineCardInput = document.querySelector("#shrineCardInput");
const shrineCharCount = document.querySelector("#shrineCharCount");
const shrineFeedback = document.querySelector("#shrineFeedback");

const shrineCardModal = document.querySelector("#shrineCardModal");
const shrineCardCatLabel = document.querySelector("#shrineCardCatLabel");
const shrineCardBadge = document.querySelector("#shrineCardBadge");
const shrineCardText = document.querySelector("#shrineCardText");
const shrineCardMeta = document.querySelector("#shrineCardMeta");
const shrineCardSaveBtn = document.querySelector("#shrineCardSaveBtn");
const shrineCardRemoveBtn = document.querySelector("#shrineCardRemoveBtn");
const shrineCardCloseBtn = document.querySelector("#shrineCardCloseBtn");

let shrineSelectedCat = "family";
let shrineActiveCard = null;
let shrineFeedbackTimer = null;
let shrineAudioCtx = null;

function playShrineSound(kind, gainScale = 1, pitchIdx = 0) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!shrineAudioCtx) shrineAudioCtx = new AudioCtx();
    if (shrineAudioCtx.state === "suspended") shrineAudioCtx.resume().catch(() => {});
    const ctx = shrineAudioCtx;
    const now = ctx.currentTime;
    const vol = clamp(gainScale, 0.08, 1);

    if (kind === "stone") {
      // Soft dull stone-on-stone clack + faint warm resonance
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(210, now);
      osc.frequency.exponentialRampToValueAtTime(92, now + 0.09);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.14 * vol, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.16);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.18);
    } else if (kind === "bell") {
      // Quiet Tibetan bronze wind bell (fundamental + shimmering overtone)
      for (const [freq, amp, dur] of [
        [1046, 0.08, 2.2],
        [2093, 0.032, 1.5],
        [3140, 0.014, 0.9]
      ]) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.0005, now);
        gain.gain.linearRampToValueAtTime(amp * vol, now + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0004, now + dur);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now);
        osc.stop(now + dur + 0.05);
      }
    } else if (kind === "glow") {
      // Warm soft singing-bowl fifth shimmer
      for (const [freq, amp, dur] of [
        [528, 0.055, 2.6],
        [792, 0.026, 2.1]
      ]) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.0005, now);
        gain.gain.linearRampToValueAtTime(amp * vol, now + 0.18);
        gain.gain.exponentialRampToValueAtTime(0.0004, now + dur);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now);
        osc.stop(now + dur + 0.05);
      }
    } else if (kind === "wheel") {
      // Soft wooden spindle turn (filtered warm rustle + muted low wood thrum)
      // paired with a very faint harmonic Tibetan bronze overtone
      const sampleLen = Math.floor(ctx.sampleRate * 0.22);
      const noiseBuf = ctx.createBuffer(1, sampleLen, ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < sampleLen; i += 1) {
        const env = Math.sin((i / sampleLen) * Math.PI);
        data[i] = (Math.random() * 2 - 1) * env;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuf;
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(340, now);
      bp.Q.setValueAtTime(2.6, now);
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.0005, now);
      nGain.gain.linearRampToValueAtTime(0.045 * vol, now + 0.04);
      nGain.gain.exponentialRampToValueAtTime(0.0004, now + 0.22);
      noise.connect(bp).connect(nGain).connect(ctx.destination);
      noise.start(now);

      const woodOsc = ctx.createOscillator();
      const woodGain = ctx.createGain();
      woodOsc.type = "triangle";
      woodOsc.frequency.setValueAtTime(146, now);
      woodOsc.frequency.exponentialRampToValueAtTime(108, now + 0.16);
      woodGain.gain.setValueAtTime(0.0006, now);
      woodGain.gain.linearRampToValueAtTime(0.042 * vol, now + 0.02);
      woodGain.gain.exponentialRampToValueAtTime(0.0004, now + 0.18);
      woodOsc.connect(woodGain).connect(ctx.destination);
      woodOsc.start(now);
      woodOsc.stop(now + 0.2);

      const pentatonic = [1, 1.06, 1.125, 1.2, 1.25, 1.333];
      const ratio = pentatonic[Math.abs(Math.floor(pitchIdx || 0)) % pentatonic.length];
      for (const [freq, amp, dur] of [
        [880 * ratio, 0.026, 1.55],
        [1320 * ratio, 0.011, 1.1]
      ]) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.0004, now);
        gain.gain.linearRampToValueAtTime(amp * vol, now + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0003, now + dur);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now);
        osc.stop(now + dur + 0.05);
      }
    }
  } catch {
    // WebAudio optional
  }
}

function sendShrineAction(action) {
  if (socket?.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify({ type: "shrine", action }));
  }
}

function showShrineFeedback(msg) {
  if (!shrineFeedback) return;
  shrineFeedback.textContent = msg;
  shrineFeedback.hidden = false;
  clearTimeout(shrineFeedbackTimer);
  shrineFeedbackTimer = window.setTimeout(() => {
    shrineFeedback.hidden = true;
  }, 3600);
}

function isShrineModalOpen() {
  return Boolean(shrineModal && !shrineModal.hidden);
}

function isShrineCardModalOpen() {
  return Boolean(shrineCardModal && !shrineCardModal.hidden);
}

function openShrineModal() {
  if (!shrineModal) return;
  closeShrineCardModal();
  shrineModal.hidden = false;
  shrineCardInput?.focus();
}

function closeShrineModal() {
  if (shrineModal) shrineModal.hidden = true;
}

function openShrineCardModal(card) {
  if (!shrineCardModal || !card) return;
  closeShrineModal();
  shrineActiveCard = card;
  if (shrineCardCatLabel) shrineCardCatLabel.textContent = t(`shrineCat_${card.cat}`);
  if (shrineCardBadge) {
    shrineCardBadge.textContent = card.ambient ? t("shrineCardAmbientBadge") : t("shrineCardOwnBadge");
  }
  if (shrineCardText) shrineCardText.textContent = card.text;
  if (shrineCardMeta) {
    if (card.at) {
      const d = new Date(card.at);
      const dateStr = `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getDate()).padStart(2, "0")}`;
      shrineCardMeta.textContent = card.weather ? `${dateStr} · ${card.weather}` : dateStr;
    } else {
      shrineCardMeta.textContent = t("topbarTitle");
    }
  }
  if (shrineCardRemoveBtn) shrineCardRemoveBtn.hidden = Boolean(card.ambient);
  shrineCardModal.hidden = false;
}

function closeShrineCardModal() {
  if (shrineCardModal) shrineCardModal.hidden = true;
  shrineActiveCard = null;
}

function exportShrineCardImage(card) {
  if (!card || !renderer || webglContextLost) return;
  try {
    renderer.render(scene, camera);
    const outW = 1200;
    const outH = 840;
    const { canvas: outCanvas, ctx } = createSafe2DCanvas(outW, outH);
    const srcW = renderer.domElement.width || window.innerWidth;
    const srcH = renderer.domElement.height || window.innerHeight;
    const scale = Math.max(outW / srcW, outH / srcH);
    const drawW = srcW * scale;
    const drawH = srcH * scale;
    ctx.drawImage(renderer.domElement, (outW - drawW) / 2, (outH - drawH) / 2, drawW, drawH);

    // Subtle dark scrim & warm paper postcard overlay at bottom
    const grad = ctx.createLinearGradient(0, outH * 0.45, 0, outH);
    grad.addColorStop(0, "rgba(8, 13, 22, 0)");
    grad.addColorStop(1, "rgba(8, 13, 22, 0.78)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, outH * 0.45, outW, outH * 0.55);

    const pad = 54;
    ctx.textAlign = "left";
    ctx.textBaseline = "bottom";
    ctx.fillStyle = "rgba(255, 246, 232, 0.72)";
    ctx.font = `500 22px "Microsoft YaHei UI", "PingFang SC", system-ui, sans-serif`;
    ctx.fillText(`${t(`shrineCat_${card.cat}`)} · ${t("topbarTitle")}`, pad, outH - 148);

    ctx.fillStyle = "rgba(255, 251, 246, 0.96)";
    ctx.font = `400 38px "STKaiti", "KaiTi", "Kaiti SC", "STSong", "Songti SC", Georgia, serif`;
    const lines = wrapCanvasText(ctx, card.text, outW - pad * 2, 2);
    lines.forEach((ln, idx) => {
      ctx.fillText(ln, pad, outH - 92 + idx * 48);
    });

    const dataUrl = outCanvas.toDataURL("image/png");
    outCanvas.width = 0;
    outCanvas.height = 0;
    presentOrDownloadImage({
      dataUrl,
      filename: `still-room-shrine-${Date.now()}.png`,
      titleKey: "imageSavePostcardTitle"
    });
  } catch (err) {
    console.warn("[StillRoom] Shrine card export failed:", err);
  }
}

let lastShrinePromptKey = "hidden";
let nearbyShrineZone = null;
let shrinePromptFlashTimer = null;
let sustainedRitualInterval = null;
const shrinePromptProjVec = new THREE.Vector3();

function clearSustainedRitualLoop() {
  if (sustainedRitualInterval) {
    clearInterval(sustainedRitualInterval);
    sustainedRitualInterval = null;
  }
}

function stopActiveSustainedRituals() {
  clearSustainedRitualLoop();
  meadowCampground?.shrine?.setSustainedWheelSpin?.(false);
  if (localAvatar?.root) {
    stopAvatarRitual(localAvatar.root);
  }
  lastShrinePromptKey = "";
  if (localAvatar) updateShrinePromptUi(localAvatar.state.x, localAvatar.state.z);
}

function flashShrinePromptFeedback(expectedZone, flashKey, restoreKey) {
  if (!shrinePromptLabel || nearbyShrineZone !== expectedZone) return;
  shrinePromptLabel.textContent = t(flashKey);
  clearTimeout(shrinePromptFlashTimer);
  shrinePromptFlashTimer = window.setTimeout(() => {
    if (shrinePromptLabel && nearbyShrineZone === expectedZone) {
      shrinePromptLabel.textContent = t(restoreKey);
    }
  }, 4800);
}

function togglePrayerWheels(showModalFeedback = false) {
  if (isLocalSustainedRitual("wheel")) {
    clearSustainedRitualLoop();
    meadowCampground?.shrine?.setSustainedWheelSpin?.(false);
    if (localAvatar?.root) stopAvatarRitual(localAvatar.root, "wheel");
    lastShrinePromptKey = "";
    if (localAvatar) updateShrinePromptUi(localAvatar.state.x, localAvatar.state.z);
    return;
  }
  clearSustainedRitualLoop();
  meadowCampground?.shrine?.setSustainedWheelSpin?.(true);
  if (localAvatar?.root) {
    triggerAvatarRitual(localAvatar.root, "wheel", meadowCampground?.shrine?.wheelCenter, { sustained: true });
  }
  playShrineSound("wheel", 0.92, 0);
  window.setTimeout(() => playShrineSound("wheel", 0.58, 2), 180);
  const now = performance.now();
  if (now - wheelLastBroadcastAt > 1250) {
    wheelLastBroadcastAt = now;
    sendShrineAction("wheel");
  }
  let chimeStep = 1;
  sustainedRitualInterval = window.setInterval(() => {
    if (!sceneEntered || !isLocalSustainedRitual("wheel")) {
      clearSustainedRitualLoop();
      meadowCampground?.shrine?.setSustainedWheelSpin?.(false);
      return;
    }
    playShrineSound("wheel", 0.42, chimeStep % 6);
    chimeStep += 1;
    if (chimeStep % 2 === 0) sendShrineAction("wheel");
  }, 2100);
  lastShrinePromptKey = "";
  if (localAvatar) updateShrinePromptUi(localAvatar.state.x, localAvatar.state.z);
  if (showModalFeedback) showShrineFeedback(t("shrineWheelDone"));
}

function triggerPlaceManiStone(showModalFeedback = false) {
  clearSustainedRitualLoop();
  meadowCampground?.shrine?.setSustainedWheelSpin?.(false);
  if (localAvatar?.root) {
    triggerAvatarRitual(localAvatar.root, "stone", meadowCampground?.shrine?.cairnCenter, { sustained: false });
  }
  window.setTimeout(() => {
    meadowCampground?.shrine?.addStone(true);
    playShrineSound("stone", 1);
    sendShrineAction("stone");
  }, 320);
  flashShrinePromptFeedback("cairn", "shrinePromptCairnDone", "shrinePromptCairn");
  if (showModalFeedback) showShrineFeedback(t("shrineStoneDone"));
}

function toggleStupaPrayer(showModalFeedback = false) {
  if (isLocalSustainedRitual("pray")) {
    clearSustainedRitualLoop();
    if (localAvatar?.root) stopAvatarRitual(localAvatar.root, "pray");
    lastShrinePromptKey = "";
    if (localAvatar) updateShrinePromptUi(localAvatar.state.x, localAvatar.state.z);
    return;
  }
  clearSustainedRitualLoop();
  meadowCampground?.shrine?.setSustainedWheelSpin?.(false);
  const nearCairn = nearbyShrineZone === "cairn";
  meadowCampground?.shrine?.releaseGlow(1, nearCairn);
  if (localAvatar?.root) {
    triggerAvatarRitual(localAvatar.root, "pray", meadowCampground?.shrine?.stupaWorld, { sustained: true });
  }
  playShrineSound("glow", 1);
  sendShrineAction("glow");
  sustainedRitualInterval = window.setInterval(() => {
    if (!sceneEntered || !isLocalSustainedRitual("pray")) {
      clearSustainedRitualLoop();
      return;
    }
    meadowCampground?.shrine?.releaseGlow(0.75, false);
    playShrineSound("glow", 0.36);
  }, 5500);
  lastShrinePromptKey = "";
  if (localAvatar) updateShrinePromptUi(localAvatar.state.x, localAvatar.state.z);
  if (showModalFeedback) showShrineFeedback(t("shrineGlowDone"));
}

function triggerNearbyShrineAction() {
  if (isShrineModalOpen()) {
    closeShrineModal();
    return;
  }
  if (isLocalSustainedRitual("pray") || nearbyShrineZone === "prayer") {
    toggleStupaPrayer(false);
    return;
  }
  if (isLocalSustainedRitual("wheel") || nearbyShrineZone === "wheel") {
    togglePrayerWheels(false);
    return;
  }
  if (nearbyShrineZone === "cairn") {
    triggerPlaceManiStone(false);
    return;
  }
  if (nearbyShrineZone === "rope") {
    openShrineModal();
    return;
  }
}

function positionShrinePromptNearObject() {
  if (!shrinePromptButton || shrinePromptButton.hidden || !nearbyShrineZone) return;
  const anchor = meadowCampground?.shrine?.promptAnchors?.[nearbyShrineZone];
  if (!anchor) {
    shrinePromptButton.classList.remove("is-anchored");
    shrinePromptButton.style.left = "";
    shrinePromptButton.style.top = "";
    return;
  }
  shrinePromptProjVec.copy(anchor).project(camera);
  if (shrinePromptProjVec.z >= 1 || shrinePromptProjVec.z < -1) {
    shrinePromptButton.classList.remove("is-anchored");
    shrinePromptButton.style.left = "";
    shrinePromptButton.style.top = "";
    return;
  }
  const vw = window.innerWidth || 1280;
  const vh = window.innerHeight || 720;
  const rawX = (shrinePromptProjVec.x * 0.5 + 0.5) * vw;
  const rawY = (-shrinePromptProjVec.y * 0.5 + 0.5) * vh;
  const x = clamp(rawX, 112, vw - 112);
  const y = clamp(rawY, 96, vh - 128);
  shrinePromptButton.classList.add("is-anchored");
  shrinePromptButton.style.left = `${Math.round(x)}px`;
  shrinePromptButton.style.top = `${Math.round(y)}px`;
}

function updateShrinePromptUi(x, z) {
  if (!shrinePromptButton) return;
  const shrine = meadowCampground?.shrine;
  const prayingNow = isLocalSustainedRitual("pray");
  const spinningNow = isLocalSustainedRitual("wheel");
  let zone = null;
  if (shrine && sceneEntered && !captureMode && modelViewEnabled && !activeSeat) {
    if (prayingNow) {
      zone = "prayer";
    } else if (spinningNow) {
      zone = "wheel";
    } else {
      const dStupa = shrine.stupaWorld ? Math.hypot(x - shrine.stupaWorld.x, z - shrine.stupaWorld.z) : Infinity;
      const dCairn = shrine.cairnCenter ? Math.hypot(x - shrine.cairnCenter.x, z - shrine.cairnCenter.z) : Infinity;
      const dWheel = shrine.wheelCenter ? Math.hypot(x - shrine.wheelCenter.x, z - shrine.wheelCenter.z) : Infinity;
      const dRope = shrine.ropeCenter ? Math.hypot(x - shrine.ropeCenter.x, z - shrine.ropeCenter.z) : Infinity;

      const candidates = [
        { id: "rope", dist: dRope, max: 2.9 },
        { id: "cairn", dist: dCairn, max: 2.6 },
        { id: "wheel", dist: dWheel, max: 2.9 },
        { id: "prayer", dist: dStupa, max: 3.6 }
      ].filter((c) => c.dist <= c.max);
      candidates.sort((a, b) => a.dist - b.dist);
      if (candidates.length) zone = candidates[0].id;
    }
  }
  nearbyShrineZone = zone;
  const activeFlag = prayingNow || spinningNow;
  const key = zone ? `${zone}:${activeFlag ? "active" : "idle"}:${getLang()}` : "hidden";
  if (key === lastShrinePromptKey) return;
  lastShrinePromptKey = key;
  if (!zone) {
    shrinePromptButton.hidden = true;
    shrinePromptButton.classList.remove("is-active-ritual", "is-anchored");
    shrinePromptButton.style.left = "";
    shrinePromptButton.style.top = "";
    return;
  }
  let labelKey = "shrinePrompt";
  let titleKey = "shrinePromptTitle";
  if (zone === "prayer") {
    labelKey = prayingNow ? "shrinePromptStopPray" : "shrinePrompt";
    titleKey = prayingNow ? "shrinePromptStopPrayTitle" : "shrinePromptTitle";
  } else if (zone === "wheel") {
    labelKey = spinningNow ? "shrinePromptStopWheel" : "shrinePromptWheel";
    titleKey = spinningNow ? "shrinePromptStopWheelTitle" : "shrinePromptWheelTitle";
  } else if (zone === "cairn") {
    labelKey = "shrinePromptCairn";
    titleKey = "shrinePromptCairnTitle";
  } else if (zone === "rope") {
    labelKey = "shrinePromptRope";
    titleKey = "shrinePromptRopeTitle";
  }
  shrinePromptButton.classList.toggle("is-active-ritual", activeFlag);
  if (shrinePromptLabel) shrinePromptLabel.textContent = t(labelKey);
  shrinePromptButton.title = t(titleKey);
  shrinePromptButton.hidden = false;
  positionShrinePromptNearObject();
}

shrinePromptButton?.addEventListener("click", triggerNearbyShrineAction);
shrineCloseBtn?.addEventListener("click", closeShrineModal);
shrineModal?.addEventListener("click", (e) => {
  if (e.target === shrineModal) closeShrineModal();
});

window.__stillRoomShrineStatus = () => meadowCampground?.shrine?.getDebugInfo?.() || null;

shrineCatBar?.addEventListener("click", (e) => {
  const btn = e.target.closest?.(".shrine-cat");
  if (!btn) return;
  const cat = btn.dataset.cat;
  if (!SHRINE_CATEGORIES.includes(cat)) return;
  shrineSelectedCat = cat;
  for (const el of shrineCatBar.querySelectorAll(".shrine-cat")) {
    el.classList.toggle("is-active", el === btn);
  }
});

shrineCardInput?.addEventListener("input", () => {
  if (shrineCharCount) {
    shrineCharCount.textContent = `${shrineCardInput.value.length} / 40`;
  }
});

shrineCardForm?.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = String(shrineCardInput?.value || "").trim().slice(0, 40);
  if (!text) return;
  const card = meadowCampground?.shrine?.hangCard(shrineSelectedCat, text);
  if (!card) {
    showShrineFeedback(t("shrineCardFull"));
    return;
  }
  playShrineSound("bell", 1);
  sendShrineAction("card");
  if (shrineCardInput) shrineCardInput.value = "";
  if (shrineCharCount) shrineCharCount.textContent = "0 / 40";
  showShrineFeedback(t("shrineCardDone"));
});

shrineCardCloseBtn?.addEventListener("click", closeShrineCardModal);
shrineCardModal?.addEventListener("click", (e) => {
  if (e.target === shrineCardModal) closeShrineCardModal();
});
shrineCardSaveBtn?.addEventListener("click", () => {
  if (shrineActiveCard) exportShrineCardImage(shrineActiveCard);
});
shrineCardRemoveBtn?.addEventListener("click", () => {
  if (shrineActiveCard && !shrineActiveCard.ambient) {
    meadowCampground?.shrine?.removeCard(shrineActiveCard.id);
    closeShrineCardModal();
  }
});

const POSTCARD_QR_KEY = "still-room-postcard-qr";
let includePostcardQr = false;
try {
  includePostcardQr = localStorage.getItem(POSTCARD_QR_KEY) === "1";
} catch {
  includePostcardQr = false;
}
if (postcardQrCheckbox) {
  postcardQrCheckbox.checked = includePostcardQr;
  postcardQrCheckbox.addEventListener("change", () => {
    includePostcardQr = Boolean(postcardQrCheckbox.checked);
    try {
      localStorage.setItem(POSTCARD_QR_KEY, includePostcardQr ? "1" : "0");
    } catch {
      // ignore
    }
  });
}

function getShareTargetUrl(overrideRoom = null) {
  const isLocal = location.hostname === "127.0.0.1" || location.hostname === "localhost";
  const baseOrigin = isLocal ? "https://stillbarwa.com" : location.origin;
  const u = new URL("/", baseOrigin);
  const effectiveRoom = overrideRoom || (explicitRoomParam ? roomId : null);
  if (effectiveRoom && !/^mountain(?:-(?:zh|en))?(?:-\d+)?$/.test(effectiveRoom)) {
    u.searchParams.set("room", effectiveRoom);
  }
  if (getLang() === "en") {
    u.searchParams.set("lang", "en");
  }
  return u.toString();
}

function drawQrOnCanvas(ctx, text, x, y, size, quietPad = 10) {
  if (typeof window.qrcode !== "function") return false;
  try {
    const qr = window.qrcode(0, "M");
    qr.addData(String(text || "https://stillbarwa.com"));
    qr.make();
    const count = qr.getModuleCount();
    const inner = Math.max(32, size - quietPad * 2);
    const cell = inner / count;
    ctx.save();
    ctx.fillStyle = "#ffffff";
    const radius = Math.min(12, Math.round(size * 0.06));
    ctx.beginPath();
    ctx.roundRect(x, y, size, size, radius);
    ctx.fill();
    ctx.fillStyle = "#101927";
    for (let r = 0; r < count; r += 1) {
      for (let c = 0; c < count; c += 1) {
        if (!qr.isDark(r, c)) continue;
        const rx = x + quietPad + c * cell;
        const ry = y + quietPad + r * cell;
        ctx.fillRect(Math.floor(rx), Math.floor(ry), Math.ceil(cell), Math.ceil(cell));
      }
    }
    ctx.restore();
    return true;
  } catch {
    return false;
  }
}

let shareOverrideRoom = null;
let deferredPwaPrompt = null;
let pendingShareFile = null;
let pendingShareTitle = "";

const deviceUa = navigator.userAgent || "";
const isIosDevice =
  /iPhone|iPad|iPod/i.test(deviceUa) ||
  (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const isAndroidDevice = /Android/i.test(deviceUa);
const isWechatOrQq = /MicroMessenger|QQ\//i.test(deviceUa);
const isTouchMobile = isIosDevice || isAndroidDevice || /Mobile/i.test(deviceUa);
const isStandalonePwa =
  Boolean(window.matchMedia?.("(display-mode: standalone)")?.matches) ||
  window.navigator.standalone === true;

function isMobileShareUi() {
  return isTouchMobile || window.innerWidth <= 720;
}

function dataUrlToPngFile(dataUrl, filename) {
  try {
    const commaIdx = dataUrl.indexOf(",");
    if (commaIdx < 0) return null;
    const bin = atob(dataUrl.slice(commaIdx + 1));
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i += 1) {
      bytes[i] = bin.charCodeAt(i);
    }
    return new File([bytes], filename, { type: "image/png" });
  } catch {
    return null;
  }
}

function setImageSaveModalOpen(open) {
  if (!imageSaveModal) return;
  imageSaveModal.hidden = !open;
  if (!open) {
    pendingShareFile = null;
    pendingShareTitle = "";
  }
}

function presentOrDownloadImage({ dataUrl, filename, titleKey }) {
  if (!isMobileShareUi() || !imageSaveModal || !imageSavePreview) {
    const link = document.createElement("a");
    link.href = dataUrl;
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
    return "downloaded";
  }

  imageSavePreview.src = dataUrl;
  if (imageSaveTitle) imageSaveTitle.textContent = t(titleKey);
  if (imageSaveTip) imageSaveTip.textContent = t("imageSaveTip");
  if (imageSaveDoneBtn) imageSaveDoneBtn.textContent = t("imageSaveBack");

  pendingShareTitle = t(titleKey);
  pendingShareFile = dataUrlToPngFile(dataUrl, filename);
  let canNativeShare = false;
  try {
    canNativeShare = Boolean(
      pendingShareFile &&
        typeof navigator.share === "function" &&
        typeof navigator.canShare === "function" &&
        navigator.canShare({ files: [pendingShareFile] })
    );
  } catch {
    canNativeShare = false;
  }
  if (imageSaveNativeShareBtn) {
    imageSaveNativeShareBtn.hidden = !canNativeShare;
    imageSaveNativeShareBtn.textContent = t("imageSaveNativeShare");
  }
  setImageSaveModalOpen(true);
  return "previewed";
}

imageSaveCloseBtn?.addEventListener("click", () => setImageSaveModalOpen(false));
imageSaveDoneBtn?.addEventListener("click", () => setImageSaveModalOpen(false));
imageSaveModal?.addEventListener("pointerdown", (event) => {
  if (event.target === imageSaveModal) setImageSaveModalOpen(false);
});
imageSaveNativeShareBtn?.addEventListener("click", async () => {
  if (!pendingShareFile || typeof navigator.share !== "function") return;
  try {
    await navigator.share({
      files: [pendingShareFile],
      title: pendingShareTitle || "Still Room"
    });
  } catch {
    // User cancelled share sheet or browser declined; preview image remains open for long-press save
  }
});

function syncShareModalDeviceUi() {
  const mobile = isMobileShareUi();
  if (shareDownloadQrBtn) {
    shareDownloadQrBtn.textContent = mobile ? t("shareSaveQrMobile") : t("shareSaveQr");
  }
  if (shareQrLongPressHint) {
    shareQrLongPressHint.hidden = !mobile;
    shareQrLongPressHint.textContent = t("shareQrLongPress");
  }
  if (sharePwaTip) {
    if (isStandalonePwa) {
      sharePwaTip.hidden = true;
    } else {
      sharePwaTip.hidden = false;
      if (isWechatOrQq) {
        sharePwaTip.textContent = t("sharePwaTipWechat");
      } else if (isIosDevice) {
        sharePwaTip.textContent = t("sharePwaTipIos");
      } else if (deferredPwaPrompt) {
        sharePwaTip.textContent = t("sharePwaTipAndroidPrompt");
      } else if (isAndroidDevice) {
        sharePwaTip.textContent = t("sharePwaTipAndroid");
      } else if (mobile) {
        sharePwaTip.textContent = t("sharePwaTip");
      } else {
        sharePwaTip.textContent = t("sharePwaTipDesktop");
      }
    }
  }
}

syncShareModalDeviceUi();

function renderShareQr() {
  const url = getShareTargetUrl(shareOverrideRoom);
  if (shareUrlText) {
    shareUrlText.textContent = url.replace(/^https?:\/\//, "").replace(/\/$/, "");
  }
  if (shareQrImg) {
    const { canvas: qrCanvas, ctx } = createSafe2DCanvas(360, 360);
    if (ctx) {
      drawQrOnCanvas(ctx, url, 0, 0, 360, 22);
      shareQrImg.src = qrCanvas.toDataURL("image/png");
    }
    qrCanvas.width = 0;
    qrCanvas.height = 0;
  }
  syncShareModalDeviceUi();
  return url;
}

function setShareModalOpen(open) {
  if (!shareModal) return;
  shareModal.hidden = !open;
  if (open) {
    renderShareQr();
  }
}

shareButton?.addEventListener("click", () => setShareModalOpen(true));
shareCloseBtn?.addEventListener("click", () => setShareModalOpen(false));
shareModal?.addEventListener("pointerdown", (event) => {
  if (event.target === shareModal) setShareModalOpen(false);
});

shareCopyBtn?.addEventListener("click", async () => {
  const url = getShareTargetUrl(shareOverrideRoom);
  try {
    await navigator.clipboard.writeText(url);
  } catch {
    const ta = document.createElement("textarea");
    ta.value = url;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.append(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
  }
  shareCopyBtn.textContent = t("shareCopied");
  window.setTimeout(() => {
    shareCopyBtn.textContent = t("shareCopy");
  }, 2000);
});

sharePrivateRoomBtn?.addEventListener("click", () => {
  const code = `barwa-${Math.floor(100 + Math.random() * 900)}`;
  shareOverrideRoom = code;
  roomId = code;
  const nextUrl = new URL(location.href);
  nextUrl.searchParams.set("room", code);
  window.history.replaceState({}, "", nextUrl.toString());
  renderShareQr();
  if (socket) {
    try {
      socket.close();
    } catch {
      // ignore
    }
    connectChat();
  }
  sharePrivateRoomBtn.textContent = t("sharePrivateRoomReady");
  window.setTimeout(() => {
    sharePrivateRoomBtn.textContent = t("sharePrivateRoom");
  }, 2400);
});

shareDownloadQrBtn?.addEventListener("click", () => {
  const url = getShareTargetUrl(shareOverrideRoom);
  const w = 640;
  const h = 790;
  const { canvas: c, ctx } = createSafe2DCanvas(w, h);
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, "#0d1728");
  grad.addColorStop(0.58, "#182942");
  grad.addColorStop(1, "#121c2a");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(246, 214, 184, 0.85)";
  ctx.font = '400 16px "Microsoft YaHei UI", system-ui, sans-serif';
  ctx.fillText("STILL ROOM · NAMCHA BARWA", w / 2, 72);

  ctx.fillStyle = "#fff8f2";
  ctx.font = '500 34px "STSong", "Songti SC", Georgia, serif';
  ctx.fillText(t("postcardBrandZh"), w / 2, 126);

  ctx.fillStyle = "rgba(240, 232, 228, 0.72)";
  ctx.font = '400 18px "Microsoft YaHei UI", "PingFang SC", system-ui, sans-serif';
  ctx.fillText(
    getLang() === "en"
      ? "Take five quiet minutes before Namcha Barwa"
      : "今晚不想回消息的时候，去南迦巴瓦山前坐五分钟",
    w / 2,
    166
  );

  drawQrOnCanvas(ctx, url, (w - 360) / 2, 218, 360, 22);

  ctx.fillStyle = "rgba(246, 214, 184, 0.92)";
  ctx.font = '500 20px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
  ctx.fillText(url.replace(/^https?:\/\//, "").replace(/\/$/, ""), w / 2, 636);

  ctx.fillStyle = "rgba(232, 230, 238, 0.56)";
  ctx.font = '400 16px "Microsoft YaHei UI", "PingFang SC", system-ui, sans-serif';
  ctx.fillText(t("shareSubtitle"), w / 2, 684);

  const dataUrl = c.toDataURL("image/png");
  c.width = 0;
  c.height = 0;

  const outcome = presentOrDownloadImage({
    dataUrl,
    filename: "stillbarwa-qr.png",
    titleKey: "imageSaveQrTitle"
  });
  if (outcome === "downloaded") {
    shareDownloadQrBtn.textContent = t("shareSavedQr");
    window.setTimeout(() => {
      syncShareModalDeviceUi();
    }, 2400);
  }
});

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  deferredPwaPrompt = event;
  if (pwaInstallBtn) pwaInstallBtn.hidden = false;
  syncShareModalDeviceUi();
});

pwaInstallBtn?.addEventListener("click", async () => {
  if (!deferredPwaPrompt) return;
  try {
    deferredPwaPrompt.prompt();
    const choice = await deferredPwaPrompt.userChoice;
    if (choice?.outcome === "accepted") {
      pwaInstallBtn.textContent = t("pwaInstalled");
      pwaInstallBtn.disabled = true;
    }
  } catch {
    // ignore
  }
  deferredPwaPrompt = null;
});

// Unregister any previously installed Service Worker so mobile Safari never hits SW navigation errors
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .getRegistrations()
      .then((regs) => Promise.all(regs.map((r) => r.unregister())))
      .catch(() => {});
  });
}

// Clickable bottom shortcut hints (so clicking "T 聊天" etc. works intuitively!)
hintSitBtn?.addEventListener("click", () => {
  if (!sceneEntered) return;
  if (activeSeat) standUpFromSeat(false);
  else if (nearbySeat) sitOnSeat(nearbySeat);
});
viewHint?.addEventListener("click", () => {
  if (!sceneEntered) return;
  setModelView(!modelViewEnabled);
});
hintChatBtn?.addEventListener("click", () => {
  if (!sceneEntered) return;
  setTalkOpen(talkPanel.hidden);
});
hintMusicBtn?.addEventListener("click", () => {
  if (!sceneEntered) return;
  setMusicPanelOpen(musicPanel ? musicPanel.hidden : false);
});

window.addEventListener("keydown", (event) => {
  if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
    if (event.key === "Escape") {
      closeShrineModal();
      closeShrineCardModal();
    }
    return;
  }
  if (event.key === "Escape" && (isShrineModalOpen() || isShrineCardModalOpen())) {
    closeShrineModal();
    closeShrineCardModal();
    return;
  }
  if (sceneEntered && !captureMode && (event.key === "f" || event.key === "F")) {
    triggerNearbyShrineAction();
    return;
  }
  if (!sceneEntered) {
    if (event.key === "Enter") enterScene();
    return;
  }
  const key = event.key.toLowerCase();
  if (key === "arrowleft" || (!modelViewEnabled && key === "a")) {
    event.preventDefault();
    activeLookKeys.add("left");
  }
  if (key === "arrowright" || (!modelViewEnabled && key === "d")) {
    event.preventDefault();
    activeLookKeys.add("right");
  }
  if (modelViewEnabled && key === "w") {
    event.preventDefault();
    if (activeSeat) standUpFromSeat(true);
    activeMoveKeys.add("forward");
  }
  if (modelViewEnabled && key === "s") {
    event.preventDefault();
    if (activeSeat) standUpFromSeat(true);
    activeMoveKeys.add("back");
  }
  if (modelViewEnabled && key === "a") {
    event.preventDefault();
    if (activeSeat) standUpFromSeat(true);
    activeMoveKeys.add("left");
  }
  if (modelViewEnabled && key === "d") {
    event.preventDefault();
    if (activeSeat) standUpFromSeat(true);
    activeMoveKeys.add("right");
  }
  if (key === "e" && !event.repeat) {
    event.preventDefault();
    if (activeSeat) {
      standUpFromSeat(false);
    } else if (nearbySeat) {
      sitOnSeat(nearbySeat);
    }
  }
  if (key === "v" && !event.repeat) {
    event.preventDefault();
    setModelView(!modelViewEnabled);
  }
  if (key === "t" && !event.repeat) {
    event.preventDefault();
    setTalkOpen(talkPanel.hidden);
  }
  if (key === "m" && !event.repeat) {
    event.preventDefault();
    setMusicPanelOpen(musicPanel ? musicPanel.hidden : false);
  }
  if (event.key === "Escape") {
    setTalkOpen(false);
    setMusicPanelOpen(false);
    setShareModalOpen(false);
  }
});

window.addEventListener("keyup", (event) => {
  const key = event.key.toLowerCase();
  if (key === "arrowleft" || key === "a") activeLookKeys.delete("left");
  if (key === "arrowright" || key === "d") activeLookKeys.delete("right");
  if (key === "w") activeMoveKeys.delete("forward");
  if (key === "s") activeMoveKeys.delete("back");
  if (key === "a") activeMoveKeys.delete("left");
  if (key === "d") activeMoveKeys.delete("right");
});

window.addEventListener("blur", () => {
  activeLookKeys.clear();
  activeMoveKeys.clear();
});

function setTalkOpen(open) {
  talkPanel.hidden = !open;
  talkToggle.setAttribute("aria-expanded", String(open));
  if (!open) {
    hideMentionMenu();
    talkInput.blur();
  } else if (activeChatMode === "free" && window.innerWidth > 720) {
    talkInput.focus();
  }
}

talkToggle.addEventListener("click", () => setTalkOpen(talkPanel.hidden));
talkClose?.addEventListener("click", () => setTalkOpen(false));
document.addEventListener("pointerdown", (event) => {
  if (!talkPanel || talkPanel.hidden) return;
  if (talk.contains(event.target) || peoplePanel?.contains(event.target)) return;
  setTalkOpen(false);
});

function setPeoplePanelCollapsed(collapsed, persist = true) {
  if (!peoplePanel || !peopleToggle) return;
  const isCollapsed = Boolean(collapsed);
  peoplePanel.classList.toggle("is-collapsed", isCollapsed);
  peopleToggle.setAttribute("aria-expanded", String(!isCollapsed));
  peopleToggle.title = isCollapsed ? t("peopleExpand") : t("peopleCollapse");
  if (persist) {
    try {
      localStorage.setItem("still-room-people-collapsed", isCollapsed ? "1" : "0");
    } catch {
      // Ignore storage errors.
    }
  }
}

try {
  if (localStorage.getItem("still-room-people-collapsed") === "1") {
    setPeoplePanelCollapsed(true, false);
  }
} catch {
  // Ignore storage errors.
}
peopleToggle?.addEventListener("click", () => {
  setPeoplePanelCollapsed(!peoplePanel.classList.contains("is-collapsed"));
});

const storedName = sessionStorage.getItem("still-room-name");
const requestedName = (params.get("name") || "").trim().slice(0, 20);
let guestNameIsAuto = !requestedName && !storedName;
let guestName = requestedName || storedName || randomGuestName();
sessionStorage.setItem("still-room-name", guestName);
registrationName.value = requestedName || storedName || "";
updateRegistrationState();
if (!captureMode) {
  renderCharacterOptions();
}

let socket = null;
let reconnectTimer = null;
let lastChatAt = 0;
let reconnectDelayMs = 2500;
let lastPresenceCount = 1;
let connectionStatusKey = "chatConnecting";
let connectionCustomError = null;

function refreshConnectionLabels() {
  if (presenceElement) {
    presenceElement.textContent = t("chatPresence", { n: lastPresenceCount });
  }
  if (connectionElement) {
    connectionElement.textContent = connectionCustomError || t(connectionStatusKey);
  }
}

refreshConnectionLabels();

function connectChat() {
  clearTimeout(reconnectTimer);
  const protocol = location.protocol === "https:" ? "wss:" : "ws:";
  socket = new WebSocket(
    `${protocol}//${location.host}/chat?room=${encodeURIComponent(roomId)}&name=${encodeURIComponent(guestName)}`
  );
  connectionCustomError = null;
  connectionStatusKey = "chatConnecting";
  refreshConnectionLabels();

  socket.addEventListener("open", () => {
    reconnectDelayMs = 2500;
    sendAvatarState(true);
    connectionCustomError = null;
    connectionStatusKey = "chatConnected";
    refreshConnectionLabels();
  });

  socket.addEventListener("message", (event) => {
    try {
      const packet = JSON.parse(event.data);
      if (packet.type === "error") {
        if (packet.code === "solo-mode" || packet.code === "room-full") {
          connectionCustomError = null;
          connectionStatusKey = "chatSoloMode";
          reconnectDelayMs = 45000;
        } else {
          connectionCustomError = packet.message || null;
          connectionStatusKey = "chatErrorFallback";
          reconnectDelayMs = 15000;
        }
        refreshConnectionLabels();
        return;
      }
      if (packet.type === "presence") {
        lastPresenceCount = Number(packet.count) || 1;
        refreshConnectionLabels();
      }
      if (packet.type === "room-state") {
        if (packet.chatMode === "presets" || packet.chatMode === "free") {
          activeChatMode = packet.chatMode;
          applyChatModeUi();
        }
        syncRoomPlayers(packet);
        sendAvatarState(true);
      }
      if (packet.type === "avatar") {
        handleAvatarPlayer(packet.player);
      }
      if (packet.type === "leave") {
        removeRemoteAvatar(packet.id);
      }
      if (packet.type === "notice") {
        const msg =
          packet.code === "chat-filtered"
            ? t("chatFilteredNotice")
            : packet.code === "chat-rate-limit"
              ? t("chatRateNotice")
              : packet.message;
        if (msg) appendSystemNotice(msg);
      }
      if (packet.type === "shrine") {
        meadowCampground?.shrine?.remoteRitual(packet.action);
        if (packet.fromId) {
          const remote = remoteAvatars.get(String(packet.fromId));
          if (remote?.root) {
            const gestureMap = { glow: "pray", wheel: "wheel", stone: "stone" };
            const gesture = gestureMap[packet.action];
            if (gesture) triggerAvatarRitual(remote.root, gesture);
          }
        }
        if (packet.action === "stone") playShrineSound("stone", 0.35);
        else if (packet.action === "glow") playShrineSound("glow", 0.35);
        else if (packet.action === "card") playShrineSound("bell", 0.4);
        else if (packet.action === "wheel") playShrineSound("wheel", 0.32, 2);
      }
      if (packet.type === "chat") {
        appendMessage(packet.name, packet.text);
        showOverheadChatBubble({
          fromId: packet.fromId,
          name: packet.name,
          text: packet.text,
          isWhisper: Boolean(packet.toId)
        });
      }
    } catch {
      // Ignore malformed packets.
    }
  });

  socket.addEventListener("close", () => {
    if (!sceneEntered) return;
    if (reconnectDelayMs <= 2500) {
      connectionCustomError = null;
      connectionStatusKey = "chatOffline";
      refreshConnectionLabels();
    }
    reconnectTimer = window.setTimeout(connectChat, reconnectDelayMs);
  });

  socket.addEventListener("error", () => {
    connectionCustomError = null;
    connectionStatusKey = "chatUnstable";
    refreshConnectionLabels();
  });
}

function appendSystemNotice(text) {
  if (!messagesElement || !text) return;
  const notice = document.createElement("p");
  notice.className = "message is-system";
  notice.textContent = text;
  messagesElement.append(notice);
  messagesElement.scrollTop = messagesElement.scrollHeight;
  while (messagesElement.children.length > 8) messagesElement.firstElementChild?.remove();
  window.setTimeout(() => {
    notice.style.opacity = "0";
    window.setTimeout(() => notice.remove(), 400);
  }, 6000);
}

function appendMessage(name, text) {
  const message = document.createElement("p");
  message.className = "message";
  if (guestName && name !== guestName && String(text).includes(`@${guestName}`)) {
    message.classList.add("is-mentioned-me");
  }
  const author = document.createElement("strong");
  author.textContent = name;
  message.append(author);
  const parts = String(text || "").split(/(@[^\s@]+)/g);
  for (const part of parts) {
    if (!part) continue;
    if (part.startsWith("@")) {
      const span = document.createElement("span");
      span.className = "message-mention";
      span.textContent = part;
      message.append(span);
    } else {
      message.append(document.createTextNode(part));
    }
  }
  messagesElement.append(message);
  messagesElement.scrollTop = messagesElement.scrollHeight;
  while (messagesElement.children.length > 8) messagesElement.firstElementChild?.remove();
  window.setTimeout(() => {
    message.style.opacity = "0";
    message.style.transform = "translateY(-4px)";
    window.setTimeout(() => message.remove(), 400);
  }, 22000);
}

// @mention autocomplete dropdown inside chat input
let mentionCandidates = [];
let mentionSelectedIndex = 0;
let mentionTriggerRange = null;

function hideMentionMenu() {
  mentionCandidates = [];
  mentionTriggerRange = null;
  if (mentionMenu) mentionMenu.hidden = true;
}

function getMentionablePeople(query = "") {
  const q = query.trim().toLowerCase();
  const list = [];
  for (const entry of remoteAvatars.values()) {
    const p = entry.target;
    if (!p?.name) continue;
    if (q && !p.name.toLowerCase().includes(q)) continue;
    list.push({
      id: String(p.id),
      name: p.name,
      character: p.character,
      seated: Boolean(p.seated)
    });
  }
  return list;
}

function applyMentionSelection(person) {
  if (!person || !mentionTriggerRange) return;
  const val = talkInput.value;
  const before = val.slice(0, mentionTriggerRange.start);
  const after = val.slice(mentionTriggerRange.end);
  const insertion = `@${person.name} `;
  talkInput.value = before + insertion + after;
  const nextCursor = (before + insertion).length;
  talkInput.focus();
  talkInput.setSelectionRange(nextCursor, nextCursor);
  hideMentionMenu();
}

function renderMentionMenu() {
  if (!mentionMenu) return;
  if (!mentionCandidates.length) {
    hideMentionMenu();
    return;
  }
  mentionSelectedIndex = clamp(mentionSelectedIndex, 0, mentionCandidates.length - 1);
  mentionMenu.replaceChildren();
  mentionCandidates.forEach((person, idx) => {
    const character = getCharacterOption(person.character);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "mention-item";
    btn.classList.toggle("is-selected", idx === mentionSelectedIndex);
    btn.setAttribute("role", "option");
    btn.setAttribute("aria-selected", String(idx === mentionSelectedIndex));
    const img = document.createElement("img");
    img.src = character.portraitFile ? assetUrl(character.portraitFile) : makeCharacterPortrait(character);
    img.alt = "";
    const label = document.createElement("strong");
    label.textContent = `@${person.name}`;
    const state = document.createElement("span");
    state.textContent = person.seated ? t("peopleOtherSeated") : t("peopleOtherLooking");
    btn.append(img, label, state);
    btn.addEventListener("mousedown", (e) => {
      e.preventDefault();
      applyMentionSelection(person);
    });
    mentionMenu.append(btn);
  });
  mentionMenu.hidden = false;
}

function updateMentionAutocomplete() {
  if (!mentionMenu || talkPanel.hidden) {
    hideMentionMenu();
    return;
  }
  const cursor = talkInput.selectionStart ?? talkInput.value.length;
  const beforeCursor = talkInput.value.slice(0, cursor);
  const match = beforeCursor.match(/(?:^|\s)@([^\s@]*)$/);
  if (!match) {
    hideMentionMenu();
    return;
  }
  const query = match[1] || "";
  const atOffset = beforeCursor.lastIndexOf("@");
  mentionTriggerRange = { start: atOffset, end: cursor };
  mentionCandidates = getMentionablePeople(query);
  mentionSelectedIndex = 0;
  renderMentionMenu();
}

talkInput.addEventListener("input", updateMentionAutocomplete);
talkInput.addEventListener("click", updateMentionAutocomplete);
talkInput.addEventListener("blur", () => {
  window.setTimeout(hideMentionMenu, 140);
});
talkInput.addEventListener("keydown", (event) => {
  if (!mentionMenu || mentionMenu.hidden || !mentionCandidates.length) return;
  if (event.key === "ArrowDown") {
    event.preventDefault();
    mentionSelectedIndex = (mentionSelectedIndex + 1) % mentionCandidates.length;
    renderMentionMenu();
  } else if (event.key === "ArrowUp") {
    event.preventDefault();
    mentionSelectedIndex =
      (mentionSelectedIndex - 1 + mentionCandidates.length) % mentionCandidates.length;
    renderMentionMenu();
  } else if (event.key === "Enter" || event.key === "Tab") {
    event.preventDefault();
    applyMentionSelection(mentionCandidates[mentionSelectedIndex]);
  } else if (event.key === "Escape") {
    event.preventDefault();
    event.stopPropagation();
    hideMentionMenu();
  }
});

function sendChatMessage(rawText) {
  let text = String(rawText || "").trim();
  if (!text) return false;
  // If user selected a quick @target pill/person and didn't already include @Name, prepend it publicly
  if (chatTargetName && !text.includes(`@${chatTargetName}`)) {
    text = `@${chatTargetName} ${text}`;
  }
  const now = Date.now();
  if (now - lastChatAt < 750) return false;
  lastChatAt = now;
  // Always broadcast publicly so everyone on the meadow sees who is @mentioned
  if (socket?.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify({
      type: "chat",
      text
    }));
  } else {
    appendMessage(guestName, text);
    showOverheadChatBubble({
      fromId: selfAvatarId || "__self__",
      name: guestName,
      text,
      isWhisper: false
    });
  }
  return true;
}

function renderChatPresets() {
  if (!chatPresets) return;
  chatPresets.replaceChildren();
  for (const phrase of getPresetChatPhrases()) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "chat-preset-btn";
    btn.textContent = phrase;
    btn.addEventListener("click", () => {
      sendChatMessage(phrase);
    });
    chatPresets.append(btn);
  }
}

renderChatPresets();
applyChatModeUi();

talkForm.addEventListener("submit", (event) => {
  event.preventDefault();
  hideMentionMenu();
  if (activeChatMode !== "free") return;
  if (sendChatMessage(talkInput.value)) {
    talkInput.value = "";
  }
});

loadRealTerrain().catch((error) => {
  window.__stillRoomTerrain = "failed";
  weatherElement.textContent = t("terrainFailed");
  if (enterButton) {
    enterButton.disabled = false;
    enterButton.textContent = t("charLoadFailedRetry");
    enterButton.addEventListener("click", () => location.reload(), { once: true });
  }
  if (quickEnterButton) {
    quickEnterButton.disabled = false;
    quickEnterButton.textContent = t("charLoadFailedRetry");
    quickEnterButton.addEventListener("click", () => location.reload(), { once: true });
  }
  console.error(error);
});

onLangChange(() => {
  meadowCampground?.shrine?.refreshCards?.();
  if (!sceneEntered && !explicitRoomParam) {
    roomId = getLang() === "en" ? "mountain-en" : "mountain-zh";
  }
  if (!sceneEntered && guestNameIsAuto && !registrationName.value.trim()) {
    guestName = randomGuestName();
    sessionStorage.setItem("still-room-name", guestName);
  }
  if (!captureMode) renderCharacterOptions();
  if (characterPreviewLabel && selectedCharacterId && !characterScreen.hidden) {
    const c = getCharacterOption(selectedCharacterId);
    const cLabel = characterLabel(c);
    characterPreviewLabel.textContent = `${cLabel.name} · ${cLabel.gender}`;
  }
  if (enterButton && window.__stillRoomTerrain !== "failed") {
    enterButton.textContent = realTerrainReady ? t("charEnter") : t("charLoading");
  }
  if (quickEnterButton && pendingQuickEnter) {
    quickEnterButton.textContent = t("quickEnterLoading");
  }
  updateViewUi();
  renderChatPresets();
  applyChatModeUi();
  renderPeopleList();
  refreshConnectionLabels();
  if (peoplePanel && peopleToggle) {
    const isCollapsed = peoplePanel.classList.contains("is-collapsed");
    peopleToggle.title = isCollapsed ? t("peopleExpand") : t("peopleCollapse");
  }
  if (musicPlayer) {
    musicPlayer.renderLists();
    musicPlayer.updateButtonAndNowPlaying();
  } else {
    updateMusicButton();
  }
  ambiencePlayer?.updateUi();
  lastSeatPromptKey = "";
  lastShrinePromptKey = "";
  updateSitPromptUi();
  if (localAvatar) updateShrinePromptUi(localAvatar.state.x, localAvatar.state.z);
  syncShareModalDeviceUi();
  if (demoMode) updateDemoBadgeText();
  updateAtmosphere(new Date(), true);
});

window.setTimeout(() => {
  lookHint.style.opacity = "0.28";
}, 9000);

const clock = new THREE.Clock();
let firstFrame = true;
let webglContextLost = false;
let webglRecoverTimer = null;

canvas.addEventListener("webglcontextlost", (event) => {
  event.preventDefault();
  webglContextLost = true;
  // Hide crashed canvas immediately; let Chromium restore naturally without hammering reload
  canvas.style.opacity = "0";
  if (weatherElement) weatherElement.textContent = t("webglRecovering");
  clearTimeout(webglRecoverTimer);
  webglRecoverTimer = window.setTimeout(() => {
    if (webglContextLost && weatherElement) {
      weatherElement.textContent = t("webglResetHint");
    }
  }, 6000);
});
canvas.addEventListener("webglcontextrestored", () => {
  clearTimeout(webglRecoverTimer);
  webglContextLost = false;
  canvas.style.opacity = "1";
  resize();
  updateAtmosphere(new Date(), true);
});
window.addEventListener("pagehide", () => {
  disposeCharacterPreview();
  ambiencePlayer?.stop();
  try {
    renderer.setAnimationLoop(null);
    renderer.dispose();
  } catch {
    // Ignore unload cleanup errors.
  }
});

let lastRenderedFrameAt = 0;
let lastInteractAt = 0;

renderer.setAnimationLoop(() => {
  if (document.hidden || webglContextLost) return;
  const frameNow = performance.now();
  const activelyMoving =
    dragging ||
    wheelDragActive ||
    Boolean(localAvatar?.root?.userData?.rig?.ritual) ||
    Boolean(meadowCampground?.shrine?.isWheelSpinning?.()) ||
    activeMoveKeys.size > 0 ||
    activeLookKeys.size > 0 ||
    Boolean(walkTarget) ||
    Boolean(standExitTarget) ||
    (!characterScreen.hidden && Boolean(characterPreviewModel));
  if (activelyMoving) lastInteractAt = frameNow;
  const inSmoothWindow = activelyMoving || frameNow - lastInteractAt < 1400;

  if (!captureMode && !firstFrame) {
    // Hardware GPU: full native zero-judder VSync while moving/dragging (0ms throttle),
    // gently easing to 30 FPS only after 2s of stillness. Software CPU: light cap to keep CPU cool.
    const minIntervalMs = !sceneEntered
      ? isSoftwareRenderer
        ? 90
        : 40
      : isSoftwareRenderer
        ? inSmoothWindow
          ? 28
          : 55
        : inSmoothWindow
          ? 0
          : 29;
    if (minIntervalMs > 0 && frameNow - lastRenderedFrameAt < minIntervalMs) {
      return;
    }
  }
  lastRenderedFrameAt = frameNow;

  const elapsed = clock.getElapsedTime();
  const frameDelta = Math.min(0.05, Math.max(0.001, (frameNow - lastFrameTime) / 1000));
  lastFrameTime = frameNow;
  const lookDirection =
    (activeLookKeys.has("right") ? 1 : 0) -
    (activeLookKeys.has("left") ? 1 : 0);
  if (sceneEntered && lookDirection !== 0) {
    const yawLimit = modelViewEnabled ? 2.45 : 1.18;
    yawTarget = clamp(
      yawTarget + lookDirection * frameDelta * 0.82,
      defaultYaw - yawLimit,
      defaultYaw + yawLimit
    );
  }
  const lookEase = 1 - Math.exp(-frameDelta * 13);
  yaw += (yawTarget - yaw) * lookEase;
  pitch += (pitchTarget - pitch) * lookEase;

  updateLocalAvatar(frameDelta, elapsed);
  updateRemoteAvatars(frameDelta, elapsed);
  updateOverheadChatBubbles(frameNow);
  if (modelViewEnabled && sceneEntered && localAvatar && !captureMode) {
    updateThirdPersonCamera(frameDelta);
  } else {
    applyCameraRotation();
    const postureEase = 1 - Math.exp(-frameDelta * 7);
    cameraEyeY += (targetEyeY - cameraEyeY) * postureEase;
    camera.position.x = firstPersonPosition.x;
    camera.position.z = firstPersonPosition.z;
    camera.position.y = cameraEyeY;
  }
  positionShrinePromptNearObject();
  sky.position.copy(camera.position);
  sunSprite.position.copy(camera.position).addScaledVector(skyMaterial.uniforms.sunDirection.value, 410);
  moonSprite.position.copy(camera.position).addScaledVector(skyMaterial.uniforms.moonDirection.value, 410);

  const drift = Math.sin(elapsed * 0.07) * 0.0013;
  camera.rotation.z = drift;
  updateAtmosphere(new Date());
  skyMaterial.uniforms.starTime.value = elapsed;
  nightMeteors.update(frameDelta, skyMaterial.uniforms.night.value);
  weatherPrecip.update(frameDelta, elapsed, precipState);
  const audioEnergy = renderAudioVisualizer(elapsed);
  if (meadowCampground) meadowCampground.update(elapsed, audioEnergy);
  if (meadowGrassWind) meadowGrassWind.uniforms.windTime.value = elapsed;

  if (!characterScreen.hidden && characterPreviewModel) {
    renderCharacterPreviewFrame(elapsed, frameDelta);
  }
  renderer.render(scene, camera);

  if (firstFrame && realTerrainReady) {
    firstFrame = false;
    window.__stillRoomReady = true;
  }
});
