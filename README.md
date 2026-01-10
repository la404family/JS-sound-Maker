<div align="center">

# 🎵 JS Sound Maker

**Synthétiseur audio interactif en JavaScript pur**

[![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/fr/docs/Web/JavaScript)
[![Web Audio API](https://img.shields.io/badge/Web_Audio_API-Native-4285F4?style=for-the-badge&logo=google-chrome&logoColor=white)](https://developer.mozilla.org/fr/docs/Web/API/Web_Audio_API)
[![CSS Grid](https://img.shields.io/badge/CSS-Grid_Layout-264de4?style=for-the-badge&logo=css3&logoColor=white)](https://developer.mozilla.org/fr/docs/Web/CSS/CSS_Grid_Layout)
[![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-Zero-success?style=for-the-badge)](#)

<br/>

<img src="https://img.shields.io/badge/Status-En_Développement-orange?style=flat-square" alt="Status"/>
<img src="https://img.shields.io/badge/Navigateurs-Chrome_|_Firefox_|_Edge-blue?style=flat-square" alt="Browsers"/>

---

*Une application web de synthèse sonore qui génère du son en temps réel via l'API Web Audio, tout en affichant dynamiquement le code JavaScript sous-jacent.*

[Démo en ligne](https://la404family.github.io/JS-sound-Maker/) • [Fonctionnalités](#-fonctionnalités) • [Installation](#-installation) • [Documentation](#-documentation-technique)

![Interface JS Sound Maker](readmeImage.png)

</div>

---

## 📋 Table des matières

- [🎯 À propos](#-à-propos)
- [✨ Fonctionnalités](#-fonctionnalités)
- [🖥️ Prérequis](#️-prérequis)
- [🚀 Installation](#-installation)
- [📁 Structure du projet](#-structure-du-projet)
- [🏗️ Architecture](#️-architecture)
- [📖 Documentation technique](#-documentation-technique)
- [🤝 Contribution](#-contribution)
- [📄 Licence](#-licence)

---

## 🎯 À propos

**JS Sound Maker** est un instrument musical expérimental et outil pédagogique technique qui démontre la puissance de l'écosystème JavaScript moderne **sans aucune dépendance externe**.

### Objectifs du projet

- 🎹 **Instrument musical** : Génération de son en temps réel via la Web Audio API
- 📚 **Outil pédagogique** : Affichage dynamique du code source responsable du son
- 🏛️ **Architecture robuste** : POO stricte en JavaScript ES6+ (Vanilla JS)
- ⚡ **Zero dépendance** : Aucun framework, aucune bibliothèque externe

---

## ✨ Fonctionnalités

| Fonctionnalité | Description |
|----------------|-------------|
| 🎛️ **Mode Frottement (Theremin)** | Contrôle continu fréquence/volume via mouvement souris/tactile |
| 🖱️ **Mode Clic** | Déclenchement d'enveloppes sonores discrètes |
| 🎚️ **Contrôles avancés** | Sliders et sélecteurs pour configuration fine |
| 🌊 **4 Formes d'ondes** | Sine, Square, Sawtooth, Triangle |
| 💻 **Code en temps réel** | Affichage du code JavaScript avec coloration syntaxique |
| 📋 **Copier le code** | Export du code généré vers le presse-papiers |
| 🎨 **Interface Split-Screen** | Zone tactile + panneau de code côte à côte |

---

## 🖥️ Prérequis

| Exigence | Minimum |
|----------|---------|
| **Résolution écran** | 1200px de largeur |
| **Navigateur** | Chrome 66+, Firefox 60+, Edge 79+, Safari 14+ |
| **Orientation** | Mode paysage recommandé |

> ⚠️ **Note** : L'API Web Audio nécessite une interaction utilisateur initiale pour activer le contexte audio (politique Autoplay).

---

## 🚀 Installation

```bash
# Cloner le dépôt
git clone https://github.com/votre-username/js-sound-maker.git

# Accéder au répertoire
cd js-sound-maker

# Ouvrir dans un navigateur (serveur local recommandé)
# Option 1 : Script automatique (Windows)
Double-cliquez sur `start_server.bat` à la racine du projet.

# Option 2 : Python
python -m http.server 8000

# Option 3 : Node.js (si installé)
npx serve

Ensuite, ouvrez `http://localhost:8000` dans votre navigateur.

---

## 📁 Structure du projet

```text
js-sound-maker/
│
├── 📄 index.html          # Structure DOM (Split screen)
├── 🎨 style.css           # CSS Grid Layout (min-width: 1200px)
├── 📜 script.js           # Logique principale
├── 📖 README.md           # Documentation
│
└── src/                   # Architecture modulaire (optionnel)
    ├── main.js            # Point d'entrée
    │
    ├── audio/             # 🔊 Moteur sonore
    │   ├── AudioContextManager.js  # Singleton AudioContext
    │   ├── Synthesizer.js          # Façade principale
    │   └── Voice.js                # Factory pour notes
    │
    ├── ui/                # 🖼️ Interface utilisateur
    │   ├── InteractionPad.js       # Zone tactile (Canvas + Events)
    │   └── Controls.js             # Sliders et boutons
    │
    └── utils/             # 🛠️ Utilitaires
        ├── CodeGenerator.js        # Génération de code
        └── SyntaxHighlighter.js    # Coloration syntaxique
```

---

## 🏗️ Architecture

### Diagramme des classes

```mermaid
classDiagram
    App --> AudioContextManager : utilise
    App --> Synthesizer : crée
    App --> InteractionPad : initialise
    
    Synthesizer --> Voice : fabrique
    Synthesizer --> AudioContextManager : récupère contexte
    
    InteractionPad --> Synthesizer : contrôle
    InteractionPad --> CodeGenerator : notifie
    
    CodeGenerator --> SyntaxHighlighter : formate
    
    class App {
        +init()
        +handleResize()
    }
    
    class AudioContextManager {
        -instance: AudioContextManager
        -context: AudioContext
        +unlock()
        +getContext()
    }
    
    class Synthesizer {
        -waveform: string
        -masterVolume: number
        +createVoice()
        +setWaveform()
    }
    
    class Voice {
        -oscillator: OscillatorNode
        -gainNode: GainNode
        +start()
        +modulate()
        +stop()
    }
```

### Design Patterns utilisés

| Pattern | Application |
|---------|-------------|
| **Singleton** | `AudioContextManager` - Instance unique du contexte audio |
| **Factory** | `Voice` - Création dynamique des nœuds audio |
| **Facade** | `Synthesizer` - Interface simplifiée du moteur audio |
| **Observer** | Flux de données unidirectionnel UI → Audio → Code |

---

## 📖 Documentation technique

<details>
<summary><b>🔊 API Web Audio - Concepts fondamentaux</b></summary>

### Graphe Audio

L'API repose sur un graphe de routage modulaire :

```
OscillatorNode → GainNode → AudioContext.destination
```

### Cycle de vie des oscillateurs

Les `OscillatorNode` sont conçus pour un usage unique ("fire-and-forget"). Une fois `stop()` appelé, l'oscillateur ne peut plus être redémarré.

### Politique Autoplay

Depuis Chrome 66+, le contexte audio démarre en état `suspended`. Il faut une interaction utilisateur pour appeler `context.resume()`.

</details>

<details>
<summary><b>🎹 Mapping fréquentiel logarithmique</b></summary>

La perception humaine de la hauteur est logarithmique. L'application utilise une fonction de transfert exponentielle :

$$Fréquence(x) = F_{min} \times \left( \frac{F_{max}}{F_{min}} \right)^{\frac{x}{Largeur}}$$

| Variable | Description | Exemple |
|----------|-------------|---------|
| $F_{min}$ | Fréquence basse | 60 Hz |
| $F_{max}$ | Fréquence haute | 2000 Hz |
| $x$ | Position curseur | 0 - Largeur |

</details>

<details>
<summary><b>🎨 Coloration syntaxique Pure JS</b></summary>

Implémentation sans bibliothèque externe via expressions régulières :

```javascript
highlight(code) {
    return code
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/(\/\/.*)/g, '<span class="comment">$1</span>')
        .replace(/\b(const|let|var|new)\b/g, '<span class="keyword">$1</span>')
        .replace(/\b(AudioContext|GainNode)\b/g, '<span class="api">$1</span>')
        .replace(/('.*?'|".*?")/g, '<span class="string">$1</span>')
        .replace(/\b(\d+(\.\d+)?)\b/g, '<span class="number">$1</span>');
}
```

</details>

<details>
<summary><b>⚡ Lissage des paramètres (Anti Zipper Noise)</b></summary>

Pour éviter les artefacts audibles lors des changements rapides :

| Mode | Méthode | Usage |
|------|---------|-------|
| **Clic** | `exponentialRampToValueAtTime()` | Enveloppes ADSR |
| **Drag** | `setTargetAtTime()` | Transition lisse (0.05s) |

</details>

---

## 🤝 Contribution

Les contributions sont les bienvenues ! 

1. 🍴 Fork le projet
2. 🌿 Créez votre branche (`git checkout -b feature/AmazingFeature`)
3. 💾 Committez vos changements (`git commit -m 'Add AmazingFeature'`)
4. 📤 Push vers la branche (`git push origin feature/AmazingFeature`)
5. 🔃 Ouvrez une Pull Request

---

## 📄 Licence

Distribué sous la licence MIT. Voir `LICENSE` pour plus d'informations.

---

<div align="center">

**Fait avec ❤️ en JavaScript pur**

[![GitHub stars](https://img.shields.io/github/stars/votre-username/js-sound-maker?style=social)](https://github.com/votre-username/js-sound-maker)

</div>