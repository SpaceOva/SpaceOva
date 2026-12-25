import { supabase } from "./supabase-client.js";
import { initPreferences } from "./preferences.js?v=20261223-preserve-theme";
if(!document.querySelector("#spaceova-design-system")){const l=document.createElement("link");l.id="spaceova-design-system";l.rel="stylesheet";l.href="./css/design-system.css?v=20261223-rebuild1";document.head.append(l)}

const current = location.pathname.split("/").pop() || "index.html";
const isPortfolio = current === "index.html" && document.body.classList.contains("so-home-page");
const primaryItems = [
  ["index.html","Home","⌂"],
  ["workspace.html","Workspace","▣"],
  ["community.html","Community","◎"],
  ["tools.html","Tools","⌘"],
  ["messages.html","Messages","✉"]
];
const secondaryItems = [
  ["projects.html","Projects","◇"],
  ["blog.html","Journal","▤"],
  ["skills.html","Skills","✧"],
  ["uiux-lab.html","UI/UX Lab","✧"],
  ["dashboard.html","Dashboard","▦"],
  ["about.html","About","◉"],
  ["contact.html","Contact","✉"]
];
const items = [...primaryItems, ...secondaryItems];
const secondaryIsActive = secondaryItems.some(([url]) => current === url);
const header = document.querySelector(".site-header");
if (header && !isPortfolio) {
  const label = (en) => en;
  header.className = "site-header nova-header";
  header.innerHTML = `
    <a class="brand nova-brand" href="./index.html" aria-label="SpaceOva home"><img class="so-brand-icon" src="./assets/spaceova-mark.svg" alt=""><span>SPACEOVA</span></a>
    <nav class="nova-top-links" aria-label="Main menu"><a href="./index.html" class="${current==="index.html"?"active":""}">Home</a><a href="./about.html" class="${current==="about.html"?"active":""}">About</a><a href="./tools.html" class="${["tools.html","workspace.html","community.html","ai.html"].includes(current)?"active":""}">Services</a><a href="./contact.html" class="${current==="contact.html"?"active":""}">Contact</a></nav>
    <div class="header-actions nova-actions"><button class="nova-menu-btn" id="novaMenu" type="button" aria-label="Open more pages" aria-expanded="false">☰</button><a class="nova-account" href="./auth.html" aria-label="Sign in or create an account"><span id="novaAccountLabel">Sign in</span><span class="nova-avatar" id="novaAvatar">↗</span></a></div>`;
  const accountLink = header.querySelector(".nova-account");
  const accountAvatar = header.querySelector("#novaAvatar");
  const accountLabel = header.querySelector("#novaAccountLabel");
  let signedInUser = null;
  const updateAccount = (user) => {
    signedInUser = user || null;
    if (!user) {
      accountLink.href = "./auth.html";
      accountAvatar.replaceChildren(document.createTextNode("S"));
      accountLabel.textContent = "Sign in";
      accountLink.setAttribute("aria-label", "Sign in or create an account");
      accountLink.title = "Sign in or create an account";
      return;
    }
    const name = user.user_metadata?.display_name || user.user_metadata?.full_name || user.user_metadata?.name || user.email?.split("@")[0] || "Member";
    const initials = name.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join("").toUpperCase() || "U";
    accountLink.href = "./profile.html";
    const picture = user.user_metadata?.avatar_url || user.user_metadata?.picture || user.user_metadata?.photo_url;
    if (picture) {
      const image = document.createElement("img");
      image.alt = "";
      image.referrerPolicy = "no-referrer";
      image.loading = "lazy";
      image.src = picture;
      accountAvatar.replaceChildren(image);
    } else {
      accountAvatar.replaceChildren(document.createTextNode(initials));
    }
    accountLabel.textContent = name;
    accountLink.setAttribute("aria-label", "Signed in as " + name);
    accountLink.title = (user.email || name) + " — signed in";
  };
  accountLink.addEventListener("click", (event) => {
    if (signedInUser) {
      event.preventDefault();
      location.href = "./profile.html";
    }
  });
  supabase.auth.getSession().then(({ data, error }) => {
    if (!error) updateAccount(data.session?.user || null);
  });
  supabase.auth.onAuthStateChange((_event, session) => updateAccount(session?.user || null));
  const drawer = document.createElement("div");
  drawer.className = "nova-drawer-backdrop";
  drawer.id = "novaBackdrop";
  drawer.innerHTML = `<aside class="nova-sidebar" id="novaSidebar" aria-label="Main navigation">
    <div class="nova-side-top"><a class="brand" href="./index.html"><img class="so-brand-icon" src="./assets/spaceova-mark.svg" alt=""><span>SPACEOVA</span></a><button id="novaClose" class="icon-button" type="button" aria-label="Close navigation">×</button></div>
    <div class="nova-side-search"><label for="novaSearch">Search SpaceOva</label>
    <div class="nova-search">
      <input id="novaSearch" type="search" placeholder="Search..." aria-label="Search SpaceOva" autocomplete="off">
      <div class="nova-search-results" id="novaSearchResults"></div>
    </div>
    </div>
    <p class="nova-side-label">${label("SPACE")}</p>
    <nav class="nova-side-links">${primaryItems.map(([url,en,ico])=>`<a href="./${url}" class="${current===url?"active":""}"${current===url?` aria-current="page"`:""}><span class="nova-nav-icon" aria-hidden="true">${ico}</span><span>${label(en)}</span><b aria-hidden="true">›</b></a>`).join("")}</nav>
    <details class="nova-more-nav" ${secondaryIsActive?"open":""}>
      <summary><span>More</span><span class="nova-more-chevron" aria-hidden="true">⌄</span></summary>
      <nav class="nova-side-links nova-secondary-links">${secondaryItems.map(([url,en,ico])=>`<a href="./${url}" class="${current===url?"active":""}"${current===url?` aria-current="page"`:""}><span class="nova-nav-icon" aria-hidden="true">${ico}</span><span>${label(en)}</span><b aria-hidden="true">›</b></a>`).join("")}</nav>
    </details>
    <div class="nova-side-settings"><p class="nova-side-label">PREFERENCES</p><div class="nova-theme-row"><span class="nova-theme-label">Appearance</span><label class="so-theme-switch" title="Toggle light and dark mode" aria-label="Toggle light and dark mode">
<input id="themeToggle" type="checkbox" role="switch" aria-label="Light mode">
<span class="so-theme-slider">
<span class="so-theme-star so-theme-star-1"></span><span class="so-theme-star so-theme-star-2"></span><span class="so-theme-star so-theme-star-3"></span>
<svg viewBox="0 0 16 16" class="so-theme-cloud" aria-hidden="true"><path transform="matrix(.77976 0 0 .78395-299.99-418.63)" fill="#fff" d="m391.84 540.91c-.421-.329-.949-.524-1.523-.524-1.351 0-2.451 1.084-2.485 2.435-1.395.526-2.388 1.88-2.388 3.466 0 1.874 1.385 3.423 3.182 3.667v.034h12.73v-.006c1.775-.104 3.182-1.584 3.182-3.395 0-1.747-1.309-3.186-2.994-3.379.007-.106.011-.214.011-.322 0-2.707-2.271-4.901-5.072-4.901-2.073 0-3.856 1.202-4.643 2.925"></path></svg>
</span></label></div><div class="nova-language-row"><label for="spaceovaLanguage">Language</label><select id="spaceovaLanguage" aria-label="Choose language"><option value="en">English</option><option value="ar">العربية</option></select></div></div>
    <div class="nova-side-bottom"><a href="./admin/">⚙ <span>${label("Admin access")}</span></a><small>EXPLORE BEYOND LIMITS</small></div>
  </aside></div>`;
  document.body.prepend(drawer);
  const menu=document.querySelector("#novaMenu"), close=document.querySelector("#novaClose"), backdrop=document.querySelector("#novaBackdrop");
  const setOpen=(open)=>{backdrop.classList.toggle("open",open);menu.setAttribute("aria-expanded",String(open));document.body.classList.toggle("nova-drawer-open",open)};
  menu.addEventListener("click",()=>setOpen(true));close.addEventListener("click",()=>setOpen(false));backdrop.addEventListener("click",e=>{if(e.target===backdrop)setOpen(false)});
  document.addEventListener("keydown",e=>{if(e.key==="Escape")setOpen(false)});
  const search=document.querySelector("#novaSearch"), results=document.querySelector("#novaSearchResults");
  search.addEventListener("input",()=>{const q=search.value.trim().toLowerCase();const matches=items.filter(([,en])=>en.toLowerCase().includes(q));results.innerHTML=q?matches.map(([u,en])=>`<a href="./${u}">${label(en)}</a>`).join("")||`<span>${label("No results")}</span>`:"";results.classList.toggle("visible",!!q)});
  search.addEventListener("keydown",e=>{if(e.key==="Enter"){const first=results.querySelector("a");if(first)location.href=first.href;else if(search.value.trim())location.href="./about.html"}});
  document.addEventListener("click",e=>{if(!e.target.closest(".nova-side-search"))results.classList.remove("visible")});
  initPreferences({ supabase, themeToggle: document.querySelector("#themeToggle"), languageSelect: document.querySelector("#spaceovaLanguage") });
}



