/**
 * JS Sound Maker - Bootstrap Script
 * Fallback / polyfill pour les navigateurs sans support ES6 modules
 */

// Ce fichier sert de point d'entrée alternatif
// Le chargement principal se fait via src/main.js en module ES6

(function () {
    'use strict';

    // Vérification du support des modules ES6
    if (!('noModule' in HTMLScriptElement.prototype)) {
        console.warn('Votre navigateur ne supporte pas les modules ES6.');
        console.warn('Veuillez utiliser Chrome 61+, Firefox 60+, Safari 11+, ou Edge 16+.');

        // Afficher un message à l'utilisateur
        document.addEventListener('DOMContentLoaded', function () {
            var container = document.querySelector('.main');
            if (container) {
                container.innerHTML = '<div style="padding: 2rem; text-align: center;">' +
                    '<h2>⚠️ Navigateur non supporté</h2>' +
                    '<p>Veuillez utiliser un navigateur moderne comme Chrome, Firefox, Edge ou Safari.</p>' +
                    '</div>';
            }
        });
    }
})();
