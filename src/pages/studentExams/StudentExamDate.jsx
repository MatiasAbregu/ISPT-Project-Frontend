import React, { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import '../../styles/pages/studentExams/StudentExamDate.css';
import { Sidebar } from '../../components/Sidebar';
import { Footer } from '../../components/Footer';
import { ExamCard } from '../../components/ExamCard';
import { PathInfo } from '../../components/PathInfo';
import FinalExamService from '../../services/exams/FinalExamService';
import toast from '../../utils/toast';

const formatDate = value => {
    const match = String(value ?? '').match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!match) return '—';
    const [, year, month, day] = match;
    const date = new Date(Number(year), Number(month) - 1, Number(day));
    return Number.isNaN(date.getTime()) ? '—' : new Intl.DateTimeFormat('es-AR').format(date);
};

const formatTime = value => String(value ?? '').slice(0, 5) || '—';

const getErrorMessage = (error, fallback) => error.response?.data?.message
    ?? error.response?.data?.Message
    ?? fallback;

export const StudentExamDate = () => {
    const { id: fileDivisionId } = useParams();
    const [exams, setExams] = useState([]);
    const [loading, setLoading] = useState(true);

    const loadOptions = useCallback(async () => {
        try {
            const response = await FinalExamService.getStudentOptions(fileDivisionId);
            setExams((response.data?.object ?? []).map(exam => {
                const studentCondition = exam.studentCondition ?? exam.StudentCondition;
                const normalizedCondition = String(studentCondition ?? '').replace(/\s/g, '').toLowerCase();
                return {
                    ...exam,
                    dateLabel: formatDate(exam.date ?? exam.Date),
                    timeLabel: formatTime(exam.time ?? exam.Time),
                    subjectName: exam.subjectName ?? exam.SubjectName,
                    studentCondition: normalizedCondition === 'sincursar' ? 'Libre' : studentCondition,
                    isRegistered: exam.isRegistered ?? exam.IsRegistered ?? false,
                    isRegistrationClosed: exam.isRegistrationClosed ?? exam.IsRegistrationClosed ?? false,
                    isBlockedByAnotherTurn: exam.isBlockedByAnotherTurn ?? exam.IsBlockedByAnotherTurn ?? false,
                    registrationBlockMessage: exam.registrationBlockMessage ?? exam.RegistrationBlockMessage,
                    registeredFileDivisionId: exam.registeredFileDivisionId ?? exam.RegisteredFileDivisionId,
                    tribunal: (exam.tribunal ?? exam.Tribunal ?? []).map(member => ({
                        position: member.position ?? member.Position,
                        fullName: member.fullName ?? member.FullName
                    }))
                };
            }));
        } catch (error) {
            toast.error(getErrorMessage(error, 'No se pudieron cargar las fechas de examen.'));
            setExams([]);
        } finally {
            setLoading(false);
        }
    }, [fileDivisionId]);

    useEffect(() => {
        document.title = 'ISPT - Fechas de exámenes';
        loadOptions();
    }, [loadOptions]);

    const register = async examId => {
        try {
            const response = await FinalExamService.registerStudent(examId, fileDivisionId);
            toast.success(response.data?.message ?? 'Inscripción realizada con éxito.');
            await loadOptions();
        } catch (error) {
            toast.error(getErrorMessage(error, 'No se pudo realizar la inscripción.'));
            await loadOptions();
        }
    };

    const cancel = async (examId, registrationFileDivisionId) => {
        try {
            const response = await FinalExamService.cancelStudentRegistration(examId, registrationFileDivisionId ?? fileDivisionId);
            toast.success(response.data?.message ?? 'Inscripción cancelada.');
            await loadOptions();
        } catch (error) {
            toast.error(getErrorMessage(error, 'No se pudo cancelar la inscripción.'));
        }
    };

    return (
        <article className="studentExamDatePage">
            <Sidebar />
            <div className="studentExamDatePageContainer">
                <PathInfo />
                <h2>Seleccione una fecha para inscribirse</h2>
                <div className="mainContent">
                    {loading
                        ? <p>Cargando fechas de examen...</p>
                        : exams.length > 0
                            ? exams.map(exam => <ExamCard
                                key={exam.id ?? exam.Id}
                                exam={{ ...exam, id: exam.id ?? exam.Id }}
                                onRegister={register}
                                onCancel={cancel}
                                onBlockedClick={blockedExam => toast.error(blockedExam.registrationBlockMessage || 'Debés cancelar tu turno actual para poder inscribirte a otro turno.')}
                            />)
                            : <p>No hay fechas disponibles para este espacio curricular.</p>}
                </div>
                <Footer />
            </div>
        </article>
    );
};
