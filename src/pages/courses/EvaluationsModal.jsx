import React, { useContext, useEffect } from 'react'
import '../../styles/pages/courses/EvaluationsModal.css'
import { InputControl } from '../../components/InputControl'
import { DateControl } from '../../components/DateControl'
import { ComboControl } from '../../components/ComboControl'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import toast from '../../utils/toast'
import { UserContext } from '../../context/UserProvider'
import EvaluationsCourse from '../../services/courses/EvaluationsCourse'
import EvaluationYUP from '../../schemas/courses/EvaluationYUP'

export const EvaluationsModal = ({ setModal, divisionId, getAllEvaluations, evaluations = [] }) => {

    const { user } = useContext(UserContext);

    const {
        register,
        handleSubmit,
        setValue,
        getValues,
        watch,
        clearErrors,
        formState: { errors }
    } = useForm({
        resolver: yupResolver(EvaluationYUP),
        defaultValues: {
            date: null,
            type: null,
            number: "",
            recoveredEvaluationId: null
        }
    });

    const selectedType = Number(watch("type"));
    const selectedOriginalId = watch("recoveredEvaluationId");
    const selectedOriginal = evaluations.find(item => Number(item.id) === Number(selectedOriginalId));
    const isRecovery = selectedType === 3;

    useEffect(() => {
        if (isRecovery && selectedOriginal) {
            setValue("number", selectedOriginal.number, { shouldValidate: true });
        } else if (!isRecovery) {
            setValue("recoveredEvaluationId", null);
        }
    }, [isRecovery, selectedOriginal?.id, selectedOriginal?.number, setValue]);

    const onSubmit = async (formData) => {
        try {
            const payload = {
                createdById: user.id || user.ID,
                divisionId: Number(divisionId),
                date: formData.date,
                type: Number(formData.type),
                number: Number(formData.number),
                recoveredEvaluationId: isRecovery ? Number(formData.recoveredEvaluationId) : null
            };

            const response = await EvaluationsCourse.createEvaluation(payload);
            if (response.data.statusCode >= 200 && response.data.statusCode < 300) {
                toast.success(response.data.object || "¡Instancia evaluativa creada con éxito!");
                setModal(false);
                if (typeof getAllEvaluations === 'function') {
                    await getAllEvaluations();
                }
            }
        } catch (error) {
            console.error(error);
            if (error.response?.data) {
                toast.error(error.response.data.message);
            } else {
                toast.error("No se pudo conectar con el servidor.");
            }
        }
    };

    return (
        <article className="evaluationsModal">
            <span className="material-symbols-outlined close" onClick={() => setModal(false)}>cancel</span>
            <h4>Agregar nueva instancia evaluativa</h4>
            <div className="evaluationsContainer">
                <form className="evaluationsForm" onSubmit={handleSubmit(onSubmit)}>
                    <DateControl
                        icon={"calendar_month"}
                        data={"date"}
                        setValue={setValue}
                        getValues={getValues}
                        clearErrors={clearErrors}
                        error={errors.date}
                    >
                        Seleccione la fecha *
                    </DateControl>

                    <ComboControl
                        icon={"quiz"}
                        data={"type"}
                        setValue={setValue}
                        getValues={getValues}
                        value={watch("type")}
                        clearErrors={clearErrors}
                        error={errors.type}
                        returnKey={true}
                        options={[
                            { key: 1, value: "Práctico" },
                            { key: 2, value: "Parcial" },
                            { key: 3, value: "Recuperatorio" }
                        ]}
                    >
                        Ingrese el tipo *
                    </ComboControl>

                    {isRecovery && <ComboControl
                        icon={"assignment_return"}
                        data={"recoveredEvaluationId"}
                        setValue={setValue}
                        getValues={getValues}
                        value={watch("recoveredEvaluationId")}
                        clearErrors={clearErrors}
                        error={errors.recoveredEvaluationId}
                        returnKey={true}
                        options={evaluations.filter(item => item.type !== "Recuperatorio").map(item => ({
                            key: item.id,
                            value: `${item.type} ${item.number}`
                        }))}
                    >
                        Seleccione la instancia a recuperar *
                    </ComboControl>}

                    <InputControl
                        type={"number"}
                        icon={"counter_1"}
                        data={"number"}
                        register={register}
                        value={isRecovery ? selectedOriginal?.number ?? "" : undefined}
                        readonly={isRecovery}
                        error={errors.number}
                    >
                        {isRecovery ? "Número de la instancia recuperada" : "Ingrese el número *"}
                    </InputControl>

                    <button type="submit" className="add-button">
                        <span className="material-symbols-outlined">save</span>
                        Crear instancia evaluativa
                    </button>
                </form>
            </div>
        </article>
    )
}
