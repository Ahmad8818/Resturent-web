param([string]$OutputFile)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
if (!$OutputFile) { $OutputFile = Join-Path $root 'releases/dinora-release.zip' }
$OutputFile = [IO.Path]::GetFullPath($OutputFile)
if (Test-Path -LiteralPath $OutputFile) { throw 'Choose a new output filename for this build.' }
$scratch = Join-Path ([IO.Path]::GetTempPath()) ('dinora-build-' + [guid]::NewGuid())
$bundle = Join-Path $scratch 'bundle'
$emptyEnv = Join-Path $scratch 'empty-env'
$api = Join-Path $bundle 'server'
New-Item -ItemType Directory -Path $api, $emptyEnv | Out-Null
try {
    Push-Location -LiteralPath (Join-Path $root 'server')
    try {
        node node_modules/typescript/bin/tsc -p tsconfig.release.json --outDir (Join-Path $api 'dist')
        if ($LASTEXITCODE) { throw 'API compilation failed.' }
        Copy-Item -LiteralPath 'package.json','package-lock.json' -Destination $api
        $scripts = Join-Path $api 'scripts'
        New-Item -ItemType Directory -Path $scripts | Out-Null
        Copy-Item -LiteralPath 'scripts/fix-jwks-esm.cjs' -Destination $scripts
        Copy-Item -LiteralPath '.env.example' -Destination (Join-Path $api 'server.env.example')
    } finally { Pop-Location }
    foreach ($project in 'client','admin') {
        $site = if ($project -eq 'client') { 'storefront' } else { 'admin' }
        $target = Join-Path $bundle $site
        Push-Location -LiteralPath (Join-Path $root $project)
        try {
            if ($project -eq 'client') { node node_modules/typescript/bin/tsc -b }
            else { node node_modules/typescript/bin/tsc --noEmit }
            if ($LASTEXITCODE) { throw "$site type check failed." }
            @'
import { build } from 'vite';
for (const key of Object.keys(process.env)) {
    if (key.toUpperCase().startsWith('VITE_')) delete process.env[key];
}
process.env.NODE_ENV = 'production';
await build({ envDir: process.argv[2], build: { outDir: process.argv[3] } });
'@ | node --input-type=module - $emptyEnv $target
            if ($LASTEXITCODE) { throw "$site build failed." }
        } finally { Pop-Location }
    }
    Copy-Item -LiteralPath (Join-Path $PSScriptRoot 'Caddyfile'),(Join-Path $PSScriptRoot 'INSTALL.md') -Destination $bundle
    New-Item -ItemType Directory -Path (Split-Path -Parent $OutputFile) -Force | Out-Null
    $archive = Join-Path $scratch 'release.zip'
    Compress-Archive -Path (Join-Path $bundle '*') -DestinationPath $archive
    [IO.File]::Move($archive, $OutputFile)
    Write-Output $OutputFile
} finally {
    $target = [IO.Path]::GetFullPath($scratch)
    if ((Split-Path -Parent $target) -eq ([IO.Path]::GetTempPath().TrimEnd('\','/')) -and
        (Split-Path -Leaf $target) -match '^dinora-build-[0-9a-f-]{36}$') {
        Remove-Item -LiteralPath $target -Recurse -Force
    }
}
