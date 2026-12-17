import React from 'react';
import { ClientProofPhoto } from '../../../data/clientPortalData';
import { getPhotoUrl } from '../../../data/portfolioData';
import { parseResolutionLabel, parseSizeLabelToBytes } from '../../../utils/clientSessionMetrics';

interface AdminProofPhotoCardProps {
  isAr: boolean;
  photo: ClientProofPhoto;
  index: number;
  totalCount: number;
  onMove: (idx: number, dir: -1 | 1) => void;
  onUpdate: (idx: number, patch: Partial<ClientProofPhoto>) => void;
  onRemove: (idx: number) => void;
}

export const AdminProofPhotoCard: React.FC<AdminProofPhotoCardProps> = ({
  isAr,
  photo,
  index,
  totalCount,
  onMove,
  onUpdate,
  onRemove,
}) => (
  <div className="admin-photo-editor-card">
    <div className="admin-photo-thumb-col">
      <img
        src={getPhotoUrl(photo.folder, photo.file)}
        alt={photo.titleEn}
        className="admin-photo-thumb"
      />
      <div className="admin-inline-actions">
        <button
          type="button"
          className="admin-icon-btn"
          disabled={index === 0}
          onClick={() => onMove(index, -1)}
          aria-label={isAr ? 'تقديم' : 'Move up'}
        >
          <i className="fas fa-arrow-up"></i>
        </button>
        <button
          type="button"
          className="admin-icon-btn"
          disabled={index === totalCount - 1}
          onClick={() => onMove(index, 1)}
          aria-label={isAr ? 'تأخير' : 'Move down'}
        >
          <i className="fas fa-arrow-down"></i>
        </button>
      </div>
    </div>

    <div className="admin-photo-fields">
      <div className="admin-form-grid">
        <div className="admin-field">
          <label>{isAr ? 'رمز الصورة (ID)' : 'Frame ID'}</label>
          <input
            type="text"
            dir="ltr"
            value={photo.id}
            onChange={(e) =>
              onUpdate(index, {
                id: e.target.value.replace(/[^a-zA-Z0-9_-]/g, ''),
              })
            }
          />
        </div>
        <div className="admin-field">
          <label>{isAr ? 'الدقة / الحجم الفعلي' : 'Resolution & File Size'}</label>
          <div className="admin-input-split">
            <input
              type="text"
              dir="ltr"
              placeholder="1280 × 853 (1.1 MP)"
              value={photo.resolution}
              onChange={(e) => {
                const val = e.target.value;
                const parsedDims = parseResolutionLabel(val);
                onUpdate(index, {
                  resolution: val,
                  width: parsedDims?.width,
                  height: parsedDims?.height,
                });
              }}
            />
            <input
              type="text"
              dir="ltr"
              placeholder="135 KB"
              value={photo.filesize}
              onChange={(e) => {
                const val = e.target.value;
                const parsedBytes = parseSizeLabelToBytes(val);
                onUpdate(index, {
                  filesize: val,
                  byteSize: parsedBytes ?? undefined,
                });
              }}
            />
          </div>
        </div>
        <div className="admin-field">
          <label>
            {isAr
              ? 'رابط الملف الأصلي بدقة كاملة (اختياري)'
              : 'Original Master URL (Optional)'}
          </label>
          <input
            type="url"
            dir="ltr"
            placeholder="https://drive.google.com/... or CDN full-res"
            value={photo.masterUrl || ''}
            onChange={(e) => onUpdate(index, { masterUrl: e.target.value })}
          />
        </div>
        <div className="admin-field">
          <label>{isAr ? 'العنوان (عربي)' : 'Title (AR)'}</label>
          <input
            type="text"
            value={photo.titleAr}
            onChange={(e) => onUpdate(index, { titleAr: e.target.value })}
          />
        </div>
        <div className="admin-field">
          <label>{isAr ? 'العنوان (إنجليزي)' : 'Title (EN)'}</label>
          <input
            type="text"
            dir="ltr"
            value={photo.titleEn}
            onChange={(e) => onUpdate(index, { titleEn: e.target.value })}
          />
        </div>
        <div className="admin-field">
          <label>{isAr ? 'الكاميرا والعدسة (EXIF)' : 'Camera & Lens'}</label>
          <div className="admin-input-split">
            <input
              type="text"
              dir="ltr"
              placeholder={isAr ? 'الكاميرا (اختياري)' : 'Camera model (optional)'}
              value={photo.camera || ''}
              onChange={(e) => onUpdate(index, { camera: e.target.value })}
            />
            <input
              type="text"
              dir="ltr"
              placeholder={isAr ? 'العدسة (اختياري)' : 'Lens (optional)'}
              value={photo.lens || ''}
              onChange={(e) => onUpdate(index, { lens: e.target.value })}
            />
          </div>
        </div>
        <div className="admin-field">
          <label>{isAr ? 'إعدادات التعريض (Settings)' : 'Exposure Settings'}</label>
          <input
            type="text"
            dir="ltr"
            placeholder="1/800s · f/2.2 · ISO 160"
            value={photo.settings || ''}
            onChange={(e) => onUpdate(index, { settings: e.target.value })}
          />
        </div>
        <div className="admin-field">
          <label>{isAr ? 'الموقع (عربي)' : 'Location (AR)'}</label>
          <input
            type="text"
            value={photo.locationAr || ''}
            onChange={(e) => onUpdate(index, { locationAr: e.target.value })}
          />
        </div>
        <div className="admin-field">
          <label>{isAr ? 'الموقع (إنجليزي)' : 'Location (EN)'}</label>
          <input
            type="text"
            dir="ltr"
            value={photo.locationEn || ''}
            onChange={(e) => onUpdate(index, { locationEn: e.target.value })}
          />
        </div>
      </div>
      <button
        type="button"
        className="admin-btn-danger admin-btn-sm"
        onClick={() => onRemove(index)}
      >
        <i className="fas fa-trash-alt"></i>
        <span>{isAr ? 'حذف الصورة' : 'Remove'}</span>
      </button>
    </div>
  </div>
);
