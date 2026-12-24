# Zero-dependency local HTTP server for G1694: Jade Pyrometer
param(
  [int]$Port = 8194
)

$Root = [System.IO.Path]::GetFullPath((Split-Path -Parent $MyInvocation.MyCommand.Path))
$RootPrefix = $Root.TrimEnd([System.IO.Path]::DirectorySeparatorChar) + [System.IO.Path]::DirectorySeparatorChar
$Listener = New-Object System.Net.HttpListener
$Prefix = "http://localhost:$Port/"
$Listener.Prefixes.Add($Prefix)
$Listener.Start()

Write-Host "G1694: Jade Pyrometer running at $Prefix (Press Ctrl+C to stop)" -ForegroundColor Green

$MimeTypes = @{
  ".html" = "text/html; charset=utf-8"
  ".css"  = "text/css; charset=utf-8"
  ".js"   = "application/javascript; charset=utf-8"
  ".json" = "application/json; charset=utf-8"
  ".png"  = "image/png"
  ".svg"  = "image/svg+xml"
  ".ico"  = "image/x-icon"
}

try {
  while ($Listener.IsListening) {
    $Context = $Listener.GetContext()
    $RelPath = [Uri]::UnescapeDataString($Context.Request.Url.AbsolutePath).TrimStart('/')
    if ([string]::IsNullOrWhiteSpace($RelPath)) { $RelPath = "index.html" }
    $FilePath = [System.IO.Path]::GetFullPath((Join-Path $Root $RelPath))

    if ($FilePath.StartsWith($RootPrefix, [StringComparison]::OrdinalIgnoreCase) -and
        (Test-Path -LiteralPath $FilePath -PathType Leaf)) {
      $Ext = [System.IO.Path]::GetExtension($FilePath).ToLower()
      $ContentType = if ($MimeTypes.ContainsKey($Ext)) { $MimeTypes[$Ext] } else { "application/octet-stream" }
      $Bytes = [System.IO.File]::ReadAllBytes($FilePath)
      $Context.Response.ContentType = $ContentType
      $Context.Response.ContentLength64 = $Bytes.Length
      try {
        $Context.Response.OutputStream.Write($Bytes, 0, $Bytes.Length)
      } catch [System.Net.HttpListenerException] {
        Write-Warning "Client disconnected while downloading '$RelPath'."
      } catch [System.IO.IOException] {
        Write-Warning "Client disconnected while downloading '$RelPath'."
      }
    } else {
      $Context.Response.StatusCode = 404
    }
    $Context.Response.Close()
  }
} finally {
  $Listener.Stop()
}
