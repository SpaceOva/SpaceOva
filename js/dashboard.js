import { supabase } from "./supabase-client.js";

const $ = (id) => document.getElementById(id);
const storage = {
  read(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } },
  write(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} }
};
const activityKey = "spaceova-dashboard-activity-v1";
const legacyTaskKey = "spaceova-dashboard-tasks-v1";
const legacyFocusKey = "spaceova-dashboard-focus-v1";
let user = null;
let tasks = [];
let activity = storage.read(activityKey, []);
let sessions = 0;
let noteCount = 0;
let notifications = [];
let notificationFilter = "all";
let notificationChannel = null;
let timerRemaining = 25 * 60;
let timerHandle = null;
let busy = false;

const escapeHTML = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[char]));

function announce(message, isError = false) {
  const node = $("dashStatus");
  if (!node) return;
  node.textContent = message;
  node.dataset.state = isError ? "error" : "success";
}

function recordActivity(message, icon = "✦") {
  activity.unshift({ message, icon, at: Date.now() });
  activity = activity.slice(0, 12);
  storage.write(activityKey, activity);
  renderActivity();
}

function renderActivity() {
  $("dashActivityList").innerHTML = activity.length
    ? activity.map((item) => '<li><i>' + escapeHTML(item.icon) + '</i><span>' +
      escapeHTML(item.message) + '<small>' + new Date(item.at).toLocaleString() +
      '</small></span></li>').join("")
    : '<li class="so-dash-hint">Your recent actions will appear here on this device.</li>';
}

function renderTasks() {
  $("dashTaskList").innerHTML = tasks.length
    ? tasks.map((task) => '<li class="so-dash-task ' + (task.is_done ? "done" : "") + '">' +
      '<input type="checkbox" data-task="' + task.id + '" ' + (task.is_done ? "checked" : "") +
      ' aria-label="Complete task"><span>' + escapeHTML(task.title) + '</span>' +
      '<button type="button" data-delete="' + task.id + '" aria-label="Delete task">×</button></li>').join("")
    : '<li class="so-dash-hint">No tasks yet. Add one small step to get started.</li>';
  $("dashCompleted").textContent = tasks.filter((task) => task.is_done).length;
}


function renderStats() {
  $("dashSessions").textContent = sessions;
  $("dashNotes").textContent = noteCount;
}

function renderNotifications() {
  const unread = notifications.filter((item) => !item.is_read).length;
  $("dashNotificationCount").textContent = unread ? unread + " unread" : "All caught up";
  $("dashNotificationCount").classList.toggle("has-unread", unread > 0);
  document.querySelectorAll("[data-notification-filter]").forEach((button) => {
    const active = button.dataset.notificationFilter === notificationFilter;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  const visible = notifications.filter((item) => {
    if (notificationFilter === "unread") return !item.is_read;
    if (notificationFilter === "messages") return item.notification_type === "message";
    if (notificationFilter === "social") return item.notification_type !== "message";
    return true;
  });
  $("dashNotificationList").innerHTML = visible.length
    ? visible.map((item) => {
      const actor = item.actor_name || "A SpaceOva member";
      const action = item.notification_type === "like" ? "liked your post" :
        item.notification_type === "reply" ? "replied to your comment" :
        item.notification_type === "follow" ? "started following you" :
        item.notification_type === "message" ? "sent you a private message" : "commented on your post";
      const icon = item.notification_type === "like" ? "♡" :
        item.notification_type === "reply" ? "↳" :
        item.notification_type === "follow" ? "+" :
        item.notification_type === "message" ? "✉" : "✎";
      const href = item.notification_type === "message" && item.conversation_id
        ? "./messages.html?c=" + encodeURIComponent(item.conversation_id)
        : item.notification_type === "follow" && item.actor_username
          ? "./member.html?u=" + encodeURIComponent(item.actor_username)
          : "./community.html";
      return '<li class="so-dash-notification ' + (item.is_read ? "" : "unread") + '">' +
        '<span class="so-dash-notification-icon" aria-hidden="true">' + icon + '</span>' +
        '<span class="so-dash-notification-copy"><b>' + escapeHTML(actor) + '</b> ' + action +
        '<small>' + new Date(item.created_at).toLocaleString() + '</small></span>' +
        '<a data-open-notification="' + escapeHTML(item.id) + '" href="' + href + '" aria-label="Open notification">↗</a></li>';
    }).join("")
    : '<li class="so-dash-hint">' + (notificationFilter === "messages" ? "No message notifications yet." : notificationFilter === "unread" ? "You are all caught up." : "No notifications in this category yet.") + '</li>';
}

async function loadNotifications() {
  const { data, error } = await supabase.from("user_notifications")
    .select("id,actor_id,notification_type,post_id,conversation_id,message_id,is_read,created_at")
    .eq("recipient_id", user.id)
    .order("created_at", { ascending: false })
    .limit(50);
  if (error) throw error;
  notifications = data || [];
  const actorIds = [...new Set(notifications.map((item) => item.actor_id))];
  const profileResult = actorIds.length
    ? await supabase.from("member_profiles")
      .select("user_id,username,display_name,is_public")
      .in("user_id", actorIds)
    : { data: [], error: null };
  if (profileResult.error) throw profileResult.error;
  const profiles = new Map((profileResult.data || []).map((profile) => [profile.user_id, profile]));
  notifications = notifications.map((item) => ({
    ...item,
    actor_name: profiles.get(item.actor_id)?.is_public ? (profiles.get(item.actor_id)?.display_name || "SpaceOva member") : "A SpaceOva member",
    actor_username: profiles.get(item.actor_id)?.is_public ? profiles.get(item.actor_id)?.username : null
  }));
  renderNotifications();
}


document.querySelectorAll("[data-notification-filter]").forEach((button) => {
  button.addEventListener("click", () => {
    notificationFilter = button.dataset.notificationFilter;
    renderNotifications();
  });
});

$("dashNotificationList").addEventListener("click", async (event) => {
  const link = event.target.closest("[data-open-notification]");
  if (!link) return;
  const item = notifications.find((entry) => entry.id === link.dataset.openNotification);
  if (!item || item.is_read) return;
  event.preventDefault();
  link.setAttribute("aria-busy", "true");
  const { error } = await supabase.from("user_notifications")
    .update({ is_read: true })
    .eq("id", item.id)
    .eq("recipient_id", user.id);
  if (error) {
    announce(error.message || "Could not mark notification as read.", true);
    location.href = link.href;
    return;
  }
  await loadNotifications();
  location.href = link.href;
});

async function migrateLegacyTasks() {
  const migratedKey = "spaceova-dashboard-tasks-migrated-v1";
  if (localStorage.getItem(migratedKey)) return;
  const oldTasks = storage.read(legacyTaskKey, []);
  if (!Array.isArray(oldTasks) || oldTasks.length === 0) {
    localStorage.setItem(migratedKey, "1");
    return;
  }
  const rows = oldTasks
    .filter((task) => task && typeof task.text === "string" && task.text.trim())
    .map((task) => ({
      owner_id: user.id,
      title: task.text.trim().slice(0, 180),
      is_done: Boolean(task.done)
    }));
  if (!rows.length) {
    localStorage.setItem(migratedKey, "1");
    return;
  }
  const { error } = await supabase.from("workspace_tasks").insert(rows);
  if (error) {
    announce("Your earlier device tasks are still here. Cloud migration will retry later.", true);
    return;
  }
  localStorage.setItem(migratedKey, "1");
  recordActivity("Imported your earlier device tasks into your account", "⇧");
}

async function loadDashboardData() {
  const [taskResponse, noteResponse] = await Promise.all([
    supabase.from("workspace_tasks")
      .select("id,title,is_done,created_at")
      .order("created_at", { ascending: false }),
    supabase.from("workspace_notes")
      .select("id", { count: "exact", head: true })
  ]);
  if (taskResponse.error) throw taskResponse.error;
  if (noteResponse.error) throw noteResponse.error;
  tasks = taskResponse.data || [];
  noteCount = noteResponse.count || 0;
  renderTasks();
  renderStats();
}

function connectNotificationRealtime() {
  if (!user) return;
  if (notificationChannel) supabase.removeChannel(notificationChannel);
  notificationChannel = supabase.channel("spaceova-notifications-" + user.id)
    .on("postgres_changes", { event: "INSERT", schema: "public", table: "user_notifications", filter: "recipient_id=eq." + user.id }, () => {
      loadNotifications().then(() => announce("You have a new notification."))
        .catch((error) => announce(error.message || "Could not refresh notifications.", true));
    })
    .on("postgres_changes", { event: "UPDATE", schema: "public", table: "user_notifications", filter: "recipient_id=eq." + user.id }, () => {
      loadNotifications().catch((error) => announce(error.message || "Could not refresh notifications.", true));
    })
    .subscribe();
}

async function initialize() {
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) {
    location.replace("./auth.html");
    return;
  }
  user = data.user;
  const metadata = user.user_metadata || {};
  const displayName = metadata.display_name || metadata.full_name || metadata.name ||
    user.email?.split("@")[0] || "Explorer";
  $("dashName").textContent = displayName;
  sessions = Math.max(0, Number(metadata.spaceova_focus_sessions) || 0);
  $("dashDate").textContent = new Intl.DateTimeFormat(undefined, {
    weekday: "short", month: "short", day: "numeric"
  }).format(new Date());
  await migrateLegacyTasks();
  await loadDashboardData();
  await loadNotifications();
  connectNotificationRealtime();
  announce("Your dashboard is connected. Tasks, notes and notifications sync with your account.");
}

$("dashTaskForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const input = $("dashTaskInput");
  const button = event.currentTarget.querySelector('button[type="submit"]');
  const title = input.value.trim();
  if (!title || !user || busy) return;
  busy = true;
  button.disabled = true;
  try {
    const { error } = await supabase.from("workspace_tasks").insert({
      owner_id: user.id,
      title: title.slice(0, 180)
    });
    if (error) throw error;
    input.value = "";
    await loadDashboardData();
    recordActivity("Added a task: " + title, "＋");
    announce("Task saved to your account.");
  } catch (error) {
    announce(error.message || "Could not save this task.", true);
  } finally {
    busy = false;
    button.disabled = false;
  }
});

