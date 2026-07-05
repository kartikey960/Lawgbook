import React from 'react';
import { IonContent, IonPage } from '@ionic/react';
import { useHistory } from 'react-router-dom';
import './LandingPage.css';

const ArrowRight = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
  </svg>
);

const CheckIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#c9a84c" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12"/>
  </svg>
);

const LandingPage: React.FC = () => {
  const history = useHistory();

  return (
    <IonPage>
      <IonContent fullscreen className="lp-content">

        {/* ── Navbar ── */}
        <nav className="lp-nav">
          <div className="lp-nav-inner">
            <div className="lp-nav-logo">
              <img src="/assets/lawgbook-logo.png" alt="LawgBook" className="lp-nav-logo-img" />
            </div>
            <div className="lp-nav-links">
              <a href="#features">Features</a>
              <a href="#how-it-works">How It Works</a>
            </div>
            <div className="lp-nav-actions">
              <button className="lp-nav-login" onClick={() => history.push('/login')}>Sign In</button>
              <button className="lp-nav-cta" onClick={() => history.push('/register')}>Get Started</button>
            </div>
          </div>
        </nav>

        {/* ── Hero ── */}
        <section className="lp-hero" style={{ backgroundImage: "url('/assets/hero-bg.jpeg')" }}>
          <div className="lp-hero-overlay" />
          <div className="lp-hero-content">
            <span className="lp-hero-badge">Legal Practice Management</span>
            <h1 className="lp-hero-title">
              The Smarter Way<br/>to Manage Your Cases
            </h1>
            <p className="lp-hero-sub">
              LawgBook brings clarity to complexity — case tracking, court deadlines,
              and client management, all in one place built for Indian lawyers.
            </p>
            <div className="lp-hero-btns">
              <button className="lp-btn-gold" onClick={() => history.push('/register')}>
                Get Started Free <ArrowRight />
              </button>
              <button className="lp-btn-ghost" onClick={() => history.push('/login')}>
                Sign In
              </button>
            </div>
          </div>

          <div className="lp-hero-stats">
            <div className="lp-stat">
              <span className="lp-stat-num">500+</span>
              <span className="lp-stat-label">Cases Managed</span>
            </div>
            <div className="lp-stat-divider" />
            <div className="lp-stat">
              <span className="lp-stat-num">100+</span>
              <span className="lp-stat-label">Lawyers Onboarded</span>
            </div>
            <div className="lp-stat-divider" />
            <div className="lp-stat">
              <span className="lp-stat-num">99.9%</span>
              <span className="lp-stat-label">Uptime</span>
            </div>
            <div className="lp-stat-divider" />
            <div className="lp-stat">
              <span className="lp-stat-num">Secure</span>
              <span className="lp-stat-label">Bank-Level Encryption</span>
            </div>
          </div>
        </section>

        {/* ── Features ── */}
        <section className="lp-features" id="features">
          <div className="lp-section-inner">
            <div className="lp-section-hdr">
              <span className="lp-label">What We Offer</span>
              <h2 className="lp-section-title">Built for Indian Legal Professionals</h2>
              <p className="lp-section-sub">Every tool you need to run a modern, efficient law practice — on desktop and mobile.</p>
            </div>
            <div className="lp-feat-grid">
              <div className="lp-feat-card">
                <div className="lp-feat-img-wrap">
                  <img src="/assets/feature-cases.png" alt="Case Management" />
                </div>
                <div className="lp-feat-body">
                  <h3>Case Management</h3>
                  <p>Track every case from filing to verdict. Filter by type, status, and date — always know where things stand.</p>
                </div>
              </div>
              <div className="lp-feat-card">
                <div className="lp-feat-img-wrap">
                  <img src="/assets/feature-calendar.png" alt="Hearing Reminders" />
                </div>
                <div className="lp-feat-body">
                  <h3>Hearing Reminders</h3>
                  <p>Never miss a court date again. Automatic reminders for every upcoming hearing and filing deadline.</p>
                </div>
              </div>
              <div className="lp-feat-card">
                <div className="lp-feat-img-wrap">
                  <img src="/assets/feature-ai.png" alt="AI Assistant" />
                </div>
                <div className="lp-feat-body">
                  <h3>AI Assistant</h3>
                  <p>Get instant answers about your cases. AI-powered insights to help you research and prepare faster.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="lp-spacer" />

        {/* ── How It Works (law books bg) ── */}
        <section className="lp-how" id="how-it-works" style={{ backgroundImage: "url('/assets/photo-books.jpg')" }}>
          <div className="lp-how-overlay" />
          <div className="lp-section-inner lp-rel">
            <div className="lp-section-hdr">
              <span className="lp-label lp-label-gold">How It Works</span>
              <h2 className="lp-section-title lp-white">From Registration to Resolution</h2>
              <p className="lp-section-sub lp-muted">Get started in minutes and take control of your practice immediately.</p>
            </div>
            <div className="lp-steps">
              <div className="lp-step">
                <div className="lp-step-num">01</div>
                <h3>Create Your Account</h3>
                <p>Register in under 2 minutes. No setup fees, no contracts — free to start.</p>
              </div>
              <div className="lp-step-arrow">→</div>
              <div className="lp-step">
                <div className="lp-step-num">02</div>
                <h3>Add Your Cases</h3>
                <p>Add cases with all details — parties, court, type, next hearing date.</p>
              </div>
              <div className="lp-step-arrow">→</div>
              <div className="lp-step">
                <div className="lp-step-num">03</div>
                <h3>Track &amp; Win</h3>
                <p>Monitor hearings, get AI insights, and stay ahead of every deadline.</p>
              </div>
            </div>
          </div>
        </section>

        <div className="lp-spacer" />

        {/* ── Split Section (signing docs photo) ── */}
        <section className="lp-split">
          <div className="lp-split-photo">
            <img src="/assets/photo-signing.jpg" alt="Lawyers reviewing documents" />
          </div>
          <div className="lp-split-text">
            <span className="lp-label">For Every Lawyer</span>
            <h2 className="lp-section-title">Never Miss a Hearing Again</h2>
            <p>Whether you're a solo practitioner or managing a full firm, LawgBook keeps every case detail at your fingertips — anytime, anywhere.</p>
            <ul className="lp-split-list">
              <li><CheckIcon /> Real-time case status updates</li>
              <li><CheckIcon /> Automated hearing date reminders</li>
              <li><CheckIcon /> Secure cloud storage — access from any device</li>
              <li><CheckIcon /> Works on Android, iOS, and desktop</li>
            </ul>
            <button className="lp-btn-gold lp-btn-dark" onClick={() => history.push('/register')}>
              Start for Free <ArrowRight />
            </button>
          </div>
        </section>

        <div className="lp-spacer" />

        {/* ── CTA (gavel photo bg) ── */}
        <section className="lp-cta" style={{ backgroundImage: "url('/assets/photo-gavel.jpg')" }}>
          <div className="lp-cta-overlay" />
          <div className="lp-cta-inner">
            <h2 className="lp-cta-title">Ready to Take Control<br/>of Your Practice?</h2>
            <p className="lp-cta-sub">Join lawyers across India who trust LawgBook to manage their most important work.</p>
            <div className="lp-hero-btns">
              <button className="lp-btn-gold" onClick={() => history.push('/register')}>
                Get Started Free <ArrowRight />
              </button>
              <button className="lp-btn-ghost" onClick={() => history.push('/login')}>
                Sign In
              </button>
            </div>
          </div>
        </section>

        {/* ── Footer ── */}
        <footer className="lp-footer">
          <div className="lp-footer-inner">
            <img src="/assets/lawgbook-logo.png" alt="LawgBook" className="lp-footer-logo-img" />
            <p className="lp-footer-copy">
              Developed by <strong>Jalaj Bhatt</strong> &nbsp;·&nbsp; © 2026 LawgBook. All rights reserved.
            </p>
          </div>
        </footer>

      </IonContent>
    </IonPage>
  );
};

export default LandingPage;
