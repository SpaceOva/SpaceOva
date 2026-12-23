import {supabase} from "./supabase-client.js";
const $=id=>document.getElementById(id);
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const status=m=>{$("memberStatus").textContent=m;};
const imageUrl=v=>/^https?:\/\//i.test(String(v||""))?String(v):"";

async function setupFollow(profile,user){
 const root=$("memberSocialActions"),button=$("memberFollowButton"),stats=$("memberFollowStats");
 if(user?.id===profile.user_id)return;
 root.hidden=false;
 if(!user){button.textContent="Sign in to follow";button.addEventListener("click",()=>location.href="./auth.html");}
 const refresh=async()=>{
  const [followers,following,relation]=await Promise.all([
   supabase.from("member_follows").select("follower_id",{count:"exact",head:true}).eq("following_id",profile.user_id),
   supabase.from("member_follows").select("following_id",{count:"exact",head:true}).eq("follower_id",profile.user_id),
   user?supabase.from("member_follows").select("following_id").eq("follower_id",user.id).eq("following_id",profile.user_id).maybeSingle():Promise.resolve({data:null,error:null})
  ]);
  if(followers.error)throw followers.error;if(following.error)throw following.error;if(relation.error)throw relation.error;
  stats.textContent=(followers.count||0)+" followers · "+(following.count||0)+" following";
  if(user){button.textContent=relation.data?"Following · Unfollow":"Follow";button.classList.toggle("secondary",!!relation.data);button.dataset.following=String(!!relation.data);}
 };
 await refresh();
 if(user)button.addEventListener("click",async()=>{
  if(button.disabled)return;button.disabled=true;
  try{
   const result=button.dataset.following==="true"
    ?await supabase.from("member_follows").delete().eq("follower_id",user.id).eq("following_id",profile.user_id)
    :await supabase.from("member_follows").insert({follower_id:user.id,following_id:profile.user_id});
   if(result.error)throw result.error;await refresh();status(button.dataset.following==="true"?"You're following this explorer.":"You unfollowed this explorer.");
  }catch(error){status(error.message||"Could not update this follow.",true);}
  finally{button.disabled=false;}
 });
}

async function init(){
 const {data:authData}=await supabase.auth.getUser();const currentUser=authData?.user||null;
 const username=new URLSearchParams(location.search).get("u")?.toLowerCase();
 if(!username){status("No creator username was provided.");return;}
 const {data:profile,error}=await supabase.from("member_profiles").select("user_id,username,display_name,bio,avatar_url,cover_url,social_links,created_at").eq("username",username).eq("is_public",true).maybeSingle();
 if(error)throw error;if(!profile){status("This profile is private or does not exist.");return;}
 const name=profile.display_name||"SpaceOva explorer",avatar=imageUrl(profile.avatar_url),cover=imageUrl(profile.cover_url);
 $("memberName").textContent=name;$("memberUsername").textContent="@"+profile.username;$("memberBio").textContent=profile.bio||"Exploring ideas and building new things.";
 $("memberAvatar").innerHTML=avatar?'<img src="'+esc(avatar)+'" alt="">':esc(name.slice(0,1).toUpperCase());
 document.title=name+" — SpaceOva";$("memberContent").hidden=false;status("");await setupFollow(profile,currentUser);
 if(cover){$("memberCover").style.backgroundImage="linear-gradient(90deg,rgba(8,13,23,.12),transparent 65%),url("+JSON.stringify(cover)+")";$("memberCover").hidden=false;}
 const socialLabels={website:"Website",github:"GitHub",instagram:"Instagram",x:"X / Twitter",telegram:"Telegram"};
 const socials=profile.social_links&&typeof profile.social_links==="object"?profile.social_links:{};
 const socialRoot=$("memberSocials");socialRoot.replaceChildren();let socialCount=0;
 for(const [key,label] of Object.entries(socialLabels)){const href=imageUrl(socials[key]);if(!href)continue;const link=document.createElement("a");link.href=href;link.target="_blank";link.rel="noopener noreferrer";link.textContent=label;socialRoot.append(link);socialCount++;}
 $("memberSocialSection").hidden=!socialCount;
 const [projects,posts]=await Promise.all([
  supabase.from("workspace_projects").select("id,title,description,status,created_at").eq("owner_id",profile.user_id).eq("is_public",true).order("created_at",{ascending:false}).limit(20),
  supabase.from("community_posts").select("id,body,created_at").eq("owner_id",profile.user_id).order("created_at",{ascending:false}).limit(20)
 ]);
 if(projects.error)throw projects.error;if(posts.error)throw posts.error;
 $("memberProjects").innerHTML=projects.data?.length?projects.data.map(p=>'<article class="member-project"><span class="eyebrow">'+esc(p.status)+'</span><h3>'+esc(p.title)+'</h3><p>'+esc(p.description||"")+'</p></article>').join(""):'<div class="platform-empty">No public projects yet.</div>';
 $("memberPosts").innerHTML=posts.data?.length?posts.data.map(p=>'<article class="community-post"><div class="community-post-head"><span class="community-avatar">'+esc(name.slice(0,1).toUpperCase())+'</span><span><strong>'+esc(name)+'</strong><small>@'+esc(profile.username)+' · '+new Date(p.created_at).toLocaleString()+'</small></span></div><p class="community-post-body">'+esc(p.body)+'</p></article>').join(""):'<div class="platform-empty">No community updates yet.</div>';
}
$("year").textContent=new Date().getFullYear();init().catch(e=>status(e.message||"This profile could not be loaded."));
