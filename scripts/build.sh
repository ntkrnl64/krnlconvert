#!/usr/bin/env bash
#
# One-click build script for KRNL Convert (Bash/Zsh)
#
# Usage:
#   ./scripts/build.sh
#   ./scripts/build.sh --dev
#   ./scripts/build.sh --skip-checks

set -euo pipefail

# ── Args ──────────────────────────────────────────────────────────────────────

DEV=false
SKIP_CHECKS=false

for arg in "$@"; do
  case "$arg" in
    --dev) DEV=true ;;
    --skip-checks) SKIP_CHECKS=true ;;
    *)
      echo "Unknown argument: $arg"
      exit 1
      ;;
  esac
done

# ── Helpers ───────────────────────────────────────────────────────────────────

step() {
  echo -e "\n==> $1"
}

ok() {
  echo -e "  [OK]  $1"
}

warn() {
  echo -e "  [!!]  $1"
}

fail() {
  echo -e "  [ERR] $1" >&2
  exit 1
}

has_cmd() {
  command -v "$1" >/dev/null 2>&1
}

run_step() {
  echo "  >  $1"
  shift
  "$@"
}

# ── Resolve repo root ─────────────────────────────────────────────────────────

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
WASM_DIR="$REPO_ROOT/wasm"
FRONT_DIR="$REPO_ROOT/frontend"
WASM_OUT_DIR="$FRONT_DIR/src/wasm/pkg"

echo
echo "  KRNL Convert — build script"
echo "  Repo: $REPO_ROOT"
echo

# ── Prerequisite checks ───────────────────────────────────────────────────────

if [[ "$SKIP_CHECKS" == false ]]; then
  step "Checking prerequisites"

  # ── Rust / cargo ────────────────────────────────────────────────────────────
  if has_cmd cargo; then
    ok "cargo   $(cargo --version)"
  else
    warn "cargo not found. Installing Rust via rustup..."
    if ! has_cmd rustup; then
      curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh -s -- -y
    fi
    export PATH="$HOME/.cargo/bin:$PATH"
    has_cmd cargo || fail "cargo still not found. Open a new shell and re-run."
    ok "cargo installed"
  fi

  # ── wasm-pack ───────────────────────────────────────────────────────────────
  if has_cmd wasm-pack; then
    ok "wasm-pack $(wasm-pack --version)"
  else
    warn "wasm-pack not found. Installing via cargo..."
    run_step "cargo install wasm-pack" cargo install wasm-pack
    has_cmd wasm-pack || fail "wasm-pack still not found after install."
    ok "wasm-pack installed"
  fi

  # ── bun ────────────────────────────────────────────────────────────────────
  if has_cmd bun; then
    ok "bun     $(bun --version)"
  else
    warn "bun not found. Installing..."
    curl -fsSL https://bun.sh/install | bash
    export PATH="$HOME/.bun/bin:$PATH"
    has_cmd bun || fail "bun still not found. Install from https://bun.sh and re-run."
    ok "bun installed"
  fi
fi

# ── Build WASM core ───────────────────────────────────────────────────────────

step "Building WASM core (Rust)"
(
  cd "$WASM_DIR"
  run_step "wasm-pack build" \
    wasm-pack build --target web --out-dir "$WASM_OUT_DIR"
)
ok "WASM core built → $WASM_OUT_DIR"

# ── Install JS dependencies ───────────────────────────────────────────────────

step "Installing JS dependencies"
(
  cd "$FRONT_DIR"
  run_step "bun install" bun install
)
ok "Dependencies installed"

# ── Build or Dev ──────────────────────────────────────────────────────────────

cd "$FRONT_DIR"

if [[ "$DEV" == true ]]; then
  step "Starting Vite dev server (Ctrl+C to stop)"
  bun run dev
else
  step "Building frontend (production)"
  run_step "bun run build" bun run build
  DIST_DIR="$FRONT_DIR/dist"
  ok "Done!  Output: $DIST_DIR"
  echo
  echo "  To preview: cd frontend && bun run preview"
  echo "  To develop: ./scripts/build.sh --dev"
fi
