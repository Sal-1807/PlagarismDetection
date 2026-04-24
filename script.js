/* ================================================================
   PLAGIARISM DETECTION SIMULATOR – script.js
   Implements KMP and Rabin-Karp string matching for plagiarism
   detection with visualizations and side-by-side comparison.

   HOW TO RUN:
     1. Open the project folder in VS Code.
     2. Install the "Live Server" extension (ritwickdey.LiveServer).
     3. Right-click index.html → "Open with Live Server".
     4. The app opens in your browser at localhost:5500.
   ================================================================ */

/* ================================================================
   SECTION 1 – DEMO TEXT & SAMPLE INPUTS
   ================================================================ */

// Pre-loaded demo scenarios for the dropdown
const DEMOS = [
  {
    label: 'ML Paraphrase — High Similarity',
    doc1: `Machine learning is a subset of artificial intelligence that enables computers to learn from data and improve their performance over time without being explicitly programmed. It uses statistical techniques to allow systems to identify patterns, make decisions, and predict outcomes from large datasets. Common applications include image recognition, natural language processing, recommendation systems, and fraud detection. Deep learning, a subset of machine learning, uses neural networks with many layers to solve complex problems that were previously unsolvable.`,
    doc2: `Machine learning is a branch of artificial intelligence that allows computers to learn from data and improve automatically through experience. Statistical methods are used to enable these systems to recognize patterns, make predictions, and take decisions based on large volumes of data. Its real-world uses span image recognition, speech processing, recommendation engines, and detecting fraudulent activities. Deep learning uses multi-layered neural networks to tackle complex tasks that traditional algorithms could not handle effectively.`,
  },
  {
    label: 'Exact Copy — 100% Match',
    doc1: `The quick brown fox jumps over the lazy dog. This classic sentence contains every letter of the English alphabet and has been used for centuries as a typing test. Programmers and typographers alike rely on pangrams to display fonts and verify keyboard layouts. The sentence is short but remarkably efficient, packing all twenty-six letters into just nine words.`,
    doc2: `The quick brown fox jumps over the lazy dog. This classic sentence contains every letter of the English alphabet and has been used for centuries as a typing test. Programmers and typographers alike rely on pangrams to display fonts and verify keyboard layouts. The sentence is short but remarkably efficient, packing all twenty-six letters into just nine words.`,
  },
  {
    label: 'Climate vs Cooking — Low Similarity',
    doc1: `Climate change refers to long-term shifts in global temperatures and weather patterns. While some natural fluctuations occur, scientific evidence shows that human activities — particularly the burning of fossil fuels — have significantly accelerated global warming since the mid-twentieth century. Rising greenhouse gas concentrations trap heat in the atmosphere, causing glaciers to melt, sea levels to rise, and extreme weather events to become more frequent. Governments and international organisations are working to reduce carbon emissions and transition to renewable energy sources.`,
    doc2: `Baking bread at home requires just four ingredients: flour, water, yeast, and salt. The fermentation process is key — yeast consumes sugars in the flour and produces carbon dioxide, which causes the dough to rise and creates a light, airy texture inside the loaf. Kneading develops the gluten network that gives bread its chewy structure. After shaping, the dough must proof a second time before being baked at high temperature until a golden crust forms. The result is far superior to any store-bought alternative.`,
  },
  {
    label: 'History Essay — Medium Similarity',
    doc1: `The First World War, which lasted from 1914 to 1918, was one of the deadliest conflicts in human history. It began after the assassination of Archduke Franz Ferdinand of Austria-Hungary in Sarajevo, triggering a chain of alliances that drew the major European powers into war. The introduction of trench warfare on the Western Front led to years of brutal stalemate. New weapons such as poison gas, tanks, and aircraft transformed the nature of combat. The war ended with the signing of the Armistice on November 11, 1918, and the subsequent Treaty of Versailles reshaped the political map of Europe.`,
    doc2: `World War One lasted between 1914 and 1918 and remains among the most devastating wars ever fought. The conflict was sparked by the assassination of Archduke Franz Ferdinand in Sarajevo, which activated a web of European alliances and pulled nations into battle. On the Western Front, armies dug extensive trench systems, resulting in a prolonged and bloody stalemate. Modern military technology — including chemical weapons, armoured tanks, and combat aircraft — changed warfare dramatically. The war concluded with an Armistice signed in November 1918, and the Treaty of Versailles that followed redrew the borders of Europe.`,
  },
  {
    label: 'Sorting Algorithms — Medium Similarity',
    doc1: `Bubble sort is one of the simplest sorting algorithms. It repeatedly steps through the list, compares adjacent elements, and swaps them if they are in the wrong order. The process continues until the list is fully sorted. Although easy to understand and implement, bubble sort is inefficient for large datasets because its average and worst-case time complexity is O(n squared). Merge sort, by contrast, is a divide-and-conquer algorithm that splits the array in half, recursively sorts each half, and then merges the sorted halves back together. Its time complexity is O(n log n) in all cases, making it far more practical for large inputs.`,
    doc2: `Insertion sort builds the final sorted array one item at a time. It picks each element from the unsorted portion and places it in the correct position within the already-sorted portion, shifting larger elements one step to the right. Like bubble sort, insertion sort has a worst-case time complexity of O(n squared), but it performs well on small or nearly sorted datasets. Quick sort is another divide-and-conquer algorithm that selects a pivot element and partitions the array into elements smaller and larger than the pivot, then recursively sorts each partition. Its average time complexity is O(n log n), similar to merge sort, but it sorts in place and generally runs faster in practice.`,
  },
];

