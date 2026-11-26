import { useEffect, useRef, useState } from "react";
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

  const user = useSelector((store) => store.user);
  const userId = user?._id;
  const socketRef = useRef(null);
  const messagesEndRef = useRef(null);
  const navigate = useNavigate();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const fetchChatMessages = async () => {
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
    } catch (error) {
      console.error("Failed to fetch messages:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!userId || !targetUserId) return;

    setLoading(true);
    setMessages([]);
    setChatUser(null);
    fetchChatMessages();
  }, [userId, targetUserId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (!userId || !targetUserId) return;

    const socket = createSocketConnection();
    socketRef.current = socket;

    socket.emit("joinChat", { userId, targetUserId });

    const handleMessageReceived = ({ senderId, firstName, lastName, text }) => {
      setMessages((prev) => [
        ...prev,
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

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const avatarUrl = chatUser?.photoUrl;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6">
      <div className="flex items-center gap-3 border-b border-base-300 pb-5 px-2">
        <button
          onClick={() => navigate("/connections")}
          className="w-9 h-9 rounded-full border border-base-300 hover:bg-base-200 transition flex items-center justify-center"
        >
          <span className="text-xl">←</span>
        </button>

        <div className="w-11 h-11 rounded-full overflow-hidden bg-base-200 flex items-center justify-center font-semibold text-sm shrink-0">
          {avatarUrl && !avatarError ? (
            <img
              src={avatarUrl}
              alt={chatUser?.firstName || "User"}
              className="w-full h-full object-cover"
              onError={() => setAvatarError(true)}
            />
          ) : (
            chatUser?.firstName?.charAt(0)?.toUpperCase() || "?"
          )}
        </div>

        <div className="min-w-0">
          <h1 className="font-semibold text-base truncate">
            {chatUser
              ? `${chatUser.firstName} ${chatUser.lastName || ""}`.trim()
              : "Chat"}
          </h1>
          <p className="text-xs text-base-content/50">Your conversation</p>
        </div>
      </div>

      <div className="h-[65vh] overflow-y-auto px-4 py-6 space-y-4">
        {loading ? (
          <div className="flex justify-center items-center h-full">
            <span className="loading loading-spinner loading-sm"></span>
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center gap-2">
            <div className="w-12 h-12 rounded-full border border-base-300 flex items-center justify-center text-xl">
              💬
            </div>
            <p className="text-sm font-medium">No messages yet</p>
            <p className="text-xs text-base-content/50">
              Start the conversation with {chatUser?.firstName || "them"}.
            </p>
          </div>
        ) : (
          messages.map((msg, index) => {
            const isMe = msg.senderId === String(userId);

            return (
              <div
                key={index}
                className={`flex ${isMe ? "justify-end" : "justify-start"}`}
              >
                <div className="max-w-[80%]">
                  {!isMe && (
                    <p className="text-[11px] text-base-content/50 mb-1 ml-1">
                      {msg.firstName} {msg.lastName}
                    </p>
                  )}

                  <div
                    className={`px-4 py-3 rounded-2xl text-sm leading-relaxed break-words ${
                      isMe
                        ? "bg-primary text-primary-content rounded-br-sm"
                        : "bg-base-200 text-base-content rounded-bl-sm"
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              </div>
            );
          })
        )}

        <div ref={messagesEndRef} />
      </div>

      <div className="border-t border-base-300 pt-5 px-2">
        <div className="flex items-center gap-3">
          <input
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            className="input input-bordered flex-1 rounded-full bg-base-100 focus:outline-none focus:border-primary"
            placeholder="Write a message..."
          />

          <button
            onClick={sendMessage}
            disabled={!newMessage.trim()}
            className="btn btn-primary btn-circle shrink-0"
            aria-label="Send message"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-5 h-5"
            >
              <path d="m22 2-7 20-4-9-9-4Z" />
              <path d="M22 2 11 13" />
            </svg>
          </button>
        </div>

        <p className="text-[11px] text-base-content/40 mt-2 ml-3">
          Press Enter to send
        </p>
      </div>
    </div>
  );
};

export default Chat;
