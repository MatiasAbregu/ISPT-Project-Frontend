import React, { useEffect, useMemo, useState } from 'react';
import '../../styles/pages/studentSubjects/StudentAttendanceModal.css';
import StudentService from '../../services/students/StudentService';
import { ComboControl } from '../../components/ComboControl';

const getMonthKey = (dateValue) => {
    const [year, month] = String(dateValue).slice(0, 10).split('-');
    return `${year}-${month}`;
};

const formatDate = (dateValue) => {
    const [year, month, day] = String(dateValue).slice(0, 10).split('-').map(Number);
    return new Intl.DateTimeFormat('es-AR', {
        weekday: 'long', day: '2-digit', month: 'long', year: 'numeric'
    }).format(new Date(year, month - 1, day));
};

const formatMonth = (monthKey) => {
    const [year, month] = monthKey.split('-').map(Number);
    const label = new Intl.DateTimeFormat('es-AR', { month: 'long', year: 'numeric' })
        .format(new Date(year, month - 1, 1));
    return label.charAt(0).toLocaleUpperCase('es-AR') + label.slice(1);
};

export const StudentAttendanceModal = ({ setModal, fileDivisionId, subject }) => {
    const [attendance, setAttendance] = useState([]);
    const [selectedMonth, setSelectedMonth] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        let active = true;
        const loadAttendance = async () => {
            if (!fileDivisionId) {
                setError('No se recibió el identificador del cursado. Actualizá y reiniciá el servidor del back para cargar este dato.');
                setLoading(false);
                return;
            }
            try {
                setLoading(true);
                const response = await StudentService.getMySubjectAttendance(fileDivisionId);
                if (!active) return;
                const rows = response.data?.object ?? [];
                setAttendance(rows);
                const months = [...new Set(rows.map(row => getMonthKey(row.date)))].sort();
                setSelectedMonth(months.at(-1) ?? '');
                setError('');
            } catch (requestError) {
                if (active) setError(requestError.response?.data?.message ?? 'No se pudieron cargar las asistencias.');
            } finally {
                if (active) setLoading(false);
            }
        };
        loadAttendance();
        return () => { active = false; };
    }, [fileDivisionId]);

    const months = useMemo(() => [...new Set(attendance.map(row => getMonthKey(row.date)))].sort(), [attendance]);
    const monthAttendance = useMemo(
        () => attendance.filter(row => getMonthKey(row.date) === selectedMonth),
        [attendance, selectedMonth]
    );
    const recorded = monthAttendance.filter(row => row.status !== 'Pendiente');
    const present = recorded.filter(row => row.status === 'Presente').length;
    const absent = recorded.filter(row => row.status === 'Ausente').length;
    const justified = recorded.filter(row => row.status === 'Justificado').length;
    const percentage = recorded.length ? Math.round(present * 100 / recorded.length) : null;

    return (
        <article className="studentAttendanceModal" role="dialog" aria-modal="true" aria-labelledby="studentAttendanceTitle">
            <span className="material-symbols-outlined close" role="button" tabIndex={0} aria-label="Cerrar asistencias"
                onClick={() => setModal(false)} onKeyDown={event => {
                    if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        setModal(false);
                    }
                }}>
                cancel
            </span>
            <h4 id="studentAttendanceTitle">Asistencia</h4>

            <div className="studentAttendanceCard">
                {subject && <h5 className="studentAttendanceSubject">{subject}</h5>}
                <div className="studentAttendanceContent">
                {loading ? <p className="studentAttendanceMessage">Cargando asistencias…</p> : null}
                {!loading && error ? <p className="studentAttendanceMessage studentAttendanceError">{error}</p> : null}
                {!loading && !error && attendance.length === 0 ? (
                    <p className="studentAttendanceMessage">Todavía no hay días de asistencia cargados para este cursado.</p>
                ) : null}

                {!loading && !error && months.length > 0 && (
                    <>
                        <ComboControl
                            className="attendanceMonthCombo"
                            icon="calendar_month"
                            options={months.map(month => ({ key: month, value: formatMonth(month) }))}
                            value={selectedMonth}
                            setOption={setSelectedMonth}
                            returnKey
                            portal
                        >
                            Mes de cursada
                        </ComboControl>

                        <section className="attendanceMonthSummary" aria-label="Resumen del mes">
                            <div className="attendancePercent">
                                <strong>{percentage == null ? '—' : `${percentage}%`}</strong>
                                <span>asistencia del mes</span>
                            </div>
                            <div className="attendanceCounts">
                                <span className="countPresent"><b>{present}</b> presentes</span>
                                <span className="countAbsent"><b>{absent}</b> ausentes</span>
                                <span className="countJustified"><b>{justified}</b> justificadas</span>
                            </div>
                        </section>

                        <ul className="attendanceList">
                            {monthAttendance.map(item => (
                                <li key={`${item.date}-${item.status}`} className={`attendanceEntry ${item.status.toLowerCase()}`}>
                                    <span className="attendanceDate">{formatDate(item.date)}</span>
                                    <span className={`attendanceStatus ${item.status.toLowerCase()}`}>{item.status}</span>
                                </li>
                            ))}
                        </ul>
                    </>
                )}
                </div>
            </div>
        </article>
    );
};
