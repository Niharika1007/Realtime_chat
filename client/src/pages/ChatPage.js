// client/src/pages/ChatPage.js
import { useEffect, useState } from "react";
import { roomMessages } from "../api";
import { io } from "socket.io-client";

export default function ChatPage({ room, user, onLeave }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    async function load() {
      const msgs = await roomMessages(room._id);
      setMessages(msgs);
    }
    load();

    const s = io("http://localhost:5000", { withCredentials: true });
    s.emit("joinRoom", { roomId: room._id });

    s.on("message", (msg) => {
      setMessages((m) => [...m, msg]);
    });

    setSocket(s);
    return () => s.disconnect();
  }, [room._id]);

  function sendMessage(e) {
    e.preventDefault();
    if (!text.trim()) return;
    socket.emit("message", { roomId: room._id, text });
    setText("");
  }

  return (
    <div style={{ maxWidth: 500, margin: "20px auto" }}>
      <h2>Room: {room.name}</h2>
      <button onClick={onLeave}>Leave</button>
      <div
        style={{
          border: "1px solid #ccc",
          padding: 10,
          height: 300,
          overflowY: "auto",
          marginTop: 10,
        }}
      >
        {messages.map((m, i) => (
          <div key={i}>
            <b>{m.user?.username || "Anon"}:</b> {m.text}
          </div>
        ))}
      </div>
      <form onSubmit={sendMessage} style={{ marginTop: 10 }}>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type message"
        />
        <button type="submit">Send</button>
      </form>
    </div>
  );
}
