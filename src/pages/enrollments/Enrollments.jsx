import React, { useEffect, useRef, useState } from 'react'
import '../../styles/pages/enrollments/Enrollments.css'
import { Sidebar } from '../../components/Sidebar'
import { Footer } from '../../components/Footer'
import { CareerCard } from '../../components/CareerCard'
import { useNavigate } from 'react-router-dom'
import toast from '../../utils/toast'
import EnrollmentService from '../../services/courses/EnrollmentService'

export const Enrollments = () => {
    const navigate = useNavigate()

    const [careers, setCareers] = useState([]);
    const [emptyMessage, setEmptyMessage] = useState("No hay inscripciones disponibles para los legajos activos.");
    const hasRequestedCareers = useRef(false);

    useEffect(() => {
        document.title = "ISPT - Inscripciones";
        if (hasRequestedCareers.current) return;
        hasRequestedCareers.current = true;
        getAllCareersForInscription();
    }, []);

    const showEnrollmentError = (message) => toast.error(message, {
        id: 'course-enrollment-availability',
        duration: 2200
    });

    const getAllCareersForInscription = async () => {
        try {
            const res = await EnrollmentService.getAllCareersForInscription();
            if (res.data.statusCode >= 200 && res.data.statusCode < 300) {
                const availableCareers = res.data.object ?? [];
                setCareers(availableCareers);
                if (availableCareers.length === 0 && res.data.message) setEmptyMessage(res.data.message);
            }
        } catch (error) {
            console.log(error);
            if (error.response && error.response.data) {
                const backendResponse = error.response.data;
                setEmptyMessage(backendResponse.message ?? "No se pudieron cargar las inscripciones.");
                showEnrollmentError(backendResponse.message ?? "No se pudieron cargar las inscripciones.");
            } else {
                setEmptyMessage("No se pudo conectar con el servidor.");
                showEnrollmentError("No se pudo conectar con el servidor.");
            }
        }
    }

    return (
        <div className='enrollmentsPage'>
            <Sidebar />
            <div className='enrollmentsPageContainer'>
                <h2>Seleccione una carrera para inscribirse</h2>
                <div className='mainContent'>
                    {careers.length > 0 ?
                        careers.map((career) => (
                            <CareerCard key={career.curriculumId} name={career.careerName} duration={career.duration} title={career.title} vigencyDate={career.vigencyDate}
                                onClick={() => { navigate(`/inscripciones-carreras/${career.curriculumId}/espacios-curriculares/${career.schoolYearNumber}`) }} />
                        ))
                        :
                        <h3>{emptyMessage}</h3>
                    }
                </div>
                <Footer />
            </div>
        </div>
    )
}
