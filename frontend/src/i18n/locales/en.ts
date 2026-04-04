export default {
  appName: "KRNL Convert",
  tagline:
    "Fast, private file conversion — images, video, audio — all in your browser",

  themeLight: "Light mode",
  themeDark: "Dark mode",

  // Drop zone
  dropzoneTitle: "Drop files here",
  dropzoneSubtitle: "or click to browse",
  dropzoneFormats:
    "Images · PDF · APNG · Video (MP4, WebM, MOV…) · Audio (MP3, WAV, FLAC…)",
  dropzoneActive: "Release to add files",

  // Format selector
  convertTo: "Convert to",
  categoryImage: "Image",
  categoryAnimated: "Animated",
  categoryVideo: "Video",
  categoryAudio: "Audio",

  // Advanced options — shared
  advancedOptions: "Advanced options",

  // Image options
  optQuality: "Quality",
  optQualityHint: "Applies to JPEG and WebP outputs",
  optPngCompression: "PNG compression",
  optPngFast: "Fast",
  optPngDefault: "Default",
  optPngBest: "Best (slower)",
  optResize: "Resize",
  optWidth: "Width (px)",
  optHeight: "Height (px)",
  optMaintainAspect: "Maintain aspect ratio",
  optGrayscale: "Convert to grayscale",

  // SVG options
  optSvgSection: "SVG options",
  optSvgScale: "Render scale",
  optSvgScaleHint:
    "Multiplies the native SVG size. Overridden by explicit width/height above.",
  optSvgScaleNative: "native",

  // PDF options
  optPdfSection: "PDF options",
  optPdfDpi: "Render DPI",
  optPdfPageRange: "Page range",
  optPdfRangeAll: "All pages",
  optPdfRangeFirst: "First page only",
  optPdfRangeCustom: "Custom (e.g. 1-3,5)",
  optPdfRangeCustomPlaceholder: "1-3,5,7",

  // Animated options
  optAnimatedSection: "Animated options",
  optGifSection: "GIF options",
  optGifMaxColors: "Max colors",
  optGifDither: "Dithering",
  ditherBayer: "Bayer (ordered)",
  ditherFloydSteinberg: "Floyd-Steinberg",
  ditherSierra: "Sierra",
  ditherNone: "None",

  // Video options
  optVideoSection: "Video options",
  optVideoCodec: "Video codec",
  optVideoBitrate: "Video bitrate",
  optVideoResolution: "Resolution",
  optVideoFrameRate: "Frame rate",
  optVideoNoAudio: "Remove audio track",
  optVideoResKeep: "Keep original",

  // Audio options
  optAudioSection: "Audio options",
  optAudioCodec: "Audio codec",
  optAudioBitrate: "Audio bitrate",
  optAudioSampleRate: "Sample rate",
  optAudioChannels: "Channels",
  optAudioMono: "Mono",
  optAudioStereo: "Stereo",

  // Audio metadata
  optMetadataSection: "Metadata",
  optMetadataAutoTitle: "Auto-fill title from filename",
  optMetadataTitle: "Title",
  optMetadataTitlePlaceholder: "Song title",
  optMetadataArtist: "Artist",
  optMetadataArtistPlaceholder: "Artist name",
  optMetadataAlbum: "Album",
  optMetadataAlbumPlaceholder: "Album name",
  optMetadataYear: "Year",
  optMetadataTrack: "Track number",
  optMetadataGenre: "Genre",
  optMetadataGenrePlaceholder: "e.g. Rock, Pop, Jazz",
  optMetadataCoverArt: "Cover art",
  optMetadataCoverArtSelect: "Choose image",
  optMetadataCoverArtHint:
    "Embeds an image as album art. Supports JPEG, PNG, and WebP.",

  // Codec labels
  codecAuto: "Auto (recommended)",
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
  inputFormatGlobal: "Input format",
  inputFormatLabel: "Treat as:",
  inputFormatAuto: "Auto-detect",
  inputFormatOther: "Other",

  // File list
  filesSelected: "{n} file(s) selected",
  clearAll: "Clear all",

  // Status
  statusPending: "Pending",
  statusConverting: "Converting…",
  statusDone: "Done",
  statusError: "Error",

  // Actions
  convertAll: "Convert all",
  downloadAll: "Download all (ZIP)",
  download: "Download",
  remove: "Remove",

  // Engine states
  wasmLoading: "Loading image engine…",
  wasmError: "Image engine unavailable. Run `pnpm build:wasm` first.",
  ffmpegLoading: "Loading FFmpeg…",
  ffmpegLoadingHint: "First load may take a moment (~8 MB)",
  ffmpegError: "Failed to load FFmpeg",
  ffmpegReady: "FFmpeg ready",

  // Errors
  errorUnsupportedFile: "Unsupported file type",
  errorConversion: "Conversion failed",
  errorPdfLoad: "Failed to load PDF",
  errorImageToVideo: "Image → video conversion is not supported",

  // Misc
  noFiles: "No files added yet",
  privacy: "All processing happens in your browser — no data is uploaded.",
} as const;
