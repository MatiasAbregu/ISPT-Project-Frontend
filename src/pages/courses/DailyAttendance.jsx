import React, { useContext, useEffect, useState } from 'react'
import { InputControl } from '../../components/InputControl';
import { Table } from '../../components/Table';
import { Footer } from '../../components/Footer';
import { Sidebar } from '../../components/Sidebar';
import '../../styles/pages/courses/DailyAttendance.css';
import { PathInfo } from '../../components/PathInfo';
import { useParams } from 'react-router-dom';
import TeacherCourses from '../../services/courses/TeacherCourses';
import toast from '../../utils/toast';
import { UserContext } from '../../context/UserProvider';

export const DailyAttendance = () => {
    const { fecha, id, cursoId } = useParams();
    const divisionId = id ?? cursoId;
    const { user, activeRole } = useContext(UserContext);
    const currentRole = user?.roles?.includes(activeRole) ? activeRole : user?.roles?.[0];
    const isAuxiliaryPreceptor = currentRole === 'Preceptor_Auxiliar';
    const [data, setData] = useState([]);
    const [isCourseClosed, setIsCourseClosed] = useState(null);
    useEffect(() => { document.title = "ISPT - Asistencia Diaria"; }, []);
    useEffect(() => { loadAttendance(); }, [fecha]);
    useEffect(() => {
        const loadCourseStatus = async () => {
            try {
                const response = await TeacherCourses.getAttendanceCourseStatus(divisionId);
                setIsCourseClosed(response.data.object === true);
            } catch (error) {
                setIsCourseClosed(null);
                toast.error(error.response?.data?.message ?? "No se pudo consultar el estado del curso.");
            }
        };
        if (divisionId) loadCourseStatus();
    }, [divisionId]);

    const loadAttendance = async () => {
        try {
            const response = await TeacherCourses.getDailyAttendance(fecha);
            setData(response.data.object ?? []);
        } catch (error) {
            toast.error(error.response?.data?.message ?? "No se pudo cargar la asistencia diaria.");
        }
    };

    const changeStatus = async (row, status) => {
        try {
            await TeacherCourses.updateDailyAttendance(fecha, [{ fileDivisionId: row.fileDivisionId, status }]);
            setData(prev => prev.map(item => item.fileDivisionId === row.fileDivisionId ? { ...item, status } : item));
        } catch (error) {
            toast.error(error.response?.data?.message ?? "No se pudo guardar la asistencia.");
        }
    };

    const markHoliday = async () => {
        try {
            await TeacherCourses.updateDailyAttendance(fecha, data.map(row => ({ fileDivisionId: row.fileDivisionId, status: "Justificado" })));
            setData(prev => prev.map(row => ({ ...row, status: "Justificado" })));
            toast.success("Día marcado como feriado.");
        } catch (error) {
            toast.error(error.response?.data?.message ?? "No se pudo marcar el día como feriado.");
        }
    };

    const renderStatus = status => <span className={status.toLowerCase()}>{status}</span>;
    return (
        <article className="dailyAttendancePage">
            <Sidebar />
            <div className="dailyAttendancePageContainer">
                <PathInfo />
                <div className="controls">
                    <InputControl icon={"search"} type={"search"}></InputControl>
                    {!isAuxiliaryPreceptor && isCourseClosed === false &&
                        <button className="add-button" onClick={markHoliday}>Marcar día como feriado</button>}
                </div>
                <Table columns={[{ name: "Legajo", width: 100 }, { name: "Alumno", width: 160 }, { name: "Asistencia", width: 120 }]}
                    options={isCourseClosed === false ? [
                        { value: "present", onclick: row => changeStatus(row, "Presente") },
                        { value: "absent", onclick: row => changeStatus(row, "Ausente") },
                        ...(!isAuxiliaryPreceptor ? [{ value: "justified", onclick: row => changeStatus(row, "Justificado") }] : [])
                    ] : undefined}
                    data={data.map(row => ({ ...row, legajo: row.fileCode, alumno: row.studentName, asistencia: renderStatus(row.status) }))}
                    hiddenColumns={["fileDivisionId", "fileCode", "studentName", "status"]} />
                <Footer />
            </div>
        </article>
    );
}
