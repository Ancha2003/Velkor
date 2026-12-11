import { CheckCircle2, MessageCircle, Send } from 'lucide-react';
import { useEffect, useState } from 'react';
import { FABRIC_TYPES, type SiteSettings } from '../types';
import { buildWhatsAppLink } from '../utils/whatsapp';

export interface EnquiryPrefill {
  productName?: string;
  productRequirement?: 'T-Shirts' | 'Lowers' | 'Both';
  fabricPreference?: string;
  message?: string;
}

interface EnquiryFormProps {
  source: 'contact' | 'wholesale' | 'product';
  prefill?: EnquiryPrefill | null;
  settings: SiteSettings;
  heading?: string;
  subheading?: string;
}

export function EnquiryForm({
  source,
  prefill,
  settings,
  heading = 'Wholesale & Custom Enquiry',
  subheading = 'Share product, fabric, and quantity.',
}: EnquiryFormProps) {
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [productRequirement, setProductRequirement] = useState<'T-Shirts' | 'Lowers' | 'Both'>(
    prefill?.productRequirement || 'Both',
  );
  const [fabricPreference, setFabricPreference] = useState(
    prefill?.fabricPreference || 'Mixed / All Fabrics',
  );
  const [estimatedQuantity, setEstimatedQuantity] = useState('6 – 20 pcs (10% Bulk Discount + GST)');
  const [productName, setProductName] = useState(prefill?.productName || '');
  const [message, setMessage] = useState(prefill?.message || '');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedId, setSubmittedId] = useState<number | null>(null);

  useEffect(() => {
    if (prefill) {
      if (prefill.productRequirement) setProductRequirement(prefill.productRequirement);
      if (prefill.fabricPreference) setFabricPreference(prefill.fabricPreference);
      if (prefill.productName !== undefined) setProductName(prefill.productName);
      if (prefill.message !== undefined) setMessage(prefill.message);
    }
  }, [prefill]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          phone,
          email,
          productRequirement,
          fabricPreference,
          estimatedQuantity,
          productName,
          message,
          source: productName ? 'product' : source,
        }),
      });
      const data = (await res.json()) as { enquiry?: { id: number }; error?: string };
      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit enquiry.');
      }
      setSubmittedId(data.enquiry?.id || 1);
      setCustomerName('');
      setPhone('');
      setEmail('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send enquiry. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedId !== null) {
    const waText = [
      `Hello VELKOR Team,`,
      `I just submitted Enquiry #${submittedId} on your website.`,
      `Requirement: ${productRequirement} (${fabricPreference})`,
      `Quantity: ${estimatedQuantity}`,
      productName ? `Product: ${productName}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    return (
      <div className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8 space-y-4">
        <div className="flex items-center gap-3 text-emerald-700">
          <CheckCircle2 className="w-6 h-6 shrink-0" />
          <h3 className="font-display text-xl font-bold text-slate-900">
            Enquiry #{submittedId} Received
          </h3>
        </div>
        <p className="text-sm text-slate-600 leading-relaxed">
          Thank you for contacting VELKOR. Your wholesale or custom manufacturing request has been saved to our factory desk. Our team will reach out to your phone number shortly.
        </p>
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <a
            href={buildWhatsAppLink(settings.whatsappNumber, waText)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-500 transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Follow Up on WhatsApp</span>
          </a>
          <button
            type="button"
            onClick={() => setSubmittedId(null)}
            className="px-4 py-2.5 rounded-md border border-slate-300 text-slate-700 text-sm font-medium hover:bg-slate-50 cursor-pointer"
          >
            Submit Another Enquiry
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8 space-y-5">
      <div>
        <h3 className="font-display text-xl font-bold text-slate-900">{heading}</h3>
        <p className="text-sm text-slate-600 mt-1">{subheading}</p>
      </div>

      {error ? (
        <div className="p-3 rounded-md bg-red-50 border border-red-200 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor={`name-${source}`} className="block text-xs font-semibold text-slate-700 mb-1.5">
            Customer / Business Name *
          </label>
          <input
            id={`name-${source}`}
            type="text"
            required
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="e.g. Rajesh Sports & Apparels"
            className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-200 rounded-md text-slate-900 focus:outline-none focus:border-blue-700 focus:bg-white"
          />
        </div>

        <div>
          <label htmlFor={`phone-${source}`} className="block text-xs font-semibold text-slate-700 mb-1.5">
            Phone / WhatsApp Number *
          </label>
          <input
            id={`phone-${source}`}
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98XXX XXXXX"
            className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-200 rounded-md text-slate-900 focus:outline-none focus:border-blue-700 focus:bg-white"
          />
        </div>

        <div>
          <label htmlFor={`email-${source}`} className="block text-xs font-semibold text-slate-700 mb-1.5">
            Email Address (Optional)
          </label>
          <input
            id={`email-${source}`}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="buyer@company.com"
            className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-200 rounded-md text-slate-900 focus:outline-none focus:border-blue-700 focus:bg-white"
          />
        </div>

        <div>
          <label htmlFor={`req-${source}`} className="block text-xs font-semibold text-slate-700 mb-1.5">
            Product Requirement *
          </label>
          <select
            id={`req-${source}`}
            value={productRequirement}
            onChange={(e) => setProductRequirement(e.target.value as 'T-Shirts' | 'Lowers' | 'Both')}
            className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-200 rounded-md text-slate-900 focus:outline-none focus:border-blue-700 focus:bg-white"
          >
            <option value="T-Shirts">T-Shirts</option>
            <option value="Lowers">Lowers / Track Pants</option>
            <option value="Both">Both (T-Shirts &amp; Lowers)</option>
          </select>
        </div>

        <div>
          <label htmlFor={`fabric-${source}`} className="block text-xs font-semibold text-slate-700 mb-1.5">
            Fabric Preference
          </label>
          <select
            id={`fabric-${source}`}
            value={fabricPreference}
            onChange={(e) => setFabricPreference(e.target.value)}
            className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-200 rounded-md text-slate-900 focus:outline-none focus:border-blue-700 focus:bg-white"
          >
            <option value="Mixed / All Fabrics">Mixed / All 4 Fabrics</option>
            {FABRIC_TYPES.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor={`qty-${source}`} className="block text-xs font-semibold text-slate-700 mb-1.5">
            Estimated Order Quantity
          </label>
          <select
            id={`qty-${source}`}
            value={estimatedQuantity}
            onChange={(e) => setEstimatedQuantity(e.target.value)}
            className="w-full h-10 px-3 text-sm bg-slate-50 border border-slate-200 rounded-md text-slate-900 focus:outline-none focus:border-blue-700 focus:bg-white"
          >
            <option value="6 – 20 pcs (10% Bulk Discount + GST)">6 – 20 pcs (Min Bulk · 10% Off + GST)</option>
            <option value="20 – 50 pcs (10% Bulk Discount + GST)">20 – 50 pcs (10% Bulk Off + GST)</option>
            <option value="50 – 100 pcs">50 – 100 pcs</option>
            <option value="100 – 300 pcs">100 – 300 pcs</option>
            <option value="300 – 500+ pcs">300 – 500+ pcs</option>
            <option value="Custom Private Label Run">Custom Private Label Run</option>
          </select>
        </div>
      </div>

      {productName ? (
        <div>
          <label htmlFor={`pname-${source}`} className="block text-xs font-semibold text-slate-700 mb-1.5">
            Selected Product Reference
          </label>
          <input
            id={`pname-${source}`}
            type="text"
            value={productName}
            onChange={(e) => setProductName(e.target.value)}
            className="w-full h-10 px-3 text-sm bg-slate-100 border border-slate-200 rounded-md text-slate-800"
          />
        </div>
      ) : null}

      <div>
        <label htmlFor={`msg-${source}`} className="block text-xs font-semibold text-slate-700 mb-1.5">
          Message / Custom Branding Requirements
        </label>
        <textarea
          id={`msg-${source}`}
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Specify color ratios, size breakdown (S–XXL), or private-label neck tag/logo printing needs..."
          className="w-full p-3 text-sm bg-slate-50 border border-slate-200 rounded-md text-slate-900 focus:outline-none focus:border-blue-700 focus:bg-white"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full sm:w-auto px-6 py-2.5 rounded-md bg-slate-900 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-60 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
      >
        <Send className="w-4 h-4" />
        <span>{submitting ? 'Submitting Enquiry...' : 'Submit Enquiry'}</span>
      </button>
    </form>
  );
}
