import React, { useState } from 'react';
import '../../styles/pages/students-in-danger/ChangeStatusModal.css';
import { ComboControl } from '../../components/ComboControl';
import StudentService from '../../services/students/StudentService';
import toast from '../../utils/toast';

const statusOptions = [
    { key: 'PorAvisar', value: 'Por avisar' },
    { key: 'Avisado', value: 'Avisado' },
    { key: 'Justificado', value: 'Justificado' }
];

const statusKeys = {
    'Por avisar': 'PorAvisar',
    PorAvisar: 'PorAvisar',
    Avisado: 'Avisado',
    Justificado: 'Justificado'
};

export const ChangeStatusModal = ({ setModal, fileDivisionId, fileCurriculumId, status, causes, onSaved }) => {
    const [selectedStatus, setSelectedStatus] = useState(statusKeys[status] ?? 'PorAvisar');
    const [saving, setSaving] = useState(false);

    const saveStatus = async event => {
        event.preventDefault();
        if ((!fileDivisionId && !fileCurriculumId)
            || (fileDivisionId && fileCurriculumId)
            || !statusOptions.some(option => option.key === selectedStatus)) {
            toast.error('Selecciona un estado válido para el seguimiento.');
            return;
        }

        setSaving(true);
        try {
            const response = await StudentService.updateStudentRiskStatus(fileDivisionId, fileCurriculumId, selectedStatus);
            toast.success(response.data?.object || response.data?.message || 'Estado actualizado.');
            setModal(false);
            await onSaved?.();
        } catch (error) {
            toast.error(error.response?.data?.message || 'No se pudo guardar el estado del estudiante.');
        } finally {
            setSaving(false);
        }
    };

    return (
        <article className="changeStatusModal" role="dialog" aria-modal="true" aria-labelledby="changeRiskStatusTitle">
            <span className="material-symbols-outlined close" role="button" tabIndex={0} aria-label="Cerrar"
                onClick={() => setModal(false)}
                onKeyDown={event => (event.key === 'Enter' || event.key === ' ') && setModal(false)}>
                cancel
            </span>
            <h4 id="changeRiskStatusTitle">Cambiar estado del estudiante en riesgo</h4>
            <div className="changeStatusFormContainer">
                <form onSubmit={saveStatus}>
                    <div className="changeStatusSummary">
                        <p><strong>Causa/s:</strong> {causes || 'Sin indicadores de riesgo detectados'}</p>
                        <p><strong>Estado actual:</strong> {status || 'Por avisar'}</p>
                    </div>
                    <ComboControl
                        icon="person_check"
                        className="changeStatusCombo"
                        labelOutside
                        options={statusOptions}
                        value={selectedStatus}
                        setOption={setSelectedStatus}
                        returnKey
                        labelPlacement="informative"
                        placeholderText="Selecciona el estado"
                    >
                        Nuevo estado del estudiante *
                    </ComboControl>
                    <button type="submit" className="add-button" disabled={saving}>
                        <span className="material-symbols-outlined">save</span>
                        {saving ? 'Guardando...' : 'Guardar estado'}
                    </button>
                </form>
            </div>
        </article>
    );
};
