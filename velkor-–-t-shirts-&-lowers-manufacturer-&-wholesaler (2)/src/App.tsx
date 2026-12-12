import { MessageCircle } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { CatalogSection } from './components/CatalogSection';
import { type EnquiryPrefill } from './components/EnquiryForm';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { ProductDetailModal } from './components/ProductDetailModal';
import { AboutPage } from './pages/AboutPage';
import { AdminPage } from './pages/AdminPage';
import { ContactPage } from './pages/ContactPage';
import { FabricsPage } from './pages/FabricsPage';
import { HomePage } from './pages/HomePage';
import { PolicyPage } from './pages/PolicyPages';
import { WholesalePage } from './pages/WholesalePage';
import { DEFAULT_SETTINGS } from './defaultContent';
import type { FabricType, Product, SiteSettings } from './types';
import { buildWhatsAppLink } from './utils/whatsapp';

const ROUTE_TITLES: Record<string, string> = {
  '/': 'VELKOR – T-Shirts & Lowers Manufacturer & Wholesaler',
  '/t-shirts': 'Wholesale T-Shirts | VELKOR Manufacturing',
  '/lowers': 'Wholesale Lowers & Track Pants | VELKOR Manufacturing',
  '/fabrics': 'Fabric Collections (NS Terry, 4-Way Lycra NS, Nylon Spandex Terry, Cotton) | VELKOR',
  '/wholesale': 'Custom Manufacturing & Private Label Wholesale | VELKOR',
  '/about': 'About VELKOR Factory | Basti, Uttar Pradesh',
  '/contact': 'Contact & Bulk Enquiry | VELKOR',
  '/privacy-policy': 'Privacy Policy | VELKOR',
  '/terms': 'Terms & Conditions | VELKOR',
  '/shipping-policy': 'Shipping, Return & Bulk Policy | VELKOR',
  '/admin': 'Owner Admin Dashboard | VELKOR',
};

const ROUTE_DESCRIPTIONS: Record<string, string> = {
  '/': 'Direct factory wholesale T-Shirts and Lowers in NS Terry, 4-Way Lycra NS, Nylon Spandex Terry, and Cotton. Request bulk quotes from VELKOR Basti.',
  '/t-shirts': 'Explore VELKOR wholesale T-Shirts in NS Terry, 4-Way Lycra NS, Nylon Spandex Terry, and Cotton starting from ₹250–₹300 per piece.',
  '/lowers': 'Shop bulk track pants and lowers manufactured by VELKOR across NS Terry, 4-Way Lycra NS, Nylon Spandex Terry, and Cotton.',
  '/fabrics': 'Compare VELKOR fabrics: NS Terry, 4-Way Lycra NS, Nylon Spandex Terry, and Cotton with GSM specs and stretch performance.',
  '/wholesale': 'Custom garment manufacturing and private-label wholesale from VELKOR Basti. Flat 10% bulk discount on 6+ pieces plus GST.',
  '/about': 'Learn about VELKOR garment manufacturing unit in Harraiya, Basti, Uttar Pradesh producing quality wholesale T-Shirts and Lowers.',
  '/contact': 'Contact VELKOR wholesale desk in Basti, UP via phone, email, or WhatsApp for bulk T-Shirts and Lowers pricing.',
};

