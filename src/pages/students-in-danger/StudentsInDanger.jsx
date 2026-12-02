import React, { useCallback, useEffect, useState } from 'react'
import { Sidebar } from '../../components/Sidebar'
import { InputControl } from '../../components/InputControl'
import { Table } from '../../components/Table'
import { Footer } from '../../components/Footer'
import '../../styles/pages/students-in-danger/StudentsInDanger.css'
import StudentService from '../../services/students/StudentService'
import toast from '../../utils/toast'
import { useNavigate } from 'react-router-dom'

const statusLabels = {
    PorAvisar: 'Por avisar',
    Avisado: 'Avisado',
    Justificado: 'Justificado'
};

export const StudentsInDanger = () => {
    const navigate = useNavigate();
    const [students, setStudents] = useState([]);

    const loadStudents = useCallback(async () => {
        try {
            const response = await StudentService.getStudentsInDanger();
            const rows = response.data?.object ?? [];
            const normalizedRows = rows.map(row => ({
                id: (row.fileDivisionId ?? row.FileDivisionId)
                    ? `division-${row.fileDivisionId ?? row.FileDivisionId}`
                    : `curriculum-${row.fileCurriculumId ?? row.FileCurriculumId}`,
                fileDivisionId: row.fileDivisionId ?? row.FileDivisionId,
                fileCurriculumId: row.fileCurriculumId ?? row.FileCurriculumId,
                personId: row.personId ?? row.PersonId,
                dni: row.documentNumber ?? row.DocumentNumber,
                estudiante: row.studentName ?? row.StudentName,
                carrera: row.careerName ?? row.CareerName,
                espacioCurricular: row.subjectName ?? row.SubjectName,
                docente: row.teacherName ?? row.TeacherName,
                riesgo: row.risk ?? row.Risk,
                causas: row.causes ?? row.Causes,
                estado: statusLabels[row.status ?? row.Status] ?? row.status ?? row.Status ?? 'Por avisar'
            })).filter(row => row.riesgo !== 'Bajo');
            const byStudent = new Map();
            normalizedRows.forEach(row => {
                const student = byStudent.get(row.personId) ?? { id: row.personId, personId: row.personId, dni: row.dni, estudiante: row.estudiante, riesgos: [], nivel: 'Bajo' };
                student.riesgos.push(row);
                if (row.riesgo === 'Alto' || (row.riesgo === 'Medio' && student.nivel !== 'Alto')) student.nivel = row.riesgo;
                byStudent.set(row.personId, student);
            });
            setStudents([...byStudent.values()].map(student => {
                const alertas = student.riesgos.reduce((total, row) => total
                    + String(row.causas ?? '').split(';').map(cause => cause.trim()).filter(Boolean).length, 0);
                return {
                    ...student,
                    alertas,
                    resumen: `${student.nivel} · ${alertas} ${alertas === 1 ? 'alerta' : 'alertas'}`
                };
            }));
        } catch (error) {
            setStudents([]);
            toast.error(error.response?.data?.message || 'No se pudo cargar el listado de estudiantes en riesgo.');
        }
    }, []);

    useEffect(() => {
        document.title = "ISPT - Estudiantes en riesgo";
        loadStudents();
    }, [loadStudents]);

    const showDetails = student => {
        sessionStorage.setItem(`student-risk-${student.personId}`, JSON.stringify(student));
        navigate(`/estudiantes-en-riesgo/${student.personId}`, { state: { student } });
    };

    return (
        <article className='studentsInDangerPage'>
            <Sidebar />
            <div className="studentsInDangerPageContainer">
                <div className='controls'>
                    <InputControl icon={"search"} type={"search"}></InputControl>
                </div>
                <Table columns={[
                    { name: "DNI", width: 130 },
                    { name: "Estudiante", width: 260 },
                    { name: "Alertas", width: 140 },
                    { name: "Nivel general", width: 150 }]}
                    options={[{ value: "eye", onclick: showDetails }]}
                    data={students}
                    hiddenColumns={['id', 'personId', 'riesgos', 'nivel']}
                    showId={false}
                />
                <Footer />
            </div>
        </article>
    )
}