if (isPortfolio) {
  // The portfolio uses the same persisted theme preferences as the rest of SpaceOva.
  initPreferences({ supabase });
  const menu = document.querySelector(".so-nav-toggle");
  const drawer = document.createElement("div");
  drawer.className = "so-portfolio-drawer-backdrop";
  drawer.id = "soPortfolioDrawer";
  drawer.innerHTML = `
    <aside class="so-portfolio-drawer" aria-label="Portfolio navigation">
      <div class="so-portfolio-drawer-head">
        <a class="so-portfolio-drawer-brand" href="#home">SPACEOVA</a>
        <button class="so-portfolio-drawer-close" type="button" aria-label="Close menu">×</button>
      </div>
      <nav aria-label="Portfolio sections">
        <a href="#home">Home</a><a href="#about">About</a><a href="#projects">Projects</a><a href="#contact">Contact</a>
      </nav>
      <div class="so-drawer-tools">
        <button class="so-drawer-theme" type="button" data-theme-toggle><span aria-hidden="true">☼</span> Toggle light / dark</button>
        <a class="so-drawer-login" href="./auth.html" id="soDrawerAccount">Log in / Create account</a>
      </div>
    </aside>`;
  document.body.append(drawer);
  const close = drawer.querySelector(".so-portfolio-drawer-close");
  const setOpen = open => {
    drawer.classList.toggle("is-open", open);
    menu?.setAttribute("aria-expanded", String(open));
    menu?.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    document.body.classList.toggle("so-portfolio-menu-open", open);
  };
  menu?.addEventListener("click", () => setOpen(!drawer.classList.contains("is-open")));
  close.addEventListener("click", () => setOpen(false));

  // Theme controls use the shared preferences system so the choice persists across sign-in.
  const themeButtons = [...document.querySelectorAll("[data-theme-toggle]")];
  const syncThemeButtons = () => themeButtons.forEach(button => {
    const light = document.body.classList.contains("light");
    button.setAttribute("aria-pressed", String(light));
    const label = light ? "Switch to dark mode" : "Switch to light mode";
    button.setAttribute("aria-label", label);
    const labelNode = button.querySelector("[data-theme-label]");
    if (labelNode) labelNode.textContent = label;
    else if (button.classList.contains("so-drawer-theme")) button.lastChild.textContent = " " + label;
    else button.title = label;
  });
  themeButtons.forEach(button => button.addEventListener("click", () => {
    const next = document.body.classList.contains("light") ? "dark" : "light";
    document.dispatchEvent(new CustomEvent("spaceova:preferences-change", { detail: { theme: next } }));
    syncThemeButtons();
  }));
  const themeObserver = new MutationObserver(syncThemeButtons);
  themeObserver.observe(document.body, { attributes: true, attributeFilter: ["class"] });
  syncThemeButtons();

  const headerAccount = document.querySelector("#soHeaderAccount");
  const drawerAccount = document.querySelector("#soDrawerAccount");
  const paintAccount = user => {
    const label = user ? (user.user_metadata?.display_name || user.user_metadata?.full_name || user.email?.split("@")[0] || "My account") : "Log in";
    if (headerAccount) {
      headerAccount.href = user ? "./profile.html" : "./auth.html";
      const textNode = headerAccount.querySelector("#soHeaderAccountLabel");
      if (textNode) textNode.textContent = label;
      const avatar = headerAccount.querySelector(".so-login-avatar");
      if (avatar) avatar.textContent = user ? label.trim().slice(0,1).toUpperCase() : "↗";
    }
    if (drawerAccount) {
      drawerAccount.href = user ? "./profile.html" : "./auth.html";
      drawerAccount.textContent = user ? "My account · " + label : "Log in / Create account";
    }
  };
  supabase.auth.getSession().then(({data,error}) => { if (!error) paintAccount(data.session?.user || null); });
  supabase.auth.onAuthStateChange((_event,session) => paintAccount(session?.user || null));
  drawer.addEventListener("click", event => {
    if (event.target === drawer || event.target.closest("a")) setOpen(false);
  });
  document.addEventListener("keydown", event => { if (event.key === "Escape") setOpen(false); });
}


