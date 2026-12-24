<#
.SYNOPSIS
  Windows PC 드라이브별 HDD 사용량 및 잔여 용량(GB)을 수집하여
  public/data/hdd-usage.json 및 Supabase(hdd_usage_snapshots)에 주별 업서트합니다.

.EXAMPLE
  .\scripts\collect-hdd-usage.ps1 -Source manual
  .\scripts\collect-hdd-usage.ps1 -Source scheduled -LocalOnly
#>
[CmdletBinding()]
param(
  [ValidateSet('scheduled', 'manual')]
  [string]$Source = 'scheduled',

  [string[]]$Drives = @(),

  [string]$HostName = $(if ($env:COMPUTERNAME) { $env:COMPUTERNAME } else { 'BHJEON-PC' }),

  [switch]$LocalOnly
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

function Get-IsoWeekKey {
  param([datetime]$Date)
  # ISO 8601 주차 계산 (Windows PowerShell 5.1 / .NET Framework 4.8 호환)
  $dayOfWeek = [int]$Date.DayOfWeek
  if ($dayOfWeek -eq 0) { $dayOfWeek = 7 }
  $thursday = $Date.AddDays(4 - $dayOfWeek)
  $isoYear = $thursday.Year
  $jan1 = Get-Date -Year $isoYear -Month 1 -Day 1
  $weekNum = [int][Math]::Floor(($thursday.DayOfYear - 1) / 7) + 1
  return ('{0}-W{1:D2}' -f $isoYear, $weekNum)
}

function Load-DotEnv {
  param([string]$Path)
  $map = @{}
  if (-not (Test-Path -LiteralPath $Path)) { return $map }
  Get-Content -LiteralPath $Path -Encoding UTF8 | ForEach-Object {
    $line = $_.Trim()
    if (-not $line -or $line.StartsWith('#')) { return }
    $idx = $line.IndexOf('=')
    if ($idx -lt 1) { return }
    $k = $line.Substring(0, $idx).Trim()
    $v = $line.Substring($idx + 1).Trim().Trim('"').Trim("'")
    $map[$k] = $v
  }
  return $map
}

$repoRoot = Split-Path -Parent $PSScriptRoot
$jsonPath = Join-Path $repoRoot 'public\data\hdd-usage.json'
$envMap = Load-DotEnv -Path (Join-Path $repoRoot '.env.local')

$now = Get-Date
$weekKey = Get-IsoWeekKey -Date $now
$recordedAt = $now.ToString('yyyy-MM-ddTHH:mm:ssK')

# Get-PSDrive -PSProvider FileSystem 기반 드라이브 수집
$psDrives = Get-PSDrive -PSProvider FileSystem | Where-Object {
  $_.Name.Length -eq 1 -and $null -ne $_.Used -and $null -ne $_.Free -and ($_.Used + $_.Free) -gt 0
}

if ($Drives.Count -gt 0) {
  $normalizedTargets = $Drives | ForEach-Object { $_.Trim().TrimEnd(':').ToUpper() }
  $psDrives = $psDrives | Where-Object { $normalizedTargets -contains $_.Name.ToUpper() }
}

$snapshots = @()
foreach ($d in $psDrives) {
  $usedGb = [Math]::Round($d.Used / 1GB, 2)
  $freeGb = [Math]::Round($d.Free / 1GB, 2)
  $totalGb = [Math]::Round(($d.Used + $d.Free) / 1GB, 2)

  $snapshots += [PSCustomObject]@{
    host_name   = $HostName
    drive       = "$($d.Name.ToUpper()):"
    total_gb    = $totalGb
    used_gb     = $usedGb
    free_gb     = $freeGb
    recorded_at = $recordedAt
    week_key    = $weekKey
    source      = $Source
  }
}

if ($snapshots.Count -eq 0) {
  Write-Warning '수집할 FileSystem 드라이브를 찾지 못했습니다.'
  exit 1
}

# 1) 로컬 public/data/hdd-usage.json 업서트 (host_name + drive + week_key 중복 제거)
$jsonDir = Split-Path -Parent $jsonPath
if (-not (Test-Path -LiteralPath $jsonDir)) {
  New-Item -ItemType Directory -Path $jsonDir -Force | Out-Null
}

$existing = @()
if (Test-Path -LiteralPath $jsonPath) {
  $rawJson = Get-Content -LiteralPath $jsonPath -Raw -Encoding UTF8
  if ($rawJson.Trim()) {
    $parsed = $rawJson | ConvertFrom-Json
    if ($parsed -is [System.Array]) {
      $existing = @($parsed)
    } elseif ($null -ne $parsed) {
      $existing = @($parsed)
    }
  }
}

$merged = [System.Collections.Generic.List[object]]::new()
foreach ($item in $existing) {
  $isDuplicate = $false
  foreach ($snap in $snapshots) {
    if ($item.host_name -eq $snap.host_name -and $item.drive -eq $snap.drive -and $item.week_key -eq $snap.week_key) {
      $isDuplicate = $true
      break
    }
  }
  if (-not $isDuplicate) {
    $merged.Add($item)
  }
}
foreach ($snap in $snapshots) {
  $merged.Add($snap)
}

$sorted = $merged | Sort-Object week_key, drive
$sorted | ConvertTo-Json -Depth 4 | Set-Content -LiteralPath $jsonPath -Encoding UTF8

Write-Host "[HDD Collector] $weekKey ($Source) - $($snapshots.Count)개 드라이브 수집 완료:" -ForegroundColor Cyan
$snapshots | Format-Table host_name, drive, total_gb, used_gb, free_gb, week_key, source -AutoSize

# 2) Supabase 업서트 (설정된 경우)
$supabaseUrl = if ($env:SUPABASE_URL) { $env:SUPABASE_URL } elseif ($env:VITE_SUPABASE_URL) { $env:VITE_SUPABASE_URL } elseif ($envMap.ContainsKey('VITE_SUPABASE_URL')) { $envMap['VITE_SUPABASE_URL'] } else { '' }
$serviceKey = if ($env:SUPABASE_SERVICE_ROLE_KEY) { $env:SUPABASE_SERVICE_ROLE_KEY } elseif ($envMap.ContainsKey('SUPABASE_SERVICE_ROLE_KEY')) { $envMap['SUPABASE_SERVICE_ROLE_KEY'] } else { '' }

if (-not $LocalOnly -and $supabaseUrl -and $serviceKey) {
  $endpoint = "$($supabaseUrl.TrimEnd('/'))/rest/v1/hdd_usage_snapshots?on_conflict=host_name,drive,week_key"
  $headers = @{
    'apikey'        = $serviceKey
    'Authorization' = "Bearer $serviceKey"
    'Content-Type'  = 'application/json'
    'Prefer'        = 'resolution=merge-duplicates,return=minimal'
  }
  $bodyJson = ConvertTo-Json -InputObject @($snapshots) -Depth 4
  Invoke-RestMethod -Uri $endpoint -Method Post -Headers $headers -Body ([System.Text.Encoding]::UTF8.GetBytes($bodyJson)) | Out-Null
  Write-Host '[HDD Collector] Supabase hdd_usage_snapshots 업서트 완료.' -ForegroundColor Green
} elseif (-not $LocalOnly) {
  Write-Host '[HDD Collector] SUPABASE_SERVICE_ROLE_KEY 미설정으로 로컬 JSON만 업데이트했습니다.' -ForegroundColor Yellow
}
