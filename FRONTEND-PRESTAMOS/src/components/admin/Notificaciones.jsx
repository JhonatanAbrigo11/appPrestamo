import React, { useState } from 'react'
import { usePrestamos } from '../../context/PrestamosContext'
import { formatearFecha } from '../../utils/prestamosUtils'
import './Notificaciones.css'

const Notificaciones = () => {
  const { 
    obtenerNotificacionesNoLeidas, 
    marcarNotificacionLeida,
    aceptarSolicitud,
    rechazarSolicitud,
    solicitudesPrestamos,
    configuracion
  } = usePrestamos()
  
  const [mostrarNotificaciones, setMostrarNotificaciones] = useState(false)
  const [mostrarModalAceptar, setMostrarModalAceptar] = useState(false)
  const [solicitudSeleccionada, setSolicitudSeleccionada] = useState(null)
  const [datosPrestamo, setDatosPrestamo] = useState({
    interes: '',
    plazo: '',
    tipoCuotaId: 4,
    tipoAplicarInteres: 'cuotas',
    fechaConcesion: new Date().toISOString().split('T')[0],
    fechaPrimerPago: ''
  })
  
  const notificaciones = obtenerNotificacionesNoLeidas()

  const handleAceptarClick = (solicitudId) => {
    const solicitud = solicitudesPrestamos.find(s => s.id === solicitudId)
    setSolicitudSeleccionada(solicitud)
    setMostrarModalAceptar(true)
  }

  const handleAceptarConfirmar = () => {
    if (!datosPrestamo.interes || !datosPrestamo.plazo) {
      alert('Por favor complete todos los campos requeridos')
      return
    }

    aceptarSolicitud(solicitudSeleccionada.id, {
      interes: parseFloat(datosPrestamo.interes),
      plazo: parseInt(datosPrestamo.plazo),
      tipoCuotaId: parseInt(datosPrestamo.tipoCuotaId),
      tipoAplicarInteres: datosPrestamo.tipoAplicarInteres,
      fechaConcesion: datosPrestamo.fechaConcesion,
      fechaPrimerPago: datosPrestamo.fechaPrimerPago || undefined
    })

    marcarNotificacionLeida(notificaciones.find(n => n.solicitudId === solicitudSeleccionada.id)?.id)
    setMostrarModalAceptar(false)
    setSolicitudSeleccionada(null)
    setDatosPrestamo({
      interes: '',
      plazo: '',
      tipoCuotaId: 4,
      tipoAplicarInteres: 'cuotas',
      fechaConcesion: new Date().toISOString().split('T')[0],
      fechaPrimerPago: ''
    })
    alert('Préstamo creado exitosamente')
  }

  const handleRechazar = (solicitudId) => {
    rechazarSolicitud(solicitudId)
    marcarNotificacionLeida(notificaciones.find(n => n.solicitudId === solicitudId)?.id)
  }

  if (notificaciones.length === 0) {
    return null
  }

  return (
    <div className="notificaciones-container">
      <button 
        className="notificaciones-toggle"
        onClick={() => setMostrarNotificaciones(!mostrarNotificaciones)}
      >
        🔔 Notificaciones ({notificaciones.length})
      </button>

      {mostrarNotificaciones && (
        <div className="notificaciones-panel">
          <div className="notificaciones-header">
            <h3>Notificaciones</h3>
            <button onClick={() => setMostrarNotificaciones(false)}>✕</button>
          </div>
          
          <div className="notificaciones-list">
            {notificaciones.map(notif => {
              const solicitud = solicitudesPrestamos.find(s => s.id === notif.solicitudId)
              
              return (
                <div key={notif.id} className="notificacion-item">
                  <div className="notificacion-content">
                    <p className="notificacion-mensaje">{notif.mensaje}</p>
                    <p className="notificacion-fecha">
                      {formatearFecha(notif.fecha)}
                    </p>
                    
                    {solicitud && (
                      <div className="solicitud-details">
                        <p><strong>Monto:</strong> ${solicitud.montoCredito?.toLocaleString()}</p>
                        {solicitud.plazo && <p><strong>Plazo:</strong> {solicitud.plazo} cuotas</p>}
                        {solicitud.interes && <p><strong>Interés:</strong> {solicitud.interes}%</p>}
                      </div>
                    )}
                  </div>
                  
                  {solicitud && solicitud.estado === 'pendiente' && (
                    <div className="notificacion-actions">
                      <button 
                        className="btn-aceptar"
                        onClick={() => handleAceptarClick(notif.solicitudId)}
                      >
                        Aceptar
                      </button>
                      <button 
                        className="btn-rechazar"
                        onClick={() => handleRechazar(notif.solicitudId)}
                      >
                        Rechazar
                      </button>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}

      {mostrarModalAceptar && solicitudSeleccionada && (
        <div className="modal-overlay" onClick={() => setMostrarModalAceptar(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Configurar Préstamo</h3>
              <button onClick={() => setMostrarModalAceptar(false)}>✕</button>
            </div>
            
            <div className="modal-body">
              <p className="modal-info">
                Cliente: <strong>{solicitudSeleccionada.nombreCliente}</strong><br />
                Monto solicitado: <strong>${solicitudSeleccionada.montoCredito?.toLocaleString()}</strong>
              </p>

              <div className="form-group">
                <label>Interés (%) *</label>
                <input
                  type="number"
                  value={datosPrestamo.interes}
                  onChange={(e) => setDatosPrestamo({ ...datosPrestamo, interes: e.target.value })}
                  required
                  min="0"
                  step="0.01"
                  placeholder="Ejemplo: 5"
                />
              </div>

              <div className="form-group">
                <label>Plazo (número de cuotas) *</label>
                <input
                  type="number"
                  value={datosPrestamo.plazo}
                  onChange={(e) => setDatosPrestamo({ ...datosPrestamo, plazo: e.target.value })}
                  required
                  min="1"
                  placeholder="Ejemplo: 12"
                />
              </div>

              <div className="form-group">
                <label>Tipo de Cuotas *</label>
                <select
                  value={datosPrestamo.tipoCuotaId}
                  onChange={(e) => setDatosPrestamo({ ...datosPrestamo, tipoCuotaId: e.target.value })}
                  required
                >
                  {configuracion.tiposCuotas.map(tipo => (
                    <option key={tipo.id} value={tipo.id}>
                      {tipo.nombre} ({tipo.dias} días)
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Aplicar Interés a *</label>
                <select
                  value={datosPrestamo.tipoAplicarInteres}
                  onChange={(e) => setDatosPrestamo({ ...datosPrestamo, tipoAplicarInteres: e.target.value })}
                  required
                >
                  <option value="cuotas">Cuotas</option>
                  <option value="capital">Capital</option>
                </select>
              </div>

              <div className="form-group">
                <label>Fecha de Concesión *</label>
                <input
                  type="date"
                  value={datosPrestamo.fechaConcesion}
                  onChange={(e) => setDatosPrestamo({ ...datosPrestamo, fechaConcesion: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>Fecha de Primer Pago</label>
                <input
                  type="date"
                  value={datosPrestamo.fechaPrimerPago}
                  onChange={(e) => setDatosPrestamo({ ...datosPrestamo, fechaPrimerPago: e.target.value })}
                />
                <small>Si no se ingresa, se usará la fecha actual</small>
              </div>
            </div>

            <div className="modal-actions">
              <button onClick={handleAceptarConfirmar} className="btn-confirmar">
                Crear Préstamo
              </button>
              <button onClick={() => setMostrarModalAceptar(false)} className="btn-cancelar-modal">
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Notificaciones

