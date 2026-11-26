$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

$root = Resolve-Path "$PSScriptRoot/../../../.."
$source = [Drawing.Bitmap]::new("$PSScriptRoot/player-poses-source-v1.png")
$atlas = [Drawing.Bitmap]::new(384, 304, [Drawing.Imaging.PixelFormat]::Format32bppArgb)
$graphics = [Drawing.Graphics]::FromImage($atlas)
$graphics.InterpolationMode = [Drawing.Drawing2D.InterpolationMode]::NearestNeighbor
$graphics.PixelOffsetMode = [Drawing.Drawing2D.PixelOffsetMode]::Half
$frames = [ordered]@{}

$directions = 'east', 'south', 'north', 'west'
$poses = 'pulse', 'channel', 'cast', 'deploy'
$bodyHeights = 40, 35, 37, 32
# Body center and sole line in the production sheet, excluding extended weapons.
$anchors = @(
    @(155, 265), @(467, 265), @(773, 266), @(1088, 261),
    @(173, 569), @(469, 565), @(775, 569), @(1088, 568),
    @(154, 867), @(467, 870), @(779, 873), @(1090, 873),
    @(165, 1175), @(486, 1176), @(789, 1171), @(1096, 1171)
)

for ($row = 0; $row -lt 4; $row++) {
    for ($col = 0; $col -lt 4; $col++) {
        # The south deploy has the downward gun silhouette for the south channel.
        $sourceCol = if ($row -eq 1 -and $col -eq 1) { 3 } else { $col }
        $x0 = [int][Math]::Floor($source.Width * $sourceCol / 4)
        $y0 = [int][Math]::Floor($source.Height * $row / 4)
        $x1 = [int][Math]::Floor($source.Width * ($sourceCol + 1) / 4)
        $y1 = [int][Math]::Floor($source.Height * ($row + 1) / 4)
        $left = $x1; $top = $y1; $right = $x0; $bottom = $y0
        for ($y = $y0; $y -lt $y1; $y++) {
            for ($x = $x0; $x -lt $x1; $x++) {
                if ($source.GetPixel($x, $y).A -lt 24) { continue }
                $left = [Math]::Min($left, $x); $top = [Math]::Min($top, $y)
                $right = [Math]::Max($right, $x); $bottom = [Math]::Max($bottom, $y)
            }
        }
        if ($right -le $left -or $bottom -le $top) { throw "Empty cell: $row/$sourceCol" }
        $anchorX, $anchorY = $anchors[$row * 4 + $sourceCol]
        $scale = $bodyHeights[$col] / ($anchorY - $top)
        $width = [int][Math]::Round(($right - $left + 1) * $scale)
        $height = [int][Math]::Round(($bottom - $top + 1) * $scale)
        # Same logical box and sole line as Q7C. Keep trim offsets in the atlas metadata.
        $offsetX = 48 + [int][Math]::Round(($left - $anchorX) * $scale)
        $offsetY = 60 - $bodyHeights[$col]
        if ($offsetX -lt 0 -or $offsetX + $width -gt 96 -or $offsetY + $height -gt 96) { throw "Pose exceeds logical box" }
        $slotX = $col * 96; $slotY = $row * 56
        $region = [Drawing.Rectangle]::new($slotX, $slotY, $width, $height)
        $graphics.DrawImage($source, $region, $left, $top, $right - $left + 1, $bottom - $top + 1, [Drawing.GraphicsUnit]::Pixel)
        $key = "player/$($directions[$row])/$($poses[$col])"
        $frames[$key] = @{
            frame = @{x = $slotX; y = $slotY; w = $width; h = $height}
            rotated = $false; trimmed = $true
            spriteSourceSize = @{x = $offsetX; y = $offsetY; w = $width; h = $height}
            sourceSize = @{w = 96; h = 96}
        }
    }
}

function Paint-Plate($color, [double[]]$coordinates) {
    $points = for ($i = 0; $i -lt $coordinates.Length; $i += 2) {
        [Drawing.PointF]::new($slotX + $coordinates[$i], $slotY + 6 + $coordinates[$i + 1])
    }
    $brush = [Drawing.SolidBrush]::new([Drawing.ColorTranslator]::FromHtml($color))
    try { $graphics.FillPolygon($brush, [Drawing.PointF[]]$points) } finally { $brush.Dispose() }
}

