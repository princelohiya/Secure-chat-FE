interface RejectionScreenProps {
  message: string;
  onBackToLobby: () => void;
  onRetry?: () => void;
}

export const RejectionScreen = ({
  message,
  onBackToLobby,
  onRetry,
}: RejectionScreenProps) => {
  return (
    <div className="bg-gray-900 text-white h-screen flex flex-col justify-center items-center gap-4 p-6 text-center">
      <span className="text-xl text-red-400">{message}</span>
      <div className="flex items-center gap-3">
        {onRetry && (
          <button
            onClick={onRetry}
            className="px-6 py-2 bg-emerald-700 hover:bg-emerald-600 rounded-lg transition-colors cursor-pointer"
          >
            Retry
          </button>
        )}
        <button
          onClick={onBackToLobby}
          className="px-6 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors cursor-pointer"
        >
          Back to Lobby
        </button>
      </div>
    </div>
  );
};
