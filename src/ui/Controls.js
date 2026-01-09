import { Synthesizer } from '../audio/Synthesizer.js';
import { InteractionPad } from './InteractionPad.js';

/**
 * Controls - Panneau de contrôle UI
 * Gère les sliders, sélecteurs et boutons
 */
export class Controls {
    #synth = null;
    #pad = null;
    #elements = {};

    /**
     * @param {Synthesizer} synth - Instance du synthétiseur
     */
    constructor(synth) {
        this.#synth = synth;
        this.#cacheElements();
        this.#bindEvents();
        this.#initValues();
    }

    /**
     * Lie le pad d'interaction pour le contrôle du mode
     * @param {InteractionPad} pad
     */
    setPad(pad) {
        this.#pad = pad;
    }

    #cacheElements() {
        this.#elements = {
            // Mode selector
            modeButtons: document.querySelectorAll('[data-mode]'),

            // Waveform selector
            waveformButtons: document.querySelectorAll('[data-wave]'),

            // Volume slider
            volumeSlider: document.getElementById('volume-slider'),
            volumeValue: document.getElementById('volume-value'),

            // Frequency range
            minFreqSlider: document.getElementById('min-freq'),
            maxFreqSlider: document.getElementById('max-freq'),
            freqRangeDisplay: document.getElementById('freq-range'),

            // Copy button
            copyBtn: document.getElementById('copy-code')
        };
    }

    #bindEvents() {
        // Mode buttons
        this.#elements.modeButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const mode = btn.dataset.mode;
                this.#setActiveButton(this.#elements.modeButtons, btn);
                if (this.#pad) {
                    this.#pad.setMode(mode);
                }
            });
        });

        // Waveform buttons
        this.#elements.waveformButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const wave = btn.dataset.wave;
                this.#synth.setWaveform(wave);
                this.#setActiveButton(this.#elements.waveformButtons, btn);
            });
        });

        // Volume slider
        if (this.#elements.volumeSlider) {
            this.#elements.volumeSlider.addEventListener('input', (e) => {
                const volume = parseFloat(e.target.value);
                this.#synth.setMasterVolume(volume);
                this.#updateVolumeDisplay(volume);
            });
        }

        // Frequency range sliders
        if (this.#elements.minFreqSlider) {
            this.#elements.minFreqSlider.addEventListener('input', () => this.#updateFreqRange());
        }
        if (this.#elements.maxFreqSlider) {
            this.#elements.maxFreqSlider.addEventListener('input', () => this.#updateFreqRange());
        }

        // Copy code button
        if (this.#elements.copyBtn) {
            this.#elements.copyBtn.addEventListener('click', () => this.#copyCode());
        }
    }

    #initValues() {
        // Set initial volume display
        if (this.#elements.volumeSlider) {
            this.#elements.volumeSlider.value = this.#synth.masterVolume;
            this.#updateVolumeDisplay(this.#synth.masterVolume);
        }

        // Set initial frequency range
        if (this.#elements.minFreqSlider && this.#elements.maxFreqSlider) {
            this.#elements.minFreqSlider.value = 60;
            this.#elements.maxFreqSlider.value = 2000;
            this.#updateFreqRange();
        }

        // Set initial active buttons
        const defaultModeBtn = document.querySelector('[data-mode="theremin"]');
        const defaultWaveBtn = document.querySelector('[data-wave="sine"]');

        if (defaultModeBtn) {
            this.#setActiveButton(this.#elements.modeButtons, defaultModeBtn);
        }
        if (defaultWaveBtn) {
            this.#setActiveButton(this.#elements.waveformButtons, defaultWaveBtn);
        }
    }

    #setActiveButton(buttons, activeBtn) {
        buttons.forEach(btn => btn.classList.remove('active'));
        activeBtn.classList.add('active');
    }

    #updateVolumeDisplay(volume) {
        if (this.#elements.volumeValue) {
            this.#elements.volumeValue.textContent = Math.round(volume * 100) + '%';
        }
    }

    #updateFreqRange() {
        const min = parseInt(this.#elements.minFreqSlider.value);
        const max = parseInt(this.#elements.maxFreqSlider.value);

        // Ensure min < max
        if (min < max) {
            this.#synth.setFrequencyRange(min, max);
            if (this.#elements.freqRangeDisplay) {
                this.#elements.freqRangeDisplay.textContent = `${min} Hz - ${max} Hz`;
            }
        }
    }

    #copyCode() {
        const codeElement = document.getElementById('code-display');
        if (codeElement) {
            const code = codeElement.textContent;
            navigator.clipboard.writeText(code).then(() => {
                this.#showCopyFeedback();
            });
        }
    }

    #showCopyFeedback() {
        const btn = this.#elements.copyBtn;
        const originalText = btn.textContent;
        btn.textContent = '✓ Copié !';
        btn.classList.add('copied');

        setTimeout(() => {
            btn.textContent = originalText;
            btn.classList.remove('copied');
        }, 2000);
    }
}
