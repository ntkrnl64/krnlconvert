#!/usr/bin/env python3
"""
One-click build script for KRNL Convert.

Usage:
    python scripts/build.py            # full production build -> frontend/dist/
    python scripts/build.py --dev      # build WASM + deps, then start Vite
    python scripts/build.py --skip-checks  # skip tool prerequisite checks
"""

from __future__ import annotations

import argparse
import os
import platform
import shutil
import subprocess
import sys
import textwrap
import urllib.request
from pathlib import Path

# ── Colour helpers ────────────────────────────────────────────────────────────

IS_TTY = sys.stdout.isatty()

def _c(code: str, text: str) -> str:
    return f"\033[{code}m{text}\033[0m" if IS_TTY else text

def cyan(t: str)   -> str: return _c("36", t)
def green(t: str)  -> str: return _c("32", t)
def yellow(t: str) -> str: return _c("33", t)
def red(t: str)    -> str: return _c("31", t)
def grey(t: str)   -> str: return _c("90", t)
def bold(t: str)   -> str: return _c("1",  t)

def step(msg: str) -> None:
    print(f"\n{cyan('==>')} {bold(msg)}")

def ok(msg: str)   -> None: print(f"  {green('[OK] ')} {msg}")
def warn(msg: str) -> None: print(f"  {yellow('[!! ]')} {msg}")
def fail(msg: str) -> None: print(f"  {red('[ERR]')} {msg}")

# ── Subprocess helpers ────────────────────────────────────────────────────────

ON_WINDOWS = platform.system() == "Windows"

def run(
    *args: str,
    cwd: Path | None = None,
    env: dict[str, str] | None = None,
    check: bool = True,
) -> subprocess.CompletedProcess[str]:
    full_env = {**os.environ, **(env or {})}
    print(f"  {grey('$ ' + ' '.join(args))}")
    result = subprocess.run(
        list(args),
        cwd=cwd,
        env=full_env,
        check=check,
    )
    return result

def which(cmd: str) -> str | None:
    return shutil.which(cmd)

def require(cmd: str) -> str:
    path = which(cmd)
    if not path:
        fail(f"`{cmd}` not found on PATH")
        sys.exit(1)
    return path

def version_of(cmd: str) -> str:
    try:
        r = subprocess.run(
            [cmd, "--version"],
            capture_output=True, text=True, check=False,
        )
        return (r.stdout or r.stderr).strip().splitlines()[0]
    except Exception:
        return "?"

# ── Paths ─────────────────────────────────────────────────────────────────────

SCRIPT_DIR  = Path(__file__).resolve().parent
REPO_ROOT   = SCRIPT_DIR.parent
WASM_DIR    = REPO_ROOT / "wasm"
FRONT_DIR   = REPO_ROOT / "frontend"
WASM_OUT    = FRONT_DIR / "src" / "wasm" / "pkg"

# ── Prerequisite checks ───────────────────────────────────────────────────────

def ensure_cargo(cargo_bin: Path) -> None:
    """Install Rust via rustup if cargo is not on PATH."""
    if which("cargo"):
        ok(f"cargo   {version_of('cargo')}")
        return

    warn("cargo not found — installing Rust via rustup…")

    if ON_WINDOWS:
        rustup_exe = Path(os.environ.get("TEMP", "/tmp")) / "rustup-init.exe"
        url = "https://win.rustup.rs/x86_64"
        print(f"  {grey(f'Downloading {url} …')}")
        urllib.request.urlretrieve(url, rustup_exe)
        run(str(rustup_exe), "-y", "--no-modify-path")
    else:
        # Use the rustup shell installer
        sh_script = Path("/tmp/rustup.sh")
        urllib.request.urlretrieve("https://sh.rustup.rs", sh_script)
        run("sh", str(sh_script), "-y", "--no-modify-path")

    # Add cargo/bin to PATH for this process
    os.environ["PATH"] = str(cargo_bin) + os.pathsep + os.environ["PATH"]

    if not which("cargo"):
        fail("cargo still not found after install. Open a new shell and re-run.")
        sys.exit(1)
    ok("cargo installed")


def ensure_wasm_pack() -> None:
    if which("wasm-pack"):
        ok(f"wasm-pack {version_of('wasm-pack')}")
        return
    warn("wasm-pack not found — installing via cargo…")
    run("cargo", "install", "wasm-pack")
    if not which("wasm-pack"):
        fail("wasm-pack still not found after install.")
        sys.exit(1)
    ok("wasm-pack installed")


def ensure_node() -> None:
    if which("node"):
        ok(f"node    {version_of('node')}")
        return
    fail("Node.js not found. Install from https://nodejs.org and re-run.")
    sys.exit(1)


def ensure_pnpm() -> None:
    if which("pnpm"):
        ok(f"pnpm    {version_of('pnpm')}")
        return
    warn("pnpm not found — installing via npm…")
    run("npm", "install", "-g", "pnpm")
    if not which("pnpm"):
        fail("pnpm still not found. Try: npm i -g pnpm")
        sys.exit(1)
    ok("pnpm installed")


def check_prerequisites() -> None:
    step("Checking prerequisites")
    cargo_bin = Path.home() / ".cargo" / "bin"
    ensure_cargo(cargo_bin)
    ensure_wasm_pack()
    ensure_node()
    ensure_pnpm()

# ── Build steps ───────────────────────────────────────────────────────────────

def build_wasm() -> None:
    step("Building WASM core (Rust)")
    run(
        "wasm-pack", "build",
        "--target", "web",
        "--out-dir", str(WASM_OUT),
        cwd=WASM_DIR,
    )
    ok(f"WASM core built → {WASM_OUT}")


def install_deps() -> None:
    step("Installing JS dependencies")
    run("pnpm", "install", "--no-frozen-lockfile", cwd=FRONT_DIR)
    ok("Dependencies installed")


def build_frontend() -> None:
    step("Building frontend (production)")
    run("pnpm", "build", cwd=FRONT_DIR)
    dist = FRONT_DIR / "dist"
    ok(f"Done!  Output: {dist}")
    print(f"\n  {grey('To preview:  cd frontend && pnpm preview')}")
    print(f"  {grey('To develop:  python scripts/build.py --dev')}")


def start_dev() -> None:
    step("Starting Vite dev server  (Ctrl+C to stop)")
    require("pnpm")
    # subprocess.run keeps the process alive and forwards Ctrl+C correctly
    # on both Windows and Unix.
    subprocess.run(
        ["pnpm", "dev"],
        cwd=FRONT_DIR,
        check=False,  # user may Ctrl+C; non-zero exit is fine
    )


# ── Entry point ───────────────────────────────────────────────────────────────

def main() -> None:
    parser = argparse.ArgumentParser(
        description=textwrap.dedent(__doc__ or ""),
        formatter_class=argparse.RawDescriptionHelpFormatter,
    )
    parser.add_argument(
        "--dev", action="store_true",
        help="Build WASM + install deps, then start the Vite dev server",
    )
    parser.add_argument(
        "--skip-checks", action="store_true",
        help="Skip prerequisite installation checks",
    )
    args = parser.parse_args()

    print(f"\n  {bold('KRNL Convert')} — build script")
    print(f"  {grey(f'Repo: {REPO_ROOT}')}\n")

    if not args.skip_checks:
        check_prerequisites()

    build_wasm()
    install_deps()

    if args.dev:
        start_dev()
    else:
        build_frontend()


if __name__ == "__main__":
    main()
