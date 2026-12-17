import React from 'react';
import { Language } from '../../types';
import { useSiteCMS } from '../../context/SiteCMSContext';

interface CVManifestoWingProps {
  currentLang: Language;
}

export const CVManifestoWing: React.FC<CVManifestoWingProps> = ({ currentLang }) => {
  const { cvDossier, getTranslation } = useSiteCMS();
  const t = getTranslation(currentLang);
  return (
    <div className="dossier-content-card wing-manifesto">
      {/* Impact Highlights Matrix */}
      <div className="wing-impact-matrix">
        <div className="impact-matrix-card">
          <span className="matrix-number">8+</span>
          <span className="matrix-label">{t.cv_stat_years_label}</span>
        </div>
        <div className="impact-matrix-card">
          <span className="matrix-number">12+</span>
          <span className="matrix-label">{t.cv_stat_exhibitions_label}</span>
        </div>
        <div className="impact-matrix-card">
          <span className="matrix-number">15+</span>
          <span className="matrix-label">{t.cv_stat_partners_label}</span>
        </div>
        <div className="impact-matrix-card">
          <span className="matrix-number">100%</span>
          <span className="matrix-label">{t.cv_stat_dignity_label}</span>
        </div>
      </div>

      {/* Curated Statement Box */}
      <div className="wing-section-block">
        <div className="cv-statement-box">
          <div className="statement-header-row">
            <i className="fas fa-quote-right quote-accent"></i>
            <span className="statement-tag">{t.cv_manifesto_heading}</span>
          </div>
          <p className="statement-text">
            {currentLang === 'ar' ? cvDossier.artistStatementAr : cvDossier.artistStatementEn}
          </p>
        </div>
      </div>

      {/* Education & Training Block with Safe Spacing */}
      <div className="wing-section-block">
        <h3 className="sub-title">
          <i className="fas fa-graduation-cap"></i>
          <span>{t.cv_education_heading}</span>
        </h3>
        <div className="editorial-narrative-spine">
          {cvDossier.education.map((edu, idx) => (
            <div key={idx} className="editorial-story-milestone">
              <div className="editorial-chrono-node" aria-hidden="true"></div>
              <div className="editorial-story-card">
                <div className="editorial-card-header">
                  <span className="timeline-year-chip" dir="ltr">
                    {edu.year}
                  </span>
                  <span className="badge-tag">
                    <i
                      className="fas fa-graduation-cap text-gold"
                      style={{ marginInlineEnd: 6 }}
                    ></i>
                    {t.cv_education_badge}
                  </span>
                </div>
                <h4 className="editorial-card-title">
                  {currentLang === 'ar' ? edu.degreeAr : edu.degreeEn}
                </h4>
                <p className="editorial-meta-row">
                  <span className="editorial-meta-item">
                    <i className="fas fa-university text-gold"></i>
                    <span>{currentLang === 'ar' ? edu.institutionAr : edu.institutionEn}</span>
                  </span>
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
