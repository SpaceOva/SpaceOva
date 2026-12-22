import { supabase } from "./supabase-client.js";

const form = document.getElementById("profileForm");
const nameInput = document.getElementById("profileName");
const emailInput = document.getElementById("profileEmailInput");
const heading = document.getElementById("profileHeading");
const emailText = document.getElementById("profileEmail");
const avatar = document.getElementById("profileAvatar");
const message = document.getElementById("profileMessage");
const saveButton = document.getElementById("saveProfile");
const signOutButton = document.getElementById("signOutButton");
const editButton = document.getElementById("editProfileButton");
const cancelButton = document.getElementById("cancelProfile");

function showMessage(text, isError = false) {
  message.textContent = text;
  message.style.color = isError ? "#ff9caa" : "#9fc1ff";
}

function displayUser(user) {
  const name = user.user_metadata?.display_name || user.user_metadata?.full_name || user.user_metadata?.name || user.email?.split("@")[0] || "Member";
  heading.textContent = name;
  emailText.textContent = user.email || "";
  nameInput.value = user.user_metadata?.display_name || user.user_metadata?.full_name || user.user_metadata?.name || name;
  emailInput.value = user.email || "";
  const picture = user.user_metadata?.avatar_url || user.user_metadata?.picture || user.user_metadata?.photo_url;
  avatar.innerHTML = picture ? `<img src="${picture}" alt="Google profile photo" referrerpolicy="no-referrer">` : (name.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join("").toUpperCase() || "U");
}

async function loadProfile() {
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) {
    location.replace("./auth.html");
    return;
  }
  displayUser(data.user);
}

editButton.addEventListener("click", () => { form.hidden = false; nameInput.focus(); });
cancelButton.addEventListener("click", () => { form.hidden = true; message.textContent = ""; loadProfile(); });

form.addEventListener("submit", async event => {
  event.preventDefault();
  const displayName = nameInput.value.trim();
  if (displayName.length < 2) {
    showMessage("Please enter a name with at least 2 characters.", true);
    return;
  }
  saveButton.disabled = true;
  showMessage("Saving your changes…");
  const { data, error } = await supabase.auth.updateUser({ data: { display_name: displayName } });
  saveButton.disabled = false;
  if (error) {
    showMessage(error.message || "Your changes could not be saved.", true);
    return;
  }
  displayUser(data.user);
  form.hidden = true;
  showMessage("Your profile has been updated.");
});

signOutButton.addEventListener("click", async () => {
  signOutButton.disabled = true;
  const { error } = await supabase.auth.signOut();
  if (error) {
    signOutButton.disabled = false;
    showMessage(error.message || "Sign out failed.", true);
    return;
  }
  location.replace("./index.html");
});

loadProfile();
