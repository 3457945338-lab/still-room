import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { WebSocketServer } from "ws";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.join(__dirname, "public");
const port = Number(process.env.PORT || 4178);
const ASSET_BASE_URL = String(process.env.ASSET_BASE_URL || "").trim().replace(/\/+$/, "");
const MAX_ROOM_CLIENTS = Math.max(2, Number(process.env.MAX_ROOM_CLIENTS || 40));
const MAX_TOTAL_CLIENTS = Math.max(MAX_ROOM_CLIENTS, Number(process.env.MAX_TOTAL_CLIENTS || 400));
const PUBLIC_CHAT_MODE = String(process.env.PUBLIC_CHAT_MODE || "free").trim().toLowerCase();
const HEARTBEAT_INTERVAL_MS = 30_000;
const NAMCHA_BARWA_LAT = 29.6;
const NAMCHA_BARWA_LON = 94.9;

const PUBLIC_ROOM_PATTERN = /^mountain(?:-(?:zh|en))?(?:-\d+)?$/;
const ALLOWED_PRESET_PHRASES = new Set([
  "今晚也在看山",
  "敬你一杯热茶",
  "祝你今晚好梦",
  "辛苦了，歇会儿吧",
  "山风很舒服",
  "今晚不回消息了",
  "能看到星星真好",
  "有缘山前再见",
  "Watching the peak with you",
  "A warm cup of tea for you",
  "Wishing you a peaceful night",
  "Take a breath, rest a while",
  "The mountain breeze feels nice",
  "Off the grid tonight",
  "Glad to catch the sky together",
  "See you by the mountain again"
]);

function isPublicRoom(roomId) {
  return PUBLIC_ROOM_PATTERN.test(roomId);
}

function resolveAvailableRoom(requestedRoomId) {
  const existing = rooms.get(requestedRoomId);
  if (!existing || existing.size < MAX_ROOM_CLIENTS) {
    return { roomId: requestedRoomId, overflowed: false };
  }
  if (!isPublicRoom(requestedRoomId)) {
    return { roomId: null, overflowed: false };
  }
  const baseRoom = requestedRoomId.replace(/-\d+$/, "");
  for (let suffix = 2; suffix <= 20; suffix += 1) {
    const candidate = `${baseRoom}-${suffix}`;
    const set = rooms.get(candidate);
    if (!set || set.size < MAX_ROOM_CLIENTS) {
      return { roomId: candidate, overflowed: true };
    }
  }
  return { roomId: null, overflowed: false };
}

function isAllowedPresetMessage(text) {
  const withoutMention = text.replace(/^@[^\s@]{1,24}\s+/, "").trim();
  return ALLOWED_PRESET_PHRASES.has(withoutMention);
}

const SPAM_URL_PATTERN = /(?:https?:\/\/|www\.|\b[a-z0-9-]{2,}\.(?:com|cn|net|org|top|xyz|vip|cc|me|io|app|shop|site)\b)/i;
const SPAM_AD_PATTERN = /(?:加微|加\s*v\b|vx[:：]?\s*[a-z0-9_-]{3,}|v信|威信|微信[:：]?\s*[a-z0-9_-]{4,}|qq[:：]?\s*\d{6,}|刷单|兼职|代购|博彩|赌博|约炮|色情|裸聊|菠菜|私聊领|免费领|扫码加|代办|办证)/i;
const ABUSE_WORD_PATTERN = /(?:操你妈|草泥马|傻逼|妈逼|nmsl|\bfuck\s*you\b|\bbitch\b|\bcunt\b)/i;

function isChatMessageBlocked(text) {
  return SPAM_URL_PATTERN.test(text) || SPAM_AD_PATTERN.test(text) || ABUSE_WORD_PATTERN.test(text);
}

const rooms = new Map();
let weatherCache = { at: 0, data: null };
let weatherInFlight = null;
let nextClientId = 1;

