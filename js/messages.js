import { supabase } from "./supabase-client.js";
const $=id=>document.getElementById(id);
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const avatar=(url,name)=>url?'<img src="'+esc(url)+'" alt="">':esc((name||"E").trim().slice(0,1).toUpperCase());
const say=(message,bad=false)=>{$("messagesStatus").textContent=message;$("messagesStatus").style.color=bad?"#dc6675":"var(--platform-muted)";};
let user=null,activeConversation=null,conversationRows=[],messageChannel=null,inboxChannel=null,searchTimer=null;
const otherId=c=>c.member_one_id===user.id?c.member_two_id:c.member_one_id;
const profileName=p=>p?.is_public?(p.display_name||"SpaceOva member"):"SpaceOva explorer";
async function getProfiles(ids){
 if(!ids.length)return new Map();
 const {data,error}=await supabase.from("member_profiles").select("user_id,username,display_name,avatar_url,is_public").in("user_id",ids);
 if(error)throw error;return new Map((data||[]).map(p=>[p.user_id,p]));
}
async function loadConversations(){
 const {data,error}=await supabase.from("direct_conversations").select("id,member_one_id,member_two_id,created_at").or("member_one_id.eq."+user.id+",member_two_id.eq."+user.id).order("created_at",{ascending:false}).limit(100);
 if(error)throw error;
 conversationRows=data||[];
 const ids=[...new Set(conversationRows.map(otherId))],profiles=await getProfiles(ids);
 const idsByConversation=conversationRows.map(c=>c.id);
 const latest=idsByConversation.length?await supabase.from("direct_messages").select("id,conversation_id,sender_id,body,created_at,read_at").in("conversation_id",idsByConversation).order("created_at",{ascending:false}).limit(300):{data:[],error:null};
 if(latest.error)throw latest.error;
 const lastById=new Map(),unreadById=new Map();
 for(const m of latest.data||[]){if(!lastById.has(m.conversation_id))lastById.set(m.conversation_id,m);if(m.sender_id!==user.id&&!m.read_at)unreadById.set(m.conversation_id,(unreadById.get(m.conversation_id)||0)+1);}
 conversationRows.sort((a,b)=>{
  const ta=new Date(lastById.get(a.id)?.created_at||a.created_at).getTime();
  const tb=new Date(lastById.get(b.id)?.created_at||b.created_at).getTime();
  return tb-ta;
 });
 const totalUnread=[...unreadById.values()].reduce((sum,count)=>sum+count,0);
 $("messagesCount").textContent=String(conversationRows.length);
 const unreadBadge=$("messagesUnreadCount");
 if(unreadBadge){unreadBadge.textContent=totalUnread?totalUnread+" unread":"All caught up";unreadBadge.classList.toggle("has-unread",totalUnread>0);}
 $("messagesList").innerHTML=conversationRows.length?conversationRows.map(c=>{
  const id=otherId(c),p=profiles.get(id),last=lastById.get(c.id),unread=unreadById.get(c.id)||0;
  return '<button type="button" class="messages-conversation '+(activeConversation?.id===c.id?"is-active":"")+'" data-open-conversation="'+c.id+'"><span class="messages-person-avatar">'+avatar(p?.is_public?p.avatar_url:null,profileName(p))+'</span><span class="messages-person-copy"><strong>'+esc(profileName(p))+'</strong><small>'+esc(last?.body||"Start a conversation")+'</small></span>'+(unread?'<span class="messages-unread">'+unread+'</span>':"")+'</button>';
 }).join(""):'<div class="messages-empty">No conversations yet. Find a public member below to start one.</div>';
}
async function loadDirectory(term=""){
 const q=String(term).trim().replace(/[%_(),]/g,"").slice(0,60);
 let query=supabase.from("member_profiles").select("user_id,username,display_name,avatar_url,is_public").eq("is_public",true).neq("user_id",user.id).order("created_at",{ascending:false}).limit(30);
 if(q)query=query.or("display_name.ilike.%"+q+"%,username.ilike.%"+q+"%");
 const {data,error}=await query;if(error)throw error;
 $("messagesDirectory").innerHTML=data?.length?data.map(p=>'<div class="messages-directory-item"><span class="messages-person-avatar">'+avatar(p.avatar_url,p.display_name)+'</span><span class="messages-person-copy"><strong>'+esc(p.display_name||"Explorer")+'</strong><small>@'+esc(p.username)+'</small></span><button type="button" data-start-chat="'+p.user_id+'">Message</button></div>').join(""):'<div class="messages-empty">No public members found.</div>';
}
async function openConversation(id){
 const conversation=conversationRows.find(c=>c.id===id);if(!conversation)return;
 activeConversation=conversation;
 const profiles=await getProfiles([otherId(conversation)]),profile=profiles.get(otherId(conversation));
 $("messagesChatHead").innerHTML='<span class="messages-person-avatar">'+avatar(profile?.is_public?profile.avatar_url:null,profileName(profile))+'</span><div><span class="eyebrow">PRIVATE CONVERSATION</span><h2>'+esc(profileName(profile))+'</h2><p>'+(profile?.is_public&&profile.username?'@'+esc(profile.username):'SpaceOva member')+'</p></div>';
 $("messagesInput").disabled=false;$("messagesSend").disabled=false;
 if(messageChannel)supabase.removeChannel(messageChannel);
 if(messageChannel){supabase.removeChannel(messageChannel);messageChannel=null;}
 await refreshActive();await loadConversations();
}
async function refreshActive(){
 if(!activeConversation)return;
 const {data,error}=await supabase.from("direct_messages").select("id,sender_id,body,created_at,read_at").eq("conversation_id",activeConversation.id).order("created_at",{ascending:true}).limit(300);
 if(error)throw error;
 $("messagesChatBody").innerHTML=data?.length?data.map(m=>'<article class="messages-bubble '+(m.sender_id===user.id?"mine":"")+'"><p>'+esc(m.body)+'</p><small>'+new Date(m.created_at).toLocaleString()+(m.sender_id===user.id?(m.read_at?" · Read":" · Sent"):"")+'</small></article>').join(""):'<div class="messages-empty">This conversation is ready. Send the first message. ✨</div>';
 $("messagesChatBody").scrollTop=$("messagesChatBody").scrollHeight;
 const unread=(data||[]).filter(m=>m.sender_id!==user.id&&!m.read_at).map(m=>m.id);
 if(unread.length){
  const {error:readError}=await supabase.from("direct_messages").update({read_at:new Date().toISOString()}).eq("conversation_id",activeConversation.id).neq("sender_id",user.id).is("read_at",null);
  if(readError)throw readError;
  await loadConversations();
 }
}
async function startConversation(targetId){
 if(targetId===user.id)return;
 const a=user.id<targetId?user.id:targetId,b=user.id<targetId?targetId:user.id;
 let {data:existing,error}=await supabase.from("direct_conversations").select("id,member_one_id,member_two_id,created_at").eq("member_one_id",a).eq("member_two_id",b).maybeSingle();
 if(error)throw error;
 if(!existing){
  const {data:created,error:createError}=await supabase.from("direct_conversations").insert({member_one_id:a,member_two_id:b,created_by:user.id}).select("id,member_one_id,member_two_id,created_at").single();
  if(createError&&createError.code!=="23505")throw createError;
  existing=created;
  if(!existing){const retry=await supabase.from("direct_conversations").select("id,member_one_id,member_two_id,created_at").eq("member_one_id",a).eq("member_two_id",b).single();if(retry.error)throw retry.error;existing=retry.data;}
 }
 await loadConversations();await openConversation(existing.id);
}
$("messagesList").addEventListener("click",e=>{const button=e.target.closest("[data-open-conversation]");if(button)openConversation(button.dataset.openConversation).catch(err=>say(err.message||"Could not open conversation.",true));});
$("messagesDirectory").addEventListener("click",e=>{const button=e.target.closest("[data-start-chat]");if(button)startConversation(button.dataset.startChat).catch(err=>say(err.message||"Could not start conversation.",true));});
$("messagesSearch").addEventListener("input",()=>{clearTimeout(searchTimer);searchTimer=setTimeout(()=>loadDirectory($("messagesSearch").value).catch(err=>say(err.message||"Search failed.",true)),220);});

