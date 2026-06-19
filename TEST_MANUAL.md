# Guía de Pruebas Manuales - VENTITECH OS

Esta guía detalla los pasos para realizar las pruebas manuales y verificar el funcionamiento exacto de la página web corporativa y el cotizador de preingeniería VENTITECH.

---

## Prerrequisitos de Ejecución

1. **Instalar dependencias**:
   Abre una terminal en `C:\Users\Administrator\Desktop\VENTITECH` y ejecuta:
   ```bash
   npm install
   ```
2. **Ejecutar en modo Desarrollo**:
   Para iniciar el servidor local, ejecuta:
   ```bash
   npm run dev
   ```
   La aplicación estará disponible en `http://localhost:3000`.

3. **Ejecutar Compilación de Producción**:
   Para validar que el tipado de TypeScript y las rutas de Next.js compilan sin errores:
   ```bash
   npm run build
   ```

---

## 1. Pruebas Automatizadas de Lógica Técnica (Script de Consola)

Para verificar que las fórmulas aerodinámicas de CFM, la ponderación del índice de criticidad de fallas y la validación de números/correos colombianos funcionan sin problemas, ejecuta:
```bash
node test-manual-flow.mjs
```
El resultado en consola debe reportar 4 pruebas exitosas (`[PASS]`).

---

## 2. Pruebas Manuales en la Interfaz Web (Navegador)

Abre `http://localhost:3000` en tu navegador y sigue la siguiente lista de verificación:

### A. Barra de Navegación y Estética (Layout)
1. **Logo y Marca**: Verifica que en la esquina superior izquierda se renderice el isotipo y las palabras `VENTITECH` en tipografía Inter con contraste adecuado.
2. **Selector de Tema (WebThemeDropdown)**: Haz clic en el botón de sol/luna de la cabecera. Verifica que al cambiar a Modo Oscuro el fondo pase a negro profundo (`#050709`) y los textos a gris/blanco, y que al cambiar a Modo Claro se visualice de forma correcta.
3. **Enlaces Activos**: Navega por las diferentes pestañas: **Inicio**, **Catálogo**, **Servicios**, **Proyectos**, **Empresa**, **Contacto**. Verifica que en la página actual se dibuje una línea azul cyan (`#00d4ff`) bajo el nombre en la barra.
4. **Failsafe del Menú Móvil**: Reduce el ancho de la ventana del navegador hasta el breakpoint de móvil (menos de `768px`). Haz clic en el menú de hamburguesa. Verifica que se despliegue cubriendo la pantalla y bloquee el scroll vertical de la página de fondo.

### B. Catálogo Técnico (`/catalogo`)
1. **Buscador Dinámico**: Escribe "IE4" en la barra de búsqueda y verifica que se listen únicamente el motor trifásico y el axial AX-1200.
2. **Filtro de Categoría**: Selecciona "Ventiladores Axiales" en el menú desplegable y confirma que desaparezcan los colectores de polvo y motores.
3. **Curvas P vs Q (SVG)**: Confirma que en los productos mecánicos (axiales y centrífugos) se muestre un gráfico dinámico SVG con una línea de gradiente cyan y un indicador de máxima eficiencia parpadeando.
4. **Ficha Técnica**: Verifica que los campos de velocidad (RPM), caudal (CFM) y normativas (RETIE, AMCA) se presenten en tipografía monospace (JetBrains Mono).

### C. Secciones y Páginas Informativas
1. **Servicios (`/servicios`)**:
   - Haz clic en el menú lateral de capacidades. Verifica que la página haga scroll suave hasta la sección seleccionada y que el enlace del menú se pinte de color cyan de forma activa (IntersectionObserver).
2. **Empresa (`/empresa`)**:
   - Haz clic en las pestañas "Capacidades Industriales", "Certificaciones Colombia" y "Seguridad Industrial & HSEQ". Verifica que la información cambie dinámicamente con un efecto de desvanecimiento suave (Framer Motion).
   - Scroll hasta la línea de tiempo. Pasa el cursor sobre los hitos (2015, 2018, etc.) y confirma el efecto hover en los nodos.

---

## 3. Pruebas del Cotizador Técnico (`/cotizador`)

Esta es la sección más compleja y requiere seguir un flujo estricto paso a paso:

### Paso 1: Selección de Servicio
1. Entra a `http://localhost:3000/cotizador`.
2. Selecciona **Fabricación de Equipos** y espera que avance automáticamente al siguiente paso.
3. Repite la prueba abriendo la URL directamente con deep-linking: `http://localhost:3000/cotizador?servicio=mantenimiento`. Confirma que el asistente inicie directamente en el Paso 2 (Matriz de Síntomas).

### Paso 2A: Dimensionamiento (Si elegiste Fabricación o Venta)
1. En la calculadora de flujo, deja los campos vacíos. Confirma que el botón "Procesar Cálculos" esté deshabilitado.
2. Introduce valores negativos o excesivos (ej: `largo = -10` o `alto = 150`). Confirma que Zod lance un mensaje de validación en color rojo.
3. Introduce valores válidos (ej: `largo = 30`, `ancho = 20`, `alto = 7`).
4. Selecciona el sector **Planta Metalúrgica**.
5. Verifica que en el panel lateral derecho de **Pre-Ingeniería Preliminar** se active el contador de caudal estimado (CFM) animándose desde cero hasta el valor calculado final.
6. Haz clic en "Procesar Cálculos".

### Paso 2B: Matriz de Síntomas (Si elegiste Mantenimiento o Reparación)
1. Selecciona síntomas (ej: "Vibraciones mecánicas sutiles" y "Pérdida de eficiencia volumétrica").
2. Verifica que en el panel derecho de **Análisis de Severidad Activa** el indicador de gravedad pase de **low** a **medium** o **high** y el color del recuadro de alerta cambie adecuadamente (verde para estable, amarillo para precaución y rojo para crítico).
3. Haz clic en "Generar Pre-Diagnóstico".

### Paso 3: Simulación de Cómputo (Teaser)
1. Observa la consola de telemetría de preingeniería. Confirma que se listen líneas de logs con timestamps simulando análisis de caída de presión y curvas AMCA, avanzando de 0% a 100% en menos de 3 segundos, para luego redirigir automáticamente al formulario de datos.

### Paso 4: Formulario de Datos (Lead)
1. **Validación de Correo**: Introduce un correo temporal como `carlos@yopmail.com`. El formulario debe advertir que se requiere un correo corporativo o personal real.
2. **Validación de Teléfono**: Introduce un teléfono no colombiano como `1234567`. Debe aparecer un mensaje indicando que no corresponde a una línea válida en Colombia.
3. **Autocompletado de Ciudades**: Escribe "barra" en el campo de ciudad. Debe desplegarse una lista sugiriendo "Barranquilla". Haz clic sobre ella y verifica que se rellene el campo de forma limpia.
4. **Envío de Formulario**: Completa los datos con un correo real (o en su defecto uno que pase el filtro corporativo) y haz clic en "Procesar Preingeniería". Observa la barra de registro en la que se listan los estados:
   - *Analizando variables y especificaciones técnicas...*
   - *Procesando viabilidad técnica e impacto normativo...*
   - *Estructurando reporte de preingeniería PDF...*
   - *Enrutando copia de respaldo al correo...*
   - *Preingeniería Procesada*

### Paso 5: Reporte de Ingeniería (Summary)
1. Verifica que se presente el bloque de **Inversión Referencial** con formato de pesos colombianos (`COP $XX.XXX.XXX`).
2. Haz clic en **Descargar Preingeniería Estimada**. Confirma que se descargue un PDF de 3 páginas con un acabado limpio y profesional.
3. Haz clic en **Solicitar Revisión con Especialista**. Confirma que abra una nueva pestaña de WhatsApp redirigiendo al número `+573001234567` con el mensaje de preingeniería precargado y la ciudad/empresa correspondiente.
