import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  Building2,
  Check,
  Copy,
  ExternalLink,
  MapPin,
  Phone,
  RotateCcw,
  Search,
  UserCheck,
  X,
} from 'lucide-react';
import { DetailInspector } from './components/DetailInspector';
import { EmergencyBanner } from './components/EmergencyBanner';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PWAInstallButton } from './components/PWAInstallButton';
import {
  CATEGORIES,
  DirectoryCategory,
  DirectoryEntry,
  MYSURU_DIRECTORY,
  OFFICIAL_PORTALS,
  TALUKS,
  TalukName,
} from './data/mysuruDirectory';

type SearchMode = 'all' | 'department' | 'individual';

const SAVED_STORAGE_KEY = 'mysuru_directory_saved_ids_v1';

export default function App() {
  const searchInputRef = useRef<HTMLInputElement>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchMode, setSearchMode] = useState<SearchMode>('all');
  const [selectedCategory, setSelectedCategory] = useState<DirectoryCategory | 'All'>('All');
  const [selectedTaluk, setSelectedTaluk] = useState<TalukName | 'All'>('All');
  const [showSavedOnly, setShowSavedOnly] = useState(false);

  const [savedIds, setSavedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(SAVED_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [selectedEntryId, setSelectedEntryId] = useState<string>(MYSURU_DIRECTORY[0].id);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(savedIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedIds]);

  const handleCopy = (value: string, key: string) => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(value).catch(() => {});
    }
    setCopiedKey(key);
    if (copyTimerRef.current) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedKey(null);
    }, 1800);
  };

  const handleToggleSave = (id: string) => {
    setSavedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const digitsQuery = q.replace(/[^0-9]/g, '');

    return MYSURU_DIRECTORY.filter((entry) => {
      if (searchMode === 'individual' && !entry.hasIndividualFocus) {
        return false;
      }
      if (selectedCategory !== 'All' && entry.category !== selectedCategory) {
        return false;
      }
      if (selectedTaluk !== 'All' && entry.taluk !== selectedTaluk) {
        return false;
      }
      if (showSavedOnly && !savedIds.includes(entry.id)) {
        return false;
      }
      if (!q) {
        return true;
      }

      const phoneStrings = [entry.primaryPhone, ...(entry.secondaryPhones ?? []), entry.fax ?? ''].join(' ');
      const phoneDigits = phoneStrings.replace(/[^0-9]/g, '');

      const textMatch =
        entry.departmentName.toLowerCase().includes(q) ||
        entry.officialTitle.toLowerCase().includes(q) ||
        (entry.officialName ?? '').toLowerCase().includes(q) ||
        entry.category.toLowerCase().includes(q) ||
        entry.taluk.toLowerCase().includes(q) ||
        entry.address.toLowerCase().includes(q) ||
        entry.services.toLowerCase().includes(q) ||
        (entry.email ?? '').toLowerCase().includes(q) ||
        phoneStrings.toLowerCase().includes(q);

      const numericMatch = digitsQuery.length >= 3 && phoneDigits.includes(digitsQuery);

      if (searchMode === 'department') {
        return (
          entry.departmentName.toLowerCase().includes(q) ||
          entry.category.toLowerCase().includes(q) ||
          entry.taluk.toLowerCase().includes(q) ||
          entry.services.toLowerCase().includes(q) ||
          entry.address.toLowerCase().includes(q) ||
          phoneStrings.toLowerCase().includes(q) ||
          numericMatch
        );
      }

      if (searchMode === 'individual') {
        return (
          entry.officialTitle.toLowerCase().includes(q) ||
          (entry.officialName ?? '').toLowerCase().includes(q) ||
          entry.departmentName.toLowerCase().includes(q) ||
          entry.taluk.toLowerCase().includes(q) ||
          (entry.email ?? '').toLowerCase().includes(q) ||
          phoneStrings.toLowerCase().includes(q) ||
          numericMatch
        );
      }

      return textMatch || numericMatch;
    });
  }, [searchQuery, searchMode, selectedCategory, selectedTaluk, showSavedOnly, savedIds]);

  const selectedEntry: DirectoryEntry | null = useMemo(() => {
    const inFiltered = filteredEntries.find((e) => e.id === selectedEntryId);
    if (inFiltered) return inFiltered;
    return filteredEntries[0] ?? null;
  }, [filteredEntries, selectedEntryId]);

  const talukEntries = useMemo(
    () => MYSURU_DIRECTORY.filter((entry) => entry.category === 'Revenue & Taluks'),
    [],
  );

  const resetAllFilters = () => {
    setSearchQuery('');
    setSearchMode('all');
    setSelectedCategory('All');
    setSelectedTaluk('All');
    setShowSavedOnly(false);
    searchInputRef.current?.focus();
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex flex-col">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-[1200px] mx-auto px-6 py-3.5 flex items-center justify-between gap-8">
          <a
            href="#directory"
            className="text-lg font-bold tracking-tight text-[#0F2942] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F2942]"
          >
            Mysuru Official Directory
          </a>

          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a
              href="#directory"
              className="hover:text-[#0F2942] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F2942]"
            >
              Directory
            </a>
            <a
              href="#emergency"
              className="hover:text-[#0F2942] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F2942]"
            >
              Emergency
            </a>
            <a
              href="#taluks"
              className="hover:text-[#0F2942] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F2942]"
            >
              Taluks
            </a>
            <a
              href="#portals"
              className="hover:text-[#0F2942] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F2942]"
            >
              Portals
            </a>
          </nav>

          <div className="shrink-0">
            <a
              href="#emergency"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#0F2942] text-white rounded-md hover:bg-[#1E3A5F] transition-colors whitespace-nowrap shrink-0"
            >
              <Phone className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Emergency Helplines</span>
            </a>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Emergency Quick-Dial Strip */}
        <EmergencyBanner copiedKey={copiedKey} onCopy={handleCopy} />

        {/* Search & Facet Control Console */}
        <section id="directory" className="max-w-[1200px] mx-auto px-6 pt-8 pb-12 scroll-mt-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-xs font-mono text-slate-500">
                Government of Karnataka <span aria-hidden="true">·</span> Mysuru District Registry{' '}
                <span aria-hidden="true">·</span> STD <span className="tabular-nums">0821</span>
              </p>
              <h1
                className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900"
                style={{ textWrap: 'balance' }}
              >
                Mysuru Official Departments, Taluks &amp; Officer Contacts
              </h1>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Search verified telephone numbers, official emails, and addresses across Mysuru District departments,
                all nine Taluk Tahasildar offices, civic utilities, police stations, and designated officers.
              </p>
            </div>

            <div className="flex items-end gap-5">
              <PWAInstallButton />
              <div className="text-right">
                <span className="text-xs text-slate-500 block">Showing Records</span>
                <span className="font-mono text-2xl font-bold tabular-nums text-[#0F2942]">
                  {filteredEntries.length}
                  <span className="text-sm font-normal text-slate-400"> / {MYSURU_DIRECTORY.length}</span>
                </span>
              </div>
            </div>
          </div>

          {/* Unified Search + Mode Switcher */}
          <div className="mt-6 bg-white border border-slate-200 rounded-lg p-4 sm:p-5 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center gap-3">
              {/* Search Bar */}
              <div className="relative flex-1">
                <Search
                  className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  ref={searchInputRef}
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  aria-label="Search departments, official names, designations, Taluks, or phone numbers"
                  placeholder={
                    searchMode === 'individual'
                      ? 'Search official name or designation (e.g., Tahasildar, Lakshmikanth, Commissioner, DHO)...'
                      : searchMode === 'department'
                        ? 'Search department or service (e.g., RTO, MCC, MUDA, Police, Hospital, Water)...'
                        : 'Search department, official name, Taluk, or phone number (e.g., 0821-2424079)...'
                  }
                  className="w-full min-h-[44px] pl-10 pr-10 py-2.5 bg-[#F8FAFC] border border-slate-300 rounded-md text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0F2942] focus:bg-white focus-visible:ring-1 focus-visible:ring-[#0F2942]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search query"
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
              </div>

              {/* Dedicated Department vs Individual Search Mode Switch */}
              <div
                role="tablist"
                aria-label="Search scope"
                className="inline-flex items-center p-1 bg-[#F1F5F9] border border-slate-200 rounded-md shrink-0"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={searchMode === 'all'}
                  onClick={() => setSearchMode('all')}
                  className={`px-3 py-2 text-xs font-semibold rounded transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    searchMode === 'all'
                      ? 'bg-[#0F2942] text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  All Contacts
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={searchMode === 'department'}
                  onClick={() => setSearchMode('department')}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    searchMode === 'department'
                      ? 'bg-[#0F2942] text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Building2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Departments</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={searchMode === 'individual'}
                  onClick={() => setSearchMode('individual')}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    searchMode === 'individual'
                      ? 'bg-[#0F2942] text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Officials &amp; Individuals</span>
                </button>
              </div>
            </div>

            {/* Category & Taluk Filters */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-3 border-t border-slate-200">
              <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by category">
                <button
                  type="button"
                  onClick={() => setSelectedCategory('All')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    selectedCategory === 'All'
                      ? 'bg-[#0F2942] text-white'
                      : 'bg-[#F1F5F9] text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  All Categories
                </button>
                {CATEGORIES.map((category) => (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      selectedCategory === category
                        ? 'bg-[#0F2942] text-white'
                        : 'bg-[#F1F5F9] text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <label htmlFor="taluk-select" className="sr-only">
                  Filter by Taluk
                </label>
                <select
                  id="taluk-select"
                  value={selectedTaluk}
                  onChange={(e) => setSelectedTaluk(e.target.value as TalukName | 'All')}
                  className="min-h-[36px] px-3 py-1.5 bg-[#F8FAFC] border border-slate-300 rounded-md text-xs font-medium text-slate-700 focus:outline-none focus:border-[#0F2942]"
                >
                  <option value="All">All Taluks &amp; City</option>
                  {TALUKS.map((taluk) => (
                    <option key={taluk} value={taluk}>
                      {taluk}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={() => setShowSavedOnly((prev) => !prev)}
                  aria-pressed={showSavedOnly}
                  className={`inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    showSavedOnly
                      ? 'bg-[#0F2942] text-white border-[#0F2942]'
                      : 'bg-white text-slate-700 border-slate-300 hover:border-slate-400'
                  }`}
                >
                  <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    Saved (<span className="font-mono tabular-nums">{savedIds.length}</span>)
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* 2-Column Directory Ledger + Detail Inspector */}
          <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Ledger List */}
            <div className="lg:col-span-7 space-y-2.5">
              {filteredEntries.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-lg p-10 text-center">
                  <p className="text-base font-semibold text-slate-900">No matching offices or officials found</p>
                  <p className="mt-1.5 text-sm text-slate-600 max-w-md mx-auto">
                    Try clearing your search terms or switching back to All Categories and All Taluks.
                  </p>
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="mt-5 inline-flex items-center gap-2 px-4 py-2 bg-[#0F2942] text-white text-xs font-semibold rounded-md hover:bg-[#1E3A5F] transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Reset All Filters</span>
                  </button>
                </div>
              ) : (
                filteredEntries.map((entry) => {
                  const isSelected = selectedEntry?.id === entry.id;
                  const isSaved = savedIds.includes(entry.id);
                  const copyKey = `row-phone-${entry.id}`;
                  const isCopied = copiedKey === copyKey;
                  const primaryDisplay =
                    searchMode === 'individual'
                      ? entry.officialName
                        ? `${entry.officialName} — ${entry.officialTitle}`
                        : entry.officialTitle
                      : entry.departmentName;
                  const secondaryDisplay =
                    searchMode === 'individual'
                      ? entry.departmentName
                      : entry.officialName
                        ? `${entry.officialTitle}: ${entry.officialName}`
                        : entry.officialTitle;

                  return (
                    <div
                      key={entry.id}
                      onClick={() => setSelectedEntryId(entry.id)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedEntryId(entry.id);
                        }
                      }}
                      className={`bg-white rounded-lg p-4 border transition-colors cursor-pointer ${
                        isSelected
                          ? 'border-[#0F2942] ring-1 ring-[#0F2942]'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <p className="text-xs text-slate-500 truncate">
                            <span>{entry.category}</span>
                            <span aria-hidden="true"> · </span>
                            <span>{entry.taluk}</span>
                          </p>
                          <h3 className="mt-1 text-sm sm:text-base font-semibold text-slate-900 leading-snug">
                            {primaryDisplay}
                          </h3>
                          <p className="mt-0.5 text-xs sm:text-sm text-slate-600 truncate">
                            {secondaryDisplay}
                          </p>
                        </div>

                        <div
                          className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <a
                            href={`tel:${entry.primaryPhone.replace(/[^0-9+]/g, '')}`}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#F1F5F9] hover:bg-slate-200 text-[#0F2942] font-mono text-xs sm:text-sm font-semibold tabular-nums rounded-md transition-colors whitespace-nowrap"
                            aria-label={`Call ${entry.departmentName} at ${entry.primaryPhone}`}
                          >
                            <Phone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>{entry.primaryPhone}</span>
                          </a>

                          <button
                            type="button"
                            onClick={() => handleCopy(entry.primaryPhone, copyKey)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-[#0F2942] bg-white border border-slate-300 rounded-md cursor-pointer whitespace-nowrap"
                            aria-label={`Copy phone number for ${entry.departmentName}`}
                          >
                            {isCopied ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-[#15803D]" aria-hidden="true" />
                                <span className="text-[#15803D]">Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Copy</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleToggleSave(entry.id)}
                            aria-pressed={isSaved}
                            aria-label={isSaved ? 'Remove from saved contacts' : 'Save contact'}
                            className={`p-1.5 rounded-md border transition-colors cursor-pointer ${
                              isSaved
                                ? 'bg-[#0F2942] text-white border-[#0F2942]'
                                : 'bg-white text-slate-500 border-slate-300 hover:text-slate-900'
                            }`}
                          >
                            <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Right Detail Inspector */}
            <div className="lg:col-span-5">
              <DetailInspector
                entry={selectedEntry}
                isSaved={selectedEntry ? savedIds.includes(selectedEntry.id) : false}
                copiedKey={copiedKey}
                onToggleSave={handleToggleSave}
                onCopy={handleCopy}
              />
            </div>
          </div>
        </section>

        {/* All 9 Taluks Quick Reference */}
        <section id="taluks" className="bg-white border-t border-slate-200 py-12 scroll-mt-20">
          <div className="max-w-[1200px] mx-auto px-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-mono text-slate-500">Revenue &amp; Sub-District Administration</p>
                <h2 className="mt-1 text-2xl font-bold text-slate-900">
                  All Nine Mysuru Taluk Tahasildar Offices
                </h2>
              </div>
              <p className="text-xs text-slate-500">Click any Taluk card to inspect full office details above</p>
            </div>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {talukEntries.map((item) => (
                <div
                  key={item.id}
                  onClick={() => {
                    setSelectedTaluk(item.taluk);
                    setSelectedCategory('Revenue & Taluks');
                    setSelectedEntryId(item.id);
                    document.getElementById('directory')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedTaluk(item.taluk);
                      setSelectedCategory('Revenue & Taluks');
                      setSelectedEntryId(item.id);
                      document.getElementById('directory')?.scrollIntoView({ behavior: 'smooth' });
                    }
                  }}
                  className="p-4 bg-[#F8FAFC] border border-slate-200 rounded-lg hover:border-[#0F2942] transition-colors cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-slate-900">{item.taluk}</p>
                      <p className="text-xs text-slate-600 mt-0.5">
                        {item.officialName ? item.officialName : item.officialTitle}
                      </p>
                    </div>
                    <MapPin className="w-4 h-4 text-[#0F2942] shrink-0" aria-hidden="true" />
                  </div>
                  <p className="mt-3 font-mono text-sm font-semibold tabular-nums text-[#0F2942]">
                    {item.primaryPhone}
                  </p>
                  {item.email && (
                    <p className="mt-0.5 font-mono text-xs text-slate-500 truncate">{item.email}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Official Portals Reference */}
        <section id="portals" className="border-t border-slate-200 py-12 scroll-mt-20">
          <div className="max-w-[1200px] mx-auto px-6">
            <div className="max-w-2xl">
              <p className="text-xs font-mono text-slate-500">Live Official Sources</p>
              <h2 className="mt-1 text-2xl font-bold text-slate-900">
                Statutory Mysuru &amp; Karnataka Government Portals
              </h2>
              <p className="mt-1.5 text-sm text-slate-600">
                Because officer transfers and desk extensions update periodically, verify time-sensitive circulars and
                online citizen applications directly on the official portals below.
              </p>
            </div>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {OFFICIAL_PORTALS.map((portal) => (
                <a
                  key={portal.name}
                  href={portal.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group p-4 bg-white border border-slate-200 rounded-lg hover:border-[#0F2942] transition-colors flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-slate-900 group-hover:text-[#0F2942]">
                        {portal.name}
                      </h3>
                      <ExternalLink
                        className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#0F2942] shrink-0"
                        aria-hidden="true"
                      />
                    </div>
                    <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">{portal.description}</p>
                  </div>
                  <p className="mt-3 font-mono text-[11px] text-slate-500 truncate">{portal.url}</p>
                </a>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-white border-t border-slate-200">
        <div className="max-w-[1200px] mx-auto px-6 py-6 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <p>
            Mysuru Official Directory · Contacts compiled from <span className="font-mono">mysore.nic.in</span> and
            Karnataka statutory portals.
          </p>
          <div className="flex items-center gap-6">
            <a href="#directory" className="hover:text-[#0F2942]">
              Directory
            </a>
            <a href="#emergency" className="hover:text-[#0F2942]">
              Emergency
            </a>
            <a href="#taluks" className="hover:text-[#0F2942]">
              Taluks
            </a>
          </div>
        </div>
      </footer>
      <OfflineIndicator />
    </div>
  );
}
