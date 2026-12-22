const current = location.pathname.split("/").pop() || "index.html";
const items = [
  ["index.html","Home","الرئيسية","⌂"],
  ["projects.html","Projects","المشاريع","▦"],
  ["blog.html","Journal","المجلة","▤"],
  ["tools.html","Tools","الأدوات","⌘"],
  ["about.html","About","من أنا","◎"],
  ["contact.html","Contact","تواصل","✉"]
];
const header = document.querySelector(".site-header");
if (header) {
  const oldLang = document.querySelector("#languageToggle");
  const oldTheme = document.querySelector("#themeToggle");
  const isRTL = document.documentElement.dir === "rtl" || localStorage.getItem("spaceova-language") === "ar";
  const label = (en, ar) => isRTL ? ar : en;
  header.className = "site-header nova-header";
  header.innerHTML = `
    <button class="nova-menu-btn" id="novaMenu" type="button" aria-label="Open navigation" aria-expanded="false">☰</button>
    <a class="brand nova-brand" href="./index.html" aria-label="SpaceOva home"><span class="brand-mark">S</span><span>SPACEOVA</span></a>
    <div class="nova-search"><span aria-hidden="true">⌕</span><input id="novaSearch" type="search" placeholder="${label("Search SpaceOva…","ابحث في SpaceOva…")}" aria-label="Search SpaceOva"><kbd>↵</kbd><div class="nova-search-results" id="novaSearchResults"></div></div>
    <div class="header-actions nova-actions">
      <button class="icon-button" id="languageToggle" type="button" aria-label="Switch language">${label("عربي","EN")}</button>
      <button class="icon-button" id="themeToggle" type="button" aria-label="Toggle theme">☼</button>
      <button class="icon-button nova-notify" id="novaNotify" type="button" aria-label="Notifications" title="${label("Notifications","الإشعارات")}">♧<i></i></button>
      <a class="nova-account" href="./admin/" aria-label="Administrator sign in"><span class="nova-avatar">S</span><span>${label("Admin","الإدارة")}</span></a>
    </div>`;
  const drawer = document.createElement("div");
  drawer.className = "nova-drawer-backdrop";
  drawer.id = "novaBackdrop";
  drawer.innerHTML = `<aside class="nova-sidebar" id="novaSidebar" aria-label="Main navigation">
    <div class="nova-side-top"><a class="brand" href="./index.html"><span class="brand-mark">S</span><span>SPACEOVA</span></a><button id="novaClose" class="icon-button" type="button" aria-label="Close navigation">×</button></div>
    <p class="nova-side-label">${label("EXPLORE","استكشف")}</p>
    <nav class="nova-side-links">${items.map(([url,en,ar,ico])=>`<a href="./${url}" class="${current===url?"active":""}"><span class="nova-nav-icon">${ico}</span><span>${label(en,ar)}</span><b>›</b></a>`).join("")}</nav>
    <div class="nova-side-bottom"><a href="./admin/">♙ <span>${label("Admin access","دخول الإدارة")}</span></a><small>EXPLORE BEYOND LIMITS</small></div>
  </aside></div>`;
  document.body.prepend(drawer);
  const menu=document.querySelector("#novaMenu"), close=document.querySelector("#novaClose"), backdrop=document.querySelector("#novaBackdrop");
  const setOpen=(open)=>{backdrop.classList.toggle("open",open);menu.setAttribute("aria-expanded",String(open));document.body.classList.toggle("nova-drawer-open",open)};
  menu.addEventListener("click",()=>setOpen(true));close.addEventListener("click",()=>setOpen(false));backdrop.addEventListener("click",e=>{if(e.target===backdrop)setOpen(false)});
  document.addEventListener("keydown",e=>{if(e.key==="Escape")setOpen(false)});
  const search=document.querySelector("#novaSearch"), results=document.querySelector("#novaSearchResults");
  search.addEventListener("input",()=>{const q=search.value.trim().toLowerCase();const matches=items.filter(([u,en,ar])=>(en+" "+ar).toLowerCase().includes(q));results.innerHTML=q?matches.map(([u,en,ar])=>`<a href="./${u}">${label(en,ar)}</a>`).join("")||`<span>${label("No results","لا توجد نتائج")}</span>`:"";results.classList.toggle("visible",!!q)});
  search.addEventListener("keydown",e=>{if(e.key==="Enter"){const first=results.querySelector("a");if(first)location.href=first.href;else if(search.value.trim())location.href="./projects.html"}});
  document.addEventListener("click",e=>{if(!e.target.closest(".nova-search"))results.classList.remove("visible")});
  document.querySelector("#novaNotify").addEventListener("click",()=>{let toast=document.querySelector(".nova-toast");if(!toast){toast=document.createElement("div");toast.className="nova-toast";document.body.append(toast)}toast.textContent=label("Notifications will be available with the Community release.","ستتوفر الإشعارات مع إطلاق المجتمع.");toast.classList.add("show");setTimeout(()=>toast.classList.remove("show"),2600)});
  document.querySelector("#languageToggle").addEventListener("click",()=>{const lang=document.documentElement.lang==="ar"?"en":"ar";localStorage.setItem("spaceova-language",lang);location.reload()});
  document.querySelector("#themeToggle").addEventListener("click",()=>{const light=!document.body.classList.contains("light");document.body.classList.toggle("light",light);localStorage.setItem("spaceova-theme",light?"light":"dark")});
  document.body.classList.toggle("light",localStorage.getItem("spaceova-theme")==="light");
  document.documentElement.dir=localStorage.getItem("spaceova-language")==="ar"?"rtl":document.documentElement.dir;
}
