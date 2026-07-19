/**
 * CodeAlpha AI Internship — Task 1
 * Language Translation Tool
 * Uses: MyMemory Free Translation API (no API key required)
 * Author: CodeAlpha Intern
 */

// ─── DOM References ───────────────────────────────────────────
const inputTextarea = document.getElementById('inputText');
const outputContent = document.getElementById('outputContent');
const sourceLangSel = document.getElementById('sourceLang');
const targetLangSel = document.getElementById('targetLang');
const charCountEl = document.getElementById('charCount');
const statusEl = document.getElementById('statusIndicator');
const translateBtn = document.getElementById('translateBtn');
const copyBtn = document.getElementById('copyBtn');
const speakBtn = document.getElementById('speakBtn');

const MAX_CHARS = 500;

// ─── Character Counter ────────────────────────────────────────
inputTextarea.addEventListener('input', () => {
    const len = inputTextarea.value.length;
    charCountEl.textContent = `${len} / ${MAX_CHARS}`;
    charCountEl.className = 'char-count' + (len > MAX_CHARS * 0.85 ? ' warn' : '');
});

// ─── Set Status ───────────────────────────────────────────────
function setStatus(text, type = '') {
    statusEl.className = 'status-indicator ' + type;
    const dotEl = statusEl.querySelector('.status-dot');
    statusEl.innerHTML = `<span class="status-dot"></span>${text}`;
}

// ─── Main Translate Function ──────────────────────────────────
async function translateText() {
    const text = inputTextarea.value.trim();
    if (!text) {
        setStatus('Please enter text first.', 'error');
        return;
    }
    if (text.length > MAX_CHARS) {
        setStatus(`Text exceeds ${MAX_CHARS} character limit.`, 'error');
        return;
    }

    const src = sourceLangSel.value;
    const tgt = targetLangSel.value;

    if (src !== 'auto' && src === tgt) {
        setStatus('Source and target languages are the same.', 'error');
        return;
    }

    // UI — loading state
    translateBtn.disabled = true;
    setStatus('Translating…', 'loading');
    outputContent.innerHTML = `<span class="output-placeholder">Translating, please wait…</span>`;

    const langPair = `${src === 'auto' ? 'en' : src}|${tgt}`;
    const apiUrl = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${langPair}`;

    try {
        const response = await fetch(apiUrl);

        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const data = await response.json();

        if (data.responseStatus === 200) {
            const translatedText = data.responseData.translatedText;
            outputContent.textContent = translatedText;
            setStatus('Translation complete', 'success');
            speakBtn.disabled = false;
            copyBtn.disabled = false;
        } else {
            throw new Error(data.responseDetails || 'Translation failed');
        }
    } catch (err) {
        outputContent.innerHTML = `<span class="output-placeholder">Error: ${err.message}. Please try again.</span>`;
        setStatus('Translation failed', 'error');
        console.error('[Translation Error]', err);
    } finally {
        translateBtn.disabled = false;
    }
}

// ─── Swap Languages ───────────────────────────────────────────
function swapLanguages() {
    const srcVal = sourceLangSel.value === 'auto' ? 'en' : sourceLangSel.value;
    const tgtVal = targetLangSel.value;

    // Swap output → input text
    const currentOutput = outputContent.textContent.trim();
    if (currentOutput && !currentOutput.includes('Translation will appear')) {
        inputTextarea.value = currentOutput;
        inputTextarea.dispatchEvent(new Event('input'));
    }

    // Swap dropdown selections
    setSelectValue(sourceLangSel, tgtVal);
    setSelectValue(targetLangSel, srcVal);

    // Reset output
    outputContent.innerHTML = `<span class="output-placeholder">Translation will appear here…</span>`;
    setStatus('', '');
    copyBtn.disabled = true;
    speakBtn.disabled = true;
}

function setSelectValue(selectEl, val) {
    for (let i = 0; i < selectEl.options.length; i++) {
        if (selectEl.options[i].value === val) {
            selectEl.selectedIndex = i;
            return;
        }
    }
}

// ─── Copy Translation ─────────────────────────────────────────
function copyTranslation() {
    const text = outputContent.textContent.trim();
    if (!text || text.includes('Translation will appear')) return;

    navigator.clipboard.writeText(text).then(() => {
        copyBtn.textContent = '✓ Copied!';
        copyBtn.classList.add('success');
        setTimeout(() => {
            copyBtn.textContent = '📋 Copy';
            copyBtn.classList.remove('success');
        }, 2000);
    }).catch(() => {
        // Fallback
        const ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
    });
}

// ─── Text-to-Speech ───────────────────────────────────────────
let isSpeaking = false;

function speakTranslation() {
    const text = outputContent.textContent.trim();
    if (!text || text.includes('Translation will appear')) return;

    if (isSpeaking) {
        window.speechSynthesis.cancel();
        speakBtn.textContent = '🔊 Listen';
        isSpeaking = false;
        return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = targetLangSel.value;
    utterance.rate = 0.9;

    utterance.onstart = () => { isSpeaking = true;
        speakBtn.textContent = '⏹ Stop'; };
    utterance.onend = () => { isSpeaking = false;
        speakBtn.textContent = '🔊 Listen'; };
    utterance.onerror = () => { isSpeaking = false;
        speakBtn.textContent = '🔊 Listen'; };

    window.speechSynthesis.speak(utterance);
}

// ─── Clear All ────────────────────────────────────────────────
function clearAll() {
    inputTextarea.value = '';
    outputContent.innerHTML = `<span class="output-placeholder">Translation will appear here…</span>`;
    inputTextarea.dispatchEvent(new Event('input'));
    setStatus('', '');
    copyBtn.disabled = true;
    speakBtn.disabled = true;
    window.speechSynthesis.cancel();
    isSpeaking = false;
}

// ─── Keyboard Shortcut: Ctrl+Enter ───────────────────────────
document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        translateText();
    }
});

// ─── Init ─────────────────────────────────────────────────────
copyBtn.disabled = true;
speakBtn.disabled = true;