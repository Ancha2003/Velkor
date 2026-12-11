import { Clock, ExternalLink, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { EnquiryForm, type EnquiryPrefill } from '../components/EnquiryForm';
import { DEFAULT_PAGE_CONTENT } from '../defaultContent';
import { type SiteSettings } from '../types';
import { buildWhatsAppLink } from '../utils/whatsapp';

interface ContactPageProps {
  settings: SiteSettings;
  prefill?: EnquiryPrefill | null;
}

export function ContactPage({ settings, prefill }: ContactPageProps) {
  const contact = settings.pageContent?.contact || DEFAULT_PAGE_CONTENT.contact;
  const mapQuery = encodeURIComponent(contact.factoryAddress);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="max-w-2xl space-y-1.5">
        <p className="text-xs font-semibold text-blue-700 uppercase tracking-wide">Factory Desk</p>
        <h1 className="font-display text-3xl font-bold text-slate-900">
          {contact.heading}
        </h1>
        <p className="text-sm sm:text-base text-slate-600">{contact.description}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
              <div>
                <h2 className="font-display text-sm font-bold text-slate-900">Factory Address</h2>
                <p className="text-xs sm:text-sm text-slate-600 mt-0.5 leading-relaxed">{contact.factoryAddress}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
                <div>
                  <h2 className="font-display text-xs font-bold text-slate-900">Phone</h2>
                  <a
                    href={`tel:${settings.contactPhone.replace(/\s+/g, '')}`}
                    className="text-xs sm:text-sm text-slate-700 hover:text-blue-700 font-mono tabular-nums"
                  >
                    {settings.contactPhone}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
                <div>
                  <h2 className="font-display text-xs font-bold text-slate-900">Hours</h2>
                  <p className="text-xs text-slate-600">{contact.businessHours}</p>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Mail className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
              <div>
                <h2 className="font-display text-xs font-bold text-slate-900">Email</h2>
                <a
                  href={`mailto:${settings.contactEmail}`}
                  className="text-xs sm:text-sm text-slate-700 hover:text-blue-700"
                >
                  {settings.contactEmail}
                </a>
              </div>
            </div>

            <a
              href={buildWhatsAppLink(
                settings.whatsappNumber,
                'Hello VELKOR Team, I would like to connect regarding wholesale T-Shirts and Lowers.',
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2.5 px-4 rounded-md bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-500 transition-colors inline-flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Message on WhatsApp</span>
            </a>
          </div>

          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between gap-2">
              <p className="font-display text-xs sm:text-sm font-bold text-slate-900">
                Harraiya, Basti (UP – 272155)
              </p>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-800 whitespace-nowrap"
              >
                <span>Open Maps</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
            <div className="aspect-[16/9] bg-slate-100 relative">
              <iframe
                title="VELKOR Factory Location in Harraiya, Basti"
                src={`https://maps.google.com/maps?q=${mapQuery}&t=&z=13&ie=UTF8&iwloc=&output=embed`}
                className="w-full h-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <EnquiryForm
            source="contact"
            prefill={prefill}
            settings={settings}
            heading="Send an Enquiry"
            subheading="Share your product, fabric, and quantity."
          />
        </div>
      </div>
    </div>
  );
}
