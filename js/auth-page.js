import { supabase } from "./supabase-client.js";

const $ = (id) => document.getElementById(id);
const form = $("authForm");
const status = $("authStatus");
const signInTab = $("signInTab");
const signUpTab = $("signUpTab");
const googleButton = $("googleSignIn");
const redirectTo = new URL("./auth.html", location.href).href;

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
  const signup = mode === "signup";
  signInTab.classList.toggle("active", !signup);
  signUpTab.classList.toggle("active", signup);
  $("nameField").hidden = !signup;
  $("authTitle").textContent = signup ? "Create your SpaceOva account." : "Welcome to SpaceOva.";
  $("authSubtitle").textContent = signup ? "Join the community and build your profile." : "Sign in to continue your journey.";
  $("authSubmit").textContent = signup ? "Create account" : "Sign in";
  $("forgotPassword").hidden = signup;
  $("authPassword").autocomplete = signup ? "new-password" : "current-password";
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

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const button = $("authSubmit");
  button.disabled = true;
  message(mode === "signup" ? "Creating your account…" : "Signing you in…");
  try {
    const email = $("authEmail").value.trim();
    const password = $("authPassword").value;
    if (mode === "signup") {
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
  const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo });
  message(error ? error.message : "Password reset email sent. Check your inbox.", !!error);
});

// Process the PKCE callback explicitly. Do not redirect merely because Google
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
  if (code) {
    message("Finishing secure sign-in…");
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) throw error;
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
