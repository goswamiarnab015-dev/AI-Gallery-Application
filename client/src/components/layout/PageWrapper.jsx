import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import './PageWrapper.css';

/** App shell shared by every page: navigation bar, page content, footer. */
export default function PageWrapper() {
  return (
    <div className="shell">
      <Navbar />
      <main className="shell__main">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

// Re-exported so existing imports keep working.
export { default as PageHeader } from './PageHeader';
