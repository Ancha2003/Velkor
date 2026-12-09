import { ArrowRight, Box, Factory, Layers, MapPin, MessageCircle, Phone, Tags, Truck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { EnquiryForm } from '../components/EnquiryForm';
import { ProductCard } from '../components/ProductCard';
import { DEFAULT_PAGE_CONTENT } from '../defaultContent';
import { FABRIC_TYPES, type FabricType, type Product, type SiteSettings } from '../types';
import { buildWhatsAppLink, safeImageSrc } from '../utils/whatsapp';

interface HomePageProps {
  products: Product[];
  loading: boolean;
  settings: SiteSettings;
  onNavigate: (path: string) => void;
  onSelectProduct: (product: Product) => void;
  onEnquireProduct: (product: Product) => void;
  onSelectFabricCollection: (fabric: FabricType) => void;
}

const DEFAULT_HERO_SLIDES = [
  '/src/assets/images/hero_velkor_studio_1796622987566.jpg',
  '/src/assets/images/tshirt_lycra_navy_1796622988703.jpg',
  '/src/assets/images/lower_lycra_olive_1796622988892.jpg',
];

const WHY_ICONS = [Factory, Box, Tags, Truck];

export function HomePage({
  products,
  loading,
  settings,
  onNavigate,
  onSelectProduct,
  onEnquireProduct,
  onSelectFabricCollection,
}: HomePageProps) {
  const [slideIndex, setSlideIndex] = useState(0);
  const [videoFailed, setVideoFailed] = useState(false);

  const pc = settings.pageContent || DEFAULT_PAGE_CONTENT;
  const homeContent = pc.home || DEFAULT_PAGE_CONTENT.home;
  const fabricSpecs = pc.fabrics?.specs || DEFAULT_PAGE_CONTENT.fabrics.specs;

  const heroSlides =
    settings.heroImages && settings.heroImages.length > 0
      ? settings.heroImages.map((u) => safeImageSrc(u)).filter(Boolean)
      : DEFAULT_HERO_SLIDES;

  const activeSlides = heroSlides.length > 0 ? heroSlides : DEFAULT_HERO_SLIDES;
  const safeVideo = safeImageSrc(settings.heroVideoUrl);
  const showVideo = settings.heroMediaMode === 'video' && Boolean(safeVideo) && !videoFailed;

  useEffect(() => {
    setVideoFailed(false);
  }, [settings.heroVideoUrl, settings.heroMediaMode]);

  useEffect(() => {
    if (showVideo || activeSlides.length <= 1) return;
    const timer = window.setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % activeSlides.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [showVideo, activeSlides.length]);

  const featuredProducts = products.filter((p) => p.featured).slice(0, 6);
  const displayProducts = featuredProducts.length > 0 ? featuredProducts : products.slice(0, 6);

  return (
    <div>
      {/* 1. Full-Screen Edge-to-Edge Hero (Video / Image Slider) */}
      <section className="relative w-full min-h-[78vh] sm:min-h-[84vh] flex items-center justify-center overflow-hidden bg-slate-950">
        {showVideo ? (
          <video
            key={safeVideo}
            src={safeVideo}
            poster={activeSlides[0]}
            autoPlay
            muted
            loop
            playsInline
            onError={() => setVideoFailed(true)}
            className="absolute inset-0 w-full h-full object-cover"
          />
        ) : (
          <div className="absolute inset-0">
            {activeSlides.map((src, idx) => (
              <img
                key={`${src}-${idx}`}
                src={src}
                alt={`VELKOR T-Shirts and Lowers showcase ${idx + 1}`}
                referrerPolicy="no-referrer"
                className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${
                  idx === slideIndex % activeSlides.length ? 'opacity-100' : 'opacity-0'
                }`}
              />
            ))}
          </div>
        )}

        <div
          className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/60 to-slate-950/45"
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center space-y-6">
          <div className="space-y-3">
            <p className="font-mono text-xs sm:text-sm font-medium tracking-wide text-slate-200">
              Factory Direct · ₹250 – ₹300 Wholesale · Basti, UP
            </p>
            <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-white">
              {settings.heroHeadline || 'VELKOR'}
            </h1>
            <p className="font-display text-xl sm:text-2xl lg:text-3xl font-medium text-slate-100 max-w-2xl mx-auto">
              {settings.heroSubheadline || 'T-Shirts & Lowers Manufacturer & Wholesaler'}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-3">
            <button
              type="button"
              onClick={() => onNavigate('/t-shirts')}
              className="w-full sm:w-auto min-h-[48px] px-7 py-3 rounded-lg bg-white text-slate-950 text-base font-bold hover:bg-slate-100 transition-colors inline-flex items-center justify-center gap-2 shadow-lg cursor-pointer"
            >
              <span>Explore Products</span>
              <ArrowRight className="w-5 h-5" />
            </button>

            <a
              href={buildWhatsAppLink(
                settings.whatsappNumber,
                'Hello VELKOR Team, I want to enquire about wholesale T-Shirts and Lowers.',
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto min-h-[48px] px-7 py-3 rounded-lg bg-emerald-600 text-white text-base font-bold hover:bg-emerald-500 transition-colors inline-flex items-center justify-center gap-2 shadow-lg"
            >
              <MessageCircle className="w-5 h-5" />
              <span>WhatsApp Enquiry</span>
            </a>

            <button
              type="button"
              onClick={() => onNavigate('/wholesale')}
              className="w-full sm:w-auto min-h-[48px] px-6 py-3 rounded-lg border border-white/40 bg-white/10 backdrop-blur-xs text-white text-sm font-semibold hover:bg-white/20 transition-colors cursor-pointer"
            >
              Wholesale Order
            </button>
          </div>
        </div>

        {!showVideo && activeSlides.length > 1 ? (
          <div className="absolute bottom-5 inset-x-0 z-10 flex items-center justify-center gap-2">
            {activeSlides.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setSlideIndex(idx)}
                aria-label={`Show banner slide ${idx + 1}`}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  idx === slideIndex % activeSlides.length
                    ? 'w-7 bg-white'
                    : 'w-2 bg-white/45 hover:bg-white/75'
                }`}
              />
            ))}
          </div>
        ) : null}
      </section>

      {/* 2. Shop by Category (2 Large Visual Cards) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14">
        <div className="flex items-end justify-between gap-4 mb-6">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Shop by Category
          </h2>
          <span className="font-mono text-xs sm:text-sm text-slate-500">Only 2 Core Lines</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <button
            type="button"
            onClick={() => onNavigate('/t-shirts')}
            className="group relative aspect-[16/10] rounded-xl overflow-hidden border border-slate-200 bg-slate-900 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-700"
          >
            <img
              src={safeImageSrc(homeContent.categoryTshirtsImage) || DEFAULT_PAGE_CONTENT.home.categoryTshirtsImage}
              alt={homeContent.categoryTshirtsTitle}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/30 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 flex items-end justify-between gap-4 text-white">
              <div>
                <p className="text-xs font-mono text-slate-200">{homeContent.categoryTshirtsTag}</p>
                <h3 className="font-display text-2xl sm:text-3xl font-bold mt-1">
                  {homeContent.categoryTshirtsTitle}
                </h3>
              </div>
              <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white text-slate-900 text-xs sm:text-sm font-bold shrink-0">
                <span>View All</span>
                <ArrowRight className="w-4 h-4" />
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('/lowers')}
            className="group relative aspect-[16/10] rounded-xl overflow-hidden border border-slate-200 bg-slate-900 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-700"
          >
            <img
              src={safeImageSrc(homeContent.categoryLowersImage) || DEFAULT_PAGE_CONTENT.home.categoryLowersImage}
              alt={homeContent.categoryLowersTitle}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/30 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 flex items-end justify-between gap-4 text-white">
              <div>
                <p className="text-xs font-mono text-slate-200">{homeContent.categoryLowersTag}</p>
                <h3 className="font-display text-2xl sm:text-3xl font-bold mt-1">
                  {homeContent.categoryLowersTitle}
                </h3>
              </div>
              <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white text-slate-900 text-xs sm:text-sm font-bold shrink-0">
                <span>View All</span>
                <ArrowRight className="w-4 h-4" />
              </span>
            </div>
          </button>
        </div>
      </section>

      {/* 3. Fabric Collections (4 Clean Visual Cards) */}
      <section className="bg-white border-y border-slate-200 py-12 sm:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4 mb-6">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
              Fabric Collections
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('/fabrics')}
              className="text-sm font-semibold text-blue-700 hover:text-blue-800 inline-flex items-center gap-1 cursor-pointer"
            >
              <span>All 4 Fabrics</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {FABRIC_TYPES.map((fabric, idx) => {
              const spec = fabricSpecs[fabric];
              return (
                <button
                  key={fabric}
                  type="button"
                  onClick={() => onSelectFabricCollection(fabric)}
                  className="group text-left bg-slate-50 border border-slate-200 rounded-xl p-5 sm:p-6 hover:bg-slate-900 hover:border-slate-900 hover:text-white transition-all flex flex-col justify-between gap-4 cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-slate-500 group-hover:text-slate-300">
                      0{idx + 1}
                    </span>
                    <Layers className="w-5 h-5 text-blue-700 group-hover:text-blue-400" />
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-bold">{fabric}</h3>
                    <p className="text-xs text-slate-600 group-hover:text-slate-300 mt-1">
                      {spec ? `${spec.gsm} · ${spec.stretch}` : ''}
                    </p>
                  </div>
                  <span className="text-xs font-semibold inline-flex items-center gap-1 text-blue-700 group-hover:text-white">
                    <span>View Styles</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Featured Products Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
              Featured Wholesale Products
            </h2>
            <p className="font-mono text-xs sm:text-sm text-slate-600 mt-1">
              Ex-Factory Price Range: ₹250 – ₹300
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate('/t-shirts')}
              className="px-4 py-2 rounded-lg bg-white border border-slate-200 text-xs sm:text-sm font-semibold text-slate-800 hover:bg-slate-100 cursor-pointer"
            >
              T-Shirts
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/lowers')}
              className="px-4 py-2 rounded-lg bg-white border border-slate-200 text-xs sm:text-sm font-semibold text-slate-800 hover:bg-slate-100 cursor-pointer"
            >
              Lowers
            </button>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-80 bg-slate-200/70 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                whatsappNumber={settings.whatsappNumber}
                onSelect={onSelectProduct}
                onEnquire={onEnquireProduct}
              />
            ))}
          </div>
        )}
      </section>

      {/* 5. Why VELKOR (4 Concise Icon Cards) */}
      <section className="bg-white border-y border-slate-200 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mb-6">
            Why VELKOR
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {(homeContent.whyItems || DEFAULT_PAGE_CONTENT.home.whyItems).slice(0, 4).map((item, idx) => {
              const IconComp = WHY_ICONS[idx % WHY_ICONS.length];
              return (
                <div key={idx} className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-2.5">
                  <IconComp className="w-6 h-6 text-blue-700" />
                  <h3 className="font-display text-base font-bold text-slate-900">{item.title}</h3>
                  <p className="font-mono text-xs text-slate-600">{item.subtitle}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. Quick Enquiry & Basti Factory Address */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 bg-slate-900 text-white rounded-xl p-6 sm:p-8 space-y-6">
            <div>
              <p className="font-mono text-xs text-blue-400">Factory &amp; Wholesale Office</p>
              <h2 className="font-display text-2xl font-bold mt-1">Visit or Call VELKOR</h2>
            </div>

            <div className="space-y-4 text-sm text-slate-200">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
                <span>{pc.contact?.factoryAddress || DEFAULT_PAGE_CONTENT.contact.factoryAddress}</span>
              </div>
              <a
                href={`tel:${settings.contactPhone.replace(/\s+/g, '')}`}
                className="flex items-center gap-3 font-mono hover:text-white"
              >
                <Phone className="w-5 h-5 text-blue-400 shrink-0" />
                <span>{settings.contactPhone}</span>
              </a>
            </div>

            <a
              href={buildWhatsAppLink(
                settings.whatsappNumber,
                'Hello VELKOR Team, I want to place a wholesale enquiry.',
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full min-h-[48px] px-5 py-3 rounded-lg bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-500 transition-colors inline-flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-5 h-5" />
              <span>Chat on WhatsApp</span>
            </a>
          </div>

          <div className="lg:col-span-7">
            <EnquiryForm
              source="wholesale"
              settings={settings}
              heading="Quick Wholesale Enquiry"
              subheading="Enter your name, phone, and required pieces."
            />
          </div>
        </div>
      </section>
    </div>
  );
}
