const navItems=[['Home','index.html','home'],['Prayer Times','prayer-times.html','prayer-times'],['Jummah','jummah.html','jummah'],['Ramadan','ramadan.html','ramadan'],['Announcements','announcements.html','announcements'],['Events','events.html','events'],['Community','community.html','community'],['Donations','donations.html','donations'],['About','about.html','about'],['Contact','contact.html','contact']];
const nested=location.pathname.includes('/pages/');
const prefix=nested?'':'pages/';
const homeHref=nested?'../index.html':'index.html';
const current=document.body.dataset.page||'home';
const nav=navItems.map(([label,url,key])=>`<a class="${current===key?'active':''}" href="${key==='home'?homeHref:prefix+url}">${label}</a>`).join('');
document.getElementById('site-header').innerHTML=`<header class="site-header"><nav class="container nav"><a class="brand" href="${homeHref}"><span class="brand-mark">م</span><span><strong>MasjidConnect</strong><small>Faith. Community. Connection.</small></span></a><button class="menu-toggle" id="menu-toggle" aria-label="Open menu" aria-expanded="false">☰</button><div class="nav-links" id="nav-links">${nav}<a class="nav-cta" href="${prefix}admin.html">Admin</a></div></nav></header>`;
document.getElementById('site-footer').innerHTML=`<footer class="site-footer"><div class="container"><div class="footer-grid"><div><a class="brand" href="${homeHref}"><span class="brand-mark">م</span><span><strong style="color:white">MasjidConnect</strong><small style="color:#a8b9a5">Faith. Community. Connection.</small></span></a><p>A thoughtful digital home for mosque prayer information, announcements and community activities.</p></div><div><h4>Explore</h4>${navItems.slice(1,6).map(x=>`<a href="${prefix+x[1]}">${x[0]}</a>`).join('')}</div><div><h4>Information</h4>${navItems.slice(6).map(x=>`<a href="${prefix+x[1]}">${x[0]}</a>`).join('')}<a href="${prefix}admin.html">Administration</a></div></div><div class="footer-bottom"><span>© ${new Date().getFullYear()} MasjidConnect. All rights reserved.</span><span>Made with purpose for the community.</span></div></div></footer>`;
const toggle=document.getElementById('menu-toggle'),links=document.getElementById('nav-links');
toggle.addEventListener('click',()=>{const open=links.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));toggle.textContent=open?'✕':'☰'});

// Back arrow on every page
(function () {
  const back = document.createElement('button');
  back.type = 'button';
  back.textContent = '←';
  back.setAttribute('aria-label', 'Go back');
  back.style.cssText = 'position:fixed;left:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:1000;width:48px;height:48px;border:2px solid #fff;border-radius:50%;background:#123d32;color:#fff;font-size:24px;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.3)';
  back.onclick = function () {
    if (history.length > 1) history.back();
    else location.href = location.pathname.includes('/pages/') ? '../index.html' : 'index.html';
  };
  document.body.appendChild(back);
})();
