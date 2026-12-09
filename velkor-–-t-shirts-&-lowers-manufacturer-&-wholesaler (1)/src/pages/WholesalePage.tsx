import { Box, CheckCircle2, Layers, Printer, Scissors, ShieldCheck } from 'lucide-react';
import { EnquiryForm } from '../components/EnquiryForm';
import { DEFAULT_PAGE_CONTENT } from '../defaultContent';
import { type SiteSettings } from '../types';

interface WholesalePageProps {
  settings: SiteSettings;
}

const MODEL_ICONS = [Box, Printer, Scissors];

export function WholesalePage({ settings }: WholesalePageProps) {
  const wholesale = settings.pageContent?.wholesale || DEFAULT_PAGE_CONTENT.wholesale;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="max-w-2xl space-y-2">
        <p className="text-xs font-semibold text-blue-700 uppercase tracking-wide">
          Wholesale · Private Label
        </p>
        <h1 className="font-display text-3xl font-bold text-slate-900">
          {wholesale.heading}
        </h1>
        <p className="text-sm sm:text-base text-slate-600">{wholesale.description}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {(wholesale.models || DEFAULT_PAGE_CONTENT.wholesale.models).map((model, idx) => {
          const IconComp = MODEL_ICONS[idx % MODEL_ICONS.length];
          return (
            <div key={idx} className="bg-white border border-slate-200 rounded-lg p-5 space-y-2">
              <IconComp className="w-5 h-5 text-blue-700" />
              <h2 className="font-display text-base font-bold text-slate-900">{model.title}</h2>
              <p className="font-mono text-xs text-blue-700 font-semibold">{model.moq}</p>
              <p className="text-xs sm:text-sm text-slate-600">{model.description}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-slate-900">
            Order Terms &amp; Specs
          </h2>

          <div className="space-y-3 text-xs sm:text-sm">
            <div className="flex items-start gap-2.5">
              <Layers className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-slate-900">T-Shirts &amp; Lowers Only</p>
                <p className="text-slate-600">NS Terry, 4-Way Lycra NS, Nylon Spandex Terry &amp; Cotton · S–XXL.</p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-slate-900">10% Bulk Discount (+ GST)</p>
                <p className="text-slate-600">₹250 – ₹300 rates · Min 6 pcs for bulk discount with GST.</p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-slate-900">Delivery &amp; Returns</p>
                <p className="text-slate-600">
                  6–10 days delivery · 7-day defective-item return (opening video proof required) · 10% deduction on change of mind · Refund in 7–10 working days.
                </p>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200 text-xs text-slate-500">
            <p>{wholesale.turnaroundNote}</p>
          </div>
        </div>

        <div className="lg:col-span-7">
          <EnquiryForm
            source="wholesale"
            settings={settings}
            heading="Request Wholesale Quote"
            subheading="Share product, fabric, and required pieces."
          />
        </div>
      </div>
    </div>
  );
}
