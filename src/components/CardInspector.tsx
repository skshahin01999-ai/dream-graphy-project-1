import React from 'react';
import {
  Camera,
  QrCode,
  RotateCcw,
  Save,
  Sliders,
  Trash2,
  Upload,
  UserCheck,
} from 'lucide-react';
import {
  BLOOD_GROUPS,
  CardProfile,
  GuideOptions,
  ROLE_PRESETS,
} from '../types/card';

export type InspectorTab = 'details' | 'media' | 'back';

interface CardInspectorProps {
  profile: CardProfile;
  guides: GuideOptions;
  activeTab: InspectorTab;
  focusedField: string | null;
  onTabChange: (tab: InspectorTab) => void;
  onUpdateField: <K extends keyof CardProfile>(key: K, value: CardProfile[K]) => void;
  onUpdateGuides: (next: Partial<GuideOptions>) => void;
  onTriggerPhotoUpload: () => void;
  onTriggerQrUpload: () => void;
  onSaveToRoster: () => void;
  onResetDemo: () => void;
}

export function CardInspector({
  profile,
  guides,
  activeTab,
  focusedField,
  onTabChange,
  onUpdateField,
  onUpdateGuides,
  onTriggerPhotoUpload,
  onTriggerQrUpload,
  onSaveToRoster,
  onResetDemo,
}: CardInspectorProps) {
  return (
    <aside className="w-full lg:w-[390px] xl:w-[420px] shrink-0 bg-[#111114] border border-zinc-800 rounded-2xl flex flex-col overflow-hidden">
      {/* Segmented Inspector Tabs */}
      <div className="p-3 border-b border-zinc-800 flex items-center gap-1.5 bg-[#0d0d10]">
        <button
          type="button"
          onClick={() => onTabChange('details')}
          className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
            activeTab === 'details'
              ? 'bg-[#f5c953] text-zinc-950'
              : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/70'
          }`}
        >
          কর্মীর তথ্য
        </button>
        <button
          type="button"
          onClick={() => onTabChange('media')}
          className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
            activeTab === 'media'
              ? 'bg-[#f5c953] text-zinc-950'
              : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/70'
          }`}
        >
          ছবি ও QR কোড
        </button>
        <button
          type="button"
          onClick={() => onTabChange('back')}
          className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
            activeTab === 'back'
              ? 'bg-[#f5c953] text-zinc-950'
              : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/70'
          }`}
        >
          পিছন ও প্রিন্ট গাইড
        </button>
      </div>

      {/* Scrollable Inspector Body */}
      <div className="p-4 sm:p-5 space-y-5 overflow-y-auto max-h-[72vh] lg:max-h-[calc(100vh-220px)]">
        {activeTab === 'details' && (
          <>
            <div className="space-y-3.5">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-zinc-100">Employee Identity</h2>
                <span className="text-[11px] text-zinc-400">কার্ডে সরাসরি ক্লিক করেও লেখা যায়</span>
              </div>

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
                    Validity / Expiry
                  </label>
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

            <div className="pt-4 border-t border-zinc-800 space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Brand Header & Tagline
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
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Bottom Script Text (Front)
                </label>
                <input
                  type="text"
                  value={profile.footerScript}
                  autoFocus={focusedField === 'footerScript'}
                  onChange={(e) => onUpdateField('footerScript', e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 focus:border-[#f5c953] focus:outline-none text-sm text-zinc-100"
                />
              </div>
            </div>
          </>
        )}

        {activeTab === 'media' && (
          <>
            {/* Employee Photo Upload + Crop Controls */}
            <div className="space-y-3.5">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-zinc-100 flex items-center gap-2">
                  <Camera className="w-4 h-4 text-[#f5c953]" />
                  কর্মীর ছবি (Portrait Frame)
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

              {profile.photoDataUrl && (
                <div className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-800 space-y-3">
                  <div className="flex items-center justify-between text-xs text-zinc-400">
                    <span className="flex items-center gap-1.5 font-medium text-zinc-300">
                      <Sliders className="w-3.5 h-3.5 text-[#f5c953]" />
                      ছবি জুম ও পজিশন ঠিক করুন
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateField('photoZoom', 1);
                        onUpdateField('photoOffsetX', 0);
                        onUpdateField('photoOffsetY', 0);
                      }}
                      className="text-[11px] text-[#f5c953] hover:underline cursor-pointer"
                    >
                      সেন্টার করুন
                    </button>
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] text-zinc-400 mb-1">
                      <span>Zoom</span>
                      <span className="font-mono-tabular">{profile.photoZoom.toFixed(2)}×</span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={2.2}
                      step={0.05}
                      value={profile.photoZoom}
                      onChange={(e) => onUpdateField('photoZoom', parseFloat(e.target.value))}
                      className="w-full accent-[#f5c953] cursor-pointer"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <div className="flex justify-between text-[11px] text-zinc-400 mb-1">
                        <span>Left / Right</span>
                        <span className="font-mono-tabular">{profile.photoOffsetX}px</span>
                      </div>
                      <input
                        type="range"
                        min={-45}
                        max={45}
                        step={1}
                        value={profile.photoOffsetX}
                        onChange={(e) => onUpdateField('photoOffsetX', parseInt(e.target.value, 10))}
                        className="w-full accent-[#f5c953] cursor-pointer"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-[11px] text-zinc-400 mb-1">
                        <span>Up / Down</span>
                        <span className="font-mono-tabular">{profile.photoOffsetY}px</span>
                      </div>
                      <input
                        type="range"
                        min={-45}
                        max={45}
                        step={1}
                        value={profile.photoOffsetY}
                        onChange={(e) => onUpdateField('photoOffsetY', parseInt(e.target.value, 10))}
                        className="w-full accent-[#f5c953] cursor-pointer"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Live QR Generator OR Custom QR Image Upload */}
            <div className="pt-4 border-t border-zinc-800 space-y-3.5">
              <h2 className="text-sm font-semibold text-zinc-100 flex items-center gap-2">
                <QrCode className="w-4 h-4 text-[#f5c953]" />
                QR কোড সেটআপ (Back Side)
              </h2>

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
                <div className="space-y-2.5">
                  <div>
                    <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                      লিংক, WhatsApp, Facebook বা ভেরিফিকেশন টেক্সট
                    </label>
                    <input
                      type="text"
                      value={profile.qrContent}
                      autoFocus={focusedField === 'qrContent'}
                      onChange={(e) => onUpdateField('qrContent', e.target.value)}
                      placeholder="https://wa.me/8801716334026"
                      className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 focus:border-[#f5c953] focus:outline-none text-xs sm:text-sm text-zinc-100 font-mono-tabular"
                    />
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        const digits = profile.contact.replace(/\D/g, '');
                        const intl = digits.startsWith('88') ? digits : `88${digits}`;
                        onUpdateField('qrContent', `https://wa.me/${intl}`);
                        onUpdateField('qrCaption', 'WhatsApp Us');
                      }}
                      className="px-2.5 py-1 rounded-md bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-[11px] text-zinc-300 cursor-pointer"
                    >
                      WhatsApp Link
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateField(
                          'qrContent',
                          `DreamGraphy Staff\nName: ${profile.employeeName}\nID: ${profile.idNumber}\nRole: ${profile.role}\nPhone: ${profile.contact}`
                        );
                        onUpdateField('qrCaption', 'Verify Staff ID');
                      }}
                      className="px-2.5 py-1 rounded-md bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-[11px] text-zinc-300 cursor-pointer"
                    >
                      Staff ID Verify
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const digits = profile.contact.replace(/\D/g, '');
                        onUpdateField('qrContent', `tel:+88${digits.replace(/^88/, '')}`);
                        onUpdateField('qrCaption', 'Call Now');
                      }}
                      className="px-2.5 py-1 rounded-md bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-[11px] text-zinc-300 cursor-pointer"
                    >
                      Direct Call
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={onTriggerQrUpload}
                    className="w-full py-2.5 px-4 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-[#f5c953]/50 text-[#fde68a] text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <Upload className="w-4 h-4" />
                    {profile.qrCustomDataUrl ? 'QR ইমেজ পরিবর্তন করুন' : 'QR ইমেজ আপলোড করুন'}
                  </button>
                  {profile.qrCustomDataUrl && (
                    <button
                      type="button"
                      onClick={() => onUpdateField('qrCustomDataUrl', null)}
                      className="text-xs text-rose-400 hover:text-rose-300 cursor-pointer"
                    >
                      আপলোড করা QR মুছুন
                    </button>
                  )}
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  QR Caption
                </label>
                <input
                  type="text"
                  value={profile.qrCaption}
                  onChange={(e) => onUpdateField('qrCaption', e.target.value)}
                  placeholder="Scan QR Code"
                  className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 focus:border-[#f5c953] focus:outline-none text-sm text-zinc-100"
                />
              </div>
            </div>
          </>
        )}

        {activeTab === 'back' && (
          <>
            <div className="space-y-3.5">
              <h2 className="text-sm font-semibold text-zinc-100">
                পিছন সাইডের বার্তা ও স্বাক্ষর (Back Content)
              </h2>

              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  প্রোমোশনাল / সার্ভিস বার্তা (Bengali / English)
                </label>
                <textarea
                  rows={3}
                  value={profile.backMessage}
                  onChange={(e) => onUpdateField('backMessage', e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 focus:border-[#f5c953] focus:outline-none text-sm text-zinc-100 leading-relaxed"
                />
              </div>

              <label className="flex items-center justify-between p-3 rounded-xl bg-zinc-950 border border-zinc-800 cursor-pointer">
                <div>
                  <div className="text-xs font-semibold text-zinc-200">
                    Authorized Signature & Return Notice
                  </div>
                  <div className="text-[11px] text-zinc-400">
                    কার্ডের পেছনে স্বাক্ষর ও হারানো কার্ড ফেরতের ঠিকানা দেখান
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={profile.showOfficialStrip}
                  onChange={(e) => onUpdateField('showOfficialStrip', e.target.checked)}
                  className="w-4 h-4 accent-[#f5c953] cursor-pointer"
                />
              </label>

              {profile.showOfficialStrip && (
                <div className="space-y-3 p-3.5 rounded-xl bg-zinc-950 border border-zinc-800">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-medium text-zinc-400 mb-1">
                        Signature Script
                      </label>
                      <input
                        type="text"
                        value={profile.signatureName}
                        onChange={(e) => onUpdateField('signatureName', e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 focus:border-[#f5c953] focus:outline-none text-xs text-zinc-100"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-zinc-400 mb-1">
                        Signatory Label
                      </label>
                      <input
                        type="text"
                        value={profile.signatureTitle}
                        onChange={(e) => onUpdateField('signatureTitle', e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 focus:border-[#f5c953] focus:outline-none text-xs text-zinc-100"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-zinc-400 mb-1">
                      Return Note / Studio Address
                    </label>
                    <input
                      type="text"
                      value={profile.returnNote}
                      onChange={(e) => onUpdateField('returnNote', e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 focus:border-[#f5c953] focus:outline-none text-xs text-zinc-100"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Print & Visual Toggles */}
            <div className="pt-4 border-t border-zinc-800 space-y-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                কার্ড অপশন ও প্রিন্ট গাইড
              </h3>

              <label className="flex items-center justify-between py-2 px-3 rounded-lg bg-zinc-950 border border-zinc-800/80 cursor-pointer">
                <span className="text-xs text-zinc-200">Lanyard Punch Safe-Zone গাইড (প্রিভিউ)</span>
                <input
                  type="checkbox"
                  checked={guides.showLanyardPunch}
                  onChange={(e) => onUpdateGuides({ showLanyardPunch: e.target.checked })}
                  className="w-4 h-4 accent-[#f5c953] cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between py-2 px-3 rounded-lg bg-zinc-950 border border-zinc-800/80 cursor-pointer">
                <span className="text-xs text-zinc-200">Safe Print Margin বর্ডার দেখান</span>
                <input
                  type="checkbox"
                  checked={guides.showSafeMargin}
                  onChange={(e) => onUpdateGuides({ showSafeMargin: e.target.checked })}
                  className="w-4 h-4 accent-[#f5c953] cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between py-2 px-3 rounded-lg bg-zinc-950 border border-zinc-800/80 cursor-pointer">
                <span className="text-xs text-zinc-200">Validity Date দেখান (Front Footer)</span>
                <input
                  type="checkbox"
                  checked={profile.showValidity}
                  onChange={(e) => onUpdateField('showValidity', e.target.checked)}
                  className="w-4 h-4 accent-[#f5c953] cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between py-2 px-3 rounded-lg bg-zinc-950 border border-zinc-800/80 cursor-pointer">
                <span className="text-xs text-zinc-200">DSLR ক্যামেরা ব্যাকগ্রাউন্ড লেন্স</span>
                <input
                  type="checkbox"
                  checked={profile.showCameraBg}
                  onChange={(e) => onUpdateField('showCameraBg', e.target.checked)}
                  className="w-4 h-4 accent-[#f5c953] cursor-pointer"
                />
              </label>
            </div>
          </>
        )}
      </div>

      {/* Persistent Bottom Inspector Actions */}
      <div className="p-3.5 border-t border-zinc-800 bg-[#0d0d10] flex items-center gap-2.5">
        <button
          type="button"
          onClick={onSaveToRoster}
          className="flex-1 py-2.5 px-3 rounded-xl bg-[#f5c953] hover:bg-[#fbd56d] text-zinc-950 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
        >
          <Save className="w-3.5 h-3.5" />
          টিম লিস্টে সেভ করুন
        </button>
        <button
          type="button"
          onClick={onResetDemo}
          title="ডেমো তথ্যে ফিরে যান"
          className="py-2.5 px-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-700 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          রিসেট
        </button>
      </div>
    </aside>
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
