// client/src/api.js
const API_BASE =
  (process.env.REACT_APP_API_URL || "http://localhost:5000") + "/api";

async function request(path, method = "GET", body = null) {
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    credentials: "include",
    body: body ? JSON.stringify(body) : undefined,
  });

  // handle errors
  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(errorText || res.statusText);
  }

  const text = await res.text();
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

// --- Auth ---
export const register = (username, password) =>
  request("/auth/register", "POST", { username, password });

export const login = (username, password) =>
  request("/auth/login", "POST", { username, password });

export const logout = () => request("/auth/logout", "POST");

export const me = () => request("/users/me");

// --- Rooms ---
export const listRooms = () => request("/rooms");

export const createRoom = (name) => request("/rooms", "POST", { name });

export const roomMessages = (roomId) =>
  request(`/rooms/${roomId}/messages`);
