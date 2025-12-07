import React from 'react'
import { usePrestamos } from '../../context/PrestamosContext'
import './MiPerfil.css'

const MiPerfil = () => {
  const { usuarioActual } = usePrestamos()

  if (!usuarioActual) {
    return (
      <div className="mi-perfil">
        <p>No se encontró información del usuario</p>
      </div>
    )
  }

  return (
    <div className="mi-perfil">
      <h1>Mi Perfil</h1>
      
      <div className="perfil-container">
        <div className="perfil-header">
          <div className="avatar">
            <span className="avatar-icon">👤</span>
          </div>
          <h2>{usuarioActual.nombre || 'Usuario'}</h2>
        </div>

        <div className="perfil-info">
          <div className="info-section">
            <h3>Información Personal</h3>
            
            <div className="info-item">
              <span className="info-label">Nombre:</span>
              <span className="info-value">{usuarioActual.nombre || 'No especificado'}</span>
            </div>

            <div className="info-item">
              <span className="info-label">Correo:</span>
              <span className="info-value">{usuarioActual.correo || 'No especificado'}</span>
            </div>

            <div className="info-item">
              <span className="info-label">Cédula:</span>
              <span className="info-value">{usuarioActual.cedula || 'No especificado'}</span>
            </div>

            <div className="info-item">
              <span className="info-label">Edad:</span>
              <span className="info-value">{usuarioActual.edad || 'No especificado'}</span>
            </div>
          </div>

          <div className="info-section">
            <h3>Información de Contacto</h3>
            
            <div className="info-item">
              <span className="info-label">Dirección:</span>
              <span className="info-value">{usuarioActual.direccion || 'No especificado'}</span>
            </div>

            <div className="info-item">
              <span className="info-label">Celular:</span>
              <span className="info-value">{usuarioActual.celular || 'No especificado'}</span>
            </div>
          </div>

          {usuarioActual.notas && (
            <div className="info-section">
              <h3>Notas</h3>
              <div className="info-item notas-item">
                <span className="info-value">{usuarioActual.notas}</span>
              </div>
            </div>
          )}

          <div className="info-section">
            <h3>Información de Cuenta</h3>
            
            <div className="info-item">
              <span className="info-label">Fecha de Registro:</span>
              <span className="info-value">
                {usuarioActual.fechaRegistro 
                  ? new Date(usuarioActual.fechaRegistro).toLocaleDateString('es-CO', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })
                  : 'No disponible'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default MiPerfil

