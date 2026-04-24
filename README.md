# Plagiarism Detection Simulator

An interactive web-based simulator for academic plagiarism detection, built as a Design & Analysis of Algorithms (DAA) project. It compares two classic string-matching algorithms — **Knuth-Morris-Pratt (KMP)** and **Rabin-Karp** — side by side on real document inputs.

## What it does

Paste two documents into the input panels, click **Check Similarity**, and the app:

- Tokenises and filters stop-words from both documents
- Runs KMP and Rabin-Karp simultaneously to find matching words
- Computes a Jaccard-style similarity percentage
- Highlights matched words in both documents
- Shows per-algorithm stats: comparisons made, execution time, match count
- Visualises the KMP LPS table and Rabin-Karp rolling-hash trace
- Exports a plain-text report

## Algorithms

### Knuth-Morris-Pratt (KMP)

Builds a **Longest Proper Prefix-Suffix (LPS)** array from the pattern in O(m) time, then scans the text in O(n) time without ever backtracking the text pointer.

| | Complexity |
|---|---|
| Preprocessing | O(m) |
| Search | O(n + m) worst-case |
| Space | O(m) |

### Rabin-Karp

Uses a **polynomial rolling hash** (base 31, mod 10⁹+9) to slide a window across the text in O(1) per step. Hash matches are verified character-by-character to eliminate spurious hits.

| | Complexity |
|---|---|
| Preprocessing | O(m) |
| Search (avg) | O(n + m) |
| Search (worst) | O(n · m) — hash collisions |
| Space | O(1) |

Rabin-Karp's main advantage is **multi-pattern matching** — it can fingerprint many patterns at once, which is how tools like Turnitin and MOSS scale.

## Project structure

```
PlagarismDAA/
├── index.html   # UI layout, educational panels, comparison tables
├── script.js    # All algorithm logic, analysis orchestration, DOM handling
└── style.css    # Dark glassmorphism theme, CSS design tokens, responsive layout
```

No build step, no dependencies — pure HTML/CSS/JS. External CDN resources: Font Awesome 6.5 and Google Fonts (Inter + JetBrains Mono).

## Running locally

1. Open the folder in **VS Code**
2. Install the [Live Server](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer) extension
3. Right-click `index.html` → **Open with Live Server**
4. Visit `http://localhost:5500` in any modern browser

Any browser with ES6+ support works (Chrome, Firefox, Safari, Edge).

## Key features

- Live word counter as you type
- Pre-loaded demo texts (high-similarity ML documents) for quick testing
- Color-coded risk levels: Low / Medium / High similarity
- KMP LPS array table and step-by-step match trace
- Rabin-Karp rolling hash window log with collision flags
- Export analysis as `.txt` report
- Collapsible "Learn — How It Works" section explaining both algorithms
- Fully responsive dark UI

## Educational context

This project illustrates how real plagiarism checkers (Turnitin, iThenticate), code similarity tools (MOSS), and even version control systems (Git diff) use efficient string-matching under the hood. The in-app educational panel covers KMP, Rabin-Karp, rolling hashes, LPS tables, and hash collisions.
