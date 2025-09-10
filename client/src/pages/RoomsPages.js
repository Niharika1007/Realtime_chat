// client/src/pages/RoomsPage.js
import { useEffect, useState } from "react";
import { listRooms, createRoom } from "../api";

export default function RoomsPage({ onEnterRoom }) {
  const [rooms, setRooms] = useState([]);
  const [newRoom, setNewRoom] = useState("");

  async function loadRooms() {
    setRooms(await listRooms());
  }

  async function handleCreate(e) {
    e.preventDefault();
    if (!newRoom.trim()) return;
    await createRoom(newRoom);
    setNewRoom("");
    loadRooms();
  }

  useEffect(() => {
    loadRooms();
  }, []);

  return (
    <div style={{ maxWidth: 400, margin: "20px auto" }}>
      <h2>Rooms</h2>
      <form onSubmit={handleCreate}>
        <input
          value={newRoom}
          onChange={(e) => setNewRoom(e.target.value)}
          placeholder="New room"
        />
        <button type="submit">Create</button>
      </form>
      <ul>
        {rooms.map((r) => (
          <li key={r._id}>
            <button onClick={() => onEnterRoom(r)}>{r.name}</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
