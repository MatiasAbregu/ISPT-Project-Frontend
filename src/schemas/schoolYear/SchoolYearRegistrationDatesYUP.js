import * as Yup from 'yup';

export default Yup.object().shape({
    StartDate: Yup.date()
        .typeError('Ingresa una fecha de inicio válida')
        .required('La fecha de inicio es requerida'),
    EndDate: Yup.date()
        .typeError('Ingresa una fecha de fin válida')
        .required('La fecha de fin es requerida')
        .test('end-after-start', 'La fecha de fin debe ser posterior a la de inicio', function (endDate) {
            const { StartDate } = this.parent;
            return !StartDate || !endDate || new Date(endDate).setHours(0, 0, 0, 0) > new Date(StartDate).setHours(0, 0, 0, 0);
        })
});
