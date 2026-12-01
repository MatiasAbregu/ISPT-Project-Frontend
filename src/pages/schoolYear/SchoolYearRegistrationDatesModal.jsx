import React from 'react';
import { DateControl } from '../../components/DateControl';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import SchoolYearRegistrationDatesYUP from '../../schemas/schoolYear/SchoolYearRegistrationDatesYUP';
import SchoolYearService from '../../services/schoolYears/SchoolYearService';
import toast from '../../utils/toast';
import '../../styles/pages/schoolYear/SchoolYearModal.css';

const toLocalDate = value => {
    if (!value) return null;
    const [year, month, day] = String(value).slice(0, 10).split('-').map(Number);
    if (![year, month, day].every(Number.isFinite)) return null;
    const date = new Date(year, month - 1, day);
    return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day ? date : null;
};

export const SchoolYearRegistrationDatesModal = ({ setModal, getAll, schoolYear }) => {
    const { handleSubmit, formState: { errors }, setValue, getValues, watch } = useForm({
        resolver: yupResolver(SchoolYearRegistrationDatesYUP),
        defaultValues: {
            StartDate: toLocalDate(schoolYear.startDate ?? schoolYear.StartDate),
            EndDate: toLocalDate(schoolYear.endDate ?? schoolYear.EndDate)
        }
    });

    const onSubmit = async dates => {
        try {
            const response = await SchoolYearService.updateRegistrationDates(schoolYear.id ?? schoolYear.Id, {
                StartDate: dates.StartDate,
                EndDate: dates.EndDate
            });
            toast.success(response.data?.message || 'Fechas de inscripción actualizadas.');
            setModal(false);
            await getAll();
        } catch (error) {
            toast.error(error.response?.data?.message ?? 'No se pudieron actualizar las fechas de inscripción.');
        }
    };

    return (
        <article className="schoolYearModal">
            <span className="material-symbols-outlined close" role="button" tabIndex={0} aria-label="Cerrar"
                onClick={() => setModal(false)}
                onKeyDown={event => (event.key === 'Enter' || event.key === ' ') && setModal(false)}>
                cancel
            </span>
            <h4>Editar fechas de inscripción</h4>
            <div className="schoolYearFormContainer">
                <form className="schoolYearForm" onSubmit={handleSubmit(onSubmit)}>
                    <DateControl icon="calendar_month" data="StartDate" setValue={setValue} getValues={getValues}
                        value={watch('StartDate')} error={errors.StartDate}>
                        Fecha de inicio de inscripción *
                    </DateControl>
                    <DateControl icon="calendar_month" data="EndDate" setValue={setValue} getValues={getValues}
                        value={watch('EndDate')} error={errors.EndDate}>
                        Fecha de fin de inscripción *
                    </DateControl>
                    <button type="submit" className="add-button">
                        <span className="material-symbols-outlined">save</span> Guardar cambios
                    </button>
                </form>
            </div>
        </article>
    );
};
