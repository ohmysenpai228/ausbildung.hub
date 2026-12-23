param(
    [int]$Port = 8787,
    [switch]$OpenBrowser
)

$ErrorActionPreference = 'Stop'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
Add-Type -AssemblyName System.Net.Http
Add-Type -AssemblyName System.Web

$RootDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$Prefix = "http://localhost:$Port/"

$HttpClient = New-Object System.Net.Http.HttpClient
$HttpClient.Timeout = [TimeSpan]::FromSeconds(12)
$HttpClient.DefaultRequestHeaders.TryAddWithoutValidation("User-Agent", "Jobsuche/2.9.2 (AusbildungHub)") | Out-Null

$BaHeaders = @{
    "X-API-Key" = "jobboerse-jobsuche"
    "Accept"    = "application/json"
}

$DetailsCache = @{}
$CitySuggestCache = @{}
$ArbeitnowCache = @{ Time = [DateTime]::MinValue; Raw = $null }

function Send-Bytes {
    param($Response, [byte[]]$Bytes, [string]$ContentType, [int]$StatusCode = 200)
    $Response.StatusCode = $StatusCode
    $Response.ContentType = $ContentType
    $Response.Headers.Add("Access-Control-Allow-Origin", "*")
    $Response.Headers.Add("Cache-Control", "no-cache")
    $Response.ContentLength64 = $Bytes.Length
    $Response.OutputStream.Write($Bytes, 0, $Bytes.Length)
    $Response.OutputStream.Close()
}

function Send-Text {
    param($Response, [string]$Text, [string]$ContentType = "application/json; charset=utf-8", [int]$StatusCode = 200)
    $bytes = [System.Text.Encoding]::UTF8.GetBytes($Text)
    Send-Bytes -Response $Response -Bytes $bytes -ContentType $ContentType -StatusCode $StatusCode
}

function Get-MimeType {
    param([string]$Path)
    switch ([System.IO.Path]::GetExtension($Path).ToLowerInvariant()) {
        ".html" { "text/html; charset=utf-8" }
        ".css"  { "text/css; charset=utf-8" }
        ".js"   { "application/javascript; charset=utf-8" }
        ".json" { "application/json; charset=utf-8" }
        ".svg"  { "image/svg+xml" }
        ".png"  { "image/png" }
        ".ico"  { "image/x-icon" }
        default { "application/octet-stream" }
    }
}

function Invoke-BaGetAsync {
    param([string]$Url)
    $req = New-Object System.Net.Http.HttpRequestMessage([System.Net.Http.HttpMethod]::Get, $Url)
    foreach ($k in $BaHeaders.Keys) {
        $req.Headers.TryAddWithoutValidation($k, $BaHeaders[$k]) | Out-Null
    }
    return $HttpClient.SendAsync($req)
}

