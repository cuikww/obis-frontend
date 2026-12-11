export default function Loading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#fffdf5]" role="status" aria-label="Memuat">
      <div className="h-12 w-12 animate-spin rounded-full border-4 border-ink border-t-brand-400" />
    </div>
  );
}
