import React, { useEffect, useState } from 'react';
import { Language } from '../../types';
import { CVData } from '../../data/cvData';
import { useSiteCMS } from '../../context/SiteCMSContext';
import { AdminCVSimpleWings, CVSimpleWing } from './cv/AdminCVSimpleWings';
import { AdminCVAdvancedWings, CVAdvancedWing } from './cv/AdminCVAdvancedWings';

interface AdminCVPanelProps {
  currentLang: Language;
  onShowToast: (message: string) => void;
}

type CVEditorWing = CVSimpleWing | CVAdvancedWing;

export const AdminCVPanel: React.FC<AdminCVPanelProps> = ({ currentLang, onShowToast }) => {
  const { cvDossier, saveCV } = useSiteCMS();
  const [draft, setDraft] = useState<CVData>(cvDossier);
  const [wing, setWing] = useState<CVEditorWing>('statement');
  const [saving, setSaving] = useState(false);

  const isAr = currentLang === 'ar';

  useEffect(() => {
    setDraft(cvDossier);
  }, [cvDossier]);

  const moveItem = <T,>(arr: T[], idx: number, dir: -1 | 1): T[] => {
    const target = idx + dir;
    if (target < 0 || target >= arr.length) return arr;
    const copy = [...arr];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    return copy;
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveCV(draft);
      onShowToast(
        isAr
          ? 'تم حفظ وتحديث ملف السيرة الذاتية بجميع أركانه (بما في ذلك العتاد الميداني) سحابياً.'
          : 'CV Dossier saved and published across all wings including Field Gear.'
      );
    } catch {
      onShowToast(isAr ? 'تعذّر حفظ السيرة الذاتية.' : 'Failed to save CV Dossier.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="admin-panel-stack">
      <section className="admin-card-group">
        <div className="admin-card-group-head">
          <div>
            <h3>
              {isAr
                ? 'محرر أركان السيرة الذاتية الشامل (6 أقسام)'
                : 'Complete CV Dossier Editor (All Wings & Field Gear)'}
            </h3>
            <p>
              {isAr
                ? 'عدّل البيان الفني وأضف أو رتّب المؤهلات والمعارض والجوائز والعتاد الميداني والمنظمات الشريكة باللغتين.'
                : 'Manage artist manifesto, bilingual education, exhibitions, awards, field gear, and partner agencies.'}
            </p>
          </div>
        </div>

        <div className="admin-pill-strip">
          {(
            [
              { id: 'statement', ar: 'البيان الفني', en: 'Manifesto' },
              {
                id: 'education',
                ar: `المؤهلات (${draft.education.length})`,
                en: `Education (${draft.education.length})`,
              },
              {
                id: 'exhibitions',
                ar: `المعارض (${draft.exhibitions.length})`,
                en: `Exhibitions (${draft.exhibitions.length})`,
              },
              {
                id: 'awards',
                ar: `الجوائز (${draft.awards.length})`,
                en: `Awards (${draft.awards.length})`,
              },
              {
                id: 'gear',
                ar: `العتاد الميداني (${draft.gear.length})`,
                en: `Field Gear (${draft.gear.length})`,
              },
              {
                id: 'partners',
                ar: `الشركاء (${draft.clients.length})`,
                en: `Partners (${draft.clients.length})`,
              },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`admin-sub-pill ${wing === tab.id ? 'active' : ''}`}
              onClick={() => setWing(tab.id)}
            >
              {isAr ? tab.ar : tab.en}
            </button>
          ))}
        </div>

        {(wing === 'statement' || wing === 'education' || wing === 'exhibitions') && (
          <AdminCVSimpleWings
            wing={wing}
            draft={draft}
            setDraft={setDraft}
            isAr={isAr}
            moveItem={moveItem}
          />
        )}

        {(wing === 'awards' || wing === 'gear' || wing === 'partners') && (
          <AdminCVAdvancedWings
            wing={wing}
            draft={draft}
            setDraft={setDraft}
            isAr={isAr}
            moveItem={moveItem}
          />
        )}
      </section>

      <div className="admin-save-bar">
        <button type="submit" className="admin-btn-primary" disabled={saving}>
          <i className={`fas ${saving ? 'fa-spinner fa-spin' : 'fa-cloud-upload-alt'}`}></i>
          <span>{isAr ? 'حفظ ونشر السيرة الذاتية' : 'Publish CV Dossier to Cloud'}</span>
        </button>
      </div>
    </form>
  );
};
