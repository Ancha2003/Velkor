import { Check } from 'lucide-react';
import { useState } from 'react';
import { ProductCard } from '../components/ProductCard';
import { DEFAULT_PAGE_CONTENT } from '../defaultContent';
import { FABRIC_TYPES, type FabricType, type Product, type SiteSettings } from '../types';

interface FabricsPageProps {
  products: Product[];
  settings: SiteSettings;
  initialFabric?: FabricType | 'All';
  onSelectProduct: (product: Product) => void;
  onEnquireProduct: (product: Product) => void;
}

export function FabricsPage({
  products,
  settings,
  initialFabric = 'All',
  onSelectProduct,
  onEnquireProduct,
}: FabricsPageProps) {
  const [activeFabric, setActiveFabric] = useState<FabricType | 'All'>(initialFabric);
  const fabricsContent = settings.pageContent?.fabrics || DEFAULT_PAGE_CONTENT.fabrics;
  const specsMap = fabricsContent.specs || DEFAULT_PAGE_CONTENT.fabrics.specs;

  const visibleFabrics = activeFabric === 'All' ? FABRIC_TYPES : [activeFabric];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="space-y-3">
        <h1 className="font-display text-3xl font-bold text-slate-900">
          {fabricsContent.heading}
        </h1>
        <p className="text-sm sm:text-base text-slate-600 max-w-2xl">{fabricsContent.description}</p>

        <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
          {(['All', ...FABRIC_TYPES] as const).map((fabric) => {
            const active = activeFabric === fabric;
            return (
              <button
                key={fabric}
                type="button"
                onClick={() => setActiveFabric(fabric)}
                className={`px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {fabric === 'All' ? 'All 4 Fabrics' : fabric}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-10">
        {visibleFabrics.map((fabric) => {
          const spec = specsMap[fabric] || DEFAULT_PAGE_CONTENT.fabrics.specs[fabric];
          const fabricProducts = products.filter((p) => p.fabricType === fabric);

          return (
            <section key={fabric} className="space-y-5 pt-6 border-t border-slate-200 first:border-t-0 first:pt-0">
              <div className="bg-white border border-slate-200 rounded-lg p-5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
                <div className="lg:col-span-6 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-blue-700">
                    <span>{spec.gsm}</span>
                    <span aria-hidden="true">·</span>
                    <span>{spec.stretch}</span>
                  </div>
                  <h2 className="font-display text-xl font-bold text-slate-900">{fabric}</h2>
                  <p className="text-xs sm:text-sm text-slate-600">{spec.bestFor}</p>
                </div>

                <div className="lg:col-span-6 flex flex-wrap gap-x-5 gap-y-1.5">
                  {(spec.highlights || []).map((item) => (
                    <div key={item} className="flex items-center gap-1.5 text-xs sm:text-sm text-slate-700">
                      <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              {fabricProducts.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {fabricProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      whatsappNumber={settings.whatsappNumber}
                      onSelect={onSelectProduct}
                      onEnquire={onEnquireProduct}
                    />
                  ))}
                </div>
              ) : (
                <p className="text-xs sm:text-sm text-slate-500">
                  No active styles currently listed under {fabric}.
                </p>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