/* Floating SpaceOva utilities */
const utilityRoot = document.createElement("div");
utilityRoot.id = "spaceovaUtilities";
utilityRoot.innerHTML = `
<nav class="so-mobile-dock" aria-label="Quick navigation">
<label class="so-dock-item" title="Home"><input type="radio" name="soQuickNav" value="home" ${current === "index.html" ? "checked" : ""}><svg class="so-dock-icon" viewBox="0 0 21 20" aria-hidden="true"><path d="M18.9999 6.01002L12.4499 .770018C11.1699-.249982 9.16988-.259982 7.89988.760018L1.34988 6.01002C.409885 6.76002-.160115 8.26002.0398848 9.44002L1.29988 16.98C1.58988 18.67 3.15988 20 4.86988 20H15.4699C17.1599 20 18.7599 18.64 19.0499 16.97L20.3099 9.43002C20.4899 8.26002 19.9199 6.76002 18.9999 6.01002ZM10.9199 16C10.9199 16.41 10.5799 16.75 10.1699 16.75S9.41988 16.41 9.41988 16V13C9.41988 12.59 9.75988 12.25 10.1699 12.25S10.9199 12.59 10.9199 13V16Z"/></svg><span class="so-dock-tooltip">Home</span></label>
<label class="so-dock-item" title="Tools"><input type="radio" name="soQuickNav" value="tools" ${current === "tools.html" ? "checked" : ""}><svg class="so-dock-icon" viewBox="0 0 18 20" aria-hidden="true"><path d="M16.8 6.96c-.67-.74-1.68-1.17-3.08-1.32v-.76C13.72 2.2 11.6.02 8.36.02 5.97.25 3.96 2.56 3.96 5.06v.58c-1.4.15-2.41.58-3.08 1.32-.97 1.08-.94 2.52-.83 3.52l.7 5.57c.21 1.95 1 3.95 5.3 3.95h5.58c4.3 0 5.09-2 5.3-3.94l.7-5.59c.11-.99.13-2.43-.83-3.51ZM5.35 5.58v-.52c0-1.78 1.47-3.49 3.15-3.65.97-.1 1.92.23 2.69.88.77.65 1.2 1.6 1.2 2.6v.7H5.35Z"/></svg><span class="so-dock-tooltip">Tools</span></label>
<label class="so-dock-item" title="Note Bot"><input type="radio" name="soQuickNav" value="notes"><svg class="so-dock-icon" viewBox="0 0 20 18" aria-hidden="true"><path d="M14.44 0C12.63 0 11.01.88 10 2.23 8.98.88 7.37 0 5.56 0 2.49 0 0 2.5 0 5.59c0 1.19.19 2.29.52 3.31 1.58 5 6.45 7.99 8.86 8.81.34.12.9.12 1.24 0 2.41-.82 7.28-3.81 8.86-8.81.33-1.02.52-2.12.52-3.31C20 2.5 17.51 0 14.44 0Z"/></svg><span class="so-dock-tooltip">Note Bot</span></label>
<label class="so-dock-item" title="SpaceOva AI"><input type="radio" name="soQuickNav" value="ai"><svg class="so-dock-icon" viewBox="0 0 16 20" aria-hidden="true"><path d="M15.03 12.49l-1-1.66c-.21-.37-.4-1.07-.4-1.48V6.82c0-2.32-1.3-4.36-3.37-5.33A3.4 3.4 0 0 0 7.68 0c-1.09 0-2.07.59-2.59 1.52C3.14 2.49 1.79 4.5 1.79 6.82v2.53c0 .41-.19 1.11-.4 1.47l-1.01 1.67c-.4.67-.49 1.41-.24 2.09.24.67.81 1.19 1.55 1.44 3.88 1.32 7.96 1.32 11.84.01.7-.23 1.24-.76 1.5-1.45.26-.69.19-1.45-.2-2.09ZM10.52 18.01a3.1 3.1 0 0 1-5.65-.01c1.87.28 3.78.28 5.65.01Z"/></svg><span class="so-dock-tooltip">SpaceOva AI</span></label>
</nav>
<div class="so-float-stack">
<button class="so-float-btn so-note-launch" id="soNoteLaunch" type="button" aria-label="Open Note Bot" title="Note Bot">✎</button>
<button class="so-float-btn so-ai-launch so-help-tooltip" id="soAiLaunch" type="button" aria-label="Open SpaceOva AI Assistant" title="Ask SpaceOva AI" aria-describedby="soAiTooltip">
<svg viewBox="0 0 320 512" aria-hidden="true"><path d="M80 160c0-35.3 28.7-64 64-64h32c35.3 0 64 28.7 64 64v3.6c0 21.8-11.1 42.1-29.4 53.8l-42.2 27.1c-25.2 16.2-40.4 44.1-40.4 74V320c0 17.7 14.3 32 32 32s32-14.3 32-32v-1.4c0-8.2 4.2-15.8 11-20.2l42.2-27.1c36.6-23.6 58.8-64.1 58.8-107.7V160c0-70.7-57.3-128-128-128H144C73.3 32 16 89.3 16 160c0 17.7 14.3 32 32 32s32-14.3 32-32zm80 320a40 40 0 1 0 0-80 40 40 0 0 0 0 80z"/></svg>
<span class="so-help-tooltip-text" id="soAiTooltip" role="tooltip">Ask SpaceOva AI</span></button>
<button class="so-top-btn" id="soBackTop" type="button" aria-label="Back to top" title="Back to top">↑</button>
</div>
<section class="so-panel so-note-panel" id="soNotePanel" aria-label="Note Bot" hidden>
<header class="so-panel-head"><div><strong>Note Bot</strong><small>Your quick space for ideas</small></div><button type="button" data-close="soNotePanel" aria-label="Close">×</button></header>
<textarea id="soNoteText" maxlength="12000" placeholder="Write a thought, task, or idea…"></textarea>
<div class="so-note-meta"><span id="soNoteStatus">Saved on this device</span><span id="soNoteCount">0 / 12000</span></div>
<div class="so-panel-actions"><button type="button" id="soNoteDownload">Download .txt</button><button type="button" id="soNoteClear" class="so-muted-btn">Clear</button></div>
</section>
<section class="so-panel so-ai-panel" id="soAiPanel" aria-label="SpaceOva AI Assistant" hidden>
<header class="so-panel-head"><div><strong>SpaceOva AI</strong><small>Assistant · Beta</small></div><button type="button" data-close="soAiPanel" aria-label="Close">×</button></header>
<div class="so-chat-log" id="soChatLog" aria-live="polite"><div class="so-chat-msg so-bot-msg">Hey! I'm the SpaceOva assistant. Ask me about this website, its tools, profile, or how to get around. ✨</div></div>
<form class="so-chat-form" id="soChatForm"><input id="soChatInput" type="text" maxlength="500" placeholder="Ask SpaceOva…" autocomplete="off" required><button type="submit" aria-label="Send message">➤</button></form>
<p class="so-ai-footnote">Site assistant preview. Full generative AI connection can be enabled through a secure backend.</p>
</section>`;
document.body.append(utilityRoot);
const notePanel=document.getElementById("soNotePanel"), aiPanel=document.getElementById("soAiPanel");
const noteText=document.getElementById("soNoteText"), noteStatus=document.getElementById("soNoteStatus"), noteCount=document.getElementById("soNoteCount");
const NOTE_KEY="spaceova-quick-note-v1";
try{noteText.value=localStorage.getItem(NOTE_KEY)||"";}catch{}
const updateNoteMeta=()=>{noteCount.textContent=noteText.value.length+" / 12000";};
updateNoteMeta();
let noteSaveTimer;
noteText.addEventListener("input",()=>{updateNoteMeta();noteStatus.textContent="Saving…";clearTimeout(noteSaveTimer);noteSaveTimer=setTimeout(()=>{try{localStorage.setItem(NOTE_KEY,noteText.value);noteStatus.textContent="Saved on this device";}catch{noteStatus.textContent="Could not save on this device";}},250);});
document.querySelectorAll('input[name="soQuickNav"]').forEach(input=>input.addEventListener("change",()=>{
  if(!input.checked)return;
  if(input.value==="home")location.href="./index.html";
  if(input.value==="tools")location.href="./tools.html";
  if(input.value==="notes"){notePanel.hidden=false;aiPanel.hidden=true;noteText.focus();}
  if(input.value==="ai"){aiPanel.hidden=false;notePanel.hidden=true;document.getElementById("soChatInput").focus();}
}));
document.getElementById("soNoteLaunch").addEventListener("click",()=>{notePanel.hidden=!notePanel.hidden;aiPanel.hidden=true;if(!notePanel.hidden)noteText.focus();});
document.getElementById("soAiLaunch").addEventListener("click",()=>{aiPanel.hidden=!aiPanel.hidden;notePanel.hidden=true;if(!aiPanel.hidden)document.getElementById("soChatInput").focus();});
document.querySelectorAll("[data-close]").forEach(button=>button.addEventListener("click",()=>{document.getElementById(button.dataset.close).hidden=true;}));
document.getElementById("soNoteDownload").addEventListener("click",()=>{const blob=new Blob([noteText.value],{type:"text/plain;charset=utf-8"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="spaceova-notes.txt";a.click();URL.revokeObjectURL(url);});
document.getElementById("soNoteClear").addEventListener("click",()=>{if(!noteText.value||confirm("Clear your saved note?")){noteText.value="";try{localStorage.removeItem(NOTE_KEY);}catch{}updateNoteMeta();noteStatus.textContent="Note cleared";}});
const addChatMessage=(message,kind)=>{const node=document.createElement("div");node.className="so-chat-msg "+(kind==="user"?"so-user-msg":"so-bot-msg");node.textContent=message;document.getElementById("soChatLog").append(node);node.scrollIntoView({block:"end",behavior:"smooth"});};
const getAssistantReply=(message)=>{const q=message.toLowerCase();
if(/hello|hi\b|hey|مرحبا|اهلا/.test(q))return "Hello! Welcome to SpaceOva. I can guide you around the site and explain its features.";
if(/spaceova|website|site|موقع/.test(q))return "SpaceOva is a personal digital space built around its creator, projects, tools, and ideas. Use the menu button to explore the available sections.";
if(/note|notes|ملاحظ/.test(q))return "Open Note Bot using the pencil button. Your note is saved automatically on this device, and you can download it as a .txt file.";
if(/tool|أدوات/.test(q))return "Visit the Tools section from the sidebar to use the available text utility. More tools can be added there later.";
if(/profile|account|حساب/.test(q))return "Use the account button in the header to sign in or open your profile. You can edit your profile details after signing in.";
if(/project|مشروع/.test(q))return "The Projects area is being prepared. Its existing page and data are preserved while the collection is not yet ready.";
if(/contact|تواصل/.test(q))return "You can reach the creator through the Contact section or the Telegram link on the home page.";
if(/help|مساعدة/.test(q))return "I can explain navigation, Note Bot, Tools, Projects, and the profile. Try asking: How do I save a note?";
return "I can currently help with SpaceOva website guidance, Note Bot, Tools, Projects, and profile navigation. The full generative AI engine is not connected yet, so I don't want to pretend this preview can answer anything.";};
document.getElementById("soChatForm").addEventListener("submit",event=>{event.preventDefault();const input=document.getElementById("soChatInput"),message=input.value.trim();if(!message)return;addChatMessage(message,"user");input.value="";setTimeout(()=>addChatMessage(getAssistantReply(message),"bot"),180);});
const topButton=document.getElementById("soBackTop");
const updateTopButton=()=>topButton.classList.toggle("visible",window.scrollY>320);
window.addEventListener("scroll",updateTopButton,{passive:true});updateTopButton();
topButton.addEventListener("click",()=>window.scrollTo({top:0,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"}));


/* From Uiverse.io by andrew-manzyk - https://uiverse.io/andrew-manzyk/unlucky-mouse-21
   MIT License, Copyright (c) andrew-manzyk (Andrew Manzyk)
   Adapted for SpaceOva with scoped class names.
*/
/* Global page-entry and page-navigation loader */
const soPageLoader = document.createElement("div");
soPageLoader.className = "so-page-loader is-visible";
soPageLoader.id = "soPageLoader";
soPageLoader.setAttribute("role", "status");
soPageLoader.setAttribute("aria-label", "Loading SpaceOva");
soPageLoader.innerHTML = `
  <div class="so-scrolling-loader" aria-hidden="true">
    <div class="so-loader-text"><span>Loading</span></div>
    <div class="so-loader-text"><span>Loading</span></div>
    <div class="so-loader-text"><span>Loading</span></div>
    <div class="so-loader-text"><span>Loading</span></div>
    <div class="so-loader-text"><span>Loading</span></div>
    <div class="so-loader-text"><span>Loading</span></div>
    <div class="so-loader-text"><span>Loading</span></div>
    <div class="so-loader-text"><span>Loading</span></div>
    <div class="so-loader-text"><span>Loading</span></div>
    <div class="so-loader-line"></div>
  </div>`;
document.body.append(soPageLoader);
let soLoaderActive = true;
const hideSoPageLoader = () => {
  if (!soLoaderActive) return;
  soLoaderActive = false;
  soPageLoader.classList.remove("is-visible");
  window.setTimeout(() => soPageLoader.remove(), 420);
};
const showSoPageLoader = () => {
  if (!soLoaderActive) {
    soLoaderActive = true;
    if (!document.body.contains(soPageLoader)) document.body.append(soPageLoader);
  }
  soPageLoader.classList.add("is-visible");
};
const soInitialLoaderStarted = performance.now();
const finishSoInitialLoad = () => {
  const remaining = Math.max(0, 180 - (performance.now() - soInitialLoaderStarted));
  window.setTimeout(hideSoPageLoader, remaining);
};
if (document.readyState === "complete") finishSoInitialLoad();
else window.addEventListener("load", finishSoInitialLoad, { once: true });
window.addEventListener("pageshow", (event) => {
  if (event.persisted) hideSoPageLoader();
});
/* Native same-origin navigation is intentionally left untouched for faster page changes. */

/* SpaceOva creator appreciation — remembers the visitor's choice on this device. */
const soCreatorLike = document.getElementById("soCreatorLike");
if (soCreatorLike) {
  const soLikeKey = "spaceova-creator-liked-v1";
  const soLikeWrap = soCreatorLike.closest(".so-heart-container");
  const soLikeStatus = document.createElement("span");
  soLikeStatus.className = "so-heart-status";
  soLikeStatus.setAttribute("aria-live", "polite");
  soLikeStatus.textContent = "A little love goes a long way";
  soLikeWrap.insertAdjacentElement("afterend", soLikeStatus);
  try { soCreatorLike.checked = localStorage.getItem(soLikeKey) === "true"; } catch {}
  const updateSoCreatorLike = () => {
    const liked = soCreatorLike.checked;
    soLikeStatus.textContent = liked ? "Thanks for the love!" : "A little love goes a long way";
    soLikeWrap.classList.toggle("is-liked", liked);
    soLikeWrap.title = liked ? "You liked this creator card" : "Like this creator card";
    try { localStorage.setItem(soLikeKey, String(liked)); } catch {}
  };
  updateSoCreatorLike();
  soCreatorLike.addEventListener("change", updateSoCreatorLike);
}


/* Shared platform footer; the portfolio owns its single dedicated footer. */
if (!isPortfolio) (()=>{
 const main=document.querySelector("main");
 let footer=document.querySelector("footer.site-footer");
 if(!footer){footer=document.createElement("footer");footer.className="site-footer so-global-footer";if(main)main.insertAdjacentElement("afterend",footer);else document.body.append(footer);}
 footer.innerHTML='<a class="brand" href="./index.html"><img class="so-brand-icon" src="./assets/spaceova-mark.svg" alt=""><span>SPACEOVA</span></a><span>© 2027 SpaceOva. All rights reserved.</span><a href="#top">Back to top ↑</a>';
})();
