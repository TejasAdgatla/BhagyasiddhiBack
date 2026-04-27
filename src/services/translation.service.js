/**
 * SOVEREIGN TRANSLATION ENGINE (Resilient Plus)
 * Removed ESM dependencies to ensure absolute stability in CommonJS.
 */

// Simple but effective character-based language detection
async function detectLanguage(text) {
  if (!text) return 'en';
  
  // Devanagari range is used for both Hindi and Marathi
  const hasDevanagari = /[\u0900-\u097F]/.test(text);
  
  if (hasDevanagari) {
    // Basic heuristic: check for common Marathi-only characters like ळ
    const isMarathi = /[\u0932\u0933]/.test(text) && text.includes('आहे');
    return isMarathi ? 'mr' : 'hi';
  }
  
  return 'en';
}

async function translateText(text, targetLang) {
  if (!text || !text.trim()) return "";
  
  const langCodes = { hi: 'hi', mr: 'mr', en: 'en' };
  const target = langCodes[targetLang] || targetLang;

  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${target}&dt=t&q=${encodeURIComponent(text)}`;
    const https = require('https');
    
    return new Promise((resolve) => {
      https.get(url, (res) => {
        let data = '';
        res.on('data', (chunk) => data += chunk);
        res.on('end', () => {
          try {
            const parsed = JSON.parse(data);
            let translated = "";
            if (parsed && parsed[0]) {
              parsed[0].forEach(part => {
                if (part[0]) translated += part[0];
              });
            }
            resolve(translated || text);
          } catch (e) {
            console.error("Parse Error:", e.message);
            resolve(text);
          }
        });
      }).on('error', (e) => {
        console.error("Network Error:", e.message);
        resolve(text);
      });
    });
  } catch (error) {
    console.error("Translation logic error:", error);
    return text;
  }
}

async function translateContent(text, sourceLang) {
  const targetLangs = ['hi', 'en', 'mr'].filter(l => l !== sourceLang);
  const translations = { [sourceLang]: text };

  for (const lang of targetLangs) {
    translations[lang] = await translateText(text, lang);
  }

  return translations;
}

module.exports = { detectLanguage, translateContent };
