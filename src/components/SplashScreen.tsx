import React, { useEffect, useState } from 'react';
import './SplashScreen.css';

interface Props {
  onDone: () => void;
}

const SplashScreen: React.FC<Props> = ({ onDone }) => {
  const [phase, setPhase] = useState<'in' | 'hold' | 'out'>('in');

  useEffect(() => {
    const t1 = setTimeout(() => setPhase('hold'), 800);
    const t2 = setTimeout(() => setPhase('out'), 2200);
    const t3 = setTimeout(() => onDone(), 2900);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, [onDone]);

  return (
    <div
      className={`splash splash-${phase}`}
      style={{ backgroundImage: "url('/assets/hero-bg.jpeg')" }}
    >
      <div className="splash-overlay" />
      <div className="splash-content">
        <div className="splash-logo-wrap">
          <img src="/assets/lawgbook-logo.png" alt="LawgBook" className="splash-logo" />
        </div>
        <p className="splash-tagline">Your legal practice, simplified</p>
      </div>
      <div className="splash-dots">
        <span /><span /><span />
      </div>
    </div>
  );
};

export default SplashScreen;
