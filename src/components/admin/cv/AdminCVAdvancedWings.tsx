import React from 'react';
import { CVData } from '../../../data/cvData';

export type CVAdvancedWing = 'awards' | 'gear' | 'partners';

const GEAR_ICON_OPTIONS = [
  { value: 'fas fa-camera', ar: 'كاميرا احترافية', en: 'Camera Body' },
  { value: 'fas fa-dot-circle', ar: 'عدسة بصرية', en: 'Prime / Zoom Lens' },
  { value: 'fas fa-bolt', ar: 'إضاءة ومؤثرات', en: 'Lighting & Flash' },
  { value: 'fas fa-microphone', ar: 'صوت وتسجيل ميداني', en: 'Field Audio' },
  { value: 'fas fa-hdd', ar: 'تخزين ونسخ احتياطي', en: 'Storage & Backup' },
  { value: 'fas fa-laptop', ar: 'معالجة ومونتاج ميداني', en: 'Field Workstation' },
  { value: 'fas fa-shield-alt', ar: 'حماية وسلامة ميدانية', en: 'Field Safety Gear' },
];

interface AdminCVAdvancedWingsProps {
  wing: CVAdvancedWing;
  draft: CVData;
  setDraft: React.Dispatch<React.SetStateAction<CVData>>;
  isAr: boolean;
  moveItem: <T>(arr: T[], idx: number, dir: -1 | 1) => T[];
}

