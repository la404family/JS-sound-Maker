/**
 * AudioContextManager - Singleton Pattern
 * Gère l'instance unique du contexte audio Web Audio API
 */
export class AudioContextManager {
    static #instance = null;
    #context = null;
    #isUnlocked = false;

    constructor() {
        if (AudioContextManager.#instance) {
            return AudioContextManager.#instance;
        }
        AudioContextManager.#instance = this;
    }

    /**
     * Récupère l'instance singleton
     * @returns {AudioContextManager}
     */
    static getInstance() {
        if (!AudioContextManager.#instance) {
            AudioContextManager.#instance = new AudioContextManager();
        }
        return AudioContextManager.#instance;
    }

    /**
     * Récupère ou crée le contexte audio
     * @returns {AudioContext}
     */
    getContext() {
        if (!this.#context) {
            this.#context = new (window.AudioContext || window.webkitAudioContext)();
        }
        return this.#context;
    }

    /**
     * Déverrouille le contexte audio (politique Autoplay)
     * Doit être appelé après une interaction utilisateur
     * @returns {Promise<void>}
     */
    async unlock() {
        if (this.#isUnlocked) return;
        
        const context = this.getContext();
        if (context.state === 'suspended') {
            await context.resume();
        }
        this.#isUnlocked = true;
    }

    /**
     * @returns {boolean} État de déverrouillage
     */
    get isUnlocked() {
        return this.#isUnlocked;
    }

    /**
     * Suspend le contexte audio
     * @returns {Promise<void>}
     */
    async suspend() {
        if (this.#context && this.#context.state === 'running') {
            await this.#context.suspend();
        }
    }

    /**
     * Reprend le contexte audio
     * @returns {Promise<void>}
     */
    async resume() {
        if (this.#context && this.#context.state === 'suspended') {
            await this.#context.resume();
        }
    }

    /**
     * @returns {number} Temps audio actuel
     */
    get currentTime() {
        return this.#context ? this.#context.currentTime : 0;
    }

    /**
     * @returns {AudioDestinationNode} Destination audio (speakers)
     */
    get destination() {
        return this.getContext().destination;
    }
}
