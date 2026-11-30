import React, { useContext, useRef } from "react";
import '../styles/components/InputControl.css';
import { FilterContext } from "../context/FilterProvider";

export const InputControl = ({ children, type, icon, register,
    data, error, setValue, watch, typeCheckbox, className, readonly, checked, onclick,
    value, onChange, min, max, step, ariaLabel, sanitize, maxLength, onBlur, invalidCharacters, onInvalidInput }) => {
    const { searchTerm, setSearchTerm } = useContext(FilterContext);

    if (type == "search") {
        const input = useRef();

        return (
            <>
                <div className={`inputControl ${className ?? ""}`} onClick={() => input.current?.focus()}>
                    <label>{children}</label>
                    <div>
                        <span className="material-symbols-outlined">{icon}</span>
                        <input
                            type="search"
                            placeholder="Buscar..."
                            ref={input}
                            value={searchTerm}
                            onChange={(event) => setSearchTerm(event.target.value)}
                            {...typeof register == "function" ? register(data) : {}}
                        />
                    </div>
                </div>
            </>
        );
    } else if (type == "textarea") {
        const input = useRef();

        return (
            <>
                <div className={`textareaControl ${className ?? ""} ${error?.message ? "errorInput" : ""}`} onClick={() => input.current?.focus()}>
                    <label>{children}</label>
                    <div className="textareaContainer">
                        <span className="material-symbols-outlined">{icon}</span>
                        <textarea placeholder=" " readOnly={readonly} {...typeof register == "function" ? register(data) : {}}></textarea>
                    </div>
                </div>
                {error ? <p className="errorInputMsg">{error.message}</p> : undefined}
            </>
        )
    }
    else if (type == "add_text") {
        const input = useRef();

        return (
            <>
                <div className={`inputControl ${error?.message ? "errorInput" : ""}`} onClick={() => input.current?.focus()}>
                    <label>{children}</label>
                    <div>
                        <span className="material-symbols-outlined">{icon}</span>
                        <input type={type} placeholder=" " ref={input}
                            {...typeof register == "function" ? register(data) : {}} />
                        <button class="material-symbols-outlined add_text" type="submit">add_circle</button>
                    </div>
                </div>
            </>
        );
    }
    else if (type !== "checkbox") {
        const input = useRef();
        const registration = typeof register == "function" ? register(data) : {};
        const handleInputChange = (event) => {
            const input = event.target;
            const caretPosition = input.selectionStart;
            if (typeof sanitize === "function") {
                const originalValue = input.value;
                const sanitized = sanitize(originalValue);
                if (sanitized !== originalValue) {
                    if (invalidCharacters?.test(originalValue)) onInvalidInput?.(event);
                    const sanitizedPrefix = sanitize(originalValue.slice(0, caretPosition));
                    input.value = sanitized;
                    requestAnimationFrame(() => input.setSelectionRange(sanitizedPrefix.length, sanitizedPrefix.length));
                }
            }
            registration.onChange?.(event);
        };

        if (type == "number") {
            return (
                <div className={`inputControl number ${className ?? ""} ${error?.message ? "errorInput" : ""}`}>
                    <label>{children}</label>
                    <div>
                        <span className="material-symbols-outlined">{icon}</span>
                        <input
                            type={type}
                            readOnly={readonly}
                            min={min}
                            max={max}
                            step={step}
                            aria-label={ariaLabel}
                            value={value}
                            onChange={onChange}
                            {...typeof register == "function" ? register(data) : {}}
                        />
                    </div>
                </div>
            );
        }

        return (
            <>
                <div className={`inputControl ${error?.message ? "errorInput" : ""}`} onClick={() => input.current?.focus()}>
                    <label>{children}</label>
                    <div>
                        <span className="material-symbols-outlined">{icon}</span>
                    <input type={type} placeholder=" " readOnly={readonly} maxLength={maxLength} ref={input}
                        {...registration} onChange={handleInputChange}
                        onBlur={(event) => { registration.onBlur?.(event); onBlur?.(event); }} />
                    </div>
                </div>
                {error ? <p className="errorInputMsg">{error.message}</p> : undefined}
            </>
        );
    } else { // Si no cumple ninguna condición anterior, es un checkbox
        if (typeCheckbox == 2) {
            const check = Boolean(checked);

            return (
                <div className="checkControl" onClick={readonly ? undefined : () => {
                    if (typeof onclick === "function") onclick(!check);
                }}>
                    <input type="checkbox" readOnly={readonly} style={{ display: "none" }} />
                    <span className="material-symbols-outlined" >{check ? "check_circle" : "circle"}</span>
                    <label>{children}</label>
                </div>
            );
        } else { //Checkbox con REGISTER
            const value = watch(data);

            return (
                <div className="checkControl" onClick={() => { setValue(data, !value) }}>
                    <input type="checkbox" readOnly={readonly} {...typeof register == "function" ? register(data) : {}}
                        style={{ display: "none" }} />
                    <span className="material-symbols-outlined" >{value ? "check_circle" : "circle"}</span>
                    <label>{children}</label>
                </div>
            );
        }
    }
}
