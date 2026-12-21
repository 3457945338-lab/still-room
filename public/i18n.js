const LANG_STORAGE_KEY = "still-room-lang";

const DICT = {
  zh: {
    pageTitle: "Still Room · 远望南迦巴瓦",
    stageAria: "南迦巴瓦三维远景观赏场景",
    topbarEyebrow: "STILL ROOM · NAMCHA BARWA",
    topbarTitle: "南迦巴瓦 · 远望",
    langToggleText: "EN",
    langToggleTitle: "Switch to English",
    leaveBtn: "离开",
    leaveBtnTitle: "离开山前，静音并返回首页更换身影",
    entryKicker: "南迦巴瓦 · 静默共在",
    entryTitle: "入山",
    entrySubtitle: "留个名字选个身影，或直接入山坐五分钟。",
    entryNameLabel: "你的昵称",
    entryNamePlaceholder: "例如：山风",
    entryContinue: "选择身影",
    quickEnterDivider: "或免去选择",
    quickEnterBtn: "一键直接入山",
    quickEnterLoading: "山体加载中，即将自动入山…",
    entryFootnote: "免注册、不留聊天记录，只在此刻山前相见。",
    charKicker: "选择你的山前身影",
    charTitle: "择影",
    charSubtitle: "三男三女，先选一个。进入后仍可切换第一视角或人物视角。",
    charPreviewPlaceholder: "选择下方人物",
    charPreviewFailed: "人物预览加载失败",
    charBack: "修改昵称",
    charEnter: "进入山前",
    charLoading: "山体加载中…",
    charLoadFailedRetry: "地形加载失败，点此刷新重试",
    demoBadgeDefault: "演示，不是当前真实天气",
    demoBadgeText: "演示：{label}{playback} · 不是当前真实天气",
    demoSpeedReal: " · 真实速度",
    demoSpeedPreview: " · 24秒预览",
    sitPromptShort: "坐下看山",
    sitStand: "起身",
    sitStandTitle: "按 E 或 WASD 起身",
    sitDownAt: "坐下 · {label}",
    sitDownTitle: "按 E 或点击坐上{label}",
    hintLookWalk: "拖动或方向键环顾 · W A S D 或点草地行走",
    hintWalkOnly: "W A S D 或点草地行走",
    hintLookOnly: "拖动或方向键环顾",
    hintSit: "E 坐下",
    hintViewPerson: "V 人物视角",
    hintViewFirst: "V 第一视角",
    hintChat: "T 聊天",
    hintMusic: "M 山间音乐",
    peopleHeading: "在场的人",
    peopleCount: "{n} 人",
    peopleCollapse: "点击收起在场名单",
    peopleExpand: "点击展开在场名单",
    peopleSelfSeated: "是我 · 坐着看山",
    peopleSelfLooking: "是我 · 正在看山",
    peopleOtherSeated: "坐着看山",
    peopleOtherLooking: "在此远望",
    peopleSoloNote: "此刻山前只有你 · 风、牦牛和音乐都在",
    chatButton: "轻声聊天",
    chatPresence: "{n} 人在此",
    chatConnecting: "正在连接",
    chatConnected: "已连接",
    chatOffline: "暂时离线",
    chatUnstable: "连接不稳定",
    chatSoloMode: "安静独坐模式",
    chatErrorFallback: "暂时无法连接",
    chatClose: "收起聊天框",
    chatAll: "所有人",
    chatWithAll: "发给所有人 · 输入 @ 可点名，也可点下方短语",
    chatWithAllPreset: "选一句轻声发给所有人 · 点名字可 @某人",
    chatWithTarget: "正在 @{name} · 大家都能看到",
    chatInputAll: "说一句轻声，打 @ 可点名某人",
    chatInputTarget: "对 @{name} 说一句（大家可见）",
    chatSend: "送出",
    chatPresetNote: "公开山前仅留温柔短语，保持静谧；加 ?room=暗号 可开私密自由聊天房",
    chatFilteredNotice: "请保持山前静谧，不发网址、广告或不当词汇",
    chatRateNotice: "慢一点说，山风听得更清楚",
    chatWhisperTag: "[轻声] ",
    shareBtn: "扫码分享",
    shareBtnTitle: "手机扫码免输网址 / 添加到手机桌面",
    shareTitle: "扫码直达 · 免输网址",
    shareClose: "关闭",
    shareSubtitle: "微信 / 手机相机扫码，1 秒到南迦巴瓦山前",
    shareCopy: "复制链接",
    shareCopied: "已复制链接 ✓",
    shareSaveQr: "下载二维码图",
    shareSaveQrMobile: "存二维码到相册",
    shareSavedQr: "已存到“下载”文件夹 ✓",
    shareQrLongPress: "长按上方二维码也可直接存相册 / 发给好友",
    sharePrivateRoom: "开私密同行房",
    sharePrivateRoomReady: "已切到专属同行房 ✓",
    pwaInstallBtn: "添加到手机桌面",
    pwaInstalled: "已添加到桌面 ✓",
    sharePwaTip: "放到手机桌面：点屏幕底部「···」→「共享」→ 往下滑选「添加到主屏幕」",
    sharePwaTipIos: "放到手机桌面：点底部「···」→「共享」（或底部 ⬆ 图标）→ 往下滑点「添加到主屏幕」",
    sharePwaTipWechat: "放到手机桌面：先点右上角「···」→「在默认浏览器打开」，再添加到主屏幕",
    sharePwaTipAndroid: "放到手机桌面：点浏览器右上角「···」→「添加到主屏幕」",
    sharePwaTipAndroidPrompt: "点上方「添加到手机桌面」，下次直接点雪山图标进山",
    sharePwaTipDesktop: "用手机微信或相机扫上方二维码，1 秒直达，免输网址",
    imageSaveQrTitle: "二维码海报已生成",
    imageSavePostcardTitle: "山前明信片已生成",
    imageSaveTip: "长按下方图片 → 点「存储到“照片”」就会存进手机相册",
    imageSaveNativeShare: "系统分享 / 存相册",
    imageSaveBack: "返回",
    postcardQrToggle: "保存「明信片」时右下角附带二维码（发朋友圈/微信群推荐，小红书建议不勾）",
    webviewHint: "为了听见风声且更流畅，建议点右上角 ··· 选择「在浏览器打开」",
    softwareGpuHint: "检测到浏览器未开启显卡加速（正用 CPU 软渲染），已自动切换节能流畅模式；开启浏览器「硬件加速」可大幅降温更丝滑。",
    webviewDismiss: "关闭提示",
    viewLoadingAvatar: "人物加载中…",
    postcardBtn: "明信片",
    postcardTitle: "保存一张不含按钮的山前明信片",
    postcardSaved: "已存到“下载” ✓",
    postcardBrandZh: "南迦巴瓦 · 远望",
    postcardFooterZh: "南迦巴瓦 · 静默共在",
    postcardMeta: "林芝 {time} · {weather} · 在山前坐了 {duration}",
    durationMinSec: "{m} 分 {s} 秒",
    durationSec: "{s} 秒",
    guestFallback: "来客",
    selfNameplate: "{name} · 我",
    musicTabCurated: "山间歌单",
    musicTabLocal: "本地音乐",
    musicTabLocalCount: "本地音乐 ({n})",
    musicClose: "收起音乐面板",
    musicPlay: "播放",
    musicPause: "暂停",
    musicPrev: "上一首",
    musicNext: "下一首",
    musicVolLabel: "音",
    musicModeList: "列表循环",
    musicModeSingle: "单曲循环",
    musicModeShuffle: "随机",
    musicBtnOn: "音乐 · {title}",
    musicBtnTap: "音乐 · 点此播放",
    musicBtnOff: "音乐 · 关",
    musicBtnDefaultOn: "音乐 · 开",
    musicBtnOpenAria: "打开音乐面板",
    musicBtnPlayingAria: "音乐面板（正在播放：{title}）",
    musicNoTrack: "暂无曲目",
    musicSelectPrompt: "请从歌单或本地选择音频",
    musicSourceLocal: "本地音乐",
    musicSourceCurated: "山间歌单",
    musicDefaultArtist: "山间曲库",
    musicLocalAudio: "本地音频",
    musicLocalFile: "本地文件",
    musicLocalWithSize: "本地音频 · {size} MB",
    musicCuratedTip: "真乐器实录公版名曲 + 实录高原风声（零版权风险）· 也支持拖入本地 MP3/FLAC/WAV",
    ambienceWindOn: "高原风声 · 开",
    ambienceWindRainOn: "山风与细雨 · 开",
    ambienceWindOff: "高原风声 · 关",
    ambienceVolLabel: "风",
    musicExternalTitle: "想听华语热歌原唱？点开你的音乐软件，配着南迦巴瓦一起听",
    musicExternalPausedHint: "已为你暂停内置音乐，可安心切到你的音乐软件听原唱",
    musicPickLocal: "选择本地音乐",
    musicClearLocal: "清空",
    musicDropHint: "支持多选或直接拖拽音频文件到面板内",
    musicLocalEmpty: "还没有导入本地音乐，点上方按钮或直接把 MP3/FLAC/WAV 拖进来",
    musicLocalTip: "仅在你的浏览器本地播放，不上传服务器 · 点上方可随时切回山间歌单",
    musicRemoveAria: "移除 {title}",
    viewPerson: "人物视角",
    viewFirst: "第一视角",
    viewToFirst: "切换到第一视角",
    viewToPerson: "切换到人物视角",
    postureSit: "坐下观赏",
    footnote: "南迦巴瓦真实高程地形 · 实时林芝天光",
    weatherLoading: "正在读取当地天气",
    weatherFallback: "高原晴景 · 实时气象暂连中",
    weatherCloud: "{desc} · 云量 {cloud}%{stale}",
    weatherStale: " · 数据有延迟",
    weatherDemo2amMoon: "凌晨 2 点演示 · 有月",
    weatherDemo2amNoMoon: "凌晨 2 点演示 · 无月",
    weatherDemoSuffix: "{label} · 演示",
    terrainFailed: "真实地形加载失败",
    webglUnavailableMsg:
      "当前浏览器暂不支持或拦截了 3D 渲染（WebGL），请尝试使用最新版 Chrome / Edge / Safari，或开启硬件加速后刷新页面。",
    webglUnavailableShort: "3D 渲染暂不可用",
    webglRecovering: "画面恢复中，请稍候…",
    webglResetHint: "显卡刚重置，关掉多余标签页后按 F5 恢复",
    genderMale: "男",
    genderFemale: "女",
    seatCanopyLeft: "天幕左椅",
    seatCanopyRight: "天幕右椅",
    seatBenchLeft: "木凳左座",
    seatBenchRight: "木凳右座",
    avatarAlt: "{name}头像",
    weather_0: "晴朗",
    weather_few: "少云",
    weather_3: "多云",
    weather_fog: "有雾",
    weather_rain: "有雨",
    weather_snow: "有雪",
    weather_shower: "阵雨",
    weather_snowShower: "阵雪",
    weather_storm: "雷暴",
    weather_other: "天气变化中",
    demo_clear_day: "晴天白昼",
    demo_clear_night: "晴天夜晚",
    demo_rain_day: "雨天白昼",
    demo_rain_night: "雨天夜晚",
    demo_snow_day: "雪天白昼",
    demo_snow_night: "雪天夜晚",
    demo_sunrise: "日出日照金山",
    demo_sunset: "日落日照金山",
    demo_sunrise_sequence: "日出连续过程",
    demo_sunset_sequence: "日落连续过程",
    demo_golden: "日落日照金山",
    demo_night: "晴天夜晚",
    demo_2am: "凌晨两点无月",
    shrinePrompt: "白塔祈福 🙏",
    shrinePromptStopPray: "祈福完毕",
    shrinePromptTitle: "按 F 或点击开始在白塔前合十祈福",
    shrinePromptStopPrayTitle: "按 F 或点击结束白塔祈福",
    shrinePromptCairn: "添一块玛尼石",
    shrinePromptCairnDone: "安放并祈福中 🙏",
    shrinePromptCairnTitle: "按 F 或点击下蹲安放玛尼石并合十祈福",
    shrinePromptRope: "风绳明信片",
    shrinePromptRopeTitle: "按 F 或点击挂一张山风明信片",
    shrinePromptWheel: "开始转经",
    shrinePromptStopWheel: "转经完毕",
    shrinePromptWheelTitle: "按 F 或点击开始顺时针转经（也可直接划过经筒）",
    shrinePromptStopWheelTitle: "按 F 或点击停止转经",
    shrineRopeModalTitle: "风绳明信片",
    shrineRopeModalSubtitle: "写一句轻声思念，夹上山风里的粗麻绳",
    shrineTitle: "白塔祈福角",
    shrineSubtitle: "藏式白塔 · 玛尼石堆 · 转经筒 · 风绳明信片",
    shrineTabRitual: "白塔祈福",
    shrineTabRope: "风绳明信片",
    shrineStoneTitle: "添一块玛尼石",
    shrineStoneDesc: "在经幡前玛尼堆下蹲放下一块片石，为家人朋友祈福",
    shrineStoneBtn: "添一块石",
    shrineStoneDone: "一块高原片石已安放在经幡前的玛尼石堆上",
    shrineGlowTitle: "白塔合十祈福 · 点山风微光",
    shrineGlowDesc: "在白塔前双手合十，给远去或牵挂的人寄一缕微光",
    shrineGlowBtn: "合十祈福",
    shrineGlowDone: "合十寄思，一缕暖白微光正缓缓飘过南迦巴瓦雪线",
    shrineWheelTitle: "拨动藏式转经筒",
    shrineWheelDesc: "顺时针轻转一排转经筒，也可直接用手划过或点击画面里的转经筒",
    shrineWheelBtn: "转动经筒",
    shrineWheelDone: "一排古铜转经筒已在山风里顺时针轻转",
    shrineCat_family: "给家人",
    shrineCat_friend: "给朋友",
    shrineCat_departed: "给远去的人",
    shrineCat_self: "给自己",
    shrineCardPlaceholder: "写一句不超过 40 字的话，挂进山风里…",
    shrineCardHangBtn: "夹上风绳",
    shrineCardFull: "你已经挂满 14 张明信片，可先取下旧的一张再挂",
    shrineCardDone: "已夹上风绳，铜风铃替你轻响了一声",
    shrinePrivacyNote: "你写下的文字仅永久保存在本机浏览器，不上传服务器；同在山前的人只会看见微光与轻响的风铃。",
    shrineCardAmbientBadge: "山风底笺",
    shrineCardOwnBadge: "你留下的思念",
    shrineCardSaveBtn: "保存这张明信片",
    shrineCardRemoveBtn: "取下这张",
    shrineCardCloseBtn: "收起",
    shrineAmbient1: "departed|外婆，今年林芝下雪了，你那边冷不冷。",
    shrineAmbient2: "family|愿爸妈今年平安顺遂，少操一点心。",
    shrineAmbient3: "departed|没能一起去西藏，我替你来看这座山了。",
    shrineAmbient4: "self|今晚不想回消息，就在雪山前歇五分钟。",
    shrineAmbient5: "friend|愿远方的老友，夜里都能睡个安稳觉。",
    shrineAmbient6: "departed|风吹过经幡的时候，我就当你在回信。",
    shrineAmbient7: "family|愿家里的小灯，永远暖暖亮着。",
    shrineAmbient8: "self|把压在心口的事，交给南迦巴瓦的风。",
    shrineAmbient9: "friend|不必事事有回音，平安就好。",
    shrineAmbient10: "departed|山一直都在，我也一直记得你。",
    shrineAmbient11: "self|明天太阳升起时，这座山也会跟着亮。"
  },
  en: {
    pageTitle: "Still Room · Namcha Barwa",
    stageAria: "Namcha Barwa 3D alpine sanctuary",
    topbarEyebrow: "STILL ROOM · NAMCHA BARWA",
    topbarTitle: "Namcha Barwa",
    langToggleText: "中文",
    langToggleTitle: "切换到简体中文",
    leaveBtn: "Leave",
    leaveBtnTitle: "Leave the meadow and return to switch figure",
    entryKicker: "NAMCHA BARWA · SILENT CO-PRESENCE",
    entryTitle: "Still Room",
    entrySubtitle: "Leave a name and choose a figure — or step straight onto the meadow.",
    entryNameLabel: "Your Name",
    entryNamePlaceholder: "e.g. Mountain Wind",
    entryContinue: "Choose Figure",
    quickEnterDivider: "or skip setup",
    quickEnterBtn: "Step Straight In",
    quickEnterLoading: "Loading mountain, stepping in shortly…",
    entryFootnote: "No sign-up, no chat history stored. Just five quiet minutes.",
    charKicker: "CHOOSE YOUR PRESENCE",
    charTitle: "Choose Figure",
    charSubtitle: "Pick one of six figures. You can switch camera views anytime once inside.",
    charPreviewPlaceholder: "Select a figure",
    charPreviewFailed: "Preview failed to load",
    charBack: "Edit Name",
    charEnter: "Step Into the Meadow",
    charLoading: "Loading mountain…",
    charLoadFailedRetry: "Terrain failed to load — tap to retry",
    demoBadgeDefault: "Demo mode · not live local weather",
    demoBadgeText: "Demo: {label}{playback} · not live weather",
    demoSpeedReal: " · Real speed",
    demoSpeedPreview: " · 24s preview",
    sitPromptShort: "Sit & Watch",
    sitStand: "Stand Up",
    sitStandTitle: "Press E or WASD to stand up",
    sitDownAt: "Sit · {label}",
    sitDownTitle: "Press E or tap to sit on {label}",
    hintLookWalk: "Drag or arrows to look · WASD or tap ground to walk",
    hintWalkOnly: "WASD or tap ground to walk",
    hintLookOnly: "Drag or arrows to look around",
    hintSit: "E Sit",
    hintViewPerson: "V Third-Person",
    hintViewFirst: "V First-Person",
    hintChat: "T Chat",
    hintMusic: "M Music",
    peopleHeading: "Here Now",
    peopleCount: "{n} here",
    peopleCollapse: "Collapse visitor list",
    peopleExpand: "Expand visitor list",
    peopleSelfSeated: "You · Seated",
    peopleSelfLooking: "You · Gazing",
    peopleOtherSeated: "Seated",
    peopleOtherLooking: "Gazing",
    peopleSoloNote: "Just you right now · Wind, yaks & quiet",
    chatButton: "Chat",
    chatPresence: "{n} here now",
    chatConnecting: "Connecting",
    chatConnected: "Connected",
    chatOffline: "Offline",
    chatUnstable: "Unstable",
    chatSoloMode: "Quiet Solo Mode",
    chatErrorFallback: "Unable to connect",
    chatClose: "Close chat",
    chatAll: "Everyone",
    chatWithAll: "Public · type @ to mention, or tap a phrase below",
    chatWithAllPreset: "Tap a gentle note · select a name to @mention",
    chatWithTarget: "Mentioning @{name} · visible to all",
    chatInputAll: "Say something gently · @ to mention",
    chatInputTarget: "Say something to @{name} (public)",
    chatSend: "Send",
    chatPresetNote: "Public meadow uses gentle phrases to keep the quiet. Add ?room=code for private chat.",
    chatFilteredNotice: "Please keep the meadow peaceful — links, ads, and harsh words are blocked.",
    chatRateNotice: "Slow down a breath before sending another message.",
    chatWhisperTag: "[Quietly] ",
    shareBtn: "Share / QR",
    shareBtnTitle: "Scan QR on mobile or add to Home Screen",
    shareTitle: "Scan to Enter · No Typing",
    shareClose: "Close",
    shareSubtitle: "Scan with your phone camera to arrive at Namcha Barwa in 1 second",
    shareCopy: "Copy Link",
    shareCopied: "Link Copied ✓",
    shareSaveQr: "Download QR Card",
    shareSaveQrMobile: "Save QR to Photos",
    shareSavedQr: "Saved to Downloads ✓",
    shareQrLongPress: "Long-press QR above to save or share directly",
    sharePrivateRoom: "Private Room QR",
    sharePrivateRoomReady: "Private Room Ready ✓",
    pwaInstallBtn: "Add to Home Screen",
    pwaInstalled: "Added ✓",
    sharePwaTip: "Add to Home Screen: tap 「···」 below → Share → Add to Home Screen.",
    sharePwaTipIos: "Add to Home Screen: tap 「···」 below → Share (or bottom Share icon) → scroll down and tap Add to Home Screen.",
    sharePwaTipWechat: "Add to Home Screen: tap 「···」 top-right → Open in Browser first.",
    sharePwaTipAndroid: "Add to Home Screen: tap browser menu 「···」 → Add to Home Screen.",
    sharePwaTipAndroidPrompt: "Tap Add to Home Screen above to launch like an app.",
    sharePwaTipDesktop: "Scan with your phone camera to enter in 1 second — no typing.",
    imageSaveQrTitle: "QR Card Ready",
    imageSavePostcardTitle: "Postcard Ready",
    imageSaveTip: "Press & hold the image below → tap Save to Photos.",
    imageSaveNativeShare: "Share / Save Image",
    imageSaveBack: "Done",
    postcardQrToggle: "Include mini QR on downloaded Postcards (great for sharing; off by default)",
    webviewHint: "For smoother 3D & sound, tap ··· above and open in your system browser.",
    softwareGpuHint: "Browser hardware acceleration is off (CPU software mode). Light mode enabled to keep CPU cool.",
    webviewDismiss: "Dismiss",
    viewLoadingAvatar: "Loading figure…",
    postcardBtn: "Postcard",
    postcardTitle: "Save a clean mountain postcard without UI buttons",
    postcardSaved: "Saved!",
    postcardBrandZh: "Still Room · Namcha Barwa",
    postcardFooterZh: "Still Room · Namcha Barwa",
    postcardMeta: "Nyingchi {time} · {weather} · Sat here {duration}",
    durationMinSec: "{m}m {s}s",
    durationSec: "{s}s",
    guestFallback: "Visitor",
    selfNameplate: "{name} · You",
    musicTabCurated: "Sanctuary",
    musicTabLocal: "Local Files",
    musicTabLocalCount: "Local ({n})",
    musicClose: "Close music panel",
    musicPlay: "Play",
    musicPause: "Pause",
    musicPrev: "Previous track",
    musicNext: "Next track",
    musicVolLabel: "Vol",
    musicModeList: "Loop All",
    musicModeSingle: "Repeat One",
    musicModeShuffle: "Shuffle",
    musicBtnOn: "Music · {title}",
    musicBtnTap: "Music · Tap to Play",
    musicBtnOff: "Music · Off",
    musicBtnDefaultOn: "Music · On",
    musicBtnOpenAria: "Open music panel",
    musicBtnPlayingAria: "Music panel (playing: {title})",
    musicNoTrack: "No track selected",
    musicSelectPrompt: "Pick a track from playlist or local audio",
    musicSourceLocal: "Local",
    musicSourceCurated: "Sanctuary",
    musicDefaultArtist: "Sanctuary Playlist",
    musicLocalAudio: "Local Audio",
    musicLocalFile: "Local File",
    musicLocalWithSize: "Local Audio · {size} MB",
    musicCuratedTip: "Acoustic public-domain classics + real alpine wind · or drop local MP3/FLAC/WAV",
    ambienceWindOn: "Alpine Wind · On",
    ambienceWindRainOn: "Wind & Rain · On",
    ambienceWindOff: "Alpine Wind · Off",
    ambienceVolLabel: "Wind",
    musicExternalTitle: "Prefer your own favorite songs? Open your music app while gazing at Namcha Barwa",
    musicExternalPausedHint: "Paused built-in music so your playlist plays cleanly",
    musicPickLocal: "Choose Local Audio",
    musicClearLocal: "Clear",
    musicDropHint: "Select multiple or drop audio files directly here",
    musicLocalEmpty: "No local tracks yet — click above or drop MP3/FLAC/WAV files here",
    musicLocalTip: "Played locally in your browser only — never uploaded",
    musicRemoveAria: "Remove {title}",
    viewPerson: "Third-Person",
    viewFirst: "First-Person",
    viewToFirst: "Switch to first-person view",
    viewToPerson: "Switch to third-person view",
    postureSit: "Sit Down",
    footnote: "Real Namcha Barwa elevation · Live Nyingchi sky",
    weatherLoading: "Reading Nyingchi weather…",
    weatherFallback: "Clear Alpine Sky · Live weather syncing",
    weatherCloud: "{desc} · Clouds {cloud}%{stale}",
    weatherStale: " · delayed",
    weatherDemo2amMoon: "2 AM Demo · Moonlit",
    weatherDemo2amNoMoon: "2 AM Demo · Moonless",
    weatherDemoSuffix: "{label} · Demo",
    terrainFailed: "Failed to load terrain",
    webglUnavailableMsg:
      "3D rendering (WebGL) is unavailable or blocked in this browser. Please try Chrome, Edge, or Safari with hardware acceleration enabled.",
    webglUnavailableShort: "WebGL unavailable",
    webglRecovering: "Restoring 3D view…",
    webglResetHint: "GPU reset — close extra tabs and press F5 to restore",
    genderMale: "Male",
    genderFemale: "Female",
    seatCanopyLeft: "Left Canopy Chair",
    seatCanopyRight: "Right Canopy Chair",
    seatBenchLeft: "Bench Left",
    seatBenchRight: "Bench Right",
    avatarAlt: "{name} portrait",
    weather_0: "Clear",
    weather_few: "Partly Cloudy",
    weather_3: "Overcast",
    weather_fog: "Foggy",
    weather_rain: "Rain",
    weather_snow: "Snow",
    weather_shower: "Showers",
    weather_snowShower: "Snow Showers",
    weather_storm: "Thunderstorm",
    weather_other: "Changing Skies",
    demo_clear_day: "Clear Day",
    demo_clear_night: "Starry Night",
    demo_rain_day: "Rainy Day",
    demo_rain_night: "Rainy Night",
    demo_snow_day: "Snowy Day",
    demo_snow_night: "Snowy Night",
    demo_sunrise: "Golden Sunrise",
    demo_sunset: "Golden Sunset",
    demo_sunrise_sequence: "Sunrise Sequence",
    demo_sunset_sequence: "Sunset Sequence",
    demo_golden: "Golden Hour",
    demo_night: "Starry Night",
    demo_2am: "2 AM Moonless Night",
    shrinePrompt: "Pray at Stupa 🙏",
    shrinePromptStopPray: "Finish Prayer",
    shrinePromptTitle: "Press F or click to begin prayer before the white stupa",
    shrinePromptStopPrayTitle: "Press F or click to finish praying",
    shrinePromptCairn: "Place Mani Stone",
    shrinePromptCairnDone: "Placing & Praying 🙏",
    shrinePromptCairnTitle: "Press F or click to kneel, place a stone, and offer prayer",
    shrinePromptRope: "Postcard Rope",
    shrinePromptRopeTitle: "Press F or click to hang a postcard in the wind",
    shrinePromptWheel: "Spin Wheels",
    shrinePromptStopWheel: "Finish Spinning",
    shrinePromptWheelTitle: "Press F or click to spin the prayer wheels continuously",
    shrinePromptStopWheelTitle: "Press F or click to stop spinning",
    shrineRopeModalTitle: "Postcard Wind-Rope",
    shrineRopeModalSubtitle: "Write a quiet note and clip it into the mountain wind",
    shrineTitle: "White Stupa Shrine",
    shrineSubtitle: "Tibetan Stupa · Mani Cairn · Prayer Wheels · Postcards",
    shrineTabRitual: "Stupa & Prayer",
    shrineTabRope: "Postcard Rope",
    shrineStoneTitle: "Place a Mani Stone",
    shrineStoneDesc: "Kneel by the cairn before the prayer flags and lay down a weathered stone",
    shrineStoneBtn: "Place Stone",
    shrineStoneDone: "A weathered stone now rests on the cairn by the prayer flags",
    shrineGlowTitle: "Pray at Stupa · Release Light",
    shrineGlowDesc: "Join palms in quiet remembrance and release a warm light into the mountain air",
    shrineGlowBtn: "Pray & Light",
    shrineGlowDone: "A quiet light is drifting from the stupa past the snowline",
    shrineWheelTitle: "Spin the Prayer Wheels",
    shrineWheelDesc: "Turn the bronze prayer wheels clockwise — or swipe/click them directly in the meadow",
    shrineWheelBtn: "Spin Wheels",
    shrineWheelDone: "The bronze prayer wheels are turning gently clockwise in the wind",
    shrineCat_family: "For Family",
    shrineCat_friend: "For a Friend",
    shrineCat_departed: "In Memory",
    shrineCat_self: "For Myself",
    shrineCardPlaceholder: "Write up to 40 characters to hang in the mountain wind…",
    shrineCardHangBtn: "Clip to Rope",
    shrineCardFull: "You have clipped 14 cards already. Remove one to add another.",
    shrineCardDone: "Clipped to the rope — the bronze bell rang softly",
    shrinePrivacyNote: "Your words stay privately on your own device and are never uploaded. Others nearby only see the soft light and hear the distant chime.",
    shrineCardAmbientBadge: "Pass Keepsake",
    shrineCardOwnBadge: "Your Postcard",
    shrineCardSaveBtn: "Save Postcard",
    shrineCardRemoveBtn: "Take Down",
    shrineCardCloseBtn: "Close",
    shrineAmbient1: "departed|It's snowing in Nyingchi tonight. I hope it's warm where you are.",
    shrineAmbient2: "family|May mom and dad stay well and worry a little less this year.",
    shrineAmbient3: "departed|We never made it to Tibet together, so I came to see the peak for you.",
    shrineAmbient4: "self|No replies tonight. Just five quiet minutes in front of the snow.",
    shrineAmbient5: "friend|Wishing an old friend far away a deep, peaceful sleep tonight.",
    shrineAmbient6: "departed|Whenever the prayer flags stir, I pretend it's you writing back.",
    shrineAmbient7: "family|May the small lamp at home always stay warm and bright.",
    shrineAmbient8: "self|Leaving the weight on my chest to the wind off Namcha Barwa.",
    shrineAmbient9: "friend|No need to keep in touch every day — just be safe and well.",
    shrineAmbient10: "departed|The mountain is still here, and I still remember you.",
    shrineAmbient11: "self|When sunrise hits Nyingchi tomorrow, this peak will glow again."
  }
};

