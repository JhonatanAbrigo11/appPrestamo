import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { usePrestamos } from '../context/PrestamosContext'
import Navbar from '../components/Navbar'
import AdminPanel from '../components/admin/AdminPanel'
import CrearPrestamo from '../components/admin/CrearPrestamo'
import Cobros from '../components/admin/Cobros'
import Reportes from '../components/admin/Reportes'
import Gastos from '../components/admin/Gastos'
import Configuracion from '../components/admin/Configuracion'
import Notificaciones from '../components/admin/Notificaciones'
import './AdminDashboard.css'

const AdminDashboard = () => {
  const { rolActual } = usePrestamos()

  if (rolActual !== 'admin') {
    return <Navigate to="/" replace />
  }

  return (
    <div className="admin-dashboard">
      <Navbar />
      <div className="dashboard-content">
        <Notificaciones />
        <Routes>
          <Route path="/" element={<AdminPanel />} />
          <Route path="crear-prestamo" element={<CrearPrestamo />} />
          <Route path="cobros" element={<Cobros />} />
          <Route path="reportes" element={<Reportes />} />
          <Route path="gastos" element={<Gastos />} />
          <Route path="configuracion" element={<Configuracion />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </div>
    </div>
  )
}

export default AdminDashboard

