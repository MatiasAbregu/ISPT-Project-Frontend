import React, { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { InputControl } from '../../components/InputControl';
import { Table } from '../../components/Table';
import { Footer } from '../../components/Footer';
import { Sidebar } from '../../components/Sidebar';
import { PathInfo } from '../../components/PathInfo';
import FinalExamService from '../../services/exams/FinalExamService';
import toast from '../../utils/toast';
import '../../styles/pages/exams/ExamGrades.css';

export const ExamGrades = () => {
    const { id: finalExamId } = useParams();
    const [data, setData] = useState([]);
    const [gradeDrafts, setGradeDrafts] = useState({});
    const [isTitular, setIsTitular] = useState(false);
    const [saving, setSaving] = useState(false);
    const [loading, setLoading] = useState(true);

    const loadRegisteredStudents = useCallback(async () => {
        try {
            const response = await FinalExamService.getRegisteredStudents(finalExamId);
            const rows = response.data?.object ?? [];
            setIsTitular(rows.some(row => row.canEditGrade ?? row.CanEditGrade));
            const mappedRows = rows.map(row => ({
                fileDivisionId: row.fileDivisionId ?? row.FileDivisionId,
                legajo: row.fileCode ?? row.FileCode ?? '—',
                alumno: row.studentName ?? row.StudentName ?? '—',
                condicion: row.condition ?? row.Condition ?? '—',
                notaFinal: row.grade ?? row.Grade ?? null,
                resultado: row.result ?? row.Result ?? 'Por rendir'
            }));
            setData(mappedRows);
            setGradeDrafts(Object.fromEntries(mappedRows.map(row => [
                row.fileDivisionId,
                row.resultado === 'Ausente' ? 'X' : row.notaFinal == null ? '' : String(row.notaFinal)
            ])));
        } catch (error) {
            toast.error(error.response?.data?.message ?? 'No se pudieron cargar los estudiantes inscriptos a la mesa.');
            setData([]);
        } finally {
            setLoading(false);
        }
    }, [finalExamId]);

    const updateGrade = (row, value) => {
        const normalized = value.trim();
        if (normalized !== '' && !/^(?:[1-9]|10)$/.test(normalized)) return;
        setGradeDrafts(current => ({ ...current, [row.fileDivisionId]: normalized }));
    };

    const markAbsent = row => {
        setGradeDrafts(current => ({ ...current, [row.fileDivisionId]: 'X' }));
    };

    const saveGrades = async () => {
        const changes = data.map(row => ({
            row,
            value: (gradeDrafts[row.fileDivisionId] ?? '').trim().toUpperCase(),
            savedValue: row.resultado === 'Ausente' ? 'X' : row.notaFinal == null ? '' : String(row.notaFinal)
        })).filter(item => item.value !== item.savedValue);

        if (changes.some(item => item.value === '')) {
            toast.error('Para registrar una ausencia, seleccioná el botón X de esa fila.');
            return;
        }
        if (changes.length === 0) {
            toast.error('No hay cambios para guardar.');
            return;
        }

        setSaving(true);
        try {
            for (const { row, value } of changes) {
                await FinalExamService.saveStudentGrade(finalExamId, row.fileDivisionId, value === 'X' ? null : Number(value));
            }
            toast.success('Notas de la mesa guardadas correctamente.');
            await loadRegisteredStudents();
        } catch (error) {
            toast.error(error.response?.data?.message ?? 'No se pudieron guardar las notas de la mesa.');
        } finally {
            setSaving(false);
        }
    };

    const tableData = data.map(row => {
        const value = (gradeDrafts[row.fileDivisionId] ?? '').trim().toUpperCase();
        const result = value === 'X'
            ? 'Ausente'
            : value !== ''
                ? Number(value) >= 4 ? 'Aprobado' : 'Desaprobado'
                : row.resultado;
        return { ...row, notaFinal: value, resultado: result };
    });

    useEffect(() => {
        document.title = 'ISPT - Estudiantes de la mesa de examen';
        loadRegisteredStudents();
    }, [loadRegisteredStudents]);

    return (
        <article className="examGradesPage">
            <Sidebar />
            <div className="examGradesPageContainer">
                <PathInfo />
                <div className="controls">
                    <InputControl icon="search" type="search" />
                    {isTitular && <button type="button" className="add-button" onClick={saveGrades} disabled={saving || loading}>
                        <span className="material-symbols-outlined">save</span>{saving ? 'Guardando...' : 'Guardar cambios'}
                    </button>}
                </div>
                {loading
                    ? <p>Cargando estudiantes inscriptos...</p>
                    : <Table
                        columns={[
                            { name: 'Legajo', width: 160 },
                            { name: 'Alumno', width: 220 },
                            { name: 'Condición', width: 160 },
                            { name: 'Nota Final', width: 160 },
                            { name: 'Condición Final', width: 160 }
                        ]}
                        options={isTitular ? [{ value: 'absent', title: 'Marcar que no asistió', onclick: markAbsent }] : undefined}
                        data={tableData}
                        showId={false}
                        hiddenColumns={['fileDivisionId']}
                        renderCell={(row, key) => {
                            if (key === 'notaFinal') return isTitular
                                ? <input className="finalExamGradeInput" type="text" inputMode="numeric" pattern="[0-9]*" maxLength={2}
                                    aria-label={`Nota final de ${row.alumno}`} placeholder=" " value={row.notaFinal === 'X' ? '' : row.notaFinal}
                                    onChange={event => updateGrade(row, event.target.value)} />
                                : row.notaFinal === '' || row.notaFinal === 'X' ? '—' : row.notaFinal;
                            if (key === 'resultado') {
                                const statusClass = row.resultado === 'Aprobado'
                                    ? 'approved'
                                    : row.resultado === 'Por rendir' || row.resultado === 'Pendiente'
                                        ? 'pending'
                                        : 'notApproved';
                                return <span className={`finalExamResult finalExamResult-${statusClass}`}>{row.resultado}</span>;
                            }
                            return undefined;
                        }}
                    />}
                <Footer />
            </div>
        </article>
    );
};
