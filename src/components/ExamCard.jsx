import React from 'react';
import '../styles/components/ExamCard.css';

export const ExamCard = ({ exam, onRegister, onCancel, onBlockedClick }) => (
    <article className="examCard">
        <header className="examCardHeader">
            <h3><span className="material-symbols-outlined examCardIcon" aria-hidden="true">calendar_month</span><span>Fecha: {exam.dateLabel}</span></h3>
            <p><span className="material-symbols-outlined examCardIcon" aria-hidden="true">schedule</span><span>Hora: {exam.timeLabel}</span></p>
        </header>
        <div className="examCardDetails">
            <p><span className="material-symbols-outlined examCardIcon" aria-hidden="true">menu_book</span><span><strong>Espacio curricular:</strong> {exam.subjectName}</span></p>
            <p><span className="material-symbols-outlined examCardIcon" aria-hidden="true">assignment_turned_in</span><span><strong>Condición del estudiante con la que rendirá:</strong> {exam.studentCondition}</span></p>
        </div>
        <section className="examCardTribunal">
            <h4><span className="material-symbols-outlined examCardIcon" aria-hidden="true">groups</span>Tribunal examinador</h4>
            {exam.tribunal?.length > 0
                ? <ul>{exam.tribunal.map((member, index) => <li key={`${member.position}-${index}`}>
                    <strong>{member.position}:</strong> {member.fullName}
                </li>)}</ul>
                : <p>Sin tribunal asignado</p>}
        </section>
        {exam.isRegistered
            ? <button type="button" className="cancel-button" onClick={() => onCancel(exam.id, exam.registeredFileDivisionId)}>Cancelar inscripción</button>
            : exam.isBlockedByAnotherTurn || exam.isRegistrationClosed
                ? <button type="button" className="register-button blocked" aria-disabled="true"
                    title={exam.registrationBlockMessage || "Cancelá tu inscripción actual para elegir otro turno"} onClick={() => onBlockedClick(exam)}>
                    Inscribirse
                </button>
                : <button type="button" className="register-button" onClick={() => onRegister(exam.id)}>
                    Inscribirse
                </button>}
    </article>
);
