param(
    [int]$MaxSide = 1920,
    [int]$Quality = 82
)

$ErrorActionPreference = "Stop"

$root = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$sourceRoot = Join-Path $root "cases"
$targetRoot = Join-Path $root "cases-web"
$dataPath = Join-Path $root "js\cases-data.js"

Add-Type -AssemblyName System.Drawing

function Get-JpegEncoder {
    [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() |
        Where-Object { $_.MimeType -eq "image/jpeg" } |
        Select-Object -First 1
}

function Save-WebImage {
    param(
        [string]$Source,
        [string]$Target,
        [int]$MaxSide,
        [int]$Quality,
        $Encoder
    )

    $targetDir = Split-Path -Parent $Target
    New-Item -ItemType Directory -Force -Path $targetDir | Out-Null

    $img = [System.Drawing.Image]::FromFile($Source)
    try {
        $longSide = [Math]::Max($img.Width, $img.Height)
        $ratio = [Math]::Min(1, $MaxSide / [double]$longSide)
        $width = [Math]::Max(1, [int]($img.Width * $ratio))
        $height = [Math]::Max(1, [int]($img.Height * $ratio))

        $bmp = New-Object System.Drawing.Bitmap($width, $height, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
        try {
            $graphics = [System.Drawing.Graphics]::FromImage($bmp)
            try {
                $graphics.Clear([System.Drawing.Color]::White)
                $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
                $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
                $graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
                $graphics.DrawImage($img, 0, 0, $width, $height)
            }
            finally {
                $graphics.Dispose()
            }

            $encoderParams = New-Object System.Drawing.Imaging.EncoderParameters(1)
            $encoderParams.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter(
                [System.Drawing.Imaging.Encoder]::Quality,
                [int64]$Quality
            )
            $bmp.Save($Target, $Encoder, $encoderParams)
        }
        finally {
            if ($bmp) { $bmp.Dispose() }
        }
    }
    finally {
        $img.Dispose()
    }
}

if (-not (Test-Path $sourceRoot)) {
    throw "Source cases folder not found: $sourceRoot"
}

New-Item -ItemType Directory -Force -Path $targetRoot | Out-Null
$encoder = Get-JpegEncoder
if (-not $encoder) {
    throw "JPEG encoder not available."
}

$images = Get-ChildItem -Path $sourceRoot -Recurse -File |
    Where-Object { $_.Extension -match "^\.(png|jpg|jpeg)$" }

$count = 0
foreach ($image in $images) {
    $relative = $image.FullName.Substring($sourceRoot.Length).TrimStart('\', '/')
    $relativeNoExt = [System.IO.Path]::ChangeExtension($relative, ".jpg")
    $target = Join-Path $targetRoot $relativeNoExt
    Save-WebImage -Source $image.FullName -Target $target -MaxSide $MaxSide -Quality $Quality -Encoder $encoder
    $count++
    if ($count % 50 -eq 0) {
        Write-Host "Optimized $count / $($images.Count)"
    }
}

$data = Get-Content -Raw -Encoding UTF8 -LiteralPath $dataPath
$data = $data -replace '"cases/', '"cases-web/'
$data = $data -replace '\.(png|jpeg|jpg)"', '.jpg"'
Set-Content -Encoding UTF8 -LiteralPath $dataPath -Value $data

Write-Host "Optimized $count images into $targetRoot"