$("dashTaskList").addEventListener("change", async (event) => {
  const checkbox = event.target.closest("[data-task]");
  if (!checkbox) return;
  checkbox.disabled = true;
  const task = tasks.find((item) => item.id === checkbox.dataset.task);
  if (!task) return;
  try {
    const { error } = await supabase.from("workspace_tasks")
      .update({ is_done: checkbox.checked, updated_at: new Date().toISOString() })
      .eq("id", task.id);
    if (error) throw error;
    await loadDashboardData();
    if (checkbox.checked) recordActivity("Completed: " + task.title, "✓");
  } catch (error) {
    announce(error.message || "Could not update this task.", true);
    await loadDashboardData();
  }
});

$("dashTaskList").addEventListener("click", async (event) => {
  const button = event.target.closest("[data-delete]");
  if (!button) return;
  button.disabled = true;
  try {
    const task = tasks.find((item) => item.id === button.dataset.delete);
    const { error } = await supabase.from("workspace_tasks").delete().eq("id", button.dataset.delete);
    if (error) throw error;
    await loadDashboardData();
    recordActivity("Removed a task" + (task ? ": " + task.title : ""), "−");
    announce("Task deleted.");
  } catch (error) {
    announce(error.message || "Could not delete this task.", true);
    button.disabled = false;
  }
});

$("dashMarkNotificationsRead").addEventListener("click", async () => {
  const button = $("dashMarkNotificationsRead");
  if (!user || !notifications.some((item) => !item.is_read)) return;
  button.disabled = true;
  try {
    const { error } = await supabase.from("user_notifications")
      .update({ is_read: true })
      .eq("recipient_id", user.id)
      .eq("is_read", false);
    if (error) throw error;
    await loadNotifications();
    announce("All notifications marked as read.");
  } catch (error) {
    announce(error.message || "Could not update notifications.", true);
  } finally {
    button.disabled = false;
  }
});

$("dashClearActivity").addEventListener("click", () => {
  activity = [];
  storage.write(activityKey, activity);
  renderActivity();
});

function drawTimer() {
  $("dashClock").textContent = String(Math.floor(timerRemaining / 60)).padStart(2, "0") +
    ":" + String(timerRemaining % 60).padStart(2, "0");
  $("dashProgress").style.width = ((25 * 60 - timerRemaining) / (25 * 60) * 100) + "%";
}

function stopTimer() {
  if (timerHandle) clearInterval(timerHandle);
  timerHandle = null;
  $("dashStart").textContent = "Resume focus";
}

async function finishFocusSession() {
  const nextCount = sessions + 1;
  const { data, error } = await supabase.auth.updateUser({
    data: { spaceova_focus_sessions: nextCount }
  });
  if (error) {
    announce("Session completed, but the account statistic could not sync.", true);
    return;
  }
  user = data.user;
  sessions = nextCount;
  renderStats();
  recordActivity("Completed a 25-minute focus session", "◷");
  announce("Focus session completed and synced to your account.");
}

$("dashStart").addEventListener("click", () => {
  if (timerHandle) {
    stopTimer();
    $("dashTimerStatus").textContent = "Paused. Take a breath.";
    return;
  }
  if (timerRemaining <= 0) timerRemaining = 25 * 60;
  $("dashStart").textContent = "Pause";
  $("dashTimerStatus").textContent = "Stay with one task. You've got this.";
  timerHandle = setInterval(async () => {
    timerRemaining -= 1;
    drawTimer();
    if (timerRemaining <= 0) {
      stopTimer();
      $("dashTimerStatus").textContent = "Focus session complete. Nice work!";
      await finishFocusSession();
      timerRemaining = 25 * 60;
      drawTimer();
      $("dashStart").textContent = "Start focus";
    }
  }, 1000);
});

$("dashReset").addEventListener("click", () => {
  stopTimer();
  timerRemaining = 25 * 60;
  drawTimer();
  $("dashTimerStatus").textContent = "Timer reset. Ready when you are.";
});

$("dashTheme").addEventListener("click", () => {
  const light = !document.body.classList.contains("light");
  document.body.classList.toggle("light", light);
  try { localStorage.setItem("spaceova-theme", light ? "light" : "dark"); } catch {}
  $("dashThemeLabel").textContent = light ? "Light mode is on" : "Dark mode is on";
  document.dispatchEvent(new CustomEvent("spaceova:preferences-change", {
    detail: { theme: light ? "light" : "dark" }
  }));
  recordActivity("Changed the appearance to " + (light ? "light" : "dark"), "◐");
});

$("dashOpenAI").addEventListener("click", () => {
  const launcher = document.getElementById("soAiLaunch");
  if (launcher) launcher.click();
  else location.href = "./tools.html";
});

renderActivity();
drawTimer();
$("year").textContent = new Date().getFullYear();
initialize().catch((error) => announce(error.message || "Dashboard could not load.", true));
