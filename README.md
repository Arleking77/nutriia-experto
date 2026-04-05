# 🥗 NutriIA Experto

Asistente de nutrición personalizada impulsado por **Google Gemini 2.5 Flash** (gratis).

Genera planes de comida semanales personalizados, recetas paso a paso, listas de compras y cuenta calorías — todo a través de un chatbot conversacional.

---

## ✅ Requisitos previos

- [Node.js](https://nodejs.org/) v18 o superior
- [Git](https://git-scm.com/)
- Cuenta en [GitHub](https://github.com)
- Cuenta en [Vercel](https://vercel.com) (gratis)
- API Key de Google Gemini (gratis)

---

## 🔑 Paso 0: Obtener tu API Key de Gemini (gratis)

1. Ve a [https://aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey)
2. Inicia sesión con tu cuenta de Google
3. Haz clic en **"Create API Key"**
4. Copia la key generada

No tiene costo. El tier gratuito de Gemini incluye 15 requests por minuto y 1,500 requests por día.

---

## 🚀 Paso 1: Instalar y probar en local

Abre la terminal en VS Code (`Ctrl + ñ` o `` Ctrl + ` ``) y ejecuta:

```bash
# Entrar a la carpeta del proyecto
cd nutriia-experto

# Instalar dependencias
npm install

# Crear archivo de variables de entorno
cp .env.example .env.local
```

Abre el archivo `.env.local` y reemplaza con tu API key real de Gemini:

```
GEMINI_API_KEY=aqui_pega_tu_key_de_gemini
```

Luego inicia el servidor de desarrollo:

```bash
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) en tu navegador. ¡Deberías ver NutriIA Experto funcionando!

---

## 🐙 Paso 2: Subir a GitHub

```bash
# Inicializar repositorio
git init

# Agregar todos los archivos
git add .

# Primer commit
git commit -m "NutriIA Experto v1.0 - lanzamiento inicial"
```

Ahora ve a [github.com](https://github.com), crea un repositorio nuevo llamado `nutriia-experto` (sin README, sin .gitignore) y luego ejecuta:

```bash
# Conectar con tu repositorio (reemplaza TU_USUARIO con tu nombre de GitHub)
git remote add origin https://github.com/TU_USUARIO/nutriia-experto.git

# Subir el código
git branch -M main
git push -u origin main
```

---

## ▲ Paso 3: Deploy en Vercel (gratis)

1. Ve a [vercel.com](https://vercel.com) y regístrate con tu cuenta de GitHub
2. Haz clic en **"Add New Project"**
3. Selecciona tu repositorio `nutriia-experto`
4. En **"Environment Variables"** agrega:
   - **Name:** `GEMINI_API_KEY`
   - **Value:** tu API key de Google Gemini
5. Haz clic en **"Deploy"**

En aproximadamente 2 minutos tu app estará en vivo en una URL como `nutriia-experto.vercel.app`

---

## 🌐 Paso 4: Dominio personalizado (opcional)

1. Compra un dominio en [Namecheap](https://namecheap.com) o [Google Domains](https://domains.google) (~$12/año)
2. En Vercel, ve a tu proyecto → **Settings** → **Domains**
3. Agrega tu dominio y sigue las instrucciones de DNS
4. Vercel configura HTTPS automáticamente

---

## 📁 Estructura del proyecto

```
nutriia-experto/
├── api/
│   └── chat.js          ← Serverless function (proxy seguro hacia Gemini)
├── public/
│   └── index.html       ← HTML base
├── src/
│   ├── App.jsx          ← Toda la aplicación (landing, auth, dashboard, chat)
│   └── index.js         ← Punto de entrada React
├── .env.example         ← Template de variables de entorno
├── .gitignore           ← Archivos ignorados por Git
├── package.json         ← Dependencias del proyecto
├── vercel.json          ← Configuración de Vercel
└── README.md            ← Este archivo
```

---

## 🔒 Seguridad

- La API key de Gemini **nunca** se expone en el frontend
- Todas las llamadas a la IA pasan por `/api/chat` (serverless function en Vercel)
- La key se configura como variable de entorno en Vercel
- El archivo `.env.local` está en `.gitignore` y nunca se sube a GitHub

---

## 🔄 Hacer cambios después del lanzamiento

Cada vez que hagas cambios en VS Code:

```bash
git add .
git commit -m "Descripción del cambio"
git push
```

Vercel detecta el push automáticamente y redespliega tu app en ~1 minuto. No necesitas hacer nada más.

---

## 🧩 Funcionalidades incluidas

- **Landing page** con presentación, funcionalidades y planes
- **Registro e inicio de sesión** con email y Google
- **Chatbot IA** que recoge datos y genera planes personalizados
- **Plan semanal** con desayuno, almuerzo y cena (se actualiza desde el chat)
- **Recetas paso a paso** al tocar cualquier plato (generadas por IA)
- **Registro de comida** por texto o foto (análisis visual con IA)
- **Verificación nutricional** con base de datos Open Food Facts
- **Contador de calorías** y macros del día
- **Dashboard** con resumen, estadísticas y perfil
- **Planes de suscripción** (Free, Plus, Full)

---

## 💰 Costos

| Servicio | Costo |
|----------|-------|
| Google Gemini API | **Gratis** (15 req/min, 1,500 req/día) |
| Vercel (hosting) | **Gratis** |
| GitHub | **Gratis** |
| Dominio propio | ~$12/año (opcional) |

### **Costo total para lanzar: $0**

---

## 🛠 Tecnologías

- **Frontend:** React 18
- **IA:** Google Gemini 2.5 Flash
- **Backend:** Vercel Serverless Functions
- **Datos nutricionales:** Open Food Facts API
- **Hosting:** Vercel
- **Diseño:** Metodología Design Thinking

---

Hecho con 💚 por NutriIA Experto
