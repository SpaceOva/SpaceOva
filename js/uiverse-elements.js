// SpaceOva Uiverse integrations. Theme persistence is handled by the existing preferences system.
const feedbackForm = document.querySelector("#soFeedbackForm");
const feedbackStatus = document.querySelector("#soFeedbackStatus");
feedbackForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  const selected = feedbackForm.querySelector('input[name="site-rating"]:checked');
  if (!selected) { feedbackStatus.textContent = "Please choose a rating first."; return; }
  const labels = {1:"Very bad",2:"Bad",3:"Okay",4:"Good",5:"Excellent"};
  const comment = document.querySelector("#soFeedbackComment")?.value.trim() || "No additional comment.";
  const subject = encodeURIComponent("SpaceOva website feedback — " + labels[selected.value]);
  const body = encodeURIComponent("Rating: " + labels[selected.value] + " (" + selected.value + "/5)\n\nComment: " + comment);
  feedbackStatus.textContent = "Your email app will open so you can send the feedback.";
  window.location.href = "mailto:" + String.fromCharCode(69,110,103,46,97,98,97,110,46,97,46,109) + "@" + String.fromCharCode(103,109,97,105,108,46,99,111,109) + "?subject=" + subject + "&body=" + body;
});


// Uiverse clock card: show the visitor's real local time and date.
const liveTime = document.querySelector("#soLiveTime");
const livePeriod = document.querySelector("#soLivePeriod");
const liveDate = document.querySelector("#soLiveDate");
if (liveTime && livePeriod && liveDate) {
  const timeFormatter = new Intl.DateTimeFormat(undefined, {
    hour: "2-digit", minute: "2-digit", hour12: true
  });
  const dateFormatter = new Intl.DateTimeFormat(undefined, {
    weekday: "long", month: "long", day: "numeric"
  });
  const updateLocalClock = () => {
    const now = new Date();
    const parts = timeFormatter.formatToParts(now);
    liveTime.textContent = parts
      .filter(part => part.type === "hour" || part.type === "minute" || part.type === "literal")
      .map(part => part.value).join("").trim();
    livePeriod.textContent = parts.find(part => part.type === "dayPeriod")?.value || "";
    liveDate.textContent = dateFormatter.format(now);
  };
  updateLocalClock();
  window.setInterval(updateLocalClock, 15000);
}


// Uiverse loader: reveal the page as soon as the document is ready.
const pageLoader = document.querySelector("#soPageLoader");
if (pageLoader) {
  const hidePageLoader = () => {
    pageLoader.classList.add("is-hidden");
    window.setTimeout(() => pageLoader.remove(), 450);
  };
  if (document.readyState === "complete" || document.readyState === "interactive") {
    window.requestAnimationFrame(hidePageLoader);
  } else {
    document.addEventListener("DOMContentLoaded", hidePageLoader, { once: true });
  }
}

// Keep the breadcrumb's current item in sync with the visible portfolio section.
const breadcrumbCurrent = document.querySelector("#soBreadcrumbCurrent");
const breadcrumbSections = [...document.querySelectorAll(".so-home-main > section[id]")];
if (breadcrumbCurrent && "IntersectionObserver" in window) {
  const breadcrumbNames = {
    home: "Home", about: "About", stack: "Tech Stack",
    achievements: "Achievements", projects: "Projects",
    "site-feedback": "Feedback", contact: "Contact"
  };
  const breadcrumbObserver = new IntersectionObserver(entries => {
    const visible = entries.filter(entry => entry.isIntersecting)
      .sort((a,b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (visible) breadcrumbCurrent.textContent = breadcrumbNames[visible.target.id] || "Home";
  }, { rootMargin: "-25% 0px -60% 0px", threshold: [0, .15, .35, .6] });
  breadcrumbSections.forEach(section => breadcrumbObserver.observe(section));
}
