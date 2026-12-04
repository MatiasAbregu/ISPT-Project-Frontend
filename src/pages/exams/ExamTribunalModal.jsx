import React, { useEffect, useState, useMemo, useCallback } from 'react'
import { SearchComboControl } from '../../components/SearchComboControl'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import TribunalFinalExamYUP from '../../schemas/exams/TribunalFinalExamYUP'
import TeacherService from '../../services/teachers/TeacherService'
import PositionService from '../../services/positions/PositionService'
import toast from '../../utils/toast'

import '../../styles/pages/exams/ExamTribunalModal.css'

export const ExamTribunalModal = ({ setModal, setData, initialData = {}, readOnly = false }) => {

    const parseId = (val) => (val !== null && val !== undefined && val !== '' ? Number(val) : null);

    const { handleSubmit, formState: { errors }, reset, setValue, watch } =
        useForm({
            resolver: yupResolver(TribunalFinalExamYUP),
            defaultValues: {
                PresidentId: null,
                Vocal1Id: null,
                Vocal2Id: null
            }
        });

    const [dataPersonal, setDataPersonal] = useState([]);
    const [loading, setLoading] = useState(true);

    const presidentId = watch("PresidentId");
    const vocal1Id = watch("Vocal1Id");
    const vocal2Id = watch("Vocal2Id");

    const getAllPersonal = async () => {
        try {
            setLoading(true);
            const [teachersResult, positionsResult] = await Promise.allSettled([
                TeacherService.getAllTeachers(),
                PositionService.getAllPersonal()
            ]);
            const uniquePersonalMap = new Map();

            const addPeople = (response, kind) => {
                if (response?.data?.statusCode < 200 || response?.data?.statusCode >= 300) return;
                (response.data.object ?? []).forEach(person => {
                    const personId = Number(person.personId ?? person.PersonId ?? person.id ?? person.Id
                        ?? person.teacherId ?? person.TeacherId ?? person.personalId ?? person.PersonalId);
                    const documentNumber = person.documentNumber ?? person.DocumentNumber;
                    if (!Number.isFinite(personId) || personId <= 0) return;

                    const firstName = person.firstname ?? person.Firstname ?? '';
                    const lastName = person.lastname ?? person.Lastname ?? '';
                    const roleName = person.roleName ?? person.RoleName;
                    const key = `person-${personId}`;
                    const existing = uniquePersonalMap.get(key);
                    const roles = new Set(existing?.roles ?? []);
                    roles.add(kind === 'teacher' ? 'Docente' : (roleName || 'Persona con cargo'));
                    uniquePersonalMap.set(key, {
                        key: personId,
                        firstName: existing?.firstName || firstName,
                        lastName: existing?.lastName || lastName,
                        documentNumber: existing?.documentNumber || documentNumber,
                        roles
                    });
                });
            };

            if (teachersResult.status === 'fulfilled') addPeople(teachersResult.value, 'teacher');
            if (positionsResult.status === 'fulfilled') addPeople(positionsResult.value, 'position');

            setDataPersonal(Array.from(uniquePersonalMap.values()).map(person => ({
                key: person.key,
                value: `${person.lastName}, ${person.firstName}${person.documentNumber ? ` | DNI: ${person.documentNumber}` : ''} | ${Array.from(person.roles).join(' · ')}`
            })).sort((a, b) => a.value.localeCompare(b.value, 'es')));

            if (teachersResult.status === 'rejected' && positionsResult.status === 'rejected') {
                toast.error('No se pudieron cargar docentes ni personas con cargo para el tribunal.');
            } else if (teachersResult.status === 'rejected' || positionsResult.status === 'rejected') {
                toast.error('No se pudo cargar una de las listas de integrantes del tribunal.');
            }
        } catch (error) {
            if (error.response?.data) {
                toast.error(error.response.data.message);
            } else {
                toast.error('No se pudieron cargar los integrantes del tribunal.');
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (readOnly) {
            const people = [
                ['PresidentId', 'PresidentName'],
                ['Vocal1Id', 'Vocal1Name'],
                ['Vocal2Id', 'Vocal2Name']
            ].map(([idKey, nameKey]) => ({
                key: parseId(initialData[idKey]),
                value: initialData[nameKey] ?? ''
            })).filter(person => person.key && person.value);
            setDataPersonal(people);
            setLoading(false);
            return;
        }
        getAllPersonal();
    }, [readOnly, initialData]);

    // Se cargan los valores extraídos directamente de initialData cuando termina de cargar el personal
    useEffect(() => {
        if (!loading && initialData) {
            const pres = parseId(initialData.presidentId ?? initialData.PresidentId);
            const voc1 = parseId(initialData.vocal1Id ?? initialData.Vocal1Id);
            const voc2 = parseId(initialData.vocal2Id ?? initialData.Vocal2Id);

            reset({
                PresidentId: pres,
                Vocal1Id: voc1,
                Vocal2Id: voc2
            });
        }
    }, [loading, initialData, reset]);

    const presidentOptions = useMemo(() =>
        dataPersonal.filter(p => p.key !== parseId(vocal1Id) && p.key !== parseId(vocal2Id)),
        [dataPersonal, vocal1Id, vocal2Id]);

    const vocal1Options = useMemo(() =>
        dataPersonal.filter(p => p.key !== parseId(presidentId) && p.key !== parseId(vocal2Id)),
        [dataPersonal, presidentId, vocal2Id]);

    const vocal2Options = useMemo(() =>
        dataPersonal.filter(p => p.key !== parseId(presidentId) && p.key !== parseId(vocal1Id)),
        [dataPersonal, presidentId, vocal1Id]);

    const handleSetPresident = useCallback((val) => {
        setValue("PresidentId", parseId(val), { shouldValidate: true });
    }, [setValue]);

    const handleSetVocal1 = useCallback((val) => {
        setValue("Vocal1Id", parseId(val), { shouldValidate: true });
    }, [setValue]);

    const handleSetVocal2 = useCallback((val) => {
        setValue("Vocal2Id", parseId(val), { shouldValidate: true });
    }, [setValue]);

    const handleClear = () => {
        reset({
            PresidentId: null,
            Vocal1Id: null,
            Vocal2Id: null
        });
    };

    const onSubmit = async (formData) => {
        setData({
            PresidentId: parseId(formData.PresidentId),
            Vocal1Id: parseId(formData.Vocal1Id),
            Vocal2Id: parseId(formData.Vocal2Id)
        });
        setModal(false);
    };

    return (
        <form className='formTribunal' onSubmit={handleSubmit(onSubmit, (errors) => console.log(errors))}>
            <span className="material-symbols-outlined back" onClick={() => setModal(false)}>arrow_back</span>
            <SearchComboControl
                icon={"person"}
                options={presidentOptions}
                returnKey={true}
                value={presidentId}
                setOption={handleSetPresident}
                error={errors.PresidentId}
                readOnly={readOnly}
            >
                Seleccione el titular de la mesa *
            </SearchComboControl>
            <SearchComboControl
                icon={"person"}
                options={vocal1Options}
                returnKey={true}
                value={vocal1Id}
                setOption={handleSetVocal1}
                error={errors.Vocal1Id}
                readOnly={readOnly}
            >
                Seleccione el responsable vocal N°1 de la mesa
            </SearchComboControl>
            <SearchComboControl
                icon={"person"}
                options={vocal2Options}
                returnKey={true}
                value={vocal2Id}
                setOption={handleSetVocal2}
                error={errors.Vocal2Id}
                readOnly={readOnly}
            >
                Seleccione el responsable vocal N°2 de la mesa
            </SearchComboControl>
            {
                !readOnly ?
                    <div className='btn-box'>
                        <button className='cleanBtn' type="button" onClick={handleClear}>
                            <span className="material-symbols-outlined">
                                delete
                            </span>
                            Limpiar elecciones
                        </button>
                        <button className='saveBtn' type="submit">
                            <span className="material-symbols-outlined">
                                save
                            </span>
                            Registrar tribunal
                        </button>
                    </div> : undefined
            }
        </form>
    );
};
