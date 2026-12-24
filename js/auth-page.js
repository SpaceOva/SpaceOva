import { supabase } from "./supabase-client.js";

const $ = (id) => document.getElementById(id);
const form = $("authForm");
const status = $("authStatus");
const signInTab = $("signInTab");
const signUpTab = $("signUpTab");
const googleButton = $("googleSignIn");
const githubButton = $("githubSignIn");
const togglePassword = $("togglePassword");
const appleButton = $("appleSignIn");
const redirectTo = new URL("./auth.html", location.href).href;
const recoveryRedirectTo = new URL("./auth.html?mode=recovery", location.href).href;

let mode = "signin";
let redirecting = false;
let processingCallback = false;

function message(text, error = false) {
  status.textContent = text;
  status.style.color = error ? "#ff9caa" : "#a9c6f5";
}

function goToHome() {
  if (redirecting) return;
  redirecting = true;
  message("Signed in successfully. Opening SpaceOva…");
  location.replace("./index.html");
}

async function verifyAndContinue() {
  const { data, error } = await supabase.auth.getUser();
  if (error) throw error;
  if (!data.user) throw new Error("Google returned, but no authenticated user session was found. Please try again.");
  goToHome();
}

function setMode(next) {
  mode = next;
  const recovery = mode === "recovery";
  const signup = mode === "signup";
  signInTab.hidden = recovery;
  signUpTab.hidden = recovery;
  googleButton.hidden = recovery;
  appleButton.hidden = true;
  document.querySelector(".auth-divider").hidden = recovery;
  $("authEmail").closest(".so-auth-field").hidden = recovery;
  $("authEmail").required = !recovery;
  signInTab.classList.toggle("active", !signup && !recovery);
  signUpTab.classList.toggle("active", signup);
  $("nameField").hidden = !signup;
  $("authTitle").textContent = recovery ? "Choose a new password." : signup ? "Create your SpaceOva account." : "Welcome to SpaceOva.";
  $("authSubtitle").textContent = recovery ? "Your new password will secure your account." : signup ? "Join the community and build your profile." : "Sign in to continue your journey.";
  $("authSubmit").textContent = recovery ? "Update password" : signup ? "Create account" : "Sign in";
  $("forgotPassword").hidden = signup || recovery;
  $("authPassword").autocomplete = signup || recovery ? "new-password" : "current-password";
  message("");
}

signInTab.addEventListener("click", () => setMode("signin"));
signUpTab.addEventListener("click", () => setMode("signup"));

googleButton.addEventListener("click", async () => {
  googleButton.disabled = true;
  message("Connecting to Google…");
  try {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo, queryParams: { access_type: "online", prompt: "select_account" } }
    });
    if (error) throw error;
  } catch (error) {
    message(error.message || "Google sign-in could not be started.", true);
    googleButton.disabled = false;
  }
});

appleButton.addEventListener("click", async () => {
  appleButton.disabled = true;
  message("Connecting to Apple…");
  try {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "apple",
      options: { redirectTo, scopes: "email name" }
    });
    if (error) throw error;
  } catch (error) {
    message(error.message || "Apple sign-in could not be started.", true);
    appleButton.disabled = false;
  }
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const button = $("authSubmit");
  button.disabled = true;
  message(mode === "signup" ? "Creating your account…" : "Signing you in…");
  try {
    const email = $("authEmail").value.trim();
    const password = $("authPassword").value;
    if (mode === "recovery") {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      message("Your password has been updated. Opening SpaceOva…");
      setTimeout(goToHome, 500);
    } else if (mode === "signup") {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { display_name: $("displayName").value.trim() },
          emailRedirectTo: redirectTo
        }
      });
      if (error) throw error;
      message(data.session ? "Account created. Redirecting…" : "Account created. Check your email to confirm your address.");
      if (data.session) await verifyAndContinue();
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      await verifyAndContinue();
    }
  } catch (error) {
    message(error.message || "Authentication failed.", true);
  } finally {
    button.disabled = false;
  }
});

$("forgotPassword").addEventListener("click", async () => {
  const email = $("authEmail").value.trim();
  if (!email) {
    message("Enter your email address first.", true);
    return;
  }
  try {
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: recoveryRedirectTo });
    if (error) throw error;
    message("Password reset email sent. Open the link in your email to choose a new password.");
  } catch (error) { message(error.message || "Password reset could not be started.", true); }
});

// Process the PKCE callback explicitly. Do not redirect merely because an OAuth provider
// navigated back: exchange the one-time code and verify the user with Auth first.
async function handleCallbackAndSession() {
  if (processingCallback) return;
  processingCallback = true;
  const params = new URLSearchParams(location.search);
  const callbackError = params.get("error_description") || params.get("error");
  if (callbackError) {
    message(callbackError.replace(/\+/g, " "), true);
    processingCallback = false;
    return;
  }

  const code = params.get("code");
  const isRecovery = params.get("mode") === "recovery" || params.get("type") === "recovery";
  if (code) {
    message("Finishing secure sign-in…");
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) throw error;
    if (isRecovery) {
      setMode("recovery");
      message("Choose a new password to finish resetting your account.");
      processingCallback = false;
      return;
    }
    await verifyAndContinue();
    return;
  }

  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  if (data.session?.user) {
    const user = data.session.user;
    const accountName = user.user_metadata?.full_name || user.user_metadata?.name || user.email || "your account";
    message("You are already signed in as " + accountName + ". Use the SpaceOva logo above to return home.");
    googleButton.disabled = true;
    $("authSubmit").disabled = true;
    processingCallback = false;
    return;
  }
  processingCallback = false;
}

supabase.auth.onAuthStateChange((event, session) => {
  // This listener only updates the page for an already-established session.
  // Callback completion is handled by handleCallbackAndSession above.
  if (event === "SIGNED_OUT" || !session) return;
});

setMode("signin");
handleCallbackAndSession().catch((error) => {
  processingCallback = false;
  message(error.message || "We couldn't complete sign-in. Please try again.", true);
});


const githubButton = $("githubSignIn");
githubButton?.addEventListener("click", async () => {
  githubButton.disabled = true;
  message("Connecting to GitHub…");
  try {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "github",
      options: { redirectTo, scopes: "read:user user:email" }
    });
    if (error) throw error;
  } catch (error) {
    message(error.message || "GitHub sign-in could not be started. Check that GitHub is enabled in Supabase Auth.", true);
    githubButton.disabled = false;
  }
});

const togglePassword = $("togglePassword");
togglePassword?.addEventListener("click", () => {
  const field = $("authPassword");
  const reveal = field.type === "password";
  field.type = reveal ? "text" : "password";
  togglePassword.textContent = reveal ? "Hide" : "Show";
  togglePassword.setAttribute("aria-label", reveal ? "Hide password" : "Show password");
});
