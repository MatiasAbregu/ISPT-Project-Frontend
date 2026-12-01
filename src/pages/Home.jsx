import React, { use, useContext, useEffect, useState } from 'react'
import '../styles/pages/Home.css'
import { Footer } from '../components/Footer';
import { Sidebar } from '../components/Sidebar';
import { BarChart } from '../components/BarChart'
import { ComboControl } from '../components/ComboControl'
import { PieChart } from '../components/PieChart';
import { UserContext } from '../context/UserProvider';
import { useNavigate } from 'react-router';

export const Home = () => {

    const { user } = useContext(UserContext);
    const navigation = useNavigate();

    useEffect(() => {
        document.title = "ISPT - Menú"
    }, []);

    useEffect(() => { user.role === "Preceptor_Auxiliar" ? navigation("/asistencias-cursos") : {} }, [user])

    return (
        <article className="homePage">
            <Sidebar />
            <div className='homePageContainer'>
                <h2>¡Bienvenido {user.fullname ? user.fullname : user.username}!</h2>

                {/* Componente para docente */}
                {user.roles.includes("Docente") &&
                    <ComboControl options={[{ key: 1, value: "Matemática I" }, { key: 2, value: "Inglés" }]} notShowLabel={true}>
                        Espacio curricular
                    </ComboControl>}

                <div className="chartsContainer">
                    {user.roles.includes("Directivo") || user.roles.includes("Preceptor") ? (
                        <>
                            <BarChart fields={["Profesorado", "Trayecto"]} values={[40, 15]} label={"Estudiantes"}
                                text={"Total de matriculados en cada carrera"} stepSize={1} />
                            {
                                user.roles.includes("Directivo") ?
                                    <>
                                        <BarChart fields={["Alto", "Medio", "Bajo"]} values={[4, 10, 50]} label={"Estudiantes"}
                                            text={"Total de estudiantes en riesgo"} stepSize={1} />
                                        <PieChart labels={["Alto", "Medio", "Bajo"]}
                                            title={"Porcentaje de estudiantes en riesgo"} isPercentage={true} values={[4, 10, 50]}
                                            colors={[
                                                'rgb(255, 68, 68)',
                                                'rgb(233, 255, 108)',
                                                'rgb(75, 211, 89)']
                                            } />
                                    </>
                                    :
                                    <></>
                            }
                        </>) : <></>

                    }
                    {user.roles.includes("Estudiante") && (
                        <>
                            <BarChart fields={["Espacio curricular 1", "Espacio curricular 2", "Espacio curricular 3"]} values={[8, 9, 7]} label={"Notas"}
                                text={"Notas promedio de los espacios curriculares"} stepSize={1} minY={1} maxY={10} />
                            <PieChart title={"Estado de mis espacios curriculares"}
                                text={"Espacios curriculares"} labels={["Aprobados", "Pendientes"]} values={[2, 1]}
                                colors={['rgba(0, 230, 118, 0.5)',
                                    'rgba(255, 82, 82, 0.5)']} />
                            <div className="enrollmentContainer">
                                <h3>Inscripciones</h3>
                                <p>Próximamente</p>
                            </div>
                        </>
                    )}
                    {user.roles.includes("Docente") && (
                        <>
                            <div className='stadisticContainer'>
                                <BarChart label={"%"} text={"Porcentajes de las asistencias de los estudiantes"}
                                    fields={["Marcos", "Juan", "Pepe"]} values={[10, 50, 90]} stepSize={10} minY={0} maxY={100} />
                                <div className="studentsInDangerGraphic">
                                    <PieChart labels={["Alto", "Medio", "Bajo"]}
                                        title={"Porcentaje de estudiantes en riesgo"} isPercentage={true} values={[1, 0, 25]}
                                        colors={[
                                            'rgb(255, 68, 68)',
                                            'rgb(233, 255, 108)',
                                            'rgb(75, 211, 89)']
                                        } />
                                    <div className="riskCard">
                                        <p>Estudiantes en riesgo = 1</p>
                                        <button>Ver más</button>
                                    </div>
                                </div>
                            </div>
                        </>)}
                </div>
                <Footer />
            </div>
        </article>
    );
}
