(() => {
 const root = document.documentElement
 root.classList.toggle('dark', matchMedia('(prefers-color-scheme: dark)').matches)
 document.addEventListener('DOMContentLoaded', () => {
   const bar = document.querySelector('header nav')
   const toggle = document.createElement('button')
   toggle.className = 'themeSwitch'
   function update() {
     const dark = root.classList.contains('dark')
     toggle.setAttribute('aria-label', dark ? 'Light mode' : 'Dark mode')
     toggle.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true">'+
       (dark ? '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>' : '<path d="M20.8 14A9 9 0 0 1 10 3.2 9 9 0 1 0 20.8 14Z"/>')+'</svg>'
   }
   toggle.onclick = () => {
     root.classList.toggle('dark')
     update()
   }
   update()
   bar.insertBefore(toggle,bar.lastElementChild)
 })
})()
