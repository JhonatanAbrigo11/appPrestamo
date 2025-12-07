import React, { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { usePrestamos } from '../context/PrestamosContext'
import './Navbar.css'

const Navbar = ({ onMenuClick }) => {
  const navigate = useNavigate()
  const location = useLocation()
  const { logout, rolActual, obtenerNotificacionesNoLeidas } = usePrestamos()
  const [menuOpen, setMenuOpen] = useState(false)
  const notificaciones = obtenerNotificacionesNoLeidas()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const menuItems = rolActual === 'admin' 
    ? [
        { path: '/admin', label: 'Panel', icon: '📊' },
        { path: '/admin/crear-prestamo', label: 'Crear Préstamo', icon: '➕' },
        { path: '/admin/cobros', label: 'Cobros', icon: '💰' },
        { path: '/admin/reportes', label: 'Reporte', icon: '📈' },
        { path: '/admin/gastos', label: 'Gastos', icon: '💸' },
        { path: '/admin/configuracion', label: 'Configuración', icon: '⚙️' }
      ]
    : [
        { path: '/user', label: 'Mi Préstamo', icon: '📋' },
        { path: '/user/perfil', label: 'Mi Perfil', icon: '👤' },
        { path: '/user/solicitar', label: 'Solicitar Préstamo', icon: '📝' }
      ]

  const isActive = (path) => {
    return location.pathname === path || location.pathname.startsWith(path + '/')
  }

  return (
    <nav className="navbar">
      <div className="navbar-content">
        <div className="navbar-brand">
          <h2>Sistema de Préstamos</h2>
        </div>

        <button 
          className="menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        <div className={`navbar-menu ${menuOpen ? 'open' : ''}`}>
          {menuItems.map(item => (
            <button
              key={item.path}
              className={`nav-item ${isActive(item.path) ? 'active' : ''}`}
              onClick={() => {
                navigate(item.path)
                setMenuOpen(false)
              }}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
            </button>
          ))}

          {rolActual === 'admin' && notificaciones.length > 0 && (
            <div className="notificacion-badge">
              {notificaciones.length}
            </div>
          )}

          <button className="nav-item logout" onClick={handleLogout}>
            <span className="nav-icon">🚪</span>
            <span className="nav-label">Salir</span>
          </button>
        </div>
      </div>
    </nav>
  )
}

export default Navbar

