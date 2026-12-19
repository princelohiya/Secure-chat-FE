import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowDown } from "lucide-react";
import type { ChatMessage } from "../types/chat";
import { MessageBubble } from "./MessageBubble";
import { TypingIndicator } from "./TypingIndicator";

interface MessageListProps {
  messages: ChatMessage[];
  userLabel: string | null;
  otherIsTyping: boolean;
}

const NEAR_BOTTOM_THRESHOLD_PX = 120;

export const MessageList = ({
  messages,
  userLabel,
  otherIsTyping,
}: MessageListProps) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const isNearBottomRef = useRef(true);
  const prevLengthRef = useRef(messages.length);
  const [showJumpButton, setShowJumpButton] = useState(false);

  const scrollToBottom = (behavior: ScrollBehavior = "smooth") => {
    messagesEndRef.current?.scrollIntoView({ behavior });
    isNearBottomRef.current = true;
    setShowJumpButton(false);
  };

  const handleScroll = () => {
    const el = containerRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    const nearBottom = distanceFromBottom <= NEAR_BOTTOM_THRESHOLD_PX;
    isNearBottomRef.current = nearBottom;
    if (nearBottom) {
      setShowJumpButton(false);
    }
  };

  useEffect(() => {
    const hasNewMessage = messages.length > prevLengthRef.current;
    prevLengthRef.current = messages.length;

    const latestMessage = messages[messages.length - 1];
    const sentByMe = latestMessage && latestMessage.label === userLabel;

    if (messages.length === 0) {
      setShowJumpButton(false);
      isNearBottomRef.current = true;
      return;
    }

    if (isNearBottomRef.current || sentByMe) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
      setShowJumpButton(false);
    } else if (hasNewMessage) {
      setShowJumpButton(true);
    }
  }, [messages, otherIsTyping, userLabel]);

  return (
    <div className="relative flex-1 min-h-0 flex flex-col">
      <div
        ref={containerRef}
        id="msgcontainer"
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-gray-800"
      >
        {messages.map((msg) => (
          <MessageBubble
            key={msg.id}
            message={msg}
            isMe={msg.label === userLabel}
          />
        ))}
        <AnimatePresence>{otherIsTyping && <TypingIndicator />}</AnimatePresence>
        <div ref={messagesEndRef} />
      </div>

      <AnimatePresence>
        {showJumpButton && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            onClick={() => scrollToBottom("smooth")}
            aria-label="Jump to latest messages"
            className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gray-800/95 border border-gray-700 text-emerald-400 text-xs font-medium shadow-lg hover:bg-gray-700 transition-colors cursor-pointer"
          >
            <ArrowDown size={14} />
            Latest
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
};
