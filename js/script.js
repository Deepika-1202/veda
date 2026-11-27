(function () {
  "use strict";

  var config = window.BIRTHDAY_CONFIG;
  var opening = document.getElementById("opening");
  var photoCloud = document.getElementById("photo-cloud");
  var flightCanvas = document.getElementById("tile-flight-canvas");
  var loadingNote = document.getElementById("loading-note");
  var scene = document.getElementById("birthday-scene");
  var frame = document.getElementById("mosaic-frame");
  var canvas = document.getElementById("mosaic-canvas");
  var copy = document.getElementById("birthday-copy");
  var audio = document.getElementById("birthday-audio");
  var musicButton = document.getElementById("music-toggle");
  var volume = document.getElementById("music-volume");
  var loadedPhotos = [];
  var mosaic;
  var celebration;
  var started = false;
  var musicAvailable = true;

  document.documentElement.style.setProperty("--red-deep", config.colors.deepRed);
  document.documentElement.style.setProperty("--cherry", config.colors.cherryRed);
  document.documentElement.style.setProperty("--burgundy", config.colors.burgundy);
  document.documentElement.style.setProperty("--gold", config.colors.gold);
  document.documentElement.style.setProperty("--gold-light", config.colors.warmLight);

  function setStatus(message, isError) {
    loadingNote.textContent = message;
    loadingNote.classList.toggle("is-error", Boolean(isError));
    loadingNote.hidden = !message && !isError;
  }

  function makePhotoCards(images) {
    var positions = [
      [4, 8], [19, 13], [34, 5], [53, 8], [72, 10], [87, 7],
      [7, 37], [25, 34], [73, 36], [90, 39], [1, 68], [17, 72],
      [34, 80], [53, 77], [72, 72], [88, 70], [5, 88], [27, 91],
      [67, 91], [88, 91]
    ];
    images.forEach(function (image, index) {
      var card = document.createElement("div");
      var imageNode = document.createElement("img");
      var position = positions[index % positions.length];
      var left = Math.max(12, Math.min(88, position[0]));
      var top = Math.max(12, Math.min(88, position[1]));
      card.className = "memory-photo";
      card.style.left = left + "%";
      card.style.top = top + "%";
      card.style.setProperty("--angle", ((index % 2 ? -1 : 1) * (3 + index % 6)) + "deg");
      card.style.setProperty("--drift-time", (6 + index % 5) + "s");
      card.style.setProperty("--drift-delay", (-index % 7) + "s");
      imageNode.src = image.src;
      imageNode.alt = "";
      card.appendChild(imageNode);
      photoCloud.appendChild(card);
    });
  }

  function loadLocalPhotos() {
    var photoRequests = config.photos.map(function (path) {
      return window.loadBirthdayImage(path).then(function (image) { return { path: path, image: image }; });
    });
    var portraitRequest = window.loadBirthdayImage(config.mainPortrait);
    return Promise.all([Promise.allSettled(photoRequests), portraitRequest]).then(function (results) {
      var outcomes = results[0];
      var portrait = results[1];
      var missing = outcomes.filter(function (result) { return result.status === "rejected"; });
      loadedPhotos = outcomes.filter(function (result) { return result.status === "fulfilled"; })
        .map(function (result) { return result.value.image; });
      if (missing.length) {
        var paths = missing.map(function (result, index) {
          return config.photos[outcomes.indexOf(result)];
        });
        setStatus("Some photos could not be loaded: " + paths.join(", ") + ". Check the filenames in js/config.js.", true);
      } else {
        setStatus("", false);
      }
      if (!loadedPhotos.length) throw new Error("No mosaic photos could be loaded. Check the local photo paths in js/config.js.");
      makePhotoCards(loadedPhotos);
      portrait.id = "clear-portrait";
      portrait.className = "clear-portrait";
      portrait.alt = "Original clear portrait of Veda";
      frame.appendChild(portrait);
      mosaic = new window.PhotoMosaic(canvas, config.mosaic, config.colors);
      mosaic.prepare(portrait, loadedPhotos);
      document.getElementById("birthday-title").textContent = config.title.replace("{name}", config.name);
      document.getElementById("birthday-subtitle").textContent = config.subtitle;
      audio.src = config.music.file;
      audio.volume = Math.max(0, Math.min(1, Number(config.music.volume) || 0));
      volume.value = String(audio.volume);
      musicButton.disabled = false;
      startMusic();
      celebration = new window.BirthdayCelebration(
        document.getElementById("celebration-canvas"), config.celebration, config.colors
      );
      window.setTimeout(beginSurprise, 1000);
    });
  }

  function startMusic() {
    if (!musicAvailable) return;
    audio.play().then(function () {
      musicButton.classList.add("is-playing");
      musicButton.setAttribute("aria-label", "Pause birthday music");
    }).catch(function (error) {
      if (error.name === "NotAllowedError") {
        musicButton.disabled = false;
        musicButton.title = "Your browser blocked autoplay. Use this control to play music.";
        musicButton.setAttribute("aria-label", "Play birthday music");
        return;
      }
      musicAvailable = false;
      musicButton.disabled = true;
      musicButton.title = "Add " + config.music.file + " to enable birthday music.";
      musicButton.setAttribute("aria-label", "Birthday music file not found");
      setStatus("The surprise is ready. Add " + config.music.file + " to enable the music.", true);
    });
  }

  function startFinale() {
    window.setTimeout(function () {
      celebration.launch();
      window.setTimeout(function () { celebration.crackers(); }, 1150);
      window.setTimeout(function () {
        scene.classList.add("is-celebrating");
        copy.classList.add("is-revealing");
      }, 3400);
    }, 1300);
  }

  function beginSurprise() {
    if (started || !mosaic) return;
    started = true;
    var photoCards = Array.prototype.map.call(photoCloud.children, function (card) {
      var bounds = card.getBoundingClientRect();
      return { left: bounds.left, top: bounds.top, width: bounds.width, height: bounds.height };
    });
    opening.classList.add("is-gathering");
    scene.classList.add("is-visible");
    requestAnimationFrame(function () {
      var targetRect = canvas.getBoundingClientRect();
      mosaic.assemble(
        flightCanvas,
        photoCards,
        targetRect,
        Math.max(1000, Number(config.mosaic.animationDuration) || 4000)
      ).then(function () {
        frame.classList.add("is-revealed");
        flightCanvas.classList.add("is-fading");
        window.setTimeout(function () {
          opening.hidden = true;
          frame.classList.add("is-portrait-revealed");
          window.setTimeout(startFinale, 1000);
        }, 1500);
      }).catch(function (error) {
        setStatus("The photo mosaic could not be completed: " + error.message, true);
      });
    });
  }

  musicButton.addEventListener("click", function () {
    if (audio.paused) startMusic();
    else {
      audio.pause();
      musicButton.classList.remove("is-playing");
      musicButton.setAttribute("aria-label", "Play birthday music");
    }
  });

  volume.addEventListener("input", function () { audio.volume = Number(volume.value); });

  loadLocalPhotos().catch(function (error) {
    setStatus(error.message, true);
    console.error(error);
  });
}());
