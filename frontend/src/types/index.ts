// ── Format categories ─────────────────────────────────────────────────────────

export type FormatCategory = "image" | "animated" | "video" | "audio";

export interface FormatInfo {
  id: string;
  label: string;
  mime: string;
  ext: string;
  category: FormatCategory;
  supportsQuality?: boolean;
  supportsTransparency?: boolean;
}

// ── Format registries ─────────────────────────────────────────────────────────

export type ImageFormat = "png" | "jpeg" | "webp" | "bmp" | "ico";
export type AnimatedFormat = "gif" | "apng_out";
export type VideoFormat = "mp4" | "webm" | "avi" | "mov" | "mkv";
export type AudioFormat = "mp3" | "wav" | "ogg" | "flac" | "aac" | "m4a";
export type OutputFormat =
  | ImageFormat
  | AnimatedFormat
  | VideoFormat
  | AudioFormat;

export const FORMAT_INFO: Record<OutputFormat, FormatInfo> = {
  // Image
  png: {
    id: "png",
    label: "PNG",
    mime: "image/png",
    ext: "png",
    category: "image",
    supportsQuality: false,
    supportsTransparency: true,
  },
  jpeg: {
    id: "jpeg",
    label: "JPEG",
    mime: "image/jpeg",
    ext: "jpg",
    category: "image",
    supportsQuality: true,
    supportsTransparency: false,
  },
  webp: {
    id: "webp",
    label: "WebP",
    mime: "image/webp",
    ext: "webp",
    category: "image",
    supportsQuality: true,
    supportsTransparency: true,
  },
  bmp: {
    id: "bmp",
    label: "BMP",
    mime: "image/bmp",
    ext: "bmp",
    category: "image",
  },
  ico: {
    id: "ico",
    label: "ICO",
    mime: "image/x-icon",
    ext: "ico",
    category: "image",
  },
  // Animated
  gif: {
    id: "gif",
    label: "GIF",
    mime: "image/gif",
    ext: "gif",
    category: "animated",
  },
  apng_out: {
    id: "apng_out",
    label: "APNG",
    mime: "image/apng",
    ext: "apng",
    category: "animated",
  },
  // Video
  mp4: {
    id: "mp4",
    label: "MP4",
    mime: "video/mp4",
    ext: "mp4",
    category: "video",
  },
  webm: {
    id: "webm",
    label: "WebM",
    mime: "video/webm",
    ext: "webm",
    category: "video",
  },
  avi: {
    id: "avi",
    label: "AVI",
    mime: "video/x-msvideo",
    ext: "avi",
    category: "video",
  },
  mov: {
    id: "mov",
    label: "MOV",
    mime: "video/quicktime",
    ext: "mov",
    category: "video",
  },
  mkv: {
    id: "mkv",
    label: "MKV",
    mime: "video/x-matroska",
    ext: "mkv",
    category: "video",
  },
  // Audio
  mp3: {
    id: "mp3",
    label: "MP3",
    mime: "audio/mpeg",
    ext: "mp3",
    category: "audio",
  },
  wav: {
    id: "wav",
    label: "WAV",
    mime: "audio/wav",
    ext: "wav",
    category: "audio",
  },
  ogg: {
    id: "ogg",
    label: "OGG",
    mime: "audio/ogg",
    ext: "ogg",
    category: "audio",
  },
  flac: {
    id: "flac",
    label: "FLAC",
    mime: "audio/flac",
    ext: "flac",
    category: "audio",
  },
  aac: {
    id: "aac",
    label: "AAC",
    mime: "audio/aac",
    ext: "aac",
    category: "audio",
  },
  m4a: {
    id: "m4a",
    label: "M4A",
    mime: "audio/x-m4a",
    ext: "m4a",
    category: "audio",
  },
};

export const ALL_IMAGE_FORMATS: ImageFormat[] = [
  "png",
  "jpeg",
  "webp",
  "bmp",
  "ico",
];
export const ALL_ANIMATED_FORMATS: AnimatedFormat[] = ["gif", "apng_out"];
export const ALL_VIDEO_FORMATS: VideoFormat[] = [
  "mp4",
  "webm",
  "avi",
  "mov",
  "mkv",
];
export const ALL_AUDIO_FORMATS: AudioFormat[] = [
  "mp3",
  "wav",
  "ogg",
  "flac",
  "aac",
  "m4a",
];

