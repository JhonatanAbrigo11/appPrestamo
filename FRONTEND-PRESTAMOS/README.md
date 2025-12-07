# Sistema de Gestión de Préstamos

Aplicación web completa para la gestión de préstamos, desarrollada con React y CSS puro. Incluye funcionalidades para administradores y usuarios, con diseño responsive para web y móvil.

## 🚀 Características

### Administrador
- ✅ Crear préstamos con tabla de amortización automática
- ✅ Gestión de cobros con cálculo de mora
- ✅ Reportes por fecha
- ✅ Registro de gastos e ingresos
- ✅ Configuración de tipos de cuotas y días omitidos
- ✅ Panel con resumen general y cobros próximos
- ✅ Notificaciones de solicitudes de préstamos

### Usuario
- ✅ Visualización de tabla de amortización con progreso
- ✅ Solicitud de préstamos
- ✅ Mi Perfil con información personal
- ✅ Link directo a WhatsApp del administrador

## 📦 Instalación Local

1. Instalar dependencias:
```bash
npm install
```

2. Iniciar el servidor de desarrollo:
```bash
npm run dev
```

3. Abrir en el navegador:
```
http://localhost:3000
```

## 🌐 Despliegue en Vercel

### Opción 1: Desde la CLI de Vercel

1. Instalar Vercel CLI globalmente:
```bash
npm i -g vercel
```

2. Iniciar sesión en Vercel:
```bash
vercel login
```

3. Desplegar el proyecto:
```bash
vercel
```

4. Para producción:
```bash
vercel --prod
```

### Opción 2: Desde el Dashboard de Vercel

1. Ir a [vercel.com](https://vercel.com) e iniciar sesión
2. Hacer clic en "Add New Project"
3. Conectar tu repositorio de GitHub/GitLab/Bitbucket
4. Vercel detectará automáticamente que es un proyecto Vite
5. Hacer clic en "Deploy"

### Configuración Automática

Vercel detectará automáticamente:
- **Framework**: Vite
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Install Command**: `npm install`

## 🎯 Uso

### Cuentas Demo

**Administrador:**
- Correo: `admin@prestamos.com`
- Contraseña: `admin123`

**Usuario:**
- Correo: `usuario@demo.com`
- Contraseña: `demo123`

### Como Administrador
1. En la pantalla de login, selecciona "Administrador" en el dropdown
2. Ingresa las credenciales del administrador
3. Desde el panel podrás:
   - Crear nuevos préstamos
   - Gestionar cobros
   - Ver reportes
   - Registrar gastos
   - Configurar tipos de cuotas

### Como Usuario
1. En la pantalla de login, selecciona "Usuario" en el dropdown
2. Ingresa las credenciales del usuario demo o regístrate
3. Ingresa al sistema para ver tu préstamo, perfil o solicitar uno nuevo

## 🛠️ Tecnologías

- React 18
- React Router DOM
- Vite
- CSS puro (sin frameworks)
- LocalStorage para persistencia de datos

## 📱 Responsive

La aplicación está completamente optimizada para:
- Pantallas de escritorio
- Tablets
- Dispositivos móviles

## 💾 Almacenamiento

Todos los datos se guardan en el localStorage del navegador:
- Usuarios
- Préstamos
- Cobros
- Gastos
- Configuraciones
- Notificaciones

## 📝 Notas

- Esta es una aplicación de frontend únicamente, sin backend
- Los datos persisten en el navegador local
- Para producción, se recomienda implementar un backend real
- Las contraseñas se almacenan en texto plano (solo para demo)

## 🔧 Scripts Disponibles

- `npm run dev` - Inicia el servidor de desarrollo
- `npm run build` - Construye la aplicación para producción
- `npm run preview` - Previsualiza el build de producción
