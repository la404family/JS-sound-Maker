/**
 * SyntaxHighlighter - Coloration syntaxique pure JS
 * Transforme du code JavaScript en HTML coloré
 */
export class SyntaxHighlighter {
    static #patterns = [
        // Order matters - more specific patterns first
        { pattern: /(\/\/.*)/g, class: 'comment' },
        { pattern: /(\/\*[\s\S]*?\*\/)/g, class: 'comment' },
        { pattern: /\b(const|let|var|function|class|new|return|if|else|for|while|async|await|import|export|from)\b/g, class: 'keyword' },
        { pattern: /\b(AudioContext|OscillatorNode|GainNode|AudioParam|AudioDestinationNode)\b/g, class: 'api' },
        { pattern: /\b(true|false|null|undefined|NaN|Infinity)\b/g, class: 'boolean' },
        { pattern: /('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"|`(?:[^`\\]|\\.)*`)/g, class: 'string' },
        { pattern: /\b(\d+\.?\d*)\b/g, class: 'number' },
        { pattern: /\.(connect|start|stop|createOscillator|createGain|setValueAtTime|linearRampToValueAtTime|setTargetAtTime|resume)\b/g, class: 'method' },
    ];

    /**
     * Applique la coloration syntaxique au code
     * @param {string} code - Code source JavaScript
     * @returns {string} HTML avec spans colorés
     */
    static highlight(code) {
        // Escape HTML entities first
        let result = code
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;');

        // Apply syntax highlighting patterns
        for (const { pattern, class: className } of this.#patterns) {
            result = result.replace(pattern, `<span class="token ${className}">$1</span>`);
        }

        return result;
    }

    /**
     * Crée un élément pre/code coloré
     * @param {string} code - Code source JavaScript
     * @returns {HTMLElement} Élément DOM
     */
    static createCodeBlock(code) {
        const pre = document.createElement('pre');
        const codeEl = document.createElement('code');
        codeEl.className = 'language-javascript';
        codeEl.innerHTML = this.highlight(code);
        pre.appendChild(codeEl);
        return pre;
    }
}
