import { AudioContextManager } from './AudioContextManager.js';
import { Voice } from './Voice.js';

/**
 * Synthesizer - Facade Pattern
 * Interface simplifiée pour le moteur audio
 */
export class Synthesizer {
    #contextManager = null;
    #masterGain = null;
    #currentVoice = null;
    #waveform = 'sine';
    #masterVolume = 0.7;

    // Plages de fréquences
    #minFreq = 60;
    #maxFreq = 2000;

    static WAVEFORMS = ['sine', 'square', 'sawtooth', 'triangle'];

    constructor() {
        this.#contextManager = AudioContextManager.getInstance();
        this.#initMasterGain();
    }

    #initMasterGain() {
        const ctx = this.#contextManager.getContext();
        this.#masterGain = ctx.createGain();
        this.#masterGain.gain.value = this.#masterVolume;
        this.#masterGain.connect(this.#contextManager.destination);
    }

    /**
     * Déverrouille le contexte audio
     * @returns {Promise<void>}
     */
    async unlock() {
        await this.#contextManager.unlock();
    }

    /**
     * @returns {boolean} État de déverrouillage
     */
    get isUnlocked() {
        return this.#contextManager.isUnlocked;
    }

    /**
     * Définit la forme d'onde
     * @param {string} waveform - sine, square, sawtooth, triangle
     */
    setWaveform(waveform) {
        if (Synthesizer.WAVEFORMS.includes(waveform)) {
            this.#waveform = waveform;
        }
    }

    /**
     * @returns {string} Forme d'onde actuelle
     */
    get waveform() {
        return this.#waveform;
    }

    /**
     * Définit le volume master
     * @param {number} volume - Volume (0-1)
     */
    setMasterVolume(volume) {
        this.#masterVolume = Math.max(0, Math.min(1, volume));
        if (this.#masterGain) {
            const now = this.#contextManager.currentTime;
            this.#masterGain.gain.setTargetAtTime(this.#masterVolume, now, 0.02);
        }
    }

    /**
     * @returns {number} Volume master actuel
     */
    get masterVolume() {
        return this.#masterVolume;
    }

    /**
     * Configure les plages de fréquences
     * @param {number} min - Fréquence minimum (Hz)
     * @param {number} max - Fréquence maximum (Hz)
     */
    setFrequencyRange(min, max) {
        this.#minFreq = min;
        this.#maxFreq = max;
    }

    /**
     * Convertit une position normalisée (0-1) en fréquence (logarithmique)
     * @param {number} normalizedX - Position X normalisée (0-1)
     * @returns {number} Fréquence en Hz
     */
    normalizedToFrequency(normalizedX) {
        // Mapping logarithmique pour perception naturelle
        return this.#minFreq * Math.pow(this.#maxFreq / this.#minFreq, normalizedX);
    }

    /**
     * Crée et démarre une nouvelle voix (mode Theremin)
     * @param {number} frequency - Fréquence initiale
     * @param {number} volume - Volume initial
     */
    startVoice(frequency, volume) {
        if (this.#currentVoice && this.#currentVoice.isPlaying) {
            this.#currentVoice.stop();
        }
        this.#currentVoice = new Voice(this.#waveform);
        this.#currentVoice.start(frequency, volume, this.#masterGain);
    }

    /**
     * Module la voix active (mode Theremin)
     * @param {number} frequency - Nouvelle fréquence
     * @param {number} volume - Nouveau volume
     */
    modulateVoice(frequency, volume) {
        if (this.#currentVoice && this.#currentVoice.isPlaying) {
            this.#currentVoice.modulate(frequency, volume);
        }
    }

    /**
     * Arrête la voix active
     */
    stopVoice() {
        if (this.#currentVoice) {
            this.#currentVoice.stop();
            this.#currentVoice = null;
        }
    }

    /**
     * Joue une note courte (mode clic)
     * @param {number} frequency - Fréquence en Hz
     * @param {number} volume - Volume (0-1)
     * @param {number} duration - Durée en secondes
     */
    playNote(frequency, volume = 0.5, duration = 0.3) {
        const voice = new Voice(this.#waveform);
        voice.playNote(frequency, volume, duration, this.#masterGain);
    }

    /**
     * Joue une note de pad (grille)
     * @param {number} padIndex - Index du pad (0-15)
     * @param {number} volume - Volume (0-1)
     */
    playPad(padIndex, volume = 0.5) {
        // Gamme pentatonique majeure
        const baseFreq = 261.63; // C4
        const pentatonic = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28, 31, 33, 36];
        const semitones = pentatonic[padIndex % pentatonic.length];
        const frequency = baseFreq * Math.pow(2, semitones / 12);

        this.playNote(frequency, volume, 0.4);
    }

    /**
     * @returns {boolean} True si une voix est active
     */
    get isPlaying() {
        return this.#currentVoice && this.#currentVoice.isPlaying;
    }

    /**
     * Récupère les infos actuelles pour le générateur de code
     * @returns {Object} État actuel du synthétiseur
     */
    getState() {
        return {
            waveform: this.#waveform,
            masterVolume: this.#masterVolume,
            minFreq: this.#minFreq,
            maxFreq: this.#maxFreq,
            isPlaying: this.isPlaying
        };
    }
}
