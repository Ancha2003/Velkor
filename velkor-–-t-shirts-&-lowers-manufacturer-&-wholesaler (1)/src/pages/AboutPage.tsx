import { ArrowRight, Award, Factory, MapPin, ShieldCheck } from 'lucide-react';
import { DEFAULT_PAGE_CONTENT } from '../defaultContent';
import type { SiteSettings } from '../types';
import { safeImageSrc } from '../utils/whatsapp';

interface AboutPageProps {
  settings: SiteSettings;
  onNavigate: (path: string) => void;
}

const CAPABILITY_ICONS = [Factory, ShieldCheck, Award];

export function AboutPage({ settings, onNavigate }: AboutPageProps) {
  const about = settings.pageContent?.about || DEFAULT_PAGE_CONTENT.about;
  const address = settings.pageContent?.contact?.factoryAddress || DEFAULT_PAGE_CONTENT.contact.factoryAddress;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-6 space-y-4">
          <p className="text-xs font-semibold text-blue-700 uppercase tracking-wide">About VELKOR</p>
          <h1 className="font-display text-3xl font-bold text-slate-900 leading-tight">
            {about.heading}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">{about.description}</p>
          <div className="flex items-start gap-3 bg-white border border-slate-200 rounded-lg p-3.5 text-xs sm:text-sm text-slate-700">
            <MapPin className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-slate-900">Factory Address</p>
              <p className="text-slate-600 mt-0.5">{address}</p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="aspect-[16/10] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
            <img
              src={safeImageSrc(about.factoryImage) || DEFAULT_PAGE_CONTENT.about.factoryImage}
              alt="VELKOR T-Shirts and Lowers manufacturing"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {(about.cards || DEFAULT_PAGE_CONTENT.about.cards).map((card, idx) => {
          const IconComp = CAPABILITY_ICONS[idx % CAPABILITY_ICONS.length];
          return (
            <div key={idx} className="bg-white border border-slate-200 rounded-lg p-5 space-y-2">
              <IconComp className="w-5 h-5 text-blue-700" />
              <h2 className="font-display text-base font-bold text-slate-900">{card.title}</h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{card.description}</p>
            </div>
          );
        })}
      </div>

      <div className="bg-slate-900 text-white rounded-xl p-6 sm:p-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-display text-xl font-bold">{about.ctaHeading}</h2>
          <p className="text-xs sm:text-sm text-slate-300">{about.ctaSubtext}</p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('/contact')}
          className="px-5 py-2.5 rounded-md bg-white text-slate-900 text-sm font-semibold hover:bg-slate-100 transition-colors inline-flex items-center gap-2 shrink-0 cursor-pointer"
        >
          <span>Contact VELKOR</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
