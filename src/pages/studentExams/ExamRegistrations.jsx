import React, { useEffect, useState } from 'react';
import { InputControl } from '../../components/InputControl';
import { Table } from '../../components/Table';
import { Footer } from '../../components/Footer';
import { Sidebar } from '../../components/Sidebar';
import '../../styles/pages/studentExams/ExamRegistrations.css';
import { useNavigate } from 'react-router-dom';
import StudentService from '../../services/students/StudentService';
import FinalExamService from '../../services/exams/FinalExamService';
import toast from '../../utils/toast';

const subjectStatusLabels = {
    SinCursar: 'Sin cursar',
    Regular: 'Regular',
    Aprobado: 'Aprobado',
    Libre: 'Libre',
    Recursando: 'Recursando',
    Promocional: 'Promocional'
};

const getExamDateTime = exam => {
    const date = String(exam.date ?? exam.Date ?? '').slice(0, 10);
    const time = String(exam.time ?? exam.Time ?? '00:00:00');
    const [year, month, day] = date.split('-').map(Number);
    const [hour = 0, minute = 0, second = 0] = time.split(':').map(Number);
    if (![year, month, day].every(Number.isFinite)) return null;
    return new Date(year, month - 1, day, hour, minute, second);
};

const formatRegisteredTurn = (date, time) => {
    if (!date) return '';
    const dateTime = getExamDateTime({ date, time });
    if (!dateTime) return '';
    const dateLabel = new Intl.DateTimeFormat('es-AR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    }).format(dateTime);
    const timeLabel = new Intl.DateTimeFormat('es-AR', {
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23'
    }).format(dateTime);
    return `Fecha: ${dateLabel} - Hora: ${timeLabel}`;
};

export const ExamRegistrations = () => {
    const navigate = useNavigate();
    const [subjects, setSubjects] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        document.title = 'ISPT - Inscripciones a Exámenes';
        const loadSubjects = async () => {
            try {
                const [subjectsResponse, examsResponse] = await Promise.all([
                    StudentService.getMySubjects(),
                    FinalExamService.getAll()
                ]);
                const rows = subjectsResponse.data?.object ?? [];
                const allExams = examsResponse.data?.object ?? [];
                const now = new Date();
                setSubjects(rows.map(row => {
                    const status = row.status ?? row.Status ?? '';
                    const fileDivisionId = row.fileDivisionId ?? row.FileDivisionId;
                    const subjectId = row.subjectId ?? row.SubjectId;
                    const isRegistered = row.hasFinalExamRegistration ?? row.HasFinalExamRegistration ?? false;
                    const lastFinalExam = row.lastFinalExam ?? row.LastFinalExam;
                    const lastExamResult = lastFinalExam?.result ?? lastFinalExam?.Result;
                    const hasRendered = Boolean(lastFinalExam)
                        && !['Por rendir', 'Pendiente'].includes(lastExamResult);
                    const registeredTurn = formatRegisteredTurn(
                        row.registeredFinalExamDate ?? row.RegisteredFinalExamDate,
                        row.registeredFinalExamTime ?? row.RegisteredFinalExamTime
                    );
                    const hasAvailableDates = allExams.some(exam =>
                        Number(exam.subjectId ?? exam.SubjectId) === Number(subjectId)
                        && (getExamDateTime(exam)?.getTime() ?? 0) > now.getTime());

                    return {
                        fileDivisionId,
                        espacioCurricular: row.subject ?? row.Subject ?? '—',
                        estadoEstudiante: (subjectStatusLabels[status] ?? status) || 'Sin datos',
                        estadoInscripcion: hasRendered
                            ? <span className="alreadyTaken">Ya has rendido</span>
                            : isRegistered
                            ? <span className="registered">Inscripto{registeredTurn ? ` - ${registeredTurn}` : ''}</span>
                            : hasAvailableDates
                                ? <span className="available">Disponible</span>
                                : <span className="closed">No hay fechas disponibles</span>,
                        opciones: <div className="optionsContainer">
                            <span
                                className={`material-symbols-outlined option ${!hasRendered && (hasAvailableDates || isRegistered) ? 'tableBtnLightGreen' : ''}`}
                                title={hasRendered ? 'Ya has rendido este espacio curricular' : isRegistered ? 'Ver o cancelar inscripción' : hasAvailableDates ? 'Ver fechas disponibles' : 'No hay fechas disponibles'}
                                onClick={!hasRendered && (hasAvailableDates || isRegistered) ? () => navigate(`/inscripciones-examenes/${fileDivisionId}/fechas`) : undefined}
                            >
                                {hasRendered || !(hasAvailableDates || isRegistered) ? 'lock' : isRegistered ? 'event_available' : 'add'}
                            </span>
                        </div>
                    };
                }));
            } catch (error) {
                toast.error(error.response?.data?.message ?? 'No se pudieron cargar los espacios curriculares del estudiante.');
                setSubjects([]);
            } finally {
                setLoading(false);
            }
        };
        loadSubjects();
    }, [navigate]);

    return (
        <article className="examRegistrationsPage">
            <Sidebar />
            <div className="examRegistrationsPageContainer">
                <div className="controls">
                    <InputControl icon="search" type="search" />
                </div>
                {loading ? <p className="emptyInscriptionRequests">Cargando espacios curriculares...</p> :
                    <Table
                        columns={[
                            { name: 'Espacio curricular', width: 220 },
                            { name: 'Estado del estudiante', width: 180 },
                            { name: 'Estado de inscripción', width: 220 },
                            { name: 'Opciones', width: 100 }
                        ]}
                        data={subjects}
                        showId={false}
                        hiddenColumns={['fileDivisionId']}
                    />}
                <Footer />
            </div>
        </article>
    );
};
