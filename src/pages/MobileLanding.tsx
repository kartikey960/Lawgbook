import React, { useEffect, useState } from 'react';
import { IonPage, IonContent } from '@ionic/react';
import { useHistory } from 'react-router-dom';
import './MobileLanding.css';

const SLIDES = [
  '/assets/hero-bg.jpeg',
  '/assets/photo-signing.jpg',
  '/assets/photo-books.jpg',
  '/assets/photo-gavel.jpg',
];

const features = [
  { img: '/assets/feature-cases.png',    title: 'Case Management',   desc: 'Track all your cases in one place' },
  { img: '/assets/feature-calendar.png', title: 'Hearing Reminders', desc: 'Never miss a court date again' },
  { img: '/assets/feature-ai.png',       title: 'AI Assistant',      desc: 'Get instant answers on your cases' },
];

const MobileLanding: React.FC = () => {
  const history = useHistory();
  const [visible, setVisible] = useState(false);
  const [slideIndex, setSlideIndex] = useState(0);

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 80);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setSlideIndex(i => (i + 1) % SLIDES.length);
    }, 3500);
    return () => clearInterval(interval);
  }, []);

  return (
    <IonPage>
      <IonContent fullscreen scrollY={false}>
        <div className={`ml-root${visible ? ' ml-visible' : ''}`}>

          {/* Photo slider */}
          <div className="ml-slider">
            {SLIDES.map((src, i) => (
              <div
                key={src}
                className={`ml-slide${i === slideIndex ? ' ml-slide-active' : ''}`}
                style={{ backgroundImage: `url('${src}')` }}
              />
            ))}
          </div>

          {/* Dark overlay */}
          <div className="ml-overlay" />

          {/* Logo */}
          <div className="ml-logo-wrap">
            <div className="ml-logo-badge">
              <img src="/assets/lawgbook-logo.png" alt="LawgBook" className="ml-logo-img" />
            </div>
            <p className="ml-tagline">Your legal practice, simplified</p>
          </div>

          {/* Feature pills */}
          <div className="ml-features">
            {features.map((f, i) => (
              <div className="ml-feature" key={i} style={{ animationDelay: `${0.3 + i * 0.1}s` }}>
                <img src={f.img} alt={f.title} className="ml-feature-img" />
                <div>
                  <div className="ml-feature-title">{f.title}</div>
                  <div className="ml-feature-desc">{f.desc}</div>
                </div>
              </div>
            ))}
          </div>

          {/* CTA */}
          <div className="ml-cta">
            <button className="ml-btn-primary" onClick={() => history.push('/register')}>
              Get Started
            </button>
            <button className="ml-btn-secondary" onClick={() => history.push('/login')}>
              I already have an account
            </button>
          </div>

        </div>
      </IonContent>
    </IonPage>
  );
};

export default MobileLanding;
