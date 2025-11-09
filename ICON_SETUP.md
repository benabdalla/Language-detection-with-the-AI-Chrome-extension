# Quick Icon Setup

Since Chrome extensions require PNG files, you have two options:

## Option 1: Use Online Icon Generator (Easiest)
1. Visit: https://www.favicon-generator.org/
2. Upload any image or use their icon creator
3. Download the generated icons
4. Rename them to: icon16.png, icon48.png, icon128.png
5. Place in this folder

## Option 2: Create Simple Colored Squares
1. Open Paint (Windows)
2. Create a new image: 128x128 pixels
3. Fill with a color (e.g., purple #667eea)
4. Add text "🌍" or "Aa"
5. Save as icon128.png
6. Resize to 48x48 and save as icon48.png
7. Resize to 16x16 and save as icon16.png

## Option 3: Use This PowerShell Script

Run this in PowerShell from the extension folder to create simple placeholder icons:

```powershell
# This creates basic colored PNG icons
Add-Type -AssemblyName System.Drawing

$sizes = @(16, 48, 128)
foreach ($size in $sizes) {
    $bitmap = New-Object System.Drawing.Bitmap($size, $size)
    $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
    $graphics.Clear([System.Drawing.Color]::FromArgb(102, 126, 234))
    $graphics.Dispose()
    $bitmap.Save("$PSScriptRoot\icon$size.png", [System.Drawing.Imaging.ImageFormat]::Png)
    $bitmap.Dispose()
}
Write-Host "Icons created successfully!"
```

## Option 4: Download Free Icons
- https://www.flaticon.com/ (search "language" or "globe")
- https://icons8.com/ (free with attribution)
- Download in 3 sizes: 16px, 48px, 128px

## Temporary Solution
The extension will still work without icons, but Chrome will show a default placeholder icon.
