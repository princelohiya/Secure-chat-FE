import { useRef, useState } from "react";
import { Send } from "lucide-react";
import { TEXTAREA_BASE_HEIGHT_PX } from "../constants/config";

interface MessageInputProps {
  roomId: string;
  disabled?: boolean;
  onSendMessage: (text: string) => void;
  onTyping: () => void;
}

export const MessageInput = ({
  roomId,
  disabled = false,
  onSendMessage,
  onTyping,
}: MessageInputProps) => {
  const [input, setInput] = useState("");
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const resetTextareaHeight = () => {
    if (inputRef.current) {
      inputRef.current.style.height = `${TEXTAREA_BASE_HEIGHT_PX}px`;
    }
  };

  const handleSend = () => {
    if (disabled || !input.trim()) return;
    onSendMessage(input);
    setInput("");
    resetTextareaHeight();
    inputRef.current?.focus();
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    if (!disabled) onTyping();
    e.target.style.height = `${TEXTAREA_BASE_HEIGHT_PX}px`;
    e.target.style.height = `${e.target.scrollHeight}px`;
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="p-4 bg-gray-900 border-t border-gray-800">
      <div className="flex items-end gap-2 bg-gray-950 p-1.5 rounded-xl border border-gray-800 focus-within:border-emerald-600/50 transition-colors">
        <textarea
          ref={inputRef}
          disabled={disabled}
          aria-label="Message input"
          className="flex-1 bg-transparent text-white px-3 py-2.5 min-h-[44px] max-h-[150px] outline-none resize-none placeholder-gray-600 text-sm scrollbar-none disabled:opacity-50 disabled:cursor-not-allowed"
          placeholder={
            disabled ? "Reconnecting..." : `Message in ${roomId.slice(0, 3)}...`
          }
          value={input}
          rows={1}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
        />
        <button
          type="button"
          onClick={handleSend}
          disabled={disabled || !input.trim()}
          aria-label="Send message"
          title="Send message"
          className={`p-3 mb-0.5 rounded-lg transition-colors ${
            !disabled && input.trim()
              ? "bg-emerald-600 text-white hover:bg-emerald-500 cursor-pointer"
              : "bg-gray-800 text-gray-500 cursor-not-allowed"
          }`}
        >
          <Send size={18} />
        </button>
      </div>
    </div>
  );
};
