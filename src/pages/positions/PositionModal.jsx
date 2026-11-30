import React, { useContext, useEffect, useRef, useState } from 'react'
import '../../styles/pages/positions/PositionModal.css'
import { InputControl } from '../../components/InputControl'
import { ComboControl } from '../../components/ComboControl'
import { DateControl } from '../../components/DateControl'
import { StepsControl } from '../../components/StepsControl'
import { yupResolver } from '@hookform/resolvers/yup'
import { useForm } from 'react-hook-form'
import StrictPersonYUP from '../../schemas/person-schemas/StrictPersonYUP'
import { UserContext } from '../../context/UserProvider'
import PositionService from '../../services/positions/PositionService'
import toast from '../../utils/toast'

const provinces = {
    "Argentina": [{ key: 1, value: "Córdoba" }, { key: 2, value: "Buenos Aires" }, { key: 3, value: "Mendoza" }],
    "Chile": [{ key: 1, value: "Santiago" }, { key: 2, value: "Valparaíso" }, { key: 3, value: "Concepción" }],
    "Perú": [{ key: 1, value: "Lima" }, { key: 2, value: "Arequipa" }, { key: 3, value: "Cusco" }],
    "Bolivia": [{ key: 1, value: "Andrés Ibáñez" }, { key: 2, value: "Murillo" }, { key: 3, value: "Cercado" }],
    "Paraguay": [{ key: 1, value: "Asunción" }, { key: 2, value: "Ciudad del Este" }, { key: 3, value: "Encarnación" }],
    "Uruguay": [{ key: 1, value: "Montevideo" }, { key: 2, value: "Canelones" }, { key: 3, value: "Maldonado" }],
    "Brasil": [{ key: 1, value: "São Paulo" }, { key: 2, value: "Río de Janeiro" }, { key: 3, value: "Minas Gerais" }],
    "Ecuador": [{ key: 1, value: "Quito" }, { key: 2, value: "Guayas" }, { key: 3, value: "Manabí" }],
    "Colombia": [{ key: 1, value: "Medellín" }, { key: 2, value: "Cali" }, { key: 3, value: "Bogota" }],
    "Venezuela": [{ key: 1, value: "Caracas" }, { key: 2, value: "Maracaibo" }, { key: 3, value: "Cumaná" }]
};

