<#
.SYNOPSIS
    One-click build script for KRNL Convert.

.DESCRIPTION
    Checks prerequisites, installs missing tools, builds the Rust WASM core
    with wasm-pack, installs JS dependencies, then either starts the Vite dev
    server or produces a production bundle in frontend/dist/.

.PARAMETER Dev
    Start the Vite dev server instead of doing a production build.

.PARAMETER SkipChecks
    Skip the prerequisite installation checks (faster if tools are known-good).

.EXAMPLE
    .\scripts\build.ps1
    .\scripts\build.ps1 --dev
    .\scripts\build.ps1 --skip-checks
#>

param(
    [switch]$Dev,
    [switch]$SkipChecks
)

$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest

# ── Helpers ───────────────────────────────────────────────────────────────────

function Write-Step([string]$msg) {
    Write-Host "`n==> $msg" -ForegroundColor Cyan
}

function Write-Ok([string]$msg) {
    Write-Host "  [OK]  $msg" -ForegroundColor Green
}

function Write-Warn([string]$msg) {
    Write-Host "  [!!]  $msg" -ForegroundColor Yellow
}

function Write-Fail([string]$msg) {
    Write-Host "  [ERR] $msg" -ForegroundColor Red
}

function Test-Command([string]$cmd) {
    return $null -ne (Get-Command $cmd -ErrorAction SilentlyContinue)
}

function Invoke-Step([string]$description, [scriptblock]$block) {
    Write-Host "  >  $description" -ForegroundColor DarkGray
    & $block
    if ($LASTEXITCODE -and $LASTEXITCODE -ne 0) {
        Write-Fail "Step failed with exit code $LASTEXITCODE"
        exit $LASTEXITCODE
    }
}

# ── Resolve repo root ─────────────────────────────────────────────────────────

$scriptDir  = Split-Path -Parent $MyInvocation.MyCommand.Path
$repoRoot   = Split-Path -Parent $scriptDir
$wasmDir    = Join-Path $repoRoot 'wasm'
$frontDir   = Join-Path $repoRoot 'frontend'
$wasmOutDir = Join-Path $frontDir 'src\wasm\pkg'

Write-Host ""
Write-Host "  KRNL Convert — build script" -ForegroundColor White
Write-Host "  Repo: $repoRoot" -ForegroundColor DarkGray
Write-Host ""

# ── Prerequisite checks ───────────────────────────────────────────────────────

if (-not $SkipChecks) {
    Write-Step "Checking prerequisites"

    # ── Rust / cargo ──────────────────────────────────────────────────────────
    if (Test-Command 'cargo') {
        $cargoVersion = (cargo --version 2>&1)
        Write-Ok "cargo   $cargoVersion"
    } else {
        Write-Warn "cargo not found. Attempting to install Rust via rustup..."
        if (Test-Command 'rustup-init') {
            Invoke-Step "rustup-init" { rustup-init -y --no-modify-path }
        } else {
            # Download rustup-init.exe
            $rustupUrl  = 'https://win.rustup.rs/x86_64'
            $rustupExe  = Join-Path $env:TEMP 'rustup-init.exe'
            Write-Host "  Downloading rustup-init.exe..." -ForegroundColor DarkGray
            Invoke-WebRequest -Uri $rustupUrl -OutFile $rustupExe -UseBasicParsing
            Invoke-Step "rustup-init.exe" { & $rustupExe -y --no-modify-path }
        }
        # Refresh PATH
        $env:PATH += ";$env:USERPROFILE\.cargo\bin"
        if (-not (Test-Command 'cargo')) {
            Write-Fail "cargo still not found after install. Open a new shell and re-run."
            exit 1
        }
        Write-Ok "cargo installed"
    }

    # ── wasm-pack ─────────────────────────────────────────────────────────────
    if (Test-Command 'wasm-pack') {
        $wpVersion = (wasm-pack --version 2>&1)
        Write-Ok "wasm-pack $wpVersion"
    } else {
        Write-Warn "wasm-pack not found. Installing via cargo..."
        Invoke-Step "cargo install wasm-pack" { cargo install wasm-pack }
        if (-not (Test-Command 'wasm-pack')) {
            Write-Fail "wasm-pack still not found after install."
            exit 1
        }
        Write-Ok "wasm-pack installed"
    }

    # ── Node.js ───────────────────────────────────────────────────────────────
    if (Test-Command 'node') {
        $nodeVersion = (node --version 2>&1)
        Write-Ok "node    $nodeVersion"
    } else {
        Write-Fail "Node.js not found. Install it from https://nodejs.org and re-run."
        exit 1
    }

    # ── pnpm ─────────────────────────────────────────────────────────────────
    if (Test-Command 'pnpm') {
        $pnpmVersion = (pnpm --version 2>&1)
        Write-Ok "pnpm    $pnpmVersion"
    } else {
        Write-Warn "pnpm not found. Installing via npm..."
        Invoke-Step "npm install -g pnpm" { npm install -g pnpm }
        if (-not (Test-Command 'pnpm')) {
            Write-Fail "pnpm still not found. Try: npm i -g pnpm"
            exit 1
        }
        Write-Ok "pnpm installed"
    }
}

# ── Build WASM core ───────────────────────────────────────────────────────────

Write-Step "Building WASM core (Rust)"
Push-Location $wasmDir
try {
    Invoke-Step "wasm-pack build" {
        wasm-pack build --target web --out-dir $wasmOutDir
    }
} finally {
    Pop-Location
}
Write-Ok "WASM core built → $wasmOutDir"

# ── Install JS dependencies ───────────────────────────────────────────────────

Write-Step "Installing JS dependencies"
Push-Location $frontDir
try {
    Invoke-Step "pnpm install" {
        pnpm install --no-frozen-lockfile
    }
} finally {
    Pop-Location
}
Write-Ok "Dependencies installed"

# ── Build or Dev ──────────────────────────────────────────────────────────────

Push-Location $frontDir
try {
    if ($Dev) {
        Write-Step "Starting Vite dev server  (Ctrl+C to stop)"
        pnpm dev
    } else {
        Write-Step "Building frontend (production)"
        Invoke-Step "pnpm build" { pnpm build }
        $distDir = Join-Path $frontDir 'dist'
        Write-Ok "Done!  Output: $distDir"
        Write-Host ""
        Write-Host "  To preview: cd frontend && pnpm preview" -ForegroundColor DarkGray
        Write-Host "  To develop: .\scripts\build.ps1 --dev" -ForegroundColor DarkGray
    }
} finally {
    Pop-Location
}
