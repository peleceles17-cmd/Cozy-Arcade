/**
 * ============================================================================
 * COZY ARCADE - CONTROLADOR PRINCIPAL SPA, MINIJUEGOS & AMBIENTE
 * ============================================================================
 * Arquitectura modular con Vanilla JavaScript:
 * 1. SoundEngine: Síntesis de audio relajante nativa (Web Audio API).
 * 2. WeatherEngine: Partículas ambientales para Sol, Noche y Lluvia.
 * 3. MomoManager: Mascota reactiva "Momo" con diálogos y animaciones.
 * 4. SPARouter: Navegación fluida entre Menú y los 4 Minijuegos.
 * 5. FireflyGame: Minijuego "Atrapa la Luciérnaga".
 * 6. GardenGame: Minijuego "El Jardín de las Flores".
 * 7. MemotestGame: Minijuego "Memotest Cozy".
 * 8. FoggyWindowGame: Minijuego "Limpia el Vidrio".
 */

// Esperar a que el DOM esté completamente cargado
document.addEventListener('DOMContentLoaded', () => {

  /* ==========================================================================
     1. MOTOR DE SONIDO (WEB AUDIO API) - 100% NATIVO Y RELAJANTE
     ========================================================================== */
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.enabled = true;
    }

    init() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
    }

    toggle() {
      this.enabled = !this.enabled;
      return this.enabled;
    }

    // Tono campana suave / destello
    playChime(freq = 520, duration = 0.6) {
      if (!this.enabled) return;
      this.init();

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.9, this.ctx.currentTime + duration);

      gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + duration);
    }

    // Suave sonido de brote / gota de agua
    playPop(freq = 320) {
      if (!this.enabled) return;
      this.init();

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.6, this.ctx.currentTime + 0.12);

      gain.gain.setValueAtTime(0.12, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.15);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.15);
    }

    // Acorde armónico relajante (para victorias y parejas)
    playCozyChord() {
      if (!this.enabled) return;
      const notes = [261.63, 329.63, 392.00, 523.25]; // Do - Mi - Sol - Do
      notes.forEach((note, idx) => {
        setTimeout(() => this.playChime(note, 1.2), idx * 70);
      });
    }

    // Sonido suave de brisa / liberación
    playBreeze() {
      if (!this.enabled) return;
      this.init();

      const bufferSize = this.ctx.sampleRate * 0.5;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * 0.03;
      }

      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(300, this.ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(800, this.ctx.currentTime + 0.3);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.06, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.5);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      noise.start();
    }
  }

  const sound = new SoundEngine();

  // Configurar botón de sonido en el encabezado
  const soundBtn = document.getElementById('sound-btn');
  const soundIcon = document.getElementById('sound-icon');
  const soundText = document.getElementById('sound-text');

  soundBtn.addEventListener('click', () => {
    const isEnabled = sound.toggle();
    soundIcon.textContent = isEnabled ? '🔔' : '🔕';
    soundText.textContent = isEnabled ? 'Sonido: ON' : 'Sonido: OFF';
    if (isEnabled) sound.playChime(640, 0.3);
  });


  /* ==========================================================================
     2. GESTOR DE CLIMA Y PARTÍCULAS AMBIENTALES
     ========================================================================== */
  class WeatherEngine {
    constructor() {
      this.canvas = document.getElementById('ambient-canvas');
      this.ctx = this.canvas.getContext('2d');
      this.currentWeather = 'sunny';
      this.particles = [];
      this.animId = null;

      this.resize();
      window.addEventListener('resize', () => this.resize());
      this.initParticles();
      this.animate();
    }

    resize() {
      this.canvas.width = window.innerWidth;
      this.canvas.height = window.innerHeight;
    }

    setWeather(weather) {
      this.currentWeather = weather;
      document.body.className = `theme-${weather}`;
      this.initParticles();
    }

    initParticles() {
      this.particles = [];
      const count = this.currentWeather === 'rainy' ? 70 : 45;

      for (let i = 0; i < count; i++) {
        this.particles.push({
          x: Math.random() * this.canvas.width,
          y: Math.random() * this.canvas.height,
          size: Math.random() * 3 + 1,
          speedY: this.currentWeather === 'rainy' ? Math.random() * 5 + 6 : (Math.random() * 0.4 + 0.2),
          speedX: this.currentWeather === 'rainy' ? -1.5 : (Math.random() * 0.6 - 0.3),
          opacity: Math.random() * 0.5 + 0.2,
          twinkle: Math.random() * 0.05 + 0.02
        });
      }
    }

    animate() {
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

      if (this.currentWeather === 'sunny') {
        // Polvo dorado solar flotando
        this.ctx.fillStyle = '#ffecb3';
        this.particles.forEach(p => {
          p.y -= p.speedY;
          p.x += Math.sin(p.y * 0.01) * 0.4;
          if (p.y < 0) p.y = this.canvas.height;
          if (p.x < 0) p.x = this.canvas.width;
          if (p.x > this.canvas.width) p.x = 0;

          this.ctx.beginPath();
          this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          this.ctx.fillStyle = `rgba(235, 195, 110, ${p.opacity})`;
          this.ctx.fill();
        });
      } else if (this.currentWeather === 'night') {
        // Estrellas titilantes
        this.particles.forEach(p => {
          p.opacity += p.twinkle;
          if (p.opacity > 0.8 || p.opacity < 0.2) p.twinkle = -p.twinkle;

          this.ctx.beginPath();
          this.ctx.arc(p.x, p.y, p.size * 0.8, 0, Math.PI * 2);
          this.ctx.fillStyle = `rgba(225, 235, 255, ${Math.max(0.1, p.opacity)})`;
          this.ctx.shadowBlur = 8;
          this.ctx.shadowColor = 'rgba(180, 210, 255, 0.6)';
          this.ctx.fill();
          this.ctx.shadowBlur = 0;
        });
      } else if (this.currentWeather === 'rainy') {
        // Gotas de lluvia diagonales y suaves
        this.ctx.strokeStyle = 'rgba(180, 220, 230, 0.35)';
        this.ctx.lineWidth = 1.5;

        this.particles.forEach(p => {
          this.ctx.beginPath();
          this.ctx.moveTo(p.x, p.y);
          this.ctx.lineTo(p.x + p.speedX * 3, p.y + p.speedY * 3);
          this.ctx.stroke();

          p.y += p.speedY;
          p.x += p.speedX;

          if (p.y > this.canvas.height) {
            p.y = -10;
            p.x = Math.random() * (this.canvas.width + 100);
          }
        });
      }

      this.animId = requestAnimationFrame(() => this.animate());
    }
  }

  const weatherEngine = new WeatherEngine();

  // Controladores de los botones del selector de clima
  const weatherBtns = document.querySelectorAll('.weather-btn');
  weatherBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      weatherBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const selectedWeather = btn.getAttribute('data-weather');
      weatherEngine.setWeather(selectedWeather);
      sound.playChime(480, 0.4);

      // Reacción de diálogo de Momo
      if (selectedWeather === 'sunny') {
        momo.say('¡El sol acaricia suavemente las hojas! Perfecto para un paseo ☀️');
      } else if (selectedWeather === 'night') {
        momo.say('La noche está serena y las estrellas nos acompañan ✨');
      } else if (selectedWeather === 'rainy') {
        momo.say('El sonido de la lluvia es el mejor arrullo para el alma 🌧️');
      }
    });
  });


  /* ==========================================================================
     3. GESTOR DE LA MASCOTA: "MOMO" (ESPÍRITU DEL BOSQUE)
     ========================================================================== */
  class MomoManager {
    constructor() {
      this.avatar = document.getElementById('momo-avatar');
      this.speech = document.getElementById('momo-speech');
      this.textEl = document.getElementById('momo-text');
      this.isHopping = false;

      this.quotes = [
        "Respira profundo... inhala paz, exhala tensión 🍃",
        "No hay prisa aquí. Cada momento tiene su propio tiempo 🍵",
        "¿Has bebido un vasito de agua hoy? Cuídate mucho 💧",
        "El bosque susurra que hoy será un día tranquilo 🌸",
        "Baja los hombros y suelta la mandíbula un instante ✨",
        "¡Me alegra muchísimo tener tu compañía por aquí! 🪵",
        "La paciencia es la flor más bonita del jardín 🌼",
        "Una taza de té caliente siempre reconforta el corazón ☕"
      ];

      this.initEvents();
    }

    initEvents() {
      this.avatar.addEventListener('click', () => {
        this.hop();
        sound.playPop(520);
        const randomQuote = this.quotes[Math.floor(Math.random() * this.quotes.length)];
        this.say(randomQuote);
      });
    }

    hop() {
      if (this.isHopping) return;
      this.isHopping = true;
      this.avatar.classList.add('momo-hop');
      setTimeout(() => {
        this.avatar.classList.remove('momo-hop');
        this.isHopping = false;
      }, 500);
    }

    say(message) {
      this.speech.style.animation = 'none';
      void this.speech.offsetWidth; // Forzar reflujo para reiniciar animación
      this.speech.style.animation = 'popIn 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)';
      this.textEl.textContent = message;
    }
  }

  const momo = new MomoManager();


  /* ==========================================================================
     4. ENRUTADOR Y NAVEGACIÓN SPA
     ========================================================================== */
  class SPARouter {
    constructor() {
      this.views = document.querySelectorAll('.spa-view');
      this.navBanner = document.getElementById('nav-banner');
      this.gameTitleEl = document.getElementById('current-game-title');
      this.globalBackBtn = document.getElementById('btn-global-back');
      this.brandLogo = document.getElementById('brand-logo');

      this.titles = {
        'view-menu': 'Menú Principal',
        'view-fireflies': 'Atrapa la Luciérnaga ✨',
        'view-garden': 'El Jardín de las Flores 🌸',
        'view-memotest': 'Memotest Cozy 🍵',
        'view-foggy': 'Limpia el Vidrio 🪟'
      };

      this.momoIntros = {
        'view-menu': '¡Bienvenid@ a Cozy Arcade! Elige cualquier rincón relajante 🍃',
        'view-fireflies': '¡Mira cómo flotan! Tócalas para llenar tu frasco de luz ✨',
        'view-garden': 'Siembra sin prisa. Cada toque hará florecer un color nuevo 🌸',
        'view-memotest': 'Tómate todo el tiempo que quieras para destapar las cartas 🍵',
        'view-foggy': 'Pasa tus dedos con suavidad para ver a través de la ventana 🪟'
      };

      this.initEvents();
    }

    initEvents() {
      // Tarjetas del menú principal
      document.querySelectorAll('.game-card').forEach(card => {
        card.addEventListener('click', () => {
          const target = card.getAttribute('data-target');
          this.navigateTo(target);
          sound.playChime(580, 0.4);
        });

        card.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            card.click();
          }
        });
      });

      // Botón global de retroceso
      this.globalBackBtn.addEventListener('click', () => {
        this.navigateTo('view-menu');
        sound.playChime(420, 0.3);
      });

      // Clic en el logo para volver al inicio
      this.brandLogo.addEventListener('click', () => {
        this.navigateTo('view-menu');
      });
    }

    navigateTo(viewId) {
      this.views.forEach(v => v.classList.remove('active'));
      const activeView = document.getElementById(viewId);
      if (!activeView) return;

      activeView.classList.add('active');

      if (viewId === 'view-menu') {
        this.navBanner.style.display = 'none';
      } else {
        this.navBanner.style.display = 'flex';
        this.gameTitleEl.textContent = this.titles[viewId] || 'Minijuego';
      }

      // Diálogo de Momo según la vista
      if (this.momoIntros[viewId]) {
        momo.say(this.momoIntros[viewId]);
      }

      // Notificar a los juegos para redimensionar sus canvas
      window.dispatchEvent(new CustomEvent('viewChanged', { detail: { viewId } }));
    }
  }

  const router = new SPARouter();


  /* ==========================================================================
     5. MINIJUEGO 1: ATRAPA LA LUCIÉRNAGA
     ========================================================================== */
  class FireflyGame {
    constructor() {
      this.container = document.getElementById('firefly-container');
      this.canvas = document.getElementById('firefly-canvas');
      this.ctx = this.canvas.getContext('2d');
      this.countEl = document.getElementById('fireflies-caught');
      this.jarGlow = document.getElementById('jar-glow');
      this.releaseBtn = document.getElementById('btn-release-fireflies');

      this.score = 0;
      this.fireflies = [];
      this.burstParticles = [];
      this.active = false;

      this.resize();
      this.initFireflies();
      this.initEvents();
      this.animate();
    }

    resize() {
      const rect = this.container.getBoundingClientRect();
      this.canvas.width = rect.width;
      this.canvas.height = rect.height || 480;
    }

    initFireflies() {
      this.fireflies = [];
      const count = 16;
      for (let i = 0; i < count; i++) {
        this.fireflies.push(this.createFirefly());
      }
    }

    createFirefly() {
      return {
        x: Math.random() * (this.canvas.width - 40) + 20,
        y: Math.random() * (this.canvas.height - 40) + 20,
        radius: Math.random() * 3 + 3,
        glowRadius: Math.random() * 14 + 16,
        vx: (Math.random() - 0.5) * 1.2,
        vy: (Math.random() - 0.5) * 1.2,
        hue: Math.random() > 0.3 ? 52 : 90, // Amarillo dorado o verde bioluminiscente
        pulse: Math.random() * Math.PI,
        pulseSpeed: Math.random() * 0.04 + 0.02
      };
    }

    initEvents() {
      window.addEventListener('viewChanged', (e) => {
        if (e.detail.viewId === 'view-fireflies') {
          this.active = true;
          this.resize();
        } else {
          this.active = false;
        }
      });

      window.addEventListener('resize', () => {
        if (this.active) this.resize();
      });

      // Captura con clic o toque
      const catchFirefly = (clientX, clientY) => {
        const rect = this.canvas.getBoundingClientRect();
        const x = clientX - rect.x;
        const y = clientY - rect.y;

        for (let i = this.fireflies.length - 1; i >= 0; i--) {
          const f = this.fireflies[i];
          const dist = Math.hypot(f.x - x, f.y - y);

          // Radio generoso de captura para relajación sin frustración
          if (dist < f.glowRadius + 22) {
            this.createCatchEffect(f.x, f.y, f.hue);
            this.fireflies.splice(i, 1);
            this.score++;
            this.countEl.textContent = this.score;

            sound.playChime(600 + Math.min(this.score * 15, 400), 0.5);
            this.jarGlow.classList.add('active');

            // Reemplazar luciérnaga tras breve pausa
            setTimeout(() => {
              this.fireflies.push(this.createFirefly());
            }, 600);

            break;
          }
        }
      };

      this.canvas.addEventListener('click', (e) => catchFirefly(e.clientX, e.clientY));
      this.canvas.addEventListener('touchstart', (e) => {
        if (e.touches.length > 0) {
          catchFirefly(e.touches[0].clientX, e.touches[0].clientY);
        }
      }, { passive: true });

      // Botón para liberar luciérnagas
      this.releaseBtn.addEventListener('click', () => {
        if (this.score === 0) {
          momo.say("¡Aún no hay luciérnagas en el frasco! Atrapa algunas primero ✨");
          return;
        }

        sound.playBreeze();
        momo.say(`¡Has liberado ${this.score} luciérnagas de vuelta al bosque nocturno! Qué bello gesto 🍃`);

        // Efecto masivo de destellos volando
        for (let i = 0; i < 40; i++) {
          this.burstParticles.push({
            x: this.canvas.width * 0.5 + (Math.random() - 0.5) * 80,
            y: this.canvas.height - 30,
            vx: (Math.random() - 0.5) * 5,
            vy: -Math.random() * 6 - 2,
            radius: Math.random() * 3.5 + 2,
            alpha: 1,
            color: '#ffee55'
          });
        }

        this.score = 0;
        this.countEl.textContent = '0';
        this.jarGlow.classList.remove('active');
      });
    }

    createCatchEffect(x, y, hue) {
      for (let i = 0; i < 12; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 3 + 1;
        this.burstParticles.push({
          x: x,
          y: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          radius: Math.random() * 2.5 + 1.5,
          alpha: 1,
          color: `hsl(${hue}, 95%, 70%)`
        });
      }
    }

    animate() {
      if (this.active) {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Dibujar y mover luciérnagas
        this.fireflies.forEach(f => {
          f.x += f.vx;
          f.y += f.vy;
          f.pulse += f.pulseSpeed;

          // Rebote suave en los bordes
          if (f.x < 20 || f.x > this.canvas.width - 20) f.vx *= -1;
          if (f.y < 20 || f.y > this.canvas.height - 20) f.vy *= -1;

          const glowIntensity = (Math.sin(f.pulse) + 1) * 0.4 + 0.2;

          // Halo de resplandor
          const grad = this.ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.glowRadius * (1 + glowIntensity * 0.3));
          grad.addColorStop(0, `hsla(${f.hue}, 95%, 75%, ${glowIntensity})`);
          grad.addColorStop(0.5, `hsla(${f.hue}, 90%, 65%, ${glowIntensity * 0.4})`);
          grad.addColorStop(1, `hsla(${f.hue}, 90%, 65%, 0)`);

          this.ctx.fillStyle = grad;
          this.ctx.beginPath();
          this.ctx.arc(f.x, f.y, f.glowRadius * 1.5, 0, Math.PI * 2);
          this.ctx.fill();

          // Núcleo luminoso brillante
          this.ctx.fillStyle = '#ffffff';
          this.ctx.beginPath();
          this.ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
          this.ctx.fill();
        });

        // Dibujar partículas de destello
        for (let i = this.burstParticles.length - 1; i >= 0; i--) {
          const p = this.burstParticles[i];
          p.x += p.vx;
          p.y += p.vy;
          p.alpha -= 0.025;

          if (p.alpha <= 0) {
            this.burstParticles.splice(i, 1);
            continue;
          }

          this.ctx.save();
          this.ctx.globalAlpha = p.alpha;
          this.ctx.fillStyle = p.color;
          this.ctx.beginPath();
          this.ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          this.ctx.fill();
          this.ctx.restore();
        }
      }

      requestAnimationFrame(() => this.animate());
    }
  }

  const fireflyGame = new FireflyGame();


  /* ==========================================================================
     6. MINIJUEGO 2: EL JARDÍN DE LAS FLORES
     ========================================================================== */
  class GardenGame {
    constructor() {
      this.container = document.getElementById('garden-container');
      this.canvas = document.getElementById('garden-canvas');
      this.ctx = this.canvas.getContext('2d');
      this.countEl = document.getElementById('garden-flower-count');
      this.waterBtn = document.getElementById('btn-water-garden');
      this.clearBtn = document.getElementById('btn-clear-garden');

      this.flowers = [];
      this.rainDrops = [];
      this.active = false;

      // Paletas pastel florales
      this.petalColors = [
        '#ffb7b2', // Flor de cerezo rosa suave
        '#ffdac1', // Melocotón cálido
        '#e2f0cb', // Menta brote
        '#b5ead7', // Pastel aguamarina
        '#c7ceea', // Lavanda suave
        '#fff1b0', // Botón de oro pastel
        '#f3c4fb'  // Orquídea clara
      ];

      this.resize();
      this.initEvents();
      this.animate();
    }

    resize() {
      const rect = this.container.getBoundingClientRect();
      this.canvas.width = rect.width;
      this.canvas.height = rect.height || 480;
    }

    initEvents() {
      window.addEventListener('viewChanged', (e) => {
        if (e.detail.viewId === 'view-garden') {
          this.active = true;
          this.resize();
        } else {
          this.active = false;
        }
      });

      window.addEventListener('resize', () => {
        if (this.active) this.resize();
      });

      // Sembrar flores con clic o toque
      const plantFlower = (clientX, clientY) => {
        const rect = this.canvas.getBoundingClientRect();
        const x = clientX - rect.x;
        const y = clientY - rect.y;

        const petalColor = this.petalColors[Math.floor(Math.random() * this.petalColors.length)];
        const petalCount = Math.floor(Math.random() * 4) + 5; // 5 a 8 pétalos
        const flowerRadius = Math.random() * 8 + 14;

        this.flowers.push({
          x: x,
          y: y,
          stemHeight: Math.random() * 30 + 35,
          color: petalColor,
          centerColor: '#ffe066',
          petals: petalCount,
          maxRadius: flowerRadius,
          currentRadius: 2,
          growth: 0,
          swayOffset: Math.random() * Math.PI * 2
        });

        this.countEl.textContent = this.flowers.length;
        sound.playPop(340 + Math.random() * 120);

        if (this.flowers.length === 5) {
          momo.say("¡Qué jardín tan hermoso está floreciendo! 🌸");
        }
      };

      this.canvas.addEventListener('click', (e) => plantFlower(e.clientX, e.clientY));
      this.canvas.addEventListener('touchstart', (e) => {
        if (e.touches.length > 0) {
          plantFlower(e.touches[0].clientX, e.touches[0].clientY);
        }
      }, { passive: true });

      // Botón para regar con rocío
      this.waterBtn.addEventListener('click', () => {
        sound.playPop(450);
        momo.say("Gotitas de rocío fresco nutren las raíces 💧");

        for (let i = 0; i < 30; i++) {
          this.rainDrops.push({
            x: Math.random() * this.canvas.width,
            y: 0,
            vy: Math.random() * 5 + 4,
            length: Math.random() * 8 + 6,
            alpha: 0.8
          });
        }
      });

      // Botón de brisa fresca (limpiar jardín con hojas voladoras)
      this.clearBtn.addEventListener('click', () => {
        if (this.flowers.length === 0) return;
        sound.playBreeze();
        momo.say("Una brisa renueva la tierra para un nuevo comienzo 🍃");
        this.flowers = [];
        this.countEl.textContent = '0';
      });
    }

    animate() {
      if (this.active) {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        const time = Date.now() * 0.002;

        // Dibujar flores cultivadas
        this.flowers.forEach(f => {
          // Crecimiento suave hasta tamaño completo
          if (f.growth < 1) {
            f.growth += 0.05;
            f.currentRadius = f.maxRadius * f.growth;
          }

          const sway = Math.sin(time + f.swayOffset) * 4;

          // Dibujar tallo verde
          this.ctx.beginPath();
          this.ctx.strokeStyle = '#689f68';
          this.ctx.lineWidth = 3;
          this.ctx.lineCap = 'round';
          this.ctx.moveTo(f.x, f.y);
          this.ctx.quadraticCurveTo(f.x + sway * 0.5, f.y - f.stemHeight * 0.5, f.x + sway, f.y - f.stemHeight);
          this.ctx.stroke();

          // Hojas en el tallo
          this.ctx.fillStyle = '#78ab78';
          this.ctx.beginPath();
          this.ctx.ellipse(f.x + sway * 0.3 - 5, f.y - f.stemHeight * 0.3, 7, 3, Math.PI / 4, 0, Math.PI * 2);
          this.ctx.fill();

          // Centro de la flor
          const flowerHeadX = f.x + sway;
          const flowerHeadY = f.y - f.stemHeight;

          // Pétalos
          for (let p = 0; p < f.petals; p++) {
            const angle = (p / f.petals) * Math.PI * 2;
            const px = flowerHeadX + Math.cos(angle) * (f.currentRadius * 0.85);
            const py = flowerHeadY + Math.sin(angle) * (f.currentRadius * 0.85);

            this.ctx.fillStyle = f.color;
            this.ctx.beginPath();
            this.ctx.arc(px, py, f.currentRadius * 0.65, 0, Math.PI * 2);
            this.ctx.fill();
          }

          // Botón central dorado
          this.ctx.fillStyle = f.centerColor;
          this.ctx.beginPath();
          this.ctx.arc(flowerHeadX, flowerHeadY, f.currentRadius * 0.45, 0, Math.PI * 2);
          this.ctx.fill();
        });

        // Dibujar gotas de rocío si se presionó regar
        for (let i = this.rainDrops.length - 1; i >= 0; i--) {
          const d = this.rainDrops[i];
          d.y += d.vy;

          this.ctx.strokeStyle = `rgba(180, 225, 245, ${d.alpha})`;
          this.ctx.lineWidth = 2;
          this.ctx.beginPath();
          this.ctx.moveTo(d.x, d.y);
          this.ctx.lineTo(d.x, d.y + d.length);
          this.ctx.stroke();

          if (d.y > this.canvas.height) {
            this.rainDrops.splice(i, 1);
          }
        }
      }

      requestAnimationFrame(() => this.animate());
    }
  }

  const gardenGame = new GardenGame();


  /* ==========================================================================
     7. MINIJUEGO 3: MEMOTEST COZY
     ========================================================================== */
  class MemotestGame {
    constructor() {
      this.gridEl = document.getElementById('memotest-grid');
      this.movesEl = document.getElementById('memo-moves');
      this.pairsEl = document.getElementById('memo-pairs');
      this.restartBtn = document.getElementById('btn-restart-memo');
      this.victoryToast = document.getElementById('memo-victory');
      this.playAgainBtn = document.getElementById('btn-memo-playagain');

      // 8 Iconos acogedores y pacíficos
      this.cozyIcons = ['🍵', '🍄', '🌰', '🌿', '🕯️', '🌙', '☁️', '🍓'];

      this.cards = [];
      this.flippedCards = [];
      this.moves = 0;
      this.matchedPairs = 0;
      this.isLockBoard = false;

      this.initEvents();
      this.newGame();
    }

    initEvents() {
      this.restartBtn.addEventListener('click', () => {
        sound.playChime(450, 0.3);
        this.newGame();
      });

      this.playAgainBtn.addEventListener('click', () => {
        sound.playChime(520, 0.4);
        this.newGame();
      });
    }

    newGame() {
      this.moves = 0;
      this.matchedPairs = 0;
      this.flippedCards = [];
      this.isLockBoard = false;
      this.movesEl.textContent = '0';
      this.pairsEl.textContent = '0';
      this.victoryToast.style.display = 'none';

      // Barajar 16 cartas (8 pares)
      const deck = [...this.cozyIcons, ...this.cozyIcons].sort(() => Math.random() - 0.5);

      this.gridEl.innerHTML = '';
      this.cards = deck.map((icon, index) => {
        const cardEl = document.createElement('div');
        cardEl.className = 'memo-card';
        cardEl.setAttribute('role', 'button');
        cardEl.setAttribute('tabindex', '0');
        cardEl.setAttribute('aria-label', 'Carta oculta');

        cardEl.innerHTML = `
          <div class="memo-card-inner">
            <div class="memo-card-front"></div>
            <div class="memo-card-back">${icon}</div>
          </div>
        `;

        cardEl.addEventListener('click', () => this.flipCard(cardEl, icon));
        cardEl.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            this.flipCard(cardEl, icon);
          }
        });

        this.gridEl.appendChild(cardEl);
        return { el: cardEl, icon: icon, isMatched: false };
      });
    }

    flipCard(cardEl, icon) {
      if (this.isLockBoard) return;
      if (cardEl.classList.contains('flipped') || cardEl.classList.contains('matched')) return;

      sound.playChime(500 + this.flippedCards.length * 80, 0.2);
      cardEl.classList.add('flipped');
      this.flippedCards.push({ el: cardEl, icon: icon });

      if (this.flippedCards.length === 2) {
        this.moves++;
        this.movesEl.textContent = this.moves;
        this.checkMatch();
      }
    }

    checkMatch() {
      this.isLockBoard = true;
      const [card1, card2] = this.flippedCards;

      if (card1.icon === card2.icon) {
        // ¡Coincidencia encontrada!
        setTimeout(() => {
          card1.el.classList.add('matched');
          card2.el.classList.add('matched');
          this.matchedPairs++;
          this.pairsEl.textContent = this.matchedPairs;
          sound.playCozyChord();

          this.flippedCards = [];
          this.isLockBoard = false;

          // Comprobar si completó todas las 8 parejas
          if (this.matchedPairs === 8) {
            this.handleVictory();
          }
        }, 300);
      } else {
        // No coinciden: voltear suavemente hacia atrás
        setTimeout(() => {
          card1.el.classList.remove('flipped');
          card2.el.classList.remove('flipped');
          this.flippedCards = [];
          this.isLockBoard = false;
        }, 850);
      }
    }

    handleVictory() {
      setTimeout(() => {
        this.victoryToast.style.display = 'block';
        momo.say("¡Maravilloso! Has encontrado todas las parejas con calma y armonía ✨");
      }, 500);
    }
  }

  const memotestGame = new MemotestGame();


  /* ==========================================================================
     8. MINIJUEGO 4: LIMPIA EL VIDRIO
     ========================================================================== */
  class FoggyWindowGame {
    constructor() {
      this.canvas = document.getElementById('fog-canvas');
      this.ctx = this.canvas.getContext('2d');
      this.clearedPctEl = document.getElementById('fog-cleared-pct');
      this.refogBtn = document.getElementById('btn-refog-window');
      this.sceneBtn = document.getElementById('btn-change-scene');
      this.scenes = document.querySelectorAll('.cozy-scene');

      this.currentSceneIdx = 0;
      this.isDrawing = false;
      this.active = false;
      this.wipeCount = 0;

      this.resize();
      this.applyFog();
      this.initEvents();
    }

    resize() {
      const rect = this.canvas.parentElement.getBoundingClientRect();
      this.canvas.width = rect.width;
      this.canvas.height = rect.height || 480;
    }

    // Cubrir el lienzo con vapor/vaho condensado
    applyFog() {
      this.ctx.globalCompositeOperation = 'source-over';

      // Capa base de vaho translúcido cálido
      const grad = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
      grad.addColorStop(0, 'rgba(235, 240, 245, 0.94)');
      grad.addColorStop(1, 'rgba(215, 225, 235, 0.92)');

      this.ctx.fillStyle = grad;
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

      // Microgotas condensadas sutiles
      this.ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
      for (let i = 0; i < 400; i++) {
        const x = Math.random() * this.canvas.width;
        const y = Math.random() * this.canvas.height;
        const r = Math.random() * 2 + 0.5;
        this.ctx.beginPath();
        this.ctx.arc(x, y, r, 0, Math.PI * 2);
        this.ctx.fill();
      }

      this.clearedPctEl.textContent = '0%';
      this.wipeCount = 0;
    }

    // Despejar el vaho mediante pincel transparente radial
    wipeAt(x, y) {
      this.ctx.globalCompositeOperation = 'destination-out';

      const brushRadius = 38;
      const grad = this.ctx.createRadialGradient(x, y, 0, x, y, brushRadius);
      grad.addColorStop(0, 'rgba(0, 0, 0, 1)');
      grad.addColorStop(0.6, 'rgba(0, 0, 0, 0.85)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

      this.ctx.fillStyle = grad;
      this.ctx.beginPath();
      this.ctx.arc(x, y, brushRadius, 0, Math.PI * 2);
      this.ctx.fill();

      this.wipeCount++;
      if (this.wipeCount % 12 === 0) {
        sound.playPop(260 + Math.random() * 80);
        this.estimateCleared();
      }
    }

    estimateCleared() {
      // Cálculo aproximado de superficie despejada
      const pct = Math.min(Math.round((this.wipeCount / 180) * 100), 100);
      this.clearedPctEl.textContent = `${pct}%`;

      if (pct === 60) {
        momo.say("¡Qué linda vista se asoma detrás de la ventana! 🪟");
      }
    }

    initEvents() {
      window.addEventListener('viewChanged', (e) => {
        if (e.detail.viewId === 'view-foggy') {
          this.active = true;
          this.resize();
          this.applyFog();
        } else {
          this.active = false;
        }
      });

      window.addEventListener('resize', () => {
        if (this.active) {
          this.resize();
          this.applyFog();
        }
      });

      // Interacción con ratón
      this.canvas.addEventListener('mousedown', (e) => {
        this.isDrawing = true;
        const rect = this.canvas.getBoundingClientRect();
        this.wipeAt(e.clientX - rect.x, e.clientY - rect.y);
      });

      this.canvas.addEventListener('mousemove', (e) => {
        if (!this.isDrawing) return;
        const rect = this.canvas.getBoundingClientRect();
        this.wipeAt(e.clientX - rect.x, e.clientY - rect.y);
      });

      window.addEventListener('mouseup', () => {
        this.isDrawing = false;
      });

      // Interacción táctil
      this.canvas.addEventListener('touchstart', (e) => {
        if (e.touches.length > 0) {
          this.isDrawing = true;
          const rect = this.canvas.getBoundingClientRect();
          this.wipeAt(e.touches[0].clientX - rect.x, e.touches[0].clientY - rect.y);
        }
      }, { passive: true });

      this.canvas.addEventListener('touchmove', (e) => {
        if (!this.isDrawing || e.touches.length === 0) return;
        const rect = this.canvas.getBoundingClientRect();
        this.wipeAt(e.touches[0].clientX - rect.x, e.touches[0].clientY - rect.y);
      }, { passive: true });

      this.canvas.addEventListener('touchend', () => {
        this.isDrawing = false;
      });

      // Botón para empañar de nuevo la ventana
      this.refogBtn.addEventListener('click', () => {
        sound.playBreeze();
        momo.say("Un sorbo de té caliente vuelve a empañar el cristal ☕");
        this.applyFog();
      });

      // Botón para alternar paisajes acogedores
      this.sceneBtn.addEventListener('click', () => {
        this.scenes[this.currentSceneIdx].classList.remove('active');
        this.currentSceneIdx = (this.currentSceneIdx + 1) % this.scenes.length;
        this.scenes[this.currentSceneIdx].classList.add('active');
        sound.playChime(500, 0.3);
      });
    }
  }

  const foggyWindowGame = new FoggyWindowGame();

});
