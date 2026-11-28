import React from 'react';
import { Bookmark, Check, Copy, ExternalLink, Mail, MapPin, Phone, Printer } from 'lucide-react';
import { DirectoryEntry } from '../data/mysuruDirectory';

interface DetailInspectorProps {
  entry: DirectoryEntry | null;
  isSaved: boolean;
  copiedKey: string | null;
  onToggleSave: (id: string) => void;
  onCopy: (value: string, key: string) => void;
}

export const DetailInspector: React.FC<DetailInspectorProps> = ({
  entry,
  isSaved,
  copiedKey,
  onToggleSave,
  onCopy,
}) => {
  if (!entry) {
    return (
      <div className="bg-white border border-slate-200 rounded-lg p-6 text-center">
        <p className="text-sm font-semibold text-slate-900">Select an Office or Official</p>
        <p className="mt-1 text-xs text-slate-500">
          Choose any record from the directory list to inspect full phone lines, email, address, and jurisdiction.
        </p>
      </div>
    );
  }

  const allPhones = [entry.primaryPhone, ...(entry.secondaryPhones ?? [])];

  return (
    <aside
      aria-label="Selected official contact details"
      className="bg-white border border-slate-200 rounded-lg p-6 lg:sticky lg:top-24"
    >
      <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-200">
        <div>
          <p className="text-xs text-slate-500">
            <span>{entry.category}</span>
            <span aria-hidden="true"> · </span>
            <span>{entry.taluk}</span>
          </p>
          <h3 className="mt-1.5 text-lg font-bold text-slate-900 leading-snug">
            {entry.departmentName}
          </h3>
          <p className="mt-1 text-sm font-medium text-[#0F2942]">{entry.officialTitle}</p>
          {entry.officialName && (
            <p className="mt-0.5 text-sm text-slate-700 font-semibold">{entry.officialName}</p>
          )}
        </div>

        <button
          type="button"
          onClick={() => onToggleSave(entry.id)}
          aria-pressed={isSaved}
          aria-label={isSaved ? 'Remove from saved contacts' : 'Save contact'}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            isSaved
              ? 'bg-[#0F2942] text-white border-[#0F2942]'
              : 'bg-white text-slate-700 border-slate-300 hover:border-slate-400'
          }`}
        >
          <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{isSaved ? 'Saved' : 'Save'}</span>
        </button>
      </div>

      {/* Telephone Numbers */}
      <div className="py-4 border-b border-slate-200 space-y-2.5">
        <p className="text-xs font-semibold text-slate-500">Official Telephone Lines</p>
        {allPhones.map((phone, idx) => {
          const copyKey = `detail-phone-${entry.id}-${idx}`;
          const isCopied = copiedKey === copyKey;
          return (
            <div
              key={phone}
              className="flex items-center justify-between gap-3 px-3 py-2 bg-[#F8FAFC] border border-slate-200 rounded-md"
            >
              <div className="min-w-0">
                <span className="block text-[11px] text-slate-500">
                  {idx === 0 ? 'Primary Line' : `Alternate Line ${idx}`}
                </span>
                <span className="font-mono text-sm font-semibold tabular-nums text-slate-900">
                  {phone}
                </span>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <a
                  href={`tel:${phone.replace(/[^0-9+]/g, '')}`}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-[#0F2942] text-white rounded hover:bg-[#1E3A5F] transition-colors whitespace-nowrap"
                >
                  <Phone className="w-3 h-3" aria-hidden="true" />
                  <span>Call</span>
                </a>
                <button
                  type="button"
                  onClick={() => onCopy(phone, copyKey)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-white text-slate-700 border border-slate-300 rounded hover:border-slate-400 cursor-pointer whitespace-nowrap"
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
            </div>
          );
        })}

        {entry.fax && (
          <div className="flex items-center justify-between gap-2 px-3 py-2 bg-[#F8FAFC] border border-slate-200 rounded-md text-xs">
            <span className="inline-flex items-center gap-1.5 text-slate-600">
              <Printer className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
              Fax
            </span>
            <span className="font-mono tabular-nums font-medium text-slate-800">{entry.fax}</span>
          </div>
        )}
      </div>

      {/* Email & Address */}
      <div className="py-4 space-y-3.5 border-b border-slate-200">
        {entry.email && (
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5 min-w-0">
              <Mail className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-xs text-slate-500">Official Email</p>
                <a
                  href={`mailto:${entry.email}`}
                  className="text-sm font-mono text-[#0F2942] hover:underline break-all"
                >
                  {entry.email}
                </a>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onCopy(entry.email!, `detail-email-${entry.id}`)}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium bg-white text-slate-700 border border-slate-300 rounded hover:border-slate-400 cursor-pointer whitespace-nowrap shrink-0"
            >
              {copiedKey === `detail-email-${entry.id}` ? (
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
        )}

        <div className="flex items-start gap-2.5">
          <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="text-xs text-slate-500">Office Address</p>
            <p className="text-sm text-slate-700 leading-relaxed">{entry.address}</p>
          </div>
        </div>
      </div>

      {/* Services & Source */}
      <div className="pt-4 space-y-3">
        <div>
          <p className="text-xs font-semibold text-slate-500">Key Public Services</p>
          <p className="mt-1 text-sm text-slate-700 leading-relaxed">{entry.services}</p>
        </div>

        <div className="pt-2 flex items-center justify-between gap-2 text-xs text-slate-500">
          <span>Source: {entry.sourcePortal}</span>
          <a
            href={entry.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-medium text-[#0F2942] hover:underline whitespace-nowrap"
          >
            <span>Verify on Portal</span>
            <ExternalLink className="w-3 h-3" aria-hidden="true" />
          </a>
        </div>
      </div>
    </aside>
  );
};
