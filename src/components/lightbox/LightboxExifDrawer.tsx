import React from 'react';
import { Language, PhotoItem } from '../../types';
import { useSiteCMS } from '../../context/SiteCMSContext';

interface LightboxExifDrawerProps {
  currentLang: Language;
  photo: PhotoItem;
  photoLocation: string;
  onClose: () => void;
}

export const LightboxExifDrawer: React.FC<LightboxExifDrawerProps> = ({
  currentLang,
  photo,
  photoLocation,
  onClose,
}) => {
  const { getTranslation } = useSiteCMS();
  const t = getTranslation(currentLang);

  return (
    <div className="lightbox-exif-backdrop" onClick={onClose}>
      <div className="lightbox-exif-drawer" onClick={(e) => e.stopPropagation()}>
        <div className="exif-drag-bar"></div>
        <div className="exif-header">
          <div className="exif-header-title">
            <i className="fas fa-camera"></i>
            <h5>{t.portfolio_exif_title}</h5>
          </div>
          <button
            type="button"
            className="exif-close"
            onClick={onClose}
            aria-label={t.lightbox_close}
          >
            <i className="fas fa-times"></i>
          </button>
        </div>

        <div className="exif-grid">
          <div className="exif-item">
            <span className="exif-label">
              <i className="fas fa-camera-retro"></i> {t.portfolio_exif_camera}
            </span>
            <span className="exif-value">
              {photo.camera || t.portfolio_exif_empty}
            </span>
          </div>

          <div className="exif-item">
            <span className="exif-label">
              <i className="fas fa-circle-notch"></i> {t.portfolio_exif_lens}
            </span>
            <span className="exif-value">
              {photo.lens || t.portfolio_exif_empty}
            </span>
          </div>

          <div className="exif-item">
            <span className="exif-label">
              <i className="fas fa-sliders-h"></i> {t.portfolio_exif_exposure}
            </span>
            <span className="exif-value">
              {photo.settings || t.portfolio_exif_empty}
            </span>
          </div>

          <div className="exif-item">
            <span className="exif-label">
              <i className="fas fa-map-marker-alt"></i> {t.portfolio_exif_location}
            </span>
            <span className="exif-value">{photoLocation}</span>
          </div>

          <div className="exif-item exif-item-fullwidth">
            <span className="exif-label">
              <i className="fas fa-feather-alt text-gold"></i>{' '}
              {t.portfolio_exif_context_label}
            </span>
            <span className="exif-value exif-context-note">
              {t.portfolio_exif_context_note}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
