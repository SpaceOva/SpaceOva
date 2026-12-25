// SpaceOva portfolio interactions. Third-party services load only when needed.
const EMAIL_USER_CODES = [69, 110, 103, 46, 97, 98, 97, 110, 46, 97, 46, 109];
const EMAIL_DOMAIN_CODES = [103, 109, 97, 105, 108, 46, 99, 111, 109];

function buildEmailOnDemand() {
  return String.fromCharCode(...EMAIL_USER_CODES) +
    "@" +
    String.fromCharCode(...EMAIL_DOMAIN_CODES);
}

let supabasePromise;
function getSupabaseClient() {
  if (!supabasePromise) {
    supabasePromise = import("./supabase-client.js")
      .then((module) => module.supabase);
  }
  return supabasePromise;
}

function trackEvent(eventName) {
  if (typeof window.goatcounter?.count !== "function") return;
  window.goatcounter.count({
    path: eventName,
    title: eventName,
    event: true,
    no_session: true
  });
}

const toast = document.querySelector("#so-global-toast");
let toastTimer = 0;

function notify(message) {
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2600);
}

async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const field = document.createElement("textarea");
  field.value = text;
  field.setAttribute("readonly", "");
  field.style.position = "fixed";
  field.style.opacity = "0";
  field.style.pointerEvents = "none";
  document.body.append(field);
  field.select();
  const copied = document.execCommand("copy");
  field.remove();
  if (!copied) throw new Error("Clipboard copy failed");
}

document.querySelectorAll("[data-email-open]").forEach((button) => {
  button.addEventListener("click", () => {
    window.location.href = "mailto:" + buildEmailOnDemand();
  });
});

document.querySelector("[data-copy-email]")?.addEventListener("click", async () => {
  try {
    await copyText(buildEmailOnDemand());
    trackEvent("copy-email");
    notify("Email address copied.");
  } catch (error) {
    console.error("SpaceOva email copy:", error);
    notify("Copy failed. Please reveal the address instead.");
  }
});

document.querySelector("[data-reveal-email]")?.addEventListener("click", () => {
  const output = document.querySelector("#so-email-output");
  if (!output) return;
  const email = buildEmailOnDemand();
  const link = document.createElement("a");
  link.href = "mailto:" + email;
  link.textContent = email;
  link.className = "so-email-revealed";
  output.replaceChildren(link);
  trackEvent("email-revealed");
});

const waitlistDialog = document.querySelector("#so-waitlist-modal");
const waitlistForm = document.querySelector("#so-waitlist-form");
const waitlistMessage = document.querySelector("#so-waitlist-message");
const waitlistSubmit = document.querySelector("#so-waitlist-submit");
const waitlistName = document.querySelector("#so-waitlist-name");
const turnstileContainer = document.querySelector("#so-turnstile-widget");
const turnstileSiteKey = waitlistForm?.dataset.turnstileSitekey?.trim() ?? "";
let formOpenedAt = 0;
let dialogOpener = null;
let turnstileToken = "";
let turnstileWidgetId = null;
let turnstileLoadPromise = null;

function loadTurnstile() {
  if (!turnstileSiteKey || !turnstileContainer) return Promise.resolve(false);
  if (window.turnstile) return Promise.resolve(true);
  if (!turnstileLoadPromise) {
    turnstileLoadPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      script.defer = true;
      script.onload = () => resolve(Boolean(window.turnstile));
      script.onerror = () => reject(new Error("Security verification could not load."));
      document.head.append(script);
    });
  }
  return turnstileLoadPromise;
}

async function prepareTurnstile() {
  if (!turnstileSiteKey || !turnstileContainer || turnstileWidgetId !== null) return;
  try {
    const loaded = await loadTurnstile();
    if (!loaded || !waitlistDialog?.open || turnstileWidgetId !== null) return;
    turnstileWidgetId = window.turnstile.render(turnstileContainer, {
      sitekey: turnstileSiteKey,
      action: "waitlist",
      callback: (token) => { turnstileToken = token; },
      "expired-callback": () => { turnstileToken = ""; },
      "error-callback": () => { turnstileToken = ""; }
    });
  } catch (error) {
    console.error("SpaceOva Turnstile:", error);
    waitlistMessage.textContent = "Security verification could not load. Please try again.";
  }
}

document.querySelectorAll("[data-open-waitlist]").forEach((button) => {
  button.addEventListener("click", () => {
    if (!waitlistDialog || waitlistDialog.open) return;
    dialogOpener = button;
    formOpenedAt = Date.now();
    turnstileToken = "";
    waitlistMessage.textContent = "";
    waitlistDialog.showModal();
    waitlistName?.focus();
    trackEvent("waitlist-open");
    void prepareTurnstile();
  });
});

document.querySelectorAll("[data-close-waitlist]").forEach((button) => {
  button.addEventListener("click", () => waitlistDialog?.close());
});

// Native <dialog>.showModal() provides Escape handling and the focus trap.
waitlistDialog?.addEventListener("close", () => {
  if (dialogOpener?.isConnected) dialogOpener.focus();
  dialogOpener = null;
  turnstileToken = "";
  if (turnstileWidgetId !== null && window.turnstile) {
    window.turnstile.reset(turnstileWidgetId);
  }
});

waitlistDialog?.addEventListener("click", (event) => {
  if (event.target === waitlistDialog) waitlistDialog.close();
});

waitlistForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!waitlistForm.reportValidity()) return;

  const data = new FormData(waitlistForm);
  const honeypot = String(data.get("website") || "").trim();
  const name = String(data.get("name") || "").trim();
  const email = String(data.get("email") || "").trim().toLowerCase();
  const consent = data.get("consent") === "on";

  if (honeypot) {
    waitlistMessage.textContent = "Thanks. Your request has been received.";
    return;
  }

  if (
    !consent ||
    name.length < 1 ||
    name.length > 80 ||
    email.length > 254 ||
    Date.now() - formOpenedAt < 1200
  ) {
    waitlistMessage.textContent = "Please check your details and try again.";
    return;
  }

  if (turnstileSiteKey && !turnstileToken) {
    waitlistMessage.textContent = "Please complete the security check.";
    return;
  }

  waitlistSubmit.disabled = true;
  waitlistSubmit.textContent = "Submitting...";
  waitlistMessage.textContent = "";

  try {
    const supabase = await getSupabaseClient();
    const { data: result, error } = await supabase.functions.invoke(
      "waitlist-submit",
      {
        body: {
          name,
          email,
          website: honeypot,
          elapsedMs: Date.now() - formOpenedAt,
          turnstileToken
        }
      }
    );

    if (error) {
      let message = error.message || "Submission failed.";
      try {
        const response = error.context;
        if (response && typeof response.json === "function") {
          const payload = await response.json();
          if (payload?.error) message = payload.error;
        }
      } catch { /* Keep the SDK error message. */ }
      throw new Error(message);
    }
    if (result?.error) throw new Error(result.error);

    waitlistMessage.textContent = "You're on the list. Thanks for joining SpaceOva!";
    trackEvent("waitlist-success");
    waitlistForm.reset();
    turnstileToken = "";
    if (turnstileWidgetId !== null && window.turnstile) {
      window.turnstile.reset(turnstileWidgetId);
    }
    notify("You're on the SpaceOva waitlist.");
    window.setTimeout(() => waitlistDialog?.close(), 1900);
  } catch (error) {
    console.error("SpaceOva waitlist submission:", error);
    waitlistMessage.textContent = error instanceof Error
      ? error.message
      : "We couldn't submit your request. Please try again shortly.";
  } finally {
    waitlistSubmit.disabled = false;
    waitlistSubmit.textContent = "Join the Waitlist";
  }
});

const navLinks = [...document.querySelectorAll(".so-main-nav a[href^='#']")];
const navTargets = navLinks.map((link) => document.querySelector(link.getAttribute("href"))).filter(Boolean);
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if ("IntersectionObserver" in window && navLinks.length && navTargets.length) {
  const activeObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((link) => {
        if (link.getAttribute("href") === "#" + entry.target.id) {
          link.setAttribute("aria-current", "location");
        } else {
          link.removeAttribute("aria-current");
        }
      });
    });
  }, { rootMargin: "-35% 0px -55% 0px", threshold: 0 });
  navTargets.forEach((target) => activeObserver.observe(target));
}

const revealElements = document.querySelectorAll(".so-reveal");
if (reducedMotion || !("IntersectionObserver" in window)) {
  revealElements.forEach((element) => element.classList.add("is-visible"));
} else {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });
  revealElements.forEach((element) => revealObserver.observe(element));
}

// Subtle pointer spotlight: one paint-synchronized update at most per frame.
const canUseSpotlight =
  window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
  !reducedMotion;

if (canUseSpotlight) {
  let framePending = false;
  let pointerX = 0;
  let pointerY = 0;

  window.addEventListener("pointermove", (event) => {
    pointerX = event.clientX;
    pointerY = event.clientY;
    if (framePending) return;

    framePending = true;
    window.requestAnimationFrame(() => {
      document.documentElement.style.setProperty("--spot-x", pointerX + "px");
      document.documentElement.style.setProperty("--spot-y", pointerY + "px");
      framePending = false;
    });
  }, { passive: true });
}


// SpaceOva progressive interactions: reading progress, subtle parallax, swipe-ready cards and back-to-top.
(() => {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Reading progress is generated once and updates in a single animation frame.
  if (!document.querySelector(".so-reading-progress")) {
    const progress = document.createElement("div");
    progress.className = "so-reading-progress";
    progress.setAttribute("role", "progressbar");
    progress.setAttribute("aria-label", "Page reading progress");
    progress.setAttribute("aria-valuemin", "0");
    progress.setAttribute("aria-valuemax", "100");
    progress.setAttribute("aria-valuenow", "0");
    progress.innerHTML = "<span></span>";
    document.body.prepend(progress);
    const fill = progress.firstElementChild;
    let queued = false;
    const update = () => {
      queued = false;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const value = max > 0 ? Math.min(100, Math.max(0, window.scrollY / max * 100)) : 0;
      fill.style.transform = "scaleX(" + value / 100 + ")";
      progress.setAttribute("aria-valuenow", String(Math.round(value)));
    };
    window.addEventListener("scroll", () => {
      if (!queued) { queued = true; window.requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    update();
  }

  // Gentle scroll parallax on the hero frame only; never runs with reduced motion.
  const hero = document.querySelector(".so-home-frame");
  if (hero && !reducedMotion) {
    let queued = false;
    const updateParallax = () => {
      queued = false;
      const rect = hero.getBoundingClientRect();
      if (rect.bottom > 0 && rect.top < window.innerHeight) {
        const shift = Math.max(-24, Math.min(24, -rect.top * 0.035));
        hero.style.setProperty("--so-parallax-y", shift + "px");
      }
    };
    window.addEventListener("scroll", () => {
      if (!queued) { queued = true; window.requestAnimationFrame(updateParallax); }
    }, { passive: true });
    updateParallax();
  }

  // Keep cards as a grid until there are multiple real cards; then enable touch swipe on phones.
  document.querySelectorAll(".so-project-grid").forEach((grid) => {
    if (grid.children.length > 1) {
      grid.classList.add("so-swipe-ready");
      grid.setAttribute("aria-label", "Swipeable project cards");
    }
  });

  // A compact back-to-top control is created only if the page has no existing one.
  if (!document.querySelector("[data-so-back-to-top]")) {
    const top = document.createElement("button");
    top.type = "button";
    top.className = "so-back-to-top";
    top.setAttribute("data-so-back-to-top", "");
    top.setAttribute("aria-label", "Back to top");
    top.title = "Back to top";
    top.textContent = "↑";
    top.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" }));
    document.body.append(top);
    const sync = () => top.classList.toggle("is-visible", window.scrollY > 360);
    window.addEventListener("scroll", sync, { passive: true });
    sync();
  }

  // Existing title attributes provide lightweight native tooltips; ensure icon-only controls have labels.
  document.querySelectorAll(".so-home-page button[title], .so-home-page a[title]").forEach((el) => {
    if (!el.getAttribute("aria-label") && !el.textContent.trim()) el.setAttribute("aria-label", el.title);
  });
})();