function Handle-ApiSearch {
    param($Query, $Response)
    $was = $Query["was"]
    $wo = $Query["wo"]
    $umkreis = $Query["umkreis"]
    $page = if ($Query["page"]) { $Query["page"] } else { "1" }
    $size = if ($Query["size"]) { $Query["size"] } else { "24" }
    $ausbildungsart = $Query["ausbildungsart"]

    $params = [System.Collections.Generic.List[string]]::new()
    $params.Add("angebotsart=4")
    $params.Add("page=$([Uri]::EscapeDataString($page))")
    $params.Add("size=$([Uri]::EscapeDataString($size))")
    if ($was -and $was.Trim().Length -gt 0) {
        $params.Add("was=$([Uri]::EscapeDataString($was.Trim()))")
    }
    if ($wo -and $wo.Trim().Length -gt 0) {
        $params.Add("wo=$([Uri]::EscapeDataString($wo.Trim()))")
        if ($umkreis -and $umkreis -match '^\d+$' -and [int]$umkreis -gt 0) {
            $params.Add("umkreis=$umkreis")
        }
    }
    if ($ausbildungsart -and $ausbildungsart -match '^\d+$') {
        $params.Add("ausbildungsart=$ausbildungsart")
    }

    $url = "https://rest.arbeitsagentur.de/jobboerse/jobsuche-service/pc/v6/jobs?" + ($params -join "&")
    try {
        $task = Invoke-BaGetAsync -Url $url
        $resp = $task.GetAwaiter().GetResult()
        $bodyBytes = $resp.Content.ReadAsByteArrayAsync().GetAwaiter().GetResult()
        if ($resp.IsSuccessStatusCode) {
            Send-Bytes -Response $Response -Bytes $bodyBytes -ContentType "application/json; charset=utf-8" -StatusCode 200
        } else {
            Send-Text -Response $Response -Text ("{""error"":""Upstream status " + [int]$resp.StatusCode + """}") -StatusCode ([int]$resp.StatusCode)
        }
    } catch {
        $msg = ($_.Exception.Message -replace '"', '\"')
        Send-Text -Response $Response -Text "{""error"":""$msg""}" -StatusCode 502
    }
}

function Handle-ApiDetails {
    param($Query, $Response)
    $refnr = $Query["refnr"]
    if (-not $refnr) {
        Send-Text -Response $Response -Text '{"error":"Missing refnr"}' -StatusCode 400
        return
    }
    if ($DetailsCache.ContainsKey($refnr)) {
        Send-Bytes -Response $Response -Bytes $DetailsCache[$refnr] -ContentType "application/json; charset=utf-8" -StatusCode 200
        return
    }
    $b64 = [Convert]::ToBase64String([System.Text.Encoding]::UTF8.GetBytes($refnr))
    $url = "https://rest.arbeitsagentur.de/jobboerse/jobsuche-service/pc/v4/jobdetails/$b64"
    try {
        $task = Invoke-BaGetAsync -Url $url
        $resp = $task.GetAwaiter().GetResult()
        $bodyBytes = $resp.Content.ReadAsByteArrayAsync().GetAwaiter().GetResult()
        if ($resp.IsSuccessStatusCode) {
            if ($DetailsCache.Count -gt 500) { $DetailsCache.Clear() }
            $DetailsCache[$refnr] = $bodyBytes
            Send-Bytes -Response $Response -Bytes $bodyBytes -ContentType "application/json; charset=utf-8" -StatusCode 200
        } else {
            Send-Text -Response $Response -Text ("{""error"":""Details status " + [int]$resp.StatusCode + """}") -StatusCode ([int]$resp.StatusCode)
        }
    } catch {
        $msg = ($_.Exception.Message -replace '"', '\"')
        Send-Text -Response $Response -Text "{""error"":""$msg""}" -StatusCode 502
    }
}

function Handle-ApiDetailsBatch {
    param($Query, $Response)
    $refsRaw = $Query["refs"]
    if (-not $refsRaw) {
        Send-Text -Response $Response -Text '{"items":{}}' -StatusCode 200
        return
    }
    $refs = $refsRaw.Split(',') | ForEach-Object { $_.Trim() } | Where-Object { $_.Length -gt 0 } | Select-Object -First 15
    $tasks = @{}
    $resultsJson = [System.Collections.Generic.List[string]]::new()

    foreach ($ref in $refs) {
        if ($DetailsCache.ContainsKey($ref)) {
            $cachedStr = [System.Text.Encoding]::UTF8.GetString($DetailsCache[$ref])
            $escapedKey = $ref -replace '\\', '\\' -replace '"', '\"'
            $resultsJson.Add("""$escapedKey"":$cachedStr")
        } else {
            $b64 = [Convert]::ToBase64String([System.Text.Encoding]::UTF8.GetBytes($ref))
            $url = "https://rest.arbeitsagentur.de/jobboerse/jobsuche-service/pc/v4/jobdetails/$b64"
            $tasks[$ref] = Invoke-BaGetAsync -Url $url
        }
    }

    if ($tasks.Count -gt 0) {
        $taskArray = [System.Threading.Tasks.Task[]]$tasks.Values
        try {
            [System.Threading.Tasks.Task]::WaitAll($taskArray, 10000) | Out-Null
        } catch { }

        foreach ($ref in $tasks.Keys) {
            $t = $tasks[$ref]
            if ($t.Status -eq [System.Threading.Tasks.TaskStatus]::RanToCompletion) {
                $r = $t.Result
                if ($r.IsSuccessStatusCode) {
                    $bytes = $r.Content.ReadAsByteArrayAsync().GetAwaiter().GetResult()
                    if ($DetailsCache.Count -gt 500) { $DetailsCache.Clear() }
                    $DetailsCache[$ref] = $bytes
                    $str = [System.Text.Encoding]::UTF8.GetString($bytes)
                    $escapedKey = $ref -replace '\\', '\\' -replace '"', '\"'
                    $resultsJson.Add("""$escapedKey"":$str")
                }
            }
        }
    }

    $payload = '{"items":{' + ($resultsJson -join ',') + '}}'
    Send-Text -Response $Response -Text $payload -StatusCode 200
}

