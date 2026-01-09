import { Synthesizer } from '../audio/Synthesizer.js';
import { CodeGenerator } from '../utils/CodeGenerator.js';

/**
 * InteractionPad - Zone d'interaction tactile/souris
 * Gère les différents modes d'interaction sonore
 */
export class InteractionPad {
    #canvas = null;
    #ctx = null;
    #synth = null;
    #codeGen = null;
    #mode = 'theremin'; // theremin, click, pads
    #isInteracting = false;
    #lastPosition = { x: 0, y: 0 };
    #pads = [];
    #activePad = -1;

    static MODES = ['theremin', 'click', 'pads'];

    /**
     * @param {HTMLCanvasElement} canvas - Élément canvas
     * @param {Synthesizer} synth - Instance du synthétiseur
     * @param {CodeGenerator} codeGen - Générateur de code
     */
    constructor(canvas, synth, codeGen) {
        this.#canvas = canvas;
        this.#ctx = canvas.getContext('2d');
        this.#synth = synth;
        this.#codeGen = codeGen;

        this.#setupCanvas();
        this.#bindEvents();
        this.#initPads();
        this.#render();
    }

    #setupCanvas() {
        this.resize();
        window.addEventListener('resize', () => this.resize());
    }

    resize() {
        const rect = this.#canvas.parentElement.getBoundingClientRect();
        this.#canvas.width = rect.width;
        this.#canvas.height = rect.height;
        this.#initPads();
        this.#render();
    }

    #initPads() {
        this.#pads = [];
        const cols = 4;
        const rows = 4;
        const padding = 10;
        const padWidth = (this.#canvas.width - padding * (cols + 1)) / cols;
        const padHeight = (this.#canvas.height - padding * (rows + 1)) / rows;

        for (let row = 0; row < rows; row++) {
            for (let col = 0; col < cols; col++) {
                this.#pads.push({
                    x: padding + col * (padWidth + padding),
                    y: padding + row * (padHeight + padding),
                    width: padWidth,
                    height: padHeight,
                    index: row * cols + col,
                    active: false
                });
            }
        }
    }

    #bindEvents() {
        // Mouse events
        this.#canvas.addEventListener('mousedown', (e) => this.#handleStart(e));
        this.#canvas.addEventListener('mousemove', (e) => this.#handleMove(e));
        this.#canvas.addEventListener('mouseup', () => this.#handleEnd());
        this.#canvas.addEventListener('mouseleave', () => this.#handleEnd());

        // Touch events
        this.#canvas.addEventListener('touchstart', (e) => {
            e.preventDefault();
            this.#handleStart(e.touches[0]);
        });
        this.#canvas.addEventListener('touchmove', (e) => {
            e.preventDefault();
            this.#handleMove(e.touches[0]);
        });
        this.#canvas.addEventListener('touchend', () => this.#handleEnd());
    }

    #getPosition(event) {
        const rect = this.#canvas.getBoundingClientRect();
        return {
            x: event.clientX - rect.left,
            y: event.clientY - rect.top
        };
    }

    #handleStart(event) {
        this.#synth.unlock();
        this.#isInteracting = true;
        const pos = this.#getPosition(event);
        this.#lastPosition = pos;

        switch (this.#mode) {
            case 'theremin':
                this.#startTheremin(pos);
                break;
            case 'click':
                this.#playClick(pos);
                break;
            case 'pads':
                this.#hitPad(pos);
                break;
        }

        this.#render();
    }

    #handleMove(event) {
        if (!this.#isInteracting) return;

        const pos = this.#getPosition(event);
        this.#lastPosition = pos;

        if (this.#mode === 'theremin') {
            this.#modulateTheremin(pos);
        }

        this.#render();
    }

    #handleEnd() {
        if (this.#mode === 'theremin') {
            this.#synth.stopVoice();
        }

        this.#isInteracting = false;
        this.#activePad = -1;
        this.#pads.forEach(p => p.active = false);
        this.#render();
    }

    // === Mode Theremin ===
    #startTheremin(pos) {
        const { frequency, volume } = this.#posToSound(pos);
        this.#synth.startVoice(frequency, volume);
        this.#codeGen.generateThereminStart(frequency, volume, this.#synth.waveform);
    }

    #modulateTheremin(pos) {
        const { frequency, volume } = this.#posToSound(pos);
        this.#synth.modulateVoice(frequency, volume);
        this.#codeGen.generateThereminModulate(frequency, volume);
    }

    // === Mode Click ===
    #playClick(pos) {
        const { frequency, volume } = this.#posToSound(pos);
        this.#synth.playNote(frequency, volume, 0.3);
        this.#codeGen.generateClickNote(frequency, volume, this.#synth.waveform);
    }

    // === Mode Pads ===
    #hitPad(pos) {
        const pad = this.#pads.find(p =>
            pos.x >= p.x && pos.x <= p.x + p.width &&
            pos.y >= p.y && pos.y <= p.y + p.height
        );

        if (pad) {
            pad.active = true;
            this.#activePad = pad.index;
            this.#synth.playPad(pad.index, 0.7);
            this.#codeGen.generatePadHit(pad.index, this.#synth.waveform);
        }
    }

    #posToSound(pos) {
        const normalizedX = pos.x / this.#canvas.width;
        const normalizedY = 1 - (pos.y / this.#canvas.height);

        const frequency = this.#synth.normalizedToFrequency(normalizedX);
        const volume = normalizedY * 0.8;

        return { frequency, volume };
    }

    // === Rendering ===
    #render() {
        const ctx = this.#ctx;
        const w = this.#canvas.width;
        const h = this.#canvas.height;

        // Clear background
        ctx.fillStyle = '#1a1a2e';
        ctx.fillRect(0, 0, w, h);

        switch (this.#mode) {
            case 'theremin':
                this.#renderTheremin();
                break;
            case 'click':
                this.#renderClick();
                break;
            case 'pads':
                this.#renderPads();
                break;
        }
    }

    #renderTheremin() {
        const ctx = this.#ctx;
        const w = this.#canvas.width;
        const h = this.#canvas.height;

        // Grid lines
        ctx.strokeStyle = '#2a2a4e';
        ctx.lineWidth = 1;
        for (let i = 0; i < 10; i++) {
            ctx.beginPath();
            ctx.moveTo(w * i / 10, 0);
            ctx.lineTo(w * i / 10, h);
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(0, h * i / 10);
            ctx.lineTo(w, h * i / 10);
            ctx.stroke();
        }

        // Cursor glow if interacting
        if (this.#isInteracting) {
            const { x, y } = this.#lastPosition;
            const gradient = ctx.createRadialGradient(x, y, 0, x, y, 80);
            gradient.addColorStop(0, 'rgba(102, 126, 234, 0.6)');
            gradient.addColorStop(1, 'rgba(102, 126, 234, 0)');
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, w, h);

            // Cursor
            ctx.beginPath();
            ctx.arc(x, y, 15, 0, Math.PI * 2);
            ctx.fillStyle = '#667eea';
            ctx.fill();
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 2;
            ctx.stroke();
        }

        // Labels
        ctx.fillStyle = '#666';
        ctx.font = '12px monospace';
        ctx.fillText('← Low Freq', 10, h - 10);
        ctx.fillText('High Freq →', w - 90, h - 10);
        ctx.save();
        ctx.translate(15, h / 2);
        ctx.rotate(-Math.PI / 2);
        ctx.fillText('Volume ↑', 0, 0);
        ctx.restore();
    }

    #renderClick() {
        const ctx = this.#ctx;
        const w = this.#canvas.width;
        const h = this.#canvas.height;

        // Gradient background
        const gradient = ctx.createLinearGradient(0, 0, w, h);
        gradient.addColorStop(0, '#16213e');
        gradient.addColorStop(1, '#1a1a2e');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, w, h);

        // Ripple effect on click
        if (this.#isInteracting) {
            const { x, y } = this.#lastPosition;
            for (let i = 3; i > 0; i--) {
                ctx.beginPath();
                ctx.arc(x, y, 20 * i, 0, Math.PI * 2);
                ctx.strokeStyle = `rgba(118, 75, 162, ${0.3 / i})`;
                ctx.lineWidth = 2;
                ctx.stroke();
            }
        }

        // Instructions
        ctx.fillStyle = '#888';
        ctx.font = '14px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('Click anywhere to play a note', w / 2, h / 2);
        ctx.textAlign = 'left';
    }

    #renderPads() {
        const ctx = this.#ctx;

        this.#pads.forEach((pad, i) => {
            // Gradient for pad
            const gradient = ctx.createLinearGradient(
                pad.x, pad.y,
                pad.x + pad.width, pad.y + pad.height
            );

            if (pad.active) {
                gradient.addColorStop(0, '#764ba2');
                gradient.addColorStop(1, '#667eea');
            } else {
                gradient.addColorStop(0, '#2a2a4e');
                gradient.addColorStop(1, '#16213e');
            }

            // Rounded rect
            const r = 8;
            ctx.beginPath();
            ctx.roundRect(pad.x, pad.y, pad.width, pad.height, r);
            ctx.fillStyle = gradient;
            ctx.fill();

            // Border
            ctx.strokeStyle = pad.active ? '#667eea' : '#3a3a5e';
            ctx.lineWidth = 2;
            ctx.stroke();

            // Pad number
            ctx.fillStyle = pad.active ? '#fff' : '#666';
            ctx.font = 'bold 16px monospace';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(i + 1, pad.x + pad.width / 2, pad.y + pad.height / 2);
        });

        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
    }

    /**
     * Change le mode d'interaction
     * @param {string} mode - theremin, click, pads
     */
    setMode(mode) {
        if (InteractionPad.MODES.includes(mode)) {
            this.#mode = mode;
            this.#handleEnd();
            this.#render();
        }
    }

    /**
     * @returns {string} Mode actuel
     */
    get mode() {
        return this.#mode;
    }
}
