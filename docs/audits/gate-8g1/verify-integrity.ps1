$ErrorActionPreference = 'Stop'
$projectRoot = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '../../..')).Path
$baseline = Get-Content -Raw -LiteralPath (Join-Path $PSScriptRoot 'integrity-baseline.json') | ConvertFrom-Json
$mismatches = @()
foreach ($record in $baseline.files) {
    $target = Join-Path $projectRoot $record.path
    if (!(Test-Path -LiteralPath $target)) {
        $mismatches += $record.path
    } elseif ((Get-FileHash -LiteralPath $target -Algorithm SHA256).Hash.ToLower() -ne $record.sha256) {
        $mismatches += $record.path
    }
}
$captures = @($baseline.files | Where-Object { $_.category -eq 'preexisting-capture' })
$protected = @($baseline.files | Where-Object { $_.category -eq 'protected' })
Write-Output "BASE_HEAD=$($baseline.baseHead)"
Write-Output "PREEXISTING_CAPTURES=$($captures.Count)"
Write-Output "PROTECTED_FILES=$($protected.Count)"
Write-Output "MISMATCHES=$($mismatches.Count)"
if ($mismatches.Count -gt 0 -or $captures.Count -ne 20) {
    $mismatches | Write-Output
    exit 1
}
Write-Output 'PREEXISTING_CAPTURES_INTEGRITY=PASS'
Write-Output 'MASTER_REFERENCE_INTEGRITY=PASS'
Write-Output 'GATE_8D_AND_PROTECTED_SOURCE_INTEGRITY=PASS'
