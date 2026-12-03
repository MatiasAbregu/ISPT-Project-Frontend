import * as Yup from 'yup';
import TribunalFinalExamYUP from './TribunalFinalExamYUP';

export default Yup.object().shape({
    Id: Yup.number().optional(),
    subjectId: Yup.number().required('El ID del espacio curricular es requerido'),
    Date: Yup.date().required('La fecha es requerida'),
    Time: Yup.string().required('La hora es requerida'),
    RecordBook: Yup.number().nullable().default(0),
    PageNumber: Yup.number().nullable().default(0),
    Tribunal: TribunalFinalExamYUP
})
