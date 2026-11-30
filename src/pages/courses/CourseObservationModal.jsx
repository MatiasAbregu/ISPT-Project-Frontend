import React, { useContext, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { InputControl } from '../../components/InputControl';
import '../../styles/pages/modals/ObservationModal.css';
import { UserContext } from '../../context/UserProvider';
import TeacherCourses from '../../services/courses/TeacherCourses';
import toast from '../../utils/toast';

export const CourseObservationModal = ({ setModal, fileDivisionId }) => {
    const [showEdit, setShowEdit] = useState(false);
    const { user } = useContext(UserContext);
    const { register, handleSubmit, reset } = useForm({
        defaultValues: { observation: '' }
    });

    const getObservation = async () => {
        try {
            const response = await TeacherCourses.getFileDivisionObservation(fileDivisionId);
            if (response.data.statusCode >= 200 && response.data.statusCode < 300) {
                const result = response.data.object;
                reset({ observation: result?.observation ?? result?.Observation ?? '' });
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'No se pudo cargar la observación del cursado.');
        }
    };

    useEffect(() => {
        getObservation();
    }, [fileDivisionId]);

    const updateObservation = async ({ observation }) => {
        try {
            const response = await TeacherCourses.updateFileDivisionObservation({
                fileDivisionId,
                observation,
                updatedById: user?.id || user?.ID
            });
            if (response.data.statusCode >= 200 && response.data.statusCode < 300) {
                toast.success(response.data.object || 'Observación guardada.');
                setShowEdit(false);
                await getObservation();
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'No se pudo guardar la observación del cursado.');
        }
    };

    return (
        <article className="observationModal">
            <span className="material-symbols-outlined close" onClick={() => setModal(false)}>cancel</span>
            <h4>Observaciones del cursado</h4>
            <div className="observationFormContainer">
                <form onSubmit={handleSubmit(updateObservation)}>
                    <InputControl
                        type="textarea"
                        icon="visibility"
                        register={register}
                        data="observation"
                        readonly={!showEdit}
                    >
                        Observaciones
                    </InputControl>
                    <div className="buttonContainer">
                        <span
                            className="material-symbols-outlined edit"
                            onClick={() => setShowEdit(previous => !previous)}
                            title={showEdit ? 'Cancelar edición' : 'Editar observación'}
                        >
                            {showEdit ? 'cancel' : 'edit'}
                        </span>
                        {showEdit ? (
                            <button type="submit" className="add-button">
                                <span className="material-symbols-outlined">save</span> Guardar cambios
                            </button>
                        ) : null}
                    </div>
                </form>
            </div>
        </article>
    );
};
