import { Component, Suspense, lazy, useState } from 'react';

/**
 * Dynamically imported ONLY when the player clicks Start Game.
 * Guarantees the main CurieX bundle never downloads or executes game engine code on initial load.
 */
const LazyLabyrinthGame = lazy(() => import('./LabyrinthGame.jsx'));

class LabyrinthErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error?.message || 'Unable to load The Minotaur’s Labyrinth.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="labyrinth-error-box" role="alert">
          <h3>The Labyrinth Chamber Could Not Open</h3>
          <p>{this.state.message}</p>
          <div className="labyrinth-error-actions">
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                this.props.onRetry?.();
              }}
            >
              Try Again
            </button>
            <button type="button" className="btn btn--secondary" onClick={this.props.onExit}>
              Return to Cover
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

/**
 * Lightweight Cover Component rendered in the initial CurieX page.
 * Contains zero canvas elements, zero physics imports, zero animation loops, and zero motion listeners.
 */
export default function LabyrinthSection() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [motionGranted, setMotionGranted] = useState(false);
  const [retryKey, setRetryKey] = useState(0);

  const handleStartGame = async () => {
    // Request iOS motion sensor permission ONLY on explicit Start user gesture
    let granted = false;
    if (
      typeof window !== 'undefined' &&
      typeof window.DeviceOrientationEvent !== 'undefined' &&
      typeof window.DeviceOrientationEvent.requestPermission === 'function'
    ) {
      try {
        const response = await window.DeviceOrientationEvent.requestPermission();
        granted = response === 'granted';
      } catch {
        granted = false;
      }
    }
    setMotionGranted(granted);
    setIsPlaying(true);
  };

  const handleExitGame = () => {
    setIsPlaying(false);
  };

  return (
    <section id="labyrinth" className="section section--labyrinth" aria-labelledby="labyrinth-heading">
      <div className="container">
        <header className="section-header">
          <p className="eyebrow">II / INTERACTIVE MYTHOLOGY TRIAL</p>
          <h2 id="labyrinth-heading" className="section-title">
            The Minotaur’s Labyrinth
          </h2>
          <p className="section-subtitle">
            Tilt the circular temple floor to guide the bronze Minotaur through the ten concentric rings of Minotaur’s Trial into the golden central sanctuary. Loaded on demand when you choose to play.
          </p>
        </header>

        {!isPlaying ? (
          <div className="labyrinth-cover reveal-card">
            <div className="labyrinth-cover__emblem" aria-hidden="true">
              <svg viewBox="0 0 220 220" className="labyrinth-cover-svg">
                <defs>
                  <radialGradient id="labCoverGlow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="rgba(184, 138, 59, 0.36)" />
                    <stop offset="55%" stopColor="rgba(61, 16, 30, 0.35)" />
                    <stop offset="100%" stopColor="rgba(12, 12, 12, 0)" />
                  </radialGradient>
                </defs>
                <circle cx="110" cy="110" r="102" fill="url(#labCoverGlow)" />
                <circle cx="110" cy="110" r="92" fill="none" stroke="rgba(184, 138, 59, 0.52)" strokeWidth="1.4" strokeDasharray="10 6" />
                <circle cx="110" cy="110" r="76" fill="none" stroke="#B88A3B" strokeWidth="2.2" strokeDasharray="58 14 40 16" />
                <circle cx="110" cy="110" r="59" fill="none" stroke="rgba(195, 179, 173, 0.65)" strokeWidth="2" strokeDasharray="36 14 48 12" />
                <circle cx="110" cy="110" r="42" fill="none" stroke="#B88A3B" strokeWidth="2" strokeDasharray="24 12 32 14" />
                <circle cx="110" cy="110" r="24" fill="rgba(184, 138, 59, 0.16)" stroke="#F0CF86" strokeWidth="1.6" />
                {/* Stylized Minotaur Sphere Emblem */}
                <circle cx="110" cy="110" r="11" fill="#B88A3B" stroke="#F0CF86" strokeWidth="1.2" />
                <path d="M102 104 Q94 97 98 90 M118 104 Q126 97 122 90" fill="none" stroke="#F0CF86" strokeWidth="2.2" strokeLinecap="round" />
                <circle cx="106.5" cy="109" r="1.6" fill="#FFE082" />
                <circle cx="113.5" cy="109" r="1.6" fill="#FFE082" />
              </svg>
            </div>

            <div className="labyrinth-cover__content">
              <div className="labyrinth-cover__badges">
                <span className="labyrinth-pill labyrinth-pill--gold">Minotaur’s Trial</span>
                <span className="labyrinth-pill">10 Rings · 360 Cells</span>
                <span className="labyrinth-pill">High-Sensitivity Tilt</span>
              </div>

              <h3>Master Gravity Across Ten Rings of Bronze &amp; Marble</h3>
              <p className="body-copy">
                Every run forges a brand-new seeded labyrinth validated for reachability. Collect optional golden keys along the corridors, steer with <strong>WASD / Arrow keys</strong> on desktop or <strong>device tilt &amp; direct touch drag</strong> on mobile, and guide the bronze Minotaur home.
              </p>

              <div className="labyrinth-cover__actions">
                <button
                  type="button"
                  id="start-labyrinth-btn"
                  className="btn btn--primary labyrinth-start-btn"
                  onClick={handleStartGame}
                >
                  <span>Start Minotaur’s Trial</span>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path
                      d="M3.5 8H12.5M9 4.5L12.5 8L9 11.5"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
                <span className="labyrinth-controls-hint">
                  Desktop: Arrows / WASD · R Restart &nbsp;|&nbsp; Mobile: Tilt or Drag Board
                </span>
              </div>
            </div>
          </div>
        ) : (
          <LabyrinthErrorBoundary
            onRetry={() => setRetryKey((k) => k + 1)}
            onExit={handleExitGame}
          >
            <Suspense
              fallback={
                <div className="labyrinth-loading-box" role="status" aria-live="polite">
                  <div className="labyrinth-spinner" aria-hidden="true"></div>
                  <h3>Forging Minotaur’s Trial…</h3>
                  <p>Loading polar maze generator, rigid-body physics, and temple renderer.</p>
                </div>
              }
            >
              <LazyLabyrinthGame
                key={retryKey}
                motionPermissionGranted={motionGranted}
                onExit={handleExitGame}
              />
            </Suspense>
          </LabyrinthErrorBoundary>
        )}
      </div>
    </section>
  );
}
