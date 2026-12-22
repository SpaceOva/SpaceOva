import { supabase } from "./supabase-client.js";

const copy = {
  en: {navHome:"Home",navProjects:"Projects",navAbout:"About",navContact:"Contact",explore:"Explore",eyebrow:"INDEPENDENT CREATOR • DIGITAL EXPLORER",heroTitle:'Ideas become<br><span>infinite worlds.</span>',heroLead:"A personal universe where technology, creativity and curiosity meet. Welcome to SpaceOva.",discover:"Discover my work",moreAbout:"More about me ↓",metaOne:"Curiosity first",metaTwo:"Room to create",metaThree:"Always exploring",scroll:"SCROLL TO EXPLORE",featuredTitle:"Featured projects",selectedUniverses:"SELECTED UNIVERSES",projectsEmpty:"The project collection is being prepared. Check back soon.",allProjects:"View all projects ↗",aboutTitle:"Hello, I'm Aban.",aboutText:"I'm Aban Ahmed Mohamed, a full-stack developer who started exploring programming at the age of 10. I enjoy turning curious ideas into useful digital experiences and continuously learning beyond the familiar.",contactTitle:"Let's create<br><span>something meaningful.</span>",contactText:"Questions, collaborations or just a good conversation — the orbit is open.",footer:"Made with curiosity.",backTop:"Back to top ↑"},
  ar: {navHome:"الرئيسية",navProjects:"المشاريع",navAbout:"نبذة عني",navContact:"تواصل",explore:"استكشف",eyebrow:"مبدع مستقل • مستكشف رقمي",heroTitle:"الأفكار تصنع<br><span>عوالم بلا حدود.</span>",heroLead:"مساحة شخصية تلتقي فيها التكنولوجيا والإبداع والفضول. أهلاً بك في SpaceOva.",discover:"اكتشف أعمالي",moreAbout:"المزيد عني ↓",metaOne:"الفضول أولاً",metaTwo:"مساحة للإبداع",metaThree:"استكشاف دائم",scroll:"مرّر للاستكشاف",featuredTitle:"مشاريع مختارة",selectedUniverses:"عوالم مختارة",projectsEmpty:"نعمل على تجهيز مجموعة المشاريع. عُد قريباً لاكتشافها.",allProjects:"كل المشاريع ↗",aboutTitle:"مرحباً، أنا أبان.",aboutText:"أنا أبان أحمد محمد، مطور Full-Stack بدأت رحلتي مع البرمجة في سن العاشرة. أحب تحويل الأفكار إلى تجارب رقمية مفيدة، والتعلم المستمر واستكشاف آفاق جديدة.",contactTitle:"لنصنع معاً<br><span>شيئاً يستحق.</span>",contactText:"لديك سؤال أو فكرة تعاون؟ مساحة SpaceOva مفتوحة لك.",footer:"صُنع بشغف وفضول.",backTop:"العودة للأعلى ↑"}
};
function applyLanguage(lang){
  const dict=copy[lang]||copy.en; document.documentElement.lang=lang; document.documentElement.dir=lang==="ar"?"rtl":"ltr"; document.body.dir=document.documentElement.dir;
  document.querySelectorAll("[data-i18n]").forEach(el=>{const key=el.dataset.i18n;if(dict[key])el.innerHTML=dict[key]});
  document.getElementById("languageToggle").textContent=lang==="ar"?"EN":"عربي";
  try{localStorage.setItem("spaceova-language",lang)}catch{}
}
function applyTheme(theme){document.body.classList.toggle("light",theme==="light");try{localStorage.setItem("spaceova-theme",theme)}catch{}}
const savedLanguage=(()=>{try{return localStorage.getItem("spaceova-language")}catch{return null}})()||"en";
const savedTheme=(()=>{try{return localStorage.getItem("spaceova-theme")}catch{return null}})()||"dark";
applyLanguage(savedLanguage);applyTheme(savedTheme);
document.getElementById("languageToggle")?.addEventListener("click",()=>applyLanguage(document.documentElement.lang==="en"?"ar":"en"));
document.getElementById("themeToggle")?.addEventListener("click",()=>applyTheme(document.body.classList.contains("light")?"dark":"light"));
document.getElementById("menuToggle")?.addEventListener("click",()=>document.querySelector(".main-nav")?.classList.toggle("open"));
document.getElementById("year").textContent=new Date().getFullYear();

async function loadFeaturedProjects(){
 const grid=document.getElementById("featuredProjects"),status=document.getElementById("projectsStatus");
 try{
  const {data,error}=await supabase.from("projects").select("id,slug,title,summary,cover_image_url,live_url,repository_url,tech_stack,is_featured").eq("is_published",true).order("sort_order",{ascending:true}).limit(3);
  if(error)throw error;
  if(!data?.length){grid.innerHTML="";status.textContent=copy[document.documentElement.lang]?.projectsEmpty||copy.en.projectsEmpty;return}
  status.textContent="";
  grid.innerHTML=data.map(p=>{const href=p.live_url||p.repository_url||"./projects.html";const cover=p.cover_image_url?'<img src="'+escapeHtml(p.cover_image_url)+'" alt="">':'<span class="cover-symbol">S.</span>';return '<article class="project-card"><a href="'+escapeHtml(href)+'" target="_blank" rel="noreferrer"><div class="project-cover">'+cover+'</div><div class="project-info"><span>SPACEOVA PROJECT</span><h3>'+escapeHtml(p.title||"Untitled project")+'</h3><p>'+escapeHtml(p.summary||"A project from the SpaceOva universe.")+'</p></div></a></article>'}).join("");
 }catch(error){grid.innerHTML="";status.textContent=document.documentElement.lang==="ar"?"المشاريع غير متاحة مؤقتاً. حاول مرة أخرى لاحقاً.":"Projects are temporarily unavailable. Please try again later.";console.error("SpaceOva projects:",error.message)}
}
function escapeHtml(value){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
loadFeaturedProjects();