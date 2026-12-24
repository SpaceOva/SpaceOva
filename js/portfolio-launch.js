import { supabase } from "./supabase-client.js";

const EMAIL_USER = "Eng.aban.a.m";
const EMAIL_DOMAIN = "gmail.com";
const emailAddress = EMAIL_USER + "@" + EMAIL_DOMAIN;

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
    window.location.href = "mailto:" + emailAddress;
  });
});

document.querySelector("[data-copy-email]")?.addEventListener("click", async () => {
  try {
    await copyText(emailAddress);
    notify("Email address copied.");
  } catch (error) {
    console.error("SpaceOva email copy:", error);
    notify("Copy failed. Please reveal the address instead.");
  }
});

document.querySelector("[data-reveal-email]")?.addEventListener("click", () => {
  const output = document.querySelector("#so-email-output");
  if (!output) return;
  const link = document.createElement("a");
  link.href = "mailto:" + emailAddress;
  link.textContent = emailAddress;
  link.className = "so-email-revealed";
  output.replaceChildren(link);
});

const waitlistDialog = document.querySelector("#so-waitlist-modal");
const waitlistForm = document.querySelector("#so-waitlist-form");
const waitlistMessage = document.querySelector("#so-waitlist-message");
const waitlistSubmit = document.querySelector("#so-waitlist-submit");
let formOpenedAt = 0;

document.querySelectorAll("[data-open-waitlist]").forEach((button) => {
  button.addEventListener("click", () => {
    if (!waitlistDialog?.open) {
      formOpenedAt = Date.now();
      waitlistDialog?.showModal();
      window.setTimeout(() => document.querySelector("#so-waitlist-name")?.focus(), 60);
    }
  });
});

document.querySelectorAll("[data-close-waitlist]").forEach((button) => {
  button.addEventListener("click", () => waitlistDialog?.close());
});

waitlistDialog?.addEventListener("click", (event) => {
  if (event.target === waitlistDialog) waitlistDialog.close();
});

waitlistForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!waitlistForm.reportValidity()) return;

  const data = new FormData(waitlistForm);
  const honeypot = String(data.get("website") || "").trim();

  // Silently accept automated honeypot submissions without storing them.
  if (honeypot) {
    waitlistMessage.textContent = "Thanks. Your request has been received.";
    return;
  }

  if (Date.now() - formOpenedAt < 1400) {
    waitlistMessage.textContent = "Please take a moment to review the form.";
    return;
  }

  const name = String(data.get("name") || "").trim();
  const email = String(data.get("email") || "").trim().toLowerCase();
  const consent = data.get("consent") === "on";

  if (!consent || name.length < 1 || name.length > 80 || email.length > 254) {
    waitlistMessage.textContent = "Please check your details and consent.";
    return;
  }

  waitlistSubmit.disabled = true;
  waitlistSubmit.textContent = "Submitting...";
  waitlistMessage.textContent = "";

  try {
    const { error } = await supabase
      .from("spaceova_waitlist")
      .insert([{ name, email }]);

    if (error?.code === "23505") {
      waitlistMessage.textContent = "This email is already on the waitlist.";
      return;
    }
    if (error) throw error;

    waitlistMessage.textContent = "You're on the list. Thanks for joining SpaceOva!";
    waitlistForm.reset();
    notify("You're on the SpaceOva waitlist.");
    window.setTimeout(() => waitlistDialog?.close(), 1900);
  } catch (error) {
    console.error("SpaceOva waitlist submission:", error);
    waitlistMessage.textContent = "We couldn't submit your request. Please try again shortly.";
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
