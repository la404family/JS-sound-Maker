import { SyntaxHighlighter } from './SyntaxHighlighter.js';

/**
 * CodeGenerator - Génère le code JS correspondant aux actions
 * Affiche le code en temps réel avec coloration syntaxique
 */
export class CodeGenerator {
    #displayElement = null;
    #rawCode = '';

    /**
     * @param {HTMLElement} displayElement - Élément où afficher le code
     */
    constructor(displayElement) {
        this.#displayElement = displayElement;
        this.#showInitialCode();
    }

    #showInitialCode() {
        const code = `// 🎵 JS Sound Maker - Web Audio API Demo
// Interagissez avec la zone de gauche pour générer du son !

// Création du contexte audio
const audioContext = new AudioContext();

// En attente d'interaction...`;

        this.#updateDisplay(code);
    }

    /**
     * Génère le code pour le démarrage du mode Theremin
     */
    generateThereminStart(frequency, volume, waveform) {
        const code = `// 🎛️ Mode Theremin - Son continu

// Création du contexte audio
const audioContext = new AudioContext();

// Création de l'oscillateur
const oscillator = audioContext.createOscillator();
oscillator.type = '${waveform}';
oscillator.frequency.setValueAtTime(${frequency.toFixed(1)}, audioContext.currentTime);

// Création du nœud de gain (volume)
const gainNode = audioContext.createGain();
gainNode.gain.setValueAtTime(${volume.toFixed(2)}, audioContext.currentTime);

// Connexion du graphe audio
oscillator.connect(gainNode);
gainNode.connect(audioContext.destination);

// Démarrage du son
oscillator.start();`;

        this.#updateDisplay(code);
    }

    /**
     * Génère le code pour la modulation Theremin
     */
    generateThereminModulate(frequency, volume) {
        const code = `// 🎛️ Mode Theremin - Modulation en temps réel

// Modulation douce de la fréquence (anti-zipper noise)
oscillator.frequency.setTargetAtTime(
    ${frequency.toFixed(1)},  // Nouvelle fréquence (Hz)
    audioContext.currentTime, // Temps de départ
    0.05                      // Constante de temps (lissage)
);

// Modulation douce du volume
gainNode.gain.setTargetAtTime(
    ${volume.toFixed(2)},     // Nouveau volume (0-1)
    audioContext.currentTime,
    0.05
);

// Position: X → ${frequency.toFixed(0)} Hz, Y → ${(volume * 100).toFixed(0)}%`;

        this.#updateDisplay(code);
    }

    /**
     * Génère le code pour une note en mode clic
     */
    generateClickNote(frequency, volume, waveform) {
        const code = `// 🖱️ Mode Clic - Note discrète avec enveloppe ADSR

const audioContext = new AudioContext();
const now = audioContext.currentTime;

// Création de l'oscillateur
const oscillator = audioContext.createOscillator();
oscillator.type = '${waveform}';
oscillator.frequency.setValueAtTime(${frequency.toFixed(1)}, now);

// Enveloppe ADSR via GainNode
const gainNode = audioContext.createGain();
gainNode.gain.setValueAtTime(0, now);

// Attack (montée rapide)
gainNode.gain.linearRampToValueAtTime(${volume.toFixed(2)}, now + 0.02);

// Decay → Sustain
gainNode.gain.linearRampToValueAtTime(${(volume * 0.7).toFixed(2)}, now + 0.1);

// Release (descente)
gainNode.gain.linearRampToValueAtTime(0, now + 0.3);

// Connexion et lecture
oscillator.connect(gainNode);
gainNode.connect(audioContext.destination);
oscillator.start(now);
oscillator.stop(now + 0.31);  // Auto-stop après la note`;

        this.#updateDisplay(code);
    }

    /**
     * Génère le code pour un pad
     */
    generatePadHit(padIndex, waveform) {
        // Gamme pentatonique
        const baseFreq = 261.63;
        const pentatonic = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28, 31, 33, 36];
        const semitones = pentatonic[padIndex % pentatonic.length];
        const frequency = baseFreq * Math.pow(2, semitones / 12);
        const noteName = this.#getNoteName(semitones);

        const code = `// 🎹 Mode Pads - Pad #${padIndex + 1} (${noteName})

const audioContext = new AudioContext();
const now = audioContext.currentTime;

// Calcul de la fréquence (gamme pentatonique)
const baseFreq = 261.63;  // C4 (Do central)
const semitones = ${semitones};  // Demi-tons au-dessus de C4
const frequency = baseFreq * Math.pow(2, semitones / 12);
// Résultat: ${frequency.toFixed(2)} Hz (${noteName})

// Création des nœuds audio
const oscillator = audioContext.createOscillator();
oscillator.type = '${waveform}';
oscillator.frequency.setValueAtTime(frequency, now);

const gainNode = audioContext.createGain();
gainNode.gain.setValueAtTime(0, now);
gainNode.gain.linearRampToValueAtTime(0.7, now + 0.02);
gainNode.gain.linearRampToValueAtTime(0.5, now + 0.1);
gainNode.gain.linearRampToValueAtTime(0, now + 0.4);

oscillator.connect(gainNode);
gainNode.connect(audioContext.destination);
oscillator.start(now);
oscillator.stop(now + 0.41);`;

        this.#updateDisplay(code);
    }

    #getNoteName(semitones) {
        const notes = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
        const octave = Math.floor(semitones / 12) + 4;
        const noteIndex = semitones % 12;
        return notes[noteIndex] + octave;
    }

    #updateDisplay(code) {
        this.#rawCode = code;
        if (this.#displayElement) {
            this.#displayElement.innerHTML = SyntaxHighlighter.highlight(code);
        }
    }

    /**
     * @returns {string} Code brut sans formatage HTML
     */
    getRawCode() {
        return this.#rawCode;
    }
}