const mime = new Map([
  [".html", "text/html; charset=utf-8"],
  [".css", "text/css; charset=utf-8"],
  [".js", "text/javascript; charset=utf-8"],
  [".json", "application/json; charset=utf-8"],
  [".webmanifest", "application/manifest+json; charset=utf-8"],
  [".txt", "text/plain; charset=utf-8"],
  [".png", "image/png"],
  [".jpg", "image/jpeg"],
  [".jpeg", "image/jpeg"],
  [".webp", "image/webp"],
  [".svg", "image/svg+xml"],
  [".ico", "image/x-icon"],
  [".woff2", "font/woff2"],
  [".glb", "model/gltf-binary"],
  [".gltf", "model/gltf+json"],
  [".bin", "application/octet-stream"],
  [".mp3", "audio/mpeg"],
  [".m4a", "audio/mp4"],
  [".ogg", "audio/ogg"],
  [".wav", "audio/wav"],
  [".flac", "audio/flac"],
  [".aac", "audio/aac"]
]);

const AUDIO_EXTENSIONS = new Set([".mp3", ".m4a", ".ogg", ".wav", ".flac", ".aac"]);
const IMMUTABLE_MEDIA_EXTS = new Set([".glb", ".bin", ".mp3", ".m4a", ".ogg", ".wav", ".flac", ".aac", ".webp", ".png", ".jpg", ".jpeg", ".woff2"]);

function cacheControlFor(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (filePath.includes(`${path.sep}vendor${path.sep}`)) {
    return "public, max-age=604800";
  }
  if (IMMUTABLE_MEDIA_EXTS.has(ext)) {
    return "public, max-age=86400";
  }
  return "no-cache";
}

function makeEtag(stat) {
  return `W/"${stat.size.toString(16)}-${Math.floor(stat.mtimeMs).toString(16)}"`;
}

function json(res, status, value) {
  const body = JSON.stringify(value);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
    "Cache-Control": "no-store"
  });
  res.end(body);
}

async function servePlaylist(res) {
  const audioDir = path.join(publicDir, "audio");
  const manifestPath = path.join(audioDir, "playlist.json");
  let curated = [];
  let externalPlaylists = [];
  let name = "南迦巴瓦 · 山间经典与风声";
  try {
    const raw = await fs.promises.readFile(manifestPath, "utf8");
    const parsed = JSON.parse(raw);
    if (typeof parsed?.name === "string" && parsed.name.trim()) name = parsed.name.trim();
    if (Array.isArray(parsed?.tracks)) curated = parsed.tracks;
    if (Array.isArray(parsed?.externalPlaylists)) externalPlaylists = parsed.externalPlaylists;
  } catch {
    // Fallback to scanning audio files directly.
  }

  const knownUrls = new Set(curated.map((track) => track.url));
  const entries = await fs.promises.readdir(audioDir, { withFileTypes: true }).catch(() => []);
  const extras = entries
    .filter((entry) => entry.isFile() && AUDIO_EXTENSIONS.has(path.extname(entry.name).toLowerCase()))
    .sort((a, b) => a.name.localeCompare(b.name, "zh-CN"))
    .map((entry) => {
      const url = `/audio/${encodeURIComponent(entry.name)}`;
      const base = entry.name.replace(/\.[^.]+$/, "");
      return {
        id: `custom-${base}`,
        title: base.replace(/^\d+[-_\s]+/, "") || base,
        artist: "山间曲库",
        url,
        duration: null,
        license: "Custom"
      };
    })
    .filter((track) => !knownUrls.has(track.url) && !knownUrls.has(`/audio/${decodeURIComponent(track.url.slice(7))}`));

  json(res, 200, { name, tracks: [...curated, ...extras], externalPlaylists });
}

async function fetchWeatherFromUpstream() {
  const query = new URLSearchParams({
    latitude: String(NAMCHA_BARWA_LAT),
    longitude: String(NAMCHA_BARWA_LON),
    current: "temperature_2m,cloud_cover,visibility,weather_code,is_day",
    timezone: "Asia/Shanghai",
    forecast_days: "1"
  });
  const upstream = await fetch(`https://api.open-meteo.com/v1/forecast?${query}`, {
    signal: AbortSignal.timeout(8000)
  });
  if (!upstream.ok) throw new Error(`weather upstream ${upstream.status}`);
  return upstream.json();
}

async function weather(res) {
  const now = Date.now();
  if (weatherCache.data && now - weatherCache.at < 5 * 60 * 1000) {
    json(res, 200, { ...weatherCache.data, cached: true });
    return;
  }

  try {
    if (!weatherInFlight) {
      weatherInFlight = fetchWeatherFromUpstream()
        .catch(async () => {
          await new Promise((resolve) => setTimeout(resolve, 500));
          return fetchWeatherFromUpstream();
        })
        .finally(() => {
          weatherInFlight = null;
        });
    }
    const data = await weatherInFlight;
    weatherCache = { at: Date.now(), data };
    json(res, 200, { ...data, cached: false });
  } catch {
    if (weatherCache.data) {
      json(res, 200, { ...weatherCache.data, cached: true, stale: true });
      return;
    }
    json(res, 200, {
      fallback: true,
      cached: false,
      current: {
        temperature_2m: 6,
        cloud_cover: 20,
        visibility: 24000,
        weather_code: 1,
        is_day: 1
      }
    });
  }
}

function streamFile(req, res, filePath, stat, range = null) {
  const contentType = mime.get(path.extname(filePath).toLowerCase()) || "application/octet-stream";
  const cacheControl = cacheControlFor(filePath);
  const etag = makeEtag(stat);

  if (!range && req.headers["if-none-match"] === etag) {
    res.writeHead(304, {
      "ETag": etag,
      "Cache-Control": cacheControl
    });
    res.end();
    return;
  }

  if (range) {
    const { start, end, total } = range;
    res.writeHead(206, {
      "Content-Type": contentType,
      "Content-Range": `bytes ${start}-${end}/${total}`,
      "Accept-Ranges": "bytes",
      "Content-Length": end - start + 1,
      "ETag": etag,
      "Cache-Control": cacheControl
    });
    if (req.method === "HEAD") {
      res.end();
      return;
    }
    const stream = fs.createReadStream(filePath, { start, end });
    stream.on("error", () => {
      if (!res.headersSent) res.writeHead(500);
      res.end();
    });
    stream.pipe(res);
    return;
  }

  res.writeHead(200, {
    "Content-Type": contentType,
    "Accept-Ranges": "bytes",
    "Content-Length": stat.size,
    "ETag": etag,
    "Cache-Control": cacheControl
  });
  if (req.method === "HEAD") {
    res.end();
    return;
  }
  const stream = fs.createReadStream(filePath);
  stream.on("error", () => {
    if (!res.headersSent) res.writeHead(500);
    res.end();
  });
  stream.pipe(res);
}

const server = http.createServer(async (req, res) => {
  try {
    if (req.method !== "GET" && req.method !== "HEAD") {
      res.writeHead(405, { "Allow": "GET, HEAD" });
      res.end("Method Not Allowed");
      return;
    }

    const reqUrl = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
    if (reqUrl.pathname === "/healthz") {
      json(res, 200, {
        ok: true,
        rooms: rooms.size,
        clients: wss.clients.size,
        uptime: Math.round(process.uptime())
      });
      return;
    }
    if (reqUrl.pathname === "/api/weather") {
      await weather(res);
      return;
    }
    if (reqUrl.pathname === "/api/playlist") {
      await servePlaylist(res);
      return;
    }

    let pathname;
    try {
      pathname = decodeURIComponent(reqUrl.pathname);
    } catch {
      res.writeHead(400, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Bad Request");
      return;
    }

    if (pathname === "/favicon.ico") {
      res.writeHead(204, { "Cache-Control": "public, max-age=86400" });
      res.end();
      return;
    }
    if (pathname.includes("/.")) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Not Found");
      return;
    }

    if (pathname === "/") pathname = "/index.html";
    const filePath = path.resolve(publicDir, `.${pathname}`);
    if (!filePath.startsWith(publicDir + path.sep)) {
      res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Forbidden");
      return;
    }

    let stat = await fs.promises.stat(filePath).catch(() => null);
    let resolved = filePath;

    if (!stat?.isFile()) {
      // Only fall back to index.html for extensionless SPA paths; real missing assets return 404.
      if (path.extname(pathname)) {
        res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
        res.end("Not Found");
        return;
      }
      resolved = path.join(publicDir, "index.html");
      stat = await fs.promises.stat(resolved);
    }

    if (ASSET_BASE_URL && resolved === path.join(publicDir, "index.html")) {
      const rawHtml = await fs.promises.readFile(resolved, "utf8");
      const injected = rawHtml.replace(
        "</head>",
        `  <script>window.__STILLROOM_ASSET_BASE__=${JSON.stringify(ASSET_BASE_URL)};</script>\n  </head>`
      );
      const buf = Buffer.from(injected, "utf8");
      res.writeHead(200, {
        "Content-Type": "text/html; charset=utf-8",
        "Content-Length": buf.length,
        "Cache-Control": "no-cache"
      });
      res.end(req.method === "HEAD" ? undefined : buf);
      return;
    }

    const rangeHeader = req.headers.range;
    if (rangeHeader && /^bytes=\d*-\d*$/.test(rangeHeader)) {
      const total = stat.size;
      const [startStr, endStr] = rangeHeader.replace(/^bytes=/, "").split("-");
      const start = startStr ? Math.min(Number(startStr), total - 1) : 0;
      const end = endStr ? Math.min(Number(endStr), total - 1) : total - 1;
      if (Number.isNaN(start) || Number.isNaN(end) || start > end || start < 0 || total === 0) {
        res.writeHead(416, { "Content-Range": `bytes */${total}` });
        res.end();
        return;
      }
      streamFile(req, res, resolved, stat, { start, end, total });
      return;
    }

    streamFile(req, res, resolved, stat, null);
  } catch (error) {
    if (!res.headersSent) {
      res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Internal Server Error");
    } else {
      res.end();
    }
    console.error("[http]", error);
  }
});

