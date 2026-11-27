# Veda Anvitha Birthday Mosaic

A self-contained birthday surprise built with HTML, CSS, vanilla JavaScript, and Canvas. Photos and music stay in this project; nothing is uploaded.

The 20 photos break into moving tiles that assemble into the portrait mosaic. After it completes, the original, unfiltered portrait appears.

## Run it

1. Open this folder in VS Code.
2. Install or enable the **Live Server** extension if needed.
3. In VS Code, right-click `index.html` and choose **Open with Live Server**. Opening through a local server makes browser asset loading more reliable than opening the file directly.
4. The photo sequence starts automatically after the local photos load.

## Publish on GitHub Pages

The site uses only relative paths, so it can be hosted as a static GitHub Pages site. Push this project folder to a GitHub repository, then enable Pages for the branch and folder containing `index.html`. Keep the image and music files in the project and match filename capitalization exactly.

## Add or replace photos

- Put your 20 mosaic photos in `assets/images/`.
- Put the portrait to recreate in `assets/images/`.
- Edit `photos` and `mainPortrait` in `js/config.js` to match the filenames exactly (including `.jpg` or `.jpeg`).
- To use one of the mosaic photos as the portrait, set `mainPortrait` to the same path used for that photo.
- Missing files are reported on the opening screen; the other photos can still be used if at least one mosaic photo and the portrait load.

The supplied photos have been copied into `assets/images/`; the original files in the project root have been left untouched.

## Add birthday music

A local MP3 supplied with the project is included at `assets/music/birthday-music.mp3`. Replace that file any time, or change `music.file` in `js/config.js` to another local MP3 path. The page attempts autoplay when the track loads; browsers that block autoplay still require the floating music control to start playback. Its slider adjusts volume.

## Customize

Edit `js/config.js` for the name and birthday copy, photo paths, portrait, tile count and dimensions, output resolution, color matching, assembly duration, colors, celebration intensity, balloon count, confetti speed, and music volume/path.

