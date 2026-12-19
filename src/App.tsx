import { useState } from "react";
import toast from "react-hot-toast";
import { Spinner } from "./components/Spinner";
import { Lobby } from "./components/Lobby";
import { RejectionScreen } from "./components/RejectionScreen";
import { ChatRoom } from "./components/ChatRoom";
import { useChat } from "./hooks/useChat";
import { useSound } from "./hooks/useSound";

function App() {
  const [roomId, setRoomId] = useState<string | null>(null);
  const { muted, toggleMute, playNotification } = useSound();
  const {
    socket,
    messages,
    userLabel,
    rejection,
    otherIsTyping,
    onlineCount,
    connectionStatus,
    reconnectAttempt,
    hasConnected,
    sendMessage,
    notifyTyping,
    clearMessages,
    retryConnection,
  } = useChat(roomId, { onIncomingMessage: playNotification });

  const handleLeaveRoom = () => {
    setRoomId(null);
  };

  const handleClearMessages = () => {
    clearMessages();
    toast.success("Chat cleared");
  };

  if (!roomId) {
    return <Lobby onJoinRoom={setRoomId} />;
  }

  if (connectionStatus === "rejected") {
    return (
      <RejectionScreen
        message={rejection ?? "Connection rejected."}
        onBackToLobby={handleLeaveRoom}
      />
    );
  }

  if (connectionStatus === "error") {
    return (
      <RejectionScreen
        message="Could not connect to the server."
        onRetry={retryConnection}
        onBackToLobby={handleLeaveRoom}
      />
    );
  }

  if (!hasConnected) {
    return (
      <div className="text-white p-10 bg-gray-900 h-[100dvh] flex justify-center items-center">
        <Spinner onCancel={handleLeaveRoom} />
      </div>
    );
  }

  return (
    <ChatRoom
      roomId={roomId}
      messages={messages}
      userLabel={userLabel}
      onlineCount={onlineCount}
      otherIsTyping={otherIsTyping}
      muted={muted}
      connectionStatus={connectionStatus}
      reconnectAttempt={reconnectAttempt}
      isConnected={connectionStatus === "connected" && Boolean(socket)}
      onToggleMute={toggleMute}
      onSendMessage={sendMessage}
      onTyping={notifyTyping}
      onClearMessages={handleClearMessages}
      onLeaveRoom={handleLeaveRoom}
    />
  );
}

export default App;
