import { supabase } from "./supabase-client.js";
const $=id=>document.getElementById(id);
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const status=(m,bad=false)=>{$("communityStatus").textContent=m;$("communityStatus").style.color=bad?"#dc6675":"var(--platform-muted)";};
let user=null;
async function ensureProfile(){
 if(!user)return null;
 const {data,error}=await supabase.from("member_profiles").select("*").eq("user_id",user.id).maybeSingle();if(error)throw error;if(data)return data;
 const meta=user.user_metadata||{},name=meta.display_name||meta.full_name||user.email?.split("@")[0]||"Explorer";
 const {data:created,error:e}=await supabase.from("member_profiles").insert({user_id:user.id,username:"member_"+user.id.replace(/-/g,"").slice(0,10),display_name:name.slice(0,80),bio:String(meta.profile_bio||"").slice(0,280),avatar_url:meta.profile_avatar_url||meta.avatar_url||meta.picture||null,is_public:false}).select().single();if(e)throw e;return created;
}
function avatar(url,name){return url?'<img src="'+esc(url)+'" alt="">':esc((name||"E").trim().slice(0,1).toUpperCase());}
function authorMarkup(profile){
 const isPublic=!!(profile?.is_public&&profile.username),name=isPublic?(profile.display_name||"Explorer"):"SpaceOva explorer";
 const label=isPublic?'<a href="./member.html?u='+encodeURIComponent(profile.username)+'">'+esc(name)+'</a>':esc(name);
 return {name,label,avatar:avatar(isPublic?profile.avatar_url:null,name),meta:isPublic?"@"+esc(profile.username):"Private explorer"};
}

function renderComment(comment, childrenMap, profileMap) {
 const author=authorMarkup(profileMap.get(comment.owner_id));
 const childComments=childrenMap.get(comment.id)||[];
 const replyControl=user?'<button class="community-reply-button" type="button" data-reply-to="'+comment.id+'">Reply</button>':"";
 const replyForm=user?'<form class="community-reply-form" data-reply-form="'+comment.id+'" data-post-id="'+comment.post_id+'" hidden><textarea name="body" rows="2" maxlength="2000" placeholder="Write a reply…" required></textarea><div><button class="platform-button" type="submit">Send reply ↗</button><button class="community-reply-cancel" type="button" data-cancel-reply>Cancel</button></div></form>':"";
 return '<article class="community-comment" data-comment-id="'+comment.id+'"><span class="community-comment-avatar">'+author.avatar+'</span><div class="community-comment-content"><div class="community-comment-head"><strong>'+author.label+'</strong><small>'+author.meta+' · '+new Date(comment.created_at).toLocaleString()+'</small></div><p>'+esc(comment.body)+'</p><div class="community-comment-actions">'+replyControl+(user?.id===comment.owner_id?'<button class="community-comment-delete" type="button" data-delete-comment="'+comment.id+'" aria-label="Delete your comment">×</button>':"")+'</div>'+replyForm+'<div class="community-replies">'+childComments.map(child=>renderComment(child,childrenMap,profileMap)).join("")+'</div></div></article>';
}
let communityChannel=null,communityRefreshTimer=null;
function connectCommunityRealtime(){
 if(communityChannel)supabase.removeChannel(communityChannel);
 communityChannel=supabase.channel("spaceova-community-feed")
  .on("postgres_changes",{event:"*",schema:"public",table:"community_post_comments"},()=>{
   clearTimeout(communityRefreshTimer);
   communityRefreshTimer=setTimeout(()=>load().catch(error=>status(error.message||"Live community refresh failed.",true)),300);
  })
  .on("postgres_changes",{event:"*",schema:"public",table:"member_follows"},()=>{loadMembers($("communityMemberSearch")?.value||"").catch(error=>status(error.message||"Could not refresh explorers.",true));})
  .on("postgres_changes",{event:"*",schema:"public",table:"community_posts"},()=>{
   clearTimeout(communityRefreshTimer);
   communityRefreshTimer=setTimeout(()=>load().catch(error=>status(error.message||"Live community refresh failed.",true)),300);
  })
  .subscribe();
}


async function loadMembers(search=""){
 const root=$("communityMembers");if(!root)return;
 let query=supabase.from("member_profiles").select("user_id,username,display_name,avatar_url,created_at").eq("is_public",true).order("created_at",{ascending:false}).limit(50);
 const term=String(search||"").trim().replace(/[%_(),]/g,"").slice(0,60);
 if(term)query=query.or("display_name.ilike.%"+term+"%,username.ilike.%"+term+"%");
 const {data:members,error}=await query;if(error)throw error;
 const ids=(members||[]).map(m=>m.user_id);
 const followsResult=ids.length?await supabase.from("member_follows").select("follower_id,following_id").in("following_id",ids):{data:[],error:null};
 if(followsResult.error)throw followsResult.error;
 const counts=new Map(),followed=new Set();
 for(const relation of followsResult.data||[]){
  counts.set(relation.following_id,(counts.get(relation.following_id)||0)+1);
  if(user?.id===relation.follower_id)followed.add(relation.following_id);
 }
 root.innerHTML=members?.length?members.map(m=>{
  const isSelf=user?.id===m.user_id,following=followed.has(m.user_id);
  const followButton=isSelf?"":user?'<button class="member-follow-button '+(following?"is-following":"")+'" type="button" data-follow-member="'+m.user_id+'" data-following="'+following+'">'+(following?"Following":"Follow")+'</button>':'<a class="member-follow-button" href="./auth.html">Follow</a>';
  return '<article class="member-card"><a class="member-card-main" href="./member.html?u='+encodeURIComponent(m.username)+'"><span class="community-avatar">'+avatar(m.avatar_url,m.display_name)+'</span><span><strong>'+esc(m.display_name||"Explorer")+'</strong><small>@'+esc(m.username)+' · '+(counts.get(m.user_id)||0)+' followers</small></span></a>'+followButton+'</article>';
 }).join(""):'<div class="platform-empty">No public explorers match this search.</div>';
}

