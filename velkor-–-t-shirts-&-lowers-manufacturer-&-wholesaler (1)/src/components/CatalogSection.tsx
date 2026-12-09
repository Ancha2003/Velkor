import { RotateCcw, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  FABRIC_TYPES,
  PRODUCT_COLORS,
  PRODUCT_SIZES,
  PRODUCT_TYPES,
  type FabricType,
  type Product,
  type ProductColor,
  type ProductSize,
  type ProductType,
} from '../types';
import { ProductCard } from './ProductCard';

interface CatalogSectionProps {
  products: Product[];
  loading: boolean;
  whatsappNumber?: string;
  lockedProductType?: ProductType;
  initialFabric?: FabricType | 'All';
  title: string;
  subtitle: string;
  onSelectProduct: (product: Product) => void;
  onEnquireProduct: (product: Product) => void;
}

export function CatalogSection({
  products,
  loading,
  whatsappNumber,
  lockedProductType,
  initialFabric = 'All',
  title,
  subtitle,
  onSelectProduct,
  onEnquireProduct,
}: CatalogSectionProps) {
  const [selectedType, setSelectedType] = useState<ProductType | 'All'>(lockedProductType || 'All');
  const [selectedFabric, setSelectedFabric] = useState<FabricType | 'All'>(initialFabric);
  const [selectedColor, setSelectedColor] = useState<ProductColor | 'All'>('All');
  const [selectedSize, setSelectedSize] = useState<ProductSize | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const activeType = lockedProductType || selectedType;

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (activeType !== 'All' && p.productType !== activeType) return false;
      if (selectedFabric !== 'All' && p.fabricType !== selectedFabric) return false;
      if (selectedColor !== 'All' && !p.colors.includes(selectedColor)) return false;
      if (selectedSize !== 'All' && !p.sizes.includes(selectedSize)) return false;
      if (q) {
        const hay = `${p.name} ${p.fabricType} ${p.productType} ${p.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [products, activeType, selectedFabric, selectedColor, selectedSize, searchQuery]);

  const hasFilters =
    (!lockedProductType && selectedType !== 'All') ||
    selectedFabric !== 'All' ||
    selectedColor !== 'All' ||
    selectedSize !== 'All' ||
    searchQuery.trim() !== '';

  const resetFilters = () => {
    if (!lockedProductType) setSelectedType('All');
    setSelectedFabric('All');
    setSelectedColor('All');
    setSelectedSize('All');
    setSearchQuery('');
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 mb-6">
        <div>
          <h1 className="font-display text-3xl font-bold text-slate-900 tracking-tight">
            {title}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-1 max-w-2xl">{subtitle}</p>
        </div>
        <div className="text-xs sm:text-sm text-slate-500 font-mono tabular-nums">
          {filteredProducts.length} {filteredProducts.length === 1 ? 'style' : 'styles'}
        </div>
      </div>

      {/* Clean Single-Row Filter Toolbar */}
      <div className="bg-white border border-slate-200 rounded-lg p-3.5 sm:p-4 mb-7 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          {/* Search */}
          <div className="relative lg:col-span-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search..."
              className="w-full h-9 pl-9 pr-3 text-sm bg-slate-50 border border-slate-200 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-700 focus:bg-white"
              aria-label="Search catalog"
            />
          </div>

          {/* Product Type */}
          {!lockedProductType ? (
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value as ProductType | 'All')}
              className="h-9 px-3 text-sm bg-slate-50 border border-slate-200 rounded-md text-slate-800 focus:outline-none focus:border-blue-700"
              aria-label="Filter by product type"
            >
              <option value="All">All Types</option>
              {PRODUCT_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          ) : (
            <div className="h-9 px-3 flex items-center text-xs sm:text-sm font-medium text-slate-700 bg-slate-100 border border-slate-200 rounded-md">
              Category: {lockedProductType}
            </div>
          )}

          {/* Fabric Type */}
          <select
            value={selectedFabric}
            onChange={(e) => setSelectedFabric(e.target.value as FabricType | 'All')}
            className="h-9 px-3 text-sm bg-slate-50 border border-slate-200 rounded-md text-slate-800 focus:outline-none focus:border-blue-700"
            aria-label="Filter by fabric type"
          >
            <option value="All">All Fabrics</option>
            {FABRIC_TYPES.map((fabric) => (
              <option key={fabric} value={fabric}>
                {fabric}
              </option>
            ))}
          </select>

          {/* Color */}
          <select
            value={selectedColor}
            onChange={(e) => setSelectedColor(e.target.value as ProductColor | 'All')}
            className="h-9 px-3 text-sm bg-slate-50 border border-slate-200 rounded-md text-slate-800 focus:outline-none focus:border-blue-700"
            aria-label="Filter by color"
          >
            <option value="All">All Colors</option>
            {PRODUCT_COLORS.map((color) => (
              <option key={color.name} value={color.name}>
                {color.name}
              </option>
            ))}
          </select>

          {/* Size */}
          <select
            value={selectedSize}
            onChange={(e) => setSelectedSize(e.target.value as ProductSize | 'All')}
            className="h-9 px-3 text-sm bg-slate-50 border border-slate-200 rounded-md text-slate-800 focus:outline-none focus:border-blue-700"
            aria-label="Filter by size"
          >
            <option value="All">All Sizes</option>
            {PRODUCT_SIZES.map((size) => (
              <option key={size} value={size}>
                Size {size}
              </option>
            ))}
          </select>
        </div>

        {hasFilters ? (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 hover:text-blue-800 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Filters</span>
            </button>
          </div>
        ) : null}
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="bg-white border border-slate-200 rounded-lg overflow-hidden animate-pulse">
              <div className="aspect-[4/3] bg-slate-200" />
              <div className="p-5 space-y-3">
                <div className="h-3 bg-slate-200 rounded w-1/2" />
                <div className="h-5 bg-slate-200 rounded w-3/4" />
                <div className="h-4 bg-slate-200 rounded w-full" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-lg p-12 text-center space-y-3">
          <h2 className="font-display text-lg font-semibold text-slate-900">
            No matching T-Shirts or Lowers found
          </h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Try clearing one of your fabric, color, or size filters to view available wholesale inventory.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-2 px-4 py-2 text-sm font-semibold text-white bg-slate-900 rounded-md hover:bg-blue-700 transition-colors cursor-pointer"
          >
            Show All Products
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              whatsappNumber={whatsappNumber}
              onSelect={onSelectProduct}
              onEnquire={onEnquireProduct}
            />
          ))}
        </div>
      )}
    </section>
  );
}
