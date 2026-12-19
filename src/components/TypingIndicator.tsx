import { motion } from "framer-motion";

export const TypingIndicator = () => {
  return (
    <motion.div
      className="flex items-center gap-2 ml-10 mb-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="bg-gray-800 border border-gray-700 px-3 py-2 rounded-xl rounded-tl-sm flex gap-1 shadow-sm">
        <span className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
        <span className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
        <span className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce"></span>
      </div>
      <span className="text-xs text-gray-500 animate-pulse font-mono">
        typing...
      </span>
    </motion.div>
  );
};
