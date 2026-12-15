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
