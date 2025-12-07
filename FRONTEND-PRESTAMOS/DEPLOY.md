# 🚀 Guía de Despliegue en Vercel

## Opción 1: Despliegue desde Vercel CLI (Recomendado)

### Paso 1: Instalar Vercel CLI
```bash
npm i -g vercel
```

### Paso 2: Iniciar sesión
```bash
vercel login
```

### Paso 3: Desplegar
Desde la raíz del proyecto, ejecuta:
```bash
vercel
```

Sigue las instrucciones:
- ¿Quieres sobrescribir la configuración? → **No** (si es la primera vez)
- ¿Qué directorio contiene tu código? → **.** (directorio actual)
- ¿Quieres ajustar la configuración? → **No** (Vercel detectará Vite automáticamente)

### Paso 4: Desplegar a Producción
```bash
vercel --prod
```

## Opción 2: Despliegue desde GitHub (Recomendado para producción)

### Paso 1: Subir código a GitHub
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/TU_USUARIO/prestamos.git
git push -u origin main
```

### Paso 2: Conectar con Vercel
1. Ve a [vercel.com](https://vercel.com)
2. Inicia sesión con tu cuenta de GitHub
3. Haz clic en **"Add New Project"**
4. Selecciona tu repositorio `prestamos`
5. Vercel detectará automáticamente:
   - Framework: Vite
   - Build Command: `npm run build`
   - Output Directory: `dist`
6. Haz clic en **"Deploy"**

### Paso 3: Configuración Automática
Vercel configurará automáticamente:
- ✅ Framework: Vite
- ✅ Build Command: `npm run build`
- ✅ Output Directory: `dist`
- ✅ Node.js Version: 18.x o superior

## Opción 3: Despliegue desde el Dashboard de Vercel

1. Ve a [vercel.com](https://vercel.com) e inicia sesión
2. Haz clic en **"Add New Project"**
3. Si tienes el código en GitHub/GitLab/Bitbucket:
   - Selecciona tu repositorio
   - Vercel detectará la configuración automáticamente
4. Si no tienes repositorio:
   - Haz clic en **"Browse"** y selecciona la carpeta del proyecto
   - O arrastra y suelta la carpeta
5. Haz clic en **"Deploy"**

## ✅ Verificación Post-Despliegue

Después del despliegue, verifica:
- ✅ La aplicación carga correctamente
- ✅ El login funciona
- ✅ Las rutas funcionan (SPA routing)
- ✅ El responsive funciona en móviles

## 🔧 Configuración Personalizada

Si necesitas ajustar la configuración, edita `vercel.json`:

```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "framework": "vite",
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

## 📝 Notas Importantes

- **SPA Routing**: El archivo `vercel.json` ya incluye la configuración de rewrites para que React Router funcione correctamente
- **Variables de Entorno**: Si necesitas variables de entorno, configúralas en el dashboard de Vercel
- **Dominio Personalizado**: Puedes agregar un dominio personalizado desde el dashboard de Vercel
- **Build Automático**: Cada push a la rama principal desplegará automáticamente

## 🐛 Solución de Problemas

### Error: "Build failed"
- Verifica que `npm run build` funcione localmente
- Revisa los logs en el dashboard de Vercel

### Error: "404 en rutas"
- Verifica que `vercel.json` tenga la configuración de rewrites
- Asegúrate de que todas las rutas redirijan a `index.html`

### Error: "Module not found"
- Verifica que todas las dependencias estén en `package.json`
- Ejecuta `npm install` localmente para verificar

## 🎉 ¡Listo!

Una vez desplegado, tendrás una URL como:
- `https://prestamos-app.vercel.app`
- O tu dominio personalizado si lo configuraste

