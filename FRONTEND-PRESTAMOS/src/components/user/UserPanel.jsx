import React from 'react'
import { useNavigate } from 'react-router-dom'
import { usePrestamos } from '../../context/PrestamosContext'
import { formatearMoneda, formatearFecha } from '../../utils/prestamosUtils'
import './UserPanel.css'

const UserPanel = () => {
  const navigate = useNavigate()
  const { usuarioActual, obtenerPrestamoActivoPorUsuario } = usePrestamos()
  const prestamo = usuarioActual ? obtenerPrestamoActivoPorUsuario(usuarioActual.id) : null

  const whatsappNumber = '573001234567' // Número del administrador
  const whatsappMessage = encodeURIComponent('Hola, necesito información sobre mi préstamo')
  const whatsappLink = `https://wa.me/${whatsappNumber}?text=${whatsappMessage}`

  if (!prestamo) {
    return (
      <div className="user-panel">
        <div className="welcome-section">
          <h1>Bienvenido, {usuarioActual?.nombre || 'Usuario'}</h1>
          <p>No tienes préstamos activos en este momento</p>
          <button 
            onClick={() => navigate('/user/solicitar')}
            className="btn-solicitar"
          >
            Solicitar Préstamo
          </button>
        </div>

        <div className="contact-section">
          <h2>Contacto</h2>
          <a 
            href={whatsappLink} 
            target="_blank" 
            rel="noopener noreferrer"
            className="whatsapp-link"
          >
            💬 Contactar por WhatsApp
          </a>
        </div>
      </div>
    )
  }

  const cuotasPagadas = prestamo.tablaAmortizacion.filter(c => 
    c.valorCobrado && c.valorCobrado >= c.totalCuota
  ).length

  const cuotasTotales = prestamo.tablaAmortizacion.length
  const progreso = (cuotasPagadas / cuotasTotales) * 100

  return (
    <div className="user-panel">
      <div className="welcome-section">
        <h1>Bienvenido, {usuarioActual?.nombre || 'Usuario'}</h1>
        <p>Aquí puedes ver el estado de tu préstamo</p>
      </div>

      <div className="prestamo-resumen">
        <h2>Resumen del Préstamo</h2>
        <div className="resumen-grid">
          <div className="resumen-item">
            <span className="label">Valor del Crédito</span>
            <span className="value">{formatearMoneda(prestamo.montoCredito)}</span>
          </div>
          <div className="resumen-item">
            <span className="label">Interés</span>
            <span className="value">{prestamo.interes}%</span>
          </div>
          <div className="resumen-item">
            <span className="label">Plazo</span>
            <span className="value">{prestamo.plazo} cuotas</span>
          </div>
          <div className="resumen-item">
            <span className="label">Progreso</span>
            <span className="value">{cuotasPagadas} / {cuotasTotales}</span>
          </div>
        </div>

        <div className="progreso-bar">
          <div 
            className="progreso-fill" 
            style={{ width: `${progreso}%` }}
          ></div>
        </div>
      </div>

      <div className="tabla-amortizacion-section">
        <h2>Tabla de Amortización</h2>
        <div className="tabla-container">
          <table className="tabla-amortizacion">
            <thead>
              <tr>
                <th>Nº Cuota</th>
                <th>Fecha</th>
                <th>Capital</th>
                <th>Interés</th>
                <th>Total Cuota</th>
                <th>Valor Cobrado</th>
                <th>Saldo</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {prestamo.tablaAmortizacion.map(cuota => {
                const pagada = cuota.valorCobrado && cuota.valorCobrado >= cuota.totalCuota
                return (
                  <tr key={cuota.numero} className={pagada ? 'pagada' : 'pendiente'}>
                    <td>{cuota.numero}</td>
                    <td>{formatearFecha(cuota.fecha)}</td>
                    <td>{formatearMoneda(cuota.capital)}</td>
                    <td>{formatearMoneda(cuota.interes)}</td>
                    <td>{formatearMoneda(cuota.totalCuota)}</td>
                    <td>{formatearMoneda(cuota.valorCobrado || 0)}</td>
                    <td>{formatearMoneda(cuota.saldo)}</td>
                    <td>
                      <span className={`estado-badge ${pagada ? 'pagada' : 'pendiente'}`}>
                        {pagada ? 'Pagada' : 'Pendiente'}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="contact-section">
        <h2>Contacto</h2>
        <a 
          href={whatsappLink} 
          target="_blank" 
          rel="noopener noreferrer"
          className="whatsapp-link"
        >
          💬 Contactar por WhatsApp
        </a>
      </div>
    </div>
  )
}

export default UserPanel

