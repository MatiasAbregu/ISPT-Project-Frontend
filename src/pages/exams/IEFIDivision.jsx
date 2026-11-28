import React, { useContext, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Sidebar } from '../../components/Sidebar';
import { Footer } from '../../components/Footer';
import { PathInfo } from '../../components/PathInfo';
import { InputControl } from '../../components/InputControl';
import { Table } from '../../components/Table';
import { UserContext } from '../../context/UserProvider';
import IEFIService from '../../services/exams/IEFIService';
import { ComboControl } from '../../components/ComboControl';
import toast from '../../utils/toast';
import '../../styles/pages/exams/ExamDates.css';
import '../../styles/pages/exams/IEFIDivision.css';

export const IEFIDivision = () => {
    const params = useParams();
    const divisionId = params.id ?? params.idSection;
    const { user } = useContext(UserContext);
    const [students, setStudents] = useState([]);
    const [gradeDrafts, setGradeDrafts] = useState({});
    const [selectedStudentId, setSelectedStudentId] = useState('');
    const [isAddStudentModalOpen, setIsAddStudentModalOpen] = useState(false);
    const [savingGrades, setSavingGrades] = useState(false);
    const isTeacher = user?.roles?.includes('Docente');

    const loadStudents = async () => {
        try {
            const response = await IEFIService.getDivisionStudents(divisionId);
            const rows = response.data?.object ?? [];
            setStudents(rows);
            setGradeDrafts(Object.fromEntries(rows.filter(student => student.registered).map(student => [student.fileDivisionId, student.grade == null ? (student.gradeState === 'NoAsistio' ? 'X' : '') : String(student.grade)])));
        } catch (error) {
            toast.error(error.response?.data?.message ?? 'No se pudo cargar el IEFI.');
        }
    };

    useEffect(() => { document.title = 'ISPT - IEFI'; loadStudents(); }, [divisionId]);

    const register = async (student) => {
        try {
            await IEFIService.registerStudent(divisionId, student.fileDivisionId);
            toast.success('Estudiante agregado al IEFI.');
            setSelectedStudentId('');
            setIsAddStudentModalOpen(false);
            await loadStudents();
        } catch (error) { toast.error(error.response?.data?.message ?? 'No se pudo agregar al estudiante.'); }
    };

    const updateGrade = (student, value) => {
        const normalized = value.trim();
        if (normalized !== '' && !/^(?:[1-9]|10)$/.test(normalized)) return;
        setGradeDrafts(current => ({ ...current, [student.fileDivisionId]: normalized }));
    };

    const markAbsent = (student) => {
        setGradeDrafts(current => ({ ...current, [student.fileDivisionId]: 'X' }));
    };

    const saveGrades = async () => {
        const allGrades = registeredStudents.map(student => {
            const value = (gradeDrafts[student.fileDivisionId] ?? '').trim().toUpperCase();
            const grade = value === 'X' || value === '' ? null : Number(value);
            return { student, value, grade };
        });
        const invalidGrade = allGrades.find(({ grade }) => grade !== null
            && (!Number.isInteger(grade) || grade < 1 || grade > 10));
        if (invalidGrade) {
            toast.error(`La nota de ${invalidGrade.student.firstName} debe ser de 1 a 10 o X si no asistió.`);
            return;
        }

        const changes = allGrades.filter(({ student, value }) => {
            const savedValue = student.gradeState === 'NoAsistio'
                ? 'X'
                : student.grade == null ? '' : String(student.grade);
            return value !== savedValue;
        });
        if (changes.some(({ value }) => value === '')) {
            toast.error('Para registrar una ausencia, seleccioná el botón X de esa fila.');
            return;
        }
        if (changes.length === 0) {
            toast.error('No hay cambios para guardar.');
            return;
        }

        setSavingGrades(true);
        try {
            for (const { student, grade } of changes) {
                await IEFIService.saveGrade(divisionId, student.fileDivisionId, grade);
            }
            toast.success('Notas guardadas correctamente.');
            await loadStudents();
        } catch (error) {
            toast.error(error.response?.data?.message ?? 'No se pudieron guardar las notas.');
        } finally {
            setSavingGrades(false);
        }
    };

    const registeredStudents = students.filter(student => student.registered);
    const candidates = students.filter(student => !student.registered && student.eligible);
    const tableData = registeredStudents.map(student => ({
        fileDivisionId: student.fileDivisionId,
        legajo: student.fileCode,
        alumno: `${student.lastName}, ${student.firstName}`,
        estado: (() => {
            const value = (gradeDrafts[student.fileDivisionId] ?? '').trim().toUpperCase();
            if (value === 'X') return 'No asistió';
            if (value !== '') return Number(value) >= 7 ? 'Aprobado' : 'Desaprobado';
            if (student.gradeState === 'NoAsistio') return 'No asistió';
            if (student.grade != null) return student.grade >= 7 ? 'Aprobado' : 'Desaprobado';
            return 'Pendiente';
        })(),
        nota: gradeDrafts[student.fileDivisionId] ?? ''
    }));

    return <article className="examDatesPage"><Sidebar /><div className="examDatesPageContainer">
        <PathInfo />
        {(isTeacher || candidates.length > 0) && <div className="controls">
            <InputControl icon="search" type="search" />
            <div className="iefiControlsActions">
                {isTeacher && <button type="button" className="add-button iefiAddStudentButton"
                    onClick={() => { setSelectedStudentId(''); setIsAddStudentModalOpen(true); }}>
                    <span className="material-symbols-outlined">person_add</span>Añadir estudiante
                </button>}
                {isTeacher && <button type="button" className="add-button iefiSaveGradesButton"
                    onClick={saveGrades} disabled={savingGrades || registeredStudents.length === 0}>
                    <span className="material-symbols-outlined">save</span>{savingGrades ? 'Guardando...' : 'Guardar cambios'}
                </button>}
            </div>
        </div>}
        <Table
            columns={[{ name: 'Legajo', width: 140 }, { name: 'Alumno', width: 280 }, { name: 'Estado', width: 150 }, { name: 'Nota', width: 120 }]}
            options={isTeacher ? [{
                value: 'absent',
                title: 'Marcar ausencia',
                onclick: markAbsent
            }] : undefined}
            data={tableData}
            showId={false}
            hiddenColumns={['fileDivisionId']}
            renderCell={(row, key) => {
                if (key === 'nota') return isTeacher
                    ? <input className="iefiGradeInput" type="text" inputMode="numeric" pattern="[0-9]*" maxLength={2}
                        aria-label={`Nota de ${row.alumno}`} placeholder=" " value={row.nota === 'X' ? '' : row.nota}
                        onChange={event => updateGrade(row, event.target.value)} />
                    : row.nota || '—'
                if (key === 'estado') {
                    const statusClass = row.estado === 'Aprobado'
                        ? 'approved'
                        : row.estado === 'Pendiente' ? 'pending' : 'notApproved';
                    return <span className={`iefiGradeStatus iefiGradeStatus-${statusClass}`}>{row.estado}</span>;
                }
                return undefined;
            }}
        />
        {isAddStudentModalOpen && <div className="modalBackground" onMouseDown={event => event.target === event.currentTarget && setIsAddStudentModalOpen(false)}>
            <article className="iefiAddStudentModal" role="dialog" aria-modal="true" aria-labelledby="iefiAddStudentTitle" onMouseDown={event => event.stopPropagation()}>
                <button type="button" className="material-symbols-outlined close" aria-label="Cerrar" onClick={() => setIsAddStudentModalOpen(false)}>cancel</button>
                <h4 id="iefiAddStudentTitle">Añadir estudiante al IEFI</h4>
                <div className="iefiAddStudentFormContainer">
                    <form onSubmit={event => {
                        event.preventDefault();
                        const student = candidates.find(item => String(item.fileDivisionId) === String(selectedStudentId));
                        if (student) register(student);
                    }}>
                        {candidates.length > 0 ? <ComboControl
                            icon="person"
                            className="iefiAddStudentCombo"
                            labelOutside
                            options={candidates.map(student => ({
                                key: student.fileDivisionId,
                                value: `${student.lastName}, ${student.firstName} · Legajo ${student.fileCode}`
                            }))}
                            value={selectedStudentId || undefined}
                            setOption={setSelectedStudentId}
                            returnKey
                        >
                            Seleccioná un estudiante
                        </ComboControl> : <p className="iefiNoCandidates">No hay otros estudiantes regulares admitidos en esta división para añadir.</p>}
                        <div className="iefiAddStudentActions">
                            <button type="button" className="add-button iefiCancelButton" onClick={() => setIsAddStudentModalOpen(false)}>Cancelar</button>
                            <button type="submit" className="add-button" disabled={!selectedStudentId || candidates.length === 0}>
                                <span className="material-symbols-outlined">person_add</span>Añadir al IEFI
                            </button>
                        </div>
                    </form>
                </div>
            </article>
        </div>}
        <Footer /></div></article>;
};
