import { useEffect, useRef, useState } from "react";
import { Footer } from "../../components/Footer";
import { Table } from "../../components/Table";
import { InputControl } from "../../components/InputControl";
import { Sidebar } from "../../components/Sidebar";
import { StudentModal } from "./StudentModal";
import { DocsModal } from "../modals/DocsModal";
import { DegreesModal } from "../modals/DegreesModal";
import { ContactModal } from "../modals/ContactModal";
import { ObservationModal } from "../modals/ObservationModal";
import { FolderModal } from "./FolderModal";
import StudentService from "../../services/students/StudentService";
import toast from '../../utils/toast';
import { AddExistentPersonModal } from '../modals/AddExistentPersonModal'

import "../../styles/pages/students/Students.css";

export const Students = () => {

    const [modal, setModal] = useState(false);
    const [typeModal, setTypeModal] = useState();
    const [showCreateOptions, setShowCreateOptions] = useState(false);
    const [data, setData] = useState([]);

    const fileInputRef = useRef(null);

    useEffect(() => {
        document.title = "ISPT - Gestión de estudiantes";
        getAllStudents();
    }, []);

    const getAllStudents = async () => {
        try {
            const res = await StudentService.getAllStudents();

            if (res.data.statusCode >= 200 && res.data.statusCode < 300) {
                setData(res.data.object);
            }
        } catch (error) {
            if (error.response && error.response.data) {
                const backendResponse = error.response.data;
                toast.error(backendResponse.message);
            } else {
                toast.error("No se pudo conectar con el servidor.");
            }
        }
    }

   const handleFileChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        // Reset input value so the same file can be selected twice if needed
        e.target.value = null;

        const formData = new FormData();
        formData.append("file", file);

        const loadingToast = toast.loading("Procesando archivo Excel...");

        try {
            const res = await StudentService.importExcel(formData);

            toast.dismiss(loadingToast);

            if (res.data.statusCode >= 200 && res.data.statusCode < 300) {
                toast.success(res.data.message || "¡Estudiantes importados con éxito!");
                getAllStudents(); // Refresh table data
            }
        } catch (error) {
            toast.dismiss(loadingToast);
            if (error.response && error.response.data) {
                toast.error(error.response.data.message);
            } else {
                toast.error("Hubo un error al intentar importar el archivo.");
            }
        }
    };

    return (
        <article className="studentsPage">
            {modal ? <div className="modalBackground">{typeModal}</div> : <></>}
            <Sidebar />

            <input 
                type="file" 
                ref={fileInputRef} 
                style={{ display: "none" }} 
                accept=".xlsx, .xls"
                onChange={handleFileChange}
            />

            <div className="studentsPageContainer">
                <div className="controls">
                    <InputControl icon={"search"} type={"search"}></InputControl>
                    <div className="createControl">
                        <button className="add-button-student" onClick={() => setShowCreateOptions(prev => !prev)}>
                            <span className="material-symbols-outlined">add_circle</span>Añadir estudiante
                        </button>
                        <div className={`btn-select ${showCreateOptions ? "show" : ""}`}>
                            <button type="button"
                                onClick={() => {
                                    setTypeModal(<StudentModal setModal={setModal} typeModal={1} getAllStudents={getAllStudents} />);
                                    setModal(true);
                                    setShowCreateOptions(false);
                                }}>
                                Añadir nueva persona al sistema
                            </button>
                            <button type="button"
                                onClick={() => {
                                    setTypeModal(<AddExistentPersonModal setModal={setModal} typeModal={"student"} getAll={getAllStudents} />);
                                    setModal(true);
                                    setShowCreateOptions(false);
                                }}>
                                Añadir una persona existente a estudiantes
                            </button>
                            <button type="button"
                                onClick={() => {
                                    setShowCreateOptions(false);
                                    fileInputRef.current.click(); // Trigger native file picker
                                }}>
                                Importar estudiantes desde Excel (.xlsx)
                            </button>
                        </div>
                    </div>
                </div>
                <div className="tableContainer">
                    <Table
                        columns={[
                            {
                                name: "N° de documento",
                                width: 80
                            },
                            {
                                name: "Tipo de documento",
                                width: 80
                            },
                            {
                                name: "Apellido",
                                width: 100
                            },
                            {
                                name: "Nombre",
                                width: 100
                            },
                        ]} showId={false}
                        options={[
                            {
                                value: "eye", onclick: (obj) => {
                                    setTypeModal(<StudentModal setModal={setModal} typeModal={2} studentId={obj.id} />);
                                    setModal(true);
                                }
                            },
                            {
                                value: "edit", onclick: (obj) => {
                                    setTypeModal(<StudentModal setModal={setModal} typeModal={3} studentId={obj.id}
                                        getAllStudents={getAllStudents} />);
                                    setModal(true);
                                }
                            },
                            // EN FOLDER FALTA DOCS
                            {
                                value: "folder", onclick: (obj) => {
                                    setTypeModal(<FolderModal setModal={setModal} studentId={obj.id} />);
                                    setModal(true);
                                }
                            },
                            {
                                value: "degrees", onclick: (obj) => {
                                    setTypeModal(<DegreesModal setModal={setModal} personId={obj.id} />);
                                    setModal(true);
                                }
                            },
                            {
                                value: "contact", onclick: (obj) => {
                                    setTypeModal(<ContactModal setModal={setModal} personId={obj.id} />);
                                    setModal(true);
                                }
                            },
                            {
                                value: "observation", onclick: (obj) => {
                                    setTypeModal(<ObservationModal setModal={setModal} requestId={obj.id} sendTo={"person"} />);
                                    setModal(true);
                                }
                            },
                        ]}
                        data={data} />
                </div>
                <Footer />
            </div>
        </article>
    );
}