import React, { useState, useEffect } from 'react'
import { usePrestamos } from '../../context/PrestamosContext'
import { calcularFechaUltimoPago, aplicarOmitirDias } from '../../utils/prestamosUtils'
import './CrearPrestamo.css'

const CrearPrestamo = () => {
  const { 
    crearPrestamo, 
    usuarios, 
    configuracion,
    obtenerUsuarioPorCedula 
  } = usePrestamos()

  const [formData, setFormData] = useState({
    clienteId: '',
    nombreCliente: '',
    fechaConcesion: new Date().toISOString().split('T')[0],
    tipoAplicarInteres: 'cuotas',
    tipoCuotaId: 4, // Mensual por defecto
    montoCredito: '',
    interes: '',
    plazo: '',
    fechaPrimerPago: ''
  })

  const [buscarPorCedula, setBuscarPorCedula] = useState('')
  const [tablaAmortizacion, setTablaAmortizacion] = useState([])
  const [fechaUltimoPago, setFechaUltimoPago] = useState('')

  const tipoCuota = configuracion.tiposCuotas.find(t => t.id === formData.tipoCuotaId)
  const diasPorCuota = tipoCuota ? tipoCuota.dias : 30

  useEffect(() => {
    if (formData.plazo && formData.montoCredito && formData.interes) {
      calcularTabla()
    }
  }, [formData.plazo, formData.montoCredito, formData.interes, formData.tipoAplicarInteres, formData.fechaPrimerPago, formData.tipoCuotaId])

  const calcularTabla = () => {
    if (!formData.plazo || !formData.montoCredito || !formData.interes) return

    let fechaPrimerPago = formData.fechaPrimerPago || new Date().toISOString().split('T')[0]
    fechaPrimerPago = aplicarOmitirDias(fechaPrimerPago, configuracion.omitirDias)

    const fechaUlt = calcularFechaUltimoPago(fechaPrimerPago, parseInt(formData.plazo), diasPorCuota)
    setFechaUltimoPago(fechaUlt)

    // Calcular tabla de amortización
    const tabla = []
    let saldo = parseFloat(formData.montoCredito)
    const fechaInicio = new Date(fechaPrimerPago)

    for (let i = 1; i <= parseInt(formData.plazo); i++) {
      const fechaCuota = new Date(fechaInicio)
      fechaCuota.setDate(fechaInicio.getDate() + (i - 1) * diasPorCuota)

      let capital = 0
      let interesCuota = 0

      if (formData.tipoAplicarInteres === 'cuotas') {
        capital = parseFloat(formData.montoCredito) / parseInt(formData.plazo)
        interesCuota = (parseFloat(formData.montoCredito) * (parseFloat(formData.interes) / 100)) / parseInt(formData.plazo)
      } else {
        capital = parseFloat(formData.montoCredito) / parseInt(formData.plazo)
        interesCuota = saldo * (parseFloat(formData.interes) / 100)
      }

      const totalCuota = capital + interesCuota
      saldo = Math.max(0, saldo - capital)

      tabla.push({
        numero: i,
        fecha: fechaCuota.toISOString().split('T')[0],
        capital: Math.round(capital * 100) / 100,
        interes: Math.round(interesCuota * 100) / 100,
        totalCuota: Math.round(totalCuota * 100) / 100,
        saldo: Math.round(saldo * 100) / 100
      })
    }

    setTablaAmortizacion(tabla)
  }

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const buscarCliente = () => {
    const usuario = obtenerUsuarioPorCedula(buscarPorCedula)
    if (usuario) {
      setFormData({
        ...formData,
        clienteId: usuario.id,
        nombreCliente: usuario.nombre
      })
      setBuscarPorCedula('')
    } else {
      alert('Cliente no encontrado')
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    if (!formData.clienteId || !formData.nombreCliente) {
      alert('Por favor seleccione un cliente')
      return
    }

    if (!formData.montoCredito || !formData.interes || !formData.plazo) {
      alert('Por favor complete todos los campos requeridos')
      return
    }

    const prestamo = crearPrestamo({
      ...formData,
      montoCredito: parseFloat(formData.montoCredito),
      interes: parseFloat(formData.interes),
      plazo: parseInt(formData.plazo)
    })

    alert('Préstamo creado exitosamente')
    
    // Limpiar formulario
    setFormData({
      clienteId: '',
      nombreCliente: '',
      fechaConcesion: new Date().toISOString().split('T')[0],
      tipoAplicarInteres: 'cuotas',
      tipoCuotaId: 4,
      montoCredito: '',
      interes: '',
      plazo: '',
      fechaPrimerPago: ''
    })
    setTablaAmortizacion([])
    setFechaUltimoPago('')
  }

  return (
    <div className="crear-prestamo">
      <h1>Crear Préstamo</h1>

      <form onSubmit={handleSubmit} className="prestamo-form">
        <div className="form-section">
          <h2>Datos del Cliente</h2>
          
          <div className="form-group">
            <label>Buscar por Cédula</label>
            <div className="buscar-cliente">
              <input
                type="text"
                value={buscarPorCedula}
                onChange={(e) => setBuscarPorCedula(e.target.value)}
                placeholder="Ingrese cédula"
              />
              <button type="button" onClick={buscarCliente}>Buscar</button>
            </div>
          </div>

          <div className="form-group">
            <label>Nombre del Cliente *</label>
            <input
              type="text"
              name="nombreCliente"
              value={formData.nombreCliente}
              onChange={handleChange}
              required
              readOnly={!!formData.clienteId}
            />
          </div>
        </div>

        <div className="form-section">
          <h2>Datos del Préstamo</h2>

          <div className="form-group">
            <label>Fecha de Concesión *</label>
            <input
              type="date"
              name="fechaConcesion"
              value={formData.fechaConcesion}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Aplicar Interés a *</label>
            <select
              name="tipoAplicarInteres"
              value={formData.tipoAplicarInteres}
              onChange={handleChange}
              required
            >
              <option value="cuotas">Cuotas</option>
              <option value="capital">Capital</option>
            </select>
          </div>

          <div className="form-group">
            <label>Tipo de Cuotas *</label>
            <select
              name="tipoCuotaId"
              value={formData.tipoCuotaId}
              onChange={handleChange}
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
            <label>Monto del Crédito *</label>
            <input
              type="number"
              name="montoCredito"
              value={formData.montoCredito}
              onChange={handleChange}
              required
              min="0"
              step="0.01"
            />
          </div>

          <div className="form-group">
            <label>Interés (%) *</label>
            <input
              type="number"
              name="interes"
              value={formData.interes}
              onChange={handleChange}
              required
              min="0"
              step="0.01"
            />
          </div>

          <div className="form-group">
            <label>Plazo (número de cuotas) *</label>
            <input
              type="number"
              name="plazo"
              value={formData.plazo}
              onChange={handleChange}
              required
              min="1"
            />
          </div>

          <div className="form-group">
            <label>Fecha de Primer Pago</label>
            <input
              type="date"
              name="fechaPrimerPago"
              value={formData.fechaPrimerPago}
              onChange={handleChange}
            />
            <small>Si no se ingresa, se usará la fecha actual</small>
          </div>

          {fechaUltimoPago && (
            <div className="info-box">
              <strong>Fecha de Último Pago:</strong> {fechaUltimoPago}
            </div>
          )}
        </div>

        {tablaAmortizacion.length > 0 && (
          <div className="form-section">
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
                    <th>Saldo</th>
                  </tr>
                </thead>
                <tbody>
                  {tablaAmortizacion.map(cuota => (
                    <tr key={cuota.numero}>
                      <td>{cuota.numero}</td>
                      <td>{cuota.fecha}</td>
                      <td>${cuota.capital.toLocaleString()}</td>
                      <td>${cuota.interes.toLocaleString()}</td>
                      <td>${cuota.totalCuota.toLocaleString()}</td>
                      <td>${cuota.saldo.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <button type="submit" className="btn-submit">Crear Préstamo</button>
      </form>
    </div>
  )
}

export default CrearPrestamo

