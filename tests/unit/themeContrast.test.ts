import { describe, it, expect, beforeEach } from 'vitest';
import {
  COLOR_PALETTE_PRESETS,
  DEFAULT_THEME_CONFIG,
  SiteThemeConfig,
} from '../../src/data/themePresets';
import {
  applySiteTheme,
  getContrastRatio,
  hexToRgbTuple,
} from '../../src/utils/themeEngine';

describe('Theme & WCAG 2.1 Contrast Verification', () => {
  beforeEach(() => {
    document.documentElement.removeAttribute('data-theme-mode');
    document.documentElement.removeAttribute('data-palette-id');
    document.documentElement.removeAttribute('data-theme-switching');
  });

  it('validates WCAG AA (>= 4.5:1) contrast across all Dark and Light presets', () => {
    for (const preset of COLOR_PALETTE_PRESETS) {
      const t = preset.tokens;

      expect(getContrastRatio(t.textPrimary, t.bgDark), `${preset.id} primary/bgDark`).toBeGreaterThanOrEqual(4.5);
      expect(getContrastRatio(t.textPrimary, t.bgCard), `${preset.id} primary/bgCard`).toBeGreaterThanOrEqual(4.5);
      expect(getContrastRatio(t.textPrimary, t.bgElevated), `${preset.id} primary/bgElevated`).toBeGreaterThanOrEqual(4.5);

      expect(getContrastRatio(t.textSecondary, t.bgDark), `${preset.id} secondary/bgDark`).toBeGreaterThanOrEqual(4.5);
      expect(getContrastRatio(t.textSecondary, t.bgCard), `${preset.id} secondary/bgCard`).toBeGreaterThanOrEqual(4.5);
      expect(getContrastRatio(t.textSecondary, t.bgElevated), `${preset.id} secondary/bgElevated`).toBeGreaterThanOrEqual(4.5);

      expect(getContrastRatio(t.textMuted, t.bgDark), `${preset.id} muted/bgDark`).toBeGreaterThanOrEqual(4.5);
      expect(getContrastRatio(t.textMuted, t.bgCard), `${preset.id} muted/bgCard`).toBeGreaterThanOrEqual(4.5);
      expect(getContrastRatio(t.textMuted, t.bgElevated), `${preset.id} muted/bgElevated`).toBeGreaterThanOrEqual(4.5);

      expect(getContrastRatio(t.accent, t.bgCard), `${preset.id} accent/bgCard`).toBeGreaterThanOrEqual(4.5);
      expect(getContrastRatio(t.accent, t.bgElevated), `${preset.id} accent/bgElevated`).toBeGreaterThanOrEqual(4.5);
      expect(getContrastRatio(t.accentLight, t.bgCard), `${preset.id} accentLight/bgCard`).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('converts 6-digit hex codes to CSS RGB tuples safely', () => {
    expect(hexToRgbTuple('#e2b170')).toBe('226, 177, 112');
    expect(hexToRgbTuple('#85581e')).toBe('133, 88, 30');
    expect(hexToRgbTuple('invalid')).toBe('226, 177, 112');
  });

  it('applies theme tokens and triggers instant transition guard only on dark/light flip', () => {
    applySiteTheme(DEFAULT_THEME_CONFIG);
    expect(document.documentElement.dataset.themeMode).toBe('dark');
    expect(document.documentElement.dataset.themeSwitching).toBeUndefined();

    const lightTheme: SiteThemeConfig = {
      ...DEFAULT_THEME_CONFIG,
      paletteId: 'editorial-ivory',
    };
    applySiteTheme(lightTheme);

    expect(document.documentElement.dataset.themeMode).toBe('light');
    expect(document.documentElement.dataset.paletteId).toBe('editorial-ivory');
    expect(document.documentElement.dataset.themeSwitching).toBe('true');
    expect(document.documentElement.style.getPropertyValue('--bg-card')).toBe('#ffffff');
  });
});
