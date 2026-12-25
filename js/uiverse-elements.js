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
