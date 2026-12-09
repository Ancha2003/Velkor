import { Lock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { COMPANY_ADDRESS, type SiteSettings } from '../types';
import { buildWhatsAppLink, safeImageSrc } from '../utils/whatsapp';

interface FooterProps {
  settings: SiteSettings;
  onNavigate: (path: string) => void;
}

export function Footer({ settings, onNavigate }: FooterProps) {
  const handleLink = (e: React.MouseEvent, path: string) => {
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand & Factory Address */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              {safeImageSrc(settings.logoUrl) ? (
                <div className="inline-flex bg-white rounded p-1 shrink-0">
                  <img
                    src={safeImageSrc(settings.logoUrl)}
                    alt="VELKOR logo"
                    className="h-7 w-auto max-w-[110px] object-contain"
                  />
                </div>
              ) : null}
              <div>
                <span className="font-display text-lg font-bold tracking-tight text-white block">
                  VELKOR
                </span>
                <p className="text-xs text-slate-400">
                  T-Shirts &amp; Lowers Manufacturer &amp; Wholesaler
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2 text-xs text-slate-400 leading-relaxed pt-1">
              <MapPin className="w-3.5 h-3.5 text-blue-400 shrink-0 mt-0.5" />
              <span>{settings.pageContent?.contact?.factoryAddress || COMPANY_ADDRESS}</span>
            </div>
          </div>

          {/* Compact Quick Links */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Quick Links
            </h3>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
              {[
                { label: 'T-Shirts', path: '/t-shirts' },
                { label: 'Lowers', path: '/lowers' },
                { label: 'Fabrics', path: '/fabrics' },
                { label: 'Wholesale', path: '/wholesale' },
                { label: 'About Us', path: '/about' },
                { label: 'Contact', path: '/contact' },
                { label: 'Terms & GST', path: '/terms' },
                { label: 'Return & Shipping', path: '/shipping-policy' },
                { label: 'Privacy Policy', path: '/privacy-policy' },
              ].map((item) => (
                <a
                  key={item.path}
                  href={item.path}
                  onClick={(e) => handleLink(e, item.path)}
                  className="text-slate-300 hover:text-white transition-colors py-0.5"
                >
                  {item.label}
                </a>
              ))}
            </div>
          </div>

          {/* Direct Contact */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Wholesale Desk
            </h3>
            <div className="space-y-1.5 text-xs">
              <a
                href={`tel:${settings.contactPhone.replace(/\s+/g, '')}`}
                className="flex items-center gap-2 hover:text-white transition-colors tabular-nums"
              >
                <Phone className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                <span>{settings.contactPhone}</span>
              </a>
              <a
                href={`mailto:${settings.contactEmail}`}
                className="flex items-center gap-2 hover:text-white transition-colors"
              >
                <Mail className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                <span>{settings.contactEmail}</span>
              </a>
            </div>
            <a
              href={buildWhatsAppLink(
                settings.whatsappNumber,
                'Hello VELKOR Team, I would like to discuss a wholesale or private-label order.',
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-500 transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>Chat on WhatsApp</span>
            </a>
          </div>
        </div>

        <div className="mt-8 pt-5 border-t border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-400 sm:pr-44">
          <p>© {new Date().getFullYear()} VELKOR. All rights reserved.</p>
          <a
            href="/admin"
            onClick={(e) => handleLink(e, '/admin')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700 hover:text-white transition-colors font-medium"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Owner Admin Portal</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