const CHARACTER_I18N = {
  "male-stone": { zh: { name: "岚川", note: "沉静的远行者" }, en: { name: "Lanchuan", note: "Quiet wanderer" } },
  "male-pine": { zh: { name: "远山", note: "从林线走来" }, en: { name: "Yuanshan", note: "From the treeline" } },
  "male-frost": { zh: { name: "墨岩", note: "稳重而克制" }, en: { name: "Moyan", note: "Steady and still" } },
  "female-moon": { zh: { name: "晚禾", note: "温润从容" }, en: { name: "Wanhe", note: "Warm and unhurried" } },
  "female-star": { zh: { name: "清和", note: "在草甸上停一停" }, en: { name: "Qinghe", note: "Pausing on the meadow" } },
  "female-snow": { zh: { name: "雪宁", note: "向着金山沉默" }, en: { name: "Xuening", note: "Quiet before the golden peak" } }
};

const TRACK_I18N = {
  "debussy-clair-de-lune": {
    en: { title: "Clair de Lune", artist: "Debussy · Solo Piano (Public Domain)" }
  },
  "satie-gymnopedie-1": {
    en: { title: "Gymnopédie No. 1", artist: "Satie · Solo Piano (Public Domain)" }
  },
  "bach-cello-suite-1": {
    en: { title: "Cello Suite No. 1", artist: "Bach · Solo Cello (CC0)" }
  },
  "chopin-nocturne-op9-no2": {
    en: { title: "Nocturne Op. 9", artist: "Chopin · Solo Piano (Public Domain)" }
  },
  "satie-gnossienne-1": {
    en: { title: "Gnossienne No. 1", artist: "Satie · Solo Piano (Public Domain)" }
  },
  "beethoven-moonlight-1": {
    en: { title: "Moonlight Sonata", artist: "Beethoven · Solo Piano (Public Domain)" }
  }
};

