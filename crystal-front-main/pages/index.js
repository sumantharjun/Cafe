import Head from 'next/head'
import React from 'react'
import { useRouter } from 'next/router'

export default function ClubLanding() {
  const router = useRouter()

  return (
    <>
      <Head>
        <title>Welcome to Cheroney</title>
        <meta name="description" content="Join the exclusive Cheroney community" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <div className="club-landing-wrapper">
        {/* Hero Section */}
        <div className="club-hero-section">
          <div className="club-hero-content">
            <div className="club-logo">
              <img src="/img/Cheroney-removebg-preview.png" alt="Cheroney" />
            </div>
            <h1 className="club-title">Welcome to Cheroney Cafe & Club</h1>
            <p className="club-subtitle">
              Your Premium Destination for Fine Dining, Events, and Exclusive Club Membership
            </p>
          </div>
        </div>

        {/* Club Details Section */}
        <div className="club-details-section">
          <div className="container">
            <h2 className="section-title">Why Choose Cheroney?</h2>
            <div className="benefits-grid">
              <div className="benefit-card">
                <div className="benefit-icon">☕</div>
                <h3>Premium Cafe Experience</h3>
                <p>Finest coffee, fresh pastries, and gourmet food</p>
              </div>
              <div className="benefit-card">
                <div className="benefit-icon">🎉</div>
                <h3>Exclusive Events</h3>
                <p>Members-only events, live music, and special gatherings</p>
              </div>
              <div className="benefit-card">
                <div className="benefit-icon">🍽️</div>
                <h3>Online Food Ordering</h3>
                <p>Order your favorite dishes for delivery or pickup</p>
              </div>
              <div className="benefit-card">
                <div className="benefit-icon">👥</div>
                <h3>Club Membership</h3>
                <p>Join our exclusive club and enjoy premium benefits</p>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Cards Section */}
        <div className="navigation-section">
          <div className="container">
            <h2 className="section-title">Explore Cheroney</h2>
            <div className="navigation-grid">
              <div className="nav-card" onClick={() => router.push('/home')}>
                <div className="nav-card-icon">🛒</div>
                <h3>Order Food Online</h3>
                <p>Browse menu and order your favorite dishes</p>
                <button className="nav-button">Order Now</button>
              </div>

              <div className="nav-card" onClick={() => router.push('/about-us')}>
                <div className="nav-card-icon">📖</div>
                <h3>About Us</h3>
                <p>Discover our story, vision, and values</p>
                <button className="nav-button">Learn More</button>
              </div>

              <div className="nav-card" onClick={() => router.push('/categories')}>
                <div className="nav-card-icon">🎊</div>
                <h3>Events</h3>
                <p>View upcoming events and register</p>
                <button className="nav-button">View Events</button>
              </div>

              <div className="nav-card nav-card-featured" onClick={() => router.push('/account')}>
                <div className="featured-badge">Exclusive!</div>
                <div className="nav-card-icon">⭐</div>
                <h3>Join Club</h3>
                <p>Become a member and unlock premium benefits</p>
                <button className="nav-button nav-button-featured">Join Now</button>
              </div>

              <div className="nav-card" onClick={() => router.push('/contact')}>
                <div className="nav-card-icon">📍</div>
                <h3>Contact & Location</h3>
                <p>Find us or get in touch with our team</p>
                <button className="nav-button">Contact</button>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="club-footer">
          <p>&copy; 2024 Cheroney. All rights reserved.</p>
        </div>
      </div>

      <style jsx>{`
        .club-landing-wrapper {
          min-height: 100vh;
          background: linear-gradient(135deg, #8B4513 0%, #D2691E 50%, #CD853F 100%);
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
        }

        .club-hero-section {
          padding: 80px 20px 60px;
          text-align: center;
          color: white;
        }

        .club-hero-content {
          max-width: 800px;
          margin: 0 auto;
        }

        .club-logo {
          background: rgba(255, 248, 220, 0.95);
          padding: 30px;
          border-radius: 50%;
          display: inline-block;
          margin-bottom: 30px;
          box-shadow: 0 15px 50px rgba(0,0,0,0.4);
          border: 4px solid #FFD700;
        }

        .club-logo img {
          width: 180px;
          height: auto;
          display: block;
          filter: drop-shadow(2px 2px 8px rgba(139, 69, 19, 0.3));
        }

        .club-title {
          font-size: 3.5rem;
          font-weight: 800;
          margin-bottom: 20px;
          text-shadow: 0 4px 20px rgba(0,0,0,0.2);
          letter-spacing: -1px;
        }

        .club-subtitle {
          font-size: 1.3rem;
          color: #FFF8DC;
          font-weight: 400;
          line-height: 1.6;
          text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
        }

        .club-details-section {
          padding: 60px 20px;
          background: white;
        }

        .container {
          max-width: 1200px;
          margin: 0 auto;
        }

        .section-title {
          text-align: center;
          font-size: 2.5rem;
          font-weight: 700;
          margin-bottom: 50px;
          color: #333;
        }

        .benefits-grid {
          display: flex;
          justify-content: center;
          flex-wrap: wrap;
          gap: 40px;
          margin-bottom: 40px;
          max-width: 1000px;
          margin-left: auto;
          margin-right: auto;
        }

        .benefit-card {
          background: linear-gradient(135deg, #FFF8DC 0%, #FFE4B5 100%);
          padding: 35px 25px;
          border-radius: 50%;
          text-align: center;
          transition: all 0.4s ease;
          box-shadow: 0 15px 35px rgba(139, 69, 19, 0.25);
          border: 3px solid #D2691E;
          width: 200px;
          height: 200px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          position: relative;
          overflow: hidden;
        }

        .benefit-card::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: radial-gradient(circle, rgba(139, 69, 19, 0.1) 0%, transparent 70%);
          opacity: 0;
          transition: opacity 0.3s ease;
        }

        .benefit-card:hover::before {
          opacity: 1;
        }

        .benefit-card:hover {
          transform: translateY(-15px) scale(1.05);
          box-shadow: 0 25px 50px rgba(139, 69, 19, 0.4);
          border-color: #8B4513;
          border-width: 4px;
        }

        .benefit-icon {
          font-size: 3.5rem;
          margin-bottom: 12px;
          filter: drop-shadow(2px 2px 4px rgba(139, 69, 19, 0.3));
        }

        .benefit-card h3 {
          font-size: 1rem;
          font-weight: 700;
          margin-bottom: 8px;
          color: #8B4513;
          line-height: 1.2;
        }

        .benefit-card p {
          color: #666;
          line-height: 1.3;
          font-size: 0.75rem;
        }

        .navigation-section {
          padding: 60px 20px 80px;
          background: white;
        }

        .navigation-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 25px;
          max-width: 1400px;
          margin: 0 auto;
        }

        .nav-card {
          background: white;
          padding: 45px 35px;
          border-radius: 30px;
          text-align: center;
          cursor: pointer;
          transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
          box-shadow: 0 15px 50px rgba(0,0,0,0.12);
          border: 3px solid #f5f5f5;
          position: relative;
          overflow: hidden;
          min-height: 320px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }

        .nav-card::after {
          content: '';
          position: absolute;
          bottom: 0;
          left: 0;
          width: 100%;
          height: 5px;
          background: linear-gradient(90deg, #8B4513 0%, #D2691E 100%);
          transform: scaleX(0);
          transition: transform 0.3s ease;
        }

        .nav-card:hover::after {
          transform: scaleX(1);
        }

        .nav-card:hover {
          transform: translateY(-12px) scale(1.03);
          box-shadow: 0 25px 70px rgba(139, 69, 19, 0.25);
          border-color: #D2691E;
        }

        .nav-card-featured {
          background: linear-gradient(135deg, #8B4513 0%, #D2691E 100%);
          color: white;
          border: 3px solid #FFD700;
          box-shadow: 0 15px 60px rgba(139, 69, 19, 0.4);
        }

        .nav-card-featured::after {
          background: linear-gradient(90deg, #FFD700 0%, #FFA500 100%);
        }

        .nav-card-featured:hover {
          box-shadow: 0 30px 80px rgba(139, 69, 19, 0.6);
          transform: translateY(-15px) scale(1.05);
          border-color: #FFD700;
        }

        .featured-badge {
          position: absolute;
          top: 20px;
          right: 20px;
          background: #FFD700;
          color: #8B4513;
          padding: 8px 16px;
          border-radius: 20px;
          font-size: 0.8rem;
          font-weight: 700;
          box-shadow: 0 4px 10px rgba(255, 215, 0, 0.5);
          animation: pulse 2s infinite;
        }

        @keyframes pulse {
          0%, 100% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.05);
          }
        }

        .nav-card-icon {
          font-size: 4.5rem;
          margin-bottom: 20px;
          transition: transform 0.3s ease;
        }

        .nav-card:hover .nav-card-icon {
          transform: scale(1.1) rotate(5deg);
        }

        .nav-card h3 {
          font-size: 1.9rem;
          font-weight: 800;
          margin-bottom: 15px;
          color: #2c2c2c;
          letter-spacing: -0.5px;
        }

        .nav-card-featured h3 {
          color: white;
        }

        .nav-card p {
          color: #666;
          line-height: 1.6;
          margin-bottom: 30px;
          font-size: 1rem;
        }

        .nav-card-featured p {
          color: rgba(255,255,255,0.9);
        }

        .nav-button {
          background: linear-gradient(135deg, #8B4513 0%, #D2691E 100%);
          color: white;
          border: none;
          padding: 16px 40px;
          border-radius: 50px;
          font-size: 1rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 8px 20px rgba(139, 69, 19, 0.3);
        }

        .nav-button:hover {
          transform: translateY(-2px);
          box-shadow: 0 12px 30px rgba(139, 69, 19, 0.4);
        }

        .nav-button-featured {
          background: white;
          color: #8B4513;
        }

        .nav-button-featured:hover {
          box-shadow: 0 12px 30px rgba(255,255,255, 0.4);
        }

        .club-footer {
          background: rgba(0,0,0,0.1);
          padding: 30px 20px;
          text-align: center;
          color: white;
          backdrop-filter: blur(10px);
        }

        .club-footer p {
          margin: 0;
          font-size: 0.9rem;
          opacity: 0.8;
        }

        @media (max-width: 768px) {
          .club-title {
            font-size: 2.5rem;
          }

          .club-subtitle {
            font-size: 1.1rem;
          }

          .section-title {
            font-size: 2rem;
          }

          .benefits-grid {
            gap: 30px;
          }

          .benefit-card {
            width: 180px;
            height: 180px;
            padding: 30px 20px;
          }

          .benefit-icon {
            font-size: 3rem;
          }

          .benefit-card h3 {
            font-size: 0.9rem;
          }

          .benefit-card p {
            font-size: 0.7rem;
          }

          .navigation-grid {
            grid-template-columns: 1fr;
          }

          .nav-card {
            padding: 40px 30px;
            min-height: 280px;
          }

          .nav-card-icon {
            font-size: 3.5rem;
          }

          .nav-card h3 {
            font-size: 1.6rem;
          }

          .club-logo {
            padding: 25px;
            border: 3px solid #FFD700;
          }

          .club-logo img {
            width: 130px;
          }
        }
      `}</style>
    </>
  )
}
