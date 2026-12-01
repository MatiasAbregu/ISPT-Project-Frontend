import React, { useContext, useEffect, useRef, useState } from 'react'
import '../styles/components/Sidebar.css'
import { NavLink, useLocation, useNavigate } from 'react-router'
import { createPortal } from 'react-dom';
import { UserContext } from '../context/UserProvider';
import { AccessibilitySettingsModal } from './AccessibilitySettingsModal';
import { applyAccessibilitySettings, readAccessibilitySettings } from '../utils/accessibilitySettings';

export const Sidebar = () => {

    const url = useLocation();
    const navigate = useNavigate();
    const { user, activeRole, setActiveRole, logout } = useContext(UserContext);
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [isAccountExpanded, setIsAccountExpanded] = useState(false);
    const [isRoleMenuOpen, setIsRoleMenuOpen] = useState(false);
    const [roleMenuStyle, setRoleMenuStyle] = useState({});
    const [isAccessibilityOpen, setIsAccessibilityOpen] = useState(false);
    const [accessibilitySettings, setAccessibilitySettings] = useState(readAccessibilitySettings);
    const roleMenuButtonRef = useRef(null);
    const roleMenuRef = useRef(null);
    const roleLabels = {
        Preceptor_Auxiliar: "Preceptor auxiliar",
    };
    const isSuperAdministrator = user?.roles?.some(role => {
        const normalizedRole = role.toLowerCase();
        return normalizedRole.includes("super") && normalizedRole.includes("admin");
    });
    const displayName = isSuperAdministrator
        ? user?.username || user?.fullname || "Usuario"
        : user?.fullname || user?.username || "Usuario";
    const currentRole = user?.roles?.includes(activeRole) ? activeRole : user?.roles?.[0];
    const displayRole = roleLabels[currentRole] || currentRole || "Sin rol";
    const hasRole = role => currentRole ? currentRole === role : user?.roles?.includes(role);

    const toggleRoleMenu = () => {
        if (isRoleMenuOpen) {
            setIsRoleMenuOpen(false);
            return;
        }
        const bounds = roleMenuButtonRef.current?.getBoundingClientRect();
        if (bounds) {
            const width = 220;
            const height = Math.min(72 + (user?.roles?.length ?? 0) * 42, window.innerHeight - 24);
            setRoleMenuStyle({
                position: "fixed",
                left: Math.min(bounds.right + 8, window.innerWidth - width - 8),
                top: Math.max(8, Math.min(bounds.top, window.innerHeight - height - 8)),
                width,
                zIndex: 10001
            });
        }
        setIsRoleMenuOpen(true);
    };

    useEffect(() => {
        if (!isRoleMenuOpen) return undefined;
        const closeOnOutsideOrEscape = event => {
            if (event.type === 'keydown' && event.key === 'Escape') {
                setIsRoleMenuOpen(false);
                return;
            }
            if (event.type === 'resize') {
                setIsRoleMenuOpen(false);
                return;
            }
            if (event.type === 'pointerdown'
                && !roleMenuRef.current?.contains(event.target)
                && !roleMenuButtonRef.current?.contains(event.target))
                setIsRoleMenuOpen(false);
        };
        document.addEventListener('pointerdown', closeOnOutsideOrEscape);
        document.addEventListener('keydown', closeOnOutsideOrEscape);
        window.addEventListener('resize', closeOnOutsideOrEscape);
        return () => {
            document.removeEventListener('pointerdown', closeOnOutsideOrEscape);
            document.removeEventListener('keydown', closeOnOutsideOrEscape);
            window.removeEventListener('resize', closeOnOutsideOrEscape);
        };
    }, [isRoleMenuOpen]);

    useEffect(() => {
        applyAccessibilitySettings(accessibilitySettings);
    }, [accessibilitySettings]);

    useEffect(() => {
        if (!isAccessibilityOpen) return undefined;
        const closeOnEscape = (event) => {
            if (event.key === 'Escape') setIsAccessibilityOpen(false);
        };
        document.addEventListener('keydown', closeOnEscape);
        return () => document.removeEventListener('keydown', closeOnEscape);
    }, [isAccessibilityOpen]);

    const handleLogout = () => {
        logout();
        navigate("/", { replace: true });
    };

    return (
        <div className={`sidebar${isCollapsed ? ' collapsed' : ''}`}>
            <button
                type="button"
                className="sidebarToggle"
                onClick={() => setIsCollapsed(value => !value)}
                aria-label={isCollapsed ? "Expandir menú" : "Minimizar menú"}
                title={isCollapsed ? "Expandir menú" : "Minimizar menú"}
            >
                <span className="material-symbols-outlined" aria-hidden="true">
                    {isCollapsed ? "chevron_right" : "chevron_left"}
                </span>
                <span className="sidebarToggleLabel">{isCollapsed ? "Expandir" : "Minimizar"}</span>
            </button>
            <ul>
                {
                    user ?
                        !hasRole("Preceptor_Auxiliar") ?
                            <NavLink to={"/inicio"} className={url.pathname.startsWith("/inicio") ? "activated" : ""}>
                                <span className="material-symbols-outlined">home</span><li>Inicio</li>
                            </NavLink>
                            : undefined
                        : undefined
                }
                {
                    user ?
                        hasRole("Estudiante") ?
                            <>
                                <NavLink to={"/novedades"} className={url.pathname.startsWith("/novedades") ? "activated" : ""}>
                                    <span className="material-symbols-outlined">campaign</span><li>Novedades</li>
                                </NavLink>
                                <NavLink to={"/inscripciones-carreras"} className={url.pathname.startsWith("/inscripciones-carreras") ? "activated" : ""}>
                                    <span className="material-symbols-outlined">assignment_turned_in</span><li>Inscripciones a <br /> carreras</li>
                                </NavLink>
                                <NavLink to={"/mis-espacios-curriculares"} className={url.pathname.startsWith("/mis-espacios-curriculares") ? "activated" : ""}>
                                    <span className="material-symbols-outlined">topic</span><li>Mis espacios<br />curriculares</li>
                                </NavLink>
                                <NavLink to={"/inscripciones-examenes"}>
                                    <span className="material-symbols-outlined">history_edu</span><li>Inscripciones a <br /> exámenes finales</li>
                                </NavLink>
                            </> : undefined
                        : undefined
                }
                {
                    user ?
                        hasRole("Directivo") || hasRole("Preceptor") ?
                            <>
                                <NavLink to={"/novedades"} className={url.pathname.startsWith("/novedades") ? "activated" : ""}>
                                    <span className="material-symbols-outlined">campaign</span><li>Novedades</li>
                                </NavLink>
                                <NavLink to={"/estudiantes"} className={url.pathname.startsWith("/estudiantes") ? "activated" : ""}>
                                    <span className="material-symbols-outlined">school</span><li>Estudiantes</li>
                                </NavLink>
                                <NavLink to={"/docentes"} className={url.pathname.startsWith("/docentes") ? "activated" : ""}>
                                    <span className="material-symbols-outlined">cast_for_education</span><li>Docentes</li>
                                </NavLink>
                            </> : undefined
                        : undefined
                }
                {
                    user ?
                        hasRole("Directivo") ?
                            <>
                                <NavLink to={"/cargos"} className={url.pathname.startsWith("/cargos") ? "activated" : ""}>
                                    <span className="material-symbols-outlined">supervised_user_circle</span><li>Cargos</li>
                                </NavLink>
                            </> : undefined
                        : undefined
                }
                {
                    user ?
                        hasRole("Directivo") || hasRole("Preceptor") ?
                            <>
                                <NavLink to={"/carreras"} className={url.pathname.startsWith("/carreras") ? "activated" : ""}>
                                    <span className="material-symbols-outlined">history_edu</span><li>Carreras</li>
                                </NavLink>
                                <NavLink to={"/ciclos-lectivos"} className={url.pathname.startsWith("/ciclos-lectivos") ? "activated" : ""}>
                                    <span className="material-symbols-outlined">groups</span><li>Ciclos lectivos</li>
                                </NavLink>
                                <NavLink to={"/estudiantes-en-riesgo"} className={url.pathname.startsWith("/estudiantes-en-riesgo") ? "activated" : ""}>
                                    <span className="material-symbols-outlined">person_alert</span><li>Estudiantes en <br /> riesgo</li>
                                </NavLink>
                            </> : undefined
                        : undefined
                }
                {
                    user ?
                        hasRole("Docente") ?
                            <>
                                <NavLink to={"/cursos"} className={url.pathname.startsWith("/cursos") ? "activated" : ""}>
                                    <span className="material-symbols-outlined">book_2</span><li>Mis cursos</li>
                                </NavLink>
                            </> : undefined
                        : undefined
                }
                {user ?
                    hasRole("Directivo") || hasRole("Preceptor") || hasRole("Docente") ?
                        <>
                            <NavLink to={"/mesas-examen"} className={url.pathname.startsWith("/mesas-examen") ? "activated" : ""}>
                                <span className="material-symbols-outlined">table_chart</span><li>
                                    Mesas de <br /> examen</li>
                            </NavLink>
                        </> : undefined
                    : undefined}
                {
                    user ?
                        hasRole("Preceptor_Auxiliar") ?
                            <>
                                <NavLink to={"/asistencias-cursos"} className={url.pathname.startsWith("/asistencias-cursos") ? "activated" : ""}>
                                    <span className="material-symbols-outlined">book_2</span><li>Cursos</li>
                                </NavLink>
                            </> : undefined
                        : undefined
                }
                {user ? <div className={`sidebarAccount${isAccountExpanded ? ' expanded' : ''}`}>
                    <button
                        type="button"
                        className="sidebarUserCard sidebarAccountToggle"
                        title={`${displayName} · ${displayRole}`}
                        aria-label={`${displayName}, ${displayRole}. ${isAccountExpanded ? 'Contraer opciones de cuenta' : 'Expandir opciones de cuenta'}`}
                        aria-expanded={isAccountExpanded}
                        onClick={() => setIsAccountExpanded(value => !value)}
                    >
                        <span className="material-symbols-outlined">person</span>
                        <span className="sidebarUserText">
                            <strong>{displayName}</strong>
                            <small>{displayRole}</small>
                        </span>
                        <span className="material-symbols-outlined sidebarAccountChevron" aria-hidden="true">expand_more</span>
                    </button>
                    {isAccountExpanded && <>
                        {user.roles.length > 1 && <button
                            ref={roleMenuButtonRef}
                            type="button"
                            className="sidebarRoleSwitcher"
                            aria-haspopup="menu"
                            aria-expanded={isRoleMenuOpen}
                            onClick={toggleRoleMenu}
                        >
                            <span className="material-symbols-outlined" aria-hidden="true">switch_account</span>
                            <span>Cambiar rol</span>
                            <span className="material-symbols-outlined sidebarRoleArrow" aria-hidden="true">chevron_right</span>
                        </button>}
                        <button
                            type="button"
                            className="sidebarAccessibilityButton"
                            title="Configuración de accesibilidad"
                            aria-label="Abrir configuración de accesibilidad"
                            aria-expanded={isAccessibilityOpen}
                            onClick={() => setIsAccessibilityOpen(true)}
                        >
                            <span className="material-symbols-outlined" aria-hidden="true">settings</span>
                            <span>Accesibilidad</span>
                        </button>
                        <button type="button" className="sidebarLogout" onClick={handleLogout}>
                        <span className="material-symbols-outlined">door_open</span>
                        <span>Cerrar sesión</span>
                        </button>
                    </>}
                </div> : null}
            </ul>
            {isRoleMenuOpen && createPortal(
                <div className="sidebarRoleMenu" role="menu" aria-label="Seleccionar rol" style={roleMenuStyle} ref={roleMenuRef}>
                    <strong>Seleccioná un rol</strong>
                    {user.roles.map(role => (
                        <button key={role} type="button" role="menuitem" className={role === currentRole ? 'selected' : ''}
                            onClick={() => {
                                setActiveRole(role);
                                setIsRoleMenuOpen(false);
                            }}>
                            <span>{roleLabels[role] || role}</span>
                            {role === currentRole && <span className="material-symbols-outlined" aria-hidden="true">check</span>}
                        </button>
                    ))}
                </div>,
                document.body
            )}
            {isAccessibilityOpen && createPortal(
                <div className="accessibilityModalOverlay" onMouseDown={(event) => {
                    if (event.target === event.currentTarget) setIsAccessibilityOpen(false);
                }}>
                    <AccessibilitySettingsModal
                        settings={accessibilitySettings}
                        onChange={setAccessibilitySettings}
                        onClose={() => setIsAccessibilityOpen(false)}
                    />
                </div>,
                document.body
            )}
        </div>
    )
}
