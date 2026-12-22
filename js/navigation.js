import { supabase } from "./supabase-client.js";

const current = location.pathname.split("/").pop() || "index.html";
const items = [
  ["index.html","Home","⌂"],
  ["projects.html","Projects","▦"],
  ["blog.html","Journal","▤"],
  ["tools.html","Tools","⌘"],
  ["about.html","About","◎"],
  ["contact.html","Contact","✉"]
];
const header = document.querySelector(".site-header");
if (header) {
  document.documentElement.lang = "en";
  document.documentElement.dir = "ltr";
  document.body.dir = "ltr";
  try { localStorage.setItem("spaceova-language", "en"); } catch {}
  const label = (en) => en;
  header.className = "site-header nova-header";
  header.innerHTML = `
    <button class="nova-menu-btn" id="novaMenu" type="button" aria-label="Open navigation" aria-expanded="false">☰</button>
    <a class="brand nova-brand" href="./index.html" aria-label="SpaceOva home"><span class="brand-mark">S</span><span>SPACEOVA</span></a>
    <div class="nova-search"><span aria-hidden="true">⌕</span><input id="novaSearch" type="search" placeholder="${label("Search SpaceOva…")}" aria-label="Search SpaceOva"><kbd>↵</kbd><div class="nova-search-results" id="novaSearchResults"></div></div>
    <div class="header-actions nova-actions">
      <span class="nova-language" aria-label="Site language">EN</span>
      <button class="icon-button" id="themeToggle" type="button" aria-label="Toggle theme">☼</button>
      <button class="icon-button nova-notify" id="novaNotify" type="button" aria-label="Notifications" title="${label("Notifications")}">♧<i></i></button>
      <a class="nova-account" href="./auth.html" aria-label="Sign in or create an account"><span class="nova-avatar" id="novaAvatar">S</span><span id="novaAccountLabel">${label("Sign in")}</span></a>
    </div>`;
  const accountLink = header.querySelector(".nova-account");
  const accountAvatar = header.querySelector("#novaAvatar");
  const accountLabel = header.querySelector("#novaAccountLabel");
  let signedInUser = null;
  const updateAccount = (user) => {
    signedInUser = user || null;
    if (!user) {
      accountLink.href = "./auth.html";
      accountAvatar.textContent = "S";
      accountLabel.textContent = "Sign in";
      accountLink.setAttribute("aria-label", "Sign in or create an account");
      accountLink.title = "Sign in or create an account";
      return;
    }
    const name = user.user_metadata?.full_name || user.user_metadata?.name || user.email?.split("@")[0] || "Member";
    const initials = name.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join("").toUpperCase() || "U";
    accountLink.href = "#account";
    accountAvatar.textContent = initials;
    accountLabel.textContent = name;
    accountLink.setAttribute("aria-label", "Signed in as " + name);
    accountLink.title = (user.email || name) + " — signed in";
  };
  accountLink.addEventListener("click", (event) => {
    if (!signedInUser) return;
    event.preventDefault();
    let toast = document.querySelector(".nova-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.className = "nova-toast";
      document.body.append(toast);
    }
    toast.textContent = "You are already signed in to SpaceOva.";
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 2600);
  });
  supabase.auth.getSession().then(({ data, error }) => {
    if (!error) updateAccount(data.session?.user || null);
  });
  supabase.auth.onAuthStateChange((_event, session) => updateAccount(session?.user || null));
  const drawer = document.createElement("div");
  drawer.className = "nova-drawer-backdrop";
  drawer.id = "novaBackdrop";
  drawer.innerHTML = `<aside class="nova-sidebar" id="novaSidebar" aria-label="Main navigation">
    <div class="nova-side-top"><a class="brand" href="./index.html"><span class="brand-mark">S</span><span>SPACEOVA</span></a><button id="novaClose" class="icon-button" type="button" aria-label="Close navigation">×</button></div>
    <p class="nova-side-label">${label("EXPLORE")}</p>
    <nav class="nova-side-links">${items.map(([url,en,ico])=>`<a href="./${url}" class="${current===url?"active":""}"><span class="nova-nav-icon">${ico}</span><span>${label(en)}</span><b>›</b></a>`).join("")}</nav>
    <div class="nova-side-bottom"><a href="./auth.html">♙ <span>${label("Community sign in")}</span></a><a href="./admin/">⚙ <span>${label("Admin access")}</span></a><small>EXPLORE BEYOND LIMITS</small></div>
  </aside></div>`;
  document.body.prepend(drawer);
  const menu=document.querySelector("#novaMenu"), close=document.querySelector("#novaClose"), backdrop=document.querySelector("#novaBackdrop");
  const setOpen=(open)=>{backdrop.classList.toggle("open",open);menu.setAttribute("aria-expanded",String(open));document.body.classList.toggle("nova-drawer-open",open)};
  menu.addEventListener("click",()=>setOpen(true));close.addEventListener("click",()=>setOpen(false));backdrop.addEventListener("click",e=>{if(e.target===backdrop)setOpen(false)});
  document.addEventListener("keydown",e=>{if(e.key==="Escape")setOpen(false)});
  const search=document.querySelector("#novaSearch"), results=document.querySelector("#novaSearchResults");
  search.addEventListener("input",()=>{const q=search.value.trim().toLowerCase();const matches=items.filter(([,en])=>en.toLowerCase().includes(q));results.innerHTML=q?matches.map(([u,en])=>`<a href="./${u}">${label(en)}</a>`).join("")||`<span>${label("No results")}</span>`:"";results.classList.toggle("visible",!!q)});
  search.addEventListener("keydown",e=>{if(e.key==="Enter"){const first=results.querySelector("a");if(first)location.href=first.href;else if(search.value.trim())location.href="./projects.html"}});
  document.addEventListener("click",e=>{if(!e.target.closest(".nova-search"))results.classList.remove("visible")});
  document.querySelector("#novaNotify").addEventListener("click",()=>{let toast=document.querySelector(".nova-toast");if(!toast){toast=document.createElement("div");toast.className="nova-toast";document.body.append(toast)}toast.textContent=label("Notifications will arrive with the Community release.");toast.classList.add("show");setTimeout(()=>toast.classList.remove("show"),2600)});
  document.querySelector("#themeToggle").addEventListener("click",()=>{const light=!document.body.classList.contains("light");document.body.classList.toggle("light",light);localStorage.setItem("spaceova-theme",light?"light":"dark")});
  document.body.classList.toggle("light",localStorage.getItem("spaceova-theme")==="light");
  document.documentElement.lang="en";document.documentElement.dir="ltr";document.body.dir="ltr";
}
