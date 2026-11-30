const STORAGE_KEY = 'ispt-accessibility-settings';

export const DEFAULT_ACCESSIBILITY_SETTINGS = {
    fontSize: 'normal',
    cellSize: 'standard',
    reducedMotion: false
};

const fontScale = {
    normal: '100%',
    large: '112.5%',
    larger: '125%'
};

const cellPadding = {
    compact: { desktop: '10px', mobile: '6px' },
    standard: { desktop: '18px', mobile: '10px' },
    comfortable: { desktop: '24px', mobile: '16px' }
};

export const readAccessibilitySettings = () => {
    try {
        const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}');
        return {
            fontSize: fontScale[stored.fontSize] ? stored.fontSize : DEFAULT_ACCESSIBILITY_SETTINGS.fontSize,
            cellSize: cellPadding[stored.cellSize] ? stored.cellSize : DEFAULT_ACCESSIBILITY_SETTINGS.cellSize,
            reducedMotion: Boolean(stored.reducedMotion)
        };
    } catch {
        return DEFAULT_ACCESSIBILITY_SETTINGS;
    }
};

export const applyAccessibilitySettings = (settings) => {
    const root = document.documentElement;
    const padding = cellPadding[settings.cellSize] ?? cellPadding.standard;
    root.style.fontSize = fontScale[settings.fontSize] ?? fontScale.normal;
    root.style.setProperty('--table-cell-padding-y', padding.desktop);
    root.style.setProperty('--table-cell-padding-y-mobile', padding.mobile);
    document.body.classList.toggle('accessibility-reduced-motion', settings.reducedMotion);

    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
        // Keep the current page settings active when browser storage is unavailable.
    }
};
