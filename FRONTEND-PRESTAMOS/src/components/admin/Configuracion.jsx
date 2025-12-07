import React, { useState } from 'react'
import { usePrestamos } from '../../context/PrestamosContext'
import './Configuracion.css'

const Configuracion = () => {
  const { 
    configuracion, 
    actualizarTipoCuota, 
    agregarTipoCuota, 
    actualizarOmitirDias 
  } = usePrestamos()

  const [nuevoTipo, setNuevoTipo] = useState({
    nombre: '',
    dias: ''
  })

  const handleActualizarTipo = (id, dias) => {
    if (!dias || dias <= 0) {
      alert('Los días deben ser un número positivo')
      return
    }
    actualizarTipoCuota(id, { dias: parseInt(dias) })
  }

  const handleAgregarTipo = () => {
    if (!nuevoTipo.nombre || !nuevoTipo.dias) {
      alert('Complete todos los campos')
      return
    }
    agregarTipoCuota(nuevoTipo.nombre, parseInt(nuevoTipo.dias))
    setNuevoTipo({ nombre: '', dias: '' })
    alert('Tipo de cuota agregado exitosamente')
  }

  const handleOmitirDias = (dia, accion) => {
    let dias = 0
    if (accion === '+1') {
      dias = -1 // Cobrar un día antes
    } else if (accion === '-1') {
      dias = 1 // Cobrar un día después
    }
    actualizarOmitirDias(dia, accion, dias)
  }

  return (
    <div className="configuracion">
      <h1>Configuración</h1>

      <div className="config-container">
        <div className="config-section">
          <h2>Tipos de Cuotas</h2>
          
          <div className="tipos-cuotas-list">
            {configuracion.tiposCuotas.map(tipo => (
              <div key={tipo.id} className="tipo-cuota-item">
                <div className="tipo-info">
                  <strong>{tipo.nombre}</strong>
                  <input
                    type="number"
                    value={tipo.dias}
                    onChange={(e) => handleActualizarTipo(tipo.id, e.target.value)}
                    min="1"
                    className="dias-input"
                  />
                  <span>días</span>
                </div>
              </div>
            ))}
          </div>

          <div className="agregar-tipo">
            <h3>Agregar Nuevo Tipo</h3>
            <div className="form-agregar">
              <input
                type="text"
                placeholder="Nombre del tipo"
                value={nuevoTipo.nombre}
                onChange={(e) => setNuevoTipo({ ...nuevoTipo, nombre: e.target.value })}
              />
              <input
                type="number"
                placeholder="Días"
                value={nuevoTipo.dias}
                onChange={(e) => setNuevoTipo({ ...nuevoTipo, dias: e.target.value })}
                min="1"
              />
              <button onClick={handleAgregarTipo} className="btn-agregar">
                Agregar
              </button>
            </div>
          </div>
        </div>

        <div className="config-section">
          <h2>Omitir Días</h2>
          <p className="section-description">
            Configure qué hacer cuando una fecha de cobro cae en sábado o domingo
          </p>

          <div className="omitir-dias-list">
            <div className="omitir-dia-item">
              <div className="dia-header">
                <strong>Sábado</strong>
                <span className="dia-descripcion">
                  Si cae en sábado:
                </span>
              </div>
              <div className="dia-actions">
                <button
                  className={configuracion.omitirDias.sabado?.accion === '+1' ? 'active' : ''}
                  onClick={() => handleOmitirDias('sabado', '+1')}
                >
                  +1 día (Cobrar viernes)
                </button>
                <button
                  className={configuracion.omitirDias.sabado?.accion === '-1' ? 'active' : ''}
                  onClick={() => handleOmitirDias('sabado', '-1')}
                >
                  -1 día (Cobrar domingo)
                </button>
                <button
                  className={configuracion.omitirDias.sabado?.accion === 'sin-accion' ? 'active' : ''}
                  onClick={() => handleOmitirDias('sabado', 'sin-accion')}
                >
                  Sin acción
                </button>
              </div>
            </div>

            <div className="omitir-dia-item">
              <div className="dia-header">
                <strong>Domingo</strong>
                <span className="dia-descripcion">
                  Si cae en domingo:
                </span>
              </div>
              <div className="dia-actions">
                <button
                  className={configuracion.omitirDias.domingo?.accion === '+1' ? 'active' : ''}
                  onClick={() => handleOmitirDias('domingo', '+1')}
                >
                  +1 día (Cobrar sábado)
                </button>
                <button
                  className={configuracion.omitirDias.domingo?.accion === '-1' ? 'active' : ''}
                  onClick={() => handleOmitirDias('domingo', '-1')}
                >
                  -1 día (Cobrar lunes)
                </button>
                <button
                  className={configuracion.omitirDias.domingo?.accion === 'sin-accion' ? 'active' : ''}
                  onClick={() => handleOmitirDias('domingo', 'sin-accion')}
                >
                  Sin acción
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Configuracion

