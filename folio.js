const toggle=document.getElementById('themeBtn')
const html=document.documentElement
function theme(dark){
 html.dataset.theme=dark?'dark':'light'
 toggle.setAttribute('aria-pressed',String(dark))
 toggle.textContent=dark?'Light':'Dark'
}
theme(matchMedia('(prefers-color-scheme: dark)').matches)
toggle.onclick=()=>theme(html.dataset.theme!=='dark')
const lamp=document.getElementById('lamp')
lamp.innerHTML=miniature(0,false,'focus')
const review=document.getElementById('review')
review.onclick=()=>{
 const staged=review.getAttribute('aria-pressed')!=='true'
 review.setAttribute('aria-pressed',String(staged))
 review.textContent=staged?'Undo correction':'Match store price'
 document.getElementById('price').textContent=staged?'£99':'£89'
 document.getElementById('result').textContent=staged?'Matched · staged locally':'£10 difference'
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
