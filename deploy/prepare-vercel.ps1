param(
    [Parameter(Mandatory)][string]$ReleaseZip,
    [Parameter(Mandatory)][uri]$ApiOrigin,
    [Parameter(Mandatory)][string]$OutputFile
)
$ErrorActionPreference = 'Stop'
if (!$ApiOrigin.IsAbsoluteUri -or $ApiOrigin.Scheme -ne 'https' -or $ApiOrigin.UserInfo -or
    $ApiOrigin.AbsolutePath -ne '/' -or $ApiOrigin.Query -or $ApiOrigin.Fragment) {
    throw 'Supply the HTTPS API origin without a path, credentials, query or fragment.'
}
$upstream = $ApiOrigin.GetLeftPart([UriPartial]::Authority)
$routes = @(
    @{src='/api'; dest="$upstream/api"}
    @{src='/api/(.*)'; dest=($upstream + '/api/$1')}
    @{src='/assets/(.*)'; headers=@{'Cache-Control'='public, max-age=31536000, immutable'}; continue=$true}
    @{src='/site-config\.js'; headers=@{'Cache-Control'='no-store'}; continue=$true}
    @{handle='filesystem'}
    @{src='/assets/(.*)'; status=404}
    @{src='/(.*)'; dest='/index.html'; headers=@{'Cache-Control'='no-cache'}}
)
$config = @{version=3; routes=$routes} | ConvertTo-Json -Depth 6
Add-Type -AssemblyName System.IO.Compression.FileSystem
$outputPath = [IO.Path]::GetFullPath($OutputFile)
$scratch = Join-Path ([IO.Path]::GetDirectoryName($outputPath)) ('dinora-vercel-' + [guid]::NewGuid() + '.tmp')
$inputZip = [IO.Compression.ZipFile]::OpenRead((Resolve-Path -LiteralPath $ReleaseZip).Path)
try {
    $outputZip = [IO.Compression.ZipFile]::Open($scratch, [IO.Compression.ZipArchiveMode]::Create)
    try {
        foreach ($site in 'storefront','admin') {
            foreach ($required in 'index.html','site-config.js') {
                if (!$inputZip.GetEntry("$site/$required")) { throw "Missing $site/$required" }
            }
            foreach ($entry in $inputZip.Entries) {
                if (!$entry.FullName.StartsWith("$site/") -or !$entry.Name) { continue }
                $relative = $entry.FullName.Substring($site.Length + 1)
                if ($relative -notmatch '^(index\.html|site-config\.js|favicon\.png|vite\.svg|assets/[A-Za-z0-9_.-]+)$') { throw "Unexpected public file $relative" }
                $dest = $outputZip.CreateEntry("$site/.vercel/output/static/$relative")
                $source = $entry.Open()
                $stream = $dest.Open()
                try { $source.CopyTo($stream) } finally { $stream.Dispose(); $source.Dispose() }
            }
            $writer = [IO.StreamWriter]::new($outputZip.CreateEntry("$site/.vercel/output/config.json").Open())
            try { $writer.Write($config) } finally { $writer.Dispose() }
        }
        [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($outputZip, (Join-Path $PSScriptRoot 'VERCEL.md'), 'VERCEL.md') | Out-Null
    } finally { $outputZip.Dispose() }
    [IO.File]::Move($scratch, $outputPath)
    Write-Output $outputPath
} finally {
    $inputZip.Dispose()
    if ([IO.File]::Exists($scratch)) { [IO.File]::Delete($scratch) }
}
