import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { CmsProvider } from './context/CmsContext';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { BrandsPage } from './pages/BrandsPage';
import { BrandDetailPage } from './pages/BrandDetailPage';
import { PortfolioPage } from './pages/PortfolioPage';
import { ClientsPage } from './pages/ClientsPage';
import { NewsPage } from './pages/NewsPage';
import { NewsDetailPage } from './pages/NewsDetailPage';
import { ContactPage } from './pages/ContactPage';
import { AdminPage } from './pages/AdminPage';

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <CmsProvider>
          <BrowserRouter>
            <Routes>
              {/* Primary Root Entry: Full-Viewport CMS Backend Portal */}
              <Route path="/" element={<AdminPage />} />
              <Route path="/admin" element={<AdminPage />} />
              <Route path="/admin/*" element={<AdminPage />} />

              {/* Public Corporate Website (embedded inside CMS Web Preview tab & accessible directly at /site) */}
              <Route path="/site" element={<Layout />}>
                <Route index element={<HomePage />} />
                <Route path="about" element={<AboutPage />} />
                <Route path="brands" element={<BrandsPage />} />
                <Route path="brands/:brandSlug" element={<BrandDetailPage />} />
                <Route path="services" element={<Navigate to="/site/brands" replace />} />
                <Route path="portfolio" element={<PortfolioPage />} />
                <Route path="clients" element={<ClientsPage />} />
                <Route path="news" element={<NewsPage />} />
                <Route path="news/:articleSlug" element={<NewsDetailPage />} />
                <Route path="contact" element={<ContactPage />} />
                <Route path="*" element={<Navigate to="/site" replace />} />
              </Route>

              {/* Fallback to CMS Backend Portal */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </CmsProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}