export const AdminCVAdvancedWings: React.FC<AdminCVAdvancedWingsProps> = ({
  wing,
  draft,
  setDraft,
  isAr,
  moveItem,
}) => {
  if (wing === 'awards') {
    return (
      <div className="admin-bilingual-list">
        <button
          type="button"
          className="admin-btn-secondary admin-btn-sm"
          onClick={() =>
            setDraft({
              ...draft,
              awards: [
                {
                  year: '2026',
                  titleAr: 'جائزة أو زمالة جديدة',
                  titleEn: 'New Grant or Fellowship',
                  organizationAr: 'الجهة المانحة',
                  organizationEn: 'Granting Organization',
                  descriptionAr: 'وصف الإنجاز التوثيقي',
                  descriptionEn: 'Documentary recognition summary',
                  badge: 'Fellowship',
                },
                ...draft.awards,
              ],
            })
          }
        >
          <i className="fas fa-plus"></i>
          <span>{isAr ? 'إضافة جائزة / منحة' : 'Add Award / Grant'}</span>
        </button>

        {draft.awards.map((aw, idx) => (
          <div key={idx} className="admin-bilingual-row">
            <div className="admin-bilingual-row-head">
              <strong>
                #{idx + 1} · {isAr ? aw.titleAr : aw.titleEn}
              </strong>
              <div className="admin-inline-actions">
                <button
                  type="button"
                  className="admin-icon-btn"
                  disabled={idx === 0}
                  onClick={() =>
                    setDraft({ ...draft, awards: moveItem(draft.awards, idx, -1) })
                  }
                  aria-label={isAr ? 'نقل للأعلى' : 'Move up'}
                >
                  <i className="fas fa-arrow-up"></i>
                </button>
                <button
                  type="button"
                  className="admin-icon-btn"
                  disabled={idx === draft.awards.length - 1}
                  onClick={() =>
                    setDraft({ ...draft, awards: moveItem(draft.awards, idx, 1) })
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
                      awards: draft.awards.filter((_, i) => i !== idx),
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
                  value={aw.year}
                  onChange={(e) => {
                    const next = [...draft.awards];
                    next[idx] = { ...aw, year: e.target.value };
                    setDraft({ ...draft, awards: next });
                  }}
                />
              </div>
              <div className="admin-field">
                <label>{isAr ? 'الشارة (Badge)' : 'Badge Label'}</label>
                <input
                  type="text"
                  dir="ltr"
                  placeholder="e.g. Grant Recipient"
                  value={aw.badge || ''}
                  onChange={(e) => {
                    const next = [...draft.awards];
                    next[idx] = { ...aw, badge: e.target.value };
                    setDraft({ ...draft, awards: next });
                  }}
                />
              </div>
              <div className="admin-field">
                <label>{isAr ? 'العنوان (عربي)' : 'Title (AR)'}</label>
                <input
                  type="text"
                  value={aw.titleAr}
                  onChange={(e) => {
                    const next = [...draft.awards];
                    next[idx] = { ...aw, titleAr: e.target.value };
                    setDraft({ ...draft, awards: next });
                  }}
                />
              </div>
              <div className="admin-field">
                <label>{isAr ? 'العنوان (إنجليزي)' : 'Title (EN)'}</label>
                <input
                  type="text"
                  dir="ltr"
                  value={aw.titleEn}
                  onChange={(e) => {
                    const next = [...draft.awards];
                    next[idx] = { ...aw, titleEn: e.target.value };
                    setDraft({ ...draft, awards: next });
                  }}
                />
              </div>
              <div className="admin-field">
                <label>{isAr ? 'الجهة المانحة (عربي)' : 'Organization (AR)'}</label>
                <input
                  type="text"
                  value={aw.organizationAr || ''}
                  onChange={(e) => {
                    const next = [...draft.awards];
                    next[idx] = { ...aw, organizationAr: e.target.value };
                    setDraft({ ...draft, awards: next });
                  }}
                />
              </div>
              <div className="admin-field">
                <label>{isAr ? 'الجهة المانحة (إنجليزي)' : 'Organization (EN)'}</label>
                <input
                  type="text"
                  dir="ltr"
                  value={aw.organizationEn}
                  onChange={(e) => {
                    const next = [...draft.awards];
                    next[idx] = { ...aw, organizationEn: e.target.value };
                    setDraft({ ...draft, awards: next });
                  }}
                />
              </div>
              <div className="admin-field">
                <label>{isAr ? 'الوصف (عربي)' : 'Description (AR)'}</label>
                <textarea
                  rows={2}
                  value={aw.descriptionAr || ''}
                  onChange={(e) => {
                    const next = [...draft.awards];
                    next[idx] = { ...aw, descriptionAr: e.target.value };
                    setDraft({ ...draft, awards: next });
                  }}
                />
              </div>
              <div className="admin-field">
                <label>{isAr ? 'الوصف (إنجليزي)' : 'Description (EN)'}</label>
                <textarea
                  rows={2}
                  dir="ltr"
                  value={aw.descriptionEn || ''}
                  onChange={(e) => {
                    const next = [...draft.awards];
                    next[idx] = { ...aw, descriptionEn: e.target.value };
                    setDraft({ ...draft, awards: next });
                  }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (wing === 'gear') {
    return (
      <div className="admin-bilingual-list">
        <button
          type="button"
          className="admin-btn-secondary admin-btn-sm"
          onClick={() =>
            setDraft({
              ...draft,
              gear: [
                ...draft.gear,
                {
                  categoryAr: 'فئة عتاد جديدة',
                  categoryEn: 'New Gear Category',
                  items: [
                    {
                      name: 'Sony Alpha 7 IV',
                      descriptionAr: 'مواصفة المعدة واستخدامها الميداني',
                      descriptionEn: 'Field specification and workflow role',
                      icon: 'fas fa-camera',
                    },
                  ],
                },
              ],
            })
          }
        >
          <i className="fas fa-plus"></i>
          <span>{isAr ? 'إضافة فئة عتاد جديدة' : 'Add Gear Category'}</span>
        </button>

        {draft.gear.map((cat, catIdx) => (
          <div key={catIdx} className="admin-bilingual-row">
            <div className="admin-bilingual-row-head">
              <strong>
                #{catIdx + 1} · {isAr ? cat.categoryAr : cat.categoryEn} ({cat.items.length})
              </strong>
              <div className="admin-inline-actions">
                <button
                  type="button"
                  className="admin-icon-btn"
                  disabled={catIdx === 0}
                  onClick={() =>
                    setDraft({ ...draft, gear: moveItem(draft.gear, catIdx, -1) })
                  }
                  aria-label={isAr ? 'نقل للأعلى' : 'Move up'}
                >
                  <i className="fas fa-arrow-up"></i>
                </button>
                <button
                  type="button"
                  className="admin-icon-btn"
                  disabled={catIdx === draft.gear.length - 1}
                  onClick={() =>
                    setDraft({ ...draft, gear: moveItem(draft.gear, catIdx, 1) })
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
                      gear: draft.gear.filter((_, i) => i !== catIdx),
                    })
                  }
                >
                  <i className="fas fa-trash-alt"></i>
                  <span>{isAr ? 'حذف الفئة' : 'Remove Category'}</span>
                </button>
              </div>
            </div>

            <div className="admin-form-grid">
              <div className="admin-field">
                <label>{isAr ? 'اسم الفئة (عربي)' : 'Category Name (AR)'}</label>
                <input
                  type="text"
                  value={cat.categoryAr}
                  onChange={(e) => {
                    const next = [...draft.gear];
                    next[catIdx] = { ...cat, categoryAr: e.target.value };
                    setDraft({ ...draft, gear: next });
                  }}
                />
              </div>
              <div className="admin-field">
                <label>{isAr ? 'اسم الفئة (إنجليزي)' : 'Category Name (EN)'}</label>
                <input
                  type="text"
                  dir="ltr"
                  value={cat.categoryEn}
                  onChange={(e) => {
                    const next = [...draft.gear];
                    next[catIdx] = { ...cat, categoryEn: e.target.value };
                    setDraft({ ...draft, gear: next });
                  }}
                />
              </div>
            </div>

            <div className="admin-bilingual-list">
              {cat.items.map((item, itemIdx) => (
                <div key={itemIdx} className="admin-nested-item-row">
                  <div className="admin-form-grid">
                    <div className="admin-field">
                      <label>{isAr ? 'اسم المعدة / الطراز' : 'Equipment Model'}</label>
                      <input
                        type="text"
                        dir="ltr"
                        value={item.name}
                        onChange={(e) => {
                          const nextGear = [...draft.gear];
                          const nextItems = [...cat.items];
                          nextItems[itemIdx] = { ...item, name: e.target.value };
                          nextGear[catIdx] = { ...cat, items: nextItems };
                          setDraft({ ...draft, gear: nextGear });
                        }}
                      />
                    </div>
                    <div className="admin-field">
                      <label>{isAr ? 'الأيقونة' : 'Icon'}</label>
                      <select
                        value={item.icon}
                        onChange={(e) => {
                          const nextGear = [...draft.gear];
                          const nextItems = [...cat.items];
                          nextItems[itemIdx] = { ...item, icon: e.target.value };
                          nextGear[catIdx] = { ...cat, items: nextItems };
                          setDraft({ ...draft, gear: nextGear });
                        }}
                      >
                        {GEAR_ICON_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {isAr ? opt.ar : opt.en}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="admin-field">
                      <label>{isAr ? 'الوصف (عربي)' : 'Description (AR)'}</label>
                      <input
                        type="text"
                        value={item.descriptionAr}
                        onChange={(e) => {
                          const nextGear = [...draft.gear];
                          const nextItems = [...cat.items];
                          nextItems[itemIdx] = { ...item, descriptionAr: e.target.value };
                          nextGear[catIdx] = { ...cat, items: nextItems };
                          setDraft({ ...draft, gear: nextGear });
                        }}
                      />
                    </div>
                    <div className="admin-field">
                      <label>{isAr ? 'الوصف (إنجليزي)' : 'Description (EN)'}</label>
                      <input
                        type="text"
                        dir="ltr"
                        value={item.descriptionEn}
                        onChange={(e) => {
                          const nextGear = [...draft.gear];
                          const nextItems = [...cat.items];
                          nextItems[itemIdx] = { ...item, descriptionEn: e.target.value };
                          nextGear[catIdx] = { ...cat, items: nextItems };
                          setDraft({ ...draft, gear: nextGear });
                        }}
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    className="admin-btn-danger admin-btn-sm"
                    onClick={() => {
                      const nextGear = [...draft.gear];
                      nextGear[catIdx] = {
                        ...cat,
                        items: cat.items.filter((_, i) => i !== itemIdx),
                      };
                      setDraft({ ...draft, gear: nextGear });
                    }}
                  >
                    <i className="fas fa-trash-alt"></i>
                    <span>{isAr ? 'حذف المعدة' : 'Remove Item'}</span>
                  </button>
                </div>
              ))}

              <button
                type="button"
                className="admin-btn-ghost admin-btn-sm"
                onClick={() => {
                  const nextGear = [...draft.gear];
                  nextGear[catIdx] = {
                    ...cat,
                    items: [
                      ...cat.items,
                      {
                        name: 'New Equipment',
                        descriptionAr: 'تفاصيل الاستخدام الميداني',
                        descriptionEn: 'Field deployment note',
                        icon: 'fas fa-camera',
                      },
                    ],
                  };
                  setDraft({ ...draft, gear: nextGear });
                }}
              >
                <i className="fas fa-plus"></i>
                <span>{isAr ? 'إضافة معدة داخل هذه الفئة' : 'Add Equipment Item'}</span>
              </button>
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
            clients: [
              {
                name: 'New Partner Agency',
                roleAr: 'شريك ميداني وتوثيقي',
                roleEn: 'Field Documentation Partner',
                category: 'humanitarian',
              },
              ...draft.clients,
            ],
          })
        }
      >
        <i className="fas fa-plus"></i>
        <span>{isAr ? 'إضافة منظمة شريكة' : 'Add Partner Organization'}</span>
      </button>

      {draft.clients.map((cl, idx) => (
        <div key={idx} className="admin-bilingual-row">
          <div className="admin-bilingual-row-head">
            <strong>
              #{idx + 1} · {cl.name}
            </strong>
            <div className="admin-inline-actions">
              <button
                type="button"
                className="admin-icon-btn"
                disabled={idx === 0}
                onClick={() =>
                  setDraft({ ...draft, clients: moveItem(draft.clients, idx, -1) })
                }
                aria-label={isAr ? 'نقل للأعلى' : 'Move up'}
              >
                <i className="fas fa-arrow-up"></i>
              </button>
              <button
                type="button"
                className="admin-icon-btn"
                disabled={idx === draft.clients.length - 1}
                onClick={() =>
                  setDraft({ ...draft, clients: moveItem(draft.clients, idx, 1) })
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
                    clients: draft.clients.filter((_, i) => i !== idx),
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
              <label>{isAr ? 'اسم المنظمة' : 'Organization Name'}</label>
              <input
                type="text"
                value={cl.name}
                onChange={(e) => {
                  const next = [...draft.clients];
                  next[idx] = { ...cl, name: e.target.value };
                  setDraft({ ...draft, clients: next });
                }}
              />
            </div>
            <div className="admin-field">
              <label>{isAr ? 'تصنيف الشريك' : 'Partner Category'}</label>
              <select
                value={cl.category}
                onChange={(e) => {
                  const next = [...draft.clients];
                  next[idx] = {
                    ...cl,
                    category: e.target.value as 'humanitarian' | 'media' | 'community',
                  };
                  setDraft({ ...draft, clients: next });
                }}
              >
                <option value="humanitarian">{isAr ? 'إنساني وتنموي' : 'Humanitarian'}</option>
                <option value="media">{isAr ? 'إعلامي وصحفي' : 'Media & Press'}</option>
                <option value="community">{isAr ? 'مجتمعي وثقافي' : 'Community'}</option>
              </select>
            </div>
            <div className="admin-field">
              <label>{isAr ? 'طبيعة التعاون (عربي)' : 'Role (AR)'}</label>
              <input
                type="text"
                value={cl.roleAr}
                onChange={(e) => {
                  const next = [...draft.clients];
                  next[idx] = { ...cl, roleAr: e.target.value };
                  setDraft({ ...draft, clients: next });
                }}
              />
            </div>
            <div className="admin-field">
              <label>{isAr ? 'طبيعة التعاون (إنجليزي)' : 'Role (EN)'}</label>
              <input
                type="text"
                dir="ltr"
                value={cl.roleEn}
                onChange={(e) => {
                  const next = [...draft.clients];
                  next[idx] = { ...cl, roleEn: e.target.value };
                  setDraft({ ...draft, clients: next });
                }}
              />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
