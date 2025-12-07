import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { usePrestamos } from '../context/PrestamosContext'
import './Login.css'

const Login = () => {
  const navigate = useNavigate()
  const { login, crearUsuario, obtenerUsuarioPorCorreo, validarLoginUsuario, validarLoginAdmin } = usePrestamos()
  const [rolSeleccionado, setRolSeleccionado] = useState('usuario') // 'usuario' o 'admin'
  const [vista, setVista] = useState('login') // 'login' o 'registro' (solo para usuarios)
  
  // Datos para login
  const [loginData, setLoginData] = useState({
    correo: '',
    contraseña: ''
  })

  // Datos para registro
  const [registroData, setRegistroData] = useState({
    nombre: '',
    correo: '',
    contraseña: '',
    confirmarContraseña: '',
    cedula: '',
    edad: '',
    direccion: '',
    celular: '',
    notas: ''
  })

  const handleLoginChange = (e) => {
    setLoginData({
      ...loginData,
      [e.target.name]: e.target.value
    })
  }

  const handleRegistroChange = (e) => {
    setRegistroData({
      ...registroData,
      [e.target.name]: e.target.value
    })
  }

  const handleLogin = (e) => {
    e.preventDefault()

    if (!loginData.correo || !loginData.contraseña) {
      alert('Por favor complete todos los campos')
      return
    }

    if (rolSeleccionado === 'admin') {
      // Login como administrador
      const resultado = validarLoginAdmin(loginData.correo, loginData.contraseña)
      if (!resultado.valido) {
        alert(resultado.mensaje)
        return
      }
      login(resultado.usuario, 'admin')
      navigate('/admin')
    } else {
      // Login como usuario - validar correo y contraseña
      const resultado = validarLoginUsuario(loginData.correo, loginData.contraseña)
      if (!resultado.valido) {
        alert(resultado.mensaje)
        if (resultado.mensaje === 'Usuario no encontrado') {
          setVista('registro')
        }
        return
      }

      login(resultado.usuario, 'usuario')
      navigate('/user')
    }
  }

  const handleRegistro = (e) => {
    e.preventDefault()

    if (!registroData.nombre || !registroData.correo || !registroData.contraseña) {
      alert('Por favor complete los campos requeridos (Nombre, Correo y Contraseña)')
      return
    }

    if (registroData.contraseña !== registroData.confirmarContraseña) {
      alert('Las contraseñas no coinciden')
      return
    }

    if (registroData.contraseña.length < 6) {
      alert('La contraseña debe tener al menos 6 caracteres')
      return
    }

    // Verificar si el usuario ya existe por correo
    const usuarioExistente = obtenerUsuarioPorCorreo(registroData.correo)
    if (usuarioExistente) {
      alert('Ya existe un usuario con este correo. Por favor inicie sesión.')
      setVista('login')
      setLoginData({ correo: registroData.correo, contraseña: '' })
      return
    }

    // Crear nuevo usuario (sin confirmarContraseña)
    const { confirmarContraseña, ...datosUsuario } = registroData
    const nuevoUsuario = crearUsuario(datosUsuario)
    login(nuevoUsuario, 'usuario')
    navigate('/user')
  }

  return (
    <div className="login-container">
      <div className="login-card">
        <h1>Sistema de Préstamos</h1>

        {vista === 'login' ? (
          <form onSubmit={handleLogin} className="login-form">
            <div className="form-group">
              <label>Rol *</label>
              <select
                name="rol"
                value={rolSeleccionado}
                onChange={(e) => setRolSeleccionado(e.target.value)}
                required
                className="rol-select"
              >
                <option value="usuario">👤 Usuario</option>
                <option value="admin">🔐 Administrador</option>
              </select>
            </div>

            <div className="form-group">
              <label>Correo *</label>
              <input
                type="email"
                name="correo"
                value={loginData.correo}
                onChange={handleLoginChange}
                required
                placeholder="correo@ejemplo.com"
              />
            </div>

            <div className="form-group">
              <label>Contraseña *</label>
              <input
                type="password"
                name="contraseña"
                value={loginData.contraseña}
                onChange={handleLoginChange}
                required
                placeholder="Ingrese su contraseña"
              />
            </div>

            <div className="demo-credentials">
              <p className="demo-title">📋 Cuentas Demo:</p>
              {rolSeleccionado === 'admin' ? (
                <div className="demo-box">
                  <p className="demo-role">🔐 Administrador</p>
                  <p className="demo-info">
                    <strong>Correo:</strong> admin@prestamos.com<br />
                    <strong>Contraseña:</strong> admin123
                  </p>
                </div>
              ) : (
                <div className="demo-box">
                  <p className="demo-role">👤 Usuario</p>
                  <p className="demo-info">
                    <strong>Correo:</strong> usuario@demo.com<br />
                    <strong>Contraseña:</strong> demo123
                  </p>
                </div>
              )}
            </div>

            <button type="submit" className="btn-primary">
              {rolSeleccionado === 'admin' ? 'Ingresar como Administrador' : 'Iniciar Sesión'}
            </button>

            {rolSeleccionado === 'usuario' && (
              <p className="registro-link">
                ¿No tienes cuenta? <span onClick={() => setVista('registro')}>Regístrate aquí</span>
              </p>
            )}
          </form>
        ) : (
          <form onSubmit={handleRegistro} className="login-form">
            <p className="registro-info">Registro de Usuario</p>
            
            <div className="form-group">
              <label>Nombre *</label>
              <input
                type="text"
                name="nombre"
                value={registroData.nombre}
                onChange={handleRegistroChange}
                required
                placeholder="Ingrese su nombre completo"
              />
            </div>

            <div className="form-group">
              <label>Correo *</label>
              <input
                type="email"
                name="correo"
                value={registroData.correo}
                onChange={handleRegistroChange}
                required
                placeholder="correo@ejemplo.com"
              />
            </div>

            <div className="form-group">
              <label>Contraseña *</label>
              <input
                type="password"
                name="contraseña"
                value={registroData.contraseña}
                onChange={handleRegistroChange}
                required
                placeholder="Mínimo 6 caracteres"
                minLength="6"
              />
            </div>

            <div className="form-group">
              <label>Confirmar Contraseña *</label>
              <input
                type="password"
                name="confirmarContraseña"
                value={registroData.confirmarContraseña}
                onChange={handleRegistroChange}
                required
                placeholder="Confirme su contraseña"
                minLength="6"
              />
            </div>

            <div className="form-group">
              <label>Cédula</label>
              <input
                type="text"
                name="cedula"
                value={registroData.cedula}
                onChange={handleRegistroChange}
                placeholder="Ingrese su cédula"
              />
            </div>

            <div className="form-group">
              <label>Edad</label>
              <input
                type="number"
                name="edad"
                value={registroData.edad}
                onChange={handleRegistroChange}
                placeholder="Ingrese su edad"
                min="0"
              />
            </div>

            <div className="form-group">
              <label>Dirección</label>
              <input
                type="text"
                name="direccion"
                value={registroData.direccion}
                onChange={handleRegistroChange}
                placeholder="Ingrese su dirección"
              />
            </div>

            <div className="form-group">
              <label>Celular</label>
              <input
                type="text"
                name="celular"
                value={registroData.celular}
                onChange={handleRegistroChange}
                placeholder="Ingrese su número de celular"
              />
            </div>

            <div className="form-group">
              <label>Notas</label>
              <textarea
                name="notas"
                value={registroData.notas}
                onChange={handleRegistroChange}
                rows="3"
                placeholder="Notas adicionales (opcional)"
              />
            </div>

            <button type="submit" className="btn-primary">
              Registrarse
            </button>
            <p className="login-link">
              ¿Ya tienes cuenta? <span onClick={() => setVista('login')}>Inicia sesión aquí</span>
            </p>
          </form>
        )}
      </div>
    </div>
  )
}

export default Login

