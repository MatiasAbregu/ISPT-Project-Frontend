import * as Yup from 'yup';

export const PersonWithCUILYUP = (isRoleRequired = false) => {
    return Yup.object().shape({
        cuil: Yup.string()
            .transform(value => {
                const digits = (value ?? "").replace(/\D/g, "");
                return digits.length === 11 ? `${digits.slice(0, 2)}-${digits.slice(2, 10)}-${digits.slice(10)}` : value;
            })
            .matches(/^(20|23|24|27)-[0-9]{8}-[0-9]$/, "El CUIL debe contener 11 dígitos y comenzar con 20, 23, 24 o 27")
            .required("Complete este campo antes de continuar."),
        roleName: isRoleRequired
            ? Yup.string().required("Seleccione un rol antes de continuar")
            : Yup.string().nullable()
    });
};

export default PersonWithCUILYUP;