// ── Input format override ─────────────────────────────────────────────────────

export type InputFormatId =
  | "png"
  | "jpeg"
  | "webp"
  | "bmp"
  | "gif"
  | "ico"
  | "svg"
  | "apng"
  | "pdf"
  | "mp4"
  | "webm"
  | "avi"
  | "mov"
  | "mkv"
  | "mp3"
  | "wav"
  | "ogg"
  | "flac"
  | "aac"
  | "m4a";

export type InputFormatOverride = "auto" | InputFormatId;

export type InputEngine = "wasm" | "wasm-svg" | "ffmpeg" | "pdfjs";

export interface InputFormatInfo {
  label: string;
  ext: string;
  engine: InputEngine;
  category: FormatCategory | "pdf";
  ffmpegFormat?: string; // -f flag for FFmpeg demuxer
}

export const INPUT_FORMAT_INFO: Record<InputFormatId, InputFormatInfo> = {
  // Image (WASM)
  png: { label: "PNG", ext: "png", engine: "wasm", category: "image" },
  jpeg: { label: "JPEG", ext: "jpg", engine: "wasm", category: "image" },
  webp: { label: "WebP", ext: "webp", engine: "wasm", category: "image" },
  bmp: { label: "BMP", ext: "bmp", engine: "wasm", category: "image" },
  gif: { label: "GIF", ext: "gif", engine: "wasm", category: "image" },
  ico: { label: "ICO", ext: "ico", engine: "wasm", category: "image" },
  svg: { label: "SVG", ext: "svg", engine: "wasm-svg", category: "image" },
  // Animated (FFmpeg)
  apng: {
    label: "APNG",
    ext: "apng",
    engine: "ffmpeg",
    category: "animated",
    ffmpegFormat: "apng",
  },
  // PDF
  pdf: { label: "PDF", ext: "pdf", engine: "pdfjs", category: "pdf" },
  // Video (FFmpeg)
  mp4: { label: "MP4", ext: "mp4", engine: "ffmpeg", category: "video" },
  webm: { label: "WebM", ext: "webm", engine: "ffmpeg", category: "video" },
  avi: { label: "AVI", ext: "avi", engine: "ffmpeg", category: "video" },
  mov: { label: "MOV", ext: "mov", engine: "ffmpeg", category: "video" },
  mkv: { label: "MKV", ext: "mkv", engine: "ffmpeg", category: "video" },
  // Audio (FFmpeg)
  mp3: { label: "MP3", ext: "mp3", engine: "ffmpeg", category: "audio" },
  wav: { label: "WAV", ext: "wav", engine: "ffmpeg", category: "audio" },
  ogg: { label: "OGG", ext: "ogg", engine: "ffmpeg", category: "audio" },
  flac: { label: "FLAC", ext: "flac", engine: "ffmpeg", category: "audio" },
  aac: { label: "AAC", ext: "aac", engine: "ffmpeg", category: "audio" },
  m4a: { label: "M4A", ext: "m4a", engine: "ffmpeg", category: "audio" },
};

export const ALL_INPUT_FORMATS: InputFormatId[] = Object.keys(
  INPUT_FORMAT_INFO,
) as InputFormatId[];

// ── MIME types accepted by the drop zone ─────────────────────────────────────
export const ACCEPTED_INPUT_MIME: string[] = [
  // Images
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/bmp",
  "image/gif",
  "image/x-icon",
  "image/vnd.microsoft.icon",
  "image/svg+xml",
  "image/apng",
  ".apng",
  // Videos
  "video/mp4",
  "video/webm",
  "video/quicktime",
  "video/x-msvideo",
  "video/x-matroska",
  "video/x-ms-wmv",
  "video/x-flv",
  "video/3gpp",
  "video/mpeg",
  // Audio
  "audio/mpeg",
  "audio/wav",
  "audio/ogg",
  "audio/flac",
  "audio/aac",
  "audio/x-m4a",
  "audio/mp4",
  "audio/x-ms-wma",
];

