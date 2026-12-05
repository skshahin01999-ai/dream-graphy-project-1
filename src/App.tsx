import React, { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  Copy,
  Download,
  FileImage,
  FileText,
  FolderOpen,
  Layers,
  Maximize2,
  Minimize2,
  Pin,
  PinOff,
  Plus,
  Printer,
  RotateCcw,
  Save,
  Trash2,
  Users,
} from 'lucide-react';
import {
  EmployeeDetailsPanel,
  PhotoControlPanel,
  QrAndBackPanel,
  RosterEmptyHint,
} from './components/CardInspector';
import { BackIdCard, FrontIdCard } from './components/IdCardPreview';
import { CardProfile, createDefaultProfile, GuideOptions } from './types/card';
import {
  exportA4PrintSheetPDF,
  exportCombinedCR80PDF,
  exportCombinedPNG,
  ExportResult,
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
type StudioFolder = 'identity' | 'photo' | 'qr' | 'export';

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
  const [activeFolder, setActiveFolder] = useState<StudioFolder>('identity');
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [fitCardsToScreen, setFitCardsToScreen] = useState<boolean>(true);
  const [pinCardsTop, setPinCardsTop] = useState<boolean>(false);
  const [stageWidth, setStageWidth] = useState<number>(800);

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
  const [lastExport, setLastExport] = useState<ExportResult | null>(null);
  const [status, setStatus] = useState<{ text: string; isError: boolean } | null>(null);

  const stageContainerRef = useRef<HTMLDivElement | null>(null);
  const frontCardRef = useRef<HTMLDivElement | null>(null);
  const backCardRef = useRef<HTMLDivElement | null>(null);
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const qrInputRef = useRef<HTMLInputElement | null>(null);
  const detailsSectionRef = useRef<HTMLDivElement | null>(null);
  const qrSectionRef = useRef<HTMLDivElement | null>(null);

  // Measure preview stage width so both cards scale side-by-side cleanly on any phone/desktop
  useEffect(() => {
    const el = stageContainerRef.current;
    if (!el) return;
    const updateWidth = () => {
      setStageWidth(el.clientWidth || 800);
    };
    updateWidth();
    const observer = new ResizeObserver(updateWidth);
    observer.observe(el);
    return () => observer.disconnect();
  }, [view]);

  // Persist active draft
  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // Ignore quota errors
    }
  }, [profile]);

  // Pre-process photorealistic DSLR camera into transparent feathered PNG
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

  const handleNudgePhoto = (dx: number, dy: number) => {
    setProfile((prev) => ({
      ...prev,
      photoOffsetX: Math.max(-110, Math.min(110, Math.round(prev.photoOffsetX + dx))),
      photoOffsetY: Math.max(-110, Math.min(110, Math.round(prev.photoOffsetY + dy))),
      updatedAt: Date.now(),
    }));
  };

  const handleSelectCardField = (fieldKey: string) => {
    setFocusedField(fieldKey);
    if (fieldKey === 'qrContent') {
      setActiveFolder('qr');
      qrSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } else {
      setActiveFolder('identity');
      detailsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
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
        notify('কর্মীর ছবি যুক্ত হয়েছে। আঙুল/মাউস দিয়ে টেনে বা বাটন দিয়ে উপরে-নিচে সেট করুন।');
      } else {
        setProfile((prev) => ({
          ...prev,
          qrMode: 'upload',
          qrCustomDataUrl: result,
          updatedAt: Date.now(),
        }));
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

  const renderAssets = {
    croppedPhotoUrl,
    qrUrl: generatedQrUrl,
    cameraAssetUrl,
  };

  const runExport = async (label: string, task: () => Promise<ExportResult>) => {
    if (isExporting) return;
    setIsExporting(true);
    notify(`${label} (750 DPI Ultra-HD) তৈরি হচ্ছে...`);
    try {
      const result = await task();
      setLastExport((prev) => {
        if (prev?.blobUrl) {
          URL.revokeObjectURL(prev.blobUrl);
        }
        return result;
      });
      notify(`${label} ডাউনলোড শুরু হয়েছে! (${result.filename})`);
    } catch {
      notify(`${label} তৈরি করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।`, true);
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportA4Sheet = () => {
    runExport('A4 Print Shop Sheet PDF', () =>
      exportA4PrintSheetPDF(
        profile,
        renderAssets,
        `DreamGraphy_${safeSlug || 'Card'}_A4_PrintSheet.pdf`,
        `${profile.employeeName} (${profile.idNumber})`
      )
    );
  };

  // Compute clean scale factor for top dual-card stage
  const rawWidth = sideFilter === 'both' ? 664 : 320;
  const computedScale = fitCardsToScreen
    ? Math.min(1, Math.max(0.42, (stageWidth - 8) / rawWidth))
    : 1;
  const scaledW = Math.round(rawWidth * computedScale);
  const scaledH = Math.round(508 * computedScale);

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
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => setView('studio')}
            className="text-base sm:text-xl font-bold tracking-tight text-[#f5c953] whitespace-nowrap shrink-0 cursor-pointer"
            style={{ fontFamily: "'Cinzel', serif" }}
          >
            DreamGraphy
          </button>

          {/* Zone 2: Single-line Navigation Links */}
          <nav className="flex items-center gap-4 sm:gap-7 text-xs sm:text-sm font-medium">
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
              Team ({roster.length})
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
              onClick={() =>
                runExport('দুটো একসাথে PDF (Front + Back)', () =>
                  exportCombinedCR80PDF(
                    profile,
                    renderAssets,
                    `DreamGraphy_${safeSlug || 'Card'}_Front_Back_CR80.pdf`
                  )
                )
              }
              className="px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl bg-[#f5c953] hover:bg-[#fbd56d] disabled:opacity-60 text-zinc-950 text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Layers className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Both PDF</span>
              <span className="sm:hidden">PDF</span>
            </button>
          </div>
        </div>
      </header>

      {/* Non-blocking Status Bar with Direct Download Link Fallback */}
      {status && (
        <div className="max-w-[1400px] w-full mx-auto px-4 sm:px-6 pt-3">
          <div
            className={`px-4 py-2 rounded-xl border text-xs sm:text-sm font-medium flex flex-wrap items-center justify-between gap-2.5 ${
              status.isError
                ? 'bg-rose-950/50 border-rose-500/40 text-rose-200'
                : 'bg-amber-950/35 border-[#f5c953]/40 text-[#fde68a]'
            }`}
          >
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              {status.text}
            </span>
            <div className="flex items-center gap-2.5 shrink-0">
              {!status.isError && lastExport && (
                <a
                  href={lastExport.blobUrl}
                  download={lastExport.filename}
                  className="px-3 py-1 rounded-lg bg-[#f5c953] hover:bg-[#fbd56d] text-zinc-950 text-xs font-bold flex items-center gap-1.5 transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  সরাসরি সেভ করুন
                </a>
              )}
              <button
                type="button"
                onClick={() => setStatus(null)}
                className="text-xs opacity-75 hover:opacity-100 cursor-pointer"
              >
                ✕
              </button>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 1: 3-COLUMN TEXTURED COCKPIT (Desktop) + FOLDER DRAWER WORKSPACE (Mobile/Tablet) */}
      {view === 'studio' && (
        <main className="flex-1 max-w-[1440px] w-full mx-auto px-3 sm:px-5 py-4 flex flex-col xl:grid xl:grid-cols-[330px_minmax(0,1fr)_350px] gap-4 items-start">
          {/* LEFT WORKSPACE COLUMN (Desktop) / IDENTITY FOLDER (Mobile when selected) */}
          <div
            ref={detailsSectionRef}
            className={`w-full order-3 xl:order-1 ${
              activeFolder === 'identity' ? 'block' : 'hidden xl:block'
            }`}
          >
            <EmployeeDetailsPanel
              profile={profile}
              focusedField={focusedField}
              onUpdateField={updateField}
            />
          </div>

          {/* CENTER STUDIO STAGE: DUAL CARDS ON TOP + FOLDER SWITCHER (Mobile) + EXPORT DOCK */}
          <div className="w-full min-w-0 order-1 xl:order-2 flex flex-col gap-4">
            {/* Textured Studio Cutting-Mat Card Stage */}
            <section
              className={`studio-canvas-texture border border-zinc-800 rounded-2xl p-3 sm:p-4 flex flex-col items-center gap-3 ${
                pinCardsTop ? 'sticky top-14 z-30 shadow-2xl shadow-black/95' : ''
              }`}
            >
              {/* Compact Top Stage Controls */}
              <div className="w-full flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-zinc-800/80">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-[#f5c953]">লাইভ কার্ড প্রিভিউ</span>
                  <span className="hidden md:inline text-[11px] text-zinc-400 font-mono-tabular">
                    · CR80 2.125&Prime; × 3.375&Prime;
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <div className="flex items-center gap-0.5 p-0.5 rounded-lg bg-zinc-950 border border-zinc-800">
                    <button
                      type="button"
                      onClick={() => setSideFilter('both')}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        sideFilter === 'both'
                          ? 'bg-zinc-800 text-[#fde68a]'
                          : 'text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      দুটোই
                    </button>
                    <button
                      type="button"
                      onClick={() => setSideFilter('front')}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        sideFilter === 'front'
                          ? 'bg-zinc-800 text-[#fde68a]'
                          : 'text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      সামন
                    </button>
                    <button
                      type="button"
                      onClick={() => setSideFilter('back')}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        sideFilter === 'back'
                          ? 'bg-zinc-800 text-[#fde68a]'
                          : 'text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      পিছন
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setFitCardsToScreen((v) => !v)}
                    className="px-2.5 py-1 rounded-lg bg-zinc-950 hover:bg-zinc-900 border border-zinc-800 text-[11px] font-medium text-zinc-300 flex items-center gap-1 cursor-pointer whitespace-nowrap"
                  >
                    {fitCardsToScreen ? (
                      <>
                        <Maximize2 className="w-3 h-3 text-[#f5c953]" />
                        বড়
                      </>
                    ) : (
                      <>
                        <Minimize2 className="w-3 h-3 text-[#f5c953]" />
                        ফিট
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setPinCardsTop((v) => !v)}
                    className={`px-2.5 py-1 rounded-lg border text-[11px] font-medium flex items-center gap-1 cursor-pointer whitespace-nowrap transition-colors ${
                      pinCardsTop
                        ? 'bg-[#f5c953]/20 border-[#f5c953]/60 text-[#fde68a]'
                        : 'bg-zinc-950 hover:bg-zinc-900 border-zinc-800 text-zinc-300'
                    }`}
                  >
                    {pinCardsTop ? <PinOff className="w-3 h-3" /> : <Pin className="w-3 h-3" />}
                    {pinCardsTop ? 'আনপিন' : 'পিন'}
                  </button>
                </div>
              </div>

              {/* Dual-Card Stage Container */}
              <div
                ref={stageContainerRef}
                className="w-full overflow-x-auto flex justify-center py-1"
              >
                <div
                  style={{
                    width: `${scaledW}px`,
                    height: `${scaledH}px`,
                    position: 'relative',
                    flexShrink: 0,
                  }}
                >
                  <div
                    style={{
                      width: `${rawWidth}px`,
                      height: '508px',
                      transform: `scale(${computedScale})`,
                      transformOrigin: 'top left',
                      display: 'flex',
                      alignItems: 'flex-start',
                      justifyContent: 'center',
                      gap: '24px',
                    }}
                  >
                    {(sideFilter === 'both' || sideFilter === 'front') && (
                      <FrontIdCard
                        profile={profile}
                        guides={guides}
                        cameraAssetUrl={cameraAssetUrl}
                        cardRef={frontCardRef}
                        croppedPhotoUrl={croppedPhotoUrl}
                        onTriggerPhotoUpload={() => photoInputRef.current?.click()}
                        onPanPhoto={handleNudgePhoto}
                        onSelectField={handleSelectCardField}
                        onUpdateField={updateField}
                      />
                    )}
                    {(sideFilter === 'both' || sideFilter === 'back') && (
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
                    )}
                  </div>
                </div>
              </div>

              {/* Instant Photo Quick-Move Strip */}
              {profile.photoDataUrl && (
                <div className="w-full pt-2.5 border-t border-zinc-800/80 flex flex-wrap items-center justify-center gap-2 text-xs">
                  <span className="text-zinc-400">ছবি সরান:</span>
                  <button
                    type="button"
                    onClick={() => handleNudgePhoto(0, -6)}
                    className="px-2 py-1 rounded-md bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 flex items-center gap-1 cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" /> উপরে
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNudgePhoto(0, 6)}
                    className="px-2 py-1 rounded-md bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 flex items-center gap-1 cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" /> নিচে
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNudgePhoto(-6, 0)}
                    className="px-2 py-1 rounded-md bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 flex items-center gap-1 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" /> বামে
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNudgePhoto(6, 0)}
                    className="px-2 py-1 rounded-md bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 flex items-center gap-1 cursor-pointer"
                  >
                    <ArrowRight className="w-3.5 h-3.5" /> ডানে
                  </button>
                </div>
              )}
            </section>

            {/* FOLDER SWITCHER BAR (Shown below cards on < xl screens so each section opens like an isolated folder) */}
            <div className="xl:hidden grid grid-cols-4 gap-1.5 p-1.5 rounded-2xl bg-[#111114] border border-zinc-800">
              <button
                type="button"
                onClick={() => setActiveFolder('identity')}
                className={`py-2.5 px-2 rounded-xl text-[11px] font-bold flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                  activeFolder === 'identity'
                    ? 'panel-texture-identity border border-[#f5c953]/60 text-[#fde68a]'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <FolderOpen className="w-3.5 h-3.5" />
                তথ্য
              </button>
              <button
                type="button"
                onClick={() => setActiveFolder('photo')}
                className={`py-2.5 px-2 rounded-xl text-[11px] font-bold flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                  activeFolder === 'photo'
                    ? 'panel-texture-media border border-[#f5c953]/60 text-[#fde68a]'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <FolderOpen className="w-3.5 h-3.5" />
                ছবি ও মুভ
              </button>
              <button
                type="button"
                onClick={() => setActiveFolder('qr')}
                className={`py-2.5 px-2 rounded-xl text-[11px] font-bold flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                  activeFolder === 'qr'
                    ? 'panel-texture-back border border-[#f5c953]/60 text-[#fde68a]'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <FolderOpen className="w-3.5 h-3.5" />
                QR ও পিছন
              </button>
              <button
                type="button"
                onClick={() => setActiveFolder('export')}
                className={`py-2.5 px-2 rounded-xl text-[11px] font-bold flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                  activeFolder === 'export'
                    ? 'panel-texture-export border border-[#f5c953]/60 text-[#fde68a]'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Download className="w-3.5 h-3.5" />
                ডাউনলোড
              </button>
            </div>

            {/* EXPORT & ROSTER FOLDER DOCK (Visible below cards on Desktop AND in Export Folder on Mobile) */}
            <section
              className={`panel-texture-export border border-amber-500/25 rounded-2xl p-4 space-y-4 ${
                activeFolder === 'export' ? 'block' : 'hidden xl:block'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-zinc-800/80 pb-3">
                <div>
                  <h2 className="text-sm font-bold text-[#f5c953]">
                    এক্সপোর্ট ও সেভ ফোল্ডার (750 DPI)
                  </h2>
                  <p className="text-[11px] text-zinc-400">
                    দুটো একসাথে PDF, A4 প্রিন্ট শিট বা ৭৫০ DPI PNG ডাউনলোড করুন।
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleSaveToRoster}
                    className="px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-[#f5c953]/50 text-[#fde68a] text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <Save className="w-3.5 h-3.5" />
                    টিমে সেভ
                  </button>
                  <button
                    type="button"
                    onClick={handleCreateNewStaff}
                    className="px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <Plus className="w-3.5 h-3.5 text-[#f5c953]" />
                    নতুন কর্মী
                  </button>
                  <button
                    type="button"
                    onClick={handleResetDemo}
                    className="px-2.5 py-1.5 rounded-xl bg-zinc-950 hover:bg-zinc-900 border border-zinc-800 text-zinc-300 text-xs font-medium flex items-center gap-1 cursor-pointer whitespace-nowrap"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    রিসেট
                  </button>
                </div>
              </div>

              {/* PDF Downloads */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={isExporting}
                  onClick={() =>
                    runExport('দুটো একসাথে PDF (Front + Back)', () =>
                      exportCombinedCR80PDF(
                        profile,
                        renderAssets,
                        `DreamGraphy_${safeSlug || 'Card'}_Front_Back_CR80.pdf`
                      )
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

                <button
                  type="button"
                  disabled={isExporting}
                  onClick={() =>
                    runExport('শুধু সামন সাইড PDF', () =>
                      exportSingleCR80PDF(
                        'front',
                        profile,
                        renderAssets,
                        `DreamGraphy_${safeSlug || 'Card'}_Front_CR80.pdf`
                      )
                    )
                  }
                  className="py-2.5 px-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-[#f5c953]/40 text-[#fde68a] text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5" />
                  সামন সাইড PDF
                </button>

                <button
                  type="button"
                  disabled={isExporting}
                  onClick={() =>
                    runExport('শুধু পিছন সাইড PDF', () =>
                      exportSingleCR80PDF(
                        'back',
                        profile,
                        renderAssets,
                        `DreamGraphy_${safeSlug || 'Card'}_Back_CR80.pdf`
                      )
                    )
                  }
                  className="py-2.5 px-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-[#f5c953]/40 text-[#fde68a] text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5" />
                  পিছন সাইড PDF
                </button>
              </div>

              {/* 750 DPI PNG Downloads */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-zinc-800/80">
                <button
                  type="button"
                  disabled={isExporting}
                  onClick={() =>
                    runExport('সামন সাইড HD PNG', () =>
                      exportSinglePNG(
                        'front',
                        profile,
                        renderAssets,
                        `DreamGraphy_${safeSlug || 'Card'}_Front_HD.png`
                      )
                    )
                  }
                  className="py-2 px-3 rounded-xl bg-zinc-950 hover:bg-zinc-900 border border-zinc-800 text-zinc-200 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <FileImage className="w-3.5 h-3.5 text-[#f5c953]" />
                  সামন PNG
                </button>

                <button
                  type="button"
                  disabled={isExporting}
                  onClick={() =>
                    runExport('পিছন সাইড HD PNG', () =>
                      exportSinglePNG(
                        'back',
                        profile,
                        renderAssets,
                        `DreamGraphy_${safeSlug || 'Card'}_Back_HD.png`
                      )
                    )
                  }
                  className="py-2 px-3 rounded-xl bg-zinc-950 hover:bg-zinc-900 border border-zinc-800 text-zinc-200 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <FileImage className="w-3.5 h-3.5 text-[#f5c953]" />
                  পিছন PNG
                </button>

                <button
                  type="button"
                  disabled={isExporting}
                  onClick={() =>
                    runExport('দুটো একসাথে HD PNG', () =>
                      exportCombinedPNG(
                        profile,
                        renderAssets,
                        `DreamGraphy_${safeSlug || 'Card'}_Combined_HD.png`
                      )
                    )
                  }
                  className="py-2 px-3 rounded-xl bg-zinc-950 hover:bg-zinc-900 border border-zinc-800 text-zinc-200 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-[#f5c953]" />
                  দুটো PNG
                </button>
              </div>
            </section>
          </div>

          {/* RIGHT WORKSPACE COLUMN (Desktop) / PHOTO & QR FOLDERS (Mobile when selected) */}
          <div className="w-full order-2 xl:order-3 space-y-4" ref={qrSectionRef}>
            <div className={activeFolder === 'photo' ? 'block' : 'hidden xl:block'}>
              <PhotoControlPanel
                profile={profile}
                onUpdateField={updateField}
                onTriggerPhotoUpload={() => photoInputRef.current?.click()}
                onNudgePhoto={handleNudgePhoto}
              />
            </div>

            <div className={activeFolder === 'qr' ? 'block' : 'hidden xl:block'}>
              <QrAndBackPanel
                profile={profile}
                guides={guides}
                focusedField={focusedField}
                onUpdateField={updateField}
                onUpdateGuides={(next) => setGuides((prev) => ({ ...prev, ...next }))}
                onTriggerQrUpload={() => qrInputRef.current?.click()}
              />
            </div>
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
                কার্ডে ফিতা লাগানোর জন্য উপরে মাঝখানে ছিদ্র করলে <strong className="text-zinc-100">Lanyard Slot গাইড</strong> চালু করে দেখে নিন যেন DreamGraphy লেখার উপর ছিদ্র না পড়ে। প্রয়োজনে পিভিসি পাঞ্চের বদলে <strong className="text-zinc-100">Plastic Card Holder (Sleeve)</strong> ব্যবহার করলে কার্ডের ডিজাইন অক্ষত থাকবে।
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
                দোকান থেকে পিভিসি/ড্রাগন শিট বা লেমিনেটেড কার্ড প্রিন্ট করলে <strong className="text-zinc-100">A4 প্রিন্ট শিট</strong> বাটনে ক্লিক করে PDF নামান। এতে Front ও Back পাশাপাশি ক্রপ-মার্কসহ (Cut Marks) থাকবে, ফলে কাটার সময় কোনো মাপ এদিক-সেদিক হবে না।
              </p>
            </div>
          </div>
        </main>
      )}
    </div>
  );
}
