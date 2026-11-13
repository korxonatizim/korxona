# korxona bazasini yaratadi: korxona foydalanuvchisi, sxema, boshlang'ich ma'lumot va .env
# Mavjud bazani o'zgartirmaydi: korxona allaqachon bo'lsa, to'xtaydi.
$ErrorActionPreference = 'Stop'
$psql = 'C:\Program Files\PostgreSQL\18\bin\psql.exe'
$root = Split-Path $PSScriptRoot -Parent
$env:PGHOST = 'localhost'
$env:PGPORT = '5432'
$env:PGCLIENTENCODING = 'UTF8'

function Sql($user, $db, $query) {
  $out = & $psql -w -U $user -d $db -v ON_ERROR_STOP=1 -tAc $query
  if ($LASTEXITCODE -ne 0) { throw "SQL xatosi: $query" }
  return $out
}
function Run($user, $file) {
  & $psql -w -U $user -d korxona -v ON_ERROR_STOP=1 -q -f $file
  if ($LASTEXITCODE -ne 0) { throw "Fayl bajarilmadi: $file" }
}

try {
  $sec = Read-Host 'postgres foydalanuvchisi paroli' -AsSecureString
  $bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($sec)
  $env:PGPASSWORD = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr)
  [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr)

  if (Sql 'postgres' 'postgres' "SELECT 1 FROM pg_database WHERE datname = 'korxona'") { throw 'korxona bazasi allaqachon bor' }
  if (Sql 'postgres' 'postgres' "SELECT 1 FROM pg_roles WHERE rolname = 'korxona'") { throw 'korxona foydalanuvchisi allaqachon bor' }

  $bytes = New-Object byte[] 24
  [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
  $appPw = -join ($bytes | ForEach-Object { $_.ToString('x2') })

  Sql 'postgres' 'postgres' "CREATE ROLE korxona LOGIN PASSWORD '$appPw'" | Out-Null
  Sql 'postgres' 'postgres' "CREATE DATABASE korxona OWNER korxona ENCODING 'UTF8' TEMPLATE template0" | Out-Null

  $env:PGPASSWORD = $appPw
  Run 'korxona' (Join-Path $PSScriptRoot 'schema.sql')
  Run 'korxona' (Join-Path $PSScriptRoot 'seed.sql')

  $envFile = Join-Path $root '.env'
  $lines = Get-Content -LiteralPath $envFile | ForEach-Object {
    if ($_ -like 'DATABASE_URL=*') { "DATABASE_URL=postgresql://korxona:$appPw@localhost:5432/korxona" } else { $_ }
  }
  [IO.File]::WriteAllLines($envFile, $lines, (New-Object Text.UTF8Encoding $false))

  $tables = Sql 'korxona' 'korxona' "SELECT count(*) FROM information_schema.tables WHERE table_schema = 'public' AND table_type = 'BASE TABLE'"
  $products = Sql 'korxona' 'korxona' 'SELECT count(*) FROM products'
  Write-Host "TAYYOR: $tables ta jadval, $products ta mahsulot. .env yangilandi."
} catch {
  Write-Host "XATO: $($_.Exception.Message)"
  exit 1
} finally {
  Remove-Item Env:PGPASSWORD -ErrorAction SilentlyContinue
}
