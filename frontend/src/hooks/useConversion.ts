import { useCallback } from "react";
import { fetchFile } from "@ffmpeg/util";
import type { FFmpeg } from "@ffmpeg/ffmpeg";
import type { WasmExports } from "./useWasm";
import type {
  ConvertSettings,
  FileItem,
  ImageFormat,
  OutputFormat,
} from "../types";
import { FORMAT_INFO } from "../types";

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

  const isSvg =
    file.type === "image/svg+xml" || file.name.toLowerCase().endsWith(".svg");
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

function buildFFmpegArgs(
  inputName: string,
  outputName: string,
  settings: ConvertSettings,
  isAudioOutput: boolean,
  isGifOutput: boolean,
): string[] {
  const args: string[] = ["-i", inputName];

  if (isGifOutput) {
    args.push("-vf", "fps=10,scale=500:-1:flags=lanczos"); // Example: 10fps, max width 500px, maintain aspect
    args.push("-loop", "0"); // Infinite loop
    args.push("-f", "gif");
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
    args.push("-vn");
    if (settings.audioCodec !== "auto") args.push("-c:a", settings.audioCodec);
    if (settings.audioBitrate !== "auto")
      args.push("-b:a", settings.audioBitrate);
    if (settings.audioSampleRate !== "auto")
      args.push("-ar", settings.audioSampleRate);
    if (settings.audioChannels !== "auto")
      args.push("-ac", settings.audioChannels);
  }

  args.push(outputName);
  return args;
}

async function convertMediaFile(
  file: File,
  settings: ConvertSettings,
  ffmpeg: FFmpeg,
  onProgress: (p: number) => void,
): Promise<Blob> {
  const ext = file.name.split(".").pop() ?? "bin";
  const inputName = `in_${Date.now()}.${ext}`;
  const outputExt = FORMAT_INFO[settings.format].ext;
  const outputName = `out_${Date.now()}.${outputExt}`;
  const isAudioOutput = FORMAT_INFO[settings.format].category === "audio";
  const isGifOutput = settings.format === "gif";

  const progressHandler = ({ progress }: { progress: number }) =>
    onProgress(Math.round(progress * 100));
  ffmpeg.on("progress", progressHandler);

  try {
    await ffmpeg.writeFile(inputName, await fetchFile(file));
    await ffmpeg.exec(
      buildFFmpegArgs(
        inputName,
        outputName,
        settings,
        isAudioOutput,
        isGifOutput,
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

      // ── PDF ────────────────────────────────────────────────────────────────
      if (item.isPdf) {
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

      // ── Video / Audio (FFmpeg) ──────────────────────────────────────────────
      if (item.isVideo || item.isAudio) {
        if (!ffmpeg) throw new Error("FFmpeg not loaded");
        const outCat = FORMAT_INFO[settings.format].category;
        if (outCat === "image" && settings.format !== "gif") {
          throw new Error(
            "Image output from video/audio is not supported (except GIF)",
          );
        }
        const blob = await convertMediaFile(item.file, settings, ffmpeg, (p) =>
          onProgress?.(item.id, p),
        );
        return { blobs: [blob], names: [`${baseName}.${ext}`] };
      }

      // ── Image (WASM) ────────────────────────────────────────────────────────
      const outCat = FORMAT_INFO[settings.format].category;
      if (outCat === "video" || outCat === "audio") {
        throw new Error("Image to video/audio conversion is not supported");
      }
      if (!wasm)
        throw new Error("WASM module not loaded. Run `pnpm build:wasm` first.");
      const blob = await convertImageFile(
        item.file,
        settings as ConvertSettings & { format: ImageFormat },
        wasm,
      );
      return { blobs: [blob], names: [`${baseName}.${ext}`] };
    },
    [],
  );

  return { convert };
}
