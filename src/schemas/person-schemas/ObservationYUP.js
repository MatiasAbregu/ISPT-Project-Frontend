import * as Yup from 'yup';

export default Yup.object().shape({
    personId: Yup.number(),
    observation: Yup.string().nullable(),
});
