import * as Yup from 'yup';

export default Yup.object().shape({
    teacherDivisionId: Yup.number(),
    observation: Yup.string().nullable(),
});