// ── File item ─────────────────────────────────────────────────────────────────

export type FileStatus = "pending" | "converting" | "done" | "error";

export interface FileItem {
  id: string;
  file: File;
  previewUrl?: string; // object URL for image thumbnails
  inputFormat: string;
  forcedInputFormat: InputFormatOverride;
  isPdf: boolean;
  isVideo: boolean;
  isAudio: boolean;
  category: FormatCategory | "pdf";
  status: FileStatus;
  progress?: number; // 0-100 during FFmpeg conversions
  error?: string;
  output?: Blob;
  outputName?: string;
  width?: number;
  height?: number;
}

// ── Conversion settings ───────────────────────────────────────────────────────

export type GifDither =
  | "auto"
  | "bayer"
  | "floyd_steinberg"
  | "sierra2_4a"
  | "none";
export type GifMaxColors = 256 | 128 | 64 | 32 | 16;

export type VideoCodec =
  | "auto"
  | "libx264"
  | "libx265"
  | "libvpx-vp9"
  | "libaom-av1";
export type AudioCodec =
  | "auto"
  | "libmp3lame"
  | "aac"
  | "libvorbis"
  | "flac"
  | "libopus";
export type VideoBitrate = "auto" | "500k" | "1M" | "2M" | "4M" | "8M";
export type AudioBitrate = "auto" | "64k" | "128k" | "192k" | "256k" | "320k";
export type VideoResolution = "keep" | "360p" | "480p" | "720p" | "1080p";
export type VideoFrameRate = "auto" | "24" | "25" | "30" | "60";
export type AudioSampleRate = "auto" | "22050" | "44100" | "48000";
export type AudioChannels = "auto" | "1" | "2";

export interface AudioMetadata {
  title: string;
  artist: string;
  album: string;
  year: string;
  track: string;
  genre: string;
  coverArt: File | null;
}

export const DEFAULT_METADATA: AudioMetadata = {
  title: "",
  artist: "",
  album: "",
  year: "",
  track: "",
  genre: "",
  coverArt: null,
};

export interface ConvertSettings {
  format: OutputFormat;
  // Global input format override — applied to newly added files
  inputFormatOverride: InputFormatOverride;
  // Image options (WASM)
  quality: number;
  pngCompression: number;
  width: number;
  height: number;
  maintainAspect: boolean;
  grayscale: boolean;
  svgScale: number;
  // PDF options (PDF.js)
  pdfDpi: 72 | 96 | 150 | 200 | 300;
  pdfPageRange: "all" | "first" | "custom";
  pdfPageRangeCustom: string;
  // Animated options (FFmpeg)
  gifMaxColors: GifMaxColors;
  gifDither: GifDither;
  // Video options (FFmpeg)
  videoCodec: VideoCodec;
  videoBitrate: VideoBitrate;
  videoResolution: VideoResolution;
  videoFrameRate: VideoFrameRate;
  videoNoAudio: boolean;
  // Audio options (FFmpeg)
  audioCodec: AudioCodec;
  audioBitrate: AudioBitrate;
  audioSampleRate: AudioSampleRate;
  audioChannels: AudioChannels;
  // Audio metadata
  audioMetadata: AudioMetadata;
  autoTitle: boolean;
}

export const DEFAULT_SETTINGS: ConvertSettings = {
  format: "png",
  inputFormatOverride: "auto",
  quality: 85,
  pngCompression: 1,
  width: 0,
  height: 0,
  maintainAspect: true,
  grayscale: false,
  svgScale: 1,
  pdfDpi: 150,
  pdfPageRange: "all",
  pdfPageRangeCustom: "",
  gifMaxColors: 256,
  gifDither: "auto",
  videoCodec: "auto",
  videoBitrate: "auto",
  videoResolution: "keep",
  videoFrameRate: "auto",
  videoNoAudio: false,
  audioCodec: "auto",
  audioBitrate: "auto",
  audioSampleRate: "auto",
  audioChannels: "auto",
  audioMetadata: { ...DEFAULT_METADATA },
  autoTitle: true,
};

// ── Theme ─────────────────────────────────────────────────────────────────────

export type AppTheme = "light" | "dark";
