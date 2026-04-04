import { useCallback } from "react";
import { fetchFile } from "@ffmpeg/util";
import type { FFmpeg } from "@ffmpeg/ffmpeg";
import type { WasmExports } from "./useWasm";
import type {
  AudioMetadata,
  ConvertSettings,
  FileItem,
  ImageFormat,
  InputEngine,
  OutputFormat,
} from "../types";
import { FORMAT_INFO, INPUT_FORMAT_INFO } from "../types";

// ── PDF.js lazy loader ────────────────────────────────────────────────────────

let _pdfjsLib: typeof import("pdfjs-dist") | null = null;

async function getPdfJs() {
  if (_pdfjsLib) return _pdfjsLib;
  const [lib, workerUrl] = await Promise.all([
    import("pdfjs-dist"),
    // ?url tells Vite to give us the asset URL string (not import as module)
    import(/* @vite-ignore */ "pdfjs-dist/build/pdf.worker.min.mjs?url").then(
      (m) => (typeof m === "string" ? m : (m.default ?? "")),
    ),
  ]);
  if (workerUrl) lib.GlobalWorkerOptions.workerSrc = workerUrl;
  _pdfjsLib = lib;
  return lib;
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function getMime(format: OutputFormat) {
  return FORMAT_INFO[format].mime;
}

/** Parse a page-range string like "1-3,5,7-9" → sorted unique 1-based page numbers. */
function parsePageRange(raw: string, totalPages: number): number[] {
  const pages = new Set<number>();
  for (const part of raw.split(",")) {
    const trimmed = part.trim();
    const dash = trimmed.indexOf("-");
    if (dash > 0) {
      const from = parseInt(trimmed.slice(0, dash), 10);
      const to = parseInt(trimmed.slice(dash + 1), 10);
      if (!isNaN(from) && !isNaN(to)) {
        for (let p = from; p <= Math.min(to, totalPages); p++) pages.add(p);
      }
    } else {
      const p = parseInt(trimmed, 10);
      if (!isNaN(p) && p >= 1 && p <= totalPages) pages.add(p);
    }
  }
  return [...pages].sort((a, b) => a - b);
}

// ── PDF page → Blob ───────────────────────────────────────────────────────────

async function convertPdfPage(
  pdf: import("pdfjs-dist").PDFDocumentProxy,
  pageNum: number,
  settings: ConvertSettings,
): Promise<Blob> {
  const page = await pdf.getPage(pageNum);
  const scale = settings.pdfDpi / 72;
  const viewport = page.getViewport({ scale });

  const canvas = document.createElement("canvas");
  canvas.width = viewport.width;
  canvas.height = viewport.height;
  const ctx = canvas.getContext("2d")!;

  await page.render({ canvasContext: ctx, viewport }).promise;

  return new Promise<Blob>((resolve, reject) => {
    const mime = getMime(settings.format);
    const quality =
      settings.format === "jpeg" || settings.format === "webp"
        ? settings.quality / 100
        : undefined;
    canvas.toBlob(
      (blob) =>
        blob ? resolve(blob) : reject(new Error("Canvas toBlob failed")),
      mime,
      quality,
    );
  });
}

// ── Image file → Blob (via WASM) ──────────────────────────────────────────────

async function convertImageFile(
  file: File,
  settings: ConvertSettings,
  wasm: WasmExports,
  isSvg?: boolean,
): Promise<Blob> {
  const buf = await file.arrayBuffer();
  const input = new Uint8Array(buf);

  const opts = new wasm.ConvertOptions();
  opts.quality = settings.quality;
  opts.width = settings.width;
  opts.height = settings.height;
  opts.maintain_aspect = settings.maintainAspect;
  opts.grayscale = settings.grayscale;
  opts.png_compression = settings.pngCompression;
  opts.svg_scale = settings.svgScale;

  let output: Uint8Array;
  try {
    output = isSvg
      ? wasm.convert_svg(input, settings.format, opts)
      : wasm.convert_image(input, settings.format, opts);
  } finally {
    opts.free();
  }

  // .slice() copies into a plain ArrayBuffer, satisfying the BlobPart constraint
  return new Blob([output.slice()], { type: getMime(settings.format) });
}

// ── Video/Audio file → Blob (via FFmpeg) ──────────────────────────────────────

function buildMetadataArgs(metadata: AudioMetadata): string[] {
  const args: string[] = [];
  if (metadata.title) args.push("-metadata", `title=${metadata.title}`);
  if (metadata.artist) args.push("-metadata", `artist=${metadata.artist}`);
  if (metadata.album) args.push("-metadata", `album=${metadata.album}`);
  if (metadata.year) args.push("-metadata", `date=${metadata.year}`);
  if (metadata.track) args.push("-metadata", `track=${metadata.track}`);
  if (metadata.genre) args.push("-metadata", `genre=${metadata.genre}`);
  return args;
}

function buildFFmpegArgs(
  inputName: string,
  outputName: string,
  settings: ConvertSettings,
  isAudioOutput: boolean,
  isGifOutput: boolean,
  hasCoverArt: boolean,
  coverArtName?: string,
  inputFormat?: string,
): string[] {
  // Force a specific demuxer when the input format is overridden
  const args: string[] = inputFormat
    ? ["-f", inputFormat, "-i", inputName]
    : ["-i", inputName];

  if (hasCoverArt && coverArtName) {
    args.push("-i", coverArtName);
  }

  const isApngOutput = settings.format === "apng_out";
  const isImageOutput = FORMAT_INFO[settings.format].category === "image";
  if (isImageOutput) {
    // Extract first frame as a static image
    args.push("-frames:v", "1");
    args.push("-update", "1");
  } else if (isGifOutput || isApngOutput) {
    // Build filter chain for animated output
    const filters: string[] = [];
    if (settings.videoFrameRate !== "auto") {
      filters.push(`fps=${settings.videoFrameRate}`);
    }
    // Custom W×H resize takes precedence over resolution preset
    if (settings.width > 0 || settings.height > 0) {
      const w = settings.width > 0 ? settings.width : -1;
      const h = settings.height > 0 ? settings.height : -1;
      if (settings.maintainAspect) {
        // Ensure at least one dimension is -1 for aspect ratio
        const scaleW = settings.width > 0 ? settings.width : -1;
        const scaleH = settings.height > 0 ? settings.height : -1;
        filters.push(`scale=${scaleW}:${scaleH}:flags=lanczos`);
      } else {
        filters.push(`scale=${w}:${h}:flags=lanczos`);
      }
    } else if (settings.videoResolution !== "keep") {
      const resMap: Record<string, string> = {
        "360p": "640:-1",
        "480p": "854:-1",
        "720p": "1280:-1",
        "1080p": "1920:-1",
      };
      filters.push(`scale=${resMap[settings.videoResolution]}:flags=lanczos`);
    }
    if (settings.grayscale) {
      filters.push("format=gray");
    }
    if (isGifOutput) {
      // GIF palette generation with max colors and dithering
      const maxColors = settings.gifMaxColors;
      const dither =
        settings.gifDither === "auto"
          ? ""
          : settings.gifDither === "none"
            ? ":dither=none"
            : `:dither=${settings.gifDither}`;
      // Two-pass palette approach via split/palettegen/paletteuse
      const baseFilters = filters.join(",");
      const prefix = baseFilters ? `${baseFilters},` : "";
      args.push(
        "-lavfi",
        `${prefix}split[s0][s1];[s0]palettegen=max_colors=${maxColors}[p];[s1][p]paletteuse${dither}`,
      );
      // -lavfi replaces -vf, so don't push -vf
      args.push("-loop", "0");
      args.push("-f", "gif");
    } else {
      if (filters.length > 0) {
        args.push("-vf", filters.join(","));
      }
      args.push("-plays", "0");
      args.push("-f", "apng");
    }
  } else if (!isAudioOutput) {
    if (settings.videoCodec !== "auto") args.push("-c:v", settings.videoCodec);
    if (settings.videoBitrate !== "auto")
      args.push("-b:v", settings.videoBitrate);
    if (settings.videoResolution !== "keep") {
      const resMap: Record<string, string> = {
        "360p": "640:360",
        "480p": "854:480",
        "720p": "1280:720",
        "1080p": "1920:1080",
      };
      args.push("-vf", `scale=${resMap[settings.videoResolution]}`);
    }
    if (settings.videoFrameRate !== "auto")
      args.push("-r", settings.videoFrameRate);
    if (settings.videoNoAudio) {
      args.push("-an");
    } else if (settings.audioCodec !== "auto") {
      args.push("-c:a", settings.audioCodec);
    }
  } else {
    if (hasCoverArt && coverArtName) {
      // Map audio from input 0, video (cover art) from input 1
      args.push("-map", "0:a", "-map", "1:v");
      args.push("-c:v", "mjpeg");
      args.push(
        "-metadata:s:v",
        "title=Album cover",
        "-metadata:s:v",
        "comment=Cover (front)",
      );
      // disposition tells players this is an attached picture, not a video stream
      args.push("-disposition:v", "attached_pic");
    } else {
      args.push("-vn");
    }
    if (settings.audioCodec !== "auto") args.push("-c:a", settings.audioCodec);
    if (settings.audioBitrate !== "auto")
      args.push("-b:a", settings.audioBitrate);
    if (settings.audioSampleRate !== "auto")
      args.push("-ar", settings.audioSampleRate);
    if (settings.audioChannels !== "auto")
      args.push("-ac", settings.audioChannels);
  }

  // Add metadata for audio output
  if (isAudioOutput) {
    args.push(...buildMetadataArgs(settings.audioMetadata));
  }

  args.push(outputName);
  return args;
}

async function convertMediaFile(
  file: File,
  settings: ConvertSettings,
  ffmpeg: FFmpeg,
  onProgress: (p: number) => void,
  inputFormat?: string,
): Promise<Blob> {
  const ext = file.name.split(".").pop() ?? "bin";
  const inputName = `in_${Date.now()}.${ext}`;
  const outputExt = FORMAT_INFO[settings.format].ext;
  const outputName = `out_${Date.now()}.${outputExt}`;
  const isAudioOutput = FORMAT_INFO[settings.format].category === "audio";
  const isGifOutput = settings.format === "gif";

  const coverArt = settings.audioMetadata.coverArt;
  const hasCoverArt = isAudioOutput && coverArt !== null;
  const coverArtExt = coverArt?.name.split(".").pop() ?? "jpg";
  const coverArtName = hasCoverArt
    ? `cover_${Date.now()}.${coverArtExt}`
    : undefined;

  const progressHandler = ({ progress }: { progress: number }) =>
    onProgress(Math.round(progress * 100));
  ffmpeg.on("progress", progressHandler);

  try {
    await ffmpeg.writeFile(inputName, await fetchFile(file));
    if (hasCoverArt && coverArtName) {
      await ffmpeg.writeFile(coverArtName, await fetchFile(coverArt));
    }
    await ffmpeg.exec(
      buildFFmpegArgs(
        inputName,
        outputName,
        settings,
        isAudioOutput,
        isGifOutput,
        hasCoverArt,
        coverArtName,
        inputFormat,
      ),
    );
    const data = await ffmpeg.readFile(outputName);
    const uint8 =
      data instanceof Uint8Array
        ? data
        : new TextEncoder().encode(data as string);
    return new Blob([uint8.slice()], { type: getMime(settings.format) });
  } finally {
    ffmpeg.off("progress", progressHandler);
    ffmpeg.deleteFile(inputName).catch(() => {});
    ffmpeg.deleteFile(outputName).catch(() => {});
    if (coverArtName) ffmpeg.deleteFile(coverArtName).catch(() => {});
  }
}

// ── Public hook ───────────────────────────────────────────────────────────────

export function useConversion() {
  /**
   * Convert a single FileItem.
   * Returns one or more Blobs + corresponding output file names.
   * PDF may produce multiple blobs (one per rendered page).
   */
  const convert = useCallback(
    async (
      item: FileItem,
      settings: ConvertSettings,
      wasm: WasmExports | null,
      ffmpeg: FFmpeg | null,
      onProgress?: (id: string, progress: number) => void,
    ): Promise<{ blobs: Blob[]; names: string[] }> => {
      const ext = FORMAT_INFO[settings.format].ext;
      const baseName = item.file.name.replace(/\.[^.]+$/, "");

      // Determine which engine to use based on forced input format or auto-detect
      const forced = item.forcedInputFormat;
      let engine: InputEngine;
      let ffmpegInputFormat: string | undefined;

      if (forced !== "auto") {
        const info = INPUT_FORMAT_INFO[forced];
        engine = info.engine;
        ffmpegInputFormat = info.ffmpegFormat;
      } else {
        // Auto-detect engine from file metadata
        if (item.isPdf) {
          engine = "pdfjs";
        } else if (item.isVideo || item.isAudio) {
          engine = "ffmpeg";
        } else {
          const isApng =
            item.file.type === "image/apng" ||
            item.file.name.toLowerCase().endsWith(".apng");
          if (isApng) {
            engine = "ffmpeg";
            ffmpegInputFormat = "apng";
          } else {
            const isSvg =
              item.file.type === "image/svg+xml" ||
              item.file.name.toLowerCase().endsWith(".svg");
            engine = isSvg ? "wasm-svg" : "wasm";
          }
        }
      }

      // ── PDF (PDF.js) ──────────────────────────────────────────────────────
      if (engine === "pdfjs") {
        const pdfjs = await getPdfJs();
        const arrayBuf = await item.file.arrayBuffer();
        const pdf = await pdfjs.getDocument({ data: arrayBuf }).promise;
        const total = pdf.numPages;

        let pages: number[];
        if (settings.pdfPageRange === "first") {
          pages = [1];
        } else if (settings.pdfPageRange === "custom") {
          pages = parsePageRange(settings.pdfPageRangeCustom, total);
          if (pages.length === 0) pages = [1];
        } else {
          pages = Array.from({ length: total }, (_, i) => i + 1);
        }

        const blobs: Blob[] = [];
        const names: string[] = [];
        for (const p of pages) {
          const blob = await convertPdfPage(pdf, p, settings);
          blobs.push(blob);
          names.push(
            total === 1 ? `${baseName}.${ext}` : `${baseName}_p${p}.${ext}`,
          );
        }
        return { blobs, names };
      }

      // ── FFmpeg (video / audio / animated) ─────────────────────────────────
      if (engine === "ffmpeg") {
        if (!ffmpeg) throw new Error("FFmpeg not loaded");
        const outCat = FORMAT_INFO[settings.format].category;

        // Auto-populate title from filename if enabled and title is empty
        let effectiveSettings = settings;
        if (
          settings.autoTitle &&
          !settings.audioMetadata.title &&
          outCat === "audio"
        ) {
          effectiveSettings = {
            ...settings,
            audioMetadata: { ...settings.audioMetadata, title: baseName },
          };
        }

        const blob = await convertMediaFile(
          item.file,
          effectiveSettings,
          ffmpeg,
          (p) => onProgress?.(item.id, p),
          ffmpegInputFormat,
        );
        return { blobs: [blob], names: [`${baseName}.${ext}`] };
      }

      // ── Image / SVG (WASM) ────────────────────────────────────────────────
      // Static image → animated/video/audio: route through FFmpeg
      const outCat = FORMAT_INFO[settings.format].category;
      if (outCat === "animated" || outCat === "video" || outCat === "audio") {
        if (!ffmpeg) throw new Error("FFmpeg not loaded");
        const blob = await convertMediaFile(item.file, settings, ffmpeg, (p) =>
          onProgress?.(item.id, p),
        );
        return { blobs: [blob], names: [`${baseName}.${ext}`] };
      }
      if (!wasm)
        throw new Error(
          "WASM module not loaded. Run `bun run build:wasm` first.",
        );
      const blob = await convertImageFile(
        item.file,
        settings as ConvertSettings & { format: ImageFormat },
        wasm,
        engine === "wasm-svg",
      );
      return { blobs: [blob], names: [`${baseName}.${ext}`] };
    },
    [],
  );

  return { convert };
}
