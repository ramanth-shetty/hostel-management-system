// ---------------------------------------------------------------------------
// Generic, reusable UI helpers (no hostel rules, API calls, or app state).
// Provides DOM shortcuts, button loading states, inline/field error display,
// toast notifications, currency/date formatters, and HTML escaping.
// ---------------------------------------------------------------------------

export const $ = (id) => document.getElementById(id);

export function setButtonLoading(button, loading, label) {
  if (loading) {
    button.dataset.original = button.innerHTML;
    button.disabled = true;
    button.innerHTML = `<i class="fa-solid fa-circle-notch fa-spin"></i> ${escapeHtml(label)}`;
  } else {
    button.disabled = false;
    if (button.dataset.original) button.innerHTML = button.dataset.original;
  }
}

export function setInlineError(id, message) {
  const element = $(id);
  element.textContent = message;
  element.classList.toggle("hidden", !message);
}

export function renderFieldErrors(errors) {
  Object.entries(errors || {}).forEach(([field, message]) => {
    const input = $(field);
    const error = document.querySelector(`[data-error-for="${field}"]`);
    if (input)
      input.classList.add("border-rose-500", "ring-1", "ring-rose-200");
    if (error) {
      error.textContent = message;
      error.classList.remove("hidden");
    }
  });
}

export function clearFieldError(field) {
  const input = $(field);
  const error = document.querySelector(`[data-error-for="${field}"]`);
  if (input)
    input.classList.remove("border-rose-500", "ring-1", "ring-rose-200");
  if (error) {
    error.textContent = "";
    error.classList.add("hidden");
  }
}

export function clearFieldErrors() {
  document
    .querySelectorAll("[data-error-for]")
    .forEach((error) => clearFieldError(error.dataset.errorFor));
}

export function showToast(message, type = "success") {
  const toast = document.createElement("div");
  toast.className = `pointer-events-auto flex items-start gap-3 rounded-lg border bg-white px-4 py-3 shadow-lg ${type === "error" ? "border-rose-200 text-rose-800" : "border-emerald-200 text-emerald-800"}`;
  toast.innerHTML = `<i class="fa-solid ${type === "error" ? "fa-circle-exclamation" : "fa-circle-check"} mt-0.5"></i><span class="text-sm font-medium">${escapeHtml(message)}</span>`;
  $("toast-container").appendChild(toast);
  setTimeout(() => toast.remove(), 4500);
}

export function formatCurrency(value) {
  return `₹${Number(value || 0).toFixed(2)}`;
}

export function formatDateTime(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? String(value ?? "")
    : date.toLocaleString();
}

export function escapeHtml(value) {
  return String(value ?? "").replace(
    /[&<>"']/g,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;",
      })[character],
  );
}
