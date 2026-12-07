const languageButton = document.getElementById('language');
const themeButton = document.getElementById('theme');
const russian = document.getElementById('ru');
const english = document.getElementById('en');

function setLanguage(lang) {
  const en = lang === 'en';
  russian.hidden = en;
  english.hidden = !en;
  document.documentElement.lang = lang;
  languageButton.textContent = en ? 'RU' : 'EN';
  languageButton.setAttribute('aria-label', en ? 'Переключить на русский' : 'Switch to English');
  sessionStorage.setItem('portfolio-language', lang);
}

languageButton.addEventListener('click', () => setLanguage(english.hidden ? 'en' : 'ru'));
themeButton.addEventListener('click', () => {
  const dark = document.documentElement.dataset.theme !== 'dark';
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  themeButton.setAttribute('aria-pressed', String(dark));
  localStorage.setItem('portfolio-theme', dark ? 'dark' : 'light');
});

setLanguage(sessionStorage.getItem('portfolio-language') === 'en' ? 'en' : 'ru');
if (localStorage.getItem('portfolio-theme') === 'dark') {
  document.documentElement.dataset.theme = 'dark';
  themeButton.setAttribute('aria-pressed', 'true');
}