const GUEST_NAMES = {
  zh: ["山风", "晚云", "远客", "松影", "静水", "微光", "雪线", "夜航"],
  en: ["Wind", "Cloud", "Drifter", "Pine", "Still", "Dusk", "Snowline", "Starlight"]
};

const PRESET_CHAT_PHRASES = {
  zh: [
    "今晚也在看山",
    "敬你一杯热茶",
    "祝你今晚好梦",
    "辛苦了，歇会儿吧",
    "山风很舒服",
    "今晚不回消息了",
    "能看到星星真好",
    "有缘山前再见"
  ],
  en: [
    "Watching the peak with you",
    "A warm cup of tea for you",
    "Wishing you a peaceful night",
    "Take a breath, rest a while",
    "The mountain breeze feels nice",
    "Off the grid tonight",
    "Glad to catch the sky together",
    "See you by the mountain again"
  ]
};

export function getPresetChatPhrases() {
  return PRESET_CHAT_PHRASES[currentLang] || PRESET_CHAT_PHRASES.zh;
}

function detectInitialLang() {
  try {
    const urlLang = (new URLSearchParams(location.search).get("lang") || "").toLowerCase();
    if (urlLang === "en" || urlLang.startsWith("en-")) return "en";
    if (urlLang === "zh" || urlLang.startsWith("zh-")) return "zh";
  } catch {
    // ignore URL errors
  }
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === "zh" || saved === "en") return saved;
  } catch {
    // ignore storage errors
  }
  const langs = Array.isArray(navigator.languages) && navigator.languages.length
    ? navigator.languages
    : [navigator.language || "zh-CN"];
  const first = String(langs[0] || "").toLowerCase();
  return first.startsWith("zh") ? "zh" : "en";
}

let currentLang = detectInitialLang();
const listeners = new Set();

export function getLang() {
  return currentLang;
}

export function isEn() {
  return currentLang === "en";
}

export function t(key, vars = null) {
  const table = DICT[currentLang] || DICT.zh;
  let str = table[key] ?? DICT.zh[key] ?? key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      str = str.replaceAll(`{${k}}`, String(v));
    }
  }
  return str;
}

export function characterLabel(character) {
  const entry = CHARACTER_I18N[character?.id]?.[currentLang];
  return {
    name: entry?.name || character?.name || "",
    note: entry?.note || character?.note || "",
    gender: character?.gender === "女" ? t("genderFemale") : t("genderMale")
  };
}

export function trackLabel(track) {
  if (!track) return { title: t("musicNoTrack"), artist: "" };
  if (currentLang === "en") {
    const mapped = TRACK_I18N[track.id]?.en;
    return {
      title: track.titleEn || mapped?.title || track.title || "",
      artist: track.artistEn || mapped?.artist || track.artist || t("musicDefaultArtist")
    };
  }
  return {
    title: track.title || "",
    artist: track.artist || t("musicDefaultArtist")
  };
}

export function randomGuestName() {
  const list = GUEST_NAMES[currentLang] || GUEST_NAMES.zh;
  return `${list[Math.floor(Math.random() * list.length)]}${Math.floor(10 + Math.random() * 90)}`;
}

