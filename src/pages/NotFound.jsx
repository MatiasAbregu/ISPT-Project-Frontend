import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sidebar } from '../components/Sidebar';
import { Footer } from '../components/Footer';
import '../styles/pages/NotFound.css';

export const NotFound = () => {
    const navigate = useNavigate();

    useEffect(() => {
        document.title = 'ISPT - Página no encontrada';
    }, []);

    return (
        <article className="notFoundPage">
            <Sidebar />
            <main className="notFoundPageContainer">
                <section className="notFoundCard">
                    <span className="material-symbols-outlined notFoundIcon" aria-hidden="true">search_off</span>
                    <p className="notFoundCode">404</p>
                    <h1>No encontramos esta página</h1>
                    <p className="notFoundDescription">La dirección puede ser incorrecta o el contenido ya no está disponible.</p>
                    <button type="button" className="add-button" onClick={() => navigate('/novedades')}>
                        <span className="material-symbols-outlined" aria-hidden="true">campaign</span>
                        Volver a novedades
                    </button>
                </section>
                <Footer />
            </main>
        </article>
    );
};
