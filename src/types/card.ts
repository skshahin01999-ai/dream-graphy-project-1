export type QrMode = 'auto' | 'upload';

export interface CardProfile {
  id: string;
  brandName: string;
  brandTagline: string;
  footerScript: string;
  employeeName: string;
  role: string;
  idNumber: string;
  contact: string;
  bloodGroup: string;
  location: string;
  validThru: string;
  showValidity: boolean;
  photoDataUrl: string | null;
  photoZoom: number;
  photoOffsetX: number;
  photoOffsetY: number;
  backMessage: string;
  qrMode: QrMode;
  qrContent: string;
  qrCustomDataUrl: string | null;
  qrCaption: string;
  showOfficialStrip: boolean;
  signatureName: string;
  signatureTitle: string;
  returnNote: string;
  showCameraBg: boolean;
  showCornerOrnaments: boolean;
  updatedAt: number;
}

export interface GuideOptions {
  showLanyardPunch: boolean;
  showSafeMargin: boolean;
  showEditHints: boolean;
}

export const ROLE_PRESETS = [
  'CINEMATOGRAPHER',
  'LEAD PHOTOGRAPHER',
  'DRONE OPERATOR',
  'VIDEO EDITOR',
  'CREATIVE DIRECTOR',
  'PHOTO ASSISTANT',
  'EVENT COORDINATOR',
] as const;

export const BLOOD_GROUPS = [
  'A+ (Positive)',
  'A- (Negative)',
  'B+ (Positive)',
  'B- (Negative)',
  'O+ (Positive)',
  'O- (Negative)',
  'AB+ (Positive)',
  'AB- (Negative)',
] as const;

export function createDefaultProfile(overrides?: Partial<CardProfile>): CardProfile {
  return {
    id: overrides?.id ?? `emp-${Date.now()}`,
    brandName: 'DreamGraphy',
    brandTagline: 'Capture your stories.',
    footerScript: 'Capture Your Stories',
    employeeName: 'SHAHIN ALAM',
    role: 'CINEMATOGRAPHER',
    idNumber: 'DG-202601',
    contact: '01716-334026',
    bloodGroup: 'O+ (Positive)',
    location: 'Mymensingh • Muktagacha',
    validThru: 'VALID THRU 12/2027',
    showValidity: false,
    photoDataUrl: null,
    photoZoom: 1,
    photoOffsetX: 0,
    photoOffsetY: 0,
    backMessage:
      'বিয়ে, জন্মদিন অথবা আউটডোর সহ\nসকল প্রকার ফটোগ্রাফি ও ভিডিওগ্রাফির জন্য\nযোগাযোগ করুন।',
    qrMode: 'auto',
    qrContent: 'https://wa.me/8801716334026',
    qrCustomDataUrl: null,
    qrCaption: '',
    showOfficialStrip: true,
    signatureName: 'DreamGraphy',
    signatureTitle: 'Authorized Sign',
    returnNote: 'If found, please return to DreamGraphy Studio, Muktagacha.',
    showCameraBg: true,
    showCornerOrnaments: false,
    updatedAt: Date.now(),
    ...overrides,
  };
}
