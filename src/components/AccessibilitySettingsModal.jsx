import React from 'react';
import { ComboControl } from './ComboControl';
import { InputControl } from './InputControl';
import '../styles/components/AccessibilitySettingsModal.css';

export const AccessibilitySettingsModal = ({ settings, onChange, onClose }) => {
    const update = (key, value) => onChange(previous => ({ ...previous, [key]: value }));

    return (
        <section
            className="accessibilitySettingsModal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="accessibilitySettingsTitle"
            onMouseDown={(event) => event.stopPropagation()}
        >
            <button type="button" className="material-symbols-outlined close accessibilitySettingsClose" onClick={onClose} aria-label="Cerrar configuración">
                cancel
            </button>
            <h2 id="accessibilitySettingsTitle">Configuración de accesibilidad</h2>

            <div className="accessibilitySettingField">
                <ComboControl
                    icon="format_size"
                    options={[{ key: 'normal', value: 'Normal' }, { key: 'large', value: 'Grande' }, { key: 'larger', value: 'Muy grande' }]}
                    returnKey
                    value={settings.fontSize}
                    setValue={(_, value) => update('fontSize', value)}
                    data="fontSize"
                >
                    Tamaño de fuente
                </ComboControl>
            </div>

            <div className="accessibilitySettingField">
                <ComboControl
                    icon="table_rows"
                    options={[{ key: 'compact', value: 'Compacto' }, { key: 'standard', value: 'Normal' }, { key: 'comfortable', value: 'Amplio' }]}
                    returnKey
                    value={settings.cellSize}
                    setValue={(_, value) => update('cellSize', value)}
                    data="cellSize"
                >
                    Tamaño de las celdas de tablas
                </ComboControl>
            </div>

            <InputControl
                type="checkbox"
                typeCheckbox={2}
                checked={settings.reducedMotion}
                onclick={(checked) => update('reducedMotion', checked)}
            >
                Reducir animaciones y transiciones
            </InputControl>

            <div className="accessibilitySettingsActions">
                <button type="button" className="accessibilitySettingsReset cancel-button" onClick={() => onChange({ fontSize: 'normal', cellSize: 'standard', reducedMotion: false })}>
                    Restablecer
                </button>
                <button type="button" className="accessibilitySettingsDone add-button" onClick={onClose}>Listo</button>
            </div>
        </section>
    );
};
