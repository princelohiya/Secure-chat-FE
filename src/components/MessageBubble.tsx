import { motion } from "framer-motion";
import { AlertTriangle } from "lucide-react";
import type { ChatMessage } from "../types/chat";

interface MessageBubbleProps {
  message: ChatMessage;
  isMe: boolean;
}

const formatAvatarLabel = (label: string): string => {
  if (label.includes("User")) {
    return label.split("-")[1]?.slice(0, 2) ?? label;
  }
  return label;
};

const formatTimestamp = (timestamp: number): string => {
  return new Date(timestamp).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
};

export const MessageBubble = ({ message, isMe }: MessageBubbleProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex ${isMe ? "justify-end" : "justify-start"}`}
    >
      <div
        className={`flex max-w-[85%] ${isMe ? "flex-row-reverse" : "flex-row"}`}
      >
        <div
          className={`flex-shrink-0 h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold mx-2 border ${
            isMe
              ? "bg-emerald-900/30 border-emerald-800 text-emerald-400"
              : "bg-blue-900/30 border-blue-800 text-blue-400"
          }`}
        >
          {formatAvatarLabel(message.label)}
        </div>
        <div
          className={`flex flex-col ${isMe ? "items-end" : "items-start"} min-w-0`}
        >
          <div
            className={`px-4 py-2 rounded-2xl text-sm leading-relaxed shadow-sm break-words whitespace-pre-wrap ${
              isMe
                ? "bg-emerald-700 text-white rounded-tr-sm"
                : message.isEncrypted
                  ? "bg-red-900/30 text-red-200 border border-red-800/50 rounded-tl-sm italic"
                  : "bg-gray-800 text-gray-200 rounded-tl-sm border border-gray-700"
            }`}
          >
            {message.isEncrypted && (
              <AlertTriangle
                size={12}
                className="inline mr-1 mb-0.5 text-red-400"
              />
            )}
            {message.message}
          </div>
          <span className="text-[10px] text-gray-500 mt-1 px-1 font-mono select-none">
            {formatTimestamp(message.timestamp)}
          </span>
        </div>
      </div>
    </motion.div>
  );
};
