import { useCallback, useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { createSocketConnection } from "../utils/socket";
import { useSelector } from "react-redux";
import axios from "axios";
import { BASE_URL } from "../utils/constants";

const Chat = () => {
  const { targetUserId } = useParams();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [chatUser, setChatUser] = useState(null);
  const [avatarError, setAvatarError] = useState(false);
  const [error, setError] = useState("");

  const user = useSelector((store) => store.user);
  const userId = user?._id;
  const socketRef = useRef(null);
  const messagesEndRef = useRef(null);
  const navigate = useNavigate();

  const scrollToBottom = () => {
    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    messagesEndRef.current?.scrollIntoView({ behavior });
  };

  const fetchChatMessages = useCallback(async () => {
    try {
      const chat = await axios.get(BASE_URL + "/chat/" + targetUserId, {
        withCredentials: true,
      });

      const otherUser = chat.data.participants?.find(
        (participant) => String(participant._id) !== String(userId),
      );

      setChatUser(otherUser || null);
      setAvatarError(false);

      const chatMessages = chat?.data?.messages.map((msg) => {
        const { senderId, text } = msg;

        return {
          senderId: String(senderId?._id || senderId),
          firstName: senderId?.firstName,
          lastName: senderId?.lastName,
          text,
        };
      });

      setMessages(chatMessages || []);
    } catch (requestError) {
      console.error("Failed to fetch messages:", requestError);
      setError(requestError?.response?.data?.message || "We couldn't load this conversation. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [targetUserId, userId]);

  useEffect(() => {
    if (!userId || !targetUserId) return;

    setLoading(true);
    setMessages([]);
    setChatUser(null);
    setError("");
    fetchChatMessages();
  }, [fetchChatMessages, userId, targetUserId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (!userId || !targetUserId) return;

    const socket = createSocketConnection();
    socketRef.current = socket;

    socket.emit("joinChat", { userId, targetUserId });

    const handleMessageReceived = ({ senderId, firstName, lastName, text }) => {
      setMessages((previous) => [
        ...previous,
        {
          senderId: String(senderId),
          firstName,
          lastName,
          text,
        },
      ]);
    };

    socket.on("messageReceived", handleMessageReceived);

    return () => {
      socket.off("messageReceived", handleMessageReceived);
      socket.disconnect();
      socketRef.current = null;
    };
  }, [userId, targetUserId]);

  const sendMessage = () => {
    const trimmed = newMessage.trim();

    if (!trimmed || !socketRef.current) return;

    socketRef.current.emit("sendMessage", {
      firstName: user.firstName,
      lastName: user.lastName,
      userId,
      targetUserId,
      text: trimmed,
    });

    setNewMessage("");
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      sendMessage();
    }
  };

  const avatarUrl = chatUser?.photoUrl;

  return (
    <section className="page-section">
      <div className="chat-shell">
        <header className="chat-header">
          <button
            type="button"
            onClick={() => navigate("/connections")}
            className="chat-back"
            aria-label="Back to connections"
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="m15 18-6-6 6-6" />
            </svg>
          </button>
          <div className="chat-avatar">
            {avatarUrl && !avatarError ? (
              <img src={avatarUrl} alt={`${chatUser?.firstName || "Developer"} profile`} onError={() => setAvatarError(true)} />
            ) : (
              chatUser?.firstName?.charAt(0)?.toUpperCase() || "?"
            )}
          </div>
          <div className="chat-header-main">
            <h1 className="chat-header-name">
              {chatUser ? `${chatUser.firstName} ${chatUser.lastName || ""}`.trim() : "Conversation"}
            </h1>
            <p className="chat-header-subtitle">A private conversation</p>
          </div>
        </header>

        <div className="chat-messages" aria-label="Conversation messages" aria-live="polite">
          {loading ? (
            <div className="full-page-loader"><span className="loader-ring" /></div>
          ) : error && messages.length === 0 ? (
            <div className="empty-state" role="alert">
              <h2 className="empty-title">Conversation unavailable</h2>
              <p className="empty-copy">{error}</p>
              <button type="button" className="btn-secondary" onClick={() => {
                setLoading(true);
                setError("");
                fetchChatMessages();
              }}>Try again</button>
            </div>
          ) : messages.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z" />
                </svg>
              </span>
              <h2 className="empty-title">Start the conversation</h2>
              <p className="empty-copy">Say hello to {chatUser?.firstName || "your connection"} and see where an idea can take you.</p>
            </div>
          ) : (
            messages.map((message, index) => {
              const isMe = message.senderId === String(userId);
              return (
                <div key={`${message.senderId}-${index}`} className={`message-row${isMe ? " outgoing" : ""}`}>
                  <div className="message-content">
                    {!isMe && <p className="message-sender">{message.firstName} {message.lastName}</p>}
                    <div className="message-bubble">{message.text}</div>
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        <form className="chat-composer" onSubmit={(event) => {
          event.preventDefault();
          sendMessage();
        }}>
          <div className="chat-compose-row">
            <textarea
              value={newMessage}
              onChange={(event) => setNewMessage(event.target.value)}
              onKeyDown={handleKeyDown}
              className="field-control chat-input"
              placeholder="Write a message..."
              aria-label="Write a message"
              rows={1}
            />
            <button type="submit" disabled={!newMessage.trim()} className="btn-primary" aria-label="Send message">
              <span className="btn-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m22 2-7 20-4-9-9-4Z" />
                  <path d="M22 2 11 13" />
                </svg>
              </span>
              <span className="hidden sm:inline">Send</span>
            </button>
          </div>
          <p className="chat-hint">Press Enter to send · Shift + Enter for a new line</p>
        </form>
      </div>
    </section>
  );
};

export default Chat;
