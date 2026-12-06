# Still Room · 远望南迦巴瓦

![Still Room · 远望南迦巴瓦](public/icons/og-cover.jpg)

> **今晚不想回消息的时候，去南迦巴瓦山前坐五分钟。**
>
> **在线体验**：[https://stillbarwa.com](https://stillbarwa.com) · [English](README.md) · [简体中文](README.zh-CN.md)

一个开源免费的 3D 高原情绪栖息地：站在林芝南迦巴瓦雪山前的草甸上，看此刻实时天光与银河流星、听古典真乐器与高原山风、坐下歇脚，或轻声 `@` 同在山前的人道一句晚安。免注册、不留聊天记录、打开浏览器即入山。

## 核心特点

- **真实地形与实时林芝天光**：基于 AWS Terrarium 公开高程瓦片构建南迦巴瓦三维山体（见 `docs/build_real_terrain.py`），联动真实太阳/月亮轨迹与林芝天气；夜晚呈现三层闪烁星空、银河拱桥、偶发流星与营地暖风灯。
- **中 / 英自动双语 + 手机零门槛直达**：自动识别浏览器语言（支持 `?lang=zh` / `?lang=en` 及顶部 `EN / 中文` 切换），支持「直接进山逛逛」、顶部一键「离开」回首页换人物、内置二维码海报/明信片手机预览长按存相册，以及添加到手机桌面图标。
- **活态营地与 4 处真实座位**：防晒天幕茶桌、2 把后仰折叠椅、风化木长凳、藏式经幡与 2 头骨骼动画写实藏牦牛；支持电脑 `WASD` 行走与手机/鼠标点击草地行走，走近按 `E` 或点击座位坐下/起身（多人互斥同步）。
- **静默共在与护栏轻声聊天**：6 套写实 3D 人物、自然姿态与防重叠出生，支持自由打字 + 8 条暖心快捷短语 + 公开 `@人` 头顶 3D 气泡，内置服务端限频与广告/网址/不当词过滤，不落库、不留痕；支持 `?room=` 随时开私密同行房。
- **零版权古典实录 + 高原山风 + 本地播放器**：内置 6 首公版 / CC0 真乐器古典名曲（德彪西、萨蒂、巴赫、肖邦、贝多芬）与自研无底噪山谷呼吸风声（独立开关与音量调节），同时支持跳转外部歌单及本地拖拽 MP3 / FLAC / WAV（仅在浏览器本地播放，不上传服务器）。

## 快速运行

环境要求：**Node.js 20+**

```bash
npm install
npm start
```

打开 `http://localhost:4178/`（英文版：`http://localhost:4178/?lang=en`）。

### 常用参数
- 实时天光：`http://localhost:4178/`
- 日照金山：`http://localhost:4178/?demo=golden`
- 银河流星夜：`http://localhost:4178/?demo=clear-night`
- 阴雨高原：`http://localhost:4178/?demo=rain-day`
- 指定房间：`http://localhost:4178/?room=my-camp`
- 健康检查：`http://localhost:4178/healthz`

## 生产部署与环境变量

完整部署配置已放在 [`deploy/`](deploy/) 目录：
- `deploy/nginx-stillroom.conf`（HTTPS / WSS 长连接转发 / Gzip 压缩 / 分级缓存）
- `deploy/ecosystem.config.cjs`（PM2 进程守护与 300MB 内存保护）
- `deploy/.env.example`（`PORT`、`MAX_ROOM_CLIENTS`、`MAX_TOTAL_CLIENTS`、`PUBLIC_CHAT_MODE`、`ASSET_BASE_URL`）
- `deploy/deploy.sh`（Linux 一键部署与健康校验脚本）

## 开源协议与音频版权说明

- 项目源代码、界面、场景资源及自研山谷风声（`public/audio/ambience/alpine-wind-v2.mp3`）采用 [MIT License](LICENSE) 开源；
- 内置 6 首古典真乐器曲目（`public/audio/01..06*.mp3`）均来自 Wikimedia Commons 的 **Public Domain / CC0 1.0** 公版实录，详细演奏者与出处见 [`public/audio/LICENSE.txt`](public/audio/LICENSE.txt)。自行部署时也可以自由增删有授权的 MP3/WAV/FLAC 音频。
