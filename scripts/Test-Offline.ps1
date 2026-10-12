$ErrorActionPreference = 'Stop'
Push-Location (Split-Path $PSScriptRoot -Parent)
try {
    # Reject inherited live approval instead of silently mixing test modes.
    if ($env:PHVR_LIVE_TESTS -or $env:PHVR_LIVE_APPROVAL) {
        throw 'Clear PHVR_LIVE_TESTS and PHVR_LIVE_APPROVAL before offline QA.'
    }
    & flutter test --no-pub --exclude-tags=live_backend --concurrency=2 --reporter expanded
    if ($LASTEXITCODE -ne 0) { throw "Offline Flutter tests failed ($LASTEXITCODE)." }
} finally {
    Pop-Location
}
