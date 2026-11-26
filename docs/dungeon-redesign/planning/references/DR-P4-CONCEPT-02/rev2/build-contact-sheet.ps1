$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$items = @(
  @{ File = 'binder-closed-rise.png'; Label = 'Khép / Bay lên' },
  @{ File = 'binder-slam.png'; Label = 'Giáng' },
  @{ File = 'binder-open.png'; Label = 'Mở' },
  @{ File = 'binder-stuck.png'; Label = 'Kẹt' },
  @{ File = 'seal-mark.png'; Label = 'Ấn tích' }
)
$cellW = 440
$cellH = 400
$labelH = 56
$cols = 3
$rows = [Math]::Ceiling($items.Count / $cols)
$sheet = [System.Drawing.Bitmap]::new($cols * $cellW, $rows * ($cellH + $labelH))
$graphics = [System.Drawing.Graphics]::FromImage($sheet)
$graphics.Clear([System.Drawing.Color]::FromArgb(34, 35, 42))
$graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
$font = [System.Drawing.Font]::new('Segoe UI', 18, [System.Drawing.FontStyle]::Bold)
$brush = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(242, 242, 244))
$format = [System.Drawing.StringFormat]::new()
$format.Alignment = [System.Drawing.StringAlignment]::Center
$format.LineAlignment = [System.Drawing.StringAlignment]::Center

try {
  for ($i = 0; $i -lt $items.Count; $i++) {
    $item = $items[$i]
    $image = [System.Drawing.Image]::FromFile((Join-Path $here $item.File))
    try {
      $col = $i % $cols
      $row = [Math]::Floor($i / $cols)
      $x = $col * $cellW
      $y = $row * ($cellH + $labelH)
      $pad = 22
      $scale = [Math]::Min(($cellW - 2 * $pad) / $image.Width, ($cellH - 2 * $pad) / $image.Height)
      $w = [int][Math]::Round($image.Width * $scale)
      $h = [int][Math]::Round($image.Height * $scale)
      $dest = [System.Drawing.Rectangle]::new($x + [int](($cellW - $w) / 2), $y + [int](($cellH - $h) / 2), $w, $h)
      $graphics.DrawImage($image, $dest)
      $labelRect = [System.Drawing.RectangleF]::new([single]$x, [single]($y + $cellH), [single]$cellW, [single]$labelH)
      $graphics.DrawString($item.Label, $font, $brush, $labelRect, $format)
    } finally {
      $image.Dispose()
    }
  }
  $sheet.Save((Join-Path $here 'concept-sheet.png'), [System.Drawing.Imaging.ImageFormat]::Png)
} finally {
  $format.Dispose()
  $brush.Dispose()
  $font.Dispose()
  $graphics.Dispose()
  $sheet.Dispose()
}