const wss = new WebSocketServer({
  server,
  path: "/chat",
  maxPayload: 16 * 1024
});

function sanitizeText(value, maxLen) {
  return String(value || "")
    .replace(/[\r\n\t\x00-\x1f\x7f]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen);
}

function broadcastPresence(roomId) {
  const clients = [...(rooms.get(roomId) || [])];
  const payload = JSON.stringify({ type: "presence", count: clients.length });
  for (const client of clients) {
    if (client.readyState === client.OPEN) {
      client.send(payload);
    }
  }
}

function broadcastToRoom(roomId, packet, except = null) {
  const payload = JSON.stringify(packet);
  for (const client of rooms.get(roomId) || []) {
    if (client !== except && client.readyState === client.OPEN) {
      client.send(payload);
    }
  }
}

wss.on("connection", (ws, request) => {
  if (wss.clients.size > MAX_TOTAL_CLIENTS) {
    ws.send(JSON.stringify({
      type: "error",
      code: "solo-mode",
      message: "山里此刻访客众多，已为你切入安静独坐模式"
    }));
    ws.close(1013, "Server full");
    return;
  }

  let url;
  try {
    url = new URL(request.url || "/chat", `http://${request.headers.host || "localhost"}`);
  } catch {
    ws.close(1008, "Invalid URL");
    return;
  }

  const requestedRoomId = (url.searchParams.get("room") || "mountain").replace(/[^\p{L}\p{N}_-]/gu, "").slice(0, 32) || "mountain";
  const resolved = resolveAvailableRoom(requestedRoomId);
  if (!resolved.roomId) {
    ws.send(JSON.stringify({
      type: "error",
      code: "room-full",
      message: "当前房间人数已满，已切入安静独坐模式"
    }));
    ws.close(1008, "Room full");
    return;
  }

  const roomId = resolved.roomId;
  const chatMode = PUBLIC_CHAT_MODE === "free" || !isPublicRoom(roomId) ? "free" : "presets";

  ws.id = String(nextClientId++);
  ws.room = roomId;
  ws.chatMode = chatMode;
  ws.name = sanitizeText(url.searchParams.get("name"), 20) || "来客";
  ws.avatar = null;
  ws.isAlive = true;
  ws.lastChatAt = 0;
  ws.chatWindow = [];
  ws.lastChatText = "";
  ws.sameChatCount = 0;
  ws.lastAvatarAt = 0;

  ws.on("pong", () => {
    ws.isAlive = true;
  });

  if (!rooms.has(ws.room)) rooms.set(ws.room, new Set());
  rooms.get(ws.room).add(ws);

  ws.send(JSON.stringify({
    type: "room-state",
    selfId: ws.id,
    room: ws.room,
    overflowed: resolved.overflowed,
    chatMode: ws.chatMode,
    players: [...rooms.get(ws.room)]
      .filter((client) => client.avatar)
      .map((client) => client.avatar)
  }));
  broadcastPresence(ws.room);

  ws.on("message", (buffer) => {
    ws.isAlive = true;
    try {
      const message = JSON.parse(buffer.toString("utf8"));
      const now = Date.now();

      if (message.type === "chat") {
        if (now - ws.lastChatAt < 1400) {
          ws.send(JSON.stringify({ type: "notice", code: "chat-rate-limit" }));
          return;
        }
        ws.chatWindow = ws.chatWindow.filter((ts) => now - ts < 60_000);
        if (ws.chatWindow.length >= 12) {
          ws.send(JSON.stringify({ type: "notice", code: "chat-rate-limit" }));
          return;
        }

        const text = sanitizeText(message.text, 160);
        if (!text) return;
        if (ws.chatMode === "presets" && !isAllowedPresetMessage(text)) return;
        if (ws.chatMode === "free" && isChatMessageBlocked(text)) {
          ws.send(JSON.stringify({ type: "notice", code: "chat-filtered" }));
          return;
        }
        if (text === ws.lastChatText) {
          ws.sameChatCount += 1;
          if (ws.sameChatCount >= 2) {
            ws.send(JSON.stringify({ type: "notice", code: "chat-rate-limit" }));
            return;
          }
        } else {
          ws.lastChatText = text;
          ws.sameChatCount = 0;
        }

        ws.lastChatAt = now;
        ws.chatWindow.push(now);
        broadcastToRoom(ws.room, {
          type: "chat",
          fromId: ws.id,
          toId: null,
          name: ws.name,
          text,
          at: now
        });
        return;
      }

      if (message.type === "shrine") {
        if (now - (ws.lastShrineAt || 0) < 1200) return;
        const action = String(message.action || "");
        if (action !== "stone" && action !== "glow" && action !== "card" && action !== "wheel") return;
        ws.lastShrineAt = now;
        broadcastToRoom(ws.room, { type: "shrine", action, fromId: ws.id }, ws);
        return;
      }

      if (message.type !== "avatar") return;
      if (now - ws.lastAvatarAt < 55) return;
      ws.lastAvatarAt = now;

      const x = Number(message.x);
      const z = Number(message.z);
      if (!Number.isFinite(x) || !Number.isFinite(z)) return;
      ws.avatar = {
        id: ws.id,
        name: ws.name,
        x: Math.max(-1000, Math.min(1000, Math.round(x * 100) / 100)),
        z: Math.max(-1000, Math.min(1000, Math.round(z * 100) / 100)),
        heading: Number.isFinite(Number(message.heading))
          ? Math.round(Number(message.heading) * 1000) / 1000
          : 0,
        seated: Boolean(message.seated),
        character: String(message.character || "")
          .replace(/[^\p{L}\p{N}_-]/gu, "")
          .slice(0, 32)
      };
      broadcastToRoom(ws.room, { type: "avatar", player: ws.avatar }, ws);
    } catch {
      // Ignore malformed packets.
    }
  });

  ws.on("close", () => {
    rooms.get(ws.room)?.delete(ws);
    if (rooms.get(ws.room)?.size === 0) rooms.delete(ws.room);
    broadcastToRoom(ws.room, { type: "leave", id: ws.id });
    broadcastPresence(ws.room);
  });
});

const heartbeatTimer = setInterval(() => {
  for (const client of wss.clients) {
    if (!client.isAlive) {
      client.terminate();
      continue;
    }
    client.isAlive = false;
    client.ping();
  }
}, HEARTBEAT_INTERVAL_MS);

wss.on("close", () => {
  clearInterval(heartbeatTimer);
});

function shutdown(signal) {
  console.log(`[server] received ${signal}, shutting down...`);
  clearInterval(heartbeatTimer);
  wss.close(() => {
    server.close(() => process.exit(0));
  });
  setTimeout(() => process.exit(0), 3000).unref();
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

server.listen(port, "0.0.0.0", () => {
  console.log(`Still Room server listening on http://localhost:${port}`);
});
