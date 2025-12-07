// Utilidades para cálculos de préstamos

export const calcularTablaAmortizacion = ({
  montoCredito,
  interes,
  plazo,
  tipoAplicarInteres,
  fechaPrimerPago,
  diasPorCuota
}) => {
  const tabla = []
  let saldo = montoCredito
  const fechaInicio = new Date(fechaPrimerPago)

  // Calcular cuota base según tipo de interés
  let cuotaBase = 0
  if (tipoAplicarInteres === 'cuotas') {
    // Interés sobre cuotas: (Capital + Interés) / Número de cuotas
    const interesTotal = montoCredito * (interes / 100)
    cuotaBase = (montoCredito + interesTotal) / plazo
  } else {
    // Interés sobre capital: Capital / Número de cuotas + Interés sobre saldo
    cuotaBase = montoCredito / plazo
  }

  for (let i = 1; i <= plazo; i++) {
    const fechaCuota = new Date(fechaInicio)
    fechaCuota.setDate(fechaInicio.getDate() + (i - 1) * diasPorCuota)

    let capital = 0
    let interesCuota = 0

    if (tipoAplicarInteres === 'cuotas') {
      // Interés distribuido en todas las cuotas
      capital = montoCredito / plazo
      interesCuota = (montoCredito * (interes / 100)) / plazo
    } else {
      // Interés sobre saldo pendiente
      capital = montoCredito / plazo
      interesCuota = saldo * (interes / 100)
    }

    const totalCuota = capital + interesCuota
    saldo = Math.max(0, saldo - capital)

    tabla.push({
      numero: i,
      fecha: fechaCuota.toISOString().split('T')[0],
      capital: Math.round(capital * 100) / 100,
      interes: Math.round(interesCuota * 100) / 100,
      totalCuota: Math.round(totalCuota * 100) / 100,
      saldo: Math.round(saldo * 100) / 100,
      valorCobrado: 0,
      fechaCobro: null,
      metodoPago: null,
      observaciones: null
    })
  }

  return tabla
}

export const calcularFechaUltimoPago = (fechaPrimerPago, plazo, diasPorCuota) => {
  const fecha = new Date(fechaPrimerPago)
  fecha.setDate(fecha.getDate() + (plazo - 1) * diasPorCuota)
  return fecha.toISOString().split('T')[0]
}

export const aplicarOmitirDias = (fecha, omitirDias) => {
  const fechaObj = new Date(fecha)
  const diaSemana = fechaObj.getDay() // 0 = Domingo, 6 = Sábado

  if (diaSemana === 6 && omitirDias.sabado) {
    // Sábado
    const accion = omitirDias.sabado.accion
    if (accion === '+1') {
      fechaObj.setDate(fechaObj.getDate() - 1) // Viernes
    } else if (accion === '-1') {
      fechaObj.setDate(fechaObj.getDate() + 1) // Domingo (aunque no debería pasar)
    }
  } else if (diaSemana === 0 && omitirDias.domingo) {
    // Domingo
    const accion = omitirDias.domingo.accion
    if (accion === '+1') {
      fechaObj.setDate(fechaObj.getDate() - 1) // Sábado
    } else if (accion === '-1') {
      fechaObj.setDate(fechaObj.getDate() + 1) // Lunes
    }
  }

  return fechaObj.toISOString().split('T')[0]
}

export const calcularDiasAtraso = (fechaVencimiento) => {
  const hoy = new Date()
  const vencimiento = new Date(fechaVencimiento)
  const diferencia = hoy - vencimiento
  const dias = Math.ceil(diferencia / (1000 * 60 * 60 * 24))
  return dias > 0 ? dias : 0
}

export const calcularMora = (valorCuota, diasAtraso, porcentajeMora = 5) => {
  if (diasAtraso <= 0) return 0
  return (valorCuota * (porcentajeMora / 100)) * diasAtraso
}

export const recalcularCuotasConPagoExtra = (prestamo, pagoExtra) => {
  // Si el cliente paga más, recalcular cuántas cuotas quedan canceladas
  const tabla = prestamo.tablaAmortizacion.map(c => ({ ...c }))
  let saldoPendiente = pagoExtra

  // Buscar la primera cuota pendiente
  for (let i = 0; i < tabla.length; i++) {
    const valorCobrado = tabla[i].valorCobrado || 0
    if (valorCobrado >= tabla[i].totalCuota) continue

    const pendiente = tabla[i].totalCuota - valorCobrado
    if (saldoPendiente >= pendiente) {
      tabla[i].valorCobrado = tabla[i].totalCuota
      saldoPendiente -= pendiente
    } else {
      tabla[i].valorCobrado = valorCobrado + saldoPendiente
      saldoPendiente = 0
      break
    }
  }

  return tabla
}

export const formatearMoneda = (valor) => {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0
  }).format(valor)
}

export const formatearFecha = (fecha) => {
  if (!fecha) return ''
  const fechaObj = new Date(fecha)
  return fechaObj.toLocaleDateString('es-CO', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  })
}

