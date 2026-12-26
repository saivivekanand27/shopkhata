import { Link } from 'react-router-dom';
import AnimatedWordmark from '../components/AnimatedWordmark';
import BrandLogo from '../components/BrandLogo';
import ShopIllustration from '../components/ShopIllustration';

export default function WelcomePage() {
  return (
    <main className="welcome-stage">
      <div className="welcome-top">
        <BrandLogo />
        <Link to="/app" className="text-sm font-semibold text-ink underline decoration-terracotta underline-offset-4">
          Open App
        </Link>
      </div>
      <section className="welcome-content">
        <div className="welcome-copy">
          <AnimatedWordmark />
          <p className="welcome-headline">Your shop accounts,<br />simplified.</p>
          <p className="welcome-description">
            Track daily sales, customer credit, expenses and cash closing in one place.
          </p>
          <Link to="/app" className="welcome-cta">Open ShopKhata <span aria-hidden="true">→</span></Link>
        </div>
        <ShopIllustration className="welcome-art" />
      </section>
    </main>
  );
}
