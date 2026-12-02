import React, { useEffect, useState } from 'react'
import { InputControl } from '../../components/InputControl';
import { Table } from '../../components/Table';
import { Footer } from '../../components/Footer';
import { Sidebar } from '../../components/Sidebar';
import '../../styles/pages/attendance/Attendance.css';
import { useNavigate } from 'react-router-dom';
import TeacherCourses from '../../services/courses/TeacherCourses';
import toast from '../../utils/toast';
import { ScheduleModal } from '../modals/ScheduleModal';

export const Attendance = () => {
    useEffect(() => {
        document.title = "ISPT - Gestión de Asistencias";
    }, []);

    const navigate = useNavigate();
    const [courses, setCourses] = useState([]);
    const [modalOpen, setModalOpen] = useState(false);
    const [scheduleModal, setScheduleModal] = useState(null);

    useEffect(() => {
        const loadCourses = async () => {
            try {
                const response = await TeacherCourses.getAttendanceCourses();
                setCourses(response.data.object ?? []);
            } catch (error) {
                toast.error(error.response?.data?.message ?? 'No se pudieron cargar los cursos.');
            }
        };
        loadCourses();
    }, []);

    const showSchedule = async (course) => {
        try {
            const response = await TeacherCourses.getSchedules(course.divisionId);
            setScheduleModal(<ScheduleModal setModal={setModalOpen} schedules={response.data.object ?? []} />);
            setModalOpen(true);
        } catch (error) {
            toast.error(error.response?.data?.message ?? 'No se pudieron cargar los horarios del curso.');
        }
    };

    return (

        <article className="attendancePage">
            <Sidebar />
            {modalOpen && <div className="modalBackground">{scheduleModal}</div>}
            <div className="attendancePageContainer">
                <div className="controls">
                    <InputControl icon={"search"} type={"search"}></InputControl>
                </div>
                <Table
                    columns={[
                        {
                            name: "Espacio curricular",
                            width: 120
                        },
                        {
                            name: "Docente",
                            width: 120
                        },
                        {
                            name: "Año Lectivo",
                            width: 120
                        },
                        {
                            name: "División",
                            width: 120
                        },
                        {
                            name: "Estado del curso",
                            width: 120
                        }
                    ]}
                    options={[
                        { value: "schedule", onclick: showSchedule },
                        { value: "attendance", onclick: (course) => { navigate(`/asistencias-cursos/${course.divisionId}/asistencia`) } }
                    ]}
                    data={courses.map(course => ({
                        divisionId: course.divisionId,
                        espacioCurricular: course.subject,
                        docente: course.teacher ?? 'Sin docente asignado',
                        anio: course.schoolYear,
                        comision: course.division,
                        estado: course.isClosed ? 'Cerrado' : 'Abierto'
                    }))}
                    hiddenColumns={["divisionId"]}
                    renderCell={(_course, key, value) => key === 'estado'
                        ? <span className={`attendanceCourseStatus ${value === 'Cerrado' ? 'closed' : 'open'}`}>{value}</span>
                        : undefined}
                    showId={false} />
                <Footer />
            </div>
        </article>
    );
}
