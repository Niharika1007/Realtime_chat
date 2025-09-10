// client/src/components/ChatRoom.js
import React, { useEffect, useState, useRef } from "react";
import socket from "../socket";
import { roomMessages } from "../api";

export default function ChatRoom({ room, user }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const logRef = useRef(null);

  // ---------------- Load message history ----------------
  useEffect(() => {
    let mounted = true;

    async function loadHistory() {
      try {
        const hist = await roomMessages(room._id);
        if (mounted) setMessages(hist || []);
        scrollToBottom();
      } catch (e) {
        console.error("Error loading history:", e);
      }
    }

    loadHistory();

    return () => {
      mounted = false;
    };
  }, [room._id]);

  // ---------------- Socket connection ----------------
  useEffect(() => {
    if (!socket.connected) socket.connect();
    socket.emit("room:join", { roomId: room._id });

    // Listen for room history updates (from server)
    socket.on("room:history", (msgs) => {
      setMessages(msgs || []);
      scrollToBottom();
    });

    // Listen for new chat messages
    socket.on("chat:new", (m) => {
      setMessages((prev) => [...prev, m]);
      scrollToBottom();
    });

    // Cleanup on unmount
    return () => {
      socket.emit("room:leave", { roomId: room._id });
      socket.off("room:history");
      socket.off("chat:new");
    };
  }, [room._id]);

  // ---------------- Send message ----------------
  const send = () => {
    if (!text.trim()) return;

    const payload = {
      roomId: room._id,
      text,
      username: user?.username || "Guest",
    };

    socket.emit("chat:send", payload);
    setText(""); // clear input
  };

  // ---------------- Auto-scroll to bottom ----------------
  const scrollToBottom = () => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  };

  return (
    <div style={{ maxWidth: 600, margin: "20px auto", padding: 10 }}>
      <h4>{room.name}</h4>
      <div
        ref={logRef}
        style={{
          border: "1px solid #ccc",
          minHeight: 240,
          maxHeight: 360,
          overflowY: "auto",
          padding: 8,
        }}
      >
        {messages.map((m, i) => {
          const sender = m.user?.username || m.usernameSnapshot || "Guest";
          const isOwnMessage = sender === user?.username;
          return (
            <div
              key={m._id || i}
              style={{
                marginBottom: 6,
                color: isOwnMessage ? "blue" : "black",
                wordBreak: "break-word",
              }}
            >
              <b>{sender}:</b> {m.content || m.text}
            </div>
          );
        })}
      </div>

      <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
        <input
          style={{ flex: 1, padding: 6 }}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              send();
            }
          }}
          placeholder="Type a message..."
        />
        <button onClick={send}>Send</button>
      </div>
    </div>
  );
}