export function seatLabelById(id) {
  if (id === "canopy-left") return t("seatCanopyLeft");
  if (id === "canopy-right") return t("seatCanopyRight");
  if (id === "bench-left") return t("seatBenchLeft");
  if (id === "bench-right") return t("seatBenchRight");
  return "";
}

export function applyDomTranslations() {
  document.documentElement.lang = currentLang === "en" ? "en" : "zh-CN";
  document.title = t("pageTitle");

  for (const el of document.querySelectorAll("[data-i18n]")) {
    el.textContent = t(el.dataset.i18n);
  }
  for (const el of document.querySelectorAll("[data-i18n-placeholder]")) {
    el.setAttribute("placeholder", t(el.dataset.i18nPlaceholder));
  }
  for (const el of document.querySelectorAll("[data-i18n-title]")) {
    el.setAttribute("title", t(el.dataset.i18nTitle));
  }
  for (const el of document.querySelectorAll("[data-i18n-aria]")) {
    el.setAttribute("aria-label", t(el.dataset.i18nAria));
  }
}

export function setLang(nextLang, persist = true) {
  const normalized = nextLang === "en" ? "en" : "zh";
  currentLang = normalized;
  if (persist) {
    try {
      localStorage.setItem(LANG_STORAGE_KEY, normalized);
    } catch {
      // ignore storage errors
    }
  }
  applyDomTranslations();
  for (const fn of listeners) {
    try {
      fn(currentLang);
    } catch {
      // ignore listener errors
    }
  }
}

export function toggleLang() {
  setLang(currentLang === "zh" ? "en" : "zh", true);
}

export function onLangChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
