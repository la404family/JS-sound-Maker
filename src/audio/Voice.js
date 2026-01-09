import { AudioContextManager } from './AudioContextManager.js';

/**
 * Voice - Factory Pattern
 * Représente une note/son individuel avec oscillateur et gain
 */
export class Voice {
    #oscillator = null;
    #gainNode = null;
    #context = null;
    #isPlaying = false;

    // Paramètres ADSR par défaut
    #attack = 0.02;
    #decay = 0.1;
    #sustain = 0.7;
    #release = 0.3;

    /**
     * @param {string} waveform - Type d'onde (sine, square, sawtooth, triangle)
     */
    constructor(waveform = 'sine') {
        this.#context = AudioContextManager.getInstance().getContext();
        this.waveform = waveform;
    }

    /**
     * Configure les paramètres ADSR
     * @param {Object} adsr - {attack, decay, sustain, release}
     */
    setADSR({ attack = 0.02, decay = 0.1, sustain = 0.7, release = 0.3 }) {
        this.#attack = attack;
        this.#decay = decay;
        this.#sustain = sustain;
        this.#release = release;
    }

    /**
     * Démarre la note avec une fréquence et volume donnés
     * @param {number} frequency - Fréquence en Hz
     * @param {number} volume - Volume (0-1)
     * @param {AudioNode} destination - Nœud de destination
     */
    start(frequency, volume = 0.5, destination = null) {
        if (this.#isPlaying) return;

        const dest = destination || AudioContextManager.getInstance().destination;
        const now = this.#context.currentTime;

        // Créer l'oscillateur
        this.#oscillator = this.#context.createOscillator();
        this.#oscillator.type = this.waveform;
        this.#oscillator.frequency.setValueAtTime(frequency, now);

        // Créer le gain avec enveloppe ADSR
        this.#gainNode = this.#context.createGain();
        this.#gainNode.gain.setValueAtTime(0, now);

        // Attack
        this.#gainNode.gain.linearRampToValueAtTime(volume, now + this.#attack);
        // Decay to sustain
        this.#gainNode.gain.linearRampToValueAtTime(
            volume * this.#sustain,
            now + this.#attack + this.#decay
        );

        // Connecter le graphe audio
        this.#oscillator.connect(this.#gainNode);
        this.#gainNode.connect(dest);

        this.#oscillator.start(now);
        this.#isPlaying = true;
    }

    /**
     * Module la fréquence et le volume en temps réel (mode Theremin)
     * @param {number} frequency - Nouvelle fréquence
     * @param {number} volume - Nouveau volume
     */
    modulate(frequency, volume) {
        if (!this.#isPlaying) return;

        const now = this.#context.currentTime;
        const smoothTime = 0.05; // Anti-zipper noise

        this.#oscillator.frequency.setTargetAtTime(frequency, now, smoothTime);
        this.#gainNode.gain.setTargetAtTime(volume * this.#sustain, now, smoothTime);
    }

    /**
     * Arrête la note avec release
     */
    stop() {
        if (!this.#isPlaying) return;

        const now = this.#context.currentTime;

        // Release
        this.#gainNode.gain.cancelScheduledValues(now);
        this.#gainNode.gain.setValueAtTime(this.#gainNode.gain.value, now);
        this.#gainNode.gain.linearRampToValueAtTime(0, now + this.#release);

        // Arrêter l'oscillateur après le release
        this.#oscillator.stop(now + this.#release + 0.01);

        this.#isPlaying = false;
    }

    /**
     * Joue une note courte (mode clic)
     * @param {number} frequency - Fréquence en Hz
     * @param {number} volume - Volume (0-1)
     * @param {number} duration - Durée en secondes
     * @param {AudioNode} destination - Nœud de destination
     */
    playNote(frequency, volume = 0.5, duration = 0.3, destination = null) {
        const dest = destination || AudioContextManager.getInstance().destination;
        const now = this.#context.currentTime;

        const osc = this.#context.createOscillator();
        osc.type = this.waveform;
        osc.frequency.setValueAtTime(frequency, now);

        const gain = this.#context.createGain();
        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(volume, now + this.#attack);
        gain.gain.linearRampToValueAtTime(volume * this.#sustain, now + this.#attack + this.#decay);
        gain.gain.setValueAtTime(volume * this.#sustain, now + duration - this.#release);
        gain.gain.linearRampToValueAtTime(0, now + duration);

        osc.connect(gain);
        gain.connect(dest);

        osc.start(now);
        osc.stop(now + duration + 0.01);
    }

    /**
     * @returns {boolean} État de lecture
     */
    get isPlaying() {
        return this.#isPlaying;
    }
}
