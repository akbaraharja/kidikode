# KidiKode - server untuk mencoba di HP/tablet lewat Wi-Fi yang sama (tanpa Node.js, tanpa hak admin).
# Cara pakai: klik dua kali "Jalankan KidiKode untuk HP.bat".
# Saat pertama kali, Windows bisa menampilkan peringatan Firewall: pilih "Allow access" / "Izinkan akses".
# Tutup jendela ini untuk menghentikan server.
param([int]$Port = 8080, [switch]$HanyaLokal)

$akar = Split-Path -Parent $MyInvocation.MyCommand.Path
$akarPenuh = [System.IO.Path]::GetFullPath($akar)
$jenis = @{
  '.html' = 'text/html; charset=utf-8'; '.js' = 'text/javascript; charset=utf-8'; '.css' = 'text/css; charset=utf-8'
  '.svg' = 'image/svg+xml'; '.png' = 'image/png'; '.json' = 'application/json'; '.webmanifest' = 'application/manifest+json'
  '.ico' = 'image/x-icon'; '.mp3' = 'audio/mpeg'; '.wav' = 'audio/wav'; '.woff2' = 'font/woff2'; '.txt' = 'text/plain; charset=utf-8'
}

$alamatIp = if ($HanyaLokal) { [System.Net.IPAddress]::Loopback } else { [System.Net.IPAddress]::Any }
$server = $null
for ($p = $Port; $p -lt $Port + 10; $p++) {
  try {
    $server = New-Object System.Net.Sockets.TcpListener($alamatIp, $p)
    $server.Start()
    $Port = $p
    break
  } catch { $server = $null }
}
if (-not $server) { Write-Host "Tidak ada port kosong antara $Port dan $($Port+9). Tutup jendela KidiKode lain dulu." -ForegroundColor Red; Read-Host 'Tekan Enter untuk menutup'; exit 1 }

$ipWifi = Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue |
  Where-Object { $_.IPAddress -notmatch '^(127|169\.254)\.' -and $_.PrefixOrigin -ne 'WellKnown' } |
  Select-Object -ExpandProperty IPAddress
Write-Host ""
Write-Host "  KidiKode siap dicoba di HP." -ForegroundColor Cyan
Write-Host "  Sambungkan HP ke Wi-Fi yang SAMA dengan komputer ini, lalu buka alamat ini di browser HP:"
foreach ($ip in $ipWifi) { Write-Host ("     http://{0}:{1}/" -f $ip, $Port) -ForegroundColor Yellow }
Write-Host "  Di komputer ini sendiri: http://localhost:$Port/"
Write-Host "  Tambahkan ?semua=1 di akhir alamat untuk membuka semua misi."
Write-Host "  Tutup jendela ini untuk berhenti."
Write-Host ""

function Send-Jawaban($aliran, [int]$kode, [string]$teksStatus, [string]$tipe, [byte[]]$isi, [bool]$hanyaKepala) {
  $kepala = "HTTP/1.1 $kode $teksStatus`r`nContent-Type: $tipe`r`nContent-Length: $($isi.Length)`r`nCache-Control: no-cache`r`nConnection: close`r`n`r`n"
  $b = [Text.Encoding]::ASCII.GetBytes($kepala)
  $aliran.Write($b, 0, $b.Length)
  if (-not $hanyaKepala -and $isi.Length) { $aliran.Write($isi, 0, $isi.Length) }
}

while ($true) {
  $klien = $null
  try {
    $klien = $server.AcceptTcpClient()
    $klien.ReceiveTimeout = 5000
    $aliran = $klien.GetStream()
    $pembaca = New-Object System.IO.StreamReader($aliran, [Text.Encoding]::ASCII, $false, 8192, $true)
    $baris = $pembaca.ReadLine()
    while ($true) { $h = $pembaca.ReadLine(); if ($null -eq $h -or $h -eq '') { break } }
    if (-not $baris) { continue }
    $bagian = $baris.Split(' ')
    $metode = $bagian[0]
    $jalur = [Uri]::UnescapeDataString(($bagian[1] -split '\?')[0]).TrimStart('/')
    if ($jalur -eq '') { $jalur = 'index.html' }
    $file = [System.IO.Path]::GetFullPath((Join-Path $akar $jalur))
    if ($metode -ne 'GET' -and $metode -ne 'HEAD') {
      Send-Jawaban $aliran 405 'Method Not Allowed' 'text/plain' ([Text.Encoding]::UTF8.GetBytes('Tidak didukung')) $false
    } elseif (-not $file.StartsWith($akarPenuh) -or -not (Test-Path $file -PathType Leaf)) {
      Send-Jawaban $aliran 404 'Not Found' 'text/plain; charset=utf-8' ([Text.Encoding]::UTF8.GetBytes('Tidak ditemukan')) ($metode -eq 'HEAD')
    } else {
      $ext = [System.IO.Path]::GetExtension($file).ToLower()
      $tipe = if ($jenis.ContainsKey($ext)) { $jenis[$ext] } else { 'application/octet-stream' }
      Send-Jawaban $aliran 200 'OK' $tipe ([System.IO.File]::ReadAllBytes($file)) ($metode -eq 'HEAD')
    }
    $aliran.Flush()
  } catch {
  } finally {
    if ($klien) { $klien.Close() }
  }
}
