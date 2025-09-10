// client/src/components/RoomsList.js
import React, { useEffect, useState } from "react";
import ChatRoom from "./ChatRoom";

export default function RoomsList({ user }) {
  const [rooms, setRooms] = useState([]);
  const [selectedRoom, setSelectedRoom] = useState(null);

  // Fetch all rooms from backend
  useEffect(() => {
    async function fetchRooms() {
      try {
        const res = await fetch("http://localhost:5000/api/rooms", {
          credentials: "include",
        });
        const data = await res.json();
        setRooms(data || []);
      } catch (err) {
        console.error("Error fetching rooms:", err);
      }
    }
    fetchRooms();
  }, []);

  // If a room is selected, show ChatRoom component
  if (selectedRoom) {
    return <ChatRoom room={selectedRoom} user={user} />;
  }

  return (
    <div style={{ padding: 20, maxWidth: 600, margin: "20px auto" }}>
      <h3>Select a Room</h3>
      <ul style={{ listStyle: "none", padding: 0 }}>
        {rooms.map((room) => (
          <li
            key={room._id}
            style={{
              display: "flex",
              justifyContent: "space-between",
              padding: 8,
              borderBottom: "1px solid #ccc",
              alignItems: "center",
            }}
          >
            <span>{room.name}</span>
            <button onClick={() => setSelectedRoom(room)}>Join</button>
          </li>
        ))}
      </ul>
      {rooms.length === 0 && <p>No rooms available</p>}
    </div>
  );
}
