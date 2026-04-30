export default function LoadingSpinner() {
  return (
    <div className="flex justify-center items-center py-10">
      <div className="relative">
        <div className="w-12 h-12 border-4 border-blue-200 rounded-full animate-spin"></div>
        <div className="w-12 h-12 border-4 border-blue-500 rounded-full animate-ping absolute top-0 left-0 opacity-75"></div>
      </div>
    </div>
  );
}