import React, { useContext, useEffect, useState } from 'react'
import '../../styles/pages/schoolYear/SchoolYearSections.css';
import { InputControl } from '../../components/InputControl';
import { Table } from '../../components/Table';
import { Footer } from '../../components/Footer';
import { Sidebar } from '../../components/Sidebar';
import { UserContext } from '../../context/UserProvider';
import { PathInfo } from '../../components/PathInfo';
import { useNavigate } from 'react-router-dom';
import { useParams } from 'react-router-dom';
import DivisionService from '../../services/careers/DivisionService';
import toast from 'react-hot-toast';

export const SchoolYearSections = () => {

    const [modal, setModal] = useState(false);
    const [typeModal, setTypeModal] = useState();
    const { id } = useParams();
    const { idSubject } = useParams();
    const { user } = useContext(UserContext);
    const navigate = useNavigate();
    const [data, setData] = useState([]);
    const {ciclosLectivosSlug} = useParams();
    const {espaciosCurricularesSlug} = useParams();
    
    useEffect(() => {
        document.title = "ISPT - Gestión de ciclos lectivos";
        getBySchoolYearSubject();
    }, []);

    const getBySchoolYearSubject = async () => {
        try {
            const response = await DivisionService.getBySchoolYearSubject(id, idSubject);
            if (response.data.statusCode >= 200 && response.data.statusCode < 300) {
                setData(response.data.object);
            }
        } catch (error) {
            console.log(error);
            if (error.response && error.response.data) {
                const backendResponse = error.response.data;
                toast.error(backendResponse.message);
            } else {
                toast.error("No se pudo conectar con el servidor.");
            }
        }
    };

    const unlockDivision = async (division) => {
        if (!window.confirm(`¿Desbloquear el cursado ${division.name}? El docente podrá volver a modificar sus notas y asistencias.`)) return;
        try {
            const response = await DivisionService.unlock(division.id);
            if (response.data.statusCode >= 200 && response.data.statusCode < 300) {
                toast.success(response.data.object || response.data.message || "Cursado desbloqueado.");
                await getBySchoolYearSubject();
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "No se pudo desbloquear el cursado.");
        }
    };

    return (
        <article className='schoolYearSectionsPage'>
            <Sidebar />
            {modal ? <div className="modalBackground">{typeModal}</div> : <></>}
            <div className='schoolYearSectionsPageContainer'>
                <PathInfo />
                <div className="controls">
                    <InputControl icon={"search"} type={"search"}></InputControl>
                </div>
                <Table
                    columns={[
                        {
                            name: "División",
                            width: 120
                        },
                        {
                            name: "Docente",
                            width: 120
                        },
                        {
                            name: "Cantidad de alumnos",
                            width: 120
                        }
                    ]}
                    options={[
                        { value: "eye", onclick: (obj) => { navigate(`/${ciclosLectivosSlug}/${id}/${espaciosCurricularesSlug}/${idSubject}/divisiones:${obj.name}/${obj.id}/estudiantes`) } },
                        { value: "schedule", onclick: (obj) => { navigate(`/${ciclosLectivosSlug}/${id}/${espaciosCurricularesSlug}/${idSubject}/divisiones:${obj.name}/${obj.id}/horarios`) }},
                        { value: "iefi", show: (obj) => obj.isClosed, onclick: (obj) => { navigate(`/${ciclosLectivosSlug}/${id}/${espaciosCurricularesSlug}/${idSubject}/divisiones:${obj.name}/${obj.id}/iefi`) } },
                        ...(user?.roles?.includes("Directivo") ? [{
                            value: "unlock",
                            title: "Desbloquear cursado",
                            show: (obj) => obj.isClosed,
                            onclick: unlockDivision
                        }] : [])
                    ]}
                    data={data}
                    hiddenColumns={["isClosed"]}
                    showId={false}
                />
                <Footer />
            </div>
        </article>
    )
}
