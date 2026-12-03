import * as Yup from 'yup';

export default Yup.object().shape({
    fileId: Yup.number(),
    dni: Yup.boolean().nullable(),
    picture: Yup.boolean().nullable(),
    birthdateDocument: Yup.boolean().nullable()
})