export default function App() {
  const [currentPath, setCurrentPath] = useState<string>(() => window.location.pathname || '/');
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [enquiryPrefill, setEnquiryPrefill] = useState<EnquiryPrefill | null>(null);
  const [selectedFabricFilter, setSelectedFabricFilter] = useState<FabricType | 'All'>('All');

  const fetchStoreData = useCallback(async () => {
    try {
      const [prodRes, setRes] = await Promise.all([fetch('/api/products'), fetch('/api/settings')]);
      if (prodRes.ok) {
        const prodData = (await prodRes.json()) as { products?: Product[] };
        setProducts(prodData.products || []);
      }
      if (setRes.ok) {
        const setData = (await setRes.json()) as { settings?: Partial<SiteSettings> };
        if (setData.settings) {
          setSettings((prev) => ({ ...prev, ...setData.settings }));
        }
      }
    } finally {
      setLoadingProducts(false);
    }
  }, []);

  useEffect(() => {
    void fetchStoreData();
  }, [fetchStoreData]);

  useEffect(() => {
    const onPopState = () => {
      setCurrentPath(window.location.pathname || '/');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    const cleanPath = currentPath.replace(/\/+$/, '') || '/';
    const pageTitle = ROUTE_TITLES[cleanPath] || ROUTE_TITLES['/'];
    const pageDesc = ROUTE_DESCRIPTIONS[cleanPath] || ROUTE_DESCRIPTIONS['/'];
    const canonicalUrl = `${window.location.origin}${cleanPath}`;

    document.title = pageTitle;

    const setMeta = (selector: string, attrName: 'name' | 'property', key: string, content: string) => {
      let el = document.querySelector(selector) as HTMLMetaElement | null;
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attrName, key);
        document.head.appendChild(el);
      }
      el.content = content;
    };

    setMeta('meta[name="description"]', 'name', 'description', pageDesc);
    setMeta('meta[property="og:title"]', 'property', 'og:title', pageTitle);
    setMeta('meta[property="og:description"]', 'property', 'og:description', pageDesc);
    setMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
    setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', pageTitle);
    setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', pageDesc);
    setMeta('meta[name="robots"]', 'name', 'robots', cleanPath === '/admin' ? 'noindex, nofollow' : 'index, follow');

    let canonicalEl = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonicalEl) {
      canonicalEl = document.createElement('link');
      canonicalEl.rel = 'canonical';
      document.head.appendChild(canonicalEl);
    }
    canonicalEl.href = canonicalUrl;
  }, [currentPath]);

  const navigate = useCallback((path: string) => {
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setCurrentPath(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleEnquireFromProduct = (product: Product, color?: string, size?: string) => {
    setSelectedProduct(null);
    const details = [color ? `Color: ${color}` : '', size ? `Size: ${size}` : '']
      .filter(Boolean)
      .join(', ');
    setEnquiryPrefill({
      productName: product.name,
      productRequirement: product.productType,
      fabricPreference: product.fabricType,
      message: details
        ? `Enquiring for ${product.name} (${product.fabricType}, ₹${product.price}/pc). Preferred ${details}.`
        : `Enquiring for ${product.name} (${product.fabricType}, ₹${product.price}/pc).`,
    });
    navigate('/contact');
  };

  const handleSelectFabricCollection = (fabric: FabricType) => {
    setSelectedFabricFilter(fabric);
    navigate('/fabrics');
  };

  const normalizedPath = currentPath.replace(/\/+$/, '') || '/';
  const isAdminRoute = normalizedPath === '/admin';

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 overflow-x-hidden">
      <Navbar
        currentPath={normalizedPath}
        onNavigate={navigate}
        announcementText={isAdminRoute ? undefined : settings.announcementText}
        logoUrl={settings.logoUrl}
      />

      <main className="flex-1">
        {normalizedPath === '/' ? (
          <HomePage
            products={products}
            loading={loadingProducts}
            settings={settings}
            onNavigate={navigate}
            onSelectProduct={setSelectedProduct}
            onEnquireProduct={(p) => handleEnquireFromProduct(p)}
            onSelectFabricCollection={handleSelectFabricCollection}
          />
        ) : normalizedPath === '/t-shirts' ? (
          <CatalogSection
            products={products}
            loading={loadingProducts}
            whatsappNumber={settings.whatsappNumber}
            lockedProductType="T-Shirts"
            title="Wholesale T-Shirts"
            subtitle="NS Terry, 4-Way Lycra NS, Nylon Spandex Terry & Cotton · ₹250 – ₹300"
            onSelectProduct={setSelectedProduct}
            onEnquireProduct={(p) => handleEnquireFromProduct(p)}
          />
        ) : normalizedPath === '/lowers' ? (
          <CatalogSection
            products={products}
            loading={loadingProducts}
            whatsappNumber={settings.whatsappNumber}
            lockedProductType="Lowers"
            title="Wholesale Lowers & Track Pants"
            subtitle="All 4 fabrics · Sizes S–XXL · ₹250 – ₹300"
            onSelectProduct={setSelectedProduct}
            onEnquireProduct={(p) => handleEnquireFromProduct(p)}
          />
        ) : normalizedPath === '/fabrics' ? (
          <FabricsPage
            products={products}
            settings={settings}
            initialFabric={selectedFabricFilter}
            onSelectProduct={setSelectedProduct}
            onEnquireProduct={(p) => handleEnquireFromProduct(p)}
          />
        ) : normalizedPath === '/wholesale' ? (
          <WholesalePage settings={settings} />
        ) : normalizedPath === '/about' ? (
          <AboutPage settings={settings} onNavigate={navigate} />
        ) : normalizedPath === '/contact' ? (
          <ContactPage settings={settings} prefill={enquiryPrefill} />
        ) : normalizedPath === '/privacy-policy' ? (
          <PolicyPage type="privacy" settings={settings} />
        ) : normalizedPath === '/terms' ? (
          <PolicyPage type="terms" settings={settings} />
        ) : normalizedPath === '/shipping-policy' ? (
          <PolicyPage type="shipping" settings={settings} />
        ) : normalizedPath === '/admin' ? (
          <AdminPage products={products} settings={settings} onRefreshStore={fetchStoreData} />
        ) : (
          <HomePage
            products={products}
            loading={loadingProducts}
            settings={settings}
            onNavigate={navigate}
            onSelectProduct={setSelectedProduct}
            onEnquireProduct={(p) => handleEnquireFromProduct(p)}
            onSelectFabricCollection={handleSelectFabricCollection}
          />
        )}
      </main>

      <Footer settings={settings} onNavigate={navigate} />

      <ProductDetailModal
        product={selectedProduct}
        settings={settings}
        onClose={() => setSelectedProduct(null)}
        onEnquireProduct={handleEnquireFromProduct}
      />

      {!isAdminRoute ? (
        <a
          href={buildWhatsAppLink(
            settings.whatsappNumber,
            'Hello VELKOR Team, I would like to enquire about wholesale T-Shirts and Lowers.',
          )}
          target="_blank"
          rel="noopener noreferrer"
          className="fixed bottom-4 right-4 z-30 inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-emerald-600 text-white text-xs sm:text-sm font-semibold shadow-lg hover:bg-emerald-500 transition-colors"
          aria-label="Chat with VELKOR on WhatsApp"
        >
          <MessageCircle className="w-4 h-4 shrink-0" />
          <span className="hidden sm:inline">WhatsApp Order</span>
        </a>
      ) : null}
    </div>
  );
}