/* ================================================================
   SECTION 2 – UTILITY FUNCTIONS
   ================================================================ */

/**
 * Tokenise a string into lowercase words, stripping punctuation.
 * Common stop-words are filtered out to focus on meaningful content.
 * @param {string} text - raw document text
 * @returns {string[]} array of clean words
 */
function tokenise(text) {
  // Remove everything that isn't a letter, digit, or space
  const clean = text.toLowerCase().replace(/[^a-z0-9\s]/g, ' ');

  // Short stop-words that add noise to the similarity score
  const stopWords = new Set([
    'a','an','the','is','are','was','were','be','been','being',
    'have','has','had','do','does','did','will','would','shall','should',
    'may','might','must','can','could','to','of','in','on','at','by',
    'for','with','about','from','that','this','these','those','it','its',
    'and','or','but','so','yet','nor','not','as','if','then','than',
    'very','just','also','too','up','down','out','off','over','under',
    'again','further','once','both','each','few','more','most','other',
    'some','such','no','only','same','own','through','during','before',
    'after','above','below','between','into','through','while','which',
    'who','whom','what','when','where','why','how','all','their','they',
    'them','him','her','his','she','he','we','our','us','your','you',
    'my','me','i','their','there','here','any','every','either','neither',
  ]);

  return clean.split(/\s+/).filter(w => w.length > 2 && !stopWords.has(w));
}

/**
 * Count words in raw text for the live word-count display.
 * @param {string} text
 * @returns {number}
 */
function countWords(text) {
  return text.trim() === '' ? 0 : text.trim().split(/\s+/).length;
}

/**
 * Format elapsed milliseconds into a human-readable string.
 * @param {number} ms
 * @returns {string}
 */
function fmtTime(ms) {
  if (ms < 1)   return '<1 ms';
  if (ms < 1000) return `${ms.toFixed(2)} ms`;
  return `${(ms / 1000).toFixed(3)} s`;
}

/* ================================================================
   SECTION 3 – KMP ALGORITHM
   ================================================================ */

/**
 * Build the LPS (Longest Proper Prefix which is also a Suffix) array
 * for the KMP algorithm. This is the pre-processing step.
 *
 * Example: pattern = "ABABC"
 *   index: 0 1 2 3 4
 *   char:  A B A B C
 *   lps:   0 0 1 2 0
 *
 * @param {string} pattern
 * @returns {{ lps: number[], steps: string[] }}
 */
function buildLPS(pattern) {
  const m = pattern.length;
  const lps = new Array(m).fill(0);
  const steps = []; // human-readable trace for visualization

  let len = 0; // length of the previous longest prefix-suffix
  let i   = 1;

  while (i < m) {
    if (pattern[i] === pattern[len]) {
      // Characters match — extend the current prefix-suffix
      len++;
      lps[i] = len;
      steps.push(`lps[${i}]=${len}  ("${pattern.slice(0,len)}" is prefix=suffix)`);
      i++;
    } else {
      if (len !== 0) {
        // Fall back using the previous LPS value (key KMP insight)
        steps.push(`Mismatch at i=${i}. Falling back: len ${len}→${lps[len-1]}`);
        len = lps[len - 1];
      } else {
        lps[i] = 0;
        steps.push(`lps[${i}]=0 (no prefix-suffix)`);
        i++;
      }
    }
  }

  return { lps, steps };
}

