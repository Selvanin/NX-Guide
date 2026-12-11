const fs=require('node:fs');
let source=fs.readFileSync('index.html','utf8');
if(!source.includes('enhancements.css')) {
 source=source.replace('</head>','<link rel="stylesheet" href="enhancements.css">\n</head>');
 source=source.replace('<div class="cards-grid" id="cardsGrid"></div>',`<aside class="release-bar" aria-label="Release information"><p><strong>v1.1.0 preview</strong> · 94 command groups</p><p>NX 2000 / NX 2306 workflow reference</p><p><a href="https://github.com/Selvanin/keychron-nx-keymap" target="_blank" rel="noopener noreferrer">Keychron NX keymap</a> · <a href="CHANGELOG.md">Release notes</a></p><p>Methods are guidance; validate release-specific dialogs in NX Help.</p></aside><p id="resultStatus" role="status" aria-live="polite"></p><div class="cards-grid" id="cardsGrid"></div>`);
 source=source.replace('<script>','<script src="option-data.js"></script>\n<script src="keychron-shortcuts.js"></script>\n<script>');
 source=source.replace('</body>','<script src="enhancements.js"></script>\n</body>');
 source=source.replace('${bullets.join(" ")}','${bullets.join(" ")} ${OPTION_NOTES[diag].join(" ")} ${keychronSearchText(item)}');
 source=source.replace('52 Command Groups','94 Command Groups');
 source=source.replace('  localStorage.setItem(THEME_KEY, theme);','  try { localStorage.setItem(THEME_KEY, theme); } catch (_) { /* Storage may be unavailable in an embed. */ }');
 source=source.replace('applyTheme(localStorage.getItem(THEME_KEY) || "light");','let storedTheme = "light";\ntry { storedTheme = localStorage.getItem(THEME_KEY) || "light"; } catch (_) {}\napplyTheme(storedTheme === "dark" ? "dark" : "light");');
 source=source.replace('document.getElementById("themeToggle").textContent = theme === "light" ? "☾" : "☀";','document.getElementById("themeToggle").textContent = theme === "light" ? "Dark" : "Light";');
 fs.writeFileSync('index.html',source);
}
