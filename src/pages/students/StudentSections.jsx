import React, { useCallback, useContext, useEffect, useState } from 'react';
import '../../styles/pages/students/StudentSections.css';
import { InputControl } from '../../components/InputControl';
import { Table } from '../../components/Table';
import { Footer } from '../../components/Footer';
import { Sidebar } from '../../components/Sidebar';
import { PathInfo } from '../../components/PathInfo';
import { useParams } from 'react-router-dom';
import StudentService from '../../services/students/StudentService';
import toast from '../../utils/toast';
import { UserContext } from '../../context/UserProvider';
import { ExtendRegularityModal } from './ExtendRegularityModal';

const statusLabels = {
    SinCursar: 'Sin cursar',
    Regular: 'Regular',
    Aprobado: 'Aprobado',
    Libre: 'Libre',
    Recursando: 'Recursando'
};

const formatDate = value => {
    const match = String(value ?? '').match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!match) return '—';
    const [, year, month, day] = match;
    return new Intl.DateTimeFormat('es-AR').format(new Date(Number(year), Number(month) - 1, Number(day)));
};

const hasExpirationPassed = value => {
    const match = String(value ?? '').match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!match) return false;
    const [, year, month, day] = match;
    const expiration = new Date(Number(year), Number(month) - 1, Number(day));
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return expiration < today;
};

const getRisk = (average, attendance) => {
    if (average == null && attendance == null) return 'Sin datos';
    if ((attendance != null && attendance < 75) || (average != null && average < 4)) return 'Alto';
    if ((attendance != null && attendance < 85) || (average != null && average < 6)) return 'Medio';
    return 'Bajo';
};

export const StudentSections = () => {
    const { id: fileId } = useParams();
    const [data, setData] = useState([]);
    const [selectedCourse, setSelectedCourse] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const { user, activeRole } = useContext(UserContext);
    const currentRole = user?.roles?.includes(activeRole) ? activeRole : user?.roles?.[0];

    const loadCourses = useCallback(async () => {
        try {
            const response = await StudentService.getCoursesByFileId(fileId);
            const rows = response.data?.object ?? [];
            setData(rows.map(row => {
                const average = row.average ?? row.Average;
                const attendance = row.attendancePercentage ?? row.AttendancePercentage;
                const status = row.status ?? row.Status;
                const expiration = row.regularityExpirationDate ?? row.RegularityExpirationDate;
                return {
                    fileDivisionId: row.fileDivisionId ?? row.FileDivisionId,
                    espacioCurricular: row.subject ?? row.Subject,
                    division: row.division ?? row.Division,
                    anioLectivo: row.schoolYear ?? row.SchoolYear,
                    estado: statusLabels[status] ?? (status ?? 'Sin datos'),
                    vencimientoRegularidad: expiration ? formatDate(expiration) : '—',
                    fechaVencimiento: expiration,
                    puedeExtender: Boolean(expiration) && (
                        ['Regular', 'Promocional'].includes(status)
                        || (status === 'Libre' && hasExpirationPassed(expiration))
                    ),
                    riesgo: getRisk(average, attendance)
                };
            }));
        } catch (error) {
            setData([]);
            toast.error(error.response?.data?.message || 'No se pudieron cargar los espacios curriculares del legajo.');
        }
    }, [fileId]);

    useEffect(() => {
        document.title = 'ISPT - Espacios curriculares del legajo';
        if (fileId) loadCourses();
    }, [fileId, loadCourses]);

    const openExtendRegularity = course => {
        setSelectedCourse(course);
        setIsModalOpen(true);
    };

    return (
        <article className='studentSectionsPage'>
            <Sidebar />
            {isModalOpen && selectedCourse && <div className="modalBackground">
                <ExtendRegularityModal
                    setModal={setIsModalOpen}
                    fileDivisionId={selectedCourse.fileDivisionId}
                    subject={selectedCourse.espacioCurricular}
                    expirationDate={selectedCourse.fechaVencimiento}
                    onSaved={loadCourses}
                />
            </div>}
            <div className='studentSectionsPageContainer'>
                <PathInfo />
                <div className="controls">
                    <InputControl icon="search" type="search" />
                </div>
                <Table
                    columns={[
                        { name: 'Espacio curricular', width: 180 },
                        { name: 'División', width: 120 },
                        { name: 'Año lectivo', width: 120 },
                        { name: 'Estado', width: 120 },
                        { name: 'Vence regularidad', width: 160 },
                        { name: 'Riesgo', width: 120 }
                    ]}
                    data={data}
                    options={currentRole === 'Directivo' ? [{
                        value: 'extendRegularity',
                        show: row => row.puedeExtender,
                        onclick: openExtendRegularity
                    }] : undefined}
                    hiddenColumns={['fileDivisionId', 'fechaVencimiento', 'puedeExtender']}
                />
                <Footer />
            </div>
        </article>
    );
};
