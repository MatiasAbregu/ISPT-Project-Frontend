import React, { useCallback, useEffect, useState } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import { Sidebar } from '../../components/Sidebar';
import { PathInfo } from '../../components/PathInfo';
import { Footer } from '../../components/Footer';
import { InputControl } from '../../components/InputControl';
import { Table } from '../../components/Table';
import { ChangeStatusModal } from './ChangeStatusModal';
import StudentService from '../../services/students/StudentService';
import toast from '../../utils/toast';
import '../../styles/pages/students-in-danger/StudentRiskDetail.css';

const asText = value => value == null ? '' : String(value);

const fields = row => ({
    fileDivisionId: row.fileDivisionId ?? row.FileDivisionId,
    fileCurriculumId: row.fileCurriculumId ?? row.FileCurriculumId,
    personId: row.personId ?? row.PersonId,
    dni: row.documentNumber ?? row.DocumentNumber,
    estudiante: row.studentName ?? row.StudentName,
    carrera: row.careerName ?? row.CareerName ?? row.carrera,
    materia: row.subjectName ?? row.SubjectName ?? row.espacioCurricular ?? row.materia,
    docente: row.teacherName ?? row.TeacherName ?? row.docente,
    nivel: asText(row.risk ?? row.Risk ?? row.riesgo ?? 'Bajo'),
    causas: asText(row.causes ?? row.Causes ?? row.causas),
    estado: asText(row.status ?? row.Status ?? row.estado ?? 'PorAvisar')
});

const categorize = cause => {
    const value = cause.toLocaleLowerCase('es');
    if (value.includes('documentación') || value.includes('falta documentación')) return 'Documentación';
    if (value.includes('asistencia') || value.includes('inasistencia')) return 'Asistencias';
    if (value.includes('regularidad')) return 'Regularidad';
    return 'Instancias evaluativas';
};

const severity = (category, text, fallback) => {
    const normalized = text.toLocaleLowerCase('es');
    if (normalized.includes('muy bajo') || normalized.includes('insuficiente') || normalized.includes('vencida')) return 'Alto';
    if (category === 'Documentación') return fallback;
    if (category === 'Instancias evaluativas') {
        if (normalized.includes('desaprobado') || normalized.includes('descenso') || normalized.includes('regular') || normalized.includes('sin evaluaciones')) return 'Medio';
        return 'Bajo';
    }
    if (category === 'Asistencias') return normalized.includes('regular') || normalized.includes('sin registros') ? 'Medio' : 'Bajo';
    if (category === 'Regularidad') return normalized.includes('próxima') ? 'Medio' : 'Bajo';
    return fallback;
};

export const StudentRiskDetail = () => {
    const { personId } = useParams();
    const location = useLocation();
    const [items, setItems] = useState([]);
    const [selected, setSelected] = useState(null);
    const [modal, setModal] = useState(false);

    const load = useCallback(async (forceRemote = false) => {
        try {
            let cachedStudent = location.state?.student ?? null;
            if (!cachedStudent) {
                try { cachedStudent = JSON.parse(sessionStorage.getItem(`student-risk-${personId}`) || 'null'); }
                catch { cachedStudent = null; }
            }
            let rows = [];
            if (!forceRemote && cachedStudent?.riesgos?.length) {
                rows = cachedStudent.riesgos.filter(Boolean).map(fields);
            } else {
                const response = await StudentService.getStudentsInDanger();
                const responseRows = Array.isArray(response.data?.object) ? response.data.object : [];
                rows = responseRows.filter(Boolean).map(fields).filter(row => String(row.personId) === String(personId) && row.nivel.toLocaleLowerCase('es') !== 'bajo');
                if (!rows.length && cachedStudent?.riesgos?.length) rows = cachedStudent.riesgos.filter(Boolean).map(fields);
            }
            if (!rows.length) { setItems([]); return; }
            const details = rows.flatMap(row => row.causas.split(';').map(cause => cause.trim()).filter(Boolean).map((cause, index) => {
                const category = categorize(cause);
                return {
                    id: `${row.fileDivisionId ?? row.fileCurriculumId}-${index}-${cause}`,
                    categoria: category,
                    riesgo: severity(category, cause, row.nivel),
                    carrera: row.carrera,
                    espacioCurricular: row.materia || '—',
                    docente: row.docente || '—',
                    causa: cause,
                    estado: row.estado,
                    fileDivisionId: row.fileDivisionId,
                    fileCurriculumId: row.fileCurriculumId,
                    causasCompletas: row.causas,
                    parentRisk: row.nivel
                };
            }));
            setItems(details);
        } catch (error) {
            setItems([]);
            console.error('Error al procesar el detalle de riesgos:', error);
            toast.error(error.response?.data?.message || error.message || 'No se pudo cargar el detalle de riesgos.');
        }
    }, [location.state, personId]);

    useEffect(() => { document.title = 'ISPT - Detalle de riesgos'; load(); }, [load]);

    const editStatus = item => { setSelected(item); setModal(true); };
    return <article className="studentRiskDetailPage">
        <Sidebar />
        {modal && selected && <div className="modalBackground"><ChangeStatusModal setModal={setModal} fileDivisionId={selected.fileDivisionId} fileCurriculumId={selected.fileCurriculumId} status={selected.estado} causes={selected.causasCompletas} onSaved={() => load(true)} /></div>}
        <div className="studentRiskDetailContainer">
            <PathInfo />
            <div className="controls"><InputControl icon="search" type="search" /></div>
            <Table columns={[
                { name: 'Tipo de riesgo', width: 160 }, { name: 'Nivel', width: 110 }, { name: 'Carrera', width: 170 },
                { name: 'Espacio curricular', width: 190 }, { name: 'Docente', width: 180 }, { name: 'Indicador', width: 300 }, { name: 'Seguimiento', width: 130 }
            ]} data={items} options={[{ value: 'change_status_student_in_danger', onclick: editStatus }]} hiddenColumns={['id', 'fileDivisionId', 'fileCurriculumId', 'causasCompletas', 'parentRisk']} renderCell={(row, key, value) => key === 'riesgo' ? <span className={`riskBadge riskBadge-${String(value).toLowerCase()}`}>{value}</span> : undefined} />
            <Footer />
        </div>
    </article>;
};
