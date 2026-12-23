import { supabase } from "./supabase-client.js";

const $ = id => document.getElementById(id);
const form = $("profileForm");
const nameInput = $("profileName");
const emailInput = $("profileEmailInput");
const bioInput = $("profileBioInput");
const heading = $("profileHeading");
const emailText = $("profileEmail");
const avatar = $("profileAvatar");
const bioText = $("profileBio");
const cover = $("profileCover");
const coverImage = $("profileCoverImage");
const message = $("profileMessage");
const saveButton = $("saveProfile");
const signOutButton = $("signOutButton");
const editButton = $("editProfileButton");
const cancelButton = $("cancelProfile");
const avatarFile = $("avatarFile");
const coverFile = $("coverFile");
const socialIds = { website: "socialWebsite", github: "socialGithub", instagram: "socialInstagram", x: "socialX", telegram: "socialTelegram" };
let currentUser = null;
let pendingAvatarUrl = "";
let pendingCoverUrl = "";

function showMessage(text, isError = false) {
  message.textContent = text;
  message.classList.toggle("is-error", isError);
}
function initials(name) {
  return name.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join("").toUpperCase() || "U";
}
function safeUrl(value) {
  if (!value) return "";
  let candidate = value.trim();
  if (!candidate) return "";
  if (!/^https?:\/\//i.test(candidate)) candidate = "https://" + candidate;
  try {
    const url = new URL(candidate);
    return ["http:", "https:"].includes(url.protocol) ? url.href : "";
  } catch { return ""; }
}
function renderAvatar(target, url, name) {
  target.replaceChildren();
  if (url) {
    const img = document.createElement("img");
    img.src = url; img.alt = "Profile photo"; img.referrerPolicy = "no-referrer";
    target.append(img);
  } else target.textContent = initials(name);
}
function renderSocials(socials = {}) {
  const root = $("profileSocials");
  root.replaceChildren();
  const labels = { website: "Website", github: "GitHub", instagram: "Instagram", x: "X / Twitter", telegram: "Telegram" };
  let count = 0;
  for (const [key, label] of Object.entries(labels)) {
    const url = safeUrl(socials[key] || "");
    if (!url) continue;
    const link = document.createElement("a");
    link.href = url; link.target = "_blank"; link.rel = "noopener noreferrer";
    link.textContent = label;
    root.append(link); count++;
  }
  $("socialCount").textContent = count + (count === 1 ? " link" : " links");
  if (!count) {
    const empty = document.createElement("span");
    empty.className = "social-empty"; empty.textContent = "No social links added yet.";
    root.append(empty);
  }
}
function displayUser(user) {
  currentUser = user;
  const meta = user.user_metadata || {};
  const name = meta.display_name || meta.full_name || meta.name || user.email?.split("@")[0] || "Member";
  const photo = meta.profile_avatar_url || meta.avatar_url || meta.picture || meta.photo_url || "";
  const coverUrl = meta.profile_cover_url || "";
  const bio = meta.profile_bio || "A SpaceOva explorer.";
  heading.textContent = name;
  emailText.textContent = user.email || "";
  bioText.textContent = bio;
  nameInput.value = meta.display_name || meta.full_name || meta.name || name;
  emailInput.value = user.email || "";
  bioInput.value = meta.profile_bio || "";
  $("bioCounter").textContent = bioInput.value.length + " / 180";
  renderAvatar(avatar, photo, name);
  renderAvatar($("avatarPreview"), photo, name);
  if (coverUrl) {
    coverImage.src = coverUrl;
    coverImage.hidden = false;
    $("coverPreview").style.backgroundImage = 'url("' + coverUrl.replace(/["\\\\]/g, "") + '")';
    $("coverPreview").textContent = "";
  } else {
    coverImage.removeAttribute("src"); coverImage.hidden = true;
    $("coverPreview").style.backgroundImage = "";
    $("coverPreview").textContent = "COVER";
  }
  renderSocials(meta.profile_socials || {});
  for (const [key, id] of Object.entries(socialIds)) $(id).value = meta.profile_socials?.[key] || "";
  pendingAvatarUrl = photo;
  pendingCoverUrl = coverUrl;
}
async function ensureMemberProfile(user) {
  const { data, error } = await supabase.from("member_profiles")
    .select("user_id").eq("user_id", user.id).maybeSingle();
  if (error) throw error;
  if (data) return;

  const meta = user.user_metadata || {};
  const displayName = meta.display_name || meta.full_name || meta.name ||
    user.email?.split("@")[0] || "Explorer";
  const { error: insertError } = await supabase.from("member_profiles").insert({
    user_id: user.id,
    username: "member_" + user.id.replace(/-/g, "").slice(0, 10),
    display_name: displayName.trim().slice(0, 80),
    bio: String(meta.profile_bio || "").slice(0, 280),
    avatar_url: meta.profile_avatar_url || meta.avatar_url || meta.picture || null,
    cover_url: meta.profile_cover_url || null,
    social_links: meta.profile_socials || {},
    is_public: false
  });
  // Another page may create the row at the same time; accept that race only.
  if (insertError && insertError.code !== "23505") throw insertError;
}

async function loadProfile() {
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) { location.replace("./auth.html"); return; }
  await ensureMemberProfile(data.user);
  displayUser(data.user);
}
async function uploadImage(file, type) {
  if (!file) return "";
  const allowed = ["image/jpeg", "image/png", "image/webp"];
  if (!allowed.includes(file.type)) throw new Error("Please choose a JPG, PNG or WEBP image.");
  if (file.size > 5 * 1024 * 1024) throw new Error("Image must be 5 MB or smaller.");
  const extension = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
  const path = currentUser.id + "/" + type + "-" + Date.now() + "." + extension;
  const { error } = await supabase.storage.from("profile-media").upload(path, file, {
    cacheControl: "3600", contentType: file.type, upsert: false
  });
  if (error) throw error;
  const { data } = supabase.storage.from("profile-media").getPublicUrl(path);
  return data.publicUrl;
}
async function handleImageChange(input, type) {
  const file = input.files?.[0];
  if (!file) return;
  showMessage("Uploading " + (type === "avatar" ? "profile photo" : "cover image") + "…");
  input.disabled = true;
  try {
    const url = await uploadImage(file, type);
    const key = type === "avatar" ? "profile_avatar_url" : "profile_cover_url";
    const { data, error } = await supabase.auth.updateUser({ data: { [key]: url } });
    if (error) throw error;
    currentUser = data.user;
    const profilePatch = type === "avatar" ? { avatar_url: url } : { cover_url: url };
    const { error: profileError } = await supabase.from("member_profiles").update({ ...profilePatch, updated_at: new Date().toISOString() }).eq("user_id", currentUser.id);
    if (profileError) throw profileError;
    if (type === "avatar") {
      pendingAvatarUrl = url;
      const name = nameInput.value.trim() || heading.textContent;
      renderAvatar(avatar, url, name);
      renderAvatar($("avatarPreview"), url, name);
    } else {
      pendingCoverUrl = url;
      coverImage.src = url;
      coverImage.hidden = false;
      $("coverPreview").style.backgroundImage = 'url("' + url.replace(/["\\\\]/g, "") + '")';
      $("coverPreview").textContent = "";
    }
    showMessage(type === "avatar" ? "Profile photo updated." : "Cover image updated.");
  } catch (error) {
    showMessage(error.message || "Image upload failed. Please try again.", true);
  } finally {
    input.disabled = false;
    input.value = "";
  }
}
editButton.addEventListener("click", () => { form.hidden = false; nameInput.focus(); });
cancelButton.addEventListener("click", () => { form.hidden = true; showMessage(""); loadProfile(); });
bioInput.addEventListener("input", () => { $("bioCounter").textContent = bioInput.value.length + " / 180"; });
avatarFile.addEventListener("change", () => handleImageChange(avatarFile, "avatar"));
coverFile.addEventListener("change", () => handleImageChange(coverFile, "cover"));

form.addEventListener("submit", async event => {
  event.preventDefault();
  const displayName = nameInput.value.trim();
  if (displayName.length < 2) { showMessage("Please enter a name with at least 2 characters.", true); return; }
  const socials = {};
  for (const [key, id] of Object.entries(socialIds)) {
    const raw = $(id).value.trim();
    if (raw && !safeUrl(raw)) { showMessage("Please enter a valid website link for " + key + ".", true); $(id).focus(); return; }
    socials[key] = safeUrl(raw);
  }
  saveButton.disabled = true;
  showMessage("Saving your profile…");
  const { data, error } = await supabase.auth.updateUser({ data: {
    display_name: displayName,
    profile_bio: bioInput.value.trim(),
    profile_avatar_url: pendingAvatarUrl,
    profile_cover_url: pendingCoverUrl,
    profile_socials: socials
  }});
  saveButton.disabled = false;
  if (error) { showMessage(error.message || "Your changes could not be saved.", true); return; }
  displayUser(data.user);
  const { error: publicProfileError } = await supabase.from("member_profiles").update({ display_name: displayName, bio: bioInput.value.trim(), avatar_url: pendingAvatarUrl || null, cover_url: pendingCoverUrl || null, social_links: socials, updated_at: new Date().toISOString() }).eq("user_id", data.user.id);
  if (publicProfileError) { showMessage("Your account profile was saved, but public profile sync failed: " + publicProfileError.message, true); return; }
  form.hidden = true;
  showMessage("Your profile has been updated.");
});
signOutButton.addEventListener("click", async () => {
  signOutButton.disabled = true;
  const { error } = await supabase.auth.signOut();
  if (error) { signOutButton.disabled = false; showMessage(error.message || "Sign out failed.", true); return; }
  location.replace("./index.html");
});
loadProfile();