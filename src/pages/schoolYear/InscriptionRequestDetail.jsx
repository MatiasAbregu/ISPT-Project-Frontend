import React, { useContext, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from '../../utils/toast';
import { Sidebar } from '../../components/Sidebar';
import { Footer } from '../../components/Footer';
import { PathInfo } from '../../components/PathInfo';
import { Table } from '../../components/Table';
import { UserContext } from '../../context/UserProvider';
import InscriptionRequestsService from '../../services/schoolYears/InscriptionRequestsService';
import '../../styles/pages/schoolYear/InscriptionRequests.css';

const PENDING = 0;
const ACCEPTED = 1;
const REJECTED = 2;

const statusLabels = {
    [PENDING]: 'Pendiente',
    [ACCEPTED]: 'Aceptado',
    [REJECTED]: 'Rechazado'
};

export const InscriptionRequestDetail = () => {
    const { id: schoolYearId, fileCurriculumId, ciclosLectivosSlug } = useParams();
    const navigate = useNavigate();
    const { user, activeRole } = useContext(UserContext);
    const currentRole = user?.roles?.includes(activeRole) ? activeRole : user?.roles?.[0];
    const hideApprovedSubjects = currentRole === 'Directivo' || currentRole === 'Preceptor';
    const [requests, setRequests] = useState([]);
    const [decisions, setDecisions] = useState({});
    const [savedDecisions, setSavedDecisions] = useState({});
    const [saving, setSaving] = useState(false);
    const [loading, setLoading] = useState(true);
    const [isRegistrationClosed, setIsRegistrationClosed] = useState(false);

    useEffect(() => {
        document.title = 'ISPT - Detalle de solicitud de inscripción';
        const loadRequests = async () => {
            try {
                const response = await InscriptionRequestsService.getBySchoolYear(schoolYearId);
                const rows = response.data?.object ?? [];
                setRequests(rows);
                const student = rows.find(item => String(item.fileCurriculumId) === String(fileCurriculumId));
                setIsRegistrationClosed(Boolean(student?.isRegistrationClosed ?? student?.IsRegistrationClosed));
                const visibleDivisions = (student?.divisions ?? []).filter(item => !hideApprovedSubjects
                    || !(item.isSubjectApproved ?? item.IsSubjectApproved));
                const initial = Object.fromEntries(visibleDivisions.map(item => [item.fileDivisionId, item.status]));
                setDecisions(initial);
                setSavedDecisions(initial);
            } catch (error) {
                toast.error(error.response?.data?.message ?? 'No se pudo cargar la solicitud.');
            } finally {
                setLoading(false);
            }
        };
        loadRequests();
    }, [schoolYearId, fileCurriculumId, hideApprovedSubjects]);

    const requestedStudent = requests.find(item => String(item.fileCurriculumId) === String(fileCurriculumId));
    const divisions = (requestedStudent?.divisions ?? []).filter(item => !hideApprovedSubjects
        || !(item.isSubjectApproved ?? item.IsSubjectApproved));
    const student = divisions.length > 0 ? requestedStudent : undefined;
    const changedDecisions = useMemo(() => divisions
        .filter(item => decisions[item.fileDivisionId] !== savedDecisions[item.fileDivisionId])
        .map(item => ({ fileDivisionId: item.fileDivisionId, status: decisions[item.fileDivisionId] })),
    [divisions, decisions, savedDecisions]);

    const setDecision = (fileDivisionId, status) => {
        if (isRegistrationClosed) return;
        setDecisions(current => ({ ...current, [fileDivisionId]: status }));
    };

    const setDecisionForAll = status => {
        if (isRegistrationClosed) return;
        setDecisions(current => ({
            ...current,
            ...Object.fromEntries(divisions.map(item => [item.fileDivisionId, status]))
        }));
    };

    const saveDecisions = async () => {
        if (isRegistrationClosed) return;
        if (changedDecisions.length === 0) {
            navigate(`/${ciclosLectivosSlug}/${schoolYearId}/solicitudes-inscripcion`);
            return;
        }
        setSaving(true);
        try {
            const response = await InscriptionRequestsService.review(schoolYearId, changedDecisions);
            if (response.status >= 200 && response.status < 300) {
                setSavedDecisions(current => ({ ...current, ...Object.fromEntries(changedDecisions.map(item => [item.fileDivisionId, item.status])) }));
                toast.success(response.data?.message || 'Cambios guardados.');
                navigate(`/${ciclosLectivosSlug}/${schoolYearId}/solicitudes-inscripcion`);
            }
        } catch (error) {
            toast.error(error.response?.data?.message ?? 'No se pudieron guardar las decisiones.');
        } finally {
            setSaving(false);
        }
    };

    const tableData = divisions.map(item => ({
        fileDivisionId: item.fileDivisionId,
        decisionStatus: decisions[item.fileDivisionId] ?? item.status,
        'Espacio curricular': item.subjectName,
        'División': item.divisionName,
        'Estado': statusLabels[decisions[item.fileDivisionId] ?? item.status] ?? 'Pendiente'
    }));

    return <article className="inscriptionRequestsPage">
        <Sidebar />
        <div className="inscriptionRequestsPageContainer">
            <PathInfo />
            {loading ? <p className="emptyInscriptionRequests">Cargando solicitud...</p> : !student ? <p className="emptyInscriptionRequests">No se encontró la solicitud de este estudiante.</p> : <>
                <h2 className="inscriptionRequestStudentTitle">Legajo {student.fileCode} - {student.lastName}, {student.firstName}</h2>
                {isRegistrationClosed && <p className="inscriptionRegistrationClosedMessage">
                    <span className="material-symbols-outlined inscriptionRegistrationClosedIcon" aria-hidden="true">info</span>
                    <span>El período de inscripción ha finalizado.</span>
                </p>}
                <Table
                    columns={[
                        { name: 'Espacio curricular', width: 280 },
                        { name: 'División', width: 180 },
                        { name: 'Estado', width: 160 }
                    ]}
                    options={isRegistrationClosed ? undefined : [
                        { value: 'absent', title: 'Rechazar', onclick: item => setDecision(item.fileDivisionId, REJECTED) },
                        { value: 'present', title: 'Aceptar', onclick: item => setDecision(item.fileDivisionId, ACCEPTED) },
                        { value: 'resetDecision', title: 'Cancelar decisión', show: item => item.decisionStatus !== PENDING, onclick: item => setDecision(item.fileDivisionId, PENDING) }
                    ]}
                    data={tableData}
                    hiddenColumns={['fileDivisionId', 'decisionStatus']}
                    renderCell={(row, key, value) => key === 'Estado'
                        ? <span className={`inscriptionDecisionStatus inscriptionDecisionStatus-${row.decisionStatus}`}>{value}</span>
                        : undefined}
                />
                {!isRegistrationClosed && <div className="inscriptionRequestsControls">
                    <button type="button" className="add-button acceptAllButton" disabled={saving || divisions.length === 0} onClick={() => setDecisionForAll(ACCEPTED)}>
                        Aceptar todas
                    </button>
                    <button type="button" className="add-button rejectAllButton" disabled={saving || divisions.length === 0} onClick={() => setDecisionForAll(REJECTED)}>
                        Rechazar todas
                    </button>
                    <button type="button" className="add-button saveInscriptionDecisionsButton" disabled={saving || divisions.length === 0} onClick={saveDecisions}>
                        {saving ? 'Guardando...' : 'Guardar cambios'}
                    </button>
                    </div>}
            </>}
            <Footer />
        </div>
    </article>;
};
