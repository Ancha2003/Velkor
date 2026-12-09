import { DEFAULT_PAGE_CONTENT } from '../defaultContent';
import { type SiteSettings } from '../types';

interface PolicyPageProps {
  type: 'privacy' | 'terms' | 'shipping';
  settings: SiteSettings;
}

export function PolicyPage({ type, settings }: PolicyPageProps) {
  const policies = settings.pageContent?.policies || DEFAULT_PAGE_CONTENT.policies;
  const address = settings.pageContent?.contact?.factoryAddress || DEFAULT_PAGE_CONTENT.contact.factoryAddress;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="bg-white border border-slate-200 rounded-lg p-6 sm:p-10 space-y-6">
        {type === 'privacy' ? (
          <>
            <div className="space-y-2 border-b border-slate-200 pb-5">
              <p className="text-xs font-semibold text-blue-700">Legal Policy</p>
              <h1 className="font-display text-3xl font-bold text-slate-900">Privacy Policy</h1>
            </div>
            <div className="space-y-4 text-sm text-slate-600 leading-relaxed whitespace-pre-line">
              <p>{policies.privacySummary}</p>
              <p>
                For updates or removal of submitted enquiry records, contact{' '}
                <span className="font-medium text-slate-900">{settings.contactEmail}</span> or visit {address}.
              </p>
            </div>
          </>
        ) : null}

        {type === 'terms' ? (
          <>
            <div className="space-y-2 border-b border-slate-200 pb-5">
              <p className="text-xs font-semibold text-blue-700">Business Terms</p>
              <h1 className="font-display text-3xl font-bold text-slate-900">Terms &amp; Conditions</h1>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-slate-50 border border-slate-200 rounded-lg p-4">
              <div>
                <p className="font-semibold text-slate-900">Bulk Order Minimum &amp; Discount</p>
                <p className="text-slate-600 mt-0.5">Minimum 6 pieces · 10% bulk discount (+ applicable GST)</p>
              </div>
              <div>
                <p className="font-semibold text-slate-900">Delivery Timeline</p>
                <p className="text-slate-600 mt-0.5">6 to 10 days Pan-India dispatch &amp; delivery</p>
              </div>
              <div>
                <p className="font-semibold text-slate-900">Return &amp; Replacement (7 Days)</p>
                <p className="text-slate-600 mt-0.5">
                  Valid only for defective products; parcel opening video required as proof
                </p>
              </div>
              <div>
                <p className="font-semibold text-slate-900">Change of Mind &amp; Refund Timeline</p>
                <p className="text-slate-600 mt-0.5">
                  10% deduction on change of mind · Refund in 7 to 10 working days
                </p>
              </div>
            </div>
            <div className="space-y-4 text-sm text-slate-600 leading-relaxed whitespace-pre-line">
              <p>{policies.termsSummary}</p>
              <p>
                For private-label orders under the customer&apos;s own brand, production begins after written or WhatsApp confirmation of fabric shade, size ratio (S–XXL), and label artwork.
              </p>
            </div>
          </>
        ) : null}

        {type === 'shipping' ? (
          <>
            <div className="space-y-2 border-b border-slate-200 pb-5">
              <p className="text-xs font-semibold text-blue-700">Logistics, Return &amp; Bulk Policy</p>
              <h1 className="font-display text-3xl font-bold text-slate-900">
                Shipping, Return &amp; Bulk Order Policy
              </h1>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-slate-50 border border-slate-200 rounded-lg p-4">
              <div>
                <p className="font-semibold text-slate-900">Delivery Time</p>
                <p className="text-slate-600 mt-0.5">6 to 10 days after order confirmation</p>
              </div>
              <div>
                <p className="font-semibold text-slate-900">Return &amp; Replacement (Within 7 Days)</p>
                <p className="text-slate-600 mt-0.5">
                  Applicable only on defective products with product opening video proof
                </p>
              </div>
              <div>
                <p className="font-semibold text-slate-900">Change of Mind &amp; Refund</p>
                <p className="text-slate-600 mt-0.5">
                  10% deduction applies on change of mind · Refund processed in 7 to 10 working days
                </p>
              </div>
              <div>
                <p className="font-semibold text-slate-900">Bulk Discount &amp; GST Billing</p>
                <p className="text-slate-600 mt-0.5">Minimum 6 pieces · 10% bulk discount with GST</p>
              </div>
            </div>
            <div className="space-y-4 text-sm text-slate-600 leading-relaxed whitespace-pre-line">
              <p>{policies.shippingSummary}</p>
              <p>Dispatch origin: {address}.</p>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
