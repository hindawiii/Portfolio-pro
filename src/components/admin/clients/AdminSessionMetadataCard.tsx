import React from 'react';
import { ClientSession } from '../../../data/clientPortalData';

const STATUS_PRESETS = [
  {
    id: 'proofing',
    ar: 'جاهز للاختيار والاعتماد النهائي',
    en: 'Ready for Review & Proofing',
  },
  {
    id: 'retouching',
    ar: 'قيد المعالجة اللونية والريتاتش النهائي',
    en: 'In Color Grading & Retouching',
  },
  {
    id: 'delivered',
    ar: 'تم التسليم النهائي بدقة كاملة (Masters)',
    en: 'Final High-Res Masters Delivered',
  },
];

const addDaysIso = (days: number): string => {
  const dt = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
  return dt.toISOString().slice(0, 10);
};

interface AdminSessionMetadataCardProps {
  isAr: boolean;
  editing: ClientSession;
  formattedTotal: string;
  probingMetrics: boolean;
  onChange: (next: ClientSession) => void;
  onCancel: () => void;
  onCopyLink: () => void;
  onSendWhatsAppInvite: () => void;
  onGeneratePin: () => void;
  onRecalculateAllMetrics: () => void;
}

export const AdminSessionMetadataCard: React.FC<AdminSessionMetadataCardProps> = ({
  isAr,
  editing,
  formattedTotal,
  probingMetrics,
  onChange,
  onCancel,
  onCopyLink,
  onSendWhatsAppInvite,
  onGeneratePin,
  onRecalculateAllMetrics,
}) => (
  <>
    <div className="admin-editor-topbar">
      <button type="button" className="admin-btn-ghost admin-btn-sm" onClick={onCancel}>
        <i className={`fas ${isAr ? 'fa-arrow-right' : 'fa-arrow-left'}`}></i>
        <span>{isAr ? 'العودة لقائمة الجلسات' : 'Back to Sessions'}</span>
      </button>

      <div className="admin-inline-actions">
        <strong className="admin-tabular">PIN #{editing.pin}</strong>
        <button type="button" className="admin-btn-ghost admin-btn-sm" onClick={onCopyLink}>
          <i className="fas fa-link"></i>
          <span>{isAr ? 'نسخ الرابط' : 'Copy Link'}</span>
        </button>
        <button
          type="button"
          className="admin-btn-secondary admin-btn-sm"
          onClick={onSendWhatsAppInvite}
        >
          <i className="fab fa-whatsapp"></i>
          <span>{isAr ? 'إرسال للعميل' : 'WhatsApp'}</span>
        </button>
      </div>
    </div>

    <section className="admin-card-group">
      <div className="admin-form-grid">
        <div className="admin-field">
          <label>{isAr ? 'رمز المرور السري (PIN — 3 إلى 32 حرف/رقم) *' : 'Access PIN *'}</label>
          <div className="admin-input-with-action">
            <input
              type="text"
              dir="ltr"
              required
              minLength={3}
              maxLength={32}
              value={editing.pin}
              onChange={(e) =>
                onChange({
                  ...editing,
                  pin: e.target.value.replace(/[^a-zA-Z0-9_-]/g, ''),
                })
              }
            />
            <button
              type="button"
              className="admin-btn-ghost admin-btn-sm"
              onClick={onGeneratePin}
              title={isAr ? 'توليد رمز PIN عشوائي' : 'Generate random PIN'}
            >
              <i className="fas fa-dice"></i>
              <span>{isAr ? 'توليد' : 'Auto'}</span>
            </button>
          </div>
        </div>

        <div className="admin-field">
          <label>{isAr ? 'تاريخ الصلاحية (YYYY-MM-DD)' : 'Expiry Date (YYYY-MM-DD)'}</label>
          <div className="admin-input-with-action">
            <input
              type="text"
              dir="ltr"
              value={editing.expiryDate}
              onChange={(e) => onChange({ ...editing, expiryDate: e.target.value })}
            />
            <div className="admin-preset-row">
              {[
                { label: '+30d', days: 30 },
                { label: '+90d', days: 90 },
                { label: '+1y', days: 365 },
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  className="admin-preset-chip"
                  onClick={() => onChange({ ...editing, expiryDate: addDaysIso(preset.days) })}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="admin-field">
          <label>{isAr ? 'اسم العميل / المنظمة (عربي) *' : 'Client Name (AR) *'}</label>
          <input
            type="text"
            required
            value={editing.clientNameAr}
            onChange={(e) => onChange({ ...editing, clientNameAr: e.target.value })}
          />
        </div>
        <div className="admin-field">
          <label>{isAr ? 'اسم العميل / المنظمة (إنجليزي) *' : 'Client Name (EN) *'}</label>
          <input
            type="text"
            dir="ltr"
            required
            value={editing.clientNameEn}
            onChange={(e) => onChange({ ...editing, clientNameEn: e.target.value })}
          />
        </div>
        <div className="admin-field">
          <label>{isAr ? 'عنوان المشروع (عربي) *' : 'Project Title (AR) *'}</label>
          <input
            type="text"
            required
            value={editing.projectTitleAr}
            onChange={(e) => onChange({ ...editing, projectTitleAr: e.target.value })}
          />
        </div>
        <div className="admin-field">
          <label>{isAr ? 'عنوان المشروع (إنجليزي) *' : 'Project Title (EN) *'}</label>
          <input
            type="text"
            dir="ltr"
            required
            value={editing.projectTitleEn}
            onChange={(e) => onChange({ ...editing, projectTitleEn: e.target.value })}
          />
        </div>

        <div className="admin-field">
          <label>{isAr ? 'حالة الجلسة (قالب سريع)' : 'Session Status Preset'}</label>
          <select
            value={STATUS_PRESETS.find((p) => p.en === editing.statusEn)?.id || 'custom'}
            onChange={(e) => {
              const found = STATUS_PRESETS.find((p) => p.id === e.target.value);
              if (found) {
                onChange({ ...editing, statusAr: found.ar, statusEn: found.en });
              }
            }}
          >
            {STATUS_PRESETS.map((p) => (
              <option key={p.id} value={p.id}>
                {isAr ? p.ar : p.en}
              </option>
            ))}
            <option value="custom">{isAr ? 'مخصص أدناه' : 'Custom below'}</option>
          </select>
        </div>
        <div className="admin-field">
          <label>{isAr ? 'تاريخ الجلسة' : 'Session Date'}</label>
          <input
            type="text"
            dir="ltr"
            value={editing.date}
            onChange={(e) => onChange({ ...editing, date: e.target.value })}
          />
        </div>

        <div className="admin-field">
          <label>{isAr ? 'نص الحالة (عربي)' : 'Status Text (AR)'}</label>
          <input
            type="text"
            value={editing.statusAr}
            onChange={(e) => onChange({ ...editing, statusAr: e.target.value })}
          />
        </div>
        <div className="admin-field">
          <label>{isAr ? 'نص الحالة (إنجليزي)' : 'Status Text (EN)'}</label>
          <input
            type="text"
            dir="ltr"
            value={editing.statusEn}
            onChange={(e) => onChange({ ...editing, statusEn: e.target.value })}
          />
        </div>

        <div className="admin-field">
          <label>
            {isAr ? 'إجمالي حجم الحزمة المحسوب' : 'Total Package Size'} ({formattedTotal})
          </label>
          <div className="admin-input-with-action">
            <input
              type="text"
              dir="ltr"
              value={editing.packageSize}
              onChange={(e) => onChange({ ...editing, packageSize: e.target.value })}
            />
            <button
              type="button"
              className="admin-btn-ghost admin-btn-sm"
              onClick={onRecalculateAllMetrics}
              disabled={probingMetrics || editing.photos.length === 0}
              title={
                isAr
                  ? 'إعادة فحص أبعاد وأحجام جميع الصور وحساب الإجمالي الحقيقي'
                  : 'Probe all frame dimensions & byte sizes and recalculate total'
              }
            >
              <i className={`fas ${probingMetrics ? 'fa-spinner fa-spin' : 'fa-calculator'}`}></i>
              <span>{isAr ? 'حساب تلقائي' : 'Auto Calc'}</span>
            </button>
          </div>
        </div>
        <div className="admin-field">
          <label>
            {isAr
              ? 'رابط تحميل الأرشيف الكامل (اختياري ZIP/Drive)'
              : 'Master Archive Download URL'}
          </label>
          <input
            type="url"
            dir="ltr"
            placeholder="https://drive.google.com/..."
            value={editing.downloadUrl || ''}
            onChange={(e) => onChange({ ...editing, downloadUrl: e.target.value })}
          />
        </div>
      </div>
    </section>
  </>
);
