import { useEffect, useRef, useState } from 'react';
import {
  Bell,
  CheckCircle2,
  Clock,
  Download,
  Lock,
  LogOut,
  MapPin,
  RefreshCw,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { formatPricePerSession } from '../lib/venueHelpers';
import type { PendingSubmission } from '../lib/venueStore';
import { VenueLogo } from './VenueLogo';

interface AdminApprovalModalProps {
  isOpen: boolean;
  isAdmin: boolean;
  pendingItems: PendingSubmission[];
  onClose: () => void;
  onVerifyPin: (pin: string) => Promise<boolean>;
  onLogout: () => void;
  onApprove: (submissionId: string) => void;
  onReject: (submissionId: string) => void;
  onExportJson: () => void;
  onSyncSeedVenues: () => Promise<void>;
  onSaveWebhook: (webhookUrl: string) => Promise<void>;
  onTestNotify: () => Promise<void>;
}

function formatSubmittedTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString('th-TH', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  } catch {
    return iso;
  }
}

export function AdminApprovalModal({
  isOpen,
  isAdmin,
  pendingItems,
  onClose,
  onVerifyPin,
  onLogout,
  onApprove,
  onReject,
  onExportJson,
  onSyncSeedVenues,
  onSaveWebhook,
  onTestNotify,
}: AdminApprovalModalProps) {
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [testingNotify, setTestingNotify] = useState(false);
  const [webhookInput, setWebhookInput] = useState('');
  const [savingWebhook, setSavingWebhook] = useState(false);
  const backdropMouseDownRef = useRef(false);

  useEffect(() => {
    if (!isOpen) return;
    setPinInput('');
    setPinError(null);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handlePinSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = pinInput.trim();
    if (!trimmed) return;
    setVerifying(true);
    setPinError(null);
    try {
      const ok = await onVerifyPin(trimmed);
      if (ok) {
        setPinInput('');
      } else {
        setPinError('รหัส PIN ไม่ถูกต้อง');
      }
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[1350] flex items-end sm:items-center justify-center bg-[#0B0E14]/75 p-0 sm:p-4"
      onMouseDown={(e) => {
        backdropMouseDownRef.current = e.target === e.currentTarget;
      }}
      onClick={(e) => {
        if (backdropMouseDownRef.current && e.target === e.currentTarget) {
          onClose();
        }
        backdropMouseDownRef.current = false;
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="ระบบอนุมัติข้อมูลร้าน (แอดมิน)"
        className="drawer-enter w-full sm:max-w-2xl max-h-[90dvh] flex flex-col rounded-t-2xl sm:rounded-2xl bg-[#212834] border border-[#2D3646] shadow-[0_24px_64px_rgba(5,8,14,0.75)] overflow-hidden"
      >
        {/* Header */}
        <div className="shrink-0 bg-[#181D26] border-b border-[#2D3646] px-5 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#2B2317] border border-[#6B4D1D] text-[#D98A1C] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-[#EFECE6]">
                ระบบแอดมินและคิวรออนุมัติ
              </h2>
              <p className="text-xs text-[#97A3B5]">
                {isAdmin
                  ? `เข้าสู่ระบบแอดมินแล้ว · มีรายการรออนุมัติ ${pendingItems.length} รายการ`
                  : 'กรอกรหัส PIN แอดมินเพื่อตรวจสอบและอนุมัติคำขอเพิ่ม/แก้ไขร้าน'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่างแอดมิน"
            className="w-11 h-11 -mr-1.5 rounded-lg flex items-center justify-center text-[#97A3B5] hover:bg-[#2A3342] hover:text-[#EFECE6] cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {!isAdmin ? (
          /* PIN Gate */
          <form onSubmit={handlePinSubmit} className="p-6 space-y-4">
            <div className="max-w-xs mx-auto space-y-3 text-center">
              <div className="w-12 h-12 mx-auto rounded-full bg-[#181D26] border border-[#394457] text-[#D98A1C] flex items-center justify-center">
                <Lock className="w-5 h-5" aria-hidden="true" />
              </div>
              <p className="text-xs text-[#C6CDD8] leading-relaxed">
                กรอกรหัส PIN แอดมิน
              </p>
              <input
                type="password"
                inputMode="numeric"
                autoFocus
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="กรอกรหัส PIN"
                className="w-full h-11 px-4 text-center tracking-[0.25em] rounded-lg bg-[#161B23] border border-[#394457] text-base font-bold text-[#EFECE6] focus:border-[#D98A1C] focus:outline-none"
              />
              {pinError && (
                <p role="alert" className="text-xs text-[#FCA5A5]">
                  {pinError}
                </p>
              )}
              <button
                type="submit"
                disabled={verifying}
                className="w-full min-h-[44px] rounded-lg bg-[#D98A1C] hover:bg-[#E59A2C] text-[#13171D] text-sm font-bold cursor-pointer transition-colors disabled:opacity-60"
              >
                {verifying ? 'กำลังตรวจสอบ...' : 'ยืนยันรหัสแอดมิน'}
              </button>
            </div>
          </form>
        ) : (
          /* Unlocked Approval Queue */
          <>
            <div className="flex-1 min-h-0 overflow-y-auto ledger-scroll p-5 space-y-3">
              {pendingItems.length === 0 ? (
                <div className="rounded-xl bg-[#181D26] border border-[#2D3646] p-8 text-center space-y-2">
                  <CheckCircle2
                    className="w-8 h-8 mx-auto text-[#34D399]"
                    aria-hidden="true"
                  />
                  <p className="font-display text-sm font-bold text-[#EFECE6]">
                    ไม่มีรายการรออนุมัติในคิว
                  </p>
                  <p className="text-xs text-[#97A3B5]">
                    ขณะนี้คุณอยู่ในโหมดแอดมิน สามารถกดเพิ่มหรือแก้ไขร้านบนหน้าเว็บได้ทันทีโดยไม่ต้องรออนุมัติ
                  </p>
                </div>
              ) : (
                pendingItems.map((item) => {
                  const v = item.venue;
                  return (
                    <article
                      key={item.submissionId}
                      className="rounded-xl bg-[#181D26] border border-[#394457] p-4 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-2.5 min-w-0">
                          <VenueLogo name={v.name} logoUrl={v.logo_url} size="sm" />
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5 mb-1">
                              <span
                                className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                                  item.action === 'create'
                                    ? 'bg-[#182736] text-[#7DD3FC]'
                                    : 'bg-[#2B2317] text-[#F2C679]'
                                }`}
                              >
                                {item.action === 'create'
                                  ? 'ขอเพิ่มร้านใหม่'
                                  : 'ขอแก้ไขข้อมูลร้าน'}
                              </span>
                              <span className="inline-flex items-center gap-1 text-[11px] text-[#97A3B5] tabular-nums">
                                <Clock className="w-3 h-3" aria-hidden="true" />
                                {formatSubmittedTime(item.submittedAt)}
                              </span>
                            </div>
                            <h3 className="font-display text-base font-bold text-[#EFECE6]">
                              {v.name}
                            </h3>
                            <p className="text-xs text-[#97A3B5] flex items-center gap-1 mt-0.5">
                              <MapPin className="w-3 h-3 shrink-0" aria-hidden="true" />
                              <span>
                                {v.district ? `${v.district} · ` : ''}
                                {v.province} ({v.lat.toFixed(4)}, {v.lng.toFixed(4)})
                              </span>
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 rounded-lg bg-[#212834] border border-[#2D3646] p-2.5 text-[11px]">
                        <div>
                          <span className="text-[#97A3B5] block">ราคา/Session</span>
                          <strong className="text-[#EFECE6]">
                            {formatPricePerSession(v.price_range)}
                          </strong>
                        </div>
                        <div>
                          <span className="text-[#97A3B5] block">นัดล่วงหน้า</span>
                          <strong className="text-[#F2C679]">
                            {v.advance_booking_days || '-'}
                          </strong>
                        </div>
                        <div>
                          <span className="text-[#97A3B5] block">GM / ห้องส่วนตัว</span>
                          <strong className="text-[#EFECE6]">
                            {v.has_gm ? 'มี GM' : 'ไม่มี GM'} ·{' '}
                            {v.private_room ? 'Private Room' : 'โต๊ะรวม'}
                          </strong>
                        </div>
                        <div>
                          <span className="text-[#97A3B5] block">ที่จอดรถ</span>
                          <strong className="text-[#EFECE6]">
                            {v.parking || '-'}
                          </strong>
                        </div>
                        {(v.opening_hours || v.food_drink) && (
                          <>
                            <div className="col-span-2">
                              <span className="text-[#97A3B5] block">เวลาเปิด-ปิด</span>
                              <strong className="text-[#EFECE6]">
                                {v.opening_hours || '-'}
                              </strong>
                            </div>
                            <div className="col-span-2">
                              <span className="text-[#97A3B5] block">อาหาร / เครื่องดื่ม</span>
                              <strong className="text-[#EFECE6]">
                                {v.food_drink || '-'}
                              </strong>
                            </div>
                          </>
                        )}
                      </div>

                      {v.photos && v.photos.length > 0 && (
                        <div className="flex gap-1.5 overflow-x-auto">
                          {v.photos.map((src, idx) => (
                            <img
                              key={`${src.slice(0, 16)}-${idx}`}
                              src={src}
                              alt={`รูปตัวอย่าง ${idx + 1}`}
                              className="w-16 h-12 rounded-md object-cover border border-[#394457] shrink-0"
                            />
                          ))}
                        </div>
                      )}

                      {item.submittedBy && (
                        <p className="text-[11px] text-[#97A3B5]">
                          ผู้ส่งข้อมูล: <span className="text-[#EFECE6]">{item.submittedBy}</span>
                        </p>
                      )}

                      <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-[#2D3646]">
                        <button
                          type="button"
                          onClick={() => onReject(item.submissionId)}
                          className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-lg bg-[#2A1B1E] hover:bg-[#3D2227] border border-[#6E323A] text-xs font-semibold text-[#FCA5A5] cursor-pointer transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>ไม่อนุมัติ</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onApprove(item.submissionId)}
                          className="inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-lg bg-[#D98A1C] hover:bg-[#E59A2C] text-xs font-bold text-[#13171D] cursor-pointer transition-colors"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>อนุมัติขึ้นหน้าเว็บ</span>
                        </button>
                      </div>
                    </article>
                  );
                })
              )}
            </div>

            <div className="shrink-0 bg-[#181D26] border-t border-[#2D3646] px-5 py-3 space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="url"
                  value={webhookInput}
                  onChange={(e) => setWebhookInput(e.target.value)}
                  placeholder="วางลิงก์ Discord Webhook URL เพื่อรับแจ้งเตือนทันที..."
                  className="flex-1 min-w-[200px] h-10 px-3 rounded-lg bg-[#13171D] border border-[#394457] text-xs text-[#EFECE6] placeholder:text-[#7E8B9E] focus:border-[#D98A1C] focus:outline-none"
                />
                <button
                  type="button"
                  disabled={savingWebhook || !webhookInput.trim()}
                  onClick={async () => {
                    setSavingWebhook(true);
                    try {
                      await onSaveWebhook(webhookInput.trim());
                      setWebhookInput('');
                    } finally {
                      setSavingWebhook(false);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-lg bg-[#D98A1C] hover:bg-[#E59A2C] text-xs font-bold text-[#13171D] cursor-pointer disabled:opacity-50"
                >
                  <span>{savingWebhook ? 'กำลังบันทึก...' : 'บันทึกลิงก์แจ้งเตือน'}</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={syncing}
                  onClick={async () => {
                    setSyncing(true);
                    try {
                      await onSyncSeedVenues();
                    } finally {
                      setSyncing(false);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-lg bg-[#D98A1C]/15 hover:bg-[#D98A1C]/25 border border-[#D98A1C]/40 text-xs font-semibold text-[#F2C679] cursor-pointer disabled:opacity-60"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} aria-hidden="true" />
                  <span>{syncing ? 'กำลังซิงก์...' : 'ซิงก์รายชื่อร้านล่าสุดเข้าฐานข้อมูล'}</span>
                </button>

                <button
                  type="button"
                  disabled={testingNotify}
                  onClick={async () => {
                    setTestingNotify(true);
                    try {
                      await onTestNotify();
                    } finally {
                      setTestingNotify(false);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-lg bg-[#212834] hover:bg-[#2A3342] border border-[#394457] text-xs font-semibold text-[#7DD3FC] cursor-pointer disabled:opacity-60"
                >
                  <Bell className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{testingNotify ? 'กำลังส่ง...' : 'ทดสอบแจ้งเตือน Discord'}</span>
                </button>

                <button
                  type="button"
                  onClick={onExportJson}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-lg bg-[#212834] hover:bg-[#2A3342] border border-[#394457] text-xs font-semibold text-[#C6CDD8] cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>ส่งออก venues.json</span>
                </button>
              </div>

              <button
                type="button"
                onClick={onLogout}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-lg bg-[#161B23] hover:bg-[#2A3342] border border-[#394457] text-xs font-semibold text-[#97A3B5] hover:text-[#EFECE6] cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>ออกจากโหมดแอดมิน</span>
              </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
