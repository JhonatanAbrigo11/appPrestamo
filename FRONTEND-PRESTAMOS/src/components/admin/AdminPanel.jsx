import React from 'react'
import { usePrestamos } from '../../context/PrestamosContext'
import { formatearMoneda, formatearFecha } from '../../utils/prestamosUtils'
import './AdminPanel.css'

const AdminPanel = () => {
  const { obtenerCobrosProximos, obtenerResumenGeneral } = usePrestamos()
  const cobrosProximos = obtenerCobrosProximos()
  const resumen = obtenerResumenGeneral()

  return (
    <div className="admin-panel">
      <h1>Panel del Administrador</h1>

      <div className="panel-grid">
        <div className="panel-section">
          <h2>📌 Cobros Próximos (Próximos 7 días)</h2>
          {cobrosProximos.length === 0 ? (
            <p className="empty-state">No hay cobros próximos</p>
          ) : (
            <div className="cobros-list">
              {cobrosProximos.map((cobro, index) => (
                <div key={index} className="cobro-card">
                  <div className="cobro-header">
                    <h3>{cobro.nombreCliente}</h3>
                    <span className={`dias-badge ${cobro.diasFaltantes <= 2 ? 'urgente' : ''}`}>
                      {cobro.diasFaltantes} días
                    </span>
                  </div>
                  <div className="cobro-details">
                    <div className="detail-item">
                      <span className="label">Valor del crédito:</span>
                      <span className="value">{formatearMoneda(cobro.valorCredito)}</span>
                    </div>
                    <div className="detail-item">
                      <span className="label">Plazo:</span>
                      <span className="value">{cobro.plazo} cuotas</span>
                    </div>
                    <div className="detail-item">
                      <span className="label">Cuota #{cobro.numeroCuota}:</span>
                      <span className="value">{formatearMoneda(cobro.valorCuota)}</span>
                    </div>
                    <div className="detail-item">
                      <span className="label">Fecha de cobro:</span>
                      <span className="value">{formatearFecha(cobro.fechaCobro)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="panel-section">
          <h2>📌 Resumen General</h2>
          <div className="resumen-grid">
            <div className="resumen-card">
              <div className="resumen-icon">💰</div>
              <div className="resumen-content">
                <h3>Interés Ganado</h3>
                <p className="resumen-value">{formatearMoneda(resumen.interesGanado)}</p>
              </div>
            </div>

            <div className="resumen-card">
              <div className="resumen-icon">📊</div>
              <div className="resumen-content">
                <h3>Créditos Concedidos</h3>
                <p className="resumen-value">{resumen.creditosConcedidos}</p>
              </div>
            </div>

            <div className="resumen-card">
              <div className="resumen-icon">✅</div>
              <div className="resumen-content">
                <h3>Créditos Pagados</h3>
                <p className="resumen-value">{resumen.creditosPagados}</p>
              </div>
            </div>

            <div className="resumen-card">
              <div className="resumen-icon">⏳</div>
              <div className="resumen-content">
                <h3>Créditos Pendientes</h3>
                <p className="resumen-value">{resumen.creditosPendientes}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdminPanel

