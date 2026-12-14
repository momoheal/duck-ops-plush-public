import { frames as rendered } from '../game/frameBudget';
import { useEffect, useState } from 'react';

export default function FpsIndicator() {
  const [fps, setFps] = useState<number | null>(null);

  useEffect(() => {
    let frameId: number;
    let startCount=rendered.drawn;
    let start = performance.now();
    const tick = (now: number) => {
      const frames=rendered.drawn-startCount;
      const elapsed = now - start;
      if (elapsed >= 1000) {
        setFps(Math.round(frames * 1000 / elapsed));
        startCount=rendered.drawn;
        start = now;
      }
      frameId = requestAnimationFrame(tick);
    };
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, []);

  return <div className="fps-indicator" aria-label="实时帧率">{fps ?? '–'} FPS</div>;
}
