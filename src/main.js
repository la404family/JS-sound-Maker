import { Synthesizer } from './audio/Synthesizer.js';
import { InteractionPad } from './ui/InteractionPad.js';
import { Controls } from './ui/Controls.js';
import { CodeGenerator } from './utils/CodeGenerator.js';

/**
 * App - Point d'entrée principal
 * Orchestre tous les composants de l'application
 */
class App {
    #synth = null;
    #pad = null;
    #controls = null;
    #codeGen = null;

    constructor() {
        this.#init();
    }

    async #init() {
        // Attendre que le DOM soit prêt
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.#setup());
        } else {
            this.#setup();
        }
    }

    #setup() {
        // Initialiser le synthétiseur
        this.#synth = new Synthesizer();

        // Initialiser le générateur de code
        const codeDisplay = document.getElementById('code-display');
        this.#codeGen = new CodeGenerator(codeDisplay);

        // Initialiser le pad d'interaction
        const canvas = document.getElementById('interaction-pad');
        if (canvas) {
            this.#pad = new InteractionPad(canvas, this.#synth, this.#codeGen);
        }

        // Initialiser les contrôles
        this.#controls = new Controls(this.#synth);
        this.#controls.setPad(this.#pad);

        // Gestion du premier clic pour débloquer l'audio
        this.#setupAudioUnlock();

        // Message de bienvenue
        console.log('🎵 JS Sound Maker initialized!');
        console.log('Interact with the pad to generate sounds.');
    }

    #setupAudioUnlock() {
        const unlockAudio = async () => {
            if (!this.#synth.isUnlocked) {
                await this.#synth.unlock();
                document.body.classList.add('audio-unlocked');

                // Afficher un indicateur
                const indicator = document.getElementById('audio-status');
                if (indicator) {
                    indicator.textContent = '🔊 Audio activé';
                    indicator.classList.add('active');
                }
            }
        };

        // Déverrouiller au premier clic/touch
        document.addEventListener('click', unlockAudio, { once: true });
        document.addEventListener('touchstart', unlockAudio, { once: true });
    }
}

// Démarrer l'application
new App();
