# KidiKode - server lokal sederhana (tanpa Node.js).
# Cara pakai: klik dua kali "Jalankan KidiKode.bat", atau di PowerShell:  .\jalankan.ps1
# Tutup jendela ini untuk menghentikan server.
param([int]$Port = 8080, [switch]$TanpaBrowser)

$akar = Split-Path -Parent $MyInvocation.MyCommand.Path
$jenis = @{
  '.html' = 'text/html; charset=utf-8'; '.js' = 'text/javascript; charset=utf-8'; '.css' = 'text/css; charset=utf-8'
  '.svg' = 'image/svg+xml'; '.png' = 'image/png'; '.json' = 'application/json'; '.webmanifest' = 'application/manifest+json'
  '.ico' = 'image/x-icon'; '.mp3' = 'audio/mpeg'; '.wav' = 'audio/wav'; '.woff2' = 'font/woff2'; '.txt' = 'text/plain; charset=utf-8'
}

$server = $null
for ($p = $Port; $p -lt $Port + 10; $p++) {
  try {
    $server = New-Object System.Net.HttpListener
    $server.Prefixes.Add("http://localhost:$p/")
    $server.Start()
    $Port = $p
    break
  } catch { $server = $null }
}
if (-not $server) { Write-Host "Tidak ada port kosong antara $Port dan $($Port+9)." -ForegroundColor Red; exit 1 }

$alamat = "http://localhost:$Port/"
Write-Host ""
Write-Host "  KidiKode berjalan di $alamat" -ForegroundColor Cyan
Write-Host "  Tambahkan ?semua=1 di alamat untuk membuka semua misi (uji coba)." -ForegroundColor DarkGray
Write-Host "  Tutup jendela ini untuk berhenti."
Write-Host ""
if (-not $TanpaBrowser) { Start-Process $alamat }

$akarPenuh = [System.IO.Path]::GetFullPath($akar)
while ($server.IsListening) {
  try { $ctx = $server.GetContext() } catch { break }
  $res = $ctx.Response
  try {
    $jalur = [Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath).TrimStart('/')
    if ($jalur -eq '') { $jalur = 'index.html' }
    $file = [System.IO.Path]::GetFullPath((Join-Path $akar $jalur))
    if (-not $file.StartsWith($akarPenuh) -or -not (Test-Path $file -PathType Leaf)) {
      $res.StatusCode = 404
      $isi = [Text.Encoding]::UTF8.GetBytes('Tidak ditemukan')
    } else {
      $ext = [System.IO.Path]::GetExtension($file).ToLower()
      $res.ContentType = if ($jenis.ContainsKey($ext)) { $jenis[$ext] } else { 'application/octet-stream' }
      $res.Headers.Add('Cache-Control', 'no-cache')
      $isi = [System.IO.File]::ReadAllBytes($file)
    }
    $res.ContentLength64 = $isi.Length
    $res.OutputStream.Write($isi, 0, $isi.Length)
  } catch {
  } finally {
    $res.OutputStream.Close()
  }
}
