import React from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Camera,
  FileSignature,
  QrCode,
  RotateCcw,
  Trash2,
  Upload,
  UserCheck,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  BLOOD_GROUPS,
  CardProfile,
  GuideOptions,
  ROLE_PRESETS,
} from '../types/card';

export type InspectorTab = 'details' | 'media' | 'back';

interface PanelCommonProps {
  profile: CardProfile;
  focusedField?: string | null;
  onUpdateField: <K extends keyof CardProfile>(key: K, value: CardProfile[K]) => void;
}

export function EmployeeDetailsPanel({
  profile,
  focusedField,
  onUpdateField,
}: PanelCommonProps) {
  return (
    <section className="panel-texture-identity border border-zinc-800/90 rounded-2xl p-4 sm:p-5 space-y-4">
      <div className="flex items-center justify-between border-b border-zinc-800/80 pb-3">
        <h2 className="text-sm font-bold text-[#f5c953]">
          কর্মীর তথ্য ফোল্ডার
        </h2>
        <span className="text-[11px] text-zinc-400">কার্ডে ক্লিক করেও লেখা যায়</span>
      </div>

      <div className="space-y-3.5">
        <div>
          <label className="block text-xs font-medium text-zinc-400 mb-1.5">
            কর্মীর নাম (Employee Name)
          </label>
          <input
            type="text"
            value={profile.employeeName}
            onChange={(e) => onUpdateField('employeeName', e.target.value)}
            placeholder="SHAHIN ALAM"
            className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 focus:border-[#f5c953] focus:outline-none text-sm text-zinc-100 uppercase"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-400 mb-1.5">
            পদবি / রোল (Role Ribbon)
          </label>
          <input
            type="text"
            value={profile.role}
            onChange={(e) => onUpdateField('role', e.target.value)}
            placeholder="CINEMATOGRAPHER"
            className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 focus:border-[#f5c953] focus:outline-none text-sm text-zinc-100 uppercase"
          />
          <div className="mt-2 flex flex-wrap gap-1.5">
            {ROLE_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => onUpdateField('role', preset)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                  profile.role.toUpperCase() === preset
                    ? 'bg-[#f5c953]/20 text-[#fde68a] border border-[#f5c953]/60'
                    : 'bg-zinc-900 text-zinc-400 border border-zinc-800 hover:text-zinc-200'
                }`}
              >
                {preset}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">
              ID Number
            </label>
            <input
              type="text"
              value={profile.idNumber}
              onChange={(e) => onUpdateField('idNumber', e.target.value)}
              placeholder="DG-202601"
              className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 focus:border-[#f5c953] focus:outline-none text-sm text-zinc-100 font-mono-tabular"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">
              Contact Number
            </label>
            <input
              type="text"
              value={profile.contact}
              onChange={(e) => onUpdateField('contact', e.target.value)}
              placeholder="01716-334026"
              className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 focus:border-[#f5c953] focus:outline-none text-sm text-zinc-100 font-mono-tabular"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">
              Blood Group
            </label>
            <select
              value={profile.bloodGroup}
              onChange={(e) => onUpdateField('bloodGroup', e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 focus:border-[#f5c953] focus:outline-none text-sm text-zinc-100"
            >
              {BLOOD_GROUPS.map((bg) => (
                <option key={bg} value={bg}>
                  {bg}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">
              Location / Studio Branch
            </label>
            <input
              type="text"
              value={profile.location}
              onChange={(e) => onUpdateField('location', e.target.value)}
              placeholder="Mymensingh • Muktagacha"
              className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 focus:border-[#f5c953] focus:outline-none text-sm text-zinc-100"
            />
          </div>
        </div>
      </div>

      {/* Brand Header & Script */}
      <div className="pt-4 border-t border-zinc-800/80 space-y-3">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
          Brand Header &amp; Footer
        </h3>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">
              Brand Name
            </label>
            <input
              type="text"
              value={profile.brandName}
              autoFocus={focusedField === 'brandName'}
              onChange={(e) => onUpdateField('brandName', e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 focus:border-[#f5c953] focus:outline-none text-sm text-zinc-100"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">
              Top Tagline
            </label>
            <input
              type="text"
              value={profile.brandTagline}
              onChange={(e) => onUpdateField('brandTagline', e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 focus:border-[#f5c953] focus:outline-none text-sm text-zinc-100"
            />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">
              Bottom Script (Front)
            </label>
            <input
              type="text"
              value={profile.footerScript}
              autoFocus={focusedField === 'footerScript'}
              onChange={(e) => onUpdateField('footerScript', e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 focus:border-[#f5c953] focus:outline-none text-sm text-zinc-100"
            />
          </div>
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-medium text-zinc-400">Validity Date</label>
              <input
                type="checkbox"
                checked={profile.showValidity}
                onChange={(e) => onUpdateField('showValidity', e.target.checked)}
                className="accent-[#f5c953] cursor-pointer"
                title="Validity দেখান"
              />
            </div>
            <input
              type="text"
              value={profile.validThru}
              onChange={(e) => onUpdateField('validThru', e.target.value)}
              disabled={!profile.showValidity}
              placeholder="VALID THRU 12/2027"
              className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 focus:border-[#f5c953] focus:outline-none text-sm text-zinc-100 disabled:opacity-45 font-mono-tabular"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

export function PhotoControlPanel({
  profile,
  onUpdateField,
  onTriggerPhotoUpload,
  onNudgePhoto,
}: PanelCommonProps & {
  onTriggerPhotoUpload: () => void;
  onNudgePhoto: (dx: number, dy: number) => void;
}) {
  return (
    <section className="panel-texture-media border border-amber-500/20 rounded-2xl p-4 sm:p-5 space-y-4">
      <div className="flex items-center justify-between border-b border-zinc-800/80 pb-3">
        <h2 className="text-sm font-bold text-[#f5c953] flex items-center gap-2">
          <Camera className="w-4 h-4" />
          ছবি ও পজিশন ফোল্ডার
        </h2>
        {profile.photoDataUrl && (
          <button
            type="button"
            onClick={() => {
              onUpdateField('photoDataUrl', null);
              onUpdateField('photoZoom', 1);
              onUpdateField('photoOffsetX', 0);
              onUpdateField('photoOffsetY', 0);
            }}
            className="text-xs text-rose-400 hover:text-rose-300 flex items-center gap-1 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            মুছুন
          </button>
        )}
      </div>

      <button
        type="button"
        onClick={onTriggerPhotoUpload}
        className="w-full py-2.5 px-4 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-[#f5c953]/50 text-[#fde68a] text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
      >
        <Upload className="w-4 h-4" />
        {profile.photoDataUrl ? 'নতুন ছবি পরিবর্তন করুন' : 'কর্মীর ছবি আপলোড করুন'}
      </button>

      {profile.photoDataUrl ? (
        <div className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-800 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-zinc-300 font-medium">
              কার্ডের ছবির উপর আঙুল/মাউস দিয়ে টেনে বা বাটন দিয়ে উপরে-নিচে-পাশে সরান:
            </span>
            <button
              type="button"
              onClick={() => {
                onUpdateField('photoZoom', 1);
                onUpdateField('photoOffsetX', 0);
                onUpdateField('photoOffsetY', 0);
              }}
              className="text-[#f5c953] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              সেন্টার রিসেট
            </button>
          </div>

          {/* Interactive D-Pad + Zoom Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            {/* 4-Way Position Pad */}
            <div className="grid grid-cols-3 gap-1.5 w-[132px]">
              <div />
              <button
                type="button"
                onClick={() => onNudgePhoto(0, -6)}
                title="ছবি উপরে তুলুন"
                className="h-9 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 flex items-center justify-center text-zinc-200 cursor-pointer active:scale-95"
              >
                <ArrowUp className="w-4 h-4" />
              </button>
              <div />
              <button
                type="button"
                onClick={() => onNudgePhoto(-6, 0)}
                title="ছবি বামে সরান"
                className="h-9 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 flex items-center justify-center text-zinc-200 cursor-pointer active:scale-95"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  onUpdateField('photoOffsetX', 0);
                  onUpdateField('photoOffsetY', 0);
                }}
                title="মাঝখানে আনুন"
                className="h-9 rounded-lg bg-zinc-800 hover:bg-zinc-700 border border-[#f5c953]/40 text-[10px] font-bold text-[#fde68a] cursor-pointer"
              >
                CENTER
              </button>
              <button
                type="button"
                onClick={() => onNudgePhoto(6, 0)}
                title="ছবি ডানে সরান"
                className="h-9 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 flex items-center justify-center text-zinc-200 cursor-pointer active:scale-95"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
              <div />
              <button
                type="button"
                onClick={() => onNudgePhoto(0, 6)}
                title="ছবি নিচে নামান"
                className="h-9 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 flex items-center justify-center text-zinc-200 cursor-pointer active:scale-95"
              >
                <ArrowDown className="w-4 h-4" />
              </button>
              <div />
            </div>

            {/* Quick Zoom Controls & Fine Sliders */}
            <div className="flex-1 min-w-[180px] space-y-2.5">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onUpdateField(
                      'photoZoom',
                      Math.max(0.6, Number((profile.photoZoom - 0.1).toFixed(2)))
                    )
                  }
                  className="p-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 cursor-pointer"
                  title="Zoom Out"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <input
                  type="range"
                  min={0.6}
                  max={2.8}
                  step={0.05}
                  value={profile.photoZoom}
                  onChange={(e) => onUpdateField('photoZoom', parseFloat(e.target.value))}
                  className="flex-1 accent-[#f5c953] cursor-pointer"
                />
                <button
                  type="button"
                  onClick={() =>
                    onUpdateField(
                      'photoZoom',
                      Math.min(2.8, Number((profile.photoZoom + 0.1).toFixed(2)))
                    )
                  }
                  className="p-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 cursor-pointer"
                  title="Zoom In"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <span className="text-xs font-mono-tabular text-[#fde68a] w-11 text-right">
                  {profile.photoZoom.toFixed(2)}×
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="flex justify-between text-[11px] text-zinc-400 mb-1">
                    <span>বামে / ডানে</span>
                    <span className="font-mono-tabular">{profile.photoOffsetX}px</span>
                  </div>
                  <input
                    type="range"
                    min={-110}
                    max={110}
                    step={1}
                    value={profile.photoOffsetX}
                    onChange={(e) => onUpdateField('photoOffsetX', parseInt(e.target.value, 10))}
                    className="w-full accent-[#f5c953] cursor-pointer"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-[11px] text-zinc-400 mb-1">
                    <span>উপরে / নিচে</span>
                    <span className="font-mono-tabular">{profile.photoOffsetY}px</span>
                  </div>
                  <input
                    type="range"
                    min={-110}
                    max={110}
                    step={1}
                    value={profile.photoOffsetY}
                    onChange={(e) => onUpdateField('photoOffsetY', parseInt(e.target.value, 10))}
                    className="w-full accent-[#f5c953] cursor-pointer"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <p className="text-xs text-zinc-400">
          ছবি আপলোড করার পর এখান থেকেই বা কার্ডের ছবির উপর টেনে উপরে-নিচে-বামে-ডানে সরানো ও জুম করা যাবে।
        </p>
      )}
    </section>
  );
}

export function QrAndBackPanel({
  profile,
  guides,
  focusedField,
  onUpdateField,
  onUpdateGuides,
  onTriggerQrUpload,
}: PanelCommonProps & {
  guides: GuideOptions;
  onUpdateGuides: (next: Partial<GuideOptions>) => void;
  onTriggerQrUpload: () => void;
}) {
  return (
    <section className="panel-texture-back border border-zinc-800/90 rounded-2xl p-4 sm:p-5 space-y-5">
      {/* QR Setup */}
      <div className="space-y-3">
        <div className="flex items-center justify-between border-b border-zinc-800/80 pb-3">
          <h2 className="text-sm font-bold text-[#f5c953] flex items-center gap-2">
            <QrCode className="w-4 h-4" />
            QR ও সিগনেচার ফোল্ডার
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-lg bg-zinc-950 border border-zinc-800">
          <button
            type="button"
            onClick={() => onUpdateField('qrMode', 'auto')}
            className={`py-1.5 px-2.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
              profile.qrMode === 'auto'
                ? 'bg-zinc-800 text-[#fde68a]'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            অটো QR তৈরি করুন
          </button>
          <button
            type="button"
            onClick={() => onUpdateField('qrMode', 'upload')}
            className={`py-1.5 px-2.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
              profile.qrMode === 'upload'
                ? 'bg-zinc-800 text-[#fde68a]'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            নিজের QR আপলোড
          </button>
        </div>

        {profile.qrMode === 'auto' ? (
          <div className="space-y-2">
            <input
              type="text"
              value={profile.qrContent}
              autoFocus={focusedField === 'qrContent'}
              onChange={(e) => onUpdateField('qrContent', e.target.value)}
              placeholder="https://wa.me/8801716334026"
              className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 focus:border-[#f5c953] focus:outline-none text-xs sm:text-sm text-zinc-100 font-mono-tabular"
            />
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => {
                  const digits = profile.contact.replace(/\D/g, '');
                  const intl = digits.startsWith('88') ? digits : `88${digits}`;
                  onUpdateField('qrContent', `https://wa.me/${intl}`);
                }}
                className="px-2.5 py-1 rounded-md bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-[11px] text-zinc-300 cursor-pointer"
              >
                WhatsApp Link
              </button>
              <button
                type="button"
                onClick={() =>
                  onUpdateField(
                    'qrContent',
                    `DreamGraphy Staff\nName: ${profile.employeeName}\nID: ${profile.idNumber}\nRole: ${profile.role}\nPhone: ${profile.contact}`
                  )
                }
                className="px-2.5 py-1 rounded-md bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-[11px] text-zinc-300 cursor-pointer"
              >
                Staff Verify
              </button>
              <button
                type="button"
                onClick={() => {
                  const digits = profile.contact.replace(/\D/g, '');
                  onUpdateField('qrContent', `tel:+88${digits.replace(/^88/, '')}`);
                }}
                className="px-2.5 py-1 rounded-md bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-[11px] text-zinc-300 cursor-pointer"
              >
                Direct Call
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onTriggerQrUpload}
              className="flex-1 py-2.5 px-4 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-[#f5c953]/50 text-[#fde68a] text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              {profile.qrCustomDataUrl ? 'QR ইমেজ পরিবর্তন করুন' : 'QR ইমেজ আপলোড করুন'}
            </button>
            {profile.qrCustomDataUrl && (
              <button
                type="button"
                onClick={() => onUpdateField('qrCustomDataUrl', null)}
                className="px-3 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs text-rose-400 hover:text-rose-300 cursor-pointer"
              >
                মুছুন
              </button>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">
              QR Caption (ঐচ্ছিক)
            </label>
            <input
              type="text"
              value={profile.qrCaption}
              onChange={(e) => onUpdateField('qrCaption', e.target.value)}
              placeholder="Scan QR Code"
              className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 focus:border-[#f5c953] focus:outline-none text-xs text-zinc-100"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">
              পেছনের সার্ভিস বার্তা
            </label>
            <textarea
              rows={2}
              value={profile.backMessage}
              onChange={(e) => onUpdateField('backMessage', e.target.value)}
              className="w-full px-3 py-1.5 rounded-lg bg-zinc-950 border border-zinc-800 focus:border-[#f5c953] focus:outline-none text-xs text-zinc-100 leading-relaxed"
            />
          </div>
        </div>
      </div>

      {/* Signature & Return Note */}
      <div className="pt-4 border-t border-zinc-800/80 space-y-3">
        <label className="flex items-center justify-between cursor-pointer">
          <span className="text-xs font-semibold text-zinc-200 flex items-center gap-1.5">
            <FileSignature className="w-4 h-4 text-[#f5c953]" />
            অথরাইজড সিগনেচার ও ঠিকানা দেখান
          </span>
          <input
            type="checkbox"
            checked={profile.showOfficialStrip}
            onChange={(e) => onUpdateField('showOfficialStrip', e.target.checked)}
            className="w-4 h-4 accent-[#f5c953] cursor-pointer"
          />
        </label>

        {profile.showOfficialStrip && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <input
              type="text"
              value={profile.signatureName}
              onChange={(e) => onUpdateField('signatureName', e.target.value)}
              placeholder="Signature Script"
              className="px-2.5 py-1.5 rounded-lg bg-zinc-950 border border-zinc-800 focus:border-[#f5c953] focus:outline-none text-xs text-zinc-100"
            />
            <input
              type="text"
              value={profile.signatureTitle}
              onChange={(e) => onUpdateField('signatureTitle', e.target.value)}
              placeholder="Authorized Sign"
              className="px-2.5 py-1.5 rounded-lg bg-zinc-950 border border-zinc-800 focus:border-[#f5c953] focus:outline-none text-xs text-zinc-100"
            />
            <input
              type="text"
              value={profile.returnNote}
              onChange={(e) => onUpdateField('returnNote', e.target.value)}
              placeholder="Studio Return Note"
              className="px-2.5 py-1.5 rounded-lg bg-zinc-950 border border-zinc-800 focus:border-[#f5c953] focus:outline-none text-xs text-zinc-100"
            />
          </div>
        )}

        {/* Print & Visual Toggles */}
        <div className="flex flex-wrap gap-x-5 gap-y-2 pt-2 text-xs text-zinc-300">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={guides.showLanyardPunch}
              onChange={(e) => onUpdateGuides({ showLanyardPunch: e.target.checked })}
              className="accent-[#f5c953] cursor-pointer"
            />
            Lanyard Slot গাইড
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={guides.showSafeMargin}
              onChange={(e) => onUpdateGuides({ showSafeMargin: e.target.checked })}
              className="accent-[#f5c953] cursor-pointer"
            />
            Safe Margin
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={profile.showCameraBg}
              onChange={(e) => onUpdateField('showCameraBg', e.target.checked)}
              className="accent-[#f5c953] cursor-pointer"
            />
            DSLR ক্যামেরা
          </label>
        </div>
      </div>
    </section>
  );
}

export function RosterEmptyHint() {
  return (
    <div className="text-center py-12 px-6 border border-zinc-800 rounded-2xl bg-[#111114]">
      <UserCheck className="w-10 h-10 text-[#f5c953] mx-auto mb-3 opacity-80" />
      <h3 className="text-base font-semibold text-zinc-100">এখনো কোনো কর্মীর কার্ড সেভ করা হয়নি</h3>
      <p className="text-xs sm:text-sm text-zinc-400 mt-1.5 max-w-md mx-auto">
        Card Studio থেকে কর্মীর নাম, ছবি ও তথ্য দিয়ে "টিম লিস্টে সেভ করুন" বাটনে ক্লিক করলে এখানে সবার প্রোফাইল জমা থাকবে।
      </p>
    </div>
  );
}
