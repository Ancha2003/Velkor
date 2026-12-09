import { MessageCircle, Shirt } from 'lucide-react';
import { useState } from 'react';
import { PRODUCT_COLORS, type Product } from '../types';
import { buildProductWhatsAppMessage, buildWhatsAppLink, safeImageSrc } from '../utils/whatsapp';

interface ProductCardProps {
  product: Product;
  whatsappNumber?: string;
  onSelect: (product: Product) => void;
  onEnquire: (product: Product) => void;
}

export function ProductCard({
  product,
  whatsappNumber = '919214071805',
  onSelect,
  onEnquire,
}: ProductCardProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const primaryImage = safeImageSrc(product.images[0]);
  const waHref = buildWhatsAppLink(whatsappNumber, buildProductWhatsAppMessage(product));

  return (
    <article className="group bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      {/* Studio Image Container (4:3) */}
      <button
        type="button"
        onClick={() => onSelect(product)}
        className="relative aspect-[4/3] w-full bg-slate-100 overflow-hidden text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-700"
      >
        {primaryImage && !imgFailed ? (
          <img
            src={primaryImage}
            alt={`${product.name} – ${product.fabricType}`}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 text-slate-500 p-6 text-center">
            <Shirt className="w-10 h-10 mb-2 text-slate-400" />
            <span className="font-display text-sm font-semibold text-slate-700">VELKOR</span>
            <span className="text-xs text-slate-500 mt-0.5">{product.fabricType}</span>
          </div>
        )}
      </button>

      {/* Content */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-1.5">
          {/* Clean unboxed metadata line */}
          <div className="flex items-center flex-wrap gap-1.5 text-xs text-slate-500">
            <span className="font-semibold text-slate-700">{product.productType}</span>
            <span aria-hidden="true">·</span>
            <span className="font-medium text-blue-700">{product.fabricType}</span>
            <span aria-hidden="true">·</span>
            <span className={product.inStock ? 'text-emerald-700 font-medium' : 'text-amber-700 font-medium'}>
              {product.inStock ? 'In Stock' : 'Out of Stock'}
            </span>
            {product.videoUrl ? (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-slate-700 font-medium">Video</span>
              </>
            ) : null}
          </div>

          <h3 className="font-display text-base sm:text-lg font-bold text-slate-900 leading-snug">
            <button
              type="button"
              onClick={() => onSelect(product)}
              className="text-left hover:text-blue-700 transition-colors cursor-pointer"
            >
              {product.name}
            </button>
          </h3>
        </div>

        <div className="space-y-3 pt-3 border-t border-slate-100">
          {/* Price + Color swatches + Sizes */}
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="font-mono text-xl font-bold text-slate-900 tabular-nums">
                ₹{product.price}
              </span>
              <span className="text-xs text-slate-500 ml-1">/ pc</span>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1" aria-label="Available colors">
                {product.colors.slice(0, 4).map((colorName) => {
                  const colorObj = PRODUCT_COLORS.find((c) => c.name === colorName);
                  return (
                    <span
                      key={colorName}
                      title={colorName}
                      className="w-3.5 h-3.5 rounded-full border border-slate-300 inline-block"
                      style={{ backgroundColor: colorObj?.hex || '#334155' }}
                    />
                  );
                })}
              </div>
              <span className="text-xs text-slate-400">|</span>
              <span className="font-mono text-xs text-slate-600">
                {product.sizes[0]}–{product.sizes[product.sizes.length - 1]}
              </span>
            </div>
          </div>

          {/* Direct Enquire & WhatsApp tap-friendly buttons */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onEnquire(product)}
              className="h-10 px-3 text-xs sm:text-sm font-semibold text-white bg-slate-900 rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap cursor-pointer"
            >
              Enquire
            </button>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="h-10 px-3 text-xs sm:text-sm font-semibold text-white bg-emerald-600 rounded-lg hover:bg-emerald-500 transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}