export const PositionModal = ({ setModal, typeModal, personId = 0, getAllPersonal }) => {
    const [step, setStep] = useState(0);
    const [countrySelected, setCountrySelected] = useState("");
    const countryInitialized = useRef(false);
    const { user } = useContext(UserContext);

    const { register, handleSubmit, formState: { errors }, setValue, getValues, clearErrors, reset, watch, setError } = useForm({
        resolver: yupResolver(StrictPersonYUP),
        shouldUnregister: false
    });

    const documentNumber = watch("documentNumber");
    const cuil = watch("cuil");
    const previousCuil = useRef(cuil);

    useEffect(() => {
        const cuilChanged = previousCuil.current !== cuil;
        previousCuil.current = cuil;
        const digits = (cuil ?? "").replace(/\D/g, "");
        const allowedPrefixes = ["20", "23", "24", "27"];
        const prefix = digits.slice(0, 2);
        const prefixIsPossible = digits.length === 0 || (digits.length === 1
            ? allowedPrefixes.some(allowed => allowed.startsWith(digits))
            : allowedPrefixes.includes(prefix));

        if (!prefixIsPossible) {
            setError("cuil", { type: "cuil-prefix", message: "El prefijo del CUIL debe ser 20, 23, 24 o 27" });
        } else if (/^(20|23|24|27)\d{9}$/.test(digits) && /^\d{8}$/.test(documentNumber ?? "") && digits.slice(2, 10) !== String(documentNumber)) {
            setError("cuil", { type: "cuil-dni", message: "Los 8 dígitos centrales del CUIL deben coincidir con el DNI" });
        } else if (errors.cuil?.type === "cuil-digit" && !cuilChanged) {
            return;
        } else if (["cuil-dni", "cuil-prefix", "cuil-digit", "matches"].includes(errors.cuil?.type)) {
            clearErrors("cuil");
        }
    }, [cuil, documentNumber, setError, clearErrors, errors.cuil?.type]);

    const validateEmailOnBlur = () => {
        const value = getValues("contactDTO.email") ?? "";
        const atIndex = value.indexOf("@");
        if (!value) {
            if (errors.contactDTO?.email?.type === "email-domain") clearErrors("contactDTO.email");
            return;
        }
        if (atIndex < 1 || atIndex !== value.lastIndexOf("@")) {
            setError("contactDTO.email", { type: "email-domain", message: "El email debe contener un @ válido" });
            return;
        }
        const domain = value.slice(atIndex + 1);
        const extension = domain.split(".").pop();
        if (!domain.includes(".") || !/^[A-Za-z]{2,}$/.test(extension)) {
            setError("contactDTO.email", { type: "email-domain", message: "El dominio debe tener una extensión válida después del punto (al menos 2 letras)" });
        } else if (!/^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(value)) {
            setError("contactDTO.email", { type: "email-domain", message: "Ingrese un formato de correo válido" });
        } else {
            clearErrors("contactDTO.email");
        }
    };

    const handleCountryChange = (country) => {
        if (countryInitialized.current && countrySelected !== country) {
            setValue("locationDTO.province", null, { shouldValidate: true, shouldDirty: true });
            clearErrors("locationDTO.province");
        }
        countryInitialized.current = true;
        setCountrySelected(country);
    };

    useEffect(() => {
        if (personId != 0) getPositionById(personId);
    }, [personId]);

    // REQUESTS
    // POST
    const createOrUpdatePosition = async (data) => {
        let finalData;
        if (typeModal == 1) {
            finalData = {
                ...data,
                createdById: user.id || user.ID
            }
        } else if (typeModal == 3) {
            finalData = {
                ...data,
                updatedById: user.id || user.ID,
                Id: personId
            }
        }

        if (finalData?.cuil) finalData.cuil = finalData.cuil.replace(/\D/g, "");

        if (finalData.roleName == "Preceptor Auxiliar") finalData.roleName = "Preceptor_Auxiliar";

        try {
            const res = typeModal == 1 ? await PositionService.createPosition(finalData) : await PositionService.updatePosition(finalData)
            if (res.data.statusCode >= 200 && res.data.statusCode < 300) {
                toast.success(res.data.object);
                setModal(false);
                getAllPersonal();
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

    // GET
    const getPositionById = async (id) => {
        try {
            const res = await PositionService.getPositionById(id);

            if (res.data.statusCode >= 200 && res.data.statusCode < 300) {
                const data = res.data.object;

                reset({
                    firstname: data.firstname,
                    lastname: data.lastname,
                    birthdate: new Date(data.birthdate),
                    gender: data.gender,
                    typeDocument: data.typeDocument,
                    documentNumber: data.documentNumber,
                    cuil: data.cuil,
                    roleName: data.roleName,
                    locationDTO: {
                        country: data.locationDTO.country,
                        province: data.locationDTO.province,
                        department: data.locationDTO.department,
                        address: data.locationDTO.address
                    },
                    contactDTO: {
                        phoneNumber: data.contactDTO.phoneNumber,
                        email: data.contactDTO.email,
                        emergencyNumber: data.contactDTO.emergencyNumber,
                        contactNameEmergency: data.contactDTO.contactNameEmergency
                    },
                    practicePlace: data.practicePlace,
                    observations: data.observations
                })
                countryInitialized.current = true;
                setCountrySelected(data.locationDTO.country);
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
    //

    return (
        <article className="positionModal">
            <span className="material-symbols-outlined close" onClick={() => setModal(false)}>cancel</span>
            <h4>{typeModal == 1 ? "Agregar nueva persona con cargo" : typeModal == 2 ? "Ver persona con cargo" : "Actualizar persona con cargo"}</h4>
            <div className="positionFormContainer">
                <p className="arrow" onClick={() => {
                    if (step > 0) setStep(prev => prev - 1);
                }}>&lt;</p>
                <form onSubmit={handleSubmit(createOrUpdatePosition, (validationErrors) => toast.error(Object.values(validationErrors).flatMap(error => error?.message ? [error.message] : Object.values(error ?? {}).map(child => child?.message).filter(Boolean))[0] ?? "Revisá los datos ingresados."))}>
                    {
                        step == 0 ?
                            <><InputControl type={"text"} icon={"person"} register={register} data={"firstname"} sanitize={value => value.replace(/[^\p{L}\p{M} ]/gu, "")} key={1}
                                error={errors.firstname} readonly={typeModal == 2 ? true : false}>
                                Ingrese el nombre *
                            </InputControl>
                                <InputControl type={"text"} icon={"person"} register={register} data={"lastname"} sanitize={value => value.replace(/[^\p{L}\p{M} ]/gu, "")} key={2}
                                    error={errors.lastname} readonly={typeModal == 2 ? true : false}>
                                    Ingrese el apellido *
                                </InputControl>
                                <DateControl icon={"cake"} setValue={setValue} data={"birthdate"} value={watch("birthdate")} getValues={getValues} yearRange={50} key={3}
                                    error={errors.birthdate} clearErrors={clearErrors} readOnly={typeModal == 2 ? true : false} deferErrorUntilBlur>
                                    Seleccione la fecha de nacimiento *
                                </DateControl>
                                <ComboControl icon={"diversity_1"} clearErrors={clearErrors} readOnly={typeModal == 2 ? true : false}
                                    options={[{ key: 1, value: "Masculino" }, { key: 2, value: "Femenino" }, { key: 3, value: "Otro" }]}
                                    setValue={setValue} data={"gender"} getValues={getValues} key={4} error={errors.gender}
                                    value={watch("gender")}>
                                    Seleccione un género *
                                </ComboControl>
                            </> :
                            step == 1 ?
                                <>
                                    <ComboControl icon={"person"} options={[{ key: 1, value: "Directivo" }, { key: 2, value: "Preceptor" }, { key: 3, value: "Preceptor Auxiliar" }]} setValue={setValue} data={"roleName"} getValues={getValues}
                                        clearErrors={clearErrors} readOnly={typeModal == 2 ? true : false} key={5} error={errors.roleName}
                                        value={watch("roleName")}>
                                        Seleccione un rol *
                                    </ComboControl>
                                    <ComboControl icon={"id_card"} options={[{ key: 1, value: "DNI" }, { key: 2, value: "Pasaporte" }]}
                                        setValue={setValue} data={"typeDocument"} getValues={getValues} key={6} error={errors.typeDocument}
                                        readOnly={typeModal == 2 ? true : false} value={watch("typeDocument")}>
                                        Seleccione el tipo de documento *
                                    </ComboControl>
                                    <InputControl type={"text"} icon={"id_card"} register={register} data={"documentNumber"} sanitize={value => value.replace(/\D/g, "").slice(0, 8)} maxLength={8} key={7}
                                        error={errors.documentNumber} readonly={typeModal == 2 ? true : false}>
                                        Ingrese el N° de documento *
                                    </InputControl>
                                    <InputControl type={"text"} icon={"id_card"} register={register} data={"cuil"} sanitize={value => { const digits = value.replace(/\D/g, "").slice(0, 11); return digits.length > 10 ? `${digits.slice(0, 2)}-${digits.slice(2, 10)}-${digits.slice(10)}` : digits.length > 2 ? `${digits.slice(0, 2)}-${digits.slice(2)}` : digits; }} invalidCharacters={/[^0-9-]/} onInvalidInput={() => setError("cuil", { type: "cuil-digit", message: "El CUIL y su dígito verificador solo admiten números del 0 al 9" })} maxLength={13} key={8}
                                        readonly={typeModal == 2 ? true : false} error={errors.cuil}>
                                        Ingrese el CUIL *
                                    </InputControl>
                                </> :
                                step == 2 ?
                                    <>
                                        <ComboControl icon={"flag"} options={[{ key: 1, value: "Argentina" }, { key: 2, value: "Chile" }, { key: 3, value: "Perú" }, { key: 4, value: "Bolivia" }, { key: 5, value: "Paraguay" }, { key: 6, value: "Uruguay" }, { key: 7, value: "Brasil" }, { key: 8, value: "Ecuador" }, { key: 9, value: "Colombia" }, { key: 10, value: "Venezuela" }]} setOption={handleCountryChange} key={9}
                                            data={"locationDTO.country"} getValues={getValues} setValue={setValue}
                                            value={watch("locationDTO.country")} error={errors.locationDTO?.country} readOnly={typeModal == 2 ? true : false}>
                                            Seleccione país de origen *
                                        </ComboControl>
                                        <ComboControl icon={"flag_2"} options={provinces[countrySelected]} key={10} setValue={setValue} clearErrors={clearErrors}
                                            data={"locationDTO.province"} getValues={getValues} error={errors.locationDTO?.province} value={watch("locationDTO.province")} readOnly={typeModal == 2 ? true : false}>
                                            Seleccione provincia de origen *
                                        </ComboControl>
                                        <ComboControl icon={"domain"} options={[{ key: 1, value: "Calamuchita" }, { key: 2, value: "Capital" }, { key: 3, value: "Colón" }, { key: 4, value: "Cruz del Eje" }, { key: 5, value: "General Roca" }, { key: 6, value: "General San Martín" }, { key: 7, value: "Ischilín" }, { key: 8, value: "Juárez Celman" }, { key: 9, value: "Marcos Juárez" }, { key: 10, value: "Minas" }, { key: 11, value: "Pocho" }, { key: 12, value: "Presidente Roque Sáenz Peña" }, { key: 13, value: "Punilla" }, { key: 14, value: "Río Cuarto" }, { key: 15, value: "Río Primero" }, { key: 16, value: "Río Seco" }, { key: 17, value: "Río Segundo" }, { key: 18, value: "San Alberto" }, { key: 19, value: "San Javier" }, { key: 20, value: "San Justo" }, { key: 21, value: "Santa María" }, { key: 22, value: "Sobremonte" }, { key: 23, value: "Tercero Arriba" }, { key: 24, value: "Totoral" }, { key: 25, value: "Tulumba" }, { key: 26, value: "Unión" }]} key={11} setValue={setValue}
                                            data={"locationDTO.department"} getValues={getValues} error={errors.locationDTO?.department} readOnly={typeModal == 2 ? true : false} value={watch("locationDTO.department")}>
                                            Seleccione departamento de Córdoba donde reside *
                                        </ComboControl>
                                        <InputControl type={"text"} icon={"pin_drop"} key={12} register={register}
                                            readonly={typeModal == 2 ? true : false} data={"locationDTO.address"} error={errors.locationDTO?.address}>
                                            Domicilio donde reside *
                                        </InputControl>
                                    </>
                                    : step == 3 ?
                                        <>
                                            <InputControl type={"email"} icon={"email"} key={13} register={register} readonly={typeModal == 2 ? true : false} data={"contactDTO.email"} error={errors.contactDTO?.email} onBlur={validateEmailOnBlur}>
                                                Ingrese el correo electrónico *
                                            </InputControl>
                                            <InputControl type={"tel"} icon={"phone"} key={14} register={register} readonly={typeModal == 2 ? true : false} data={"contactDTO.phoneNumber"} sanitize={value => value.replace(/\D/g, "")} error={errors.contactDTO?.phoneNumber}>
                                                Ingrese el número de celular
                                            </InputControl>
                                            <InputControl type={"tel"} icon={"local_hospital"} key={15} register={register} readonly={typeModal == 2 ? true : false} data={"contactDTO.emergencyNumber"} sanitize={value => value.replace(/\D/g, "")} error={errors.contactDTO?.emergencyNumber}>
                                                Ingrese el número de emergencias
                                            </InputControl>
                                            <InputControl type={"text"} icon={"person"} key={16} register={register} readonly={typeModal == 2 ? true : false} data={"contactDTO.contactNameEmergency"} sanitize={value => value.replace(/[^\p{L}\p{M} ]/gu, "")} error={errors.contactDTO?.contactNameEmergency}>
                                                Ingrese nombre/parentesco del contacto de emergencia
                                            </InputControl>
                                        </> : step == 4 ?
                                            <>
                                                <InputControl register={register} data={"observations"} type={"textarea"}
                                                    readonly={typeModal == 2 ? true : false} icon={"visibility"} key={17}
                                                    error={errors.observations}>
                                                    Observaciones
                                                </InputControl>
                                                {
                                                    typeModal == 2 ? <></> :
                                                        <button type="submit" className="add-button">
                                                            <span className="material-symbols-outlined">save</span>
                                                            {typeModal != 1 ? "Actualizar persona con cargo" : "Crear persona con cargo"}
                                                        </button>
                                                }
                                            </> : undefined
                    }
                </form>
                <p className="arrow" onClick={() => {
                    if (step < 4) setStep(prev => prev + 1);
                }}>&gt;</p>
            </div>
            <StepsControl stepsQuantity={5} setStep={setStep} step={step} />
        </article>
    )
}
