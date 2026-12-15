export default function HeavyTip() {
  return (
    <div className="rounded-card border border-line bg-surface p-4">
      <h2 className="text-lg font-semibold">Performance tip (lazy-loaded)</h2>
      <p className="mt-2 text-muted">
        This component was loaded on demand with a dynamic <code>import()</code> when you
        clicked the button. Use this pattern for heavy, non-route UI like charts, editors,
        or modals so the initial bundle stays small.
      </p>
    </div>
  );
}
