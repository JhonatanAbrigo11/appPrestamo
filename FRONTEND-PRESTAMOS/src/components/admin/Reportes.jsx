import React, { useState } from 'react'
import { usePrestamos } from '../../context/PrestamosContext'
import { formatearMoneda, formatearFecha } from '../../utils/prestamosUtils'
import './Reportes.css'

const Reportes = () => {
  const { generarReporte } = usePrestamos()
  const [fecha, setFecha] = useState(new Date().toISOString().split('T')[0])
  const [reporte, setReporte] = useState([])

  const handleGenerar = () => {
    const datos = generarReporte(fecha)
    setReporte(datos)
  }

  const totalIntereses = reporte.reduce((sum, r) => sum + r.totalIntereses, 0)
  const totalMora = reporte.reduce((sum, r) => sum + r.totalMora, 0)
  const totalGastos = reporte.reduce((sum, r) => sum + r.totalGastos, 0)

  return (
    <div className="reportes">
      <h1>Reporte de Préstamos</h1>

      <div className="reporte-filters">
        <div className="form-group">
          <label>Fecha de Concesión</label>
          <input
            type="date"
            value={fecha}
            onChange={(e) => setFecha(e.target.value)}
          />
        </div>
        <button onClick={handleGenerar} className="btn-generar">
          Generar Reporte
        </button>
      </div>

      {reporte.length > 0 && (
        <div className="reporte-container">
          <div className="reporte-resumen">
            <div className="resumen-item">
              <span className="label">Total Intereses:</span>
              <span className="value">{formatearMoneda(totalIntereses)}</span>
            </div>
            <div className="resumen-item">
              <span className="label">Total Mora:</span>
              <span className="value">{formatearMoneda(totalMora)}</span>
            </div>
            <div className="resumen-item">
              <span className="label">Total Gastos:</span>
              <span className="value">{formatearMoneda(totalGastos)}</span>
            </div>
          </div>

          <div className="reporte-tabla">
            <table>
              <thead>
                <tr>
                  <th>Nombre del Cliente</th>
                  <th>Valor del Crédito</th>
                  <th>Plazo</th>
                  <th>Interés</th>
                  <th>Cuotas</th>
                  <th>Total Intereses</th>
                  <th>Total Mora</th>
                  <th>Total Gastos</th>
                </tr>
              </thead>
              <tbody>
                {reporte.map((item, index) => (
                  <tr key={index}>
                    <td>{item.nombreCliente}</td>
                    <td>{formatearMoneda(item.valorCredito)}</td>
                    <td>{item.plazo}</td>
                    <td>{item.interes}%</td>
                    <td>{item.cuotas}</td>
                    <td>{formatearMoneda(item.totalIntereses)}</td>
                    <td>{formatearMoneda(item.totalMora)}</td>
                    <td>{formatearMoneda(item.totalGastos)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {reporte.length === 0 && fecha && (
        <div className="empty-state">
          <p>No hay préstamos para la fecha seleccionada</p>
        </div>
      )}
    </div>
  )
}

export default Reportes

