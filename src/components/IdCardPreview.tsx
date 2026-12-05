import React from 'react';
import { CardProfile, GuideOptions } from '../types/card';

interface CardProps {
  profile: CardProfile;
  guides: GuideOptions;
  cameraAssetUrl?: string | null;
  cardRef?: React.RefObject<HTMLDivElement | null>;
  onSelectField?: (fieldKey: string) => void;
  onUpdateField?: <K extends keyof CardProfile>(key: K, value: CardProfile[K]) => void;
}

interface FrontCardProps extends CardProps {
  croppedPhotoUrl: string | null;
  onTriggerPhotoUpload: () => void;
  onPanPhoto?: (dx: number, dy: number) => void;
}

interface BackCardProps extends CardProps {
  generatedQrUrl: string | null;
  onTriggerQrUpload: () => void;
}

/**
 * Renders metallic gold foil text via SVG <text> so both DOM preview
 * and html2canvas high-res PDF/PNG export preserve true metallic gold gradients.
 */
function GoldSvgText({
  text,
  gradientId,
  fontFamily,
  fontSize,
  fontWeight,
  width,
  height,
  letterSpacing = 0.4,
  onClick,
}: {
  text: string;
  gradientId: string;
  fontFamily: string;
  fontSize: number;
  fontWeight?: number | string;
  width: number;
  height: number;
  letterSpacing?: number;
  onClick?: () => void;
}) {
  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={{ overflow: 'visible', display: 'block', cursor: onClick ? 'pointer' : 'default' }}
      onClick={onClick}
      role="img"
      aria-label={text}
    >
      <text
        x="50%"
        y="74%"
        textAnchor="middle"
        fill={`url(#${gradientId})`}
        fontFamily={fontFamily}
        fontSize={fontSize}
        fontWeight={fontWeight}
        letterSpacing={letterSpacing}
        style={{ filter: 'drop-shadow(0 2px 3px rgba(0, 0, 0, 0.9))' }}
      >
        {text}
      </text>
    </svg>
  );
}

/**
 * Gold viewfinder brackets + 6-blade camera aperture logo matching the reference design.
 */
function ApertureEmblem({ gradientId }: { gradientId: string }) {
  return (
    <svg className="aperture-emblem-svg" viewBox="0 0 64 52" role="img">
      <title>DreamGraphy Aperture Emblem</title>
      {/* Viewfinder corner brackets */}
      <path d="M10,12 L10,4 L18,4" fill="none" stroke={`url(#${gradientId})`} strokeWidth="2.4" strokeLinecap="square" />
      <path d="M54,12 L54,4 L46,4" fill="none" stroke={`url(#${gradientId})`} strokeWidth="2.4" strokeLinecap="square" />
      <path d="M10,40 L10,48 L18,48" fill="none" stroke={`url(#${gradientId})`} strokeWidth="2.4" strokeLinecap="square" />
      <path d="M54,40 L54,48 L46,48" fill="none" stroke={`url(#${gradientId})`} strokeWidth="2.4" strokeLinecap="square" />

      {/* Outer aperture ring */}
      <circle cx="32" cy="26" r="14.5" fill="#09090b" stroke={`url(#${gradientId})`} strokeWidth="1.8" />
      <circle cx="32" cy="26" r="12.2" fill={`url(#${gradientId})`} opacity="0.95" />

      {/* 6 curved aperture cuts creating crisp shutter blades */}
      <path d="M32,14 L38,24 L29,22 Z" fill="#09090b" />
      <path d="M42.4,20 L36.5,29.5 L34.5,21 Z" fill="#09090b" />
      <path d="M42.4,32 L30.5,32 L36.5,25.5 Z" fill="#09090b" />
      <path d="M32,38 L26,28 L35,30 Z" fill="#09090b" />
      <path d="M21.6,32 L27.5,22.5 L29.5,31 Z" fill="#09090b" />
      <path d="M21.6,20 L33.5,20 L27.5,26.5 Z" fill="#09090b" />

      {/* Center iris */}
      <circle cx="32" cy="26" r="4.8" fill="#09090b" stroke={`url(#${gradientId})`} strokeWidth="1.1" />
    </svg>
  );
}

