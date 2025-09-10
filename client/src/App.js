// client/src/App.js
import React, { useEffect, useState } from "react";
import {
  register,
  login,
  logout,
  me,
  listRooms,
  createRoom,
} from "./api"; 
import ChatRoom from "./components/ChatRoom";

function App() {
  const [user, setUser] = useState(null);
  const [rooms, setRooms] = useState([]);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [newRoomName, setNewRoomName] = useState("");
  const [loading, setLoading] = useState(false);

  // ---------------- Load user & rooms on mount ----------------
  useEffect(() => {
    refreshUser();
    loadRooms();
  }, []);

  const refreshUser = async () => {
    try {
      const u = await me();
      setUser(u);
    } catch {
      setUser(null);
    }
  };

  const loadRooms = async () => {
    try {
      const rs = await listRooms();
      setRooms(rs || []);
    } catch {
      setRooms([]);
    }
  };

  // ---------------- Auth Handlers ----------------
  const handleRegister = async (e) => {
    e.preventDefault();
    const username = e.target.username.value.trim();
    const password = e.target.password.value.trim();
    if (!username || !password) return alert("Enter username and password");

    setLoading(true);
    try {
      await register(username, password);
      await refreshUser();
      await loadRooms();
    } catch (err) {
      alert(err.message || "Register failed");
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    const username = e.target.username.value.trim();
    const password = e.target.password.value.trim();
    if (!username || !password) return alert("Enter username and password");

    setLoading(true);
    try {
      await login(username, password);
      await refreshUser();
      await loadRooms();
    } catch (err) {
      alert(err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    setUser(null);
    setSelectedRoom(null);
  };

  // ---------------- Room Handlers ----------------
  const handleCreateRoom = async (e) => {
    e.preventDefault();
    if (!newRoomName.trim()) return;
    try {
      await createRoom(newRoomName.trim());
      setNewRoomName("");
      await loadRooms();
    } catch (err) {
      alert(err.message || "Could not create room");
    }
  };

  return (
    <div style={{ maxWidth: 900, margin: "20px auto", padding: 12 }}>
      <h2>Realtime Chat App</h2>

      {/* --- Authentication --- */}
      <div>
        {user ? (
          <div>
            <strong>Logged in:</strong> {user.username}{" "}
            <button onClick={handleLogout}>Logout</button>
          </div>
        ) : (
          <div style={{ display: "flex", gap: 24 }}>
            <form onSubmit={handleRegister}>
              <h4>Register</h4>
              <input name="username" placeholder="username" required />
              <input name="password" placeholder="password" type="password" required />
              <div>
                <button type="submit" disabled={loading}>
                  {loading ? "Loading..." : "Register"}
                </button>
              </div>
            </form>

            <form onSubmit={handleLogin}>
              <h4>Login</h4>
              <input name="username" placeholder="username" required />
              <input name="password" placeholder="password" type="password" required />
              <div>
                <button type="submit" disabled={loading}>
                  {loading ? "Loading..." : "Login"}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>

      <hr />

      {/* --- Rooms Section --- */}
      {user && (
        <div>
          <h3>Rooms</h3>
          <form onSubmit={handleCreateRoom} style={{ marginBottom: 8 }}>
            <input
              value={newRoomName}
              onChange={(e) => setNewRoomName(e.target.value)}
              placeholder="New room name"
              required
            />
            <button type="submit">Create Room</button>
          </form>

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {rooms.map((r) => (
              <button
                key={r._id}
                onClick={() => setSelectedRoom(r)}
                style={{
                  padding: "6px 12px",
                  cursor: "pointer",
                  backgroundColor: selectedRoom?._id === r._id ? "#4caf50" : "#eee",
                  color: selectedRoom?._id === r._id ? "#fff" : "#000",
                  border: "none",
                  borderRadius: 4,
                }}
              >
                {r.name}
              </button>
            ))}
          </div>
        </div>
      )}

      <hr />

      {/* --- Chat Section --- */}
      <div>
        {selectedRoom ? (
          <ChatRoom room={selectedRoom} user={user} />
        ) : (
          <div>{user ? "Select a room to start chatting" : "Login first"}</div>
        )}
      </div>
    </div>
  );
}

export default App;
