import React from 'react';
import { Check, Copy, Phone, ShieldAlert } from 'lucide-react';
import { EMERGENCY_HELPLINES } from '../data/mysuruDirectory';

interface EmergencyBannerProps {
  copiedKey: string | null;
  onCopy: (value: string, key: string) => void;
}

export const EmergencyBanner: React.FC<EmergencyBannerProps> = ({ copiedKey, onCopy }) => {
  return (
    <section
      id="emergency"
      aria-label="Mysuru 24x7 emergency quick-dial helplines"
      className="bg-white border-b border-slate-200 scroll-mt-20"
    >
      <div className="max-w-[1200px] mx-auto px-6 py-4">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-[#B91C1C] shrink-0" aria-hidden="true" />
            <h2 className="text-xs font-bold tracking-wider uppercase text-[#B91C1C]">
              24x7 Emergency &amp; Helpline Quick-Dial
            </h2>
          </div>
          <p className="text-xs text-slate-500">Mysuru District STD Code: <span className="font-mono tabular-nums font-medium text-slate-700">0821</span></p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5">
          {EMERGENCY_HELPLINES.map((item) => {
            const copyKey = `em-${item.id}`;
            const isCopied = copiedKey === copyKey;
            return (
              <div
                key={item.id}
                className="flex flex-col justify-between p-3 bg-[#F8FAFC] border border-slate-200 rounded-md hover:border-slate-300 transition-colors"
              >
                <div>
                  <p className="text-xs font-semibold text-slate-900 truncate">{item.label}</p>
                  <p className="text-[11px] text-slate-500 truncate">{item.scope}</p>
                </div>

                <div className="mt-2.5 flex items-center justify-between gap-2">
                  <a
                    href={`tel:${item.number.replace(/[^0-9+]/g, '')}`}
                    className="inline-flex items-center gap-1.5 font-mono text-base font-bold tabular-nums text-[#0F2942] hover:text-[#1E3A5F] whitespace-nowrap"
                    aria-label={`Call ${item.label} at ${item.number}`}
                  >
                    <Phone className="w-3.5 h-3.5 text-[#B91C1C] shrink-0" aria-hidden="true" />
                    <span>{item.number}</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => onCopy(item.altNumber ? `${item.number} / ${item.altNumber}` : item.number, copyKey)}
                    className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-slate-600 hover:text-[#0F2942] bg-white border border-slate-200 rounded cursor-pointer whitespace-nowrap shrink-0"
                    aria-label={`Copy ${item.label} number`}
                  >
                    {isCopied ? (
                      <>
                        <Check className="w-3 h-3 text-[#15803D]" aria-hidden="true" />
                        <span className="text-[#15803D]">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" aria-hidden="true" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>

                {item.altNumber && (
                  <p className="mt-1 text-[11px] font-mono tabular-nums text-slate-500 truncate">
                    Alt: {item.altNumber}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
