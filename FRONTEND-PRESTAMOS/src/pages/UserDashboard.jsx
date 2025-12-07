import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { usePrestamos } from '../context/PrestamosContext'
import Navbar from '../components/Navbar'
import UserPanel from '../components/user/UserPanel'
import MiPerfil from '../components/user/MiPerfil'
import SolicitarPrestamo from '../components/user/SolicitarPrestamo'
import './UserDashboard.css'

const UserDashboard = () => {
  const { rolActual } = usePrestamos()

  if (rolActual !== 'usuario') {
    return <Navigate to="/" replace />
  }

  return (
    <div className="user-dashboard">
      <Navbar />
      <div className="dashboard-content">
        <Routes>
          <Route path="/" element={<UserPanel />} />
          <Route path="perfil" element={<MiPerfil />} />
          <Route path="solicitar" element={<SolicitarPrestamo />} />
          <Route path="*" element={<Navigate to="/user" replace />} />
        </Routes>
      </div>
    </div>
  )
}

export default UserDashboard

