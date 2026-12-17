import fs from 'node:fs';
import path from 'node:path';
import { describe, it, expect } from 'vitest';
import { translations } from '../../src/data/translations';
import { photoSeriesData } from '../../src/data/portfolioData';
import { sampleClientSessions } from '../../src/data/clientPortalData';

const PUBLIC_DIR = path.resolve(process.cwd(), 'public');

describe('Bilingual i18n Parity & Portfolio Asset Integrity', () => {
  it('maintains 100% key parity and non-empty strings between Arabic and English', () => {
    const arKeys = Object.keys(translations.ar).sort();
    const enKeys = Object.keys(translations.en).sort();

    expect(arKeys).toEqual(enKeys);
    expect(arKeys.length).toBeGreaterThan(200);

    for (const key of arKeys) {
      const k = key as keyof typeof translations.ar;
      expect(String(translations.ar[k]).trim().length, `empty ar key: ${key}`).toBeGreaterThan(0);
      expect(String(translations.en[k]).trim().length, `empty en key: ${key}`).toBeGreaterThan(0);
    }
  });

  it('verifies every portfolio series photo exists on disk and stays within web budget', () => {
    expect(photoSeriesData.length).toBeGreaterThanOrEqual(5);

    let totalFiles = 0;
    for (const series of photoSeriesData) {
      expect(series.photos.length).toBeGreaterThan(0);
      for (const photo of series.photos) {
        totalFiles += 1;
        const cleanFolder = series.folder.replace(/^\/+/, '').replace(/\/+$/, '');
        const cleanFile = photo.file.replace(/^\/+/, '');
        const fullPath = path.join(PUBLIC_DIR, cleanFolder, cleanFile);

        expect(fs.existsSync(fullPath), `Missing asset: ${fullPath}`).toBe(true);
        const stat = fs.statSync(fullPath);
        expect(stat.size).toBeGreaterThan(5_000);
        expect(stat.size).toBeLessThan(600_000);
      }
    }

    expect(totalFiles).toBe(34);
  });

  it('verifies every client portal proof photo exists on disk', () => {
    expect(sampleClientSessions.length).toBeGreaterThanOrEqual(2);
    for (const session of sampleClientSessions) {
      for (const photo of session.photos) {
        const cleanFolder = photo.folder.replace(/^\/+/, '').replace(/\/+$/, '');
        const cleanFile = photo.file.replace(/^\/+/, '');
        const fullPath = path.join(PUBLIC_DIR, cleanFolder, cleanFile);
        expect(fs.existsSync(fullPath), `Missing portal asset: ${fullPath}`).toBe(true);
      }
    }
  });
});
