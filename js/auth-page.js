import { supabase } from "./supabase-client.js";
const $=id=>document.getElementById(id);
const form=$("authForm"),status=$("authStatus"),signInTab=$("signInTab"),signUpTab=$("signUpTab");
const redirectTo=new URL("./auth.html",location.href).href;
let mode="signin", redirecting=false;
function message(text,error=false){status.textContent=text;status.style.color=error?"#ff9caa":"#a9c6f5"}
function goToHome(){if(redirecting)return;redirecting=true;message("Signed in successfully. Opening SpaceOva…");location.replace("./index.html")}
function setMode(next){mode=next;const signup=mode==="signup";signInTab.classList.toggle("active",!signup);signUpTab.classList.toggle("active",signup);$("nameField").hidden=!signup;$("authTitle").textContent=signup?"Create your SpaceOva account.":"Welcome to SpaceOva."; $("authSubtitle").textContent=signup?"Join the community and build your profile.":"Sign in to continue your journey.";$("authSubmit").textContent=signup?"Create account":"Sign in";$("forgotPassword").hidden=signup;$("authPassword").autocomplete=signup?"new-password":"current-password";message("")}
signInTab.addEventListener("click",()=>setMode("signin"));signUpTab.addEventListener("click",()=>setMode("signup"));
$("googleSignIn").addEventListener("click",async()=>{const btn=$("googleSignIn");btn.disabled=true;message("Connecting to Google…");const {error}=await supabase.auth.signInWithOAuth({provider:"google",options:{redirectTo}});if(error){message(error.message,true);btn.disabled=false}});
form.addEventListener("submit",async e=>{e.preventDefault();const btn=$("authSubmit");btn.disabled=true;message(mode==="signup"?"Creating your account…":"Signing you in…");try{const email=$("authEmail").value.trim(),password=$("authPassword").value;if(mode==="signup"){const {data,error}=await supabase.auth.signUp({email,password,options:{data:{display_name:$("displayName").value.trim()},emailRedirectTo:redirectTo}});if(error)throw error;message(data.session?"Account created. Redirecting…":"Account created. Check your email to confirm your address.");if(data.session)setTimeout(()=>location.href="./index.html",900)}else{const {error}=await supabase.auth.signInWithPassword({email,password});if(error)throw error;message("Signed in successfully. Redirecting…");setTimeout(()=>location.href="./index.html",700)}}catch(err){message(err.message||"Authentication failed.",true)}finally{btn.disabled=false}});
$("forgotPassword").addEventListener("click",async()=>{const email=$("authEmail").value.trim();if(!email){message("Enter your email address first.",true);return}const {error}=await supabase.auth.resetPasswordForEmail(email,{redirectTo});message(error?error.message:"Password reset email sent. Check your inbox.",!!error)});
// Handle both a fresh OAuth callback and an already-restored session.
const {data:{subscription}}=supabase.auth.onAuthStateChange((event,session)=>{
  if(session && (event==="SIGNED_IN" || event==="INITIAL_SESSION")) goToHome();
});
window.addEventListener("pagehide",()=>subscription.unsubscribe());
(async()=>{
  const params=new URLSearchParams(location.search);
  const callbackError=params.get("error_description")||params.get("error");
  if(callbackError){message(decodeURIComponent(callbackError.replace(/\+/g," ")),true);return}
  const {data,error}=await supabase.auth.getSession();
  if(error){message("We couldn't restore your session: "+error.message,true);return}
  if(data.session)goToHome();
})();
setMode("signin");
