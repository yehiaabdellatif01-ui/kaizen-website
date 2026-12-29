// Sets a new Kaizen password. The reset email opens this page with
// #access_token=...&type=recovery (or #error=...) added by the login service.
(() => {
  const AUTH = "https://ghykldguchrjkdiwsjjo.supabase.co/auth/v1";
  const KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdoeWtsZGd1Y2hyamtkaXdzampvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODE1MTY3ODQsImV4cCI6MjA5NzA5Mjc4NH0._sBQPSpIddpM3kweS8WpoNoUk8wY4rvBA_Fsa4v26Ac"; // public key, the same one the app ships with

  const params = new URLSearchParams(window.location.hash.slice(1));
  const token = params.get("type") === "recovery" ? params.get("access_token") : null;
  if (window.location.hash) history.replaceState(null, "", window.location.pathname); // keep the token out of the address bar

  const show = (id) => document.querySelectorAll("[data-step]").forEach((el) => { el.hidden = el.dataset.step !== id; });
  const form = document.querySelector("[data-reset-form]");
  const error = document.querySelector("[data-reset-error]");
  const button = form.querySelector("button");
  show(token ? "form" : "expired");

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const password = form.elements.password.value;
    error.textContent = "";
    if (password.length < 6) { error.textContent = "Use at least 6 characters."; return; }
    if (password !== form.elements.repeat.value) { error.textContent = "The two passwords do not match."; return; }
    button.disabled = true;
    button.textContent = "Saving…";
    try {
      const res = await fetch(AUTH + "/user", {
        method: "PUT",
        headers: { apikey: KEY, Authorization: "Bearer " + token, "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (res.ok) { form.reset(); show("done"); return; }
      const data = await res.json().catch(() => ({}));
      if (res.status === 401 || res.status === 403) { show("expired"); return; }
      error.textContent = data.msg || data.message || "That did not work. Please try again.";
    } catch (e) {
      error.textContent = "No connection. Check your internet and try again.";
    }
    button.disabled = false;
    button.textContent = "Save new password";
  });
})();
