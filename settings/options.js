var browser = browser || chrome;

const elements = {
  form: document.querySelector("form"),
  embedLink: document.querySelector("#embedLink"),
  showButtons: document.querySelector("#LinkButton"),
  alert: document.getElementById("alert")
};

let alertTimeout;

function showSavedMessage() {
  elements.alert.style.visibility = "visible";
  clearTimeout(alertTimeout);
  alertTimeout = setTimeout(() => {
    elements.alert.style.visibility = "hidden";
  }, 2000);
}

async function saveOptions(e) {
  if (e) e.preventDefault();

  // Clean input: lowercase, trim spaces, and strip protocol or ".com" if typed
  const cleanDomain = elements.embedLink.value
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/\.com\/?$/, "") || "vxtwitter";

  elements.embedLink.value = cleanDomain;

  await browser.storage.sync.set({
    embedLink: cleanDomain,
    showButtons: elements.showButtons.checked,
  });
  showSavedMessage();
}

async function restoreOptions() {
  try {
    elements.alert.style.visibility = "hidden";
    const res = await browser.storage.sync.get(["embedLink", "showButtons"]);
    elements.embedLink.value = res.embedLink || "vxtwitter";
    elements.showButtons.checked = Boolean(res.showButtons);
    document.getElementById("version").textContent = `v${browser.runtime.getManifest().version}`;
  } catch (error) {
    console.error("Failed to restore options:", error);
  }
}

document.addEventListener("DOMContentLoaded", restoreOptions);
elements.form.addEventListener("submit", saveOptions);
// Optional: Auto-save whenever any input changes
elements.form.addEventListener("change", saveOptions);
