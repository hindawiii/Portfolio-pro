import { StrictMode } from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { Loader } from '../../src/components/Loader';
import { Portfolio } from '../../src/components/Portfolio';
import { translations } from '../../src/data/translations';
import { photoSeriesData } from '../../src/data/portfolioData';
import { DEFAULT_CATALOG_CONFIG, DEFAULT_LAYOUT_CONFIG } from '../../src/types/cms';

vi.mock('../../src/context/SiteCMSContext', () => ({
  useSiteCMS: () => ({
    layout: DEFAULT_LAYOUT_CONFIG,
    catalog: DEFAULT_CATALOG_CONFIG,
    portfolioSeries: photoSeriesData,
    getTranslation: (lang: 'ar' | 'en') => translations[lang],
  }),
}));

describe('Splash Loader & Portfolio Interactive Standards', () => {
  beforeEach(() => {
    sessionStorage.clear();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders Loader in Arabic RTL with RTL meter-row and unmounts cleanly on hard failsafe', () => {
    const { container } = render(<Loader currentLang="ar" />);
    const loader = container.querySelector('#loader');
    expect(loader).toBeInTheDocument();

    const meterRow = container.querySelector('.loader-meter-row');
    expect(meterRow).toHaveAttribute('dir', 'rtl');
    expect(container.querySelector('.loader-meter-pct')).toHaveAttribute('dir', 'ltr');

    // Advance past 4600ms hard failsafe + 760ms curtain exit
    act(() => {
      vi.advanceTimersByTime(5500);
    });

    expect(container.querySelector('#loader')).not.toBeInTheDocument();
  });

  it('survives React StrictMode double-mount/cleanup cycle without freezing', () => {
    const { container } = render(
      <StrictMode>
        <Loader currentLang="en" />
      </StrictMode>
    );
    expect(container.querySelector('#loader')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(5500);
    });

    expect(container.querySelector('#loader')).not.toBeInTheDocument();
  });

  it('allows immediate skip on click and Escape key in English mode', () => {
    const { container, unmount } = render(<Loader currentLang="en" />);
    expect(container.querySelector('#loader')).toBeInTheDocument();

    fireEvent.click(container.querySelector('#loader')!);
    expect(container.querySelector('#loader')).toHaveClass('is-parting');

    act(() => {
      vi.advanceTimersByTime(800);
    });
    expect(container.querySelector('#loader')).not.toBeInTheDocument();
    unmount();

    sessionStorage.clear();
    const res = render(<Loader currentLang="en" />);
    fireEvent.keyDown(window, { key: 'Escape' });
    act(() => {
      vi.advanceTimersByTime(800);
    });
    expect(res.container.querySelector('#loader')).not.toBeInTheDocument();
  });

  it('applies eager+high fetchPriority only to lead series and opens Lightbox when clicking main stage', () => {
    const onOpenLightbox = vi.fn();
    render(
      <Portfolio
        currentLang="en"
        onOpenLightbox={onOpenLightbox}
      />
    );

    const mainImgs = document.querySelectorAll<HTMLImageElement>('.series-main-img');
    expect(mainImgs.length).toBe(photoSeriesData.length);
    expect(mainImgs[0].getAttribute('loading')).toBe('eager');
    expect(mainImgs[0].getAttribute('fetchpriority')).toBe('high');
    expect(mainImgs[1].getAttribute('loading')).toBe('lazy');
    expect(mainImgs[1].getAttribute('decoding')).toBe('async');

    const stages = screen.getAllByRole('button', { name: /— Fullscreen/i });
    expect(stages.length).toBe(photoSeriesData.length);
    fireEvent.click(stages[0]);
    expect(onOpenLightbox).toHaveBeenCalledTimes(1);
    expect(onOpenLightbox).toHaveBeenCalledWith(photoSeriesData[0], 0);
  });
});
