# BakeFlow Icons

This folder contains the PWA icons for BakeFlow.

## Required Icons

The following PNG icons are needed for the PWA to work properly:

- icon-72.png (72x72)
- icon-96.png (96x96)
- icon-128.png (128x128)
- icon-144.png (144x144)
- icon-152.png (152x152)
- icon-192.png (192x192)
- icon-384.png (384x384)
- icon-512.png (512x512)

## Generating Icons

To generate the required PNG icons from the SVG:

1. **Using an online tool:**
   - Visit https://realfavicongenerator.net/
   - Upload `icon.svg`
   - Download the generated icons
   - Replace the placeholder files in this folder

2. **Using ImageMagick (command line):**
   ```bash
   magick icon.svg -resize 72x72 icon-72.png
   magick icon.svg -resize 96x96 icon-96.png
   magick icon.svg -resize 128x128 icon-128.png
   magick icon.svg -resize 144x144 icon-144.png
   magick icon.svg -resize 152x152 icon-152.png
   magick icon.svg -resize 192x192 icon-192.png
   magick icon.svg -resize 384x384 icon-384.png
   magick icon.svg -resize 512x512 icon-512.png
   ```

3. **Using a design tool:**
   - Open `icon.svg` in Figma, Sketch, or Adobe Illustrator
   - Export at the required sizes
   - Save as PNG in this folder

## Icon Design

The current icon features:
- White background
- Dark gray circle with a simple baking utensil/shape
- Minimalist design matching the app's aesthetic

Feel free to customize the icon to better represent your brand.
