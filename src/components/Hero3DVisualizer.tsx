import React, { useEffect, useState } from 'react';
import { Play, Pause, RotateCcw, Zap } from 'lucide-react';

type ModeSegments = 1 | 8 | 16;

interface BarSegment {
  id: number;
  pct: number;
  speed: number;
}

function makeBars(count: ModeSegments): BarSegment[] {
  return Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    pct: Math.min(92, Math.floor(15 + ((i * 19) % 55))),
    speed: 3.4 + (i % 5) * 0.9,
  }));
}

export const Hero3DVisualizer: React.FC = () => {
  const [segMode, setSegMode] = useState<ModeSegments>(8);
  const [bars, setBars] = useState<BarSegment[]>(() => makeBars(8));
  const [running, setRunning] = useState(true);
  const [tilt, setTilt] = useState({ rx: 6, ry: -8 });

  useEffect(() => {
    setBars(makeBars(segMode));
    setRunning(true);
  }, [segMode]);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setBars((prev) => {
        const allDone = prev.every((b) => b.pct >= 100);
        if (allDone) {
          return prev.map((b) => ({ ...b, pct: 4 + Math.random() * 8 }));
        }
        const speedScale = segMode === 1 ? 0.55 : segMode === 8 ? 1.45 : 2.1;
        return prev.map((b) => {
          if (b.pct >= 100) return b;
          const inc = (0.9 + Math.random() * 1.9) * speedScale;
          return {
            ...b,
            pct: Math.min(100, b.pct + inc),
            speed: Number(((2.4 + Math.random() * 3.8) * (segMode === 1 ? 0.8 : 1.15)).toFixed(1)),
          };
        });
      });
    }, 180);
    return () => window.clearInterval(id);
  }, [running, segMode]);

  const overallPct =
    bars.reduce((acc, b) => acc + b.pct, 0) / Math.max(1, bars.length);
  const totalSpeedMBs = running
    ? bars
        .filter((b) => b.pct < 100)
        .reduce((acc, b) => acc + b.speed, 0)
    : 0;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: Number((-y * 14).toFixed(2)), ry: Number((x * 16).toFixed(2)) });
  };

  const resetTilt = () => setTilt({ rx: 6, ry: -8 });

  return (
    <div
      className="viz3d-stage"
      onMouseMove={handleMouseMove}
      onMouseLeave={resetTilt}
    >
      <div
        className="viz3d-card"
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        }}
      >
        {/* Floating 3D glow layer */}
        <div className="viz3d-glow" />

        {/* Header */}
        <div className="viz3d-header">
          <div className="viz3d-title-wrap">
            <div className="viz3d-orb">
              <img src="./favicon.svg" alt="IDMR 3D" width={26} height={26} />
            </div>
            <div>
              <div className="viz3d-title">3D Multi-Segment Engine</div>
              <div className="viz3d-sub">
                ubuntu-24.04.1-amd64.iso · HTTP Range 206
              </div>
            </div>
          </div>

          <div className="viz3d-speed-badge">
            <Zap size={13} />
            <span>{totalSpeedMBs.toFixed(1)} MB/s</span>
          </div>
        </div>

        {/* 3D Extruded Master Download Bar */}
        <div className="viz3d-master-wrap">
          <div className="viz3d-master-meta">
            <span>Overall Acceleration Progress</span>
            <strong>{overallPct.toFixed(1)}%</strong>
          </div>
          <div className="viz3d-tube">
            <div
              className="viz3d-tube-fill"
              style={{ width: `${overallPct}%` }}
            >
              <div className="viz3d-tube-shine" />
              <div className="viz3d-tube-tip" />
            </div>
          </div>
        </div>

        {/* Parallel 3D Segment Bars */}
        <div className="viz3d-segments-panel">
          <div className="viz3d-seg-header">
            <span>Active Connections ({segMode}× Streams)</span>
            <span className="viz3d-seg-status">
              {running ? '● Streaming Packets' : '⏸ Paused'}
            </span>
          </div>

          <div
            className="viz3d-bars-grid"
            style={{
              gridTemplateColumns:
                segMode === 1 ? '1fr' : segMode === 8 ? 'repeat(2, 1fr)' : 'repeat(4, 1fr)',
            }}
          >
            {bars.map((b) => (
              <div key={b.id} className="viz3d-seg-item">
                <div className="viz3d-seg-label">
                  <span>S{b.id}</span>
                  <span>{Math.round(b.pct)}%</span>
                </div>
                <div className="viz3d-seg-track">
                  <div
                    className={`viz3d-seg-bar ${b.pct >= 100 ? 'done' : ''}`}
                    style={{ width: `${b.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Interactive Mode Switcher */}
        <div className="viz3d-controls">
          <div className="viz3d-mode-group">
            {([1, 8, 16] as ModeSegments[]).map((m) => (
              <button
                key={m}
                className={`viz3d-mode-btn ${segMode === m ? 'active' : ''}`}
                onClick={() => setSegMode(m)}
              >
                {m === 1 ? '1× Browser' : m === 8 ? '8× IDMR' : '16× Turbo'}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 6 }}>
            <button
              className="viz3d-icon-btn"
              onClick={() => setRunning((r) => !r)}
              title={running ? 'Pause 3D simulation' : 'Resume 3D simulation'}
            >
              {running ? <Pause size={13} /> : <Play size={13} />}
            </button>
            <button
              className="viz3d-icon-btn"
              onClick={() => {
                setBars(
                  Array.from({ length: segMode }, (_, i) => ({
                    id: i + 1,
                    pct: 4,
                    speed: 3.8,
                  }))
                );
                setRunning(true);
              }}
              title="Restart 3D animation"
            >
              <RotateCcw size={13} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
