import React, { useEffect, useState } from 'react'
import { InputControl } from '../../components/InputControl';
import { Table } from '../../components/Table';
import { Footer } from '../../components/Footer';
import { Sidebar } from '../../components/Sidebar';
import '../../styles/pages/courses/CourseDetail.css';
import { PathInfo } from '../../components/PathInfo';
import { ContactModal } from '../modals/ContactModal';
import { CourseObservationModal } from './CourseObservationModal';
import { useParams } from 'react-router-dom';
import TeacherCourses from '../../services/courses/TeacherCourses';
import toast from '../../utils/toast';

const statusLabels = {
    SinCursar: 'Sin cursar',
    Regular: 'Regular',
    Aprobado: 'Promocional',
    Promocional: 'Promocional',
    Libre: 'Libre',
    Recursando: 'Recursando'
};

export const CourseDetail = () => {
    const { id: divisionId } = useParams();
    const [modal, setModal] = useState(false);
    const [typeModal, setTypeModal] = useState();
    const [students, setStudents] = useState([]);

    useEffect(() => {
        document.title = 'ISPT - Estudiantes del curso';
    }, []);

    useEffect(() => {
        let active = true;
        const loadStudents = async () => {
            try {
                const response = await TeacherCourses.getStudents(divisionId);
                const rows = response.data?.object ?? [];
                if (active) {
                    setStudents(rows.map(row => {
                        const average = row.average ?? row.Average;
                        const attendance = row.attendancePercentage ?? row.AttendancePercentage;
                        const status = row.status ?? row.Status;
                        return {
                            fileDivisionId: row.fileDivisionId ?? row.FileDivisionId,
                            personId: row.personId ?? row.PersonId,
                            legajo: row.fileCode ?? row.FileCode,
                            estudiante: row.studentName ?? row.StudentName,
                            estado: statusLabels[status] ?? status ?? 'Sin datos',
                            asistencia: attendance == null ? 'Sin datos' : `${attendance}%`,
                            promedio: average == null ? 'Sin datos' : average
                        };
                    }));
                }
            } catch (error) {
                if (active) {
                    setStudents([]);
                    toast.error(error.response?.data?.message || 'No se pudieron cargar los estudiantes del curso.');
                }
            }
        };

        if (divisionId) loadStudents();
        return () => { active = false; };
    }, [divisionId]);

    const showObservation = student => {
        setTypeModal(<CourseObservationModal setModal={setModal} fileDivisionId={student.fileDivisionId} />);
        setModal(true);
    };

    const showContact = student => {
        setTypeModal(<ContactModal setModal={setModal} personId={student.personId} />);
        setModal(true);
    };

    return (
        <article className="courseDetailPage">
            {modal ? <div className="modalBackground">{typeModal}</div> : null}
            <Sidebar />
            <div className="courseDetailPageContainer">
                <PathInfo />
                <div className="controls">
                    <InputControl icon="search" type="search" />
                </div>
                <Table
                    columns={[
                        { name: 'Legajo', width: 120 },
                        { name: 'Estudiante', width: 200 },
                        { name: 'Estado', width: 140 },
                        { name: '% Asistencia', width: 140 },
                        { name: 'Promedio', width: 120 }
                    ]}
                    options={[
                        { value: 'observation', onclick: showObservation },
                        { value: 'contact', onclick: showContact }
                    ]}
                    data={students}
                    hiddenColumns={['fileDivisionId', 'personId']}
                    showId={false}
                />
                <Footer />
            </div>
        </article>
    );
}
