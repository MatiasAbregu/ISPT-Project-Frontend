import React, { useState } from 'react';
import { DateControl } from '../../components/DateControl';
import StudentService from '../../services/students/StudentService';
import toast from '../../utils/toast';
import '../../styles/pages/students/ExtendRegularityModal.css';

const parseLocalDate = value => {
    if (!value) return null;
    const [year, month, day] = String(value).slice(0, 10).split('-').map(Number);
    if (![year, month, day].every(Number.isFinite)) return null;
    const date = new Date(year, month - 1, day);
    return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day ? date : null;
};

const toLocalDateTime = date => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}T12:00:00`;
};

const formatDate = value => {
    const date = parseLocalDate(value);
    return date ? new Intl.DateTimeFormat('es-AR').format(date) : '—';
};

export const ExtendRegularityModal = ({ setModal, fileDivisionId, subject, expirationDate, onSaved }) => {
    const [newExpirationDate, setNewExpirationDate] = useState(() => parseLocalDate(expirationDate));
    const [saving, setSaving] = useState(false);

    const setDateValue = (_field, value) => setNewExpirationDate(value);
    const getDateValue = () => newExpirationDate;

    const submit = async event => {
        event.preventDefault();
        if (!(newExpirationDate instanceof Date) || Number.isNaN(newExpirationDate.getTime())) {
            toast.error('Seleccioná una fecha válida para extender la regularidad.');
            return;
        }
        const currentExpiration = parseLocalDate(expirationDate);
        if (newExpirationDate <= new Date(new Date().setHours(0, 0, 0, 0))
            || (currentExpiration && newExpirationDate <= currentExpiration)) {
            toast.error('La nueva fecha debe ser posterior al vencimiento vigente y a la fecha de hoy.');
            return;
        }

        setSaving(true);
        try {
            const response = await StudentService.extendRegularity(fileDivisionId, toLocalDateTime(newExpirationDate));
            toast.success(response.data?.object || response.data?.message || 'Regularidad extendida.');
            setModal(false);
            await onSaved?.();
        } catch (error) {
            toast.error(error.response?.data?.message || 'No se pudo extender la regularidad.');
        } finally {
            setSaving(false);
        }
    };

    return (
        <article className="extendRegularityModal" role="dialog" aria-modal="true" aria-labelledby="extendRegularityTitle">
            <span className="material-symbols-outlined close" role="button" tabIndex={0} aria-label="Cerrar" onClick={() => setModal(false)}
                onKeyDown={event => (event.key === 'Enter' || event.key === ' ') && setModal(false)}>
                cancel
            </span>
            <h4 id="extendRegularityTitle">Extender regularidad</h4>
            <div className="extendRegularityFormContainer">
                <form onSubmit={submit}>
                    <div className="extendRegularitySummary">
                        <p><strong>Espacio curricular:</strong> {subject}</p>
                        <p><strong>Vencimiento actual:</strong> {formatDate(expirationDate)}</p>
                    </div>
                    <DateControl icon="event_repeat" setValue={setDateValue} getValues={getDateValue}
                        data="newExpirationDate" value={newExpirationDate}>
                        Nuevo vencimiento de regularidad
                    </DateControl>
                    <div className="extendRegularityButtons">
                        <button type="submit" className="add-button" disabled={saving}>
                            <span className="material-symbols-outlined">save</span>
                            {saving ? 'Guardando...' : 'Guardar cambios'}
                        </button>
                    </div>
                </form>
            </div>
        </article>
    );
};
