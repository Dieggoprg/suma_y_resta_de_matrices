# Álgebra de Matrices - Suma y Multiplicación

Este proyecto contiene tres versiones de una aplicación web moderna e interactiva para realizar sumas y multiplicaciones de matrices de hasta 8×8, con validación completa y una visualización paso a paso de los cálculos.

## 🌟 Características Comunes
- **Diseño Premium:** Interfaz oscura moderna, bordes tipo brackets matemáticos realistas, efectos de desenfoque de fondo (glassmorphism) y animaciones de entrada.
- **Validación Bidireccional:** Comprobación en tiempo real de la compatibilidad de dimensiones y validación antes de operar para asegurar que todos los campos estén llenos y contengan valores numéricos.
- **Desglose Educativo Paso a Paso:** Al posar el cursor sobre cualquier celda del resultado, la interfaz resalta las filas correspondientes en la Matriz A y columnas en la Matriz B, mostrando la fórmula aritmética detallada.
- **Utilidades:** Opción para autocompletar con valores aleatorios (entre -9 y 9) y limpiar rápidamente las matrices.

---

## 📁 Estructura del Proyecto

El proyecto está dividido en tres directorios principales, cada uno representando una modalidad:

1. **[version-local](./version-local/) (Cliente Directo):**
   - Ejecuta todos los cálculos directamente en el navegador del usuario utilizando JavaScript local.
   - **Tecnologías:** HTML5, CSS3 y JavaScript vanilla.
   - **Cómo abrir:** Simplemente haz doble clic en `index.html` en tu navegador o sírvelo con cualquier servidor local simple.

2. **[version-nodejs](./version-nodejs/) (Cliente-Servidor Node.js):**
   - Sirve el sitio web mediante Express y delega los cálculos matemáticos al backend de Node.js mediante peticiones `POST` a la API.
   - **Tecnologías:** Node.js, Express, Fetch API.
   - **Cómo ejecutar:**
     ```bash
     cd version-nodejs
     npm install
     npm start
     ```
     Luego abre [http://localhost:3000](http://localhost:3000) en tu navegador.

3. **[version-python](./version-python/) (Cliente-Servidor Python):**
   - Sirve el sitio web y realiza los cálculos usando un servidor web HTTP ligero escrito únicamente con la biblioteca estándar de Python (cero dependencias externas).
   - **Tecnologías:** Python 3 (`http.server` y `json`), Fetch API.
   - **Cómo ejecutar:**
     ```bash
     cd version-python
     python3 server.py
     ```
     Luego abre [http://localhost:8000](http://localhost:8000) en tu navegador.

---

## 🛠️ Detalles de Operaciones y Validaciones

### 1. Suma de Matrices ($A + B$)
- **Condición:** Ambas matrices deben tener exactamente la misma dimensión ($R_A = R_B$ y $C_A = C_B$).
- **Fórmula:** $C_{i,j} = A_{i,j} + B_{i,j}$
- **Validación visual:** El botón "Sumar" estará deshabilitado a menos que coincidan las dimensiones.

### 2. Multiplicación de Matrices ($A \times B$)
- **Condición:** El número de columnas de la Matriz A debe coincidir con el número de filas de la Matriz B ($C_A = R_B$).
- **Fórmula:** $C_{i,j} = \sum_{k=1}^{n} A_{i,k} \cdot B_{k,j}$
- **Validación visual:** El botón "Multiplicar" estará deshabilitado a menos que coincida la relación de dimensiones.

---

Desarrollado para la materia de Álgebra Lineal. ¡Que sea de utilidad!
