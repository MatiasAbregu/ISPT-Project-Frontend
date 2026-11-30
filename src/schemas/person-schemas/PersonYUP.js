import * as Yup from 'yup';
import ContactYUP from "./ContactYUP";
import LocationYUP from "./LocationYUP";

export default Yup.object().shape({
    id: Yup.number(),
    createdById: Yup.string().nullable(),
    updatedById: Yup.string().nullable(),
    firstname: Yup.string().matches(/^[\p{L}\p{M} ]+$/u, "El nombre solo puede contener letras y espacios").required("Complete este campo antes de continuar"),
    lastname: Yup.string().matches(/^[\p{L}\p{M} ]+$/u, "El apellido solo puede contener letras y espacios").required("Complete este campo antes de continuar"),
    birthdate: Yup.date().required("Seleccione una fecha de nacimiento"),
    gender: Yup.string().oneOf(["Masculino", "Femenino", "Otro"], "Seleccione una opción válida")
        .required("Seleccione un género"),
    typeDocument: Yup.string().oneOf(["DNI", "Pasaporte"], "Seleccione una opción válida")
        .required("Seleccione un tipo de documento"),
    documentNumber: Yup.string().matches(/^[0-9]{1,8}$/, "El DNI debe contener hasta 8 números")
        .required("Complete este campo antes de continuar."),
    cuil: Yup.string().transform(value => /^\d{11}$/.test(value ?? "") ? `${value.slice(0, 2)}-${value.slice(2, 10)}-${value.slice(10)}` : value)
        .matches(/^(20|23|24|27)-[0-9]{8}-[0-9]$/, "El CUIL debe contener 11 dígitos y comenzar con 20, 23, 24 o 27")
        .test("cuil-dni", "Los 8 dígitos centrales del CUIL deben coincidir con el DNI", function (value) {
            return !value || value.split("-")[1] === this.parent.documentNumber;
        })
        .required("Complete este campo antes de continuar."),
    locationDTO: LocationYUP,
    contactDTO: ContactYUP,
    practicePlace: Yup.string().nullable().matches(/^[\p{L}\p{M} ]*$/u, "El lugar de práctica solo puede contener letras y espacios"),
    observations: Yup.string().nullable(),
    roleName: Yup.string().nullable()
});
