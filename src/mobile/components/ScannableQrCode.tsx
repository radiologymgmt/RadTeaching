import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';

export interface FastPassQrPayload {
  v: 1;
  logId: string;
  token: string;
  studentId: string;
}

export function encodeFastPassQrPayload(payload: FastPassQrPayload): string {
  return `RADTEACHING|v1|${payload.logId}|${payload.token}|${payload.studentId}`;
}

export function parseFastPassQrPayload(raw: string): FastPassQrPayload | null {
  const trimmed = raw.trim();
  if (trimmed.startsWith('RADTEACHING|v1|')) {
    const parts = trimmed.split('|');
    if (parts.length >= 5 && parts[2] && parts[3]) {
      return {
        v: 1,
        logId: parts[2],
        token: parts[3],
        studentId: parts[4] || '',
      };
    }
  }
  // Fallback if proctor types/scans bare log ID or token
  if (/^LOG-[A-Z0-9\-]+$/i.test(trimmed)) {
    return { v: 1, logId: trimmed.toUpperCase(), token: 'MANUAL-ENTRY', studentId: '' };
  }
  if (/^RAD-FAST-[A-Z0-9]+$/i.test(trimmed)) {
    return { v: 1, logId: '', token: trimmed.toUpperCase(), studentId: '' };
  }
  return null;
}

interface ScannableQrCodeProps {
  value: string;
  size?: number;
  label?: string;
}

/**
 * Renders a real, standards-compliant ISO/IEC 18004 QR code (scannable by Android ML Kit).
 */
export const ScannableQrCode: React.FC<ScannableQrCodeProps> = ({
  value,
  size = 180,
  label = 'RadTeaching QR Fast-Pass',
}) => {
  const [dataUrl, setDataUrl] = useState<string>('');

  useEffect(() => {
    let mounted = true;
    void QRCode.toDataURL(value, {
      errorCorrectionLevel: 'M',
      margin: 2,
      width: size * 2,
      color: {
        dark: '#041434',
        light: '#ffffff',
      },
    })
      .then((url) => {
        if (mounted) setDataUrl(url);
      })
      .catch(() => {
        if (mounted) setDataUrl('');
      });
    return () => {
      mounted = false;
    };
  }, [value, size]);

  if (!dataUrl) {
    return (
      <div
        style={{ width: size, height: size }}
        className="rounded-xl bg-slate-100 dark:bg-[#041434] animate-pulse flex items-center justify-center text-xs text-slate-400"
      >
        Generating QR...
      </div>
    );
  }

  return (
    <img
      src={dataUrl}
      width={size}
      height={size}
      alt={label}
      className="rounded-xl bg-white p-2 border border-slate-200 shadow-sm"
    />
  );
};
