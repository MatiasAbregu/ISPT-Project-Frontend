import React, { useContext, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Sidebar } from '../../components/Sidebar';
import { Footer } from '../../components/Footer';
import { PathInfo } from '../../components/PathInfo';
import { InputControl } from '../../components/InputControl';
import { Table } from '../../components/Table';
import { UserContext } from '../../context/UserProvider';
import IEFIService from '../../services/exams/IEFIService';
import toast from '../../utils/toast';
import { IEFIRegistrationModal } from './IEFIRegistrationModal';
import '../../styles/pages/exams/ExamDates.css';
import '../../styles/pages/exams/IEFIDivision.css';

export const IEFIDivision = () => {
    const params = useParams();
    const divisionId = params.id ?? params.idSection;
    const { user } = useContext(UserContext);
    const [students, setStudents] = useState([]);
    const [gradeDrafts, setGradeDrafts] = useState({});
    const [isFinalized, setIsFinalized] = useState(false);
    const [savingGrades, setSavingGrades] = useState(false);
    const [registrationModalOpen, setRegistrationModalOpen] = useState(false);
    const [recordBook, setRecordBook] = useState(null);
    const [pageNumber, setPageNumber] = useState(null);
    const isTeacher = user?.roles?.includes('Docente');

    const loadStudents = async () => {
        try {
            const response = await IEFIService.getDivisionStudents(divisionId);
            const rows = response.data?.object ?? [];
            setStudents(rows);
            setIsFinalized(rows.some(student => student.isFinalized ?? student.IsFinalized ?? false));
            setRecordBook(rows.find(student => student.recordBook != null || student.RecordBook != null)?.recordBook
                ?? rows.find(student => student.recordBook != null || student.RecordBook != null)?.RecordBook ?? null);
            setPageNumber(rows.find(student => student.pageNumber != null || student.PageNumber != null)?.pageNumber
                ?? rows.find(student => student.pageNumber != null || student.PageNumber != null)?.PageNumber ?? null);
            setGradeDrafts(Object.fromEntries(rows.filter(student => student.registered).map(student => [student.fileDivisionId, student.grade == null ? (student.gradeState === 'NoAsistio' ? 'X' : '') : String(student.grade)])));
        } catch (error) {
            toast.error(error.response?.data?.message ?? 'No se pudo cargar el IEFI.');
        }
    };

    useEffect(() => { document.title = 'ISPT - IEFI'; loadStudents(); }, [divisionId]);

    const updateGrade = (student, value) => {
        const normalized = value.trim();
        if (normalized !== '' && !/^(?:[1-9]|10)$/.test(normalized)) return;
        setGradeDrafts(current => ({ ...current, [student.fileDivisionId]: normalized }));
    };

    const markAbsent = (student) => {
        setGradeDrafts(current => ({ ...current, [student.fileDivisionId]: 'X' }));
    };

    const saveRegistration = async (nextRecordBook, nextPageNumber) => {
        if (isFinalized) {
            setSavingGrades(true);
            try {
                await IEFIService.updateRegistrationData(divisionId, {
                    recordBook: nextRecordBook,
                    pageNumber: nextPageNumber,
                    grades: []
                });
                toast.success('Libro y folio de la IEFI actualizados.');
                setRegistrationModalOpen(false);
                await loadStudents();
            } catch (error) {
                toast.error(error.response?.data?.message ?? 'No se pudieron actualizar el libro y el folio.');
            } finally {
                setSavingGrades(false);
            }
            return;
        }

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

        if (allGrades.some(({ value }) => value === '')) {
            toast.error('Completá la nota o marcá la ausencia de cada estudiante antes de guardar la IEFI.');
            return;
        }
        setSavingGrades(true);
        try {
            await IEFIService.saveGrades(divisionId, {
                recordBook: nextRecordBook,
                pageNumber: nextPageNumber,
                grades: allGrades.map(({ student, grade }) => ({ fileDivisionId: student.fileDivisionId, grade }))
            });
            toast.success('IEFI registrada. Las notas quedaron bloqueadas; podés actualizar el libro y el folio.');
            setRegistrationModalOpen(false);
            await loadStudents();
        } catch (error) {
            toast.error(error.response?.data?.message ?? 'No se pudieron guardar las notas.');
        } finally {
            setSavingGrades(false);
        }
    };

    const registeredStudents = students.filter(student => student.registered);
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
        {registrationModalOpen && <div className="modalBackground">
            <IEFIRegistrationModal
                recordBook={recordBook}
                pageNumber={pageNumber}
                notesLocked={isFinalized}
                onClose={() => setRegistrationModalOpen(false)}
                onSave={saveRegistration}
                saving={savingGrades}
            />
        </div>}
        {isTeacher && <div className="controls">
            <InputControl icon="search" type="search" />
            <div className="iefiControlsActions">
                <button type="button" className="add-button iefiSaveGradesButton"
                    onClick={() => setRegistrationModalOpen(true)} disabled={savingGrades || registeredStudents.length === 0}>
                    <span className="material-symbols-outlined">app_registration</span>Registrar IEFI
                </button>
            </div>
        </div>}
        {isTeacher && isFinalized && <div className="iefiFinalizedNotice" role="status">
            <span className="material-symbols-outlined iefiInfoIcon" aria-hidden="true">info</span>
            <span>Las notas de la IEFI ya están registradas y bloqueadas. Podés actualizar el libro y el folio desde "Registrar IEFI".</span>
        </div>}
        <Table
            columns={[{ name: 'Legajo', width: 140 }, { name: 'Alumno', width: 280 }, { name: 'Estado', width: 150 }, { name: 'Nota', width: 120 }]}
            options={isTeacher && !isFinalized ? [{
                value: 'absent',
                title: 'Marcar ausencia',
                onclick: markAbsent
            }] : undefined}
            data={tableData}
            showId={false}
            hiddenColumns={['fileDivisionId']}
            renderCell={(row, key) => {
                if (key === 'nota') return isTeacher && !isFinalized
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
        <Footer /></div></article>;
};
