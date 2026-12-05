import React, { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import {
  CheckCircle2,
  Copy,
  Download,
  FileImage,
  FileText,
  Layers,
  Plus,
  Printer,
  Trash2,
  Users,
} from 'lucide-react';
import { CardInspector, InspectorTab, RosterEmptyHint } from './components/CardInspector';
import { BackIdCard, FrontIdCard } from './components/IdCardPreview';
import { CardProfile, createDefaultProfile, GuideOptions } from './types/card';
import {
  exportA4PrintSheetPDF,
  exportCombinedCR80PDF,
  exportCombinedPNG,
  exportSingleCR80PDF,
  exportSinglePNG,
} from './utils/exportCard';
import realisticCameraImg from './assets/images/realistic_dslr_camera_1796470425165.jpg';
import {
  renderCroppedPhotoDataUrl,
  renderFeatheredCameraDataUrl,
} from './utils/photoCrop';

const REALISTIC_CAMERA_SRC = realisticCameraImg;

type WorkspaceView = 'studio' | 'roster' | 'guide';
type PreviewSideFilter = 'both' | 'front' | 'back';

const DRAFT_STORAGE_KEY = 'dreamgraphy_active_draft_v2';
const ROSTER_STORAGE_KEY = 'dreamgraphy_staff_roster_v1';

function loadInitialDraft(): CardProfile {
  try {
    const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
    if (raw) {
      return createDefaultProfile(JSON.parse(raw) as Partial<CardProfile>);
    }
  } catch {
    // Ignore storage read errors
  }
  return createDefaultProfile();
}

function loadInitialRoster(): CardProfile[] {
  try {
    const raw = localStorage.getItem(ROSTER_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<CardProfile>[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map((item) => createDefaultProfile(item));
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return [
    createDefaultProfile({
      id: 'emp-shahin',
      employeeName: 'SHAHIN ALAM',
      role: 'CINEMATOGRAPHER',
      idNumber: 'DG-202601',
      contact: '01716-334026',
    }),
  ];
}

function nextStaffIdNumber(roster: CardProfile[], currentId: string): string {
  const existing = new Set(roster.map((r) => r.idNumber));
  const match = currentId.match(/^(.*?)(\d+)$/);
  if (match) {
    const prefix = match[1];
    let num = parseInt(match[2], 10) + 1;
    const width = match[2].length;
    while (existing.has(`${prefix}${String(num).padStart(width, '0')}`)) {
      num += 1;
    }
    return `${prefix}${String(num).padStart(width, '0')}`;
  }
  return `DG-2026${String(roster.length + 1).padStart(2, '0')}`;
}

export default function App() {
  const [view, setView] = useState<WorkspaceView>('studio');
  const [sideFilter, setSideFilter] = useState<PreviewSideFilter>('both');
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>('details');
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const [profile, setProfile] = useState<CardProfile>(loadInitialDraft);
  const [roster, setRoster] = useState<CardProfile[]>(loadInitialRoster);
  const [guides, setGuides] = useState<GuideOptions>({
    showLanyardPunch: false,
    showSafeMargin: false,
    showEditHints: true,
  });

  const [generatedQrUrl, setGeneratedQrUrl] = useState<string | null>(null);
  const [croppedPhotoUrl, setCroppedPhotoUrl] = useState<string | null>(null);
  const [cameraAssetUrl, setCameraAssetUrl] = useState<string>(REALISTIC_CAMERA_SRC);
  const [isExporting, setIsExporting] = useState(false);
  const [status, setStatus] = useState<{ text: string; isError: boolean } | null>(null);

  const frontCardRef = useRef<HTMLDivElement | null>(null);
  const backCardRef = useRef<HTMLDivElement | null>(null);
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const qrInputRef = useRef<HTMLInputElement | null>(null);

  // Persist active draft
  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // Ignore quota errors on large images
    }
  }, [profile]);

  // Pre-process photorealistic DSLR camera into transparent feathered PNG for seamless export
  useEffect(() => {
    let active = true;
    renderFeatheredCameraDataUrl(REALISTIC_CAMERA_SRC)
      .then((url) => {
        if (active) setCameraAssetUrl(url);
      })
      .catch(() => {
        if (active) setCameraAssetUrl(REALISTIC_CAMERA_SRC);
      });
    return () => {
      active = false;
    };
  }, []);

  // Persist roster
  useEffect(() => {
    try {
      localStorage.setItem(ROSTER_STORAGE_KEY, JSON.stringify(roster));
    } catch {
      // Ignore quota errors
    }
  }, [roster]);

  // Generate crisp QR code whenever auto QR content changes
  useEffect(() => {
    let active = true;
    if (profile.qrMode !== 'auto') {
      return;
    }
    const content = profile.qrContent.trim();
    if (!content) {
      setGeneratedQrUrl(null);
      return;
    }
    QRCode.toDataURL(content, {
      width: 440,
      margin: 1,
      errorCorrectionLevel: 'H',
      color: {
        dark: '#09090b',
        light: '#ffffff',
      },
    })
      .then((url) => {
        if (active) setGeneratedQrUrl(url);
      })
      .catch(() => {
        if (active) setGeneratedQrUrl(null);
      });
    return () => {
      active = false;
    };
  }, [profile.qrMode, profile.qrContent]);

  // Render cropped/zoomed portrait photo offscreen for pixel-identical PDF/PNG export
  useEffect(() => {
    let active = true;
    if (!profile.photoDataUrl) {
      setCroppedPhotoUrl(null);
      return;
    }
    renderCroppedPhotoDataUrl(
      profile.photoDataUrl,
      profile.photoZoom,
      profile.photoOffsetX,
      profile.photoOffsetY
    )
      .then((url) => {
        if (active) setCroppedPhotoUrl(url);
      })
      .catch(() => {
        if (active) setCroppedPhotoUrl(profile.photoDataUrl);
      });
    return () => {
      active = false;
    };
  }, [profile.photoDataUrl, profile.photoZoom, profile.photoOffsetX, profile.photoOffsetY]);

  const notify = (text: string, isError = false) => {
    setStatus({ text, isError });
  };

  const updateField = <K extends keyof CardProfile>(key: K, value: CardProfile[K]) => {
    setProfile((prev) => ({
      ...prev,
      [key]: value,
      updatedAt: Date.now(),
    }));
  };

  const handleSelectCardField = (fieldKey: string) => {
    setFocusedField(fieldKey);
    if (fieldKey === 'qrContent') {
      setInspectorTab('media');
    } else {
      setInspectorTab('details');
    }
  };

  const handleImageUpload = (
    event: React.ChangeEvent<HTMLInputElement>,
    target: 'photo' | 'qr'
  ) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      notify('অনুগ্রহ করে একটি সঠিক ছবি (PNG/JPG) নির্বাচন করুন।', true);
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result;
      if (typeof result !== 'string') return;
      if (target === 'photo') {
        setProfile((prev) => ({
          ...prev,
          photoDataUrl: result,
          photoZoom: 1,
          photoOffsetX: 0,
          photoOffsetY: 0,
          updatedAt: Date.now(),
        }));
        setInspectorTab('media');
        notify('কর্মীর ছবি কার্ডে যুক্ত হয়েছে। প্রয়োজনে জুম ও পজিশন ঠিক করে নিন।');
      } else {
        setProfile((prev) => ({
          ...prev,
          qrMode: 'upload',
          qrCustomDataUrl: result,
          updatedAt: Date.now(),
        }));
        setInspectorTab('media');
        notify('কাস্টম QR কোড কার্ডে যুক্ত হয়েছে।');
      }
    };
    reader.onerror = () => {
      notify('ছবি পড়তে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।', true);
    };
    reader.readAsDataURL(file);
  };

  const handleSaveToRoster = () => {
    const cleanName = profile.employeeName.trim() || 'UNNAMED STAFF';
    const nextItem: CardProfile = {
      ...profile,
      employeeName: cleanName,
      updatedAt: Date.now(),
    };
    setRoster((prev) => {
      const existsIdx = prev.findIndex((item) => item.id === nextItem.id);
      if (existsIdx >= 0) {
        const copy = [...prev];
        copy[existsIdx] = nextItem;
        return copy;
      }
      return [nextItem, ...prev];
    });
    notify(`${cleanName} (${nextItem.idNumber}) টিম লিস্টে সেভ হয়েছে।`);
  };

  const handleCreateNewStaff = () => {
    const newIdNumber = nextStaffIdNumber(roster, profile.idNumber);
    const fresh = createDefaultProfile({
      id: `emp-${Date.now()}`,
      employeeName: 'NEW EMPLOYEE',
      role: 'LEAD PHOTOGRAPHER',
      idNumber: newIdNumber,
      brandName: profile.brandName,
      brandTagline: profile.brandTagline,
      footerScript: profile.footerScript,
      location: profile.location,
      backMessage: profile.backMessage,
      signatureName: profile.signatureName,
      signatureTitle: profile.signatureTitle,
      returnNote: profile.returnNote,
      qrContent: `https://wa.me/8801716334026`,
    });
    setProfile(fresh);
    setView('studio');
    setInspectorTab('details');
    notify(`নতুন কর্মীর কার্ড (${newIdNumber}) তৈরি করা হয়েছে। নাম ও ছবি বসিয়ে নিন।`);
  };

  const handleLoadFromRoster = (item: CardProfile) => {
    setProfile({ ...item });
    setView('studio');
    notify(`${item.employeeName} এর কার্ড এডিটরে লোড করা হয়েছে।`);
  };

  const handleDuplicateRosterItem = (item: CardProfile) => {
    const nextNum = nextStaffIdNumber(roster, item.idNumber);
    const duplicated: CardProfile = {
      ...item,
      id: `emp-${Date.now()}`,
      employeeName: `${item.employeeName} (COPY)`,
      idNumber: nextNum,
      photoDataUrl: null,
      photoZoom: 1,
      photoOffsetX: 0,
      photoOffsetY: 0,
      updatedAt: Date.now(),
    };
    setRoster((prev) => [duplicated, ...prev]);
    notify(`${nextNum} আইডিতে ডুপ্লিকেট কার্ড তৈরি হয়েছে।`);
  };

  const handleDeleteRosterItem = (id: string) => {
    setRoster((prev) => prev.filter((item) => item.id !== id));
    notify('কর্মীর কার্ড তালিকা থেকে মুছে ফেলা হয়েছে।');
  };

  const handleResetDemo = () => {
    setProfile(createDefaultProfile({ id: profile.id }));
    notify('ডিফল্ট ডেমো তথ্য রিসেট করা হয়েছে।');
  };

  const safeSlug = (profile.employeeName || 'DreamGraphy')
    .trim()
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');

  const runExport = async (label: string, task: () => Promise<void>) => {
    if (isExporting) return;
    setIsExporting(true);
    notify(`${label} তৈরি হচ্ছে, অনুগ্রহ করে অপেক্ষা করুন...`);
    try {
      await task();
      notify(`${label} ডাউনলোড সম্পন্ন হয়েছে!`);
    } catch {
      notify(`${label} তৈরি করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।`, true);
    } finally {
      setIsExporting(false);
    }
  };

  const ensureBothSidesVisibleForExport = async (fn: () => Promise<void>) => {
    const prevFilter = sideFilter;
    if (prevFilter !== 'both') {
      setSideFilter('both');
      await new Promise((r) => setTimeout(r, 80));
    }
    try {
      await fn();
    } finally {
      if (prevFilter !== 'both') {
        setSideFilter(prevFilter);
      }
    }
  };

  const handleExportA4Sheet = () => {
    if (view !== 'studio') {
      setView('studio');
    }
    runExport('A4 Print Shop Sheet PDF', async () => {
      await new Promise((r) => setTimeout(r, 80));
      await ensureBothSidesVisibleForExport(async () => {
        if (!frontCardRef.current || !backCardRef.current) {
          throw new Error('Card elements missing');
        }
        await exportA4PrintSheetPDF(
          frontCardRef.current,
          backCardRef.current,
          `DreamGraphy_${safeSlug}_A4_PrintSheet.pdf`,
          `${profile.employeeName} (${profile.idNumber})`
        );
      });
    });
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 flex flex-col">
      {/* Hidden File Inputs */}
      <input
        ref={photoInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleImageUpload(e, 'photo')}
      />
      <input
        ref={qrInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleImageUpload(e, 'qr')}
      />

      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 border-b border-zinc-800/90 bg-[#09090b]/95 backdrop-blur-md">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => setView('studio')}
            className="text-lg sm:text-xl font-bold tracking-tight text-[#f5c953] whitespace-nowrap shrink-0 cursor-pointer"
            style={{ fontFamily: "'Cinzel', serif" }}
          >
            DreamGraphy
          </button>

          {/* Zone 2: Single-line Navigation Links */}
          <nav className="flex items-center gap-5 sm:gap-7 text-xs sm:text-sm font-medium">
            <button
              type="button"
              onClick={() => setView('studio')}
              className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 ${
                view === 'studio'
                  ? 'text-[#f5c953] border-[#f5c953]'
                  : 'text-zinc-400 border-transparent hover:text-zinc-100'
              }`}
            >
              Card Studio
            </button>
            <button
              type="button"
              onClick={() => setView('roster')}
              className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 ${
                view === 'roster'
                  ? 'text-[#f5c953] border-[#f5c953]'
                  : 'text-zinc-400 border-transparent hover:text-zinc-100'
              }`}
            >
              Team Roster ({roster.length})
            </button>
            <button
              type="button"
              onClick={() => setView('guide')}
              className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 ${
                view === 'guide'
                  ? 'text-[#f5c953] border-[#f5c953]'
                  : 'text-zinc-400 border-transparent hover:text-zinc-100'
              }`}
            >
              Print Guide
            </button>
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="shrink-0">
            <button
              type="button"
              disabled={isExporting}
              onClick={handleExportA4Sheet}
              className="px-3.5 sm:px-4 py-2 rounded-xl bg-[#f5c953] hover:bg-[#fbd56d] disabled:opacity-60 text-zinc-950 text-xs sm:text-sm font-bold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span className="hidden sm:inline">Print A4 Sheet</span>
              <span className="sm:hidden">A4 PDF</span>
            </button>
          </div>
        </div>
      </header>

      {/* Non-blocking Status Bar */}
      {status && (
        <div className="max-w-[1400px] w-full mx-auto px-4 sm:px-6 pt-4">
          <div
            className={`px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-medium flex items-center justify-between gap-3 ${
              status.isError
                ? 'bg-rose-950/50 border-rose-500/40 text-rose-200'
                : 'bg-amber-950/35 border-[#f5c953]/40 text-[#fde68a]'
            }`}
          >
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              {status.text}
            </span>
            <button
              type="button"
              onClick={() => setStatus(null)}
              className="text-xs opacity-75 hover:opacity-100 cursor-pointer shrink-0"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* VIEW 1: CARD STUDIO */}
      {view === 'studio' && (
        <main className="flex-1 max-w-[1400px] w-full mx-auto px-4 sm:px-6 py-6 flex flex-col gap-6">
          {/* Sub-toolbar: Clean unboxed metadata + Side filter + New Card */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-zinc-800/80">
            <div>
              <h1 className="text-lg sm:text-xl font-bold text-zinc-100">
                Employee ID Card Preview &amp; Print Exporter
              </h1>
              <p className="text-xs text-zinc-400 mt-0.5 font-mono-tabular">
                CR80 Standard · 2.125&Prime; × 3.375&Prime; (54mm × 85.6mm) · 4× HD Export (1280 × 2032 px)
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {/* Segmented Side Filter */}
              <div className="flex items-center gap-1 p-1 rounded-lg bg-[#111114] border border-zinc-800">
                <button
                  type="button"
                  onClick={() => setSideFilter('both')}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    sideFilter === 'both'
                      ? 'bg-zinc-800 text-[#fde68a]'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  সামন + পিছন
                </button>
                <button
                  type="button"
                  onClick={() => setSideFilter('front')}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    sideFilter === 'front'
                      ? 'bg-zinc-800 text-[#fde68a]'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  শুধু সামন
                </button>
                <button
                  type="button"
                  onClick={() => setSideFilter('back')}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    sideFilter === 'back'
                      ? 'bg-zinc-800 text-[#fde68a]'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  শুধু পিছন
                </button>
              </div>

              <button
                type="button"
                onClick={handleCreateNewStaff}
                className="px-3.5 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-xs font-semibold text-zinc-200 flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5 text-[#f5c953]" />
                নতুন কর্মী
              </button>
            </div>
          </div>

          {/* Main 2-Column Studio Grid */}
          <div className="flex flex-col lg:flex-row items-start gap-7">
            {/* Left/Center: Live Card Canvas + Export Actions */}
            <div className="flex-1 w-full flex flex-col items-center gap-7">
              <div className="w-full bg-[#111114] border border-zinc-800 rounded-2xl p-5 sm:p-8 flex flex-col items-center gap-6">
                {/* Preview Cards Row */}
                <div className="flex flex-wrap items-start justify-center gap-8 xl:gap-10 w-full">
                  {(sideFilter === 'both' || sideFilter === 'front') && (
                    <div className="flex flex-col items-center gap-3">
                      <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                        Front Side · সামন সাইড
                      </span>
                      <FrontIdCard
                        profile={profile}
                        guides={guides}
                        cameraAssetUrl={cameraAssetUrl}
                        cardRef={frontCardRef}
                        croppedPhotoUrl={croppedPhotoUrl}
                        onTriggerPhotoUpload={() => photoInputRef.current?.click()}
                        onSelectField={handleSelectCardField}
                        onUpdateField={updateField}
                      />
                    </div>
                  )}

                  {(sideFilter === 'both' || sideFilter === 'back') && (
                    <div className="flex flex-col items-center gap-3">
                      <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                        Back Side · পিছন সাইড
                      </span>
                      <BackIdCard
                        profile={profile}
                        guides={guides}
                        cameraAssetUrl={cameraAssetUrl}
                        cardRef={backCardRef}
                        generatedQrUrl={generatedQrUrl}
                        onTriggerQrUpload={() => qrInputRef.current?.click()}
                        onSelectField={handleSelectCardField}
                        onUpdateField={updateField}
                      />
                    </div>
                  )}
                </div>

                {/* Quick Guide Toggle Strip */}
                <div className="flex flex-wrap items-center justify-center gap-5 pt-4 border-t border-zinc-800/80 w-full text-xs text-zinc-400">
                  <label className="flex items-center gap-2 cursor-pointer hover:text-zinc-200">
                    <input
                      type="checkbox"
                      checked={guides.showLanyardPunch}
                      onChange={(e) =>
                        setGuides((g) => ({ ...g, showLanyardPunch: e.target.checked }))
                      }
                      className="accent-[#f5c953] cursor-pointer"
                    />
                    Lanyard Slot Preview
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer hover:text-zinc-200">
                    <input
                      type="checkbox"
                      checked={guides.showSafeMargin}
                      onChange={(e) =>
                        setGuides((g) => ({ ...g, showSafeMargin: e.target.checked }))
                      }
                      className="accent-[#f5c953] cursor-pointer"
                    />
                    Safe Margin Guide
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer hover:text-zinc-200">
                    <input
                      type="checkbox"
                      checked={guides.showEditHints}
                      onChange={(e) =>
                        setGuides((g) => ({ ...g, showEditHints: e.target.checked }))
                      }
                      className="accent-[#f5c953] cursor-pointer"
                    />
                    Editable Field Underline
                  </label>
                </div>
              </div>

              {/* Print & High-Res Export Panel */}
              <div className="w-full bg-[#111114] border border-zinc-800 rounded-2xl p-4 sm:p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-semibold text-zinc-100">
                      প্রিন্ট-রেডি ডাউনলোড (CR80 PDF, A4 Print Sheet ও HD PNG)
                    </h2>
                    <p className="text-xs text-zinc-400">
                      প্রিন্টের সময় গাইডলাইনগুলো অটোমেটিক লুকিয়ে যাবে এবং ফুল কোয়ালিটিতে এক্সপোর্ট হবে।
                    </p>
                  </div>
                </div>

                {/* CR80 & A4 PDF Actions */}
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2.5">
                  <button
                    type="button"
                    disabled={isExporting}
                    onClick={() =>
                      runExport('শুধু সামন সাইড PDF', () =>
                        ensureBothSidesVisibleForExport(async () => {
                          if (!frontCardRef.current) throw new Error('Missing front card');
                          await exportSingleCR80PDF(
                            frontCardRef.current,
                            `DreamGraphy_${safeSlug}_Front_CR80.pdf`
                          );
                        })
                      )
                    }
                    className="py-2.5 px-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-[#f5c953]/50 text-[#fde68a] text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    সামন সাইড PDF
                  </button>

                  <button
                    type="button"
                    disabled={isExporting}
                    onClick={() =>
                      runExport('শুধু পিছন সাইড PDF', () =>
                        ensureBothSidesVisibleForExport(async () => {
                          if (!backCardRef.current) throw new Error('Missing back card');
                          await exportSingleCR80PDF(
                            backCardRef.current,
                            `DreamGraphy_${safeSlug}_Back_CR80.pdf`
                          );
                        })
                      )
                    }
                    className="py-2.5 px-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-[#f5c953]/50 text-[#fde68a] text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    পিছন সাইড PDF
                  </button>

                  <button
                    type="button"
                    disabled={isExporting}
                    onClick={() =>
                      runExport('দুটো একসাথে PDF (Front + Back)', () =>
                        ensureBothSidesVisibleForExport(async () => {
                          if (!frontCardRef.current || !backCardRef.current) {
                            throw new Error('Missing cards');
                          }
                          await exportCombinedCR80PDF(
                            frontCardRef.current,
                            backCardRef.current,
                            `DreamGraphy_${safeSlug}_Front_Back_CR80.pdf`
                          );
                        })
                      )
                    }
                    className="py-2.5 px-3 rounded-xl bg-[#f5c953] hover:bg-[#fbd56d] text-zinc-950 text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <Layers className="w-3.5 h-3.5" />
                    দুটো একসাথে CR80 PDF
                  </button>

                  <button
                    type="button"
                    disabled={isExporting}
                    onClick={handleExportA4Sheet}
                    className="py-2.5 px-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-100 text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5 text-[#f5c953]" />
                    A4 প্রিন্ট শিট (Crop Marks)
                  </button>
                </div>

                {/* High-Res PNG Actions */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 border-t border-zinc-800/80">
                  <button
                    type="button"
                    disabled={isExporting}
                    onClick={() =>
                      runExport('সামন সাইড HD PNG', () =>
                        ensureBothSidesVisibleForExport(async () => {
                          if (!frontCardRef.current) throw new Error('Missing front card');
                          await exportSinglePNG(
                            frontCardRef.current,
                            `DreamGraphy_${safeSlug}_Front_HD.png`
                          );
                        })
                      )
                    }
                    className="py-2.5 px-3 rounded-xl bg-zinc-950 hover:bg-zinc-900 border border-zinc-800 text-zinc-200 text-xs font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <FileImage className="w-3.5 h-3.5 text-[#f5c953]" />
                    সামন সাইড PNG (4× HD)
                  </button>

                  <button
                    type="button"
                    disabled={isExporting}
                    onClick={() =>
                      runExport('পিছন সাইড HD PNG', () =>
                        ensureBothSidesVisibleForExport(async () => {
                          if (!backCardRef.current) throw new Error('Missing back card');
                          await exportSinglePNG(
                            backCardRef.current,
                            `DreamGraphy_${safeSlug}_Back_HD.png`
                          );
                        })
                      )
                    }
                    className="py-2.5 px-3 rounded-xl bg-zinc-950 hover:bg-zinc-900 border border-zinc-800 text-zinc-200 text-xs font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <FileImage className="w-3.5 h-3.5 text-[#f5c953]" />
                    পিছন সাইড PNG (4× HD)
                  </button>

                  <button
                    type="button"
                    disabled={isExporting}
                    onClick={() =>
                      runExport('দুটো একসাথে HD PNG', () =>
                        ensureBothSidesVisibleForExport(async () => {
                          if (!frontCardRef.current || !backCardRef.current) {
                            throw new Error('Missing cards');
                          }
                          await exportCombinedPNG(
                            frontCardRef.current,
                            backCardRef.current,
                            `DreamGraphy_${safeSlug}_Combined_HD.png`
                          );
                        })
                      )
                    }
                    className="py-2.5 px-3 rounded-xl bg-zinc-950 hover:bg-zinc-900 border border-zinc-800 text-zinc-200 text-xs font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5 text-[#f5c953]" />
                    দুটো একসাথে PNG (Side-by-Side)
                  </button>
                </div>
              </div>
            </div>

            {/* Right Sidebar: Structured Inspector */}
            <CardInspector
              profile={profile}
              guides={guides}
              activeTab={inspectorTab}
              focusedField={focusedField}
              onTabChange={setInspectorTab}
              onUpdateField={updateField}
              onUpdateGuides={(next) => setGuides((prev) => ({ ...prev, ...next }))}
              onTriggerPhotoUpload={() => photoInputRef.current?.click()}
              onTriggerQrUpload={() => qrInputRef.current?.click()}
              onSaveToRoster={handleSaveToRoster}
              onResetDemo={handleResetDemo}
            />
          </div>
        </main>
      )}

      {/* VIEW 2: TEAM ROSTER */}
      {view === 'roster' && (
        <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-zinc-800">
            <div>
              <h1 className="text-xl font-bold text-zinc-100 flex items-center gap-2.5">
                <Users className="w-5 h-5 text-[#f5c953]" />
                DreamGraphy Team Roster
              </h1>
              <p className="text-xs sm:text-sm text-zinc-400 mt-1">
                আপনার টিমের সব কর্মীর ID কার্ড প্রোফাইল এখানে সেভ থাকে। যেকোনো সময় ক্লিক করে এডিট বা প্রিন্ট করতে পারবেন।
              </p>
            </div>
            <button
              type="button"
              onClick={handleCreateNewStaff}
              className="px-4 py-2.5 rounded-xl bg-[#f5c953] hover:bg-[#fbd56d] text-zinc-950 text-xs sm:text-sm font-bold flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              নতুন কর্মীর কার্ড বানান
            </button>
          </div>

          {roster.length === 0 ? (
            <RosterEmptyHint />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {roster.map((item) => (
                <div
                  key={item.id}
                  className="bg-[#111114] border border-zinc-800 rounded-2xl p-4 flex flex-col justify-between gap-4"
                >
                  <div className="flex items-start gap-3.5">
                    <div className="w-14 h-16 rounded-lg overflow-hidden bg-zinc-900 border border-[#f5c953]/50 shrink-0 flex items-center justify-center">
                      {item.photoDataUrl ? (
                        <img
                          src={item.photoDataUrl}
                          alt={item.employeeName}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-[10px] font-bold text-[#f5c953]">NO PHOTO</span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm font-bold text-zinc-100 truncate">
                        {item.employeeName}
                      </h3>
                      <p className="text-xs font-semibold text-[#f5c953] truncate mt-0.5">
                        {item.role}
                      </p>
                      <p className="text-xs text-zinc-400 mt-1 font-mono-tabular">
                        {item.idNumber} · {item.contact}
                      </p>
                      <p className="text-[11px] text-zinc-500 mt-0.5 truncate">
                        {item.bloodGroup} · {item.location}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-3 border-t border-zinc-800/80">
                    <button
                      type="button"
                      onClick={() => handleLoadFromRoster(item)}
                      className="flex-1 py-2 px-3 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-[#fde68a] text-xs font-semibold transition-colors cursor-pointer"
                    >
                      এডিট ও প্রিন্ট
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDuplicateRosterItem(item)}
                      title="নতুন কর্মীর জন্য কপি করুন"
                      className="p-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 transition-colors cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteRosterItem(item.id)}
                      title="মুছে ফেলুন"
                      className="p-2 rounded-lg bg-zinc-900 hover:bg-rose-950/60 border border-zinc-800 text-rose-400 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      )}

      {/* VIEW 3: PRINT GUIDE */}
      {view === 'guide' && (
        <main className="flex-1 max-w-[960px] w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
          <div className="pb-4 border-b border-zinc-800">
            <h1 className="text-xl font-bold text-zinc-100">
              DreamGraphy PVC / ID Card Print Checklist
            </h1>
            <p className="text-xs sm:text-sm text-zinc-400 mt-1">
              প্রিন্ট শপে পাঠানোর আগে বা নিজস্ব প্রিন্টারে প্রিন্ট করার সময় নিচের বিষয়গুলো মিলিয়ে নিন।
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-[#111114] border border-zinc-800 rounded-2xl p-5 space-y-2.5">
              <h2 className="text-sm font-bold text-[#f5c953]">01. সঠিক কার্ড সাইজ (CR80)</h2>
              <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                আন্তর্জাতিক স্ট্যান্ডার্ড PVC আইডি কার্ডের মাপ <span className="font-mono-tabular text-zinc-100">2.125&Prime; × 3.375&Prime;</span> (<span className="font-mono-tabular text-zinc-100">54mm × 85.6mm</span>)। আমাদের CR80 PDF এবং A4 Print Sheet ঠিক এই মাপেই তৈরি হয়। প্রিন্ট দেওয়ার সময় প্রিন্টার ডায়ালগে <strong className="text-zinc-100">Scale: 100% / Actual Size</strong> সিলেক্ট করুন ("Fit to Page" বন্ধ রাখুন)।
              </p>
            </div>

            <div className="bg-[#111114] border border-zinc-800 rounded-2xl p-5 space-y-2.5">
              <h2 className="text-sm font-bold text-[#f5c953]">02. ফিতার পাঞ্চ / ছিদ্র (Lanyard Punch)</h2>
              <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                কার্ডে ফিতা লাগানোর জন্য উপরে মাঝখানে ছিদ্র করলে <strong className="text-zinc-100">Lanyard Slot Preview</strong> চালু করে দেখে নিন যেন DreamGraphy লেখার উপর ছিদ্র না পড়ে। প্রয়োজনে পিভিসি পাঞ্চের বদলে <strong className="text-zinc-100">Plastic Card Holder (Sleeve)</strong> ব্যবহার করলে কার্ডের ডিজাইন অক্ষত থাকবে।
              </p>
            </div>

            <div className="bg-[#111114] border border-zinc-800 rounded-2xl p-5 space-y-2.5">
              <h2 className="text-sm font-bold text-[#f5c953]">03. অটো QR কোড ও ছবি</h2>
              <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                পেছনে WhatsApp লিংক (<span className="font-mono-tabular">wa.me/880...</span>), ফেসবুক পেজ বা পোর্টফোলিও লিংক বসালে সাথে সাথে হাই-কন্ট্রাস্ট QR তৈরি হয়ে যাবে। প্রিন্ট করার আগে ফোনের ক্যামেরা দিয়ে স্ক্রিন থেকেই একবার স্ক্যান করে যাচাই করে নিন।
              </p>
            </div>

            <div className="bg-[#111114] border border-zinc-800 rounded-2xl p-5 space-y-2.5">
              <h2 className="text-sm font-bold text-[#f5c953]">04. A4 প্রিন্ট শিট ও কাটিং মার্ক</h2>
              <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                দোকান থেকে পিভিসি/ড্রাগন শিট বা লেমিনেটেড কার্ড প্রিন্ট করলে <strong className="text-zinc-100">Print A4 Sheet</strong> বাটনে ক্লিক করে PDF নামান। এতে Front ও Back পাশাপাশি ক্রপ-মার্কসহ (Cut Marks) থাকবে, ফলে কাটার সময় কোনো মাপ এদিক-সেদিক হবে না।
              </p>
            </div>
          </div>
        </main>
      )}
    </div>
  );
}
