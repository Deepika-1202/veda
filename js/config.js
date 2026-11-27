/* Edit this file to personalize the surprise and tune the mosaic. */
window.BIRTHDAY_CONFIG = {
  name: "Veda Anvitha",
  title: "Happy Birthday {name}",
  subtitle: "Our Little Princess, you are My World",

  // Paths are relative to index.html. Replace these filenames with your own local photos.
  photos: [
    "assets/images/photo-01.jpeg",
    "assets/images/photo-02.jpeg",
    "assets/images/photo-03.jpeg",
    "assets/images/photo-04.jpeg",
    "assets/images/photo-05.jpeg",
    "assets/images/photo-06.jpeg",
    "assets/images/photo-07.jpeg",
    "assets/images/photo-08.jpeg",
    "assets/images/photo-09.jpeg",
    "assets/images/photo-10.jpg",
    "assets/images/photo-11.jpeg",
    "assets/images/photo-12.jpeg",
    "assets/images/photo-13.jpeg",
    "assets/images/photo14.jpeg",
    "assets/images/photo-15.jpeg",
    "assets/images/photo-16.jpeg",
    "assets/images/photo-17.jpeg",
    "assets/images/photo-18.jpeg",
    "assets/images/photo-19.jpeg",
    "assets/images/photo-20.jpeg"
  ],
  // Use a separate portrait path, or set this to a path in photos to use one of the mosaic photos.
  mainPortrait: "assets/images/veda-main.jpeg",

  mosaic: {
    tileCount: 1500,         // Approximate number of visible photo tiles.
    tileWidth: 20,           // Preferred tile width in output pixels; tileCount balances the grid.
    tileHeight: 20,          // Preferred tile height in output pixels.
    resolution: 1200,        // Long edge of the exported mosaic in pixels.
    matchingAccuracy: 0.95,  // 0 = varied matches; 1 = closest average-color match.
    animationDuration: 4000  // Milliseconds for the full tile assembly.
  },

  colors: {
    deepRed: "#26050b",
    cherryRed: "#d33f50",
    burgundy: "#4a0917",
    gold: "#f3cb78",
    warmLight: "#fff0c1"
  },

  celebration: {
    fireworksIntensity: 1,  // 0.5 = subtle, 1 = standard, 2 = exuberant.
    balloonCount: 16,
    confettiSpeed: 1
  },

  // Replace the MP3 or update this path any time to change the local song.
  music: {
    file: "assets/music/birthday-music.mp3",
    volume: 0.45
  }
};
