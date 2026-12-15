import { useState } from 'react';
import { Button } from '../components/ui/Button.jsx';

export default function Home() {
  const [HeavyTip, setHeavyTip] = useState(null);
  const [loading, setLoading] = useState(false);

  const loadTip = async () => {
    setLoading(true);
    try {
      const mod = await import('../components/HeavyTip.jsx');
      setHeavyTip(() => mod.default);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <img
        src="https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=75&fm=webp"
        srcSet="https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=480&q=75&fm=webp 480w, https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=75&fm=webp 800w, https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=75&fm=webp 1200w"
        sizes="(min-width: 64rem) 1024px, 100vw"
        width="1200"
        height="800"
        fetchPriority="high"
        decoding="async"
        alt="Developer workspace with laptop"
        className="h-auto w-full rounded-card"
      />
      <h1 className="text-2xl font-bold">Frontend Lab</h1>
      <p className="text-muted">
        This app demonstrates modern frontend engineering patterns: routing, state
        management, and build optimization.
      </p>

      <div className="space-y-3">
        <Button onClick={loadTip} disabled={loading || !!HeavyTip}>
          {loading ? 'Loading tip...' : HeavyTip ? 'Tip loaded' : 'Load performance tip'}
        </Button>
        {HeavyTip ? <HeavyTip /> : null}
      </div>
    </div>
  );
}
