/* Errors carry a code the page can translate: "offline" (no server), "busy" (429) or "server". */
async function call(url, options) {
  let r;
  try { r = await fetch(url, options); } catch (e) { throw Object.assign(new Error("offline"), { aborted: e.name === "AbortError" }); }
  if (r.ok) return r.json();
  // The dev proxy and the host both answer 5xx when the API itself is down.
  throw new Error(r.status === 429 ? "busy" : r.status >= 502 ? "offline" : "server");
}
export const get = (url, signal) => call(url, { signal });
export const post = (url, body, signal) => call(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal });
