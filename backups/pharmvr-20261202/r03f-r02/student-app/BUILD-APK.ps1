param([switch]$Prepare)
$ErrorActionPreference = 'Stop'
$source = Join-Path $PSScriptRoot 'android-source'
$root = Split-Path -Parent $PSScriptRoot
$pin = Get-Content -Raw -LiteralPath (Join-Path $root 'release/R03F-R02-MANIFEST.json') | ConvertFrom-Json
$files = Get-Content -Raw -LiteralPath (Join-Path $root 'release/RUNTIME-FILES.json') | ConvertFrom-Json
$review = Join-Path $source 'android/app/src/debug/assets/rnd-review'
if (($files.PSObject.Properties | Measure-Object).Count -ne $pin.runtime_files) {throw 'Katalog aset belum lengkap'}
foreach ($f in $files.PSObject.Properties) {
    $path = Join-Path $review $f.Name
    if (!(Test-Path -LiteralPath $path -PathType Leaf) -or (Get-FileHash -LiteralPath $path).Hash.ToLowerInvariant() -ne $f.Value.sha256) {throw "Aset berbeda: $($f.Name)"}
}
$settings = @('PHVR_RND_PILOT_READBACK_UI=true','PHVR_STUDENT_RND_OBE_DRAFT_ENABLED=true','ANDROID_ENV=staging','ANDROID_API_BASE_URL=https://api-staging.pharmvr.cloud/api/v1','ANDROID_XR_BASE_URL=https://xr-staging.pharmvr.cloud','PHVR_RND_RELEASE_ANDROID_ENTRY=true','PHVR_BUNDLED_RND_REVIEW=true')
$flags = ($settings | ForEach-Object { [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($_)) }) -join ','
$cache = 'E:/Flutter/pharmvrpro/.artifacts/PHVR-ACCOUNT-ROLES-R01/agent-b/android-profile-r02/gradle-user-home'
$gradle = Join-Path $cache 'wrapper/dists/gradle-8.11-all/d8646bxn4fyrpftct23iupfv0/gradle-8.11/bin/gradle.bat'
$props = @('sdk.dir=C:/Users/farha/AppData/Local/Android/Sdk','flutter.sdk=E:/Project IT/flutter','flutter.buildMode=debug','flutter.versionName=1.0.2-r03f02','flutter.versionCode=15')
[IO.File]::WriteAllLines((Join-Path $source 'android/local.properties'), $props)
Push-Location -LiteralPath (Join-Path $source 'android')
try {
    $task = if($Prepare){':app:compileDebugKotlin'}else{':app:assembleDebug'}
    & $gradle --gradle-user-home $cache --offline --no-daemon --max-workers=2 $task '-Ptarget=lib/main.dart' '-Ptarget-platform=android-arm64,android-x64' "-Pdart-defines=$flags" '-Pbuild-number=15' '-Pbuild-name=1.0.2-r03f02'
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
    if(!$Prepare) {Copy-Item -LiteralPath (Join-Path $source 'build/app/outputs/apk/debug/app-debug.apk') -Destination (Join-Path $PSScriptRoot 'PharmVR-Student-R03-F-R02-review.apk')}
} finally { Pop-Location }

