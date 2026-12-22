import { supabase } from "./supabase-client.js";
const $=id=>document.getElementById(id);
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const status=(m,bad=false)=>{ $("communityStatus").textContent=m;$("communityStatus").style.color=bad?"#dc6675":"var(--platform-muted)";};
let user=null;
async function ensureProfile(){
 if(!user)return null;
 const {data,error}=await supabase.from("member_profiles").select("*").eq("user_id",user.id).maybeSingle();if(error)throw error;if(data)return data;
 const meta=user.user_metadata||{},name=meta.display_name||meta.full_name||user.email?.split("@")[0]||"Explorer";
 const {data:created,error:e}=await supabase.from("member_profiles").insert({user_id:user.id,username:"member_"+user.id.replace(/-/g,"").slice(0,10),display_name:name.slice(0,80),bio:String(meta.profile_bio||"").slice(0,280),avatar_url:meta.profile_avatar_url||meta.avatar_url||meta.picture||null,is_public:false}).select().single();if(e)throw e;return created;
}
function avatar(url,name){return url?'<img src="'+esc(url)+'" alt="">':esc((name||"E").trim().slice(0,1).toUpperCase());}
async function load(){
 const {data:posts,error}=await supabase.from("community_posts").select("id,owner_id,body,created_at").order("created_at",{ascending:false}).limit(40);if(error)throw error;
 const ids=[...new Set((posts||[]).map(p=>p.owner_id))];
 const [profilesResult]=await Promise.all([ids.length?supabase.from("member_profiles").select("user_id,username,display_name,avatar_url,is_public").in("user_id",ids):Promise.resolve({data:[],error:null})]);
 if(profilesResult.error)throw profilesResult.error;const map=new Map((profilesResult.data||[]).map(p=>[p.user_id,p]));
 $("communityFeed").innerHTML=posts?.length?posts.map(p=>{const profile=map.get(p.owner_id),name=profile?.display_name||"SpaceOva explorer";return '<article class="community-post"><div class="community-post-head"><span class="community-avatar">'+avatar(profile?.avatar_url,name)+'</span><span><strong>'+esc(name)+'</strong><small>@'+esc(profile?.username||"explorer")+' · '+new Date(p.created_at).toLocaleString()+'</small></span>'+(user?.id===p.owner_id?'<button class="community-post-delete" data-delete-post="'+p.id+'" aria-label="Delete your post">Delete</button>':"")+'</div><p class="community-post-body">'+esc(p.body)+'</p></article>'}).join(""):'<div class="platform-empty">No community posts yet. Be the first to share an idea.</div>';
 const {data:members,error:memberError}=await supabase.from("member_profiles").select("user_id,username,display_name,avatar_url,created_at").eq("is_public",true).order("created_at",{ascending:false}).limit(24);if(memberError)throw memberError;
 $("communityMembers").innerHTML=members?.length?members.map(m=>'<article class="member-card"><span class="community-avatar">'+avatar(m.avatar_url,m.display_name)+'</span><span><strong><a href="./member.html?u='+encodeURIComponent(m.username)+'">'+esc(m.display_name||"Explorer")+'</a></strong><small>@'+esc(m.username)+'</small></span></article>').join(""):'<div class="platform-empty">No public profiles yet.</div>';
}
const composer=$("communityComposer"),form=$("communityPostForm");
form.addEventListener("submit",async e=>{
 e.preventDefault();if(!user){location.href="./auth.html";return}
 const b=form.querySelector("button");b.disabled=true;
 try{const {error}=await supabase.from("community_posts").insert({owner_id:user.id,body:$("communityPostBody").value.trim()});if(error)throw error;form.reset();await load();status("Your update is now part of the community.");}
 catch(err){status(err.message||"Could not publish your post.",true)}finally{b.disabled=false}
});
$("refreshCommunity").addEventListener("click",()=>load().then(()=>status("Community refreshed.")).catch(e=>status(e.message,true)));
document.addEventListener("click",async e=>{const b=e.target.closest("[data-delete-post]");if(!b)return;if(!confirm("Delete this post?"))return;try{const {error}=await supabase.from("community_posts").delete().eq("id",b.dataset.deletePost);if(error)throw error;await load();status("Your post was deleted.");}catch(err){status(err.message||"Could not delete post.",true)}});
async function init(){const {data,error}=await supabase.auth.getUser();if(!error)user=data.user||null;if(!user){composer.innerHTML='<div><span class="eyebrow">JOIN THE ORBIT</span><h2>Have something to share?</h2><p class="platform-muted">Sign in or create an account to publish updates and join the community.</p><a class="platform-button" href="./auth.html" style="display:inline-block;text-decoration:none">Join SpaceOva ↗</a></div>';}else await ensureProfile();await load();status("Community is live. Explore recent updates and public creators.");$("year").textContent=new Date().getFullYear();}
init().catch(e=>status(e.message||"Community could not load.",true));
