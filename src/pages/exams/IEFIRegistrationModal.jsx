import React, { useState } from 'react';
import { InputControl } from '../../components/InputControl';
import toast from '../../utils/toast';
import '../../styles/pages/exams/IEFIRegistrationModal.css';

export const IEFIRegistrationModal = ({ recordBook, pageNumber, notesLocked, onClose, onSave, saving }) => {
    const [book, setBook] = useState(recordBook ?? '');
    const [page, setPage] = useState(pageNumber ?? '');

    const submit = (event) => {
        event.preventDefault();
        const parsedBook = Number(book);
        const parsedPage = Number(page);
        if (!Number.isInteger(parsedBook) || parsedBook < 1 || !Number.isInteger(parsedPage) || parsedPage < 1) {
            toast.error('Ingresá un número de libro y folio mayor que cero.');
            return;
        }
        onSave(parsedBook, parsedPage);
    };

    return <article className="iefiRegistrationModal" role="dialog" aria-modal="true" aria-labelledby="iefiRegistrationTitle">
        <button type="button" className="material-symbols-outlined close" aria-label="Cerrar" onClick={onClose}>cancel</button>
        <h4 id="iefiRegistrationTitle">Registrar IEFI</h4>
        <div className="iefiRegistrationContainer">
            <div className="iefiRegistrationHint" role="note">
                <span className="material-symbols-outlined iefiInfoIcon" aria-hidden="true">info</span>
                <span>{notesLocked
                    ? 'Las notas ya están registradas y no se modificarán. Solo se actualizarán el libro y el folio.'
                    : 'Este primer registro guardará las notas cargadas en la tabla junto con el libro y el folio.'}</span>
            </div>
            <form onSubmit={submit}>
                <InputControl type="number" icon="menu_book" min="1" step="1" value={book}
                    onChange={event => setBook(event.target.value)} ariaLabel="Número de libro">
                    Libro *
                </InputControl>
                <InputControl type="number" icon="article" min="1" step="1" value={page}
                    onChange={event => setPage(event.target.value)} ariaLabel="Número de folio">
                    Folio *
                </InputControl>
                <div className="iefiRegistrationActions">
                    <button type="button" className="secondary-button" onClick={onClose} disabled={saving}>Cancelar</button>
                    <button type="submit" className="add-button" disabled={saving}>
                        <span className="material-symbols-outlined">save</span>{saving ? 'Guardando...' : 'Registrar IEFI'}
                    </button>
                </div>
            </form>
        </div>
    </article>;
};