$("messagesInput").addEventListener("keydown",event=>{
 if(event.key==="Enter"&&!event.shiftKey&&!event.isComposing){
  event.preventDefault();
  $("messagesForm").requestSubmit();
 }
});
$("messagesForm").addEventListener("submit",async e=>{
 e.preventDefault();if(!user||!activeConversation)return;
 const body=$("messagesInput").value.trim();if(!body)return;
 $("messagesSend").disabled=true;
 try{const {error}=await supabase.from("direct_messages").insert({conversation_id:activeConversation.id,sender_id:user.id,body});if(error)throw error;$("messagesInput").value="";await refreshActive();await loadConversations();say("Message sent.");}
 catch(err){say(err.message||"Message could not be sent.",true);}
 finally{$("messagesSend").disabled=false;}
});
async function init(){
 const {data,error}=await supabase.auth.getUser();
 if(error||!data.user){location.replace("./auth.html");return;}
 user=data.user;
 await Promise.all([loadConversations(),loadDirectory()]);
 inboxChannel=supabase.channel("spaceova-inbox-"+user.id)
  .on("postgres_changes",{event:"*",schema:"public",table:"direct_messages"},payload=>{
   loadConversations().catch(err=>say(err.message||"Inbox refresh failed.",true));
   if(activeConversation&&(payload.new?.conversation_id===activeConversation.id||payload.old?.conversation_id===activeConversation.id)){
    refreshActive().catch(err=>say(err.message||"Conversation refresh failed.",true));
   }
  }).subscribe();
 const requestedConversation=new URLSearchParams(location.search).get("c");
 if(requestedConversation){
  const exists=conversationRows.some(conversation=>conversation.id===requestedConversation);
  if(exists) await openConversation(requestedConversation);
 }
 say("Your private inbox is ready.");
}
init().catch(err=>say(err.message||"Messages could not load.",true));
