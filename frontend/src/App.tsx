import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Button,
  Link,
  MessageBar,
  MessageBarBody,
  Spinner,
  Text,
  Toaster,
  makeStyles,
  tokens,
  useId,
  useToastController,
} from "@fluentui/react-components";
import {
  ArrowDownload20Regular,
  ArrowSync20Filled,
} from "@fluentui/react-icons";
import { useI18n } from "./i18n";
import { useWasm } from "./hooks/useWasm";
import { useFFmpeg } from "./hooks/useFFmpeg";
import { useConversion } from "./hooks/useConversion";
import { Header } from "./components/Header";
import { DropZone } from "./components/DropZone";
import { FormatSelector } from "./components/FormatSelector";
import { InputFormatSelector } from "./components/InputFormatSelector";
import { AdvancedOptions } from "./components/AdvancedOptions";
import { FileList } from "./components/FileList";
import {
  DEFAULT_SETTINGS,
  FORMAT_INFO,
  INPUT_FORMAT_INFO,
  type AppTheme,
  type ConvertSettings,
  type FileItem,
} from "./types";

// ── Styles ────────────────────────────────────────────────────────────────────

const useStyles = makeStyles({
  shell: {
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    background: tokens.colorNeutralBackground2,
  },
  main: {
    flexGrow: "1",
    padding: `${tokens.spacingVerticalXXL} ${tokens.spacingHorizontalXL}`,
    "@media (max-width: 600px)": {
      padding: `${tokens.spacingVerticalL} ${tokens.spacingHorizontalM}`,
    },
  },
  container: {
    maxWidth: "760px",
    margin: "0 auto",
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacingVerticalL,
  },
  tagline: {
    color: tokens.colorNeutralForeground3,
    marginBottom: tokens.spacingVerticalXS,
  },
  privacyBadge: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: tokens.colorNeutralForeground4,
    fontSize: tokens.fontSizeBase100,
    gap: tokens.spacingHorizontalXS,
  },
  settingsRow: {
    display: "flex",
    alignItems: "flex-start",
    gap: tokens.spacingHorizontalM,
    flexWrap: "wrap",
  },
  formatFlex: {
    flexGrow: "1",
  },
  actionBar: {
    display: "flex",
    gap: tokens.spacingHorizontalM,
    flexWrap: "wrap",
  },
  footer: {
    textAlign: "center",
    padding: `${tokens.spacingVerticalM} ${tokens.spacingHorizontalXL}`,
    borderTop: `1px solid ${tokens.colorNeutralStroke2}`,
    color: tokens.colorNeutralForeground4,
    fontSize: tokens.fontSizeBase100,
  },
  engineStatus: {
    position: "fixed",
    bottom: tokens.spacingVerticalXL,
    right: tokens.spacingHorizontalXL,
    zIndex: 1000,
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacingVerticalS,
    "@media (max-width: 600px)": {
      bottom: tokens.spacingVerticalL,
      right: tokens.spacingHorizontalM,
      left: tokens.spacingHorizontalM,
    },
  },
  statusMessageBar: {
    boxShadow: tokens.shadow16,
    borderRadius: tokens.borderRadiusMedium,
  },
});

// ── Helpers ───────────────────────────────────────────────────────────────────

function makeId() {
  return Math.random().toString(36).slice(2);
}

function detectInputFormat(file: File): string {
  if (file.type === "application/pdf") return "PDF";
  const parts = file.name.split(".");
  return parts.length > 1 ? parts.at(-1)!.toUpperCase() : file.type;
}

function downloadBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

// ── App ───────────────────────────────────────────────────────────────────────

interface AppProps {
  theme: AppTheme;
  onToggleTheme: () => void;
}

