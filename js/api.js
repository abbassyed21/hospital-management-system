/* =========================================================================
   API CLIENT — talks to the Pulse backend (server/), handles the session
   token, and exposes HMS.api.* for every module page to call.
   ========================================================================= */

window.HMS = window.HMS || {};

// Change this if your backend runs somewhere other than localhost:4000.
HMS.API_BASE = "http://localhost:4000/api";

HMS.session = {
  get token() { return sessionStorage.getItem("hms_token"); },
  get user() {
    try { return JSON.parse(sessionStorage.getItem("hms_user")); }
    catch (e) { return null; }
  },
  get permissions() {
    try { return JSON.parse(sessionStorage.getItem("hms_permissions")) || {}; }
    catch (e) { return {}; }
  },
  set(token, user, permissions) {
    sessionStorage.setItem("hms_token", token);
    sessionStorage.setItem("hms_user", JSON.stringify(user));
    sessionStorage.setItem("hms_permissions", JSON.stringify(permissions));
  },
  clear() {
    sessionStorage.removeItem("hms_token");
    sessionStorage.removeItem("hms_user");
    sessionStorage.removeItem("hms_permissions");
  },
};

// True if the current role can do `action` ("read"/"create"/"update"/"delete")
// on `moduleKey" (e.g. "patients", "bills", "labReports").
HMS.can = function (moduleKey, action) {
  const allowed = HMS.session.permissions[moduleKey];
  return !!(allowed && allowed.includes(action));
};

async function request(method, path, body) {
  const headers = { "Content-Type": "application/json" };
  if (HMS.session.token) headers.Authorization = "Bearer " + HMS.session.token;

  let res;
  try {
    res = await fetch(HMS.API_BASE + path, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (networkErr) {
    throw new Error("Can't reach the server — is the backend running on " + HMS.API_BASE + "?");
  }

  if (res.status === 401) {
    HMS.session.clear();
    window.location.href = "index.html";
    throw new Error("Session expired");
  }

  let data = null;
  try { data = await res.json(); } catch (e) { /* empty body is fine */ }

  if (!res.ok) throw new Error((data && data.error) || `Request failed (${res.status})`);
  return data;
}

HMS.api = {
  login: (username, password) => request("POST", "/auth/login", { username, password }),
  me: () => request("GET", "/auth/me"),
  list: (moduleKey) => request("GET", `/${moduleKey}`),
  create: (moduleKey, data) => request("POST", `/${moduleKey}`, data),
  update: (moduleKey, id, data) => request("PUT", `/${moduleKey}/${encodeURIComponent(id)}`, data),
  remove: (moduleKey, id) => request("DELETE", `/${moduleKey}/${encodeURIComponent(id)}`),
};
