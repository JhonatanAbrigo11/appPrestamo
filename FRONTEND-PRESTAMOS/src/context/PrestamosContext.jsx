import React, { createContext, useContext, useState, useEffect } from 'react'
import { calcularTablaAmortizacion, calcularFechaUltimoPago, aplicarOmitirDias } from '../utils/prestamosUtils'

const PrestamosContext = createContext()

export const usePrestamos = () => {
  const context = useContext(PrestamosContext)
  if (!context) {
    throw new Error('usePrestamos debe usarse dentro de PrestamosProvider')
  }
  return context
}

export const PrestamosProvider = ({ children }) => {
  // Estados principales
  const [usuarios, setUsuarios] = useState([])
  const [prestamos, setPrestamos] = useState([])
  const [cobros, setCobros] = useState([])
  const [gastos, setGastos] = useState([])
  const [solicitudesPrestamos, setSolicitudesPrestamos] = useState([])
  const [notificaciones, setNotificaciones] = useState([])
  const [configuracion, setConfiguracion] = useState({
    tiposCuotas: [
      { id: 1, nombre: 'Diario', dias: 1 },
      { id: 2, nombre: 'Semanal', dias: 7 },
      { id: 3, nombre: 'Quincenal', dias: 15 },
      { id: 4, nombre: 'Mensual', dias: 30 }
    ],
    omitirDias: {
      sabado: { accion: '+1', dias: -1 },
      domingo: { accion: '-1', dias: 1 }
    }
  })
  const [usuarioActual, setUsuarioActual] = useState(null)
  const [rolActual, setRolActual] = useState(null)

  // Cargar datos del localStorage al iniciar
  useEffect(() => {
    const usuariosStorage = localStorage.getItem('usuarios')
    const prestamosStorage = localStorage.getItem('prestamos')
    const cobrosStorage = localStorage.getItem('cobros')
    const gastosStorage = localStorage.getItem('gastos')
    const solicitudesStorage = localStorage.getItem('solicitudesPrestamos')
    const notificacionesStorage = localStorage.getItem('notificaciones')
    const configStorage = localStorage.getItem('configuracion')
    const usuarioStorage = localStorage.getItem('usuarioActual')
    const rolStorage = localStorage.getItem('rolActual')

    let usuariosCargados = []
    if (usuariosStorage) {
      usuariosCargados = JSON.parse(usuariosStorage)
      setUsuarios(usuariosCargados)
    }

    // Crear usuario demo si no existe
    const usuarioDemo = usuariosCargados.find(u => u.correo === 'usuario@demo.com')
    if (!usuarioDemo) {
      const nuevoUsuarioDemo = {
        id: 'demo-user-001',
        nombre: 'Usuario Demo',
        correo: 'usuario@demo.com',
        contraseña: 'demo123',
        cedula: '1234567890',
        edad: '25',
        direccion: 'Dirección demo',
        celular: '3001234567',
        notas: 'Cuenta de demostración',
        fechaRegistro: new Date().toISOString()
      }
      usuariosCargados.push(nuevoUsuarioDemo)
      setUsuarios(usuariosCargados)
    }

    if (prestamosStorage) setPrestamos(JSON.parse(prestamosStorage))
    if (cobrosStorage) setCobros(JSON.parse(cobrosStorage))
    if (gastosStorage) setGastos(JSON.parse(gastosStorage))
    if (solicitudesStorage) setSolicitudesPrestamos(JSON.parse(solicitudesStorage))
    if (notificacionesStorage) setNotificaciones(JSON.parse(notificacionesStorage))
    if (configStorage) setConfiguracion(JSON.parse(configStorage))
    if (usuarioStorage) setUsuarioActual(JSON.parse(usuarioStorage))
    if (rolStorage) setRolActual(rolStorage)
  }, [])

  // Guardar en localStorage cuando cambien los datos
  useEffect(() => {
    localStorage.setItem('usuarios', JSON.stringify(usuarios))
  }, [usuarios])

  useEffect(() => {
    localStorage.setItem('prestamos', JSON.stringify(prestamos))
  }, [prestamos])

  useEffect(() => {
    localStorage.setItem('cobros', JSON.stringify(cobros))
  }, [cobros])

  useEffect(() => {
    localStorage.setItem('gastos', JSON.stringify(gastos))
  }, [gastos])

  useEffect(() => {
    localStorage.setItem('solicitudesPrestamos', JSON.stringify(solicitudesPrestamos))
  }, [solicitudesPrestamos])

  useEffect(() => {
    localStorage.setItem('notificaciones', JSON.stringify(notificaciones))
  }, [notificaciones])

  useEffect(() => {
    localStorage.setItem('configuracion', JSON.stringify(configuracion))
  }, [configuracion])

  useEffect(() => {
    if (usuarioActual) {
      localStorage.setItem('usuarioActual', JSON.stringify(usuarioActual))
    } else {
      localStorage.removeItem('usuarioActual')
    }
  }, [usuarioActual])

  useEffect(() => {
    if (rolActual) {
      localStorage.setItem('rolActual', rolActual)
    } else {
      localStorage.removeItem('rolActual')
    }
  }, [rolActual])

  // Funciones de autenticación
  const login = (usuario, rol) => {
    setUsuarioActual(usuario)
    setRolActual(rol)
  }

  const logout = () => {
    setUsuarioActual(null)
    setRolActual(null)
  }

  // Funciones de usuarios
  const crearUsuario = (datosUsuario) => {
    const nuevoUsuario = {
      id: Date.now().toString(),
      ...datosUsuario,
      fechaRegistro: new Date().toISOString()
    }
    setUsuarios([...usuarios, nuevoUsuario])
    return nuevoUsuario
  }

  const obtenerUsuarioPorId = (id) => {
    return usuarios.find(u => u.id === id)
  }

  const obtenerUsuarioPorCedula = (cedula) => {
    return usuarios.find(u => u.cedula === cedula)
  }

  const obtenerUsuarioPorCorreo = (correo) => {
    return usuarios.find(u => u.correo && u.correo.toLowerCase() === correo.toLowerCase())
  }

  const validarLoginUsuario = (correo, contraseña) => {
    const usuario = obtenerUsuarioPorCorreo(correo)
    if (!usuario) {
      return { valido: false, mensaje: 'Usuario no encontrado' }
    }
    if (usuario.contraseña !== contraseña) {
      return { valido: false, mensaje: 'Contraseña incorrecta' }
    }
    return { valido: true, usuario }
  }

  const validarLoginAdmin = (correo, contraseña) => {
    // Credenciales por defecto del administrador (en producción esto debería venir de un backend)
    const adminCorreo = 'admin@prestamos.com'
    const adminContraseña = 'admin123'
    
    if (correo.toLowerCase() === adminCorreo && contraseña === adminContraseña) {
      return { valido: true, usuario: { nombre: 'Administrador', correo: adminCorreo, rol: 'admin' } }
    }
    return { valido: false, mensaje: 'Credenciales incorrectas' }
  }

  // Funciones de préstamos
  const crearPrestamo = (datosPrestamo) => {
    const tipoCuota = configuracion.tiposCuotas.find(t => t.id === datosPrestamo.tipoCuotaId)
    const diasPorCuota = tipoCuota ? tipoCuota.dias : 30

    let fechaPrimerPago = datosPrestamo.fechaPrimerPago
    if (!fechaPrimerPago) {
      fechaPrimerPago = new Date().toISOString().split('T')[0]
    }

    // Aplicar omitir días si es necesario
    fechaPrimerPago = aplicarOmitirDias(fechaPrimerPago, configuracion.omitirDias)

    const fechaUltimoPago = calcularFechaUltimoPago(
      fechaPrimerPago,
      datosPrestamo.plazo,
      diasPorCuota
    )

    const tablaAmortizacion = calcularTablaAmortizacion({
      montoCredito: datosPrestamo.montoCredito,
      interes: datosPrestamo.interes,
      plazo: datosPrestamo.plazo,
      tipoAplicarInteres: datosPrestamo.tipoAplicarInteres,
      fechaPrimerPago,
      diasPorCuota
    })

    const nuevoPrestamo = {
      id: Date.now().toString(),
      ...datosPrestamo,
      fechaPrimerPago,
      fechaUltimoPago,
      tablaAmortizacion,
      estado: 'activo',
      fechaCreacion: new Date().toISOString()
    }

    setPrestamos([...prestamos, nuevoPrestamo])
    return nuevoPrestamo
  }

  const actualizarPrestamo = (id, datos) => {
    setPrestamos(prestamos.map(p => p.id === id ? { ...p, ...datos } : p))
  }

  const obtenerPrestamosPorUsuario = (usuarioId) => {
    return prestamos.filter(p => p.clienteId === usuarioId)
  }

  const obtenerPrestamoActivoPorUsuario = (usuarioId) => {
    return prestamos.find(p => p.clienteId === usuarioId && p.estado === 'activo')
  }

  // Funciones de solicitudes
  const crearSolicitudPrestamo = (datosSolicitud) => {
    const nuevaSolicitud = {
      id: Date.now().toString(),
      ...datosSolicitud,
      fechaSolicitud: new Date().toISOString(),
      estado: 'pendiente'
    }
    setSolicitudesPrestamos([...solicitudesPrestamos, nuevaSolicitud])
    
    // Crear notificación para el administrador
    const notificacion = {
      id: Date.now().toString(),
      tipo: 'solicitud_prestamo',
      mensaje: `Nueva solicitud de préstamo de ${datosSolicitud.nombreCliente}`,
      solicitudId: nuevaSolicitud.id,
      fecha: new Date().toISOString(),
      leida: false
    }
    setNotificaciones([...notificaciones, notificacion])
    
    return nuevaSolicitud
  }

  const aceptarSolicitud = (solicitudId, datosPrestamo = null) => {
    const solicitud = solicitudesPrestamos.find(s => s.id === solicitudId)
    if (solicitud) {
      // Si se proporcionan datos del préstamo, usarlos; si no, usar los de la solicitud (compatibilidad)
      const datosFinales = datosPrestamo || {
        interes: solicitud.interes,
        plazo: solicitud.plazo,
        tipoCuotaId: solicitud.tipoCuotaId,
        tipoAplicarInteres: solicitud.tipoAplicarInteres || 'cuotas',
        fechaConcesion: solicitud.fechaConcesion || new Date().toISOString().split('T')[0],
        fechaPrimerPago: solicitud.fechaPrimerPago
      }

      // Crear préstamo desde la solicitud
      crearPrestamo({
        clienteId: solicitud.clienteId,
        nombreCliente: solicitud.nombreCliente,
        montoCredito: solicitud.montoCredito,
        interes: datosFinales.interes,
        plazo: datosFinales.plazo,
        tipoCuotaId: datosFinales.tipoCuotaId,
        tipoAplicarInteres: datosFinales.tipoAplicarInteres,
        fechaConcesion: datosFinales.fechaConcesion,
        fechaPrimerPago: datosFinales.fechaPrimerPago
      })
      
      // Actualizar estado de solicitud
      setSolicitudesPrestamos(solicitudesPrestamos.map(s => 
        s.id === solicitudId ? { ...s, estado: 'aceptada' } : s
      ))
      
      // Marcar notificación como leída
      setNotificaciones(notificaciones.map(n => 
        n.solicitudId === solicitudId ? { ...n, leida: true } : n
      ))
    }
  }

  const rechazarSolicitud = (solicitudId) => {
    setSolicitudesPrestamos(solicitudesPrestamos.map(s => 
      s.id === solicitudId ? { ...s, estado: 'rechazada' } : s
    ))
    setNotificaciones(notificaciones.map(n => 
      n.solicitudId === solicitudId ? { ...n, leida: true } : n
    ))
  }

  // Funciones de cobros
  const crearCobro = (datosCobro) => {
    const nuevoCobro = {
      id: Date.now().toString(),
      ...datosCobro,
      fechaCobro: new Date().toISOString()
    }
    setCobros([...cobros, nuevoCobro])
    
    // Actualizar préstamo con el cobro
    const prestamo = prestamos.find(p => p.id === datosCobro.prestamoId)
    if (prestamo) {
      // Actualizar tabla de amortización
      const tablaActualizada = prestamo.tablaAmortizacion.map(cuota => {
        if (cuota.numero === datosCobro.numeroCuota) {
          return {
            ...cuota,
            valorCobrado: (cuota.valorCobrado || 0) + datosCobro.valorCobrado,
            fechaCobro: datosCobro.fechaCobro,
            metodoPago: datosCobro.metodoPago,
            observaciones: datosCobro.observaciones
          }
        }
        return cuota
      })
      
      actualizarPrestamo(prestamo.id, { tablaAmortizacion: tablaActualizada })
    }
    
    return nuevoCobro
  }

  const eliminarCobro = (id) => {
    setCobros(cobros.filter(c => c.id !== id))
  }

  const obtenerCobrosPorPrestamo = (prestamoId) => {
    return cobros.filter(c => c.prestamoId === prestamoId)
  }

  // Funciones de gastos
  const crearGasto = (datosGasto) => {
    const nuevoGasto = {
      id: Date.now().toString(),
      ...datosGasto,
      fechaCreacion: new Date().toISOString()
    }
    setGastos([...gastos, nuevoGasto])
    return nuevoGasto
  }

  const eliminarGasto = (id) => {
    setGastos(gastos.filter(g => g.id !== id))
  }

  const obtenerGastosPorFiltro = (filtro) => {
    const hoy = new Date()
    let fechaInicio = null

    switch (filtro) {
      case 'dia':
        fechaInicio = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate())
        break
      case 'semana':
        fechaInicio = new Date(hoy)
        fechaInicio.setDate(hoy.getDate() - 7)
        break
      case '15dias':
        fechaInicio = new Date(hoy)
        fechaInicio.setDate(hoy.getDate() - 15)
        break
      case 'todas':
        return gastos
      default:
        return gastos
    }

    return gastos.filter(g => new Date(g.fecha) >= fechaInicio)
  }

  // Funciones de configuración
  const actualizarConfiguracion = (nuevaConfig) => {
    setConfiguracion({ ...configuracion, ...nuevaConfig })
  }

  const actualizarTipoCuota = (id, datos) => {
    setConfiguracion({
      ...configuracion,
      tiposCuotas: configuracion.tiposCuotas.map(t => 
        t.id === id ? { ...t, ...datos } : t
      )
    })
  }

  const agregarTipoCuota = (nombre, dias) => {
    const nuevoTipo = {
      id: Date.now(),
      nombre,
      dias
    }
    setConfiguracion({
      ...configuracion,
      tiposCuotas: [...configuracion.tiposCuotas, nuevoTipo]
    })
  }

  const actualizarOmitirDias = (dia, accion, dias) => {
    setConfiguracion({
      ...configuracion,
      omitirDias: {
        ...configuracion.omitirDias,
        [dia]: { accion, dias }
      }
    })
  }

  // Funciones de notificaciones
  const marcarNotificacionLeida = (id) => {
    setNotificaciones(notificaciones.map(n => 
      n.id === id ? { ...n, leida: true } : n
    ))
  }

  const obtenerNotificacionesNoLeidas = () => {
    return notificaciones.filter(n => !n.leida)
  }

  // Funciones de reportes
  const generarReporte = (fecha) => {
    const prestamosFecha = prestamos.filter(p => 
      p.fechaConcesion === fecha
    )

    return prestamosFecha.map(prestamo => {
      const cobrosPrestamo = obtenerCobrosPorPrestamo(prestamo.id)
      const totalIntereses = cobrosPrestamo.reduce((sum, c) => sum + (c.interes || 0), 0)
      const totalMora = cobrosPrestamo.reduce((sum, c) => sum + (c.mora || 0), 0)
      const gastosPrestamo = gastos.filter(g => 
        g.descripcion && g.descripcion.includes(prestamo.nombreCliente)
      )
      const totalGastos = gastosPrestamo.reduce((sum, g) => 
        sum + (g.tipo === 'Egreso' ? g.valor : -g.valor), 0
      )

      return {
        nombreCliente: prestamo.nombreCliente,
        valorCredito: prestamo.montoCredito,
        plazo: prestamo.plazo,
        interes: prestamo.interes,
        cuotas: prestamo.tablaAmortizacion.length,
        totalIntereses,
        totalMora,
        totalGastos
      }
    })
  }

  // Obtener cobros próximos (próximos 7 días)
  const obtenerCobrosProximos = () => {
    const hoy = new Date()
    const en7Dias = new Date()
    en7Dias.setDate(hoy.getDate() + 7)

    return prestamos
      .filter(p => p.estado === 'activo')
      .map(prestamo => {
        const proximaCuota = prestamo.tablaAmortizacion.find(cuota => 
          !cuota.valorCobrado || cuota.valorCobrado < cuota.totalCuota
        )

        if (!proximaCuota) return null

        const fechaCobro = new Date(proximaCuota.fecha)
        if (fechaCobro >= hoy && fechaCobro <= en7Dias) {
          const diasFaltantes = Math.ceil((fechaCobro - hoy) / (1000 * 60 * 60 * 24))
          return {
            prestamoId: prestamo.id,
            nombreCliente: prestamo.nombreCliente,
            valorCredito: prestamo.montoCredito,
            plazo: prestamo.plazo,
            cuotas: prestamo.tablaAmortizacion.length,
            proximaFecha: proximaCuota.fecha,
            fechaCobro: proximaCuota.fecha,
            diasFaltantes,
            numeroCuota: proximaCuota.numero,
            valorCuota: proximaCuota.totalCuota
          }
        }
        return null
      })
      .filter(item => item !== null)
      .sort((a, b) => new Date(a.fechaCobro) - new Date(b.fechaCobro))
  }

  // Resumen general
  const obtenerResumenGeneral = () => {
    const prestamosActivos = prestamos.filter(p => p.estado === 'activo')
    const prestamosPagados = prestamos.filter(p => p.estado === 'pagado')
    const prestamosPendientes = prestamos.filter(p => p.estado === 'pendiente')

    const totalIntereses = cobros.reduce((sum, c) => sum + (c.interes || 0), 0)

    return {
      interesGanado: totalIntereses,
      creditosConcedidos: prestamos.length,
      creditosPagados: prestamosPagados.length,
      creditosPendientes: prestamosPendientes.length
    }
  }

  const value = {
    // Estados
    usuarios,
    prestamos,
    cobros,
    gastos,
    solicitudesPrestamos,
    notificaciones,
    configuracion,
    usuarioActual,
    rolActual,
    
    // Autenticación
    login,
    logout,
    
    // Usuarios
    crearUsuario,
    obtenerUsuarioPorId,
    obtenerUsuarioPorCedula,
    obtenerUsuarioPorCorreo,
    validarLoginUsuario,
    validarLoginAdmin,
    
    // Préstamos
    crearPrestamo,
    actualizarPrestamo,
    obtenerPrestamosPorUsuario,
    obtenerPrestamoActivoPorUsuario,
    
    // Solicitudes
    crearSolicitudPrestamo,
    aceptarSolicitud,
    rechazarSolicitud,
    
    // Cobros
    crearCobro,
    eliminarCobro,
    obtenerCobrosPorPrestamo,
    
    // Gastos
    crearGasto,
    eliminarGasto,
    obtenerGastosPorFiltro,
    
    // Configuración
    actualizarConfiguracion,
    actualizarTipoCuota,
    agregarTipoCuota,
    actualizarOmitirDias,
    
    // Notificaciones
    marcarNotificacionLeida,
    obtenerNotificacionesNoLeidas,
    
    // Reportes
    generarReporte,
    obtenerCobrosProximos,
    obtenerResumenGeneral
  }

  return (
    <PrestamosContext.Provider value={value}>
      {children}
    </PrestamosContext.Provider>
  )
}

