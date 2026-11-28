import React from 'react';
import '../../styles/pages/studentSubjects/StudentExamModal.css';

const formatDate = value => {
    if (!value) return '—';
    const match = String(value).match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!match) return '—';
    const [, year, month, day] = match;
    return new Intl.DateTimeFormat('es-AR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    }).format(new Date(Number(year), Number(month) - 1, Number(day)));
};

const formatTime = value => String(value ?? '').slice(0, 5) || '—';

export const StudentExamModal = ({ setModal, exam }) => {
    const result = exam?.result ?? exam?.Result ?? '';
    const statusClass = {
        Aprobado: 'aprobado',
        Desaprobado: 'desaprobado',
        Ausente: 'ausente',
        'Por rendir': 'pendiente'
    }[result] ?? 'pendiente';
    const tribunal = exam?.tribunal ?? exam?.Tribunal ?? [];

    return (
        <article className="studentExamModal" role="dialog" aria-modal="true" aria-labelledby="studentExamModalTitle">
            <button type="button" className="material-symbols-outlined close" aria-label="Cerrar" onClick={() => setModal(false)}>
                cancel
            </button>
            <h4 id="studentExamModalTitle">Última mesa de examen</h4>
            <div className="examCard">
                <div className="examCardContainer">
                    {exam ? (
                        <>
                            <div className={`status ${statusClass}`}>
                                <span>{result || 'Por rendir'}</span>
                                <span>Nota: {exam.grade ?? exam.Grade ?? '—'}</span>
                            </div>
                            <div className="examInfo">
                                <div>
                                    <span className="label">Espacio curricular:</span>
                                    <span>{exam.subjectName ?? exam.SubjectName ?? '—'}</span>
                                </div>
                                <div>
                                    <span className="label">Condición con la que quedó:</span>
                                    <span>{exam.condition ?? exam.Condition ?? '—'}</span>
                                </div>
                                <div>
                                    <span className="label">Fecha:</span>
                                    <span>{formatDate(exam.date ?? exam.Date)}</span>
                                </div>
                                <div>
                                    <span className="label">Hora:</span>
                                    <span>{formatTime(exam.time ?? exam.Time)}</span>
                                </div>
                                <div className="examTribunal">
                                    <span className="label">Tribunal:</span>
                                    {tribunal.length > 0
                                        ? <ul>{tribunal.map((member, index) => (
                                            <li key={`${member.position ?? member.Position}-${index}`}>
                                                <strong>{member.position ?? member.Position}:</strong> {member.fullName ?? member.FullName}
                                            </li>
                                        ))}</ul>
                                        : <span>Sin tribunal asignado</span>}
                                </div>
                            </div>
                        </>
                    ) : <p className="studentExamEmpty">Todavía no hay una mesa de examen registrada para este espacio curricular.</p>}
                </div>
            </div>
        </article>
    );
};
