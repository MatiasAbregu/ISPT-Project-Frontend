import * as Yup from 'yup';

export default Yup.object().shape({
    id: Yup.number(),
    updatedById: Yup.string().nullable(),
    email: Yup.string().email("Ingrese un formato de correo válido")
        .matches(/^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/, "El email debe incluir una extensión de dominio válida")
        .required("El email es requerido."),
    phoneNumber: Yup.string()
        .transform((value) => (value === "" ? null : value))
        .nullable()
        .matches(/^[0-9]+$/, "El número de télefono solo debe contener números"),
    contactNameEmergency: Yup.string().nullable().matches(/^[\p{L}\p{M} ]*$/u, "El contacto de emergencia solo puede contener letras y espacios"),
    emergencyNumber: Yup.string()
        .transform((value) => (value === "" ? null : value))
        .nullable()
        .matches(/^[0-9]+$/, "El número de télefono solo debe contener números"),
})
