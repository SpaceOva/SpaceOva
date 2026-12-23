import { supabase } from "./supabase-client.js";
const $=id=>document.getElementById(id);
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const status=(message,bad=false)=>{ $("workspaceStatus").textContent=message; $("workspaceStatus").style.color=bad?"#dc6675":"var(--platform-muted)"; };
let user=null,projects=[],tasks=[],notes=[];
async function ensureProfile(){
 const {data,error}=await supabase.from("member_profiles").select("*").eq("user_id",user.id).maybeSingle();
 if(error)throw error;if(data)return data;
 const meta=user.user_metadata||{},base=(meta.display_name||meta.full_name||user.email?.split("@")[0]||"Explorer").trim();
 const username="member_"+user.id.replace(/-/g,"").slice(0,10);
 const {data:created,error:createError}=await supabase.from("member_profiles").insert({user_id:user.id,username,display_name:base.slice(0,80),bio:String(meta.profile_bio||"").slice(0,280),avatar_url:meta.profile_avatar_url||meta.avatar_url||meta.picture||null,cover_url:meta.profile_cover_url||null,social_links:meta.profile_socials||{},is_public:false}).select().single();
 if(createError)throw createError;return created;
}
function renderProjects(){
 $("projectCount").textContent=projects.length;
 $("workspaceProjects").innerHTML=projects.length?projects.map(p=>'<article class="platform-item"><div><h3>'+esc(p.title)+'</h3><p>'+esc(p.description||"No description")+'</p><small>'+esc(p.status)+' · '+(p.is_public?"Public":"Private")+'</small></div><div class="platform-item-actions"><button data-project-status="'+esc(p.id)+'">Change status</button><button data-project-visibility="'+esc(p.id)+'">'+(p.is_public?"Make private":"Publish")+'</button><button class="danger" data-project-delete="'+esc(p.id)+'">Delete</button></div></article>').join(""):'<div class="platform-empty">Your project space is empty. Start with one idea.</div>';
}
function renderTaskProjectOptions(){
 const select=$("taskProject");if(!select)return;
 const selected=select.value;
 select.innerHTML='<option value="">No project</option>'+projects.map(p=>'<option value="'+p.id+'">'+esc(p.title)+'</option>').join("");
 if(projects.some(p=>p.id===selected))select.value=selected;
}
function renderTasks(){
 $("taskCount").textContent=tasks.length;
 $("workspaceTasks").innerHTML=tasks.length?tasks.map(t=>{const project=projects.find(p=>p.id===t.project_id);return '<article class="platform-item"><div><h3 style="'+(t.is_done?"text-decoration:line-through;opacity:.65":"")+'">'+esc(t.title)+'</h3><small>'+(project?"Project: "+esc(project.title)+" · ":"")+(t.due_date?"Due "+esc(t.due_date):"No due date")+'</small></div><div class="platform-item-actions"><button data-task-done="'+t.id+'">'+(t.is_done?"Reopen":"Complete")+'</button><button class="danger" data-task-delete="'+t.id+'">Delete</button></div></article>'}).join(""):'<div class="platform-empty">No tasks yet. Add your next small step.</div>';
}
function renderNotes(){
 $("noteCount").textContent=notes.length;
 $("workspaceNotes").innerHTML=notes.length?notes.map(n=>'<article class="platform-note"><h3>'+esc(n.title||"Untitled note")+'</h3><p>'+esc(n.content)+'</p><div class="platform-note-actions"><button data-note-edit="'+n.id+'">Edit</button><button class="danger" data-note-delete="'+n.id+'">Delete</button></div></article>').join(""):'<div class="platform-empty">Your private notes will appear here.</div>';
}
async function refresh(){
 const [p,t,n]=await Promise.all([
  supabase.from("workspace_projects").select("*").order("created_at",{ascending:false}),
  supabase.from("workspace_tasks").select("*").order("created_at",{ascending:false}),
  supabase.from("workspace_notes").select("*").order("updated_at",{ascending:false})
 ]);
 for(const q of [p,t,n])if(q.error)throw q.error;
 projects=p.data||[];tasks=t.data||[];notes=n.data||[];renderProjects();renderTaskProjectOptions();renderTasks();renderNotes();
}
function syncPublicProfileLink(profile){const wrap=$("publicProfileLink"),link=$("publicProfileUrl");if(!wrap||!link)return;if(profile?.is_public&&profile?.username){link.href="./member.html?u="+encodeURIComponent(profile.username);link.textContent=new URL("./member.html?u="+encodeURIComponent(profile.username),location.href).href;wrap.hidden=false;}else{wrap.hidden=true;link.removeAttribute("href");link.textContent="";}}
const profileForm=$("memberProfileForm");
profileForm.addEventListener("submit",async e=>{
 e.preventDefault();const b=profileForm.querySelector("button");b.disabled=true;
 try{const payload={user_id:user.id,display_name:$("memberDisplayName").value.trim(),username:$("memberUsername").value.trim().toLowerCase(),bio:$("memberBio").value.trim(),avatar_url:user.user_metadata?.profile_avatar_url||user.user_metadata?.avatar_url||user.user_metadata?.picture||null,cover_url:user.user_metadata?.profile_cover_url||null,social_links:user.user_metadata?.profile_socials||{},is_public:$("memberPublic").checked,updated_at:new Date().toISOString()};
 const {error}=await supabase.from("member_profiles").update(payload).eq("user_id",user.id);if(error)throw error;syncPublicProfileLink(payload);status("Your public profile has been saved.");}
 catch(err){status(err.message||"Could not save profile.",true)}finally{b.disabled=false}
});
$("workspaceProjectForm").addEventListener("submit",async e=>{
 e.preventDefault();const b=e.currentTarget.querySelector("button");b.disabled=true;
 try{const {error}=await supabase.from("workspace_projects").insert({owner_id:user.id,title:$("projectTitle").value.trim(),description:$("projectDescription").value.trim(),status:$("projectStatus").value,is_public:$("projectPublic").checked});if(error)throw error;e.currentTarget.reset();await refresh();status("Project created and saved to your account.");}
 catch(err){status(err.message||"Could not create project.",true)}finally{b.disabled=false}
});
$("workspaceTaskForm").addEventListener("submit",async e=>{
 e.preventDefault();const b=e.currentTarget.querySelector("button");b.disabled=true;
 try{const {error}=await supabase.from("workspace_tasks").insert({owner_id:user.id,title:$("taskTitle").value.trim(),due_date:$("taskDue").value||null,project_id:$("taskProject").value||null});if(error)throw error;e.currentTarget.reset();await refresh();status("Task added to your workspace.");}
 catch(err){status(err.message||"Could not add task.",true)}finally{b.disabled=false}
});
$("workspaceNoteForm").addEventListener("submit",async e=>{
 e.preventDefault();const b=$("noteSave");b.disabled=true;
 try{const id=$("noteId").value,payload={title:$("noteTitle").value.trim()||"Untitled note",content:$("noteContent").value,updated_at:new Date().toISOString()};
 const result=id?await supabase.from("workspace_notes").update(payload).eq("id",id):await supabase.from("workspace_notes").insert({...payload,owner_id:user.id});
 if(result.error)throw result.error;$("noteId").value="";e.currentTarget.reset();await refresh();status("Note saved privately to your account.");}
 catch(err){status(err.message||"Could not save note.",true)}finally{b.disabled=false}
});
$("noteNew").addEventListener("click",()=>{$("workspaceNoteForm").reset();$("noteId").value="";$("noteTitle").focus()});
document.addEventListener("click",async e=>{
 const b=e.target.closest("button");if(!b)return;
 try{
  if(b.dataset.projectDelete){if(!confirm("Delete this project and its linked tasks?"))return;const r=await supabase.from("workspace_projects").delete().eq("id",b.dataset.projectDelete);if(r.error)throw r.error;await refresh();status("Project deleted.");}
  if(b.dataset.projectStatus){const p=projects.find(x=>x.id===b.dataset.projectStatus);if(!p)return;const order=["active","paused","completed"],next=order[(order.indexOf(p.status)+1)%order.length];const r=await supabase.from("workspace_projects").update({status:next,updated_at:new Date().toISOString()}).eq("id",p.id);if(r.error)throw r.error;await refresh();status("Project status updated.");}
  if(b.dataset.projectVisibility){const p=projects.find(x=>x.id===b.dataset.projectVisibility);if(!p)return;const r=await supabase.from("workspace_projects").update({is_public:!p.is_public,updated_at:new Date().toISOString()}).eq("id",p.id);if(r.error)throw r.error;await refresh();status(p.is_public?( $("memberPublic").checked?"Project is now public on your creator profile.":"Project is public, but your creator profile is private. Make your profile public to show it."): "Project is private now.");}
  if(b.dataset.taskDone){const t=tasks.find(x=>x.id===b.dataset.taskDone);const r=await supabase.from("workspace_tasks").update({is_done:!t.is_done,updated_at:new Date().toISOString()}).eq("id",t.id);if(r.error)throw r.error;await refresh();}
  if(b.dataset.taskDelete){const r=await supabase.from("workspace_tasks").delete().eq("id",b.dataset.taskDelete);if(r.error)throw r.error;await refresh();status("Task deleted.");}
  if(b.dataset.noteEdit){const n=notes.find(x=>x.id===b.dataset.noteEdit);$("noteId").value=n.id;$("noteTitle").value=n.title;$("noteContent").value=n.content;$("noteTitle").focus();}
  if(b.dataset.noteDelete){const r=await supabase.from("workspace_notes").delete().eq("id",b.dataset.noteDelete);if(r.error)throw r.error;await refresh();status("Note deleted.");}
 }catch(err){status(err.message||"Action failed.",true)}
});
async function init(){
 const {data,error}=await supabase.auth.getUser();if(error||!data.user){location.replace("./auth.html");return}
 user=data.user;const profile=await ensureProfile();
 $("memberDisplayName").value=profile.display_name||"";$("memberUsername").value=profile.username||"";$("memberBio").value=profile.bio||"";$("memberPublic").checked=profile.is_public;syncPublicProfileLink(profile);
 await refresh();status("Workspace connected. Your private data is synced to your account.");
 $("year").textContent=new Date().getFullYear();
}
init().catch(e=>status(e.message||"Workspace could not load.",true));
