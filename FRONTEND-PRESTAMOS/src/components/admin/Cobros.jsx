import React, { useState } from 'react'
import { usePrestamos } from '../../context/PrestamosContext'
import { formatearMoneda, formatearFecha, calcularDiasAtraso, calcularMora, recalcularCuotasConPagoExtra } from '../../utils/prestamosUtils'
import './Cobros.css'

const Cobros = () => {
  const { 
    prestamos, 
    crearCobro, 
    eliminarCobro, 
    obtenerCobrosPorPrestamo,
    actualizarPrestamo 
  } = usePrestamos()

  const [buscarCedula, setBuscarCedula] = useState('')
  const [prestamoSeleccionado, setPrestamoSeleccionado] = useState(null)
  const [formCobro, setFormCobro] = useState({
    numeroCuota: '',
    fechaCobro: new Date().toISOString().split('T')[0],
    valorCobrado: '',
    metodoPago: 'efectivo',
    observaciones: '',
    mora: 0
  })

  const buscarPrestamo = () => {
    const prestamo = prestamos.find(p => 
      p.clienteId && p.estado === 'activo'
    )
    
    if (!buscarCedula) {
      alert('Ingrese una cédula')
      return
    }

    // Buscar por cédula del cliente (necesitaríamos tener acceso a usuarios)
    // Por ahora, buscaremos por nombre
    const prestamoEncontrado = prestamos.find(p => 
      p.nombreCliente.toLowerCase().includes(buscarCedula.toLowerCase()) ||
      p.clienteId === buscarCedula
    )

    if (prestamoEncontrado) {
      setPrestamoSeleccionado(prestamoEncontrado)
      const proximaCuota = prestamoEncontrado.tablaAmortizacion.find(c => 
        !c.valorCobrado || c.valorCobrado < c.totalCuota
      )
      if (proximaCuota) {
        const diasAtraso = calcularDiasAtraso(proximaCuota.fecha)
        const moraCalculada = calcularMora(proximaCuota.totalCuota, diasAtraso)
        setFormCobro({
          ...formCobro,
          numeroCuota: proximaCuota.numero,
          mora: moraCalculada
        })
      }
    } else {
      alert('Préstamo no encontrado')
    }
  }

  const handleChange = (e) => {
    setFormCobro({
      ...formCobro,
      [e.target.name]: e.target.value
    })
  }

  const handleCobrar = () => {
    if (!prestamoSeleccionado) {
      alert('Seleccione un préstamo')
      return
    }

    if (!formCobro.numeroCuota || !formCobro.valorCobrado) {
      alert('Complete los campos requeridos')
      return
    }

    const cuota = prestamoSeleccionado.tablaAmortizacion.find(
      c => c.numero === parseInt(formCobro.numeroCuota)
    )

    if (!cuota) {
      alert('Cuota no encontrada')
      return
    }

    const valorCobrado = parseFloat(formCobro.valorCobrado)
    const mora = parseFloat(formCobro.mora) || 0
    const totalCobrado = valorCobrado + mora

    // Actualizar tabla de amortización
    let tablaActualizada = [...prestamoSeleccionado.tablaAmortizacion]
    const valorPendienteCuota = cuota.totalCuota - (cuota.valorCobrado || 0)
    
    if (totalCobrado > valorPendienteCuota) {
      // Si paga más de lo debido, aplicar a cuota actual y siguientes
      const pagoExtra = totalCobrado - valorPendienteCuota
      
      // Primero pagar la cuota actual completamente
      tablaActualizada = tablaActualizada.map(c => {
        if (c.numero === parseInt(formCobro.numeroCuota)) {
          return {
            ...c,
            valorCobrado: c.totalCuota,
            fechaCobro: formCobro.fechaCobro,
            metodoPago: formCobro.metodoPago,
            observaciones: formCobro.observaciones
          }
        }
        return c
      })
      
      // Aplicar el pago extra a las siguientes cuotas
      if (pagoExtra > 0) {
        tablaActualizada = recalcularCuotasConPagoExtra(
          { ...prestamoSeleccionado, tablaAmortizacion: tablaActualizada },
          pagoExtra
        )
      }
    } else {
      // Actualizar solo la cuota actual
      tablaActualizada = tablaActualizada.map(c => {
        if (c.numero === parseInt(formCobro.numeroCuota)) {
          return {
            ...c,
            valorCobrado: (c.valorCobrado || 0) + valorCobrado,
            fechaCobro: formCobro.fechaCobro,
            metodoPago: formCobro.metodoPago,
            observaciones: formCobro.observaciones
          }
        }
        return c
      })
    }

    // Crear registro de cobro
    crearCobro({
      prestamoId: prestamoSeleccionado.id,
      numeroCuota: parseInt(formCobro.numeroCuota),
      fechaCobro: formCobro.fechaCobro,
      valorCobrado: valorCobrado,
      mora: mora,
      metodoPago: formCobro.metodoPago,
      observaciones: formCobro.observaciones
    })

    // Actualizar préstamo
    actualizarPrestamo(prestamoSeleccionado.id, {
      tablaAmortizacion: tablaActualizada
    })

    alert('Cobro registrado exitosamente')
    
    // Limpiar formulario
    setFormCobro({
      numeroCuota: '',
      fechaCobro: new Date().toISOString().split('T')[0],
      valorCobrado: '',
      metodoPago: 'efectivo',
      observaciones: '',
      mora: 0
    })
  }

  const handleLimpiar = () => {
    setFormCobro({
      numeroCuota: '',
      fechaCobro: new Date().toISOString().split('T')[0],
      valorCobrado: '',
      metodoPago: 'efectivo',
      observaciones: '',
      mora: 0
    })
  }

  const generarPDF = () => {
    if (!prestamoSeleccionado) {
      alert('Seleccione un préstamo')
      return
    }

    // Simular generación de PDF
    const contenido = `
      REPORTE DE COBROS
      Cliente: ${prestamoSeleccionado.nombreCliente}
      Préstamo: ${formatearMoneda(prestamoSeleccionado.montoCredito)}
      
      ${prestamoSeleccionado.tablaAmortizacion.map(cuota => `
        Cuota ${cuota.numero}: ${formatearMoneda(cuota.totalCuota)}
        Fecha: ${formatearFecha(cuota.fecha)}
        Cobrado: ${formatearMoneda(cuota.valorCobrado || 0)}
      `).join('\n')}
    `
    
    // En una implementación real, usarías una librería como jsPDF
    alert('Funcionalidad de PDF en desarrollo. Contenido:\n' + contenido)
  }

  const cobrosPrestamo = prestamoSeleccionado 
    ? obtenerCobrosPorPrestamo(prestamoSeleccionado.id)
    : []

  return (
    <div className="cobros">
      <h1>Gestión de Cobros</h1>

      <div className="cobros-container">
        <div className="cobros-left">
          <div className="buscar-section">
            <h2>Buscar Cliente</h2>
            <div className="buscar-input">
              <input
                type="text"
                placeholder="Ingrese cédula o nombre"
                value={buscarCedula}
                onChange={(e) => setBuscarCedula(e.target.value)}
              />
              <button onClick={buscarPrestamo}>Buscar</button>
            </div>
          </div>

          {prestamoSeleccionado && (
            <div className="prestamo-info">
              <h3>{prestamoSeleccionado.nombreCliente}</h3>
              <div className="info-item">
                <span>Valor del crédito:</span>
                <strong>{formatearMoneda(prestamoSeleccionado.montoCredito)}</strong>
              </div>
              <div className="info-item">
                <span>Plazo:</span>
                <strong>{prestamoSeleccionado.plazo} cuotas</strong>
              </div>
              <div className="info-item">
                <span>Interés:</span>
                <strong>{prestamoSeleccionado.interes}%</strong>
              </div>
            </div>
          )}

          <div className="form-cobro">
            <h2>Registrar Cobro</h2>
            
            <div className="form-group">
              <label>Número de Cuota *</label>
              <input
                type="number"
                name="numeroCuota"
                value={formCobro.numeroCuota}
                onChange={handleChange}
                min="1"
              />
            </div>

            <div className="form-group">
              <label>Fecha de Cobro *</label>
              <input
                type="date"
                name="fechaCobro"
                value={formCobro.fechaCobro}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Valor Cobrado *</label>
              <input
                type="number"
                name="valorCobrado"
                value={formCobro.valorCobrado}
                onChange={handleChange}
                min="0"
                step="0.01"
              />
            </div>

            <div className="form-group">
              <label>Mora (si aplica)</label>
              <input
                type="number"
                name="mora"
                value={formCobro.mora}
                onChange={handleChange}
                min="0"
                step="0.01"
              />
            </div>

            <div className="form-group">
              <label>Método de Pago *</label>
              <select
                name="metodoPago"
                value={formCobro.metodoPago}
                onChange={handleChange}
              >
                <option value="efectivo">Efectivo</option>
                <option value="transferencia">Transferencia</option>
                <option value="nequi">Nequi</option>
                <option value="daviplata">Daviplata</option>
                <option value="otro">Otro</option>
              </select>
            </div>

            <div className="form-group">
              <label>Observaciones</label>
              <textarea
                name="observaciones"
                value={formCobro.observaciones}
                onChange={handleChange}
                rows="3"
              />
            </div>

            <div className="form-actions">
              <button onClick={handleCobrar} className="btn-cobrar">Cobrar</button>
              <button onClick={generarPDF} className="btn-pdf">Generar PDF</button>
              <button onClick={handleLimpiar} className="btn-limpiar">Limpiar</button>
            </div>
          </div>
        </div>

        <div className="cobros-right">
          <h2>Progreso de Pagos</h2>
          {prestamoSeleccionado ? (
            <div className="tabla-cobros">
              <table>
                <thead>
                  <tr>
                    <th>Nº</th>
                    <th>Fecha</th>
                    <th>Valor Cuota</th>
                    <th>Valor Cobrado</th>
                    <th>Método</th>
                    <th>Observaciones</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {prestamoSeleccionado.tablaAmortizacion.map(cuota => (
                    <tr key={cuota.numero} className={cuota.valorCobrado >= cuota.totalCuota ? 'pagada' : 'pendiente'}>
                      <td>{cuota.numero}</td>
                      <td>{formatearFecha(cuota.fecha)}</td>
                      <td>{formatearMoneda(cuota.totalCuota)}</td>
                      <td>{formatearMoneda(cuota.valorCobrado || 0)}</td>
                      <td>{cuota.metodoPago || '-'}</td>
                      <td>{cuota.observaciones || '-'}</td>
                      <td>
                        {cobrosPrestamo.find(c => c.numeroCuota === cuota.numero) && (
                          <button 
                            onClick={() => eliminarCobro(cobrosPrestamo.find(c => c.numeroCuota === cuota.numero).id)}
                            className="btn-eliminar"
                          >
                            Eliminar
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="empty-state">Busque un cliente para ver el progreso</p>
          )}
        </div>
      </div>
    </div>
  )
}

export default Cobros

