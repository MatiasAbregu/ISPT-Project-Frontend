import React from 'react';
import toast from './toast';

const defaultMessage = '¿Querés eliminar este elemento? Esta acción no se puede deshacer.';

export const confirmDeleteToast = (onConfirm, message = defaultMessage) => {
    toast.custom((toastItem) => (
        <div role="alertdialog" aria-live="assertive" aria-label="Confirmar eliminación" style={{
            display: 'flex',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '10px',
            maxWidth: 'min(540px, calc(100vw - 32px))',
            padding: '14px 16px',
            borderRadius: '10px',
            background: '#fff',
            color: '#352a38',
            boxShadow: '0 4px 16px rgba(0, 0, 0, .2)',
            fontFamily: 'Teachers, sans-serif'
        }}>
            <span style={{ flex: '1 1 230px' }}>{message}</span>
            <button type="button" onClick={() => toast.dismiss(toastItem.id)} style={{
                padding: '7px 12px', border: '1px solid #d8cbdc', borderRadius: '16px',
                background: '#fff', color: '#604866', cursor: 'pointer'
            }}>Cancelar</button>
            <button type="button" onClick={() => {
                toast.dismiss(toastItem.id);
                onConfirm?.();
            }} style={{
                padding: '7px 12px', border: '1px solid #b42338', borderRadius: '16px',
                background: '#b42338', color: '#fff', cursor: 'pointer'
            }}>Eliminar</button>
        </div>
    ), { duration: Infinity, removeDelay: 150 });
};
