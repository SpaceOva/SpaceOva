import { supabase } from "./supabase-client.js";

const copy = {
  projectsEmpty: "The project collection is being prepared. Check back soon."
};

function applyTheme(theme) {
  document.body.classList.toggle("light", theme === "light");
  try { localStorage.setItem("spaceova-theme", theme); } catch {}
}

const savedTheme = (() => {
  try { return localStorage.getItem("spaceova-theme"); } catch { return null; }
})() || "dark";

applyTheme(savedTheme);

document.getElementById("themeToggle")?.addEventListener("click", () => {
  applyTheme(document.body.classList.contains("light") ? "dark" : "light");
});
document.getElementById("menuToggle")?.addEventListener("click", () => {
  document.querySelector(".main-nav")?.classList.toggle("open");
});
const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();

async function loadFeaturedProjects() {
  const grid = document.getElementById("featuredProjects");
  const status = document.getElementById("projectsStatus");
  if (!grid || !status) return;
  try {
    const { data, error } = await supabase.from("projects")
      .select("id,slug,title,summary,cover_image_url,live_url,repository_url,tech_stack,is_featured")
      .eq("is_published", true).order("sort_order", { ascending: true }).limit(3);
    if (error) throw error;
    if (!data?.length) {
      grid.innerHTML = "";
      status.textContent = copy.projectsEmpty;
      return;
    }
    status.textContent = "";
    grid.innerHTML = data.map(project => {
      const href = project.live_url || project.repository_url || "./projects.html";
      const cover = project.cover_image_url
        ? '<img src="' + escapeHtml(project.cover_image_url) + '" alt="">'
        : '<span class="cover-symbol">S.</span>';
      return '<article class="project-card"><a href="' + escapeHtml(href) + '" target="_blank" rel="noreferrer"><div class="project-cover">' + cover + '</div><div class="project-info"><span>SPACEOVA PROJECT</span><h3>' + escapeHtml(project.title || "Untitled project") + '</h3><p>' + escapeHtml(project.summary || "A project from the SpaceOva universe.") + '</p></div></a></article>';
    }).join("");
  } catch (error) {
    grid.innerHTML = "";
    status.textContent = "Projects are temporarily unavailable. Please try again later.";
    console.error("SpaceOva projects:", error.message);
  }
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

loadFeaturedProjects();