/**
 * Run KMP search for all occurrences of `pattern` inside `text`.
 * Returns rich telemetry used by both the results display and the
 * visualization section.
 *
 * @param {string} text    - the "haystack"
 * @param {string} pattern - the word we are looking for
 * @returns {{ found: boolean, comparisons: number, matches: number[], trace: string[] }}
 */
function kmpSearch(text, pattern) {
  const n = text.length;
  const m = pattern.length;

  if (m === 0) return { found: false, comparisons: 0, matches: [], trace: [] };

  const { lps } = buildLPS(pattern);

  const matches    = [];
  const trace      = [];
  let comparisons  = 0;
  let i = 0; // index in text
  let j = 0; // index in pattern

  while (i < n) {
    comparisons++;
    if (text[i] === pattern[j]) {
      i++; j++;
      if (j === m) {
        // Full match found at text[i-m]
        matches.push(i - m);
        trace.push(`MATCH at text[${i-m}..${i-1}] = "${pattern}"`);
        j = lps[j - 1]; // continue searching
      }
    } else {
      if (j !== 0) {
        trace.push(`Mismatch text[${i}]='${text[i]}' vs pattern[${j}]='${pattern[j]}'. Skip j→${lps[j-1]}`);
        j = lps[j - 1]; // skip using LPS — no i backtracking!
      } else {
        trace.push(`Mismatch text[${i}]='${text[i]}'. Advance i.`);
        i++;
      }
    }
  }

  return { found: matches.length > 0, comparisons, matches, trace };
}

/**
 * Run KMP over the full pair of documents.
 * We search for each word from doc2's vocabulary inside doc1's joined text.
 *
 * @param {string[]} words1 - tokens from document 1
 * @param {string[]} words2 - tokens from document 2
 * @returns {{ matchedWords: Set<string>, comparisons: number, timeMs: number, sampleTraces: string[], samplePatterns: string[] }}
 */
function runKMP(words1, words2) {
  const text      = words1.join(' ');    // search space
  const vocab2    = [...new Set(words2)]; // unique words from doc2

  let totalComparisons = 0;
  const matchedWords   = new Set();
  const sampleTraces   = [];
  const samplePatterns = [];

  const t0 = performance.now();

  for (const word of vocab2) {
    const result = kmpSearch(text, word);
    totalComparisons += result.comparisons;
    if (result.found) {
      matchedWords.add(word);
      // Keep the first 3 match traces for visualization
      if (samplePatterns.length < 3) {
        samplePatterns.push(word);
        sampleTraces.push(...result.trace.slice(0, 4));
      }
    }
  }

  const timeMs = performance.now() - t0;

  return { matchedWords, comparisons: totalComparisons, timeMs, sampleTraces, samplePatterns };
}

/* ================================================================
   SECTION 4 – RABIN-KARP ALGORITHM
   ================================================================ */

/**
 * Compute a simple polynomial rolling hash.
 *
 * hash(s) = s[0]*BASE^(m-1) + s[1]*BASE^(m-2) + ... + s[m-1]  (mod MOD)
 *
 * The "rolling" trick: when the window slides by one character,
 *   newHash = (oldHash - s[0] * BASE^(m-1)) * BASE + newChar   (mod MOD)
 * This runs in O(1) per step instead of O(m).
 *
 * @param {string} str
 * @returns {number} hash value
 */
const RK_BASE = 31;    // small prime for character mapping
const RK_MOD  = 1e9 + 9; // large prime to reduce collisions

function rkHash(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    // Map 'a'→1 … 'z'→26 to avoid hash(empty)=hash(a)
    h = (h * RK_BASE + (str.charCodeAt(i) - 96)) % RK_MOD;
  }
  return h;
}

/**
 * Search for `pattern` inside `text` using the Rabin-Karp algorithm.
 *
 * @param {string} text
 * @param {string} pattern
 * @returns {{ found: boolean, comparisons: number, matches: number[], hashLog: Array }}
 */
function rkSearch(text, pattern) {
  const n = text.length;
  const m = pattern.length;
  if (m === 0 || m > n) return { found: false, comparisons: 0, matches: [], hashLog: [] };

  const patHash   = rkHash(pattern);
  const matches   = [];
  const hashLog   = []; // for visualization
  let comparisons = 0;

  // Precompute BASE^(m-1) mod MOD (needed for rolling subtraction)
  let basePow = 1;
  for (let i = 0; i < m - 1; i++) basePow = (basePow * RK_BASE) % RK_MOD;

  // Compute hash for the first window
  let windowHash = rkHash(text.slice(0, m));

  for (let i = 0; i <= n - m; i++) {
    comparisons++;
    const isHashMatch = (windowHash === patHash);

    if (isHashMatch) {
      // Verify character by character to rule out hash collisions
      if (text.slice(i, i + m) === pattern) {
        matches.push(i);
        hashLog.push({ i, windowHash, patHash, hit: true, collision: false });
      } else {
        hashLog.push({ i, windowHash, patHash, hit: false, collision: true }); // spurious hit
        comparisons += m; // collision → extra comparison cost
      }
    } else {
      if (hashLog.length < 6) { // keep log short for visualization
        hashLog.push({ i, windowHash, patHash, hit: false, collision: false });
      }
    }

    // Roll the hash forward (remove leftmost char, add new rightmost char)
    if (i < n - m) {
      const leaving  = text.charCodeAt(i) - 96;
      const entering = text.charCodeAt(i + m) - 96;
      windowHash = ((windowHash - leaving * basePow % RK_MOD + RK_MOD) * RK_BASE + entering) % RK_MOD;
    }
  }

  return { found: matches.length > 0, comparisons, matches, hashLog };
}

/**
 * Run Rabin-Karp over the full document pair.
 *
 * @param {string[]} words1
 * @param {string[]} words2
 * @returns {{ matchedWords: Set<string>, comparisons: number, timeMs: number, sampleHashLog: Array, samplePatterns: string[] }}
 */
function runRabinKarp(words1, words2) {
  const text     = words1.join(' ');
  const vocab2   = [...new Set(words2)];

  let totalComparisons = 0;
  const matchedWords   = new Set();
  const sampleHashLog  = [];
  const samplePatterns = [];

  const t0 = performance.now();

  for (const word of vocab2) {
    const result = rkSearch(text, word);
    totalComparisons += result.comparisons;
    if (result.found) {
      matchedWords.add(word);
      if (samplePatterns.length < 3 && result.hashLog.length > 0) {
        samplePatterns.push(word);
        sampleHashLog.push(...result.hashLog.slice(0, 4));
      }
    }
  }

  const timeMs = performance.now() - t0;

  return { matchedWords, comparisons: totalComparisons, timeMs, sampleHashLog, samplePatterns };
}

/* ================================================================
   SECTION 5 – SIMILARITY SCORE
   ================================================================ */

/**
 * Compute the Jaccard-style similarity percentage.
 * Formula: (matched meaningful words / max words in either doc) × 100
 *
 * @param {Set<string>} matchedWords
 * @param {string[]} words1
 * @param {string[]} words2
 * @returns {number} percentage 0–100
 */
function computeSimilarity(matchedWords, words1, words2) {
  const maxLen = Math.max(new Set(words1).size, new Set(words2).size);
  if (maxLen === 0) return 0;
  return Math.min(100, (matchedWords.size / maxLen) * 100);
}

/* ================================================================
   SECTION 6 – VISUALIZATION BUILDERS
   ================================================================ */

/**
 * Build the KMP visualization HTML:
 * - LPS table for the first sample pattern
 * - Match / skip trace rows
 *
 * @param {string[]} samplePatterns
 * @param {string[]} sampleTraces
 * @returns {string} HTML string
 */
function buildKMPViz(samplePatterns, sampleTraces) {
  if (samplePatterns.length === 0) {
    return '<p style="color:var(--text-muted);font-size:.8rem;">No patterns sampled (documents may be very short).</p>';
  }

  const pattern = samplePatterns[0];
  const { lps, steps } = buildLPS(pattern);

  // LPS table header row
  let tableHead = '<tr>';
  for (let i = 0; i < pattern.length; i++) tableHead += `<th>i=${i}</th>`;
  tableHead += '</tr>';

  // LPS character row
  let charRow = '<tr>';
  for (const ch of pattern) charRow += `<td>${ch}</td>`;
  charRow += '</tr>';

  // LPS value row (non-zero values highlighted)
  let lpsRow = '<tr>';
  for (const v of lps) lpsRow += `<td class="${v > 0 ? 'lps-nonzero' : ''}">${v}</td>`;
  lpsRow += '</tr>';

  // Trace rows (limited to 8 to avoid overflow)
  const traceHtml = sampleTraces.slice(0, 8).map(t => {
    const isMatch = t.startsWith('MATCH');
    const isMiss  = t.includes('Mismatch');
    return `<div class="trace-row ${isMatch ? 'trace-match' : ''} ${isMiss ? 'trace-miss' : ''}">
      <i class="fa-solid ${isMatch ? 'fa-circle-check' : isMiss ? 'fa-circle-xmark' : 'fa-circle-info'}" style="font-size:.7rem;"></i>
      ${escapeHtml(t)}
    </div>`;
  }).join('');

  return `
    <div style="margin-bottom:.75rem;">
      <span style="color:var(--text-muted);font-size:.73rem;">Sample pattern:</span>
      <span style="color:#fbbf24;font-family:var(--font-mono);margin-left:.4rem;">"${escapeHtml(pattern)}"</span>
    </div>
    <div style="margin-bottom:.5rem;font-size:.73rem;color:var(--accent-glow);font-weight:600;">LPS Array</div>
    <div class="lps-table-wrap">
      <table class="lps-table">
        ${tableHead}${charRow}${lpsRow}
      </table>
    </div>
    <div style="margin:0.75rem 0 0.4rem;font-size:.73rem;color:var(--accent-glow);font-weight:600;">Match Trace (first 8 steps)</div>
    ${traceHtml}
    <div style="margin-top:.6rem;font-size:.7rem;color:var(--text-muted);">
      LPS construction steps: ${escapeHtml(steps.slice(0,4).join(' | '))}${steps.length > 4 ? ' …' : ''}
    </div>`;
}

/**
 * Build the Rabin-Karp visualization HTML:
 * - Rolling hash table showing window, window hash, pattern hash, result
 *
 * @param {string[]} samplePatterns
 * @param {Array}    sampleHashLog
 * @param {string}   text - original joined text from doc1
 * @returns {string} HTML string
 */
function buildRKViz(samplePatterns, sampleHashLog, text) {
  if (samplePatterns.length === 0) {
    return '<p style="color:var(--text-muted);font-size:.8rem;">No patterns sampled.</p>';
  }

  const pattern = samplePatterns[0];
  const patHash = rkHash(pattern);
  const m       = pattern.length;

  const rows = sampleHashLog.slice(0, 8).map(entry => {
    const windowStr = text.slice(entry.i, entry.i + m) || '…';
    let icon, cls;
    if (entry.hit)        { icon = 'fa-circle-check';       cls = 'hash-hit'; }
    else if (entry.collision) { icon = 'fa-triangle-exclamation'; cls = 'hash-miss'; }
    else                  { icon = 'fa-circle-xmark';       cls = 'hash-miss'; }

    const label = entry.hit ? 'MATCH' : entry.collision ? 'COLLISION (spurious)' : 'miss';

    return `<div class="hash-row ${cls}">
      <i class="fa-solid ${icon}" style="font-size:.7rem;"></i>
      <span style="min-width:80px;">i=${entry.i}</span>
      <span>window <span class="hash-code">"${escapeHtml(windowStr)}"</span></span>
      <span>H=<span class="hash-code">${entry.windowHash}</span></span>
      <span style="color:var(--text-muted);">patH=<span class="hash-code">${patHash}</span></span>
      <span style="margin-left:auto;">${label}</span>
    </div>`;
  }).join('');

  return `
    <div style="margin-bottom:.75rem;">
      <span style="color:var(--text-muted);font-size:.73rem;">Sample pattern:</span>
      <span style="color:#fbbf24;font-family:var(--font-mono);margin-left:.4rem;">"${escapeHtml(pattern)}"</span>
      <span style="color:var(--text-muted);font-size:.73rem;margin-left:.8rem;">Pattern hash:</span>
      <span style="color:#34d399;font-family:var(--font-mono);margin-left:.4rem;">${patHash}</span>
    </div>
    <div style="font-size:.73rem;color:var(--rk-color);font-weight:600;margin-bottom:.35rem;">Rolling Hash Window Log (first 8 entries)</div>
    ${rows}
    <div style="margin-top:.6rem;font-size:.7rem;color:var(--text-muted);">
      BASE=${RK_BASE} &nbsp;|&nbsp; MOD=10^9+9 &nbsp;|&nbsp; Rolling update: O(1) per slide
    </div>`;
}

/* ================================================================
   SECTION 7 – RESULT DISPLAY HELPERS
   ================================================================ */

/**
 * Escape HTML special chars to safely inject text into innerHTML.
 * @param {string} str
 * @returns {string}
 */
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Wrap each word in the document that appears in `matchedSet` with a
 * highlighted span. Non-matched words render as plain text.
 *
 * @param {string}   text       - original document text
 * @param {Set}      matchedSet - set of matched words (lowercase)
 * @returns {string} HTML with highlights
 */
function buildHighlightedDoc(text, matchedSet) {
  // Split on whitespace keeping delimiters so spacing is preserved
  const tokens = text.split(/(\s+)/);
  return tokens.map(token => {
    const clean = token.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (matchedSet.has(clean)) {
      return `<span class="hl-word">${escapeHtml(token)}</span>`;
    }
    return escapeHtml(token);
  }).join('');
}

/**
 * Generate the metric boxes (4 key numbers) for an algorithm card.
 *
 * @param {{ matchedWords: Set, comparisons: number, timeMs: number }} result
 * @param {number}  similarity
 * @param {'kmp'|'rk'} algo
 * @returns {string} HTML string
 */
function buildMetrics(result, similarity, algo) {
  const cls = algo === 'kmp' ? 'kmp-val' : 'rk-val';
  return `
    <div class="metric-box">
      <div class="metric-label">Similarity</div>
      <div class="metric-value ${cls}">${similarity.toFixed(1)}%</div>
    </div>
    <div class="metric-box">
      <div class="metric-label">Matched Words</div>
      <div class="metric-value ${cls}">${result.matchedWords.size}</div>
    </div>
    <div class="metric-box">
      <div class="metric-label">Comparisons</div>
      <div class="metric-value ${cls}">${result.comparisons.toLocaleString()}</div>
    </div>
    <div class="metric-box">
      <div class="metric-label">Time Taken</div>
      <div class="metric-value ${cls}">${fmtTime(result.timeMs)}</div>
    </div>`;
}

/**
 * Return CSS class and label text for a given similarity percentage.
 * @param {number} pct
 * @returns {{ cls: string, label: string }}
 */
function riskLevel(pct) {
  if (pct < 25) return { cls: 'risk-low',    label: 'Low Risk'    };
  if (pct < 55) return { cls: 'risk-medium', label: 'Medium Risk' };
  return              { cls: 'risk-high',   label: 'High Risk — Likely Plagiarism' };
}

/* ================================================================
   SECTION 8 – EXPORT REPORT
   ================================================================ */

/**
 * Build and trigger a download for a plain-text summary report.
 * @param {object} reportData - data collected during analysis
 */
function exportReport(reportData) {
  const { doc1, doc2, kmpResult, rkResult, similarity, matchedWords } = reportData;

  const lines = [
    '============================================================',
    ' PLAGIARISM DETECTION REPORT',
    ' Generated: ' + new Date().toLocaleString(),
    '============================================================',
    '',
    `Overall Similarity       : ${similarity.toFixed(2)}%`,
    `Risk Level               : ${riskLevel(similarity).label}`,
    '',
    '--- KMP Algorithm ---',
    `  Matched Words          : ${kmpResult.matchedWords.size}`,
    `  Total Comparisons      : ${kmpResult.comparisons.toLocaleString()}`,
    `  Time Taken             : ${fmtTime(kmpResult.timeMs)}`,
    `  Time Complexity        : O(n + m)`,
    '',
    '--- Rabin-Karp Algorithm ---',
    `  Matched Words          : ${rkResult.matchedWords.size}`,
    `  Total Comparisons      : ${rkResult.comparisons.toLocaleString()}`,
    `  Time Taken             : ${fmtTime(rkResult.timeMs)}`,
    `  Time Complexity        : O(n + m) avg, O(n·m) worst`,
    '',
    '--- Matched Words ---',
    [...matchedWords].join(', '),
    '',
    '--- Document 1 (first 300 chars) ---',
    doc1.slice(0, 300),
    '',
    '--- Document 2 (first 300 chars) ---',
    doc2.slice(0, 300),
    '',
    '============================================================',
    ' DAA Real-World Application Demo',
    ' Plagiarism Detection using String Matching Algorithms',
    '============================================================',
  ];

  const blob = new Blob([lines.join('\n')], { type: 'text/plain' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = 'plagiarism_report.txt';
  a.click();
  URL.revokeObjectURL(url);
}

/* ================================================================
   SECTION 9 – SCANNING ANIMATION CONTROLLER
   ================================================================ */

/**
 * Run the fake scanning animation sequence, then call `onDone`.
 * The sequence cycles through status messages and fills the
 * progress bar over ~2 seconds.
 *
 * @param {Function} onDone - called when animation finishes
 */
function runScanAnimation(onDone) {
  const statusEl   = document.getElementById('scanStatus');
  const progressEl = document.getElementById('scanProgressBar');
  const messages   = [
    'Tokenising documents…',
    'Building KMP LPS table…',
    'Running KMP pattern matching…',
    'Computing rolling hashes (Rabin-Karp)…',
    'Comparing hash windows…',
    'Collating matched segments…',
    'Calculating similarity score…',
    'Generating report…',
  ];

  let step = 0;
  const totalSteps = messages.length;

  function tick() {
    if (step >= totalSteps) {
      onDone();
      return;
    }
    statusEl.textContent = messages[step];
    progressEl.style.width = `${((step + 1) / totalSteps) * 100}%`;
    step++;
    setTimeout(tick, 250);
  }

  tick();
}

/* ================================================================
   SECTION 10 – MAIN ANALYSIS ORCHESTRATOR
   ================================================================ */

// Store report data for export (populated after each analysis run)
let lastReportData = null;

/**
 * Entry point when the user clicks "Check Similarity".
 * Validates inputs → shows scan animation → runs algorithms →
 * displays results.
 */
function runAnalysis() {
  const doc1 = document.getElementById('doc1').value.trim();
  const doc2 = document.getElementById('doc2').value.trim();

  // Validate that both documents have content
  if (!doc1 || !doc2) {
    alert('Please enter text in both documents before analysing.');
    return;
  }
  if (doc1.length < 20 || doc2.length < 20) {
    alert('Documents are too short. Please enter at least a sentence in each.');
    return;
  }

  // Hide previous results, show scanning section
  document.getElementById('resultsArea').style.display   = 'none';
  document.getElementById('scanningSection').style.display = 'block';
  document.getElementById('scanningSection').scrollIntoView({ behavior: 'smooth', block: 'center' });

  // Run the scanning animation, then do the actual work
  runScanAnimation(() => {
    // ------- Core algorithm execution -------
    const words1 = tokenise(doc1);
    const words2 = tokenise(doc2);

    const kmpResult = runKMP(words1, words2);
    const rkResult  = runRabinKarp(words1, words2);

    // Union of matched words from both algorithms
    const allMatched = new Set([...kmpResult.matchedWords, ...rkResult.matchedWords]);

    // Similarity uses KMP's matched set as the canonical result
    const similarity = computeSimilarity(kmpResult.matchedWords, words1, words2);

    // Simulated AI confidence score (adds demo flair)
    const aiScore = Math.min(99, Math.round(similarity * 0.85 + Math.random() * 10)).toFixed(0);

    // Save for export
    lastReportData = { doc1, doc2, kmpResult, rkResult, similarity, matchedWords: allMatched };

    // ------- Populate the UI -------
    populateResults({ doc1, doc2, words1, words2, kmpResult, rkResult, similarity, allMatched, aiScore });

    // Hide scanner, reveal results
    document.getElementById('scanningSection').style.display = 'none';
    const resultsArea = document.getElementById('resultsArea');
    resultsArea.style.display = 'block';
    resultsArea.classList.add('reveal');
    resultsArea.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}

/**
 * Write all computed data into the DOM (results area).
 *
 * @param {object} data - destructured payload from runAnalysis
 */
function populateResults({ doc1, doc2, words1, words2, kmpResult, rkResult, similarity, allMatched, aiScore }) {

  // ---- Overall result ----
  const { cls: riskCls, label: riskLabel } = riskLevel(similarity);

  document.getElementById('bigPercent').textContent = `${similarity.toFixed(1)}%`;
  const riskBadgeEl = document.getElementById('riskBadge');
  riskBadgeEl.textContent = riskLabel;
  riskBadgeEl.className   = `risk-badge ${riskCls}`;

  // Animate the progress bar after a tiny delay so CSS transition fires
  setTimeout(() => {
    document.getElementById('progressFill').style.width = `${similarity.toFixed(1)}%`;
  }, 100);

  // Quick stat pills
  document.getElementById('resultStats').innerHTML = `
    <div class="stat-pill"><i class="fa-solid fa-check-double"></i> ${allMatched.size} matched words</div>
    <div class="stat-pill"><i class="fa-solid fa-file-lines"></i> Doc1: ${words1.length} tokens</div>
    <div class="stat-pill"><i class="fa-solid fa-file-lines"></i> Doc2: ${words2.length} tokens</div>`;

  document.getElementById('aiScore').textContent = `${aiScore}%`;

  // ---- Algorithm metrics ----
  document.getElementById('kmpMetrics').innerHTML = buildMetrics(kmpResult, similarity, 'kmp');
  document.getElementById('rkMetrics').innerHTML  = buildMetrics(rkResult,  similarity, 'rk');

  // ---- Highlighted viewer ----
  document.getElementById('highlightDoc1').innerHTML = buildHighlightedDoc(doc1, allMatched);
  document.getElementById('highlightDoc2').innerHTML = buildHighlightedDoc(doc2, allMatched);

  // ---- Visualizations ----
  const textForViz = words1.join(' ');
  document.getElementById('kmpVizContainer').innerHTML = buildKMPViz(kmpResult.samplePatterns, kmpResult.sampleTraces);
  document.getElementById('rkVizContainer').innerHTML  = buildRKViz(rkResult.samplePatterns, rkResult.sampleHashLog, textForViz);
}

/* ================================================================
   SECTION 11 – LIVE WORD COUNT
   ================================================================ */

/**
 * Update the word-count chip for a given textarea.
 * @param {string} textareaId - id of the textarea element
 * @param {string} countId    - id of the span to update
 */
function updateWordCount(textareaId, countId) {
  const text  = document.getElementById(textareaId).value;
  const count = countWords(text);
  document.getElementById(countId).textContent = `${count} word${count !== 1 ? 's' : ''}`;
}

/* ================================================================
   SECTION 12 – EDUCATIONAL PANEL TOGGLE
   ================================================================ */

function initEduPanel() {
  const btn     = document.getElementById('eduToggle');
  const content = document.getElementById('eduContent');
  const arrow   = document.getElementById('eduArrow');

  btn.addEventListener('click', () => {
    const open = content.classList.toggle('open');
    arrow.classList.toggle('open', open);
    btn.classList.toggle('open', open);
    btn.querySelector('span').textContent = open ? 'Collapse Educational Panel' : 'Expand Educational Panel';
  });
}

/* ================================================================
   SECTION 13 – EVENT LISTENERS & INITIALISATION
   ================================================================ */

document.addEventListener('DOMContentLoaded', () => {

  // Live word counts as user types
  document.getElementById('doc1').addEventListener('input', () => updateWordCount('doc1', 'wc1'));
  document.getElementById('doc2').addEventListener('input', () => updateWordCount('doc2', 'wc2'));

  // Load selected demo text
  document.getElementById('btnDemo').addEventListener('click', () => {
    const idx  = parseInt(document.getElementById('demoSelect').value, 10);
    const demo = DEMOS[idx] || DEMOS[0];
    document.getElementById('doc1').value = demo.doc1;
    document.getElementById('doc2').value = demo.doc2;
    updateWordCount('doc1', 'wc1');
    updateWordCount('doc2', 'wc2');
  });

  // Clear all
  document.getElementById('btnClear').addEventListener('click', () => {
    document.getElementById('doc1').value = '';
    document.getElementById('doc2').value = '';
    updateWordCount('doc1', 'wc1');
    updateWordCount('doc2', 'wc2');
    document.getElementById('resultsArea').style.display   = 'none';
    document.getElementById('scanningSection').style.display = 'none';
  });

  // Analyse button
  document.getElementById('btnAnalyze').addEventListener('click', runAnalysis);

  // Export report (only visible after analysis)
  document.getElementById('btnExport').addEventListener('click', () => {
    if (lastReportData) {
      exportReport(lastReportData);
    } else {
      alert('Run an analysis first to generate a report.');
    }
  });

  // Educational panel toggle
  initEduPanel();

  // Pre-populate initial word counts (in case browser restored textarea values)
  updateWordCount('doc1', 'wc1');
  updateWordCount('doc2', 'wc2');
});
