import * as Yup from 'yup'

export default Yup.object().shape({
    title: Yup.string()
        .trim()
        .min(3, 'El título debe tener al menos 3 caracteres.')
        .max(120, 'El título no puede superar los 120 caracteres.')
        .required('El título es requerido.'),
    content: Yup.string()
        .trim()
        .min(3, 'El texto debe tener al menos 3 caracteres.')
        .max(4000, 'El texto no puede superar los 4000 caracteres.')
        .required('El texto es requerido.'),
    expirationHours: Yup.number()
        .transform((value, originalValue) => originalValue === '' || originalValue == null ? null : value)
        .nullable()
        .integer('La expiración debe ser un número entero de horas.')
        .min(1, 'La expiración mínima es 1 hora.')
        .max(8760, 'La expiración máxima es 8760 horas (1 año).')
})