/**
 * Realistic DSLR Lens peeking behind the right edge of the Photo / QR frame.
 */
function RealisticCameraPeek({
  uid,
  className,
}: {
  uid: string;
  className: string;
}) {
  return (
    <svg className={className} viewBox="0 0 150 150" role="img">
      <title>DSLR Camera Lens</title>
      <defs>
        <linearGradient id={`camBody_${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#353538" />
          <stop offset="55%" stopColor="#171719" />
          <stop offset="100%" stopColor="#070708" />
        </linearGradient>
        <radialGradient id={`camGlass_${uid}`} cx="42%" cy="38%" r="58%">
          <stop offset="0%" stopColor="#6b8f5e" stopOpacity="0.48" />
          <stop offset="35%" stopColor="#2c3e1f" stopOpacity="0.6" />
          <stop offset="72%" stopColor="#0a0a0c" />
          <stop offset="100%" stopColor="#020203" />
        </radialGradient>
        <linearGradient id={`camGold_${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fff3b8" />
          <stop offset="50%" stopColor="#d4af37" />
          <stop offset="100%" stopColor="#7a5205" />
        </linearGradient>
      </defs>
      {/* Camera prism & body */}
      <path d="M40,26 L56,12 L106,12 L120,28 Z" fill={`url(#camBody_${uid})`} stroke="#3f3f46" strokeWidth="1" />
      <rect x="18" y="28" width="118" height="94" rx="14" fill={`url(#camBody_${uid})`} stroke="#2e2e32" strokeWidth="1.2" />
      <rect x="114" y="18" width="16" height="8" rx="2" fill={`url(#camGold_${uid})`} opacity="0.85" />
      {/* Outer lens barrel */}
      <circle cx="80" cy="76" r="46" fill="#101012" stroke="#3f3f46" strokeWidth="1.8" />
      <circle cx="80" cy="76" r="41" fill="#161618" stroke="#27272a" strokeWidth="3.5" strokeDasharray="2.5,2" />
      {/* Subtle gold lens ring */}
      <circle cx="80" cy="76" r="35" fill="none" stroke={`url(#camGold_${uid})`} strokeWidth="1.8" opacity="0.85" />
      {/* Inner glass */}
      <circle cx="80" cy="76" r="29" fill={`url(#camGlass_${uid})`} stroke="#27272a" strokeWidth="1.2" />
      <circle cx="80" cy="76" r="18" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
      <ellipse cx="69" cy="64" rx="9" ry="4" transform="rotate(-32 69 64)" fill="rgba(255,255,255,0.22)" />
      <circle cx="92" cy="87" r="3.2" fill="rgba(212,175,55,0.28)" />
    </svg>
  );
}

/**
 * Shared Sweeping Top-Left & Bottom-Right Metallic Gold Foil Waves
 * matching the reference screenshot while staying safely within card edges.
 */
function GoldCornerWaves({ uid }: { uid: string }) {
  return (
    <>
      <svg className="top-wave-svg" viewBox="0 0 320 185" preserveAspectRatio="none" role="img">
        <title>Gold Foil Top-Left Wave</title>
        <defs>
          <linearGradient id={`foilBright_${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fff7cc" />
            <stop offset="28%" stopColor="#f5c953" />
            <stop offset="62%" stopColor="#b07a12" />
            <stop offset="100%" stopColor="#fce38a" />
          </linearGradient>
          <linearGradient id={`foilSoft_${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fde68a" stopOpacity="0.88" />
            <stop offset="55%" stopColor="#a16c0c" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#09090b" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`foilText_${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#fff6c2" />
            <stop offset="52%" stopColor="#f5c953" />
            <stop offset="100%" stopColor="#b57e10" />
          </linearGradient>
        </defs>
        {/* Top-left solid metallic fold */}
        <path d="M0,0 L168,0 C108,24 52,58 0,138 Z" fill={`url(#foilBright_${uid})`} opacity="0.28" />
        <path d="M0,0 L125,0 C74,24 34,54 0,104 Z" fill={`url(#foilBright_${uid})`} opacity="0.45" />
        {/* Sweeping metallic ribbon arcs */}
        <path
          d="M0,122 C44,58 106,24 198,0"
          fill="none"
          stroke={`url(#foilBright_${uid})`}
          strokeWidth="2.4"
          opacity="0.9"
        />
        <path
          d="M0,152 C52,78 118,34 228,0"
          fill="none"
          stroke={`url(#foilBright_${uid})`}
          strokeWidth="1.2"
          opacity="0.7"
        />
        <path
          d="M0,86 C34,42 78,18 140,0"
          fill="none"
          stroke={`url(#foilBright_${uid})`}
          strokeWidth="1.4"
          opacity="0.85"
        />
      </svg>

      <svg className="bottom-wave-svg" viewBox="0 0 320 100" preserveAspectRatio="none" role="img">
        <title>Gold Foil Bottom-Right Wave</title>
        <path d="M168,100 C226,90 278,66 320,24 L320,100 Z" fill={`url(#foilBright_${uid})`} opacity="0.28" />
        <path d="M210,100 C256,88 292,68 320,40 L320,100 Z" fill={`url(#foilBright_${uid})`} opacity="0.45" />
        <path
          d="M152,100 C222,92 276,66 320,22"
          fill="none"
          stroke={`url(#foilBright_${uid})`}
          strokeWidth="2.2"
          opacity="0.88"
        />
        <path
          d="M192,100 C246,88 288,68 320,38"
          fill="none"
          stroke={`url(#foilBright_${uid})`}
          strokeWidth="1.1"
          opacity="0.72"
        />
      </svg>
    </>
  );
}

export function FrontIdCard({
  profile,
  guides,
  cameraAssetUrl,
  cardRef,
  croppedPhotoUrl,
  onTriggerPhotoUpload,
  onPanPhoto,
  onSelectField,
  onUpdateField,
}: FrontCardProps) {
  const hintClass = guides.showEditHints ? 'editable-hint' : '';
  const displayPhoto = croppedPhotoUrl || profile.photoDataUrl;
  const uid = 'front';
  const dragStateRef = React.useRef<{
    active: boolean;
    moved: boolean;
    lastX: number;
    lastY: number;
  }>({ active: false, moved: false, lastX: 0, lastY: 0 });

  return (
    <div ref={cardRef} className="id-card" id="frontCard">
      <div className="gold-inner-border" />

      {guides.showLanyardPunch && (
        <>
          <div className="lanyard-guide editor-only-guide" />
          <div className="lanyard-guide-label editor-only-guide">Lanyard Punch Slot</div>
        </>
      )}
      {guides.showSafeMargin && <div className="bleed-guide editor-only-guide" />}

      <GoldCornerWaves uid={uid} />

      {/* Centered Aperture Emblem + DreamGraphy Serif + Flanked Script Tagline */}
      <div className="brand-header">
        <ApertureEmblem gradientId={`foilBright_${uid}`} />
        <GoldSvgText
          text={profile.brandName || 'DreamGraphy'}
          gradientId={`foilText_${uid}`}
          fontFamily="'Cormorant Garamond', 'Cinzel', Georgia, serif"
          fontSize={30}
          fontWeight={700}
          width={240}
          height={32}
          letterSpacing={0.5}
          onClick={() => onSelectField?.('brandName')}
        />
        <div className="brand-tagline-row">
          <div className="tagline-flank-line" />
          <div
            className="brand-tagline cursor-text"
            contentEditable
            suppressContentEditableWarning
            onBlur={(e) => onUpdateField?.('brandTagline', e.currentTarget.textContent || '')}
          >
            {profile.brandTagline}
          </div>
          <div className="tagline-flank-line right" />
        </div>
      </div>

      {/* Photo Frame + Photorealistic DSLR Camera on Right */}
      <div className="photo-stage">
        {profile.showCameraBg &&
          (cameraAssetUrl ? (
            <img
              src={cameraAssetUrl}
              alt="Realistic DSLR Camera"
              className="camera-peek-front"
              referrerPolicy="no-referrer"
            />
          ) : (
            <RealisticCameraPeek uid={uid} className="camera-peek-front" />
          ))}
        <div
          role="button"
          tabIndex={0}
          className="photo-frame"
          style={{ touchAction: profile.photoDataUrl ? 'none' : 'auto', cursor: profile.photoDataUrl ? 'grab' : 'pointer' }}
          onPointerDown={(e) => {
            if (!profile.photoDataUrl || !onPanPhoto) return;
            dragStateRef.current = {
              active: true,
              moved: false,
              lastX: e.clientX,
              lastY: e.clientY,
            };
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (!dragStateRef.current.active || !onPanPhoto) return;
            const dx = e.clientX - dragStateRef.current.lastX;
            const dy = e.clientY - dragStateRef.current.lastY;
            if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
              dragStateRef.current.moved = true;
              dragStateRef.current.lastX = e.clientX;
              dragStateRef.current.lastY = e.clientY;
              onPanPhoto(dx, dy);
            }
          }}
          onPointerUp={() => {
            const wasMoved = dragStateRef.current.moved;
            dragStateRef.current.active = false;
            dragStateRef.current.moved = false;
            if (!wasMoved) {
              onTriggerPhotoUpload();
            }
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onTriggerPhotoUpload();
            }
          }}
          title={profile.photoDataUrl ? 'টেনে ছবি সরান বা ক্লিক করে বদলান' : 'ছবি বসাতে ক্লিক করুন'}
        >
          <div className="photo-inner">
            {displayPhoto ? (
              <img
                src={displayPhoto}
                alt={profile.employeeName}
                draggable={false}
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', pointerEvents: 'none' }}
              />
            ) : (
              <div className="photo-placeholder-text">
                <span>PHOTO</span>
                <small>PLACEHOLDER</small>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Employee Name + Pointed Chevron Gold Ribbon */}
      <div className="name-role-section">
        <div
          className={`employee-name cursor-text ${hintClass}`}
          contentEditable
          suppressContentEditableWarning
          onBlur={(e) => onUpdateField?.('employeeName', e.currentTarget.textContent || '')}
        >
          {profile.employeeName}
        </div>

        <div className="ribbon-wrapper">
          <svg className="ribbon-svg" viewBox="0 0 292 24" preserveAspectRatio="none" role="img">
            <title>Role Gold Ribbon</title>
            <defs>
              <linearGradient id="ribbonGoldGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#b07c14" />
                <stop offset="22%" stopColor="#fde68a" />
                <stop offset="50%" stopColor="#f5c953" />
                <stop offset="78%" stopColor="#fde68a" />
                <stop offset="100%" stopColor="#b07c14" />
              </linearGradient>
            </defs>
            {/* Thin side accents */}
            <line x1="0" y1="12" x2="14" y2="12" stroke="#d4a63a" strokeWidth="1" opacity="0.7" />
            <line x1="278" y1="12" x2="292" y2="12" stroke="#d4a63a" strokeWidth="1" opacity="0.7" />
            {/* Pointed chevron ribbon banner */}
            <polygon
              points="14,2 278,2 287,12 278,22 14,22 5,12"
              fill="url(#ribbonGoldGrad)"
              stroke="#fff3b8"
              strokeWidth="0.6"
            />
          </svg>
          <div
            className="role-ribbon-text cursor-text"
            contentEditable
            suppressContentEditableWarning
            onBlur={(e) => onUpdateField?.('role', e.currentTarget.textContent || '')}
          >
            {profile.role}
          </div>
        </div>
      </div>

      {/* 4-Row Details Block with crisp gold SVG icons */}
      <div className="details-box">
        <div className="detail-row">
          <span className="detail-svg-icon">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#f5c953" strokeWidth="2">
              <rect x="3" y="4" width="18" height="16" rx="2" />
              <circle cx="9" cy="11" r="2" />
              <path d="M14 10h4M14 14h4M6.5 16c.8-1.5 4.2-1.5 5 0" />
            </svg>
          </span>
          <span className="detail-label">ID NO</span>
          <span className="detail-colon">:</span>
          <span
            className={`detail-value cursor-text ${hintClass}`}
            contentEditable
            suppressContentEditableWarning
            onBlur={(e) => onUpdateField?.('idNumber', e.currentTarget.textContent || '')}
          >
            {profile.idNumber}
          </span>
        </div>

        <div className="detail-row">
          <span className="detail-svg-icon">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="#f5c953">
              <path d="M6.62 10.79a15.05 15.05 0 006.59 6.59l2.2-2.2a1 1 0 011.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 011 1V20a1 1 0 01-1 1C10.61 21 3 13.39 3 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.46.57 3.58a1 1 0 01-.25 1.01l-2.2 2.2z" />
            </svg>
          </span>
          <span className="detail-label">CONTACT</span>
          <span className="detail-colon">:</span>
          <span
            className={`detail-value cursor-text ${hintClass}`}
            contentEditable
            suppressContentEditableWarning
            onBlur={(e) => onUpdateField?.('contact', e.currentTarget.textContent || '')}
          >
            {profile.contact}
          </span>
        </div>

        <div className="detail-row">
          <span className="detail-svg-icon">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="#f5c953">
              <path d="M12 2.5C12 2.5 5.5 10.2 5.5 14.5a6.5 6.5 0 0013 0C18.5 10.2 12 2.5 12 2.5z" />
            </svg>
          </span>
          <span className="detail-label">BLOOD</span>
          <span className="detail-colon">:</span>
          <span
            className={`detail-value cursor-text ${hintClass}`}
            contentEditable
            suppressContentEditableWarning
            onBlur={(e) => onUpdateField?.('bloodGroup', e.currentTarget.textContent || '')}
          >
            {profile.bloodGroup}
          </span>
        </div>

        <div className="detail-row">
          <span className="detail-svg-icon">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="#f5c953">
              <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 110-5 2.5 2.5 0 010 5z" />
            </svg>
          </span>
          <span className="detail-label">LOCATION</span>
          <span className="detail-colon">:</span>
          <span
            className={`detail-value cursor-text ${hintClass}`}
            contentEditable
            suppressContentEditableWarning
            onBlur={(e) => onUpdateField?.('location', e.currentTarget.textContent || '')}
          >
            {profile.location}
          </span>
        </div>
      </div>

      {/* Bottom Script Tagline */}
      <div className="front-footer">
        <GoldSvgText
          text={profile.footerScript || 'Capture Your Stories'}
          gradientId={`foilText_${uid}`}
          fontFamily="'Great Vibes', cursive"
          fontSize={22}
          width={240}
          height={26}
          letterSpacing={0.4}
          onClick={() => onSelectField?.('footerScript')}
        />
        {profile.showValidity && <div className="front-validity">{profile.validThru}</div>}
      </div>
    </div>
  );
}

export function BackIdCard({
  profile,
  guides,
  cameraAssetUrl,
  cardRef,
  generatedQrUrl,
  onTriggerQrUpload,
  onSelectField,
  onUpdateField,
}: BackCardProps) {
  const hintClass = guides.showEditHints ? 'editable-hint' : '';
  const activeQr = profile.qrMode === 'upload' ? profile.qrCustomDataUrl : generatedQrUrl;
  const uid = 'back';

  return (
    <div ref={cardRef} className="id-card" id="backCard">
      <div className="gold-inner-border" />

      {guides.showLanyardPunch && (
        <>
          <div className="lanyard-guide editor-only-guide" />
          <div className="lanyard-guide-label editor-only-guide">Lanyard Punch Slot</div>
        </>
      )}
      {guides.showSafeMargin && <div className="bleed-guide editor-only-guide" />}

      <GoldCornerWaves uid={uid} />

      {/* Centered Aperture Emblem + DreamGraphy Serif + Flanked Script Tagline */}
      <div className="brand-header">
        <ApertureEmblem gradientId={`foilBright_${uid}`} />
        <GoldSvgText
          text={profile.brandName || 'DreamGraphy'}
          gradientId={`foilText_${uid}`}
          fontFamily="'Cormorant Garamond', 'Cinzel', Georgia, serif"
          fontSize={30}
          fontWeight={700}
          width={240}
          height={32}
          letterSpacing={0.5}
          onClick={() => onSelectField?.('brandName')}
        />
        <div className="brand-tagline-row">
          <div className="tagline-flank-line" />
          <div
            className="brand-tagline cursor-text"
            contentEditable
            suppressContentEditableWarning
            onBlur={(e) => onUpdateField?.('brandTagline', e.currentTarget.textContent || '')}
          >
            {profile.brandTagline}
          </div>
          <div className="tagline-flank-line right" />
        </div>
      </div>

      {/* Gold Diamond Divider */}
      <div className="back-divider">
        <div className="back-divider-line" />
        <div className="back-divider-diamond" />
        <div className="back-divider-line" />
      </div>

      {/* Editable Bengali Service Message */}
      <div
        className="back-message cursor-text"
        contentEditable
        suppressContentEditableWarning
        onBlur={(e) => onUpdateField?.('backMessage', e.currentTarget.innerText || '')}
      >
        {profile.backMessage}
      </div>

      {/* Gold Diamond Divider */}
      <div className="back-divider">
        <div className="back-divider-line" />
        <div className="back-divider-diamond" />
        <div className="back-divider-line" />
      </div>

      {/* Photorealistic DSLR Camera on right behind QR */}
      {profile.showCameraBg &&
        (cameraAssetUrl ? (
          <img
            src={cameraAssetUrl}
            alt="Realistic DSLR Camera"
            className="camera-peek-back"
            referrerPolicy="no-referrer"
          />
        ) : (
          <RealisticCameraPeek uid={uid} className="camera-peek-back" />
        ))}

      {/* QR Code Box (Auto-Generated OR Custom Uploaded) */}
      <div className="qr-section">
        <button
          type="button"
          className="qr-frame"
          style={
            profile.showOfficialStrip
              ? { width: '104px', height: '104px' }
              : { width: '118px', height: '118px' }
          }
          onClick={() => {
            if (profile.qrMode === 'upload') {
              onTriggerQrUpload();
            } else {
              onSelectField?.('qrContent');
            }
          }}
          title={
            profile.qrMode === 'upload'
              ? 'যেকোনো QR কোড বসাতে ক্লিক করুন'
              : 'QR লিংক পরিবর্তন করতে ক্লিক করুন'
          }
        >
          <div className="qr-inner">
            {activeQr ? (
              <img
                src={activeQr}
                alt="DreamGraphy QR Code"
                style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
              />
            ) : (
              <div className="qr-placeholder-text">
                QR CODE
                <small>যেকোনো QR কোড বসাতে ট্যাপ করুন</small>
              </div>
            )}
          </div>
        </button>

        {profile.qrCaption && (
          <div
            className={`qr-caption cursor-text ${hintClass}`}
            contentEditable
            suppressContentEditableWarning
            onBlur={(e) => onUpdateField?.('qrCaption', e.currentTarget.textContent || '')}
          >
            {profile.qrCaption}
          </div>
        )}
      </div>

      {/* Optional Official Strip (Return Notice + Authorized Signature) */}
      {profile.showOfficialStrip && (
        <div className="back-official-strip">
          <div className="back-return-note">{profile.returnNote}</div>
          <div className="back-signature-box">
            <div className="back-signature-script">{profile.signatureName}</div>
            <div className="back-signature-line" />
            <div className="back-signature-label">{profile.signatureTitle}</div>
          </div>
        </div>
      )}

      {/* Bottom Script Brand */}
      <div className="back-footer">
        <GoldSvgText
          text={profile.brandName || 'DreamGraphy'}
          gradientId={`foilText_${uid}`}
          fontFamily="'Great Vibes', cursive"
          fontSize={25}
          width={220}
          height={28}
          letterSpacing={0.5}
          onClick={() => onSelectField?.('brandName')}
        />
      </div>
    </div>
  );
}
