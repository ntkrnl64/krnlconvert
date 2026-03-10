import { useState, useCallback } from "react";
import { FFmpeg } from "@ffmpeg/ffmpeg";
import { toBlobURL } from "@ffmpeg/util";

export type FFmpegStatus = "idle" | "loading" | "ready" | "error";

export interface FFmpegState {
  ffmpeg: FFmpeg | null;
  status: FFmpegStatus;
  progress: number; // 0-1 during encode
  error: string | null;
  load: () => Promise<FFmpeg | null>;
}

const CDN_BASE = "https://unpkg.com/@ffmpeg/core@0.12.9/dist/esm";

// Module-level singleton so multiple hook consumers share one instance
let _ffmpeg: FFmpeg | null = null;
let _loadPromise: Promise<FFmpeg | null> | null = null;

export function useFFmpeg(): FFmpegState {
  const [status, setStatus] = useState<FFmpegStatus>(() =>
    _ffmpeg ? "ready" : "idle",
  );
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [ffmpegInstance, setFfmpegInstance] = useState<FFmpeg | null>(_ffmpeg);

  const load = useCallback(async (): Promise<FFmpeg | null> => {
    if (_ffmpeg) return _ffmpeg;

    // If another caller is already loading, wait for it
    if (_loadPromise) return _loadPromise;

    setStatus("loading");
    setError(null);

    _loadPromise = (async () => {
      try {
        const ff = new FFmpeg();

        ff.on("progress", ({ progress: p }) => setProgress(p));

        const [coreURL, wasmURL] = await Promise.all([
          toBlobURL(`${CDN_BASE}/ffmpeg-core.js`, "text/javascript"),
          toBlobURL(`${CDN_BASE}/ffmpeg-core.wasm`, "application/wasm"),
        ]);

        await ff.load({ coreURL, wasmURL });

        _ffmpeg = ff;
        setFfmpegInstance(ff);
        setStatus("ready");
        return ff;
      } catch (e) {
        const msg = e instanceof Error ? e.message : "FFmpeg load failed";
        setError(msg);
        setStatus("error");
        _loadPromise = null;
        return null;
      }
    })();

    return _loadPromise;
  }, []);

  return {
    ffmpeg: ffmpegInstance,
    status,
    progress,
    error,
    load,
  };
}