export function App({ theme, onToggleTheme }: AppProps) {
  const styles = useStyles();
  const { t } = useI18n();
  const toasterId = useId("toaster");
  useToastController(toasterId);

  const { wasm, loading: wasmLoading, error: wasmError } = useWasm();
  const {
    ffmpeg,
    status: ffmpegStatus,
    error: ffmpegError,
    load: loadFFmpeg,
  } = useFFmpeg();
  const { convert } = useConversion();

  const [files, setFiles] = useState<FileItem[]>([]);
  const [settings, setSettings] = useState<ConvertSettings>(DEFAULT_SETTINGS);
  const [converting, setConverting] = useState(false);

  const hasPdf = useMemo(() => files.some((f) => f.isPdf), [files]);
  const hasSvg = useMemo(
    () =>
      files.some(
        (f) =>
          f.file.type === "image/svg+xml" ||
          f.file.name.toLowerCase().endsWith(".svg"),
      ),
    [files],
  );
  const needsFFmpegEngine = useMemo(() => {
    const outCat = FORMAT_INFO[settings.format].category;
    return (
      (outCat !== "image" && files.length > 0) ||
      files.some(
        (f) =>
          f.isVideo ||
          f.isAudio ||
          (f.forcedInputFormat !== "auto" &&
            INPUT_FORMAT_INFO[f.forcedInputFormat].engine === "ffmpeg"),
      )
    );
  }, [files, settings.format]);

  // Auto-load FFmpeg when a video/audio file is added
  useEffect(() => {
    if (needsFFmpegEngine && ffmpegStatus === "idle") {
      loadFFmpeg();
    }
  }, [needsFFmpegEngine, ffmpegStatus, loadFFmpeg]);

  // ── File management ─────────────────────────────────────────────────────────

  const handleFiles = useCallback(
    (newFiles: File[]) => {
      const items: FileItem[] = newFiles.map((f) => {
        const isApng =
          f.type === "image/apng" || f.name.toLowerCase().endsWith(".apng");
        const isVideo = f.type.startsWith("video/") || isApng;
        const isAudio = f.type.startsWith("audio/");
        const isPdf = f.type === "application/pdf";
        return {
          id: makeId(),
          file: f,
          isPdf,
          isVideo,
          isAudio,
          category: isPdf
            ? "pdf"
            : isVideo
              ? "video"
              : isAudio
                ? "audio"
                : "image",
          inputFormat: detectInputFormat(f),
          forcedInputFormat: settings.inputFormatOverride,
          status: "pending",
          previewUrl: f.type.startsWith("image/")
            ? URL.createObjectURL(f)
            : undefined,
        } as FileItem;
      });
      setFiles((prev) => [...prev, ...items]);
    },
    [settings.inputFormatOverride],
  );

  const handleRemove = useCallback((id: string) => {
    setFiles((prev) => {
      const item = prev.find((f) => f.id === id);
      if (item?.previewUrl) URL.revokeObjectURL(item.previewUrl);
      return prev.filter((f) => f.id !== id);
    });
  }, []);

  const handleClearAll = useCallback(() => {
    setFiles((prev) => {
      prev.forEach((f) => {
        if (f.previewUrl) URL.revokeObjectURL(f.previewUrl);
      });
      return [];
    });
  }, []);

  const patchFile = useCallback((id: string, patch: Partial<FileItem>) => {
    setFiles((prev) => prev.map((f) => (f.id === id ? { ...f, ...patch } : f)));
  }, []);

  // ── Conversion ──────────────────────────────────────────────────────────────

  const handleConvertAll = useCallback(async () => {
    const pending = files.filter(
      (f) => f.status === "pending" || f.status === "error",
    );
    if (pending.length === 0) return;

    // Ensure FFmpeg is ready if any file needs it
    let ff = ffmpeg;
    const outCat = FORMAT_INFO[settings.format].category;
    const needsFFmpeg =
      outCat !== "image" ||
      pending.some(
        (f) =>
          f.isVideo ||
          f.isAudio ||
          (f.forcedInputFormat !== "auto" &&
            INPUT_FORMAT_INFO[f.forcedInputFormat].engine === "ffmpeg"),
      );
    if (needsFFmpeg && !ff) {
      ff = await loadFFmpeg();
    }

    setConverting(true);

    for (const item of pending) {
      patchFile(item.id, {
        status: "converting",
        error: undefined,
        progress: undefined,
      });
      try {
        const { blobs, names } = await convert(
          item,
          settings,
          wasm,
          ff,
          (id, progress) => patchFile(id, { progress }),
        );
        patchFile(item.id, {
          status: "done",
          output: blobs[0],
          outputName: names[0],
          progress: undefined,
        });
        // Auto-download extra PDF pages (page 2+)
        for (let i = 1; i < blobs.length; i++) {
          downloadBlob(blobs[i], names[i]);
        }
      } catch (e) {
        const msg = e instanceof Error ? e.message : t("errorConversion");
        patchFile(item.id, {
          status: "error",
          error: msg,
          progress: undefined,
        });
      }
    }

    setConverting(false);
  }, [files, settings, wasm, ffmpeg, loadFFmpeg, convert, patchFile, t]);

  const handleDownload = useCallback(
    (id: string) => {
      const item = files.find((f) => f.id === id);
      if (item?.output && item.outputName) {
        downloadBlob(item.output, item.outputName);
      }
    },
    [files],
  );

  const handleDownloadAll = useCallback(async () => {
    const done = files.filter((f) => f.status === "done" && f.output);
    if (done.length === 0 || !wasm) return;

    const names: string[] = [];
    const dataArrays: Uint8Array[] = [];

    for (const item of done) {
      names.push(
        item.outputName ??
          `${item.file.name}.${FORMAT_INFO[settings.format].ext}`,
      );
      const buf = await item.output!.arrayBuffer();
      dataArrays.push(new Uint8Array(buf));
    }

    const zipBytes = wasm.create_zip(names, dataArrays);
    const blob = new Blob([zipBytes.slice().buffer], {
      type: "application/zip",
    });
    downloadBlob(blob, "krnl-convert-output.zip");
  }, [files, settings.format, wasm]);

  const patchSettings = useCallback((patch: Partial<ConvertSettings>) => {
    setSettings((s) => {
      const next = { ...s, ...patch };
      // When global input format override changes, apply to all pending files
      if (
        patch.inputFormatOverride !== undefined &&
        patch.inputFormatOverride !== s.inputFormatOverride
      ) {
        setFiles((prev) =>
          prev.map((f) =>
            f.status === "pending"
              ? { ...f, forcedInputFormat: patch.inputFormatOverride! }
              : f,
          ),
        );
      }
      return next;
    });
  }, []);

  const doneCount = files.filter((f) => f.status === "done").length;

  // ── Render ──────────────────────────────────────────────────────────────────

  return (
    <div className={styles.shell}>
      <Header theme={theme} onToggleTheme={onToggleTheme} />

      <main className={styles.main}>
        <div className={styles.container}>
          <Text className={styles.tagline}>{t("tagline")}</Text>

          {/* Drop zone */}
          <DropZone onFiles={handleFiles} />

          {/* Settings row */}
          <div className={styles.settingsRow}>
            <div className={styles.formatFlex}>
              <InputFormatSelector
                value={settings.inputFormatOverride}
                onChange={(f) => patchSettings({ inputFormatOverride: f })}
              />
            </div>
            <div className={styles.formatFlex}>
              <FormatSelector
                value={settings.format}
                onChange={(f) => patchSettings({ format: f })}
              />
            </div>
          </div>

          {/* Advanced options */}
          <AdvancedOptions
            settings={settings}
            onChange={patchSettings}
            hasPdf={hasPdf}
            hasSvg={hasSvg}
          />

          {/* File list */}
          <FileList
            items={files}
            outputFormat={settings.format}
            onRemove={handleRemove}
            onDownload={handleDownload}
            onClearAll={handleClearAll}
            onPatchFile={patchFile}
          />

          {/* Action bar */}
          {files.length > 0 && (
            <div className={styles.actionBar}>
              <Button
                appearance="primary"
                icon={
                  converting ? <Spinner size="tiny" /> : <ArrowSync20Filled />
                }
                onClick={handleConvertAll}
                disabled={converting}
              >
                {converting ? t("statusConverting") : t("convertAll")}
              </Button>

              {doneCount > 0 && (
                <Button
                  appearance="secondary"
                  icon={<ArrowDownload20Regular />}
                  onClick={handleDownloadAll}
                >
                  {t("downloadAll")}
                </Button>
              )}
            </div>
          )}

          {/* Privacy note */}
          <div className={styles.privacyBadge}>
            <Text>{t("privacy")}</Text>
          </div>
        </div>
      </main>

      <footer className={styles.footer}>
        KRNL Convert — WebAssembly-powered · Licensed under GPL v3 ·{" "}
        <Link
          href="https://github.com/ntkrnl64/krnlconvert"
          target="_blank"
          rel="noopener noreferrer"
        >
          GitHub
        </Link>{" "}
        · Copyright (c) {new Date().getFullYear()} NtKrnl64 and project
        contributors
      </footer>

      <div className={styles.engineStatus}>
        {wasmLoading && (
          <MessageBar intent="info" className={styles.statusMessageBar}>
            <MessageBarBody>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: tokens.spacingHorizontalS,
                }}
              >
                <Spinner size="tiny" />
                <span>{t("wasmLoading")}</span>
              </div>
            </MessageBarBody>
          </MessageBar>
        )}
        {wasmError && (
          <MessageBar intent="error" className={styles.statusMessageBar}>
            <MessageBarBody>{wasmError}</MessageBarBody>
          </MessageBar>
        )}
        {ffmpegStatus === "loading" && (
          <MessageBar intent="info" className={styles.statusMessageBar}>
            <MessageBarBody>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: tokens.spacingHorizontalS,
                }}
              >
                <Spinner size="tiny" />
                <span>
                  {t("ffmpegLoading")} — {t("ffmpegLoadingHint")}
                </span>
              </div>
            </MessageBarBody>
          </MessageBar>
        )}
        {ffmpegError && (
          <MessageBar intent="error" className={styles.statusMessageBar}>
            <MessageBarBody>
              {t("ffmpegError")}: {ffmpegError}
            </MessageBarBody>
          </MessageBar>
        )}
      </div>

      <Toaster toasterId={toasterId} position="top-end" />
    </div>
  );
}
