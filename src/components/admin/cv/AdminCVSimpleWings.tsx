import React from 'react';
import { CVData } from '../../../data/cvData';

export type CVSimpleWing = 'statement' | 'education' | 'exhibitions';

interface AdminCVSimpleWingsProps {
  wing: CVSimpleWing;
  draft: CVData;
  setDraft: React.Dispatch<React.SetStateAction<CVData>>;
  isAr: boolean;
  moveItem: <T>(arr: T[], idx: number, dir: -1 | 1) => T[];
}

export const AdminCVSimpleWings: React.FC<AdminCVSimpleWingsProps> = ({
  wing,
  draft,
  setDraft,
  isAr,
  moveItem,
}) => {
  if (wing === 'statement') {
    return (
      <div className="admin-form-grid">
        <div className="admin-field admin-field-full">
          <label>{isAr ? 'البيان التوثيقي الرسمي (عربي)' : 'Official Manifesto (Arabic)'}</label>
          <textarea
            rows={5}
            dir="rtl"
            value={draft.artistStatementAr}
            onChange={(e) => setDraft({ ...draft, artistStatementAr: e.target.value })}
          />
        </div>
        <div className="admin-field admin-field-full">
          <label>{isAr ? 'البيان التوثيقي الرسمي (إنجليزي)' : 'Official Manifesto (English)'}</label>
          <textarea
            rows={5}
            dir="ltr"
            value={draft.artistStatementEn}
            onChange={(e) => setDraft({ ...draft, artistStatementEn: e.target.value })}
          />
        </div>
      </div>
    );
  }

  if (wing === 'education') {
    return (
      <div className="admin-bilingual-list">
        <button
          type="button"
          className="admin-btn-secondary admin-btn-sm"
          onClick={() =>
            setDraft({
              ...draft,
              education: [
                {
                  year: '2026',
                  degreeAr: 'مؤهل أكاديمي جديد',
                  degreeEn: 'New Academic Qualification',
                  institutionAr: 'المؤسسة التعليمية',
                  institutionEn: 'Academic Institution',
                },
                ...draft.education,
              ],
            })
          }
        >
          <i className="fas fa-plus"></i>
          <span>{isAr ? 'إضافة مؤهل جديد' : 'Add Education Entry'}</span>
        </button>

        {draft.education.map((edu, idx) => (
          <div key={idx} className="admin-bilingual-row">
            <div className="admin-bilingual-row-head">
              <strong>
                #{idx + 1} · {isAr ? edu.degreeAr : edu.degreeEn}
              </strong>
              <div className="admin-inline-actions">
                <button
                  type="button"
                  className="admin-icon-btn"
                  disabled={idx === 0}
                  onClick={() =>
                    setDraft({ ...draft, education: moveItem(draft.education, idx, -1) })
                  }
                  aria-label={isAr ? 'نقل للأعلى' : 'Move up'}
                >
                  <i className="fas fa-arrow-up"></i>
                </button>
                <button
                  type="button"
                  className="admin-icon-btn"
                  disabled={idx === draft.education.length - 1}
                  onClick={() =>
                    setDraft({ ...draft, education: moveItem(draft.education, idx, 1) })
                  }
                  aria-label={isAr ? 'نقل للأسفل' : 'Move down'}
                >
                  <i className="fas fa-arrow-down"></i>
                </button>
                <button
                  type="button"
                  className="admin-btn-danger admin-btn-sm"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      education: draft.education.filter((_, i) => i !== idx),
                    })
                  }
                >
                  <i className="fas fa-trash-alt"></i>
                  <span>{isAr ? 'حذف' : 'Remove'}</span>
                </button>
              </div>
            </div>

            <div className="admin-form-grid">
              <div className="admin-field">
                <label>{isAr ? 'السنة' : 'Year'}</label>
                <input
                  type="text"
                  dir="ltr"
                  value={edu.year}
                  onChange={(e) => {
                    const next = [...draft.education];
                    next[idx] = { ...edu, year: e.target.value };
                    setDraft({ ...draft, education: next });
                  }}
                />
              </div>
              <div className="admin-field">
                <label>{isAr ? 'الدرجة (عربي)' : 'Degree (AR)'}</label>
                <input
                  type="text"
                  value={edu.degreeAr}
                  onChange={(e) => {
                    const next = [...draft.education];
                    next[idx] = { ...edu, degreeAr: e.target.value };
                    setDraft({ ...draft, education: next });
                  }}
                />
              </div>
              <div className="admin-field">
                <label>{isAr ? 'الدرجة (إنجليزي)' : 'Degree (EN)'}</label>
                <input
                  type="text"
                  dir="ltr"
                  value={edu.degreeEn}
                  onChange={(e) => {
                    const next = [...draft.education];
                    next[idx] = { ...edu, degreeEn: e.target.value };
                    setDraft({ ...draft, education: next });
                  }}
                />
              </div>
              <div className="admin-field">
                <label>{isAr ? 'المؤسسة (عربي)' : 'Institution (AR)'}</label>
                <input
                  type="text"
                  value={edu.institutionAr || ''}
                  onChange={(e) => {
                    const next = [...draft.education];
                    next[idx] = { ...edu, institutionAr: e.target.value };
                    setDraft({ ...draft, education: next });
                  }}
                />
              </div>
              <div className="admin-field admin-field-full">
                <label>{isAr ? 'المؤسسة (إنجليزي)' : 'Institution (EN)'}</label>
                <input
                  type="text"
                  dir="ltr"
                  value={edu.institutionEn}
                  onChange={(e) => {
                    const next = [...draft.education];
                    next[idx] = { ...edu, institutionEn: e.target.value };
                    setDraft({ ...draft, education: next });
                  }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="admin-bilingual-list">
      <button
        type="button"
        className="admin-btn-secondary admin-btn-sm"
        onClick={() =>
          setDraft({
            ...draft,
            exhibitions: [
              {
                year: '2026',
                titleAr: 'معرض دولي جديد',
                titleEn: 'New International Exhibition',
                locationAr: 'المدينة / الدولة',
                locationEn: 'City, Country',
                typeAr: 'معرض جماعي',
                typeEn: 'Group Exhibition',
                roleAr: 'مشاركة رئيسية',
                roleEn: 'Featured Exhibitor',
              },
              ...draft.exhibitions,
            ],
          })
        }
      >
        <i className="fas fa-plus"></i>
        <span>{isAr ? 'إضافة معرض جديد' : 'Add Exhibition'}</span>
      </button>

      {draft.exhibitions.map((ex, idx) => (
        <div key={idx} className="admin-bilingual-row">
          <div className="admin-bilingual-row-head">
            <strong>
              #{idx + 1} · {isAr ? ex.titleAr : ex.titleEn}
            </strong>
            <div className="admin-inline-actions">
              <button
                type="button"
                className="admin-icon-btn"
                disabled={idx === 0}
                onClick={() =>
                  setDraft({ ...draft, exhibitions: moveItem(draft.exhibitions, idx, -1) })
                }
                aria-label={isAr ? 'نقل للأعلى' : 'Move up'}
              >
                <i className="fas fa-arrow-up"></i>
              </button>
              <button
                type="button"
                className="admin-icon-btn"
                disabled={idx === draft.exhibitions.length - 1}
                onClick={() =>
                  setDraft({ ...draft, exhibitions: moveItem(draft.exhibitions, idx, 1) })
                }
                aria-label={isAr ? 'نقل للأسفل' : 'Move down'}
              >
                <i className="fas fa-arrow-down"></i>
              </button>
              <button
                type="button"
                className="admin-btn-danger admin-btn-sm"
                onClick={() =>
                  setDraft({
                    ...draft,
                    exhibitions: draft.exhibitions.filter((_, i) => i !== idx),
                  })
                }
              >
                <i className="fas fa-trash-alt"></i>
                <span>{isAr ? 'حذف' : 'Remove'}</span>
              </button>
            </div>
          </div>

          <div className="admin-form-grid">
            <div className="admin-field">
              <label>{isAr ? 'السنة' : 'Year'}</label>
              <input
                type="text"
                dir="ltr"
                value={ex.year}
                onChange={(e) => {
                  const next = [...draft.exhibitions];
                  next[idx] = { ...ex, year: e.target.value };
                  setDraft({ ...draft, exhibitions: next });
                }}
              />
            </div>
            <div className="admin-field">
              <label>{isAr ? 'نوع المعرض (عربي)' : 'Type (AR)'}</label>
              <input
                type="text"
                value={ex.typeAr}
                onChange={(e) => {
                  const next = [...draft.exhibitions];
                  next[idx] = { ...ex, typeAr: e.target.value };
                  setDraft({ ...draft, exhibitions: next });
                }}
              />
            </div>
            <div className="admin-field">
              <label>{isAr ? 'المعرض (عربي)' : 'Title (AR)'}</label>
              <input
                type="text"
                value={ex.titleAr}
                onChange={(e) => {
                  const next = [...draft.exhibitions];
                  next[idx] = { ...ex, titleAr: e.target.value };
                  setDraft({ ...draft, exhibitions: next });
                }}
              />
            </div>
            <div className="admin-field">
              <label>{isAr ? 'المعرض (إنجليزي)' : 'Title (EN)'}</label>
              <input
                type="text"
                dir="ltr"
                value={ex.titleEn}
                onChange={(e) => {
                  const next = [...draft.exhibitions];
                  next[idx] = { ...ex, titleEn: e.target.value };
                  setDraft({ ...draft, exhibitions: next });
                }}
              />
            </div>
            <div className="admin-field">
              <label>{isAr ? 'نوع المعرض (إنجليزي)' : 'Type (EN)'}</label>
              <input
                type="text"
                dir="ltr"
                value={ex.typeEn}
                onChange={(e) => {
                  const next = [...draft.exhibitions];
                  next[idx] = { ...ex, typeEn: e.target.value };
                  setDraft({ ...draft, exhibitions: next });
                }}
              />
            </div>
            <div className="admin-field">
              <label>{isAr ? 'الموقع (عربي)' : 'Location (AR)'}</label>
              <input
                type="text"
                value={ex.locationAr}
                onChange={(e) => {
                  const next = [...draft.exhibitions];
                  next[idx] = { ...ex, locationAr: e.target.value };
                  setDraft({ ...draft, exhibitions: next });
                }}
              />
            </div>
            <div className="admin-field">
              <label>{isAr ? 'الموقع (إنجليزي)' : 'Location (EN)'}</label>
              <input
                type="text"
                dir="ltr"
                value={ex.locationEn}
                onChange={(e) => {
                  const next = [...draft.exhibitions];
                  next[idx] = { ...ex, locationEn: e.target.value };
                  setDraft({ ...draft, exhibitions: next });
                }}
              />
            </div>
            <div className="admin-field">
              <label>{isAr ? 'الدور (عربي)' : 'Role (AR)'}</label>
              <input
                type="text"
                value={ex.roleAr || ''}
                onChange={(e) => {
                  const next = [...draft.exhibitions];
                  next[idx] = { ...ex, roleAr: e.target.value };
                  setDraft({ ...draft, exhibitions: next });
                }}
              />
            </div>
            <div className="admin-field">
              <label>{isAr ? 'الدور (إنجليزي)' : 'Role (EN)'}</label>
              <input
                type="text"
                dir="ltr"
                value={ex.roleEn || ''}
                onChange={(e) => {
                  const next = [...draft.exhibitions];
                  next[idx] = { ...ex, roleEn: e.target.value };
                  setDraft({ ...draft, exhibitions: next });
                }}
              />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
