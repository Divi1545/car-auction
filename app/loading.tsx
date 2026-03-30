export default function Loading() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="animate-spin w-10 h-10 border-3 border-accent border-t-transparent rounded-full" />
        <p className="text-muted text-sm font-heading">Loading...</p>
      </div>
    </div>
  );
}
