import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { usePrestamos } from '../../context/PrestamosContext'
import './SolicitarPrestamo.css'

const SolicitarPrestamo = () => {
  const navigate = useNavigate()
  const { usuarioActual, crearSolicitudPrestamo } = usePrestamos()

  const [montoCredito, setMontoCredito] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()

    if (!montoCredito || parseFloat(montoCredito) <= 0) {
      alert('Por favor ingrese un monto válido')
      return
    }

    crearSolicitudPrestamo({
      clienteId: usuarioActual.id,
      nombreCliente: usuarioActual.nombre,
      montoCredito: parseFloat(montoCredito)
    })

    alert('Solicitud enviada exitosamente. El administrador la revisará y definirá las condiciones del préstamo.')
    setMontoCredito('')
    navigate('/user')
  }

  return (
    <div className="solicitar-prestamo">
      <h1>Solicitar Préstamo</h1>
      <p className="solicitud-info">
        Ingresa el monto que deseas solicitar. El administrador revisará tu solicitud 
        y definirá las condiciones del préstamo (interés, plazo y cuotas).
      </p>

      <form onSubmit={handleSubmit} className="solicitud-form">
        <div className="form-group">
          <label>Monto del Crédito *</label>
          <input
            type="number"
            value={montoCredito}
            onChange={(e) => setMontoCredito(e.target.value)}
            required
            min="0"
            step="0.01"
            placeholder="Ingrese el monto que desea solicitar"
          />
        </div>

        <div className="form-actions">
          <button type="submit" className="btn-enviar">
            Enviar Solicitud
          </button>
          <button 
            type="button" 
            onClick={() => navigate('/user')}
            className="btn-cancelar"
          >
            Cancelar
          </button>
        </div>
      </form>
    </div>
  )
}

export default SolicitarPrestamo

