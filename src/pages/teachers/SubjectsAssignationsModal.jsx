import React, { useEffect, useState } from 'react'
import '../../styles/pages/teachers/SubjectsAssignationsModal.css'
import TeacherCourses from '../../services/courses/TeacherCourses'
import toast from '../../utils/toast'

export const SubjectsAssignationsModal = ({ setModal, teacherId }) => {
    const [subjects, setSubjects] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let active = true;

        const loadSubjects = async () => {
            try {
                const response = await TeacherCourses.getCourses(teacherId);
                if (active) setSubjects(response.data?.object ?? []);
            } catch (error) {
                if (active && error.response?.status !== 404) {
                    toast.error(error.response?.data?.message || 'No se pudieron cargar las materias del docente.');
                }
                if (active) setSubjects([]);
            } finally {
                if (active) setLoading(false);
            }
        };

        if (teacherId) loadSubjects();
        else setLoading(false);

        return () => { active = false; };
    }, [teacherId]);

    return (
        <article className="subjectAssignationModal">
            <span className="material-symbols-outlined close" onClick={() => setModal(false)}>cancel</span>
            <h4>Espacios curriculares dónde dicta clases el docente</h4>
            <div className="subjectAssignationFormContainer">
                <form>
                    <div className='badge-container'>
                        {loading ? <p>Cargando materias...</p> : subjects.length > 0 ?
                            subjects.map((v, k) => {
                                return (
                                    <div className='cardSA' key={k}>
                                        <span className="material-symbols-outlined icon">signature</span>
                                        <hr />
                                        <ul>
                                            <li><span className='underline'>Carrera</span>: {v.career}</li>
                                            <li><span className='underline'>Plan de estudio</span>: {v.curriculum || 'No especificado'}</li>
                                            <li><span className='underline'>Espacio curricular</span>: {v.subject}</li>
                                            <li><span className='underline'>Horas cátedra</span>: {v.contactHour}</li>
                                            <li><span className='underline'>Año lectivo</span>: {v.schoolYear}</li>
                                        </ul>
                                    </div>);
                            })
                            : <p className="emptySubjectsMessage">Este docente no tiene materias asignadas.</p>}
                    </div>
                </form>
            </div>
        </article>
    )
}
