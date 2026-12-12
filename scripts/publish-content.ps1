param(
  [string]$Message = "Publish new portfolio content",
  [string]$SyncUrl = "http://127.0.0.1:3000/api/github/sync"
)

$contentRepo = Resolve-Path (Join-Path $PSScriptRoot "..\..\portfolio-content")
if (-not (Test-Path $contentRepo)) {
  Write-Error "Could not find portfolio-content repo at $contentRepo"
  exit 1
}

Push-Location $contentRepo
try {
  node -e "const fs=require('fs'),p=require('path'),f=[];function w(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){if(e.name.startsWith('.')||e.name.startsWith('_'))continue;const u=p.join(d,e.name);if(e.isDirectory())w(u);else if(/\.mdx?$/i.test(e.name)&&e.name.toLowerCase()!=='readme.md')f.push(u.split(p.sep).join('/'));}}w('.');f.sort();fs.writeFileSync('content-index.json',JSON.stringify({files:f},null,2)+'\n');"
  git add .
  $status = git status --porcelain
  if (-not $status) {
    Write-Host "No new changes in portfolio-content."
  } else {
    git commit -m $Message
    git push origin main
    Write-Host "Pushed changes to imranpathan0603/portfolio-content!"
  }
} finally {
  Pop-Location
}

try {
  $res = Invoke-RestMethod -Uri $SyncUrl -Method Post -TimeoutSec 10
  Write-Host "Triggered portfolio sync: $($res | ConvertTo-Json -Compress)"
} catch {
  Write-Host "Remote push succeeded. (Local server not running at $SyncUrl; ISR will auto-refresh in production.)"
}
