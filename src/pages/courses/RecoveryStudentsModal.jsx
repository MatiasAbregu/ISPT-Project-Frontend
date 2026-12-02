import React, { useEffect, useState } from 'react';
import EvaluationsCourse from '../../services/courses/EvaluationsCourse';
import toast from '../../utils/toast';
import '../../styles/pages/courses/RecoveryStudentsModal.css';

export const RecoveryStudentsModal = ({ evaluation, setModal }) => {
    const [students, setStudents] = useState([]);
    const [selectedIds, setSelectedIds] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        const load = async () => {
            try {
                const response = await EvaluationsCourse.getRecoveryStudents(evaluation.id);
                const rows = response.data?.object ?? [];
                setStudents(rows);
                setSelectedIds(rows.filter(item => item.selected).map(item => item.fileDivisionId));
            } catch (error) {
                toast.error(error.response?.data?.message ?? 'No se pudieron cargar los estudiantes del recuperatorio.');
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [evaluation.id]);

    const toggleStudent = (fileDivisionId) => {
        setSelectedIds(current => current.includes(fileDivisionId)
            ? current.filter(id => id !== fileDivisionId)
            : [...current, fileDivisionId]);
    };

    const save = async () => {
        setSaving(true);
        try {
            await EvaluationsCourse.saveRecoveryStudents(evaluation.id, selectedIds);
            toast.success('Estudiantes seleccionados para el recuperatorio.');
            setModal(false);
        } catch (error) {
            toast.error(error.response?.data?.message ?? 'No se pudo guardar la selección.');
        } finally {
            setSaving(false);
        }
    };

    return <article className="recoveryStudentsModal" role="dialog" aria-modal="true" aria-labelledby="recoveryStudentsTitle">
        <button type="button" className="material-symbols-outlined close" aria-label="Cerrar" onClick={() => setModal(false)}>cancel</button>
        <h4 id="recoveryStudentsTitle">Estudiantes para el recuperatorio {evaluation.number}</h4>
        <div className="recoveryStudentsContainer">
            <p>Seleccioná quiénes rendirán el recuperatorio. Si un estudiante no se presenta y queda sin nota, conserva la nota de esta instancia original.</p>
            {loading ? <p className="recoveryStudentsEmpty">Cargando estudiantes...</p> : students.length === 0
                ? <p className="recoveryStudentsEmpty">No hay estudiantes que necesiten recuperar esta instancia.</p>
                : <div className="recoveryStudentsList">
                    {students.map(student => <label className="recoveryStudentRow" key={student.fileDivisionId}>
                        <input type="checkbox" checked={selectedIds.includes(student.fileDivisionId)} onChange={() => toggleStudent(student.fileDivisionId)} />
                        <span className="recoveryStudentName">{student.fileCode} · {student.studentName}</span>
                        <span className="recoveryOriginalGrade">Nota original: {student.originalGrade ?? 'Sin nota'}</span>
                    </label>)}
                </div>}
            <div className="recoveryStudentsActions">
                <button type="button" className="add-button" onClick={() => setModal(false)}>Cancelar</button>
                <button type="button" className="add-button" onClick={save} disabled={loading || saving}>
                    <span className="material-symbols-outlined">save</span>{saving ? 'Guardando...' : 'Guardar selección'}
                </button>
            </div>
        </div>
    </article>;
};