function Paint-Barrel($angle) {
    $forwardX = [Math]::Cos($angle)
    $forwardY = 0.75 * [Math]::Sin($angle)
    $sideX = -[Math]::Sin($angle)
    $sideY = 0.75 * [Math]::Cos($angle)
    function Project-Barrel([double[]]$vertices) {
        for ($i = 0; $i -lt $vertices.Length; $i += 3) {
            $forward, $side, $height = $vertices[$i..($i + 2)]
            24 + $forward * $forwardX + $side * $sideX
            14 + $forward * $forwardY + $side * $sideY - $height
        }
    }
    Paint-Plate '#08141c' (Project-Barrel @(0,-4,3, 18,-4,3, 18,4,3, 18,4,-3, 0,4,-3))
    Paint-Plate '#285054' (Project-Barrel @(1,-3,2, 16,-3,2, 16,3,2, 1,3,2))
    Paint-Plate '#132e38' (Project-Barrel @(1,3,2, 16,3,2, 16,3,-2, 1,3,-2))
    Paint-Plate '#79a69d' (Project-Barrel @(14,-4,3, 18,-4,3, 18,4,3, 14,4,3))
    Paint-Plate '#4d7375' (Project-Barrel @(18,-4,3, 18,4,3, 18,4,-3, 18,-4,-3))
    Paint-Plate '#08141c' (Project-Barrel @(18,-2.5,1.5, 18,2.5,1.5, 18,2.5,-1.5, 18,-2.5,-1.5))
}

for ($heading = 0; $heading -lt 16; $heading++) {
    $angle = $heading * [Math]::PI / 8
    $slotX = $heading % 8 * 48; $slotY = 224 + [Math]::Floor($heading / 8) * 40
    Paint-Plate '#071318' @(15,12, 22,14, 22,20, 9,22, 8,19)
    Paint-Plate '#29464a' @(15,13, 19,15, 17,18, 9,20, 10,18)
    Paint-Plate '#071318' @(20,15, 27,14, 36,23, 34,26, 27,25)
    Paint-Plate '#3e6263' @(27,16, 35,23, 31,24, 24,18)
    Paint-Plate '#85ada2' @(28,19, 34,23, 31,24, 27,21)
    Paint-Plate '#071318' @(19,14, 25,16, 24,25, 17,28, 13,26)
    Paint-Plate '#33565a' @(19,16, 23,18, 21,24, 15,26, 15,24)
    Paint-Plate '#6d968e' @(17,22, 20,21, 19,24, 15,26)
    if ([Math]::Sin($angle) -lt -0.1) { Paint-Barrel $angle }
    Paint-Plate '#071318' @(13,12, 18,7, 26,6, 32,10, 31,17, 22,21, 15,17)
    Paint-Plate '#315b60' @(15,12, 19,8, 26,7, 31,10, 25,14, 18,16)
    Paint-Plate '#719991' @(18,10, 25,7, 30,9, 25,12, 20,13)
    Paint-Plate '#193039' @(18,16, 25,14, 30,12, 30,17, 22,20)
    Paint-Plate '#76cdb4' @(16,13, 19,12, 20,14, 17,15)
    if ([Math]::Sin($angle) -ge -0.1) { Paint-Barrel $angle }
    $frames["turret/$heading"] = @{
        frame = @{x = [int]$slotX; y = [int]$slotY; w = 48; h = 40}
        rotated = $false; trimmed = $false
        sourceSize = @{w = 48; h = 40}
    }
}

$target = Join-Path $root 'public/assets/dungeon/p3'
$graphics.Dispose()
$atlas.Save("$target/skills-v1.png", [Drawing.Imaging.ImageFormat]::Png)
$atlas.Dispose()
$source.Dispose()
$data = @{frames = $frames; meta = @{image = 'skills-v1.png'; size = @{w = 384; h = 304}; scale = '1'}}
$data | ConvertTo-Json -Depth 8 -Compress | Set-Content -Encoding utf8NoBOM "$target/skills-v1.json"
