import {supabase} from "./supabase-client.js";
document.getElementById("year").textContent=new Date().getFullYear();
const slug=new URLSearchParams(location.search).get("slug");
async function load(){const status=document.getElementById("postStatus");if(!slug){status.textContent="This journal entry could not be found.";return}
try{const {data,error}=await supabase.from("posts").select("title,content,tags,cover_image_url,published_at").eq("slug",slug).eq("status","published").maybeSingle();if(error)throw error;if(!data){status.textContent="This journal entry is unavailable or unpublished.";return}
document.title=data.title+" — SpaceOva";document.getElementById("postTitle").textContent=data.title;document.getElementById("postTags").textContent=(data.tags||[]).join(" · ")||"SPACEOVA JOURNAL";document.getElementById("postDate").textContent=data.published_at?new Date(data.published_at).toLocaleDateString(document.documentElement.lang,{year:"numeric",month:"long",day:"numeric"}):"";document.getElementById("postContent").textContent=data.content||"";if(data.cover_image_url){const img=document.getElementById("postCover");img.src=data.cover_image_url;img.hidden=false}
}catch(e){status.textContent="The journal entry is temporarily unavailable.";console.error(e.message)}}
load();