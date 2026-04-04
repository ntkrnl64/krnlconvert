import { useEffect, useState } from "react";
import type { ConvertOptions } from "../wasm/types";

// ── Type stubs to keep TS happy before wasm-pack has run ─────────────────────

export interface WasmExports {
  convert_image(
    data: Uint8Array,
    format: string,
    opts: ConvertOptions,
  ): Uint8Array;
  convert_svg(
    data: Uint8Array,
    format: string,
    opts: ConvertOptions,
  ): Uint8Array;
  get_image_info(data: Uint8Array): string;
  create_zip(names: string[], data_arrays: Uint8Array[]): Uint8Array;
  ConvertOptions: new () => ConvertOptions;
}

// Module-level singleton so we only initialise once per page load.
let _cached: WasmExports | null = null;
let _initPromise: Promise<WasmExports> | null = null;

async function loadWasmModule(): Promise<WasmExports> {
  if (_cached) return _cached;
  if (_initPromise) return _initPromise;

  _initPromise = (async () => {
    // Stub lives at src/wasm/pkg/krnl_convert_core.js and is overwritten by
    // `pnpm build:wasm`. If you see an error here, run that command first.
    const mod = await import("../wasm/pkg/krnl_convert_core.js");
    await mod.default(); // wasm-bindgen init()
    _cached = mod as unknown as WasmExports;
    return _cached;
  })();

  return _initPromise;
}

// ── Hook ─────────────────────────────────────────────────────────────────────

interface WasmState {
  wasm: WasmExports | null;
  loading: boolean;
  error: string | null;
}

export function useWasm(): WasmState {
  const [state, setState] = useState<WasmState>({
    wasm: _cached,
    loading: !_cached,
    error: null,
  });

  useEffect(() => {
    if (_cached) return;

    loadWasmModule()
      .then((m) => setState({ wasm: m, loading: false, error: null }))
      .catch((e: unknown) => {
        const msg =
          e instanceof Error
            ? e.message
            : "Unknown error loading WASM. Run `pnpm build:wasm` first.";
        setState({ wasm: null, loading: false, error: msg });
      });
  }, []);

  return state;
}
