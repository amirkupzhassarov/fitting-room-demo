// Original vector product miniatures. Each instance owns its gradients.
function miniature(i, payment, prefix){
 const [dark,mid,light]=[
 ['#142820','#61786a','#cad8c8'],['#70321d','#c17852','#f7c79d'],['#8e7155','#d9c5a8','#fff7ea'],
 ['#0f1118','#3f4453','#aeb7c4'],['#64402a','#b18963','#f0cea8'],['#8b949c','#ced4dc','#fff']
 ][i%6];
 const fill='url(#'+prefix+'body)',gloss='url(#'+prefix+'glow)';
 const lamp='<ellipse cx="60" cy="99" rx="26" ry="6" fill="'+dark+'"/><ellipse cx="60" cy="97" rx="26" ry="6"/><rect x="55" y="44" width="10" height="54" rx="3"/><ellipse cx="60" cy="55" rx="44" ry="8" fill="#e3ba85"/><ellipse cx="60" cy="54" rx="40" ry="6" fill="#fff6dd"/><path d="M16 55C16 0 104 0 104 55Q60 65 16 55Z" fill="'+gloss+'"/>';
 const stool='<path d="M42 32l1 55-9 1-3-56M78 32l-1 55 9 1 3-56" fill="'+dark+'"/><path d="M25 35L20 100Q24 105 31 100L38 35M82 35L89 100Q95 105 100 100L95 35"/><path d="M14 29v12c0 21 92 21 92 0V29Z"/><ellipse cx="60" cy="29" rx="46" ry="16" fill="'+gloss+'"/>';
 const vase='<path d="M44 16Q50 34 37 44C6 67 26 98 42 104Q60 108 78 104C94 98 114 67 83 44Q70 34 76 16Z" fill="'+gloss+'"/><ellipse cx="60" cy="16" rx="16" ry="4" fill="'+light+'"/><ellipse cx="60" cy="16" rx="13" ry="3" fill="'+dark+'"/>';
 const card='<g transform="rotate(-12 60 60)"><rect x="10" y="26" width="100" height="68" rx="10" fill="'+gloss+'"/><rect x="23" y="46" width="20" height="15" rx="3" fill="#ffdf9c"/><path stroke="white" stroke-width="4" d="M23 77h35m8 0h13"/></g>';
 return '<svg aria-hidden="true" viewBox="0 0 120 120"><defs><linearGradient id="'+prefix+'body"><stop stop-color="'+dark+'"/><stop offset=".32" stop-color="'+light+'"/><stop offset=".56" stop-color="'+mid+'"/><stop offset="1" stop-color="'+dark+'"/></linearGradient><radialGradient id="'+prefix+'glow" cx=".29" cy=".17" r=".9"><stop stop-color="'+light+'"/><stop offset=".46" stop-color="'+mid+'"/><stop offset="1" stop-color="'+dark+'"/></radialGradient></defs><ellipse cx="62" cy="104" rx="35" ry="3.5" fill="#101322" opacity=".2" style="filter:blur(3px)"/><g fill="'+fill+'">'+(payment?card:[lamp,stool,vase][i%3])+'</g></svg>';
}
