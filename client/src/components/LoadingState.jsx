export default function LoadingState({ label = 'Loading...' }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-sand/50 bg-white p-5 text-secondary">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-sand border-t-terracotta" />
      {label}
    </div>
  );
}
