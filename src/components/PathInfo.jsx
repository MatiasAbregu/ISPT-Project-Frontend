import React from "react";
import '../styles/components/PathInfo.css';
import { useLocation } from "react-router-dom";
import { Link } from "react-router-dom";

export const PathInfo = ({}) => {

    const url = useLocation();

    const translations = {
        cursos: "Cursos",
        evaluaciones: "Evaluaciones",
        "mesas-examenes": "Mesas de Exámenes",
        notas: "Notas",
        alumnos: "Estudiantes",
        asistencia: "Asistencia",
        "mis-espacios-curriculares": "Espacios curriculares",
        "inscripciones-examenes": "Inscripciones a exámenes",
        fechas: "Fechas de examen",
        carreras: "Carreras",
        "plan-de-estudio": "Plan de estudio",
        "ciclo-academico": "Ciclo académico",
        "espacios-curriculares": "Espacios curriculares",
        asignaciones: "Docentes asignados",
        correlativas: "Correlatividades",
        "asistencia-diaria": "Asistencia diaria",
        "asistencias-cursos": "Cursos",
        "dias": "Días",
        "mesas-examen": "Mesas de Examen",
        iefis: "IEFI",
        iefi: "IEFI",
        "comisiones": "Comisiones",
        "ciclos-lectivos": "Ciclos lectivos",
        "solicitudes-inscripcion": "Solicitudes de inscripción",
        estudiantes: "Estudiantes",
        estudiante: "Estudiante",
        divisiones: "Divisiones",
        horarios: "Horarios",
        "estudiantes-en-riesgo": "Estudiantes en riesgo"
    };

    const rawSegments = url.pathname.split("/").filter(Boolean);

    const getLabel = (segment) => {
        const decoded = decodeURIComponent(segment);
        const match = decoded.match(/^(.+):([^:]+)$/)

        if (match) {
            const [, prefix, name] = match;
            const translatedPrefix = translations[prefix] || prefix;
            const formattedName = name.replace("_", "/");
            return `${translatedPrefix} (${formattedName})`;
        }

        return translations[decoded] || decoded;
    }
    

    const buildPathTo = (index) => {
        const slicedSegments = rawSegments.slice(0, index + 1).map((segment, idx) => {
            
            if(idx === index) {
                const match = segment.match(/^(.+):([^:]+)$/);
                if (match) {
                    return match[1];
                }
            }
            
            return segment;
        });

        return "/" + slicedSegments.join("/");
    };

 return (
        <div className="pathInfo">
            {rawSegments.map((s, i) => {

                const isId = !isNaN(s);
                const isInfo = s === "A";
                if (isId) return;

                const label = getLabel(s);

                const pathTo = buildPathTo(i);

                const isLast = i === rawSegments.length - 1;

                return (
                    <span key={i}>
                        {i > 0 && " > "}

                        

                        {isLast ? (
                            <span>{label}</span>
                        ) : (
                            isInfo ? (
                                <span>{label}</span>
                            ) : (
                                <Link to={pathTo}>{label}</Link>
                            )
                        )}
                    </span>
                );
            })}
        </div>
);
}
