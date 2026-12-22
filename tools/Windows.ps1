$ErrorActionPreference = 'Stop'
Push-Location (Split-Path -Parent $PSScriptRoot)
try {
    $compiler = Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
    $html = 'outputs\Stargate-Command-v4.0.html'
    $exe = 'outputs\Stargate-Command-v4.0-Windows.exe'
    if (-not (Test-Path -LiteralPath $html -PathType Leaf)) { throw "Bouw eerst $html." }
    & $compiler /nologo /target:winexe /platform:x64 /optimize+ /reference:System.Windows.Forms.dll "/resource:$html,Stargate-Command-v4.0.html" "/out:$exe" tools\Windows.cs
    if ($LASTEXITCODE -ne 0) {throw 'Compilerfout'}
    $check = Start-Process -FilePath $exe -WorkingDirectory (Get-Location).Path -ArgumentList @('--verify',$html) -WindowStyle Hidden -PassThru -Wait
    if($check.ExitCode -ne 0){throw 'HTML-controle mislukt'}
    Write-Output 'Ingebouwde HTML komt overeen'
} finally { Pop-Location }