async function load(){
 const {data:posts,error}=await supabase.from("community_posts").select("id,owner_id,body,created_at,updated_at,likes_count").order("created_at",{ascending:false}).limit(40);if(error)throw error;
 const postIds=(posts||[]).map(p=>p.id);
 const [commentsResult,likesResult]=await Promise.all([
  postIds.length?supabase.from("community_post_comments").select("id,post_id,owner_id,body,created_at,parent_comment_id").in("post_id",postIds).order("created_at",{ascending:true}).limit(200):Promise.resolve({data:[],error:null}),
  user&&postIds.length?supabase.from("community_post_likes").select("post_id").eq("user_id",user.id).in("post_id",postIds):Promise.resolve({data:[],error:null})
 ]);
 if(commentsResult.error)throw commentsResult.error;if(likesResult.error)throw likesResult.error;
 const comments=commentsResult.data||[],ids=[...new Set([...(posts||[]).map(p=>p.owner_id),...comments.map(c=>c.owner_id)])];
 const profilesResult=ids.length?await supabase.from("member_profiles").select("user_id,username,display_name,avatar_url,is_public").in("user_id",ids):{data:[],error:null};
 if(profilesResult.error)throw profilesResult.error;
 const profileMap=new Map((profilesResult.data||[]).map(p=>[p.user_id,p]));
 const commentsMap=new Map();for(const c of comments){if(!commentsMap.has(c.post_id))commentsMap.set(c.post_id,[]);commentsMap.get(c.post_id).push(c);}
 const childrenMap=new Map();for(const c of comments){if(c.parent_comment_id){if(!childrenMap.has(c.parent_comment_id))childrenMap.set(c.parent_comment_id,[]);childrenMap.get(c.parent_comment_id).push(c);}}
 const likedSet=new Set((likesResult.data||[]).map(x=>x.post_id));
 $("communityFeed").innerHTML=posts?.length?posts.map(p=>{
  const profile=profileMap.get(p.owner_id),author=authorMarkup(profile),postComments=commentsMap.get(p.id)||[];
  const commentsHtml=postComments.filter(c=>!c.parent_comment_id).map(c=>renderComment(c,childrenMap,profileMap)).join("");
  const liked=likedSet.has(p.id);
  return '<article class="community-post" data-post-id="'+p.id+'"><div class="community-post-head"><span class="community-avatar">'+author.avatar+'</span><span><strong>'+author.label+'</strong><small>'+author.meta+' · '+new Date(p.created_at).toLocaleString()+'</small></span>'+(user?.id===p.owner_id?'<div class="community-post-actions"><button class="community-post-edit" type="button" data-edit-post="'+p.id+'">Edit</button><button class="community-post-delete" type="button" data-delete-post="'+p.id+'" aria-label="Delete your post">Delete</button></div>':"")+'</div><p class="community-post-body">'+esc(p.body)+'</p>'+(user?.id===p.owner_id?'<form class="community-edit-form" data-edit-form="'+p.id+'" hidden><label class="platform-muted" for="edit-post-'+p.id+'">Edit your update</label><textarea id="edit-post-'+p.id+'" name="body" rows="4" maxlength="2000" required>'+esc(p.body)+'</textarea><div class="community-edit-actions"><button class="platform-button" type="submit">Save changes</button><button class="platform-button secondary" type="button" data-cancel-edit>Cancel</button></div></form>':"")+'<div class="community-post-toolbar"><button class="community-like-button'+(liked?" is-liked":"")+'" type="button" data-like-post="'+p.id+'" aria-pressed="'+liked+'" '+(!user?'title="Sign in to like"':"")+'><span aria-hidden="true">'+(liked?"♥":"♡")+'</span> '+(liked?"Liked":"Like")+' <strong>'+Number(p.likes_count||0)+'</strong></button><span class="community-comment-count">💬 '+postComments.length+' comments</span>'+(user&&user.id!==p.owner_id?'<button class="community-report-button" type="button" data-report-post="'+p.id+'">Report</button>':"") +'</div><section class="community-comments"><div class="community-comments-list">'+(commentsHtml||'<p class="community-no-comments">No comments yet. Start the conversation.</p>')+'</div>'+(user?'<form class="community-comment-form" data-comment-form="'+p.id+'"><textarea name="body" rows="2" maxlength="2000" placeholder="Write a thoughtful comment…" required></textarea><button class="platform-button" type="submit">Comment ↗</button></form>':'<a class="community-signin-comment" href="./auth.html">Sign in to join the conversation ↗</a>')+'</section></article>';
 }).join(""):'<div class="platform-empty">No community posts yet. Be the first to share an idea.</div>';
 await loadMembers($("communityMemberSearch")?.value||"");
}
const composer=$("communityComposer"),form=$("communityPostForm");
form.addEventListener("submit",async e=>{
 e.preventDefault();if(!user){location.href="./auth.html";return}
 const b=form.querySelector("button");b.disabled=true;
 try{const {error}=await supabase.from("community_posts").insert({owner_id:user.id,body:$("communityPostBody").value.trim()});if(error)throw error;form.reset();await load();status("Your update is now part of the community.");}
 catch(err){status(err.message||"Could not publish your post.",true)}finally{b.disabled=false}
});
$("refreshCommunity").addEventListener("click",()=>load().then(()=>status("Community refreshed.")).catch(e=>status(e.message,true)));
let memberSearchTimer=null;$("communityMemberSearch")?.addEventListener("input",()=>{clearTimeout(memberSearchTimer);memberSearchTimer=setTimeout(()=>loadMembers($("communityMemberSearch").value).catch(error=>status(error.message||"Could not search explorers.",true)),220);});
document.addEventListener("click",async e=>{
 const follow=e.target.closest("[data-follow-member]");if(follow){if(!user){location.href="./auth.html";return;}if(follow.disabled)return;follow.disabled=true;try{const target=follow.dataset.followMember;const result=follow.dataset.following==="true"?await supabase.from("member_follows").delete().eq("follower_id",user.id).eq("following_id",target):await supabase.from("member_follows").insert({follower_id:user.id,following_id:target});if(result.error)throw result.error;await loadMembers($("communityMemberSearch")?.value||"");status(follow.dataset.following==="true"?"You unfollowed this explorer.":"You are now following this explorer.");}catch(error){status(error.message||"Could not update follow.",true);follow.disabled=false;}return;}
 const edit=e.target.closest("[data-edit-post]");if(edit){const f=document.querySelector('[data-edit-form="'+edit.dataset.editPost+'"]');if(f){f.hidden=!f.hidden;if(!f.hidden)f.querySelector("textarea")?.focus();}return;}
 const cancel=e.target.closest("[data-cancel-edit]");if(cancel){const f=cancel.closest("[data-edit-form]");if(f)f.hidden=true;return;}
 const reply=e.target.closest("[data-reply-to]");if(reply){const f=reply.closest(".community-comment")?.querySelector("[data-reply-form]");if(f){f.hidden=!f.hidden;if(!f.hidden)f.querySelector("textarea")?.focus();}return;}
 const cancelReply=e.target.closest("[data-cancel-reply]");if(cancelReply){const f=cancelReply.closest("[data-reply-form]");if(f)f.hidden=true;return;}
 const like=e.target.closest("[data-like-post]");if(like){if(!user){location.href="./auth.html";return;}like.disabled=true;try{const wasLiked=like.getAttribute("aria-pressed")==="true";const result=wasLiked?await supabase.from("community_post_likes").delete().eq("post_id",like.dataset.likePost).eq("user_id",user.id):await supabase.from("community_post_likes").insert({post_id:like.dataset.likePost,user_id:user.id});if(result.error)throw result.error;await load();}catch(err){status(err.message||"Could not update your like.",true);like.disabled=false;}return;}
 const report=e.target.closest("[data-report-post]");if(report){if(!user){location.href="./auth.html";return;}const reason=prompt("Choose a report reason: spam, harassment, inappropriate, or other");if(!reason)return;const normalized=reason.trim().toLowerCase();if(!["spam","harassment","inappropriate","other"].includes(normalized)){status("Choose spam, harassment, inappropriate or other.",true);return;}const details=prompt("Add details (optional, up to 1000 characters):")||"";report.disabled=true;try{const {error}=await supabase.from("community_reports").insert({post_id:report.dataset.reportPost,reporter_id:user.id,reason:normalized,details:details.trim().slice(0,1000)||null});if(error){if(error.code==="23505")throw new Error("You have already reported this post.");throw error;}status("Thank you. Your report was sent to the moderation team.");}catch(err){status(err.message||"Could not submit your report.",true);}finally{report.disabled=false;}return;}
 const commentDelete=e.target.closest("[data-delete-comment]");if(commentDelete){if(!user||!confirm("Delete your comment?"))return;commentDelete.disabled=true;try{const {error}=await supabase.from("community_post_comments").delete().eq("id",commentDelete.dataset.deleteComment).eq("owner_id",user.id);if(error)throw error;await load();status("Your comment was deleted.");}catch(err){status(err.message||"Could not delete comment.",true);commentDelete.disabled=false;}return;}
 const postDelete=e.target.closest("[data-delete-post]");if(!postDelete)return;if(!user||!confirm("Delete this post?"))return;try{const {error}=await supabase.from("community_posts").delete().eq("id",postDelete.dataset.deletePost).eq("owner_id",user.id);if(error)throw error;await load();status("Your post was deleted.");}catch(err){status(err.message||"Could not delete post.",true)}
});
document.addEventListener("submit",async e=>{
 const edit=e.target.closest("[data-edit-form]");if(edit){e.preventDefault();if(!user)return;const button=edit.querySelector('button[type="submit"]'),body=edit.elements.body.value.trim();if(!body){status("Write something before saving.",true);return;}button.disabled=true;try{const {error}=await supabase.from("community_posts").update({body,updated_at:new Date().toISOString()}).eq("id",edit.dataset.editForm).eq("owner_id",user.id);if(error)throw error;await load();status("Your update was edited successfully.");}catch(err){status(err.message||"Could not edit your post.",true)}finally{button.disabled=false}return;}
 const replyForm=e.target.closest("[data-reply-form]");if(replyForm){e.preventDefault();if(!user){location.href="./auth.html";return;}const button=replyForm.querySelector('button[type="submit"]'),body=replyForm.elements.body.value.trim();if(!body){status("Write a reply first.",true);return;}button.disabled=true;try{const {error}=await supabase.from("community_post_comments").insert({post_id:replyForm.dataset.postId,owner_id:user.id,parent_comment_id:replyForm.dataset.replyForm,body});if(error)throw error;await load();status("Your reply was added.");}catch(err){status(err.message||"Could not add your reply.",true);button.disabled=false;}return;}
 const commentForm=e.target.closest("[data-comment-form]");if(!commentForm)return;e.preventDefault();if(!user){location.href="./auth.html";return;}const button=commentForm.querySelector('button[type="submit"]'),body=commentForm.elements.body.value.trim();if(!body){status("Write a comment first.",true);return;}button.disabled=true;try{const {error}=await supabase.from("community_post_comments").insert({post_id:commentForm.dataset.commentForm,owner_id:user.id,body});if(error)throw error;await load();status("Your comment was added.");}catch(err){status(err.message||"Could not add your comment.",true);button.disabled=false}
});
async function init(){const {data,error}=await supabase.auth.getUser();if(!error)user=data.user||null;if(!user){composer.innerHTML='<div><span class="eyebrow">JOIN THE ORBIT</span><h2>Have something to share?</h2><p class="platform-muted">Sign in or create an account to publish updates and join the community.</p><a class="platform-button" href="./auth.html" style="display:inline-block;text-decoration:none">Join SpaceOva ↗</a></div>';}else await ensureProfile();await load();connectCommunityRealtime();status("Community is live. Share updates, leave a like or join the conversation.");$("year").textContent=new Date().getFullYear();}
init().catch(e=>status(e.message||"Community could not load.",true));
