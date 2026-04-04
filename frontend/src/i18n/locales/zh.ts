export default {
  appName: "KRNL Convert",
  tagline: "快速、私密的文件转换 — 图片、视频、音频 — 全在浏览器中完成",

  themeLight: "浅色模式",
  themeDark: "深色模式",

  // Drop zone
  dropzoneTitle: "将文件拖放到此处",
  dropzoneSubtitle: "或点击浏览",
  dropzoneFormats:
    "图片 · PDF · APNG · 视频 (MP4, WebM, MOV…) · 音频 (MP3, WAV, FLAC…)",
  dropzoneActive: "松开以添加文件",

  // Format selector
  convertTo: "转换为",
  categoryImage: "图片",
  categoryAnimated: "动图",
  categoryVideo: "视频",
  categoryAudio: "音频",

  // Advanced options — shared
  advancedOptions: "高级选项",

  // Image options
  optQuality: "质量",
  optQualityHint: "适用于 JPEG 和 WebP 输出",
  optPngCompression: "PNG 压缩",
  optPngFast: "快速",
  optPngDefault: "默认",
  optPngBest: "最佳（较慢）",
  optResize: "调整大小",
  optWidth: "宽度 (像素)",
  optHeight: "高度 (像素)",
  optMaintainAspect: "保持宽高比",
  optGrayscale: "转换为灰度",

  // SVG options
  optSvgSection: "SVG 选项",
  optSvgScale: "渲染缩放",
  optSvgScaleHint: "乘以 SVG 的原始尺寸。若指定了上方的宽/高则以宽/高为准。",
  optSvgScaleNative: "原始",

  // PDF options
  optPdfSection: "PDF 选项",
  optPdfDpi: "渲染 DPI",
  optPdfPageRange: "页面范围",
  optPdfRangeAll: "所有页面",
  optPdfRangeFirst: "仅第一页",
  optPdfRangeCustom: "自定义（例如 1-3,5）",
  optPdfRangeCustomPlaceholder: "1-3,5,7",

  // Animated options
  optAnimatedSection: "动图选项",
  optGifSection: "GIF 选项",
  optGifMaxColors: "最大颜色数",
  optGifDither: "抖动算法",
  ditherBayer: "Bayer（有序）",
  ditherFloydSteinberg: "Floyd-Steinberg",
  ditherSierra: "Sierra",
  ditherNone: "无",

  // Video options
  optVideoSection: "视频选项",
  optVideoCodec: "视频编解码器",
  optVideoBitrate: "视频比特率",
  optVideoResolution: "分辨率",
  optVideoFrameRate: "帧率",
  optVideoNoAudio: "移除音轨",
  optVideoResKeep: "保持原始",

  // Audio options
  optAudioSection: "音频选项",
  optAudioCodec: "音频编解码器",
  optAudioBitrate: "音频比特率",
  optAudioSampleRate: "采样率",
  optAudioChannels: "声道",
  optAudioMono: "单声道",
  optAudioStereo: "立体声",

  // Audio metadata
  optMetadataSection: "元数据",
  optMetadataAutoTitle: "从文件名自动填充标题",
  optMetadataTitle: "标题",
  optMetadataTitlePlaceholder: "歌曲标题",
  optMetadataArtist: "艺术家",
  optMetadataArtistPlaceholder: "艺术家名称",
  optMetadataAlbum: "专辑",
  optMetadataAlbumPlaceholder: "专辑名称",
  optMetadataYear: "年份",
  optMetadataTrack: "曲目编号",
  optMetadataGenre: "流派",
  optMetadataGenrePlaceholder: "例如 摇滚、流行、爵士",
  optMetadataCoverArt: "封面图片",
  optMetadataCoverArtSelect: "选择图片",
  optMetadataCoverArtHint: "嵌入一张图片作为专辑封面。支持 JPEG、PNG 和 WebP。",

  // Codec labels
  codecAuto: "自动（推荐）",
  codecH264: "H.264",
  codecH265: "H.265 (HEVC)",
  codecVP9: "VP9",
  codecAV1: "AV1",
  codecMP3: "MP3 (LAME)",
  codecAAC: "AAC",
  codecVorbis: "Vorbis",
  codecFLAC: "FLAC",
  codecOpus: "Opus",

  // Input format override
  inputFormatGlobal: "输入格式",
  inputFormatLabel: "视为：",
  inputFormatAuto: "自动检测",
  inputFormatOther: "其他",

  // File list
  filesSelected: "已选择 {n} 个文件",
  clearAll: "清除全部",

  // Status
  statusPending: "待处理",
  statusConverting: "转换中…",
  statusDone: "完成",
  statusError: "错误",

  // Actions
  convertAll: "全部转换",
  downloadAll: "全部下载 (ZIP)",
  download: "下载",
  remove: "移除",

  // Engine states
  wasmLoading: "正在加载图片引擎…",
  wasmError: "图片引擎不可用。请先运行 `pnpm build:wasm`。",
  ffmpegLoading: "正在加载 FFmpeg…",
  ffmpegLoadingHint: "首次加载可能需要片刻（约 8 MB）",
  ffmpegError: "加载 FFmpeg 失败",
  ffmpegReady: "FFmpeg 已就绪",

  // Errors
  errorUnsupportedFile: "不支持的文件类型",
  errorConversion: "转换失败",
  errorPdfLoad: "加载 PDF 失败",
  errorImageToVideo: "不支持图片转视频",

  // Misc
  noFiles: "尚未添加文件",
  privacy: "所有处理均在您的浏览器中进行 — 不会上传任何数据。",
} as const;
