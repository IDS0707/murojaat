# build-apk.ps1
# O'zbekiston Xalq Murojaat - APK Builder
# Foydalanish: .\build-apk.ps1

param(
    [string]$Target = "both"   # "user", "admin", or "both"
)

$Root = $PSScriptRoot
$Android = Join-Path $Root "android"

function Check-Error {
    if ($LASTEXITCODE -ne 0) {
        Write-Host "XATO: Jarayon muvaffaqiyatsiz tugadi." -ForegroundColor Red
        exit 1
    }
}

function Build-APK($mode) {
    $label = if ($mode -eq "admin") { "ADMIN" } else { "USER" }
    $outDir = if ($mode -eq "admin") { "dist-admin" } else { "dist-user" }
    $flavor = $mode    # "user" or "admin"

    Write-Host ""
    Write-Host "===================================================" -ForegroundColor Cyan
    Write-Host "  $label APK build boshlandi..." -ForegroundColor Cyan
    Write-Host "===================================================" -ForegroundColor Cyan

    # 1. Vite build
    Write-Host "`n[1/4] Vite build: $mode..." -ForegroundColor Yellow
    Set-Location $Root
    npm run "build:$mode"
    Check-Error

    # 2. dist-* → dist (Capacitor webDir = "dist")
    Write-Host "[2/4] dist/$mode → dist ko'chirish..." -ForegroundColor Yellow
    if (Test-Path "$Root\dist") { Remove-Item "$Root\dist" -Recurse -Force }
    Copy-Item "$Root\$outDir" "$Root\dist" -Recurse
    Check-Error

    # 3. Capacitor sync
    Write-Host "[3/4] Capacitor sync..." -ForegroundColor Yellow
    npx cap sync android
    Check-Error

    # 4. Gradle build - debug APK (signing setup shart emas)
    Write-Host "[4/4] Gradle ${flavor}Debug APK build..." -ForegroundColor Yellow
    Set-Location $Android

    $gradleTask = "${flavor}Debug"
    .\gradlew "assemble${flavor}Debug"
    Check-Error

    # APK path
    $apkPath = "$Android\app\build\outputs\apk\$flavor\debug\app-${flavor}-debug.apk"
    $destName = "xalq-murojaat-${flavor}.apk"
    $destPath = "$Root\$destName"

    if (Test-Path $apkPath) {
        Copy-Item $apkPath $destPath -Force
        Write-Host ""
        Write-Host "  APK tayyor: $destName" -ForegroundColor Green
        Write-Host "  Manzil: $destPath" -ForegroundColor Green
    } else {
        Write-Host "  OGOHLANTIRISH: APK topilmadi ($apkPath)" -ForegroundColor Yellow
    }
}

# ── Main ──────────────────────────────────────────────────────────────────────
Write-Host ""
Write-Host "██████████████████████████████████████████████" -ForegroundColor Blue
Write-Host "  XALQ MUROJAAT APK BUILDER" -ForegroundColor White
Write-Host "  Target: $Target" -ForegroundColor White
Write-Host "██████████████████████████████████████████████" -ForegroundColor Blue

Set-Location $Root

if ($Target -eq "user" -or $Target -eq "both") {
    Build-APK "user"
}

if ($Target -eq "admin" -or $Target -eq "both") {
    Build-APK "admin"
}

Set-Location $Root

Write-Host ""
Write-Host "===================================================" -ForegroundColor Green
Write-Host "  BARCHA APK FAYLLAR TAYYOR!" -ForegroundColor Green
if ($Target -eq "both" -or $Target -eq "user")  { Write-Host "  - xalq-murojaat-user.apk" -ForegroundColor White }
if ($Target -eq "both" -or $Target -eq "admin") { Write-Host "  - xalq-murojaat-admin.apk" -ForegroundColor White }
Write-Host "===================================================" -ForegroundColor Green
