import React, { useEffect, useState } from 'react'
import { InputControl } from '../../components/InputControl';
import { Table } from '../../components/Table';
import { Footer } from '../../components/Footer';
import { Sidebar } from '../../components/Sidebar';
import '../../styles/pages/studentSubjects/StudentSubjects.css';
import { useNavigate } from 'react-router-dom';
import { ScheduleModal } from '../modals/ScheduleModal';
import { StudentExamModal } from './StudentExamModal';
import { StudentAttendanceModal } from './StudentAttendanceModal';
import StudentService from '../../services/students/StudentService';
import EnrollmentService from '../../services/courses/EnrollmentService';
import toast from '../../utils/toast';

const getSubjectStatusLabel = (status) => ({
    SinCursar: "Sin cursar",
    Regular: "Regular",
    Aprobado: "Promocional",
    Libre: "Libre",
    Recursando: "Recursando"
}[status] || status || "Sin datos");

export const StudentSubjects = () => {


    const [subjects, setSubjects] = useState([]);
    const [modal, setModal] = useState(false);
    const [typeModal, setTypeModal] = useState();

    useEffect(() => {
        document.title = "ISPT - Mis espacios curriculares";
        const loadSubjects = async () => {
            try {
                const response = await StudentService.getMySubjects();
                const rows = response.data?.object ?? [];
                setSubjects(rows.map((row) => {
                    const lastExam = row.lastFinalExam ?? row.LastFinalExam ?? null;
                    const lastExamResult = lastExam?.result ?? lastExam?.Result;
                    return {
                        fileDivisionId: row.fileDivisionId ?? row.FileDivisionId,
                        divisionId: row.divisionId ?? row.DivisionId,
                        isClosed: row.isClosed ?? row.IsClosed ?? false,
                        canViewIEFI: row.canViewIEFI ?? row.CanViewIEFI ?? false,
                        materia: row.subject ?? row.Subject,
                        anio: row.schoolYear ?? row.SchoolYear,
                        division: row.division ?? row.Division,
                        promedio: (row.average ?? row.Average) == null ? "Sin datos" : (row.average ?? row.Average),
                        asistencia: (row.attendancePercentage ?? row.AttendancePercentage) == null ? "Sin datos" : `${row.attendancePercentage ?? row.AttendancePercentage}%`,
                        estado: lastExamResult === 'Aprobado' ? 'Aprobado' : getSubjectStatusLabel(row.status ?? row.Status),
                        ultimaMesa: lastExam
                    };
                }));
            } catch (error) {
                console.error("Error al cargar los espacios curriculares del estudiante:", error);
                setSubjects([]);
            }
        };
        loadSubjects();
    }, []);

    const navigate = useNavigate();

    const showSchedules = async (row) => {
        try {
            const response = await EnrollmentService.getSchedules([row.divisionId]);
            const schedules = response.data?.object ?? [];
            setTypeModal(<ScheduleModal setModal={setModal} schedules={schedules} />);
            setModal(true);
        } catch (error) {
            console.error("Error al cargar los horarios de la materia:", error);
            toast.error(error.response?.data?.message || "No se pudieron cargar los horarios.");
        }
    };

    return (

        <article className="studentSubjectsPage">
            <Sidebar />
            {modal ? <div className="modalBackground">{typeModal}</div> : <></>}
            <div className="studentSubjectsPageContainer">
                <div className="controls">
                    <InputControl icon={"search"} type={"search"}></InputControl>
                </div>
                <Table
                    columns={[
                        {
                            name: "Espacio Curricular",
                            width: 220
                        },
                        {
                            name: "Año Lectivo",
                            width: 130
                        },
                        {
                            name: "División",
                            width: 130
                        },
                        {
                            name: "Promedio",
                            width: 130
                        },
                        {
                            name: "% Asistencia",
                            width: 130
                        },
                        {
                            name: "Estado",
                            width: 130
                        }
                ]} options={[{ value: "degrees", onclick: (row) => { navigate(`/mis-espacios-curriculares/${row.fileDivisionId}/evaluaciones`) } },
                    { value: "schedule", onclick: showSchedules },
                    { value: "finalExams", onclick: (row) => { setTypeModal(<StudentExamModal setModal={setModal} exam={row.ultimaMesa} />); setModal(true); } },
                    { value: "attendance", onclick: (row) => { setTypeModal(<StudentAttendanceModal setModal={setModal} fileDivisionId={row.fileDivisionId} subject={row.materia} />); setModal(true); } },
                    { value: "iefi", show: (obj) => obj.isClosed && obj.canViewIEFI, onclick: (obj) => { navigate(`/mis-espacios-curriculares/${obj.divisionId}/iefi`) } }]}
                    data={subjects}
                    hiddenColumns={["fileDivisionId", "divisionId", "isClosed", "canViewIEFI", "ultimaMesa"]}/>
                <Footer />
            </div>
        </article>
    );
}
