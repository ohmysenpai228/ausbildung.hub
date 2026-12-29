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
        ".jpg"  { "image/jpeg" }
        ".jpeg" { "image/jpeg" }
        ".webp" { "image/webp" }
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

function Normalize-BaWo {
    param([string]$RawWo)
    if (-not $RawWo) { return "" }
    $s = $RawWo.Trim()
    $plzMatch = [regex]::Match($s, '\b(\d{5})\b')
    if ($plzMatch.Success) {
        return $plzMatch.Groups[1].Value
    }
    return ([regex]::Replace($s, '\s*/\s*', ' ')).Trim()
}

function Handle-ApiSearch {
    param($Query, $Response)
    $was = $Query["was"]
    $wo = Normalize-BaWo $Query["wo"]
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
    $veroeff = $Query["veroeffentlichtseit"]
    if ($veroeff -and $veroeff -match '^\d+$' -and [int]$veroeff -gt 0) {
        $params.Add("veroeffentlichtseit=$veroeff")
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

function Parse-BaFacetsFromRaw {
    param([string]$RawJson)
    $max = 0
    $mMax = [regex]::Match($RawJson, '"maxErgebnisse"\s*:\s*(\d+)')
    if ($mMax.Success) { $max = [int]$mMax.Groups[1].Value }

    $fields = [System.Collections.Generic.List[object]]::new()
    $mBf = [regex]::Match($RawJson, '"berufsfeld"\s*:\s*\{\s*"counts"\s*:\s*\{([\s\S]*?)\}\s*,\s*"maxCount"')
    if ($mBf.Success) {
        foreach ($pair in [regex]::Matches($mBf.Groups[1].Value, '"([^"]+)"\s*:\s*(\d+)')) {
            $cnt = [int]$pair.Groups[2].Value
            if ($cnt -gt 0) {
                $fields.Add(@{ name = $pair.Groups[1].Value; count = $cnt })
            }
        }
    }
    $sortedDesc = @($fields | Sort-Object -Property @{Expression={$_.count}; Descending=$true})
    $sortedAsc = @($fields | Sort-Object -Property @{Expression={$_.count}; Descending=$false})
    return @{
        total = $max
        top   = @($sortedDesc | Select-Object -First 12)
        least = @($sortedAsc | Select-Object -First 8)
        allCount = $fields.Count
    }
}

function Parse-BaLatestJobsFromRaw {
    param([string]$RawJson)
    $jobs = [System.Collections.Generic.List[object]]::new()
    $mList = [regex]::Match($RawJson, '"ergebnisliste"\s*:\s*\[([\s\S]*?)\]\s*,\s*"(?:maxErgebnisse|page|facetten)')
    if (-not $mList.Success) { return @() }
    $blocks = $mList.Groups[1].Value -split '\}\s*,\s*\{\s*"stellenangebotsart"'
    foreach ($b in ($blocks | Select-Object -First 8)) {
        $title = [regex]::Match($b, '"stellenangebotsTitel"\s*:\s*"([^"]+)"').Groups[1].Value
        $firma = [regex]::Match($b, '"firma"\s*:\s*"([^"]+)"').Groups[1].Value
        $ort   = [regex]::Match($b, '"ort"\s*:\s*"([^"]+)"').Groups[1].Value
        $pub   = [regex]::Match($b, '"datumErsteVeroeffentlichung"\s*:\s*"([^"]+)"').Groups[1].Value
        $ref   = [regex]::Match($b, '"referenznummer"\s*:\s*"([^"]+)"').Groups[1].Value
        $ext   = [regex]::Match($b, '"externeURL"\s*:\s*"([^"]+)"').Groups[1].Value
        $prof  = [regex]::Match($b, '"hauptberuf"\s*:\s*"([^"]+)"').Groups[1].Value
        if ($title) {
            $jobs.Add(@{
                title = $title; company = $firma; city = $ort; publishedDate = $pub;
                refnr = $ref; url = $(if ($ext) { $ext } elseif ($ref) { "https://www.arbeitsagentur.de/jobsuche/jobdetail/$ref" } else { "" });
                profession = $prof
            })
        }
    }
    return @($jobs)
}

function Handle-ApiStats {
    param($Query, $Response)
    $woRaw = if ($Query["wo"]) { $Query["wo"].Trim() } else { "" }
    $wo = Normalize-BaWo $woRaw
    $umkreis = if ($Query["umkreis"] -and $Query["umkreis"] -match '^\d+$' -and [int]$Query["umkreis"] -gt 0) { $Query["umkreis"] } else { "25" }

    $tasks = @{
        deAll = Invoke-BaGetAsync -Url "https://rest.arbeitsagentur.de/jobboerse/jobsuche-service/pc/v6/jobs?angebotsart=4&size=1"
        de1d  = Invoke-BaGetAsync -Url "https://rest.arbeitsagentur.de/jobboerse/jobsuche-service/pc/v6/jobs?angebotsart=4&veroeffentlichtseit=1&size=8"
        de7d  = Invoke-BaGetAsync -Url "https://rest.arbeitsagentur.de/jobboerse/jobsuche-service/pc/v6/jobs?angebotsart=4&veroeffentlichtseit=7&size=1"
    }
    if ($wo.Length -gt 0) {
        $ew = [Uri]::EscapeDataString($wo)
        $tasks["cityAll"] = Invoke-BaGetAsync -Url "https://rest.arbeitsagentur.de/jobboerse/jobsuche-service/pc/v6/jobs?angebotsart=4&wo=$ew&umkreis=$umkreis&size=1"
        $tasks["city1d"]  = Invoke-BaGetAsync -Url "https://rest.arbeitsagentur.de/jobboerse/jobsuche-service/pc/v6/jobs?angebotsart=4&wo=$ew&umkreis=$umkreis&veroeffentlichtseit=1&size=8"
    }

    try {
        [System.Threading.Tasks.Task]::WaitAll([System.Threading.Tasks.Task[]]$tasks.Values, 11000) | Out-Null
    } catch {}

    function Read-TaskStr($t) {
        if ($t -and $t.Status -eq [System.Threading.Tasks.TaskStatus]::RanToCompletion -and $t.Result.IsSuccessStatusCode) {
            return $t.Result.Content.ReadAsStringAsync().GetAwaiter().GetResult()
        }
        return ""
    }

    $deAllRaw = Read-TaskStr $tasks["deAll"]
    $de1dRaw  = Read-TaskStr $tasks["de1d"]
    $de7dRaw  = Read-TaskStr $tasks["de7d"]

    $deFacets = Parse-BaFacetsFromRaw $deAllRaw
    $de1dMax = 0; $m1 = [regex]::Match($de1dRaw, '"maxErgebnisse"\s*:\s*(\d+)'); if ($m1.Success) { $de1dMax = [int]$m1.Groups[1].Value }
    $de7dMax = 0; $m7 = [regex]::Match($de7dRaw, '"maxErgebnisse"\s*:\s*(\d+)'); if ($m7.Success) { $de7dMax = [int]$m7.Groups[1].Value }
    $latestDe = Parse-BaLatestJobsFromRaw $de1dRaw

    $cityObj = $null
    if ($wo.Length -gt 0) {
        $cityAllRaw = Read-TaskStr $tasks["cityAll"]
        $city1dRaw  = Read-TaskStr $tasks["city1d"]
        $cityFacets = Parse-BaFacetsFromRaw $cityAllRaw
        $c1dMax = 0; $mc1 = [regex]::Match($city1dRaw, '"maxErgebnisse"\s*:\s*(\d+)'); if ($mc1.Success) { $c1dMax = [int]$mc1.Groups[1].Value }
        $cityObj = @{
            name = $(if ($woRaw) { $woRaw } else { $wo })
            total = $cityFacets.total
            last1d = $c1dMax
            top = $cityFacets.top
            least = $cityFacets.least
            latest = Parse-BaLatestJobsFromRaw $city1dRaw
        }
    }

    $payload = @{
        ok = $true
        germany = @{
            total = $deFacets.total
            last1d = $de1dMax
            last7d = $de7dMax
            top = $deFacets.top
            least = $deFacets.least
            latest = $latestDe
        }
        city = $cityObj
    } | ConvertTo-Json -Depth 6 -Compress

    Send-Text -Response $Response -Text $payload -StatusCode 200
}

function Handle-ApiLogo {
    param($Query, $Response)
    $hash = if ($Query["hash"]) { $Query["hash"].Trim() } else { "" }
    $domain = if ($Query["domain"]) { $Query["domain"].Trim().ToLowerInvariant() } else { "" }

    if ($hash.Length -gt 0) {
        try {
            $u = "https://rest.arbeitsagentur.de/jobboerse/jobsuche-service/ed/v1/arbeitgeberlogo/$([Uri]::EscapeDataString($hash))"
            $task = Invoke-BaGetAsync -Url $u
            $resp = $task.GetAwaiter().GetResult()
            if ($resp.IsSuccessStatusCode) {
                $ct = if ($resp.Content.Headers.ContentType) { $resp.Content.Headers.ContentType.MediaType } else { "image/png" }
                if ($ct -like "image/*") {
                    $bytes = $resp.Content.ReadAsByteArrayAsync().GetAwaiter().GetResult()
                    if ($bytes.Length -gt 120) {
                        Send-Bytes -Response $Response -Bytes $bytes -ContentType $ct -StatusCode 200
                        return
                    }
                }
            }
        } catch {}
    }

    if ($domain -match '^[a-z0-9.\-]+\.[a-z]{2,}$') {
        try {
            $favUrl = "https://www.google.com/s2/favicons?domain=$([Uri]::EscapeDataString($domain))&sz=64"
            $req = New-Object System.Net.Http.HttpRequestMessage([System.Net.Http.HttpMethod]::Get, $favUrl)
            $resp = $HttpClient.SendAsync($req).GetAwaiter().GetResult()
            if ($resp.IsSuccessStatusCode) {
                $bytes = $resp.Content.ReadAsByteArrayAsync().GetAwaiter().GetResult()
                if ($bytes.Length -gt 200) {
                    Send-Bytes -Response $Response -Bytes $bytes -ContentType "image/png" -StatusCode 200
                    return
                }
            }
        } catch {}
    }

    Send-Text -Response $Response -Text '' -ContentType "text/plain" -StatusCode 404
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
        $isPlz = $clean -match '^\d{2,5}$'
        $firstToken = ($clean -split '[\s/\-(),]+')[0]
        if ($isPlz) {
            $url = "https://openplzapi.org/de/Localities?postalCode=$([Uri]::EscapeDataString("^$clean"))&page=1&pageSize=15"
        } else {
            $url = "https://openplzapi.org/de/Localities?name=$([Uri]::EscapeDataString("^$firstToken"))&page=1&pageSize=40"
        }
        $req = New-Object System.Net.Http.HttpRequestMessage([System.Net.Http.HttpMethod]::Get, $url)
        $req.Headers.TryAddWithoutValidation("Accept", "application/json") | Out-Null
        $resp = $HttpClient.SendAsync($req).GetAwaiter().GetResult()
        if ($resp.IsSuccessStatusCode) {
            $rawStr = $resp.Content.ReadAsStringAsync().GetAwaiter().GetResult()
            $arr = $rawStr | ConvertFrom-Json
            $tokens = @($clean.ToLowerInvariant() -split '[\s/\-(),]+' | Where-Object { $_.Length -gt 0 })
            $filtered = @()
            foreach ($item in $arr) {
                $blob = ("$($item.name) $($item.municipality.name) $($item.district.name) $($item.federalState.name) $($item.postalCode)").ToLowerInvariant()
                $blob = $blob.Replace('ä','a').Replace('ö','o').Replace('ü','u').Replace('ß','ss')
                $allMatch = $true
                foreach ($tk in $tokens) {
                    $ntk = $tk.Replace('ä','a').Replace('ö','o').Replace('ü','u').Replace('ß','ss')
                    if (-not $blob.Contains($ntk)) { $allMatch = $false; break }
                }
                if ($allMatch) { $filtered += $item }
            }
            $outArr = @($filtered | Select-Object -First 15)
            $outJson = if ($outArr.Count -eq 0) { '[]' } elseif ($outArr.Count -eq 1) { '[' + ($outArr[0] | ConvertTo-Json -Depth 5 -Compress) + ']' } else { ($outArr | ConvertTo-Json -Depth 5 -Compress) }
            $bytes = [System.Text.Encoding]::UTF8.GetBytes($outJson)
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
            elseif ($path -eq "/api/stats") {
                Handle-ApiStats -Query $utf8Query -Response $res
            }
            elseif ($path -eq "/api/logo") {
                Handle-ApiLogo -Query $utf8Query -Response $res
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
