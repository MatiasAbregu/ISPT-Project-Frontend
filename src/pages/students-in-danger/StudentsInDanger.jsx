import React, { useCallback, useEffect, useState } from 'react'
import { Sidebar } from '../../components/Sidebar'
import { InputControl } from '../../components/InputControl'
import { Table } from '../../components/Table'
import { Footer } from '../../components/Footer'
import { ContactModal } from '../modals/ContactModal'
import { ObservationModal } from '../modals/ObservationModal'
import { ChangeStatusModal } from './ChangeStatusModal'
import '../../styles/pages/students-in-danger/StudentsInDanger.css'
import StudentService from '../../services/students/StudentService'
import toast from '../../utils/toast'

const statusLabels = {
    PorAvisar: 'Por avisar',
    Avisado: 'Avisado',
    Justificado: 'Justificado'
};

export const StudentsInDanger = () => {
    const [modal, setModal] = useState(false);
    const [typeModal, setTypeModal] = useState();
    const [students, setStudents] = useState([]);

    const loadStudents = useCallback(async () => {
        try {
            const response = await StudentService.getStudentsInDanger();
            const rows = response.data?.object ?? [];
            setStudents(rows.map(row => ({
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
            })));
        } catch (error) {
            setStudents([]);
            toast.error(error.response?.data?.message || 'No se pudo cargar el listado de estudiantes en riesgo.');
        }
    }, []);

    useEffect(() => {
        document.title = "ISPT - Estudiantes en riesgo";
        loadStudents();
    }, [loadStudents]);

    const showContact = student => {
        setTypeModal(<ContactModal setModal={setModal} personId={student.personId} />);
        setModal(true);
    };

    const showObservation = student => {
        setTypeModal(<ObservationModal setModal={setModal} requestId={student.personId} sendTo="person" />);
        setModal(true);
    };

    const showChangeStatus = student => {
        setTypeModal(<ChangeStatusModal
            setModal={setModal}
            fileDivisionId={student.fileDivisionId}
                fileCurriculumId={student.fileCurriculumId}
            status={student.estado}
            causes={student.causas}
            onSaved={loadStudents}
        />);
        setModal(true);
    };

    return (
        <article className='studentsInDangerPage'>
            <Sidebar />
            {modal ? <div className="modalBackground">{typeModal}</div> : null}
            <div className="studentsInDangerPageContainer">
                <div className='controls'>
                    <InputControl icon={"search"} type={"search"}></InputControl>
                </div>
                <Table columns={[
                    { name: "DNI", width: 110 },
                    { name: "Estudiante", width: 190 },
                    { name: "Carrera", width: 160 },
                    { name: "Espacio curricular", width: 190 },
                    { name: "Docente a cargo", width: 190 },
                    { name: "Riesgo", width: 100 }]}
                    options={[
                        { value: "contact", onclick: showContact },
                        { value: "observation", onclick: showObservation },
                        { value: "change_status_student_in_danger", onclick: showChangeStatus }
                    ]}
                    data={students}
                    hiddenColumns={['id', 'fileDivisionId', 'fileCurriculumId', 'personId', 'causas', 'estado']}
                    showId={false}
                />
                <Footer />
            </div>
        </article>
    )
}