function Handle-ApiArbeitnow {
    param($Response)
    try {
        $now = [DateTime]::UtcNow
        if (-not $ArbeitnowCache.Raw -or ($now - $ArbeitnowCache.Time).TotalMinutes -gt 10) {
            $req = New-Object System.Net.Http.HttpRequestMessage([System.Net.Http.HttpMethod]::Get, "https://www.arbeitnow.com/api/job-board-api")
            $req.Headers.TryAddWithoutValidation("Accept", "application/json") | Out-Null
            $resp = $HttpClient.SendAsync($req).GetAwaiter().GetResult()
            if ($resp.IsSuccessStatusCode) {
                $ArbeitnowCache.Raw = $resp.Content.ReadAsByteArrayAsync().GetAwaiter().GetResult()
                $ArbeitnowCache.Time = $now
            } else {
                Send-Text -Response $Response -Text '{"data":[]}' -StatusCode 200
                return
            }
        }
        Send-Bytes -Response $Response -Bytes $ArbeitnowCache.Raw -ContentType "application/json; charset=utf-8" -StatusCode 200
    } catch {
        Send-Text -Response $Response -Text '{"data":[]}' -StatusCode 200
    }
}

function Handle-ApiSuggestCity {
    param($Query, $Response)
    $q = $Query["q"]
    if (-not $q -or $q.Trim().Length -lt 2) {
        Send-Text -Response $Response -Text '[]' -StatusCode 200
        return
    }
    $clean = $q.Trim()
    $cacheKey = $clean.ToLowerInvariant()
    if ($CitySuggestCache.ContainsKey($cacheKey)) {
        Send-Bytes -Response $Response -Bytes $CitySuggestCache[$cacheKey] -ContentType "application/json; charset=utf-8" -StatusCode 200
        return
    }
    try {
        if ($clean -match '^\d{2,5}$') {
            $url = "https://openplzapi.org/de/Localities?postalCode=$([Uri]::EscapeDataString("^$clean"))&page=1&pageSize=10"
        } else {
            $url = "https://openplzapi.org/de/Localities?name=$([Uri]::EscapeDataString("^$clean"))&page=1&pageSize=10"
        }
        $req = New-Object System.Net.Http.HttpRequestMessage([System.Net.Http.HttpMethod]::Get, $url)
        $req.Headers.TryAddWithoutValidation("Accept", "application/json") | Out-Null
        $resp = $HttpClient.SendAsync($req).GetAwaiter().GetResult()
        if ($resp.IsSuccessStatusCode) {
            $bytes = $resp.Content.ReadAsByteArrayAsync().GetAwaiter().GetResult()
            if ($CitySuggestCache.Count -gt 400) { $CitySuggestCache.Clear() }
            $CitySuggestCache[$cacheKey] = $bytes
            Send-Bytes -Response $Response -Bytes $bytes -ContentType "application/json; charset=utf-8" -StatusCode 200
        } else {
            Send-Text -Response $Response -Text '[]' -StatusCode 200
        }
    } catch {
        Send-Text -Response $Response -Text '[]' -StatusCode 200
    }
}

function Handle-ApiExtract {
    param($Query, $Response)
    $targetUrl = $Query["url"]
    if (-not $targetUrl) {
        Send-Text -Response $Response -Text '{"error":"Missing url"}' -StatusCode 400
        return
    }
    try {
        $uri = [Uri]$targetUrl
        if (($uri.Scheme -ne "http" -and $uri.Scheme -ne "https") -or $uri.IsLoopback -or $uri.Host -match '^(localhost|127\.|10\.|192\.168\.|169\.254\.)') {
            Send-Text -Response $Response -Text '{"error":"Blocked URL"}' -StatusCode 400
            return
        }
        $req = New-Object System.Net.Http.HttpRequestMessage([System.Net.Http.HttpMethod]::Get, $uri)
        $req.Headers.TryAddWithoutValidation("User-Agent", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0 Safari/537.36") | Out-Null
        $req.Headers.TryAddWithoutValidation("Accept", "text/html,application/xhtml+xml") | Out-Null
        $resp = $HttpClient.SendAsync($req).GetAwaiter().GetResult()
        if (-not $resp.IsSuccessStatusCode) {
            Send-Text -Response $Response -Text '{"ok":false,"emails":[],"phones":[],"text":""}' -StatusCode 200
            return
        }
        $html = $resp.Content.ReadAsStringAsync().GetAwaiter().GetResult()
        if ($html.Length -gt 350000) { $html = $html.Substring(0, 350000) }

        $emails = [System.Collections.Generic.HashSet[string]]::new([System.StringComparer]::OrdinalIgnoreCase)
        foreach ($m in [regex]::Matches($html, 'mailto:([a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,})')) {
            [void]$emails.Add($m.Groups[1].Value)
        }
        $cleaned = [regex]::Replace($html, '(?is)<(script|style|noscript|svg)[^>]*>.*?</\1>', ' ')
        $text = [System.Web.HttpUtility]::HtmlDecode([regex]::Replace($cleaned, '<[^>]+>', ' '))
        $text = [regex]::Replace($text, '\s+', ' ').Trim()

        foreach ($m in [regex]::Matches($text, '\b[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}\b')) {
            $val = $m.Value.ToLowerInvariant()
            if ($val -notmatch '(example\.|sentry|wixpress|noreply|no-reply|datenschutz|privacy|info@ausbildung\.de|support@studyflix|kontakt@azubiyo|info@azubi\.de)') {
                [void]$emails.Add($m.Value)
            }
        }

        $snippet = if ($text.Length -gt 4000) { $text.Substring(0, 4000) } else { $text }
        $outObj = @{
            ok     = $true
            emails = @($emails)
            text   = $snippet
        }
        $json = $outObj | ConvertTo-Json -Depth 4 -Compress
        Send-Text -Response $Response -Text $json -StatusCode 200
    } catch {
        Send-Text -Response $Response -Text '{"ok":false,"emails":[],"text":""}' -StatusCode 200
    }
}

$Listener = $null
for ($attempt = 0; $attempt -lt 10; $attempt++) {
    $tryPort = $Port + $attempt
    $tryPrefix = "http://localhost:$tryPort/"
    $l = New-Object System.Net.HttpListener
    $l.Prefixes.Add($tryPrefix)
    try {
        $l.Start()
        $Listener = $l
        $Port = $tryPort
        $Prefix = $tryPrefix
        break
    } catch {
        $l.Close()
    }
}
if (-not $Listener) {
    throw "Could not bind any port starting from $Port"
}

Write-Host "====================================================" -ForegroundColor Cyan
Write-Host "  AusbildungHub server running at $Prefix" -ForegroundColor Green
Write-Host "  Press Ctrl+C to stop" -ForegroundColor DarkGray
Write-Host "====================================================" -ForegroundColor Cyan

if ($OpenBrowser) {
    Start-Process $Prefix
}

try {
    while ($Listener.IsListening) {
        $context = $Listener.GetContext()
        $req = $context.Request
        $res = $context.Response
        $path = $req.Url.AbsolutePath
        $utf8Query = [System.Web.HttpUtility]::ParseQueryString($req.Url.Query, [System.Text.Encoding]::UTF8)

        try {
            if ($path -eq "/api/health") {
                Send-Text -Response $res -Text '{"ok":true,"mode":"live"}' -StatusCode 200
            }
            elseif ($path -eq "/api/search") {
                Handle-ApiSearch -Query $utf8Query -Response $res
            }
            elseif ($path -eq "/api/details") {
                Handle-ApiDetails -Query $utf8Query -Response $res
            }
            elseif ($path -eq "/api/details-batch") {
                Handle-ApiDetailsBatch -Query $utf8Query -Response $res
            }
            elseif ($path -eq "/api/arbeitnow") {
                Handle-ApiArbeitnow -Response $res
            }
            elseif ($path -eq "/api/extract") {
                Handle-ApiExtract -Query $utf8Query -Response $res
            }
            elseif ($path -eq "/api/suggest-city") {
                Handle-ApiSuggestCity -Query $utf8Query -Response $res
            }
            else {
                $relPath = if ($path -eq "/" -or $path -eq "") { "index.html" } else { $path.TrimStart('/') }
                $relPath = $relPath -replace '/', '\'
                $fullPath = [System.IO.Path]::GetFullPath((Join-Path $RootDir $relPath))
                if ($fullPath.StartsWith($RootDir, [System.StringComparison]::OrdinalIgnoreCase) -and (Test-Path $fullPath -PathType Leaf)) {
                    $bytes = [System.IO.File]::ReadAllBytes($fullPath)
                    $mime = Get-MimeType -Path $fullPath
                    Send-Bytes -Response $res -Bytes $bytes -ContentType $mime -StatusCode 200
                } else {
                    Send-Text -Response $res -Text '{"error":"Not found"}' -StatusCode 404
                }
            }
        } catch {
            try {
                Send-Text -Response $res -Text '{"error":"Internal server error"}' -StatusCode 500
            } catch { }
        }
    }
} finally {
    $Listener.Stop()
    $Listener.Close()
    $HttpClient.Dispose()
}
