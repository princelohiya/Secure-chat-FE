import type { ChatMessage, ConnectionStatus } from "../types/chat";
import { ChatHeader } from "./ChatHeader";
import { MessageList } from "./MessageList";
import { MessageInput } from "./MessageInput";

interface ChatRoomProps {
  roomId: string;
  messages: ChatMessage[];
  userLabel: string | null;
  onlineCount: number;
  otherIsTyping: boolean;
  muted: boolean;
  connectionStatus: ConnectionStatus;
  reconnectAttempt: number;
  isConnected: boolean;
  onToggleMute: () => void;
  onSendMessage: (text: string) => void;
  onTyping: () => void;
  onClearMessages: () => void;
  onLeaveRoom: () => void;
}

export const ChatRoom = ({
  roomId,
  messages,
  userLabel,
  onlineCount,
  otherIsTyping,
  muted,
  connectionStatus,
  reconnectAttempt,
  isConnected,
  onToggleMute,
  onSendMessage,
  onTyping,
  onClearMessages,
  onLeaveRoom,
}: ChatRoomProps) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[100dvh] bg-gray-950 p-0 sm:p-4 font-sans text-gray-100">
      <div className="w-full max-w-lg bg-gray-900/90 backdrop-blur-sm border-0 sm:border border-gray-800 sm:rounded-2xl shadow-2xl flex flex-col h-[100dvh] sm:h-[85vh] overflow-hidden relative">
        <ChatHeader
          secretKey={roomId}
          onlineCount={onlineCount}
          muted={muted}
          connectionStatus={connectionStatus}
          reconnectAttempt={reconnectAttempt}
          onToggleMute={onToggleMute}
          onClearMessages={onClearMessages}
          onLeaveRoom={onLeaveRoom}
        />
        <MessageList
          messages={messages}
          userLabel={userLabel}
          otherIsTyping={otherIsTyping}
        />
        <MessageInput
          roomId={roomId}
          disabled={!isConnected}
          onSendMessage={onSendMessage}
          onTyping={onTyping}
        />
      </div>
    </div>
  );
};
