(function () {
  "use strict";

  function loadImage(src) {
    return new Promise(function (resolve, reject) {
      var image = new Image();
      image.onload = function () { resolve(image); };
      image.onerror = function () { reject(new Error("Could not load image: " + src)); };
      image.src = src;
    });
  }

  function averageColor(image) {
    var sample = document.createElement("canvas");
    sample.width = 20;
    sample.height = 20;
    var context = sample.getContext("2d", { willReadFrequently: true });
    context.drawImage(image, 0, 0, sample.width, sample.height);
    var pixels = context.getImageData(0, 0, sample.width, sample.height).data;
    var red = 0, green = 0, blue = 0, count = 0;
    for (var i = 0; i < pixels.length; i += 4) {
      if (pixels[i + 3] < 100) continue;
      red += pixels[i];
      green += pixels[i + 1];
      blue += pixels[i + 2];
      count++;
    }
    return [red / count, green / count, blue / count];
  }

  function colorDistance(left, right) {
    var red = left[0] - right[0];
    var green = left[1] - right[1];
    var blue = left[2] - right[2];
    return red * red * 0.3 + green * green * 0.59 + blue * blue * 0.11;
  }

  function cropFor(image, aspect) {
    var imageAspect = image.width / image.height;
    if (imageAspect > aspect) {
      var width = image.height * aspect;
      return [(image.width - width) / 2, 0, width, image.height];
    }
    var height = image.width / aspect;
    return [0, (image.height - height) / 2, image.width, height];
  }

  function PhotoMosaic(canvas, settings, colors) {
    this.canvas = canvas;
    this.context = canvas.getContext("2d", { alpha: false });
    this.settings = settings;
    this.colors = colors;
    this.tiles = [];
    this.width = 0;
    this.height = 0;
    this.drawn = 0;
  }

  PhotoMosaic.prototype.prepare = function (portrait, photos) {
    if (!portrait || !photos.length) throw new Error("A main portrait and at least one tile photo are required.");
    var ratio = portrait.width / portrait.height;
    var resolution = Math.max(360, Math.min(2400, Number(this.settings.resolution) || 1200));
    this.width = ratio >= 1 ? resolution : Math.round(resolution * ratio);
    this.height = ratio >= 1 ? Math.round(resolution / ratio) : resolution;
    this.canvas.width = this.width;
    this.canvas.height = this.height;

    var preferredWidth = Math.max(8, Number(this.settings.tileWidth) || 30);
    var preferredHeight = Math.max(8, Number(this.settings.tileHeight) || 30);
    var targetCount = Math.max(100, Math.min(8000, Number(this.settings.tileCount) || 1500));
    var preferredCount = (this.width / preferredWidth) * (this.height / preferredHeight);
    var requested = Math.max(100, Math.min(targetCount, preferredCount));
    var columns = Math.max(10, Math.round(Math.sqrt(requested * ratio)));
    var rows = Math.max(10, Math.round(requested / columns));
    var tileWidth = this.width / columns;
    var tileHeight = this.height / rows;

    var sampleCanvas = document.createElement("canvas");
    sampleCanvas.width = columns;
    sampleCanvas.height = rows;
    var sampleContext = sampleCanvas.getContext("2d", { willReadFrequently: true });
    sampleContext.drawImage(portrait, 0, 0, columns, rows);
    var targets = sampleContext.getImageData(0, 0, columns, rows).data;
    var candidates = photos.map(function (image) {
      return { image: image, color: averageColor(image) };
    });
    var accuracy = Math.max(0, Math.min(1, Number(this.settings.matchingAccuracy) || 0));
    var variety = Math.max(1, Math.ceil(candidates.length * (1 - accuracy) * 0.65));
    this.tiles = [];

    for (var y = 0; y < rows; y++) {
      for (var x = 0; x < columns; x++) {
        var pixel = (y * columns + x) * 4;
        var target = [targets[pixel], targets[pixel + 1], targets[pixel + 2]];
        var ranked = candidates.map(function (candidate, index) {
          return { image: candidate.image, index: index, distance: colorDistance(target, candidate.color) };
        }).sort(function (a, b) { return a.distance - b.distance; });
        var pick = ranked[Math.floor(Math.random() * variety)];
        this.tiles.push({
          image: pick.image, photoIndex: pick.index, x: x * tileWidth, y: y * tileHeight,
          width: tileWidth + 0.35, height: tileHeight + 0.35,
          crop: cropFor(pick.image, tileWidth / tileHeight),
          tint: target
        });
      }
    }

    var usage = new Map();
    this.tiles.forEach(function (tile) {
      usage.set(tile.image, (usage.get(tile.image) || 0) + 1);
    });
    var minimumUsage = Math.min(25, Math.floor(this.tiles.length / photos.length));
    photos.forEach(function (image, photoIndex) {
      var count = usage.get(image) || 0;
      while (count < minimumUsage) {
        var replacement = this.tiles.find(function (tile) { return usage.get(tile.image) > minimumUsage; });
        if (!replacement) break;
        usage.set(replacement.image, usage.get(replacement.image) - 1);
        replacement.image = image;
        replacement.photoIndex = photoIndex;
        usage.set(image, ++count);
      }
    }, this);

    var sourceLayouts = new Map();
    var sourceSlots = new Map();
    photos.forEach(function (image) {
      sourceLayouts.set(image, {
        crop: cropFor(image, tileWidth / tileHeight),
        columns: Math.ceil(Math.sqrt(usage.get(image) || 1))
      });
    });
    this.tiles.forEach(function (tile) {
      var layout = sourceLayouts.get(tile.image);
      var slot = sourceSlots.get(tile.image) || 0;
      var sourceColumn = slot % layout.columns;
      var sourceRow = Math.floor(slot / layout.columns);
      var sourceWidth = layout.crop[2] / layout.columns;
      var sourceHeight = layout.crop[3] / layout.columns;
      tile.crop = [
        layout.crop[0] + sourceColumn * sourceWidth,
        layout.crop[1] + sourceRow * sourceHeight,
        sourceWidth,
        sourceHeight
      ];
      tile.sourceSlot = slot;
      tile.sourceColumns = layout.columns;
      sourceSlots.set(tile.image, slot + 1);
    });

    this.tiles.sort(function (a, b) {
      var centerX = this.width / 2, centerY = this.height / 2;
      var da = Math.hypot(a.x + a.width / 2 - centerX, a.y + a.height / 2 - centerY);
      var db = Math.hypot(b.x + b.width / 2 - centerX, b.y + b.height / 2 - centerY);
      return da - db;
    }.bind(this));

    this.context.fillStyle = this.colors.deepRed;
    this.context.fillRect(0, 0, this.width, this.height);
    this.drawn = 0;
  };

  PhotoMosaic.prototype.drawTileAt = function (context, tile, x, y, width, height) {
    var crop = tile.crop;
    context.drawImage(tile.image, crop[0], crop[1], crop[2], crop[3], x, y, width, height);
    context.fillStyle = "rgba(" + tile.tint[0] + "," + tile.tint[1] + "," + tile.tint[2] + ",0.3)";
    context.fillRect(x, y, width, height);
  };

  PhotoMosaic.prototype.drawTile = function (tile) {
    this.drawTileAt(this.context, tile, tile.x, tile.y, tile.width, tile.height);
  };

  PhotoMosaic.prototype.drawAll = function () {
    this.context.fillStyle = this.colors.deepRed;
    this.context.fillRect(0, 0, this.width, this.height);
    this.tiles.forEach(this.drawTile.bind(this));
    this.drawn = this.tiles.length;
  };

  PhotoMosaic.prototype.assemble = function (flightCanvas, photoCards, targetRect, duration) {
    var self = this;
    return new Promise(function (resolve) {
      try {
        var ratio = Math.min(window.devicePixelRatio || 1, 1.5);
        flightCanvas.width = Math.round(window.innerWidth * ratio);
        flightCanvas.height = Math.round(window.innerHeight * ratio);
        var context = flightCanvas.getContext("2d");
        context.setTransform(ratio, 0, 0, ratio, 0, 0);
        var tileMotion = self.tiles.map(function (tile) {
          var card = photoCards[tile.photoIndex];
          if (!card) throw new Error("Could not find the starting photo for a mosaic tile.");
          var cellWidth = card.width / tile.sourceColumns;
          var cellHeight = card.height / tile.sourceColumns;
          var aspect = tile.width / tile.height;
          var sourceWidth = Math.min(cellWidth, cellHeight * aspect) * 0.92;
          var sourceHeight = sourceWidth / aspect;
          var sourceColumn = tile.sourceSlot % tile.sourceColumns;
          var sourceRow = Math.floor(tile.sourceSlot / tile.sourceColumns);
          var destinationX = targetRect.left + (tile.x / self.width) * targetRect.width;
          var destinationY = targetRect.top + (tile.y / self.height) * targetRect.height;
          return {
            tile: tile,
            startX: card.left + (sourceColumn + 0.5) * cellWidth - sourceWidth / 2,
            startY: card.top + (sourceRow + 0.5) * cellHeight - sourceHeight / 2,
            startWidth: sourceWidth,
            startHeight: sourceHeight,
            endX: destinationX,
            endY: destinationY,
            endWidth: (tile.width / self.width) * targetRect.width,
            endHeight: (tile.height / self.height) * targetRect.height,
            stagger: ((tile.photoIndex * 11 + tile.sourceSlot * 7) % 29) / 29 * 0.16
          };
        });
        var started = performance.now();
        var animationDuration = Math.max(500, Number(duration) || 4000);

        function frame(now) {
          try {
            var progress = Math.min(1, (now - started) / animationDuration);
            context.clearRect(0, 0, window.innerWidth, window.innerHeight);
            tileMotion.forEach(function (motion) {
              var localProgress = Math.max(0, Math.min(1, (progress - motion.stagger) / (1 - motion.stagger)));
              var eased = localProgress * localProgress * (3 - 2 * localProgress);
              var tile = motion.tile;
              context.globalAlpha = 0.72 + 0.28 * localProgress;
              self.drawTileAt(
                context,
                tile,
                motion.startX + (motion.endX - motion.startX) * eased,
                motion.startY + (motion.endY - motion.startY) * eased,
                motion.startWidth + (motion.endWidth - motion.startWidth) * eased,
                motion.startHeight + (motion.endHeight - motion.startHeight) * eased
              );
            });
            context.globalAlpha = 1;
            if (progress < 1) {
              requestAnimationFrame(frame);
            } else {
              self.drawAll();
              resolve();
            }
          } catch (error) {
            reject(error);
          }
        }

        requestAnimationFrame(frame);
      } catch (error) {
        reject(error);
      }
    });
  };

  window.PhotoMosaic = PhotoMosaic;
  window.loadBirthdayImage = loadImage;
}());
