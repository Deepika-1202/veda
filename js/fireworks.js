(function () {
  "use strict";

  function Celebration(canvas, settings, colors) {
    this.canvas = canvas;
    this.context = canvas.getContext("2d");
    this.settings = settings;
    this.colors = colors;
    this.particles = [];
    this.balloons = [];
    this.running = false;
    this.frame = 0;
    this.resize = this.resize.bind(this);
    window.addEventListener("resize", this.resize);
    this.resize();
  }

  Celebration.prototype.resize = function () {
    var ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    this.canvas.width = Math.round(window.innerWidth * ratio);
    this.canvas.height = Math.round(window.innerHeight * ratio);
    this.canvas.style.width = window.innerWidth + "px";
    this.canvas.style.height = window.innerHeight + "px";
    this.context.setTransform(ratio, 0, 0, ratio, 0, 0);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
  };

  Celebration.prototype.burst = function (x, y, count, palette, cracker) {
    for (var i = 0; i < count; i++) {
      var angle = Math.random() * Math.PI * 2;
      var speed = 1.1 + Math.random() * (cracker ? 5.5 : 3.9);
      this.particles.push({
        x: x, y: y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
        life: 45 + Math.random() * 48, maxLife: 95,
        size: 1 + Math.random() * (cracker ? 2.8 : 2),
        color: palette[Math.floor(Math.random() * palette.length)],
        shape: cracker && Math.random() > .5 ? "square" : "dot",
        gravity: cracker ? .055 : .025
      });
    }
  };

  Celebration.prototype.launch = function () {
    var palette = [this.colors.gold, this.colors.warmLight, this.colors.cherryRed, "#fff5db"];
    var intensity = Math.max(.4, Math.min(2, Number(this.settings.fireworksIntensity) || 1));
    var balloonCount = Math.max(0, Math.min(60, Number(this.settings.balloonCount) || 0));
    var confettiSpeed = Math.max(.3, Math.min(3, Number(this.settings.confettiSpeed) || 1));
    var self = this;
    this.running = true;
    this.balloons = [];
    for (var i = 0; i < balloonCount; i++) {
      this.balloons.push({
        x: Math.random() * this.width,
        y: this.height + Math.random() * this.height,
        size: 14 + Math.random() * 20,
        speed: (.45 + Math.random() * .85) * confettiSpeed,
        sway: Math.random() * Math.PI * 2,
        color: Math.random() > .48 ? this.colors.cherryRed : this.colors.gold
      });
    }
    this.interval = window.setInterval(function () {
      if (Math.random() < .72) {
        var side = Math.random() > .5 ? .13 : .87;
        self.burst(self.width * (side + (Math.random() - .5) * .12), self.height * (.12 + Math.random() * .44), Math.round(54 * intensity), palette, false);
      }
    }, 850);
    this.burst(this.width * .12, this.height * .6, Math.round(88 * intensity), palette, true);
    this.burst(this.width * .88, this.height * .57, Math.round(88 * intensity), palette, true);
    this.draw();
  };

  Celebration.prototype.draw = function () {
    if (!this.running) return;
    var context = this.context;
    var self = this;
    context.clearRect(0, 0, this.width, this.height);
    this.frame++;

    if (this.frame % 2 === 0 && Math.random() < .76) {
      var palette = [this.colors.gold, this.colors.warmLight, this.colors.cherryRed, "#fff5db"];
      this.particles.push({
        x: Math.random() * this.width, y: -8, vx: (Math.random() - .5) * 1.5,
        vy: .7 + Math.random() * 1.8 * this.settings.confettiSpeed,
        life: 220, maxLife: 220, size: 2 + Math.random() * 5,
        color: palette[Math.floor(Math.random() * palette.length)],
        shape: "confetti", gravity: .004, spin: Math.random() * 6
      });
    }

    this.particles = this.particles.filter(function (particle) {
      particle.x += particle.vx;
      particle.y += particle.vy;
      particle.vy += particle.gravity;
      particle.vx *= .994;
      particle.life--;
      if (particle.life <= 0) return false;
      var alpha = Math.min(1, particle.life / 24);
      context.globalAlpha = alpha;
      context.fillStyle = particle.color;
      context.shadowBlur = particle.shape === "confetti" ? 5 : 12;
      context.shadowColor = particle.color;
      if (particle.shape === "confetti") {
        context.save();
        context.translate(particle.x, particle.y);
        context.rotate(particle.spin + self.frame * .025);
        context.fillRect(-particle.size / 2, -particle.size / 2, particle.size, particle.size * .55);
        context.restore();
      } else {
        context.beginPath();
        context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        context.fill();
      }
      return true;
    });
    context.shadowBlur = 0;
    context.globalAlpha = 1;

    this.balloons = this.balloons.filter(function (balloon) {
      balloon.y -= balloon.speed;
      balloon.sway += .018;
      balloon.x += Math.sin(balloon.sway) * .35;
      if (balloon.y < -balloon.size * 3) return false;
      context.globalAlpha = .68;
      context.fillStyle = balloon.color;
      context.shadowColor = balloon.color;
      context.shadowBlur = 12;
      context.beginPath();
      context.ellipse(balloon.x, balloon.y, balloon.size * .68, balloon.size * .86, 0, 0, Math.PI * 2);
      context.fill();
      context.shadowBlur = 0;
      context.strokeStyle = "rgba(255,232,193,.55)";
      context.lineWidth = 1;
      context.beginPath();
      context.moveTo(balloon.x, balloon.y + balloon.size * .82);
      context.lineTo(balloon.x + Math.sin(balloon.sway) * 4, balloon.y + balloon.size * 2.2);
      context.stroke();
      return true;
    });
    context.globalAlpha = 1;
    requestAnimationFrame(function () { self.draw(); });
  };

  Celebration.prototype.crackers = function () {
    var palette = [this.colors.gold, this.colors.warmLight, this.colors.cherryRed, "#fff5db"];
    this.burst(this.width * .17, this.height * .62, 115, palette, true);
    this.burst(this.width * .83, this.height * .58, 115, palette, true);
    this.burst(this.width * .5, this.height * .23, 100, palette, true);
  };

  window.BirthdayCelebration = Celebration;
}());
