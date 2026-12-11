import { Check, Film, MessageCircle, Shirt, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { PRODUCT_COLORS, type Product, type SiteSettings } from '../types';
import { buildProductWhatsAppMessage, buildWhatsAppLink, safeImageSrc } from '../utils/whatsapp';

interface ProductDetailModalProps {
  product: Product | null;
  settings: SiteSettings;
  onClose: () => void;
  onEnquireProduct: (product: Product, color: string, size: string) => void;
}

export function ProductDetailModal({
  product,
  settings,
  onClose,
  onEnquireProduct,
}: ProductDetailModalProps) {
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [showVideo, setShowVideo] = useState(false);
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    if (product) {
      setActiveImageIdx(0);
      setShowVideo(false);
      setSelectedColor(product.colors[0] || 'Black');
      setSelectedSize(product.sizes[0] || 'M');
      setImgError(false);
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const activeImage = safeImageSrc(product.images[activeImageIdx] || product.images[0]);
  const safeVideo = safeImageSrc(product.videoUrl);
  const whatsappUrl = buildWhatsAppLink(
    settings.whatsappNumber,
    buildProductWhatsAppMessage(product, selectedColor, selectedSize),
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-modal-title"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl border border-slate-200 max-w-4xl w-full max-h-[92vh] overflow-y-auto shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 sticky top-0 bg-white z-10">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="font-semibold text-slate-900">VELKOR</span>
            <span aria-hidden="true">·</span>
            <span>{product.productType}</span>
            <span aria-hidden="true">·</span>
            <span>{product.fabricType}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 inline-flex items-center justify-center rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
            aria-label="Close product details"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-6 sm:p-8">
          {/* Left Gallery (Photos + Optional Video) */}
          <div className="space-y-3">
            <div className="aspect-[4/3] w-full rounded-lg bg-slate-100 border border-slate-200 overflow-hidden">
              {showVideo && safeVideo ? (
                <video
                  src={safeVideo}
                  controls
                  autoPlay
                  muted
                  loop
                  playsInline
                  className="w-full h-full object-cover bg-slate-950"
                />
              ) : activeImage && !imgError ? (
                <img
                  src={activeImage}
                  alt={product.name}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-slate-500">
                  <Shirt className="w-12 h-12 mb-2 text-slate-400" />
                  <span className="font-display font-semibold text-slate-700">VELKOR {product.productType}</span>
                </div>
              )}
            </div>

            {product.images.length > 1 || safeVideo ? (
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {product.images.map((imgUrl, idx) => (
                  <button
                    key={`${imgUrl}-${idx}`}
                    type="button"
                    onClick={() => {
                      setShowVideo(false);
                      setActiveImageIdx(idx);
                      setImgError(false);
                    }}
                    className={`w-16 h-12 rounded-md overflow-hidden border-2 shrink-0 cursor-pointer ${
                      !showVideo && activeImageIdx === idx
                        ? 'border-blue-700'
                        : 'border-slate-200 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={safeImageSrc(imgUrl)}
                      alt={`${product.name} view ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}

                {safeVideo ? (
                  <button
                    type="button"
                    onClick={() => setShowVideo(true)}
                    className={`h-12 px-3 rounded-md border-2 shrink-0 inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer ${
                      showVideo
                        ? 'border-blue-700 bg-blue-50 text-blue-700'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <Film className="w-4 h-4" />
                    <span>Video</span>
                  </button>
                ) : null}
              </div>
            ) : null}

            <div className="text-xs text-slate-500 bg-slate-50 border border-slate-200 rounded-md p-3">
              Factory Direct Supply · Subtle VELKOR branding or Custom Private Label tags available on bulk orders.
            </div>
          </div>

          {/* Right Contiguous Purchase / Enquiry Module */}
          <div className="flex flex-col justify-between gap-6">
            <div className="space-y-5">
              <div>
                <div className="flex items-center gap-2 text-xs text-slate-500 mb-1.5">
                  <span>{product.productType}</span>
                  <span aria-hidden="true">·</span>
                  <span>{product.fabricType}</span>
                  <span aria-hidden="true">·</span>
                  <span className={product.inStock ? 'text-emerald-700 font-semibold' : 'text-amber-700 font-semibold'}>
                    {product.inStock ? 'In Stock (Ready Dispatch)' : 'Out of Stock'}
                  </span>
                </div>
                <h2 id="pdp-modal-title" className="font-display text-2xl font-bold text-slate-900 leading-tight">
                  {product.name}
                </h2>
              </div>

              <div className="flex items-baseline gap-2 border-y border-slate-200 py-3">
                <span className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
                  ₹{product.price}
                </span>
                <span className="text-sm text-slate-500">per piece (Ex-Factory Wholesale)</span>
              </div>

              <p className="text-sm text-slate-600 leading-relaxed">{product.description}</p>

              <div className="space-y-2">
                <div className="text-xs font-semibold text-slate-700">
                  Color: <span className="font-normal text-slate-600">{selectedColor}</span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {product.colors.map((colorName) => {
                    const colorInfo = PRODUCT_COLORS.find((c) => c.name === colorName);
                    const isSelected = selectedColor === colorName;
                    return (
                      <button
                        key={colorName}
                        type="button"
                        onClick={() => setSelectedColor(colorName)}
                        className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-md border text-xs font-medium transition-colors cursor-pointer ${
                          isSelected
                            ? 'border-slate-900 bg-slate-900 text-white'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-400'
                        }`}
                      >
                        <span
                          className="w-3 h-3 rounded-full border border-slate-300"
                          style={{ backgroundColor: colorInfo?.hex || '#334155' }}
                        />
                        <span>{colorName}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-semibold text-slate-700">
                  Available Sizes: <span className="font-normal text-slate-600">{selectedSize}</span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {product.sizes.map((size) => {
                    const isSelected = selectedSize === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setSelectedSize(size)}
                        className={`min-w-[44px] h-10 px-3 rounded-md border font-mono text-xs font-semibold transition-colors cursor-pointer ${
                          isSelected
                            ? 'border-blue-700 bg-blue-700 text-white'
                            : 'border-slate-200 bg-white text-slate-800 hover:border-slate-400'
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => onEnquireProduct(product, selectedColor, selectedSize)}
                  className="w-full py-2.5 px-4 rounded-md bg-slate-900 text-white text-sm font-semibold hover:bg-blue-700 transition-colors cursor-pointer"
                >
                  Enquire Now
                </button>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 px-4 rounded-md bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-500 transition-colors inline-flex items-center justify-center gap-2"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Order on WhatsApp</span>
                </a>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Min 6 pcs bulk order: 10% discount (+ GST) · 6–10 days delivery · 7-day defect return (opening video required)</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
