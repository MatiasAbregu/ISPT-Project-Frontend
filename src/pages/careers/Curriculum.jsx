import React, { useContext, useEffect, useState } from 'react'
import '../../styles/pages/careers/Curriculum.css';
import { InputControl } from '../../components/InputControl';
import { Table } from '../../components/Table';
import { Footer } from '../../components/Footer';
import { Sidebar } from '../../components/Sidebar';
import { CurriculumModal } from './CurriculumModal';
import { PathInfo } from '../../components/PathInfo';
import { UserContext } from '../../context/UserProvider';
import CurriculumService from '../../services/careers/CurriculumService';
import { useParams } from 'react-router';
import { useNavigate } from 'react-router-dom';
import toast from '../../utils/toast';

export const Curriculum = () => {

  const [modal, setModal] = useState(false);
  const [typeModal, setTypeModal] = useState();
  const { user } = useContext(UserContext);
  const navigate = useNavigate();
  const [data, setData] = useState([]);
  const { id } = useParams();
  const { carreraSlug } = useParams();

  useEffect(() => {
    document.title = "ISPT - Gestión de plan de estudio";
    getAllCurriculums();
  }, []);

  const getAllCurriculums = async () => {
    try {
      const response = await CurriculumService.getByCareerId(id);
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
  }



  return (
    <article className='curriculumPage'>
      <Sidebar />
      {modal ? <div className="modalBackground">{typeModal}</div> : <></>}
      <div className="curriculumPageContainer">
        <PathInfo />
        <div className="controls">
          <InputControl icon={"search"} type={"search"}></InputControl>
          {
            user?.roles.includes("Directivo") ?
              <button type="button" className="add-button"
                onClick={() => { setTypeModal(<CurriculumModal setModal={setModal} typeModal="add" getByCareerId={getAllCurriculums} careerId={id} />); setModal(true); }}>
                <span className="material-symbols-outlined">add_circle</span>Añadir plan de estudio
              </button> : undefined
          }
        </div>
        <Table
          columns={[{
            name: "Resolución",
            width: 100
          },
          {
            name: "Duración",
            width: 100
          },
          {
            name: "Fecha en qué entro en vigencia",
            width: 100
          },
          {
            name: "Fecha dónde terminó",
            width: 110
          }
          ]}
          options={user?.roles.includes("Directivo") ?
            [{
              value: "academicYear",
              onclick: (obj) => {
                const safeNombre = obj.resolution.replace("/", "_");
                navigate(`/${carreraSlug}/${id}/plan-de-estudio:${safeNombre}/${obj.id}/espacios-curriculares`)
              }
            },
            {
              value: "edit", onclick: (obj) => {
                setTypeModal(
                  <CurriculumModal setModal={setModal} typeModal="edit" getByCareerId={getAllCurriculums} curriculumId={obj.id}
                    careerId={id} />);
                setModal(true);
              }
            }]
            : [{
              value: "academicYear",
              onclick: (obj) => {
                const safeNombre = obj.resolution.replace("/", "_");
                navigate(`/${carreraSlug}/${id}/plan-de-estudio:${safeNombre}/${obj.id}/espacios-curriculares`)
              }
            }]
          }
          showId={false}
          data={data}
        />
        <Footer />
      </div>
    </article>
  )
}
