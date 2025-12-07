import React, { useState } from 'react'
import { usePrestamos } from '../../context/PrestamosContext'
import { formatearMoneda, formatearFecha } from '../../utils/prestamosUtils'
import './Gastos.css'

const Gastos = () => {
  const { crearGasto, eliminarGasto, obtenerGastosPorFiltro } = usePrestamos()
  const [filtro, setFiltro] = useState('todas')
  const [formGasto, setFormGasto] = useState({
    fecha: new Date().toISOString().split('T')[0],
    descripcion: '',
    valor: '',
    tipo: 'Egreso'
  })

  const gastos = obtenerGastosPorFiltro(filtro)

  const handleChange = (e) => {
    setFormGasto({
      ...formGasto,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    if (!formGasto.descripcion || !formGasto.valor) {
      alert('Complete todos los campos requeridos')
      return
    }

    crearGasto({
      ...formGasto,
      valor: parseFloat(formGasto.valor)
    })

    alert('Gasto registrado exitosamente')
    
    setFormGasto({
      fecha: new Date().toISOString().split('T')[0],
      descripcion: '',
      valor: '',
      tipo: 'Egreso'
    })
  }

  const handleLimpiar = () => {
    setFormGasto({
      fecha: new Date().toISOString().split('T')[0],
      descripcion: '',
      valor: '',
      tipo: 'Egreso'
    })
  }

  const totalEgresos = gastos
    .filter(g => g.tipo === 'Egreso')
    .reduce((sum, g) => sum + g.valor, 0)

  const totalIngresos = gastos
    .filter(g => g.tipo === 'Ingreso')
    .reduce((sum, g) => sum + g.valor, 0)

  const balance = totalIngresos - totalEgresos

  return (
    <div className="gastos">
      <h1>Registro de Gastos</h1>

      <div className="gastos-container">
        <div className="gastos-form-section">
          <h2>Nuevo Registro</h2>
          <form onSubmit={handleSubmit} className="gasto-form">
            <div className="form-group">
              <label>Fecha *</label>
              <input
                type="date"
                name="fecha"
                value={formGasto.fecha}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Descripción *</label>
              <textarea
                name="descripcion"
                value={formGasto.descripcion}
                onChange={handleChange}
                rows="3"
                required
              />
            </div>

            <div className="form-group">
              <label>Valor *</label>
              <input
                type="number"
                name="valor"
                value={formGasto.valor}
                onChange={handleChange}
                min="0"
                step="0.01"
                required
              />
            </div>

            <div className="form-group">
              <label>Tipo *</label>
              <select
                name="tipo"
                value={formGasto.tipo}
                onChange={handleChange}
                required
              >
                <option value="Egreso">Egreso</option>
                <option value="Ingreso">Ingreso</option>
              </select>
            </div>

            <div className="form-actions">
              <button type="submit" className="btn-guardar">Guardar</button>
              <button type="button" onClick={handleLimpiar} className="btn-limpiar">
                Limpiar
              </button>
            </div>
          </form>
        </div>

        <div className="gastos-list-section">
          <div className="gastos-header">
            <h2>Registros</h2>
            <div className="filtros">
              <button
                className={filtro === 'dia' ? 'active' : ''}
                onClick={() => setFiltro('dia')}
              >
                Día
              </button>
              <button
                className={filtro === 'semana' ? 'active' : ''}
                onClick={() => setFiltro('semana')}
              >
                Semana
              </button>
              <button
                className={filtro === '15dias' ? 'active' : ''}
                onClick={() => setFiltro('15dias')}
              >
                15 Días
              </button>
              <button
                className={filtro === 'todas' ? 'active' : ''}
                onClick={() => setFiltro('todas')}
              >
                Todas
              </button>
            </div>
          </div>

          <div className="resumen-gastos">
            <div className="resumen-item">
              <span>Total Egresos:</span>
              <strong className="egreso">{formatearMoneda(totalEgresos)}</strong>
            </div>
            <div className="resumen-item">
              <span>Total Ingresos:</span>
              <strong className="ingreso">{formatearMoneda(totalIngresos)}</strong>
            </div>
            <div className="resumen-item">
              <span>Balance:</span>
              <strong className={balance >= 0 ? 'ingreso' : 'egreso'}>
                {formatearMoneda(balance)}
              </strong>
            </div>
          </div>

          <div className="gastos-list">
            {gastos.length === 0 ? (
              <p className="empty-state">No hay registros para el filtro seleccionado</p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Fecha</th>
                    <th>Descripción</th>
                    <th>Valor</th>
                    <th>Tipo</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {gastos.map(gasto => (
                    <tr key={gasto.id} className={gasto.tipo === 'Ingreso' ? 'ingreso-row' : 'egreso-row'}>
                      <td>{formatearFecha(gasto.fecha)}</td>
                      <td>{gasto.descripcion}</td>
                      <td>{formatearMoneda(gasto.valor)}</td>
                      <td>
                        <span className={`tipo-badge ${gasto.tipo === 'Ingreso' ? 'ingreso' : 'egreso'}`}>
                          {gasto.tipo}
                        </span>
                      </td>
                      <td>
                        <button
                          onClick={() => eliminarGasto(gasto.id)}
                          className="btn-eliminar"
                        >
                          Eliminar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Gastos

