(() => {
  const root = document.documentElement;
  const themeButton = document.querySelector('#themeBtn');
  try {
    if (localStorage.getItem('amir-portfolio-theme') === 'dark') root.dataset.theme = 'dark';
  } catch {}
  themeButton.setAttribute('aria-pressed', String(root.dataset.theme === 'dark'));
  themeButton.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? '' : 'dark';
    themeButton.setAttribute('aria-pressed', String(root.dataset.theme === 'dark'));
    try { localStorage.setItem('amir-portfolio-theme', root.dataset.theme); } catch {}
  });

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const reveal = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window && !reducedMotion) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          observer.unobserve(entry.target);
        }
      }
    }, { rootMargin: '0px 0px 60px 0px', threshold: .08 });
    reveal.forEach(element => observer.observe(element));
  } else reveal.forEach(element => element.classList.add('in'));

  const words = [...document.querySelectorAll('#words span')];
  if (!reducedMotion) {
    let current = 0;
    setInterval(() => {
      words[current].classList.remove('on');
      current = (current + 1) % words.length;
      words[current].classList.add('on');
    }, 2800);
    const flowRows = [...document.querySelectorAll('#flow li')];
    let flowIndex = 0;
    flowRows[0]?.classList.add('on');
    setInterval(() => {
      flowRows[flowIndex]?.classList.remove('on');
      flowIndex = (flowIndex + 1) % flowRows.length;
      flowRows[flowIndex]?.classList.add('on');
    }, 1100);
  }

  document.querySelector('#year').textContent = new Date().getFullYear();
  const type = document.querySelector('#projectType');
  const link = document.querySelector('#projectLink');
  const note = document.querySelector('#projectNote');
  const email = document.querySelector('#emailBrief');
  const copy = document.querySelector('#copyBrief');
  const hint = document.querySelector('#briefHint');
  const brief = () => `Project type: ${type.value}\nCurrent site or example: ${link.value.trim() || 'Not provided'}\n\nWhat should work better?\n${note.value.trim() || 'I will add details in the message.'}`;
  const updateEmail = () => {
    email.href = `mailto:esetovamir@gmail.com?subject=${encodeURIComponent('Project enquiry — ' + type.value)}&body=${encodeURIComponent(brief())}`;
  };
  [type, link, note].forEach(field => field.addEventListener('input', updateEmail));
  updateEmail();
  document.querySelector('#briefForm').addEventListener('submit', event => event.preventDefault());
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(brief());
      hint.textContent = 'Brief copied. You can paste it into Telegram or email.';
    } catch {
      hint.textContent = 'Copy was unavailable. You can use the email draft instead.';
    }
  });
})();
