# 📘 GUÍA INTEGRAL DE PRUEBAS Y CASOS DE USO · SISTEMA SUMMA
### Simulador Contable y Motor de Auditoría Pedagógica NIIF / VEN-NIF
**Universidad Santa María (USM) · Escuela de Ingeniería de Sistemas**  
**Cátedra:** Sistemas de Información I · **Trabajo Especial de Grado (TEG)**

---

## 🎯 Objetivo de este Documento

Esta guía contiene el **protocolo paso a paso de pruebas de aceptación y verificación funcional** para demostrar al jurado y al docente evaluador la operatividad completa de SUMMA:
1. El rigor normativo bajo **NIIF / VEN-NIF** (partida doble estricta, valuación PEPS, depreciación lineal de activos fijos, conciliación bancaria y caja chica).
2. El funcionamiento del **modelo pedagógico multi-estudiante** sobre un caso práctico compartido.
3. El motor de **auditoría algorítmica y rúbrica automatizada (escala USM de 20 puntos)** en tiempo real.

---

## 🌐 Configuración Recomendada: 3 Navegadores / Sesiones Simultáneas

Para simular una clase real donde el profesor supervisa a varios alumnos que realizan la práctica al mismo tiempo, se recomienda abrir **3 entornos de navegación independientes** (esto aísla el almacenamiento local `localStorage` de cada usuario):

| Entorno de Prueba | Navegador Sugerido | Rol Asignado | Usuario | Propósito de la Prueba |
| :--- | :--- | :--- | :--- | :--- |
| **Navegador 1** | **Brave / Chrome Normal** | `DOCENTE` | **Prof. Tommy Curvelo** | Panel de Evaluación Docente, conmutación de alumnos y reauditoría |
| **Navegador 2** | **Ventana de Incógnito 1 / Firefox** | `ESTUDIANTE` | **Daniel Castellano** | Registro de asientos propios, compra/venta y avance del ejercicio |
| **Navegador 3** | **Ventana de Incógnito 2 / Edge** | `ESTUDIANTE` | **Samuel Kostko** | Ejercicio alternativo (permite contrastar notas y saldos diferentes) |

> 💡 **Nota sobre Incógnito:** Abrir dos ventanas de incógnito en el mismo navegador suele compartir la misma sesión. Para garantizar tres sesiones independientes, utiliza:
> - Opción A: **3 navegadores distintos** (ej. Chrome, Firefox y Brave/Edge).
> - Opción B: **3 perfiles de Chrome/Brave** distintos ("Perfil Docente", "Perfil Daniel", "Perfil Samuel").

---

## 🔑 Credenciales y Accesos Rápidos

| Usuario | Cédula | Correo | Clave Semilla | Rol |
| :--- | :--- | :--- | :--- | :--- |
| **Prof. Tommy Curvelo** | `V-12.345.678` | `profesor.curvelo@usm.edu.ve` | `docente2026` | **DOCENTE** |
| **Daniel Castellano** | `30.719.731` | `daniel.castellano@usm.edu.ve` | `estudiante2026` | **ESTUDIANTE** |
| **Samuel Kostko** | `30.547.862` | `samuel.kostko@usm.edu.ve` | `estudiante2026` | **ESTUDIANTE** |

*(La pantalla de inicio de sesión también cuenta con botones de **Acceso Rápido / Demo** para ingresar con un solo clic como Docente o Estudiante).*

---

# 🚀 PROTOCOLO DE PRUEBAS PASO A PASO

---

## MÓDULO I: Autenticación y Control de Acceso por Roles (USM)

### Caso 1.1: Inicio de Sesión de Cada Usuario
* **Navegador 1 (Profesor):** Entra a `http://localhost:5173`. Inicia sesión con las credenciales del Prof. Tommy Curvelo.
  * *Verificación:* En el Topbar superior derecho debe aparecer el badge: **Prof. Tommy Curvelo** y el rol `DOCENTE`.
* **Navegador 2 (Estudiante A):** Entra a `http://localhost:5173`. Inicia sesión como Daniel Castellano.
  * *Verificación:* El badge muestra **Daniel Castellano (C.I. 30.719.731)** y el rol `ESTUDIANTE`.
* **Navegador 3 (Estudiante B):** Entra a `http://localhost:5173`. Inicia sesión como Samuel Kostko.
  * *Verificación:* El badge muestra **Samuel Kostko (C.I. 30.547.862)** y el rol `ESTUDIANTE`.

---

## MÓDULO II: Dashboard Ejecutivo y Ecuación Patrimonial Fundamental

> **Ejecutar en:** Navegador 2 (Daniel Castellano) o Navegador 1 (Profesor)

### Caso 2.1: Verificación de la Ecuación Contable en Tiempo Real
1. Ve al menú lateral $\rightarrow$ **Dashboard**.
2. Observa las 3 tarjetas maestras de posición financiera:
   - **Total Activo:** Suma neta de todos los bienes y derechos (Caja, Bancos, Cuentas por Cobrar, Inventario, Propiedad Planta y Equipo menos Depreciación Acumulada).
   - **Total Pasivo:** Obligaciones con terceros (Proveedores Nacionales, IVA por Pagar).
   - **Patrimonio Neto:** Capital aportado por socios fundadores más el resultado del ejercicio acumulado.
3. Comprueba el cumplimiento matemático de la **Ecuación Patrimonial Fundamental**:
   $$\text{Activo} = \text{Pasivo} + \text{Patrimonio}$$
4. En la sección inferior, verifica la lista de **Últimos Asientos Registrados** y haz clic en el botón de acceso directo al **Libro Diario**.

---

## MÓDULO III: Plan de Cuentas Jerárquico y Catálogo NIIF

> **Ejecutar en:** Navegador 2 (Daniel Castellano)

### Caso 2.1: Expansión y Colapso Jerárquico de Cuentas (Árbol)
1. Haz clic en el menú lateral $\rightarrow$ **Plan de Cuentas**.
2. Observa la estructura arbórea:
   - `1` Activo (Grupo)
   - `1.1` Activo Corriente (Subgrupo)
   - `1.1.01` Efectivo y Equivalentes de Efectivo (Rubro)
   - `1.1.01.01` Caja Chica (Detalle / Imputable)
   - `1.1.01.02` Banco Mercantil - Cta Cte (Detalle / Imputable)
3. Haz clic en la flecha $(\vee)$ de `1 Activo`.
   * *Resultado esperado:* Todo el árbol de activos se contrae y las subcuentas se ocultan reactivamente. Vuelve a pulsar $(>)$ para expandirlo.
4. Haz clic en la flecha de `1.1.01 Efectivo y Equivalentes`.
   * *Resultado esperado:* Se ocultan solo `1.1.01.01` y `1.1.01.02`.

### Caso 2.2: Distinción de Imputabilidad Contable
1. Observa la columna **Tipo / Función Contable**:
   - Cuentas de Nivel 1, 2 y 3: Portan la etiqueta `Nivel 1/2/3 · Solo Agrupa`.
   - Cuentas de Nivel 4: Portan la etiqueta verde `✓ Imputable (Recibe Asientos)`.
   * *Justificación Pedagógica:* Evita que un estudiante asiente movimientos en cuentas sintéticas o totales generales, error común en principiantes.

### Caso 3.3: Filtrado y Búsqueda
1. En la barra de búsqueda escribe `Banco`.
   * *Resultado esperado:* Filtra instantáneamente mostrando `1.1.01.02 Banco Mercantil - Cta Cte`.
2. Prueba los botones de clase: haz clic en `Pasivo`, `Patrimonio`, `Ingresos` o `Gastos`.
3. Prueba el botón de conversión de moneda en la cabecera (**USD** $\leftrightarrow$ **Bs.** con tasa oficial BCV de Bs. 52.50).

### Caso 3.4: Creación de Cuenta y Carga Masiva vía Excel
1. Pulsa el botón **+ Nueva Cuenta**:
   - Código: `1.1.02.02`
   - Nombre: `Clientes Extranjeros en Moneda Extranjera`
   - Tipo: `Activo` \| Naturaleza: `Deudora` \| Nivel: `4 (Imputable)`
   - Guarda la cuenta y verifica que aparezca en el árbol.
2. Observa el botón **Carga Masiva Excel**:
   - Permite subir un archivo de catálogo `.xlsx` para cargar instantáneamente un plan de cuentas completo de 50 o 100 cuentas.

---

## MÓDULO IV: Libro Diario y Partida Doble Estricta

> **Ejecutar en:** Navegador 2 (Daniel Castellano)

### Caso 4.1: Prueba de Violación de Partida Doble (Caso Negativo)
* **Objetivo:** Comprobar que el sistema impide guardar asientos descuadrados bajo normativa VEN-NIF.
1. Ve al menú lateral $\rightarrow$ **Libro Diario**.
2. Pulsa el botón **+ Registrar Asiento**.
3. Ingresa:
   - **Fecha:** Fecha de hoy.
   - **Concepto:** *Prueba de descuadre intencional*.
   - **Línea 1:** Cuenta `1.1.01.02` (Banco Mercantil) $\rightarrow$ Debe: `$1,500.00` \| Haber: `$0.00`.
   - **Línea 2:** Cuenta `4.1.01` (Ventas de Mercancía) $\rightarrow$ Debe: `$0.00` \| Haber: `$1,200.00`.
4. Observa el indicador de cuadre en la parte inferior del modal:
   - Debe total: `$1,500.00`
   - Haber total: `$1,200.00`
   - Diferencia ($\Delta$): `-$300.00` (Resaltado en rojo con alerta de advertencia).
5. Intenta hacer clic en **Guardar Asiento**.
   * *Resultado esperado:* El sistema bloquea el guardado e indica que el Debe debe ser igual al Haber estrictamente.

### Caso 4.2: Registro Exitoso de Asiento por el Estudiante (Caso Positivo)
1. Modifica la Línea 2 del modal anterior:
   - **Línea 2:** Cambia el Haber a `$1,500.00`.
2. Observa el indicador: la diferencia pasa a `$0.00` y se ilumina el check verde `Partida Doble Verificada (Debe = Haber)`.
3. Haz clic en **Guardar Asiento**.
   * *Resultado esperado:*
     - Alerta verde de confirmación: asiento registrado exitosamente.
     - El asiento aparece al final del Libro Diario, con su número correlativo y con el badge de usuario `Daniel Castellano`.

---

## MÓDULO V: Auxiliares Contables (Kardex, Activos y Tesorería)

### Caso 5.1: Valuación de Inventarios en Kardex PEPS (NIC 2)
1. Ve a **Inventario (Kardex)**.
2. Observa la tabla de capas de costo del *Lote de Mercancías*:
   - Entradas (compras) a su costo unitario.
   - Salidas (ventas) valoradas a las primeras capas que entraron (Método PEPS).
3. Prueba registrar un movimiento de entrada o salida.
   * *Verificación Pedagógica:* El saldo de existencias nunca puede ser negativo; el costo de ventas se calcula de forma exacta según la capa activa.

### Caso 5.2: Control de Activos Fijos y Depreciación Periódica (NIC 16)
1. Ve a **Activos & Tesorería** $\rightarrow$ pestaña **Activos Fijos**.
2. Observa los bienes registrados (Mobiliario, Equipos de Computación):
   - Costo de adquisición, Valor de salvamento/residual y Vida útil en meses.
   - Cálculo exacto de la depreciación mensual:
     $$\text{Depreciación Mensual} = \frac{\text{Costo} - \text{Valor Residual}}{\text{Meses de Vida Útil}}$$
   - Valor Neto en Libros (VNL) actualizado.

### Caso 5.3: Arqueo de Caja Chica y Conciliación Bancaria (Fase de Cierre del Ejercicio)
* **Contexto Pedagógico del Ejercicio:** En un ciclo contable integral, tras asentar operaciones y actualizar auxiliares, el estudiante debe realizar el control de tesorería del mes. La conciliación bancaria **no transfiere ni distribuye dinero**; es el procedimiento de auditoría mediante el cual el alumno compara el *Estado de Cuenta oficial del Banco Mercantil* contra su propio *Libro Mayor de Banco* para verificar que no falte ni sobre dinero por partidas en tránsito (cheques pendientes o remesas) o comisiones bancarias no registradas.
1. En **Activos & Tesorería** $\rightarrow$ pestaña **Caja Chica**:
   - Fondo fijo asignado: `$500.00`.
   - Verifica la fórmula de arqueo:
     $$\text{Efectivo Disponible} + \text{Vales en Custodia} = \text{Fondo Asignado} \quad (\$380.00 + \$120.00 = \$500.00)$$
2. Pestaña **Conciliación Bancaria**:
   - Observa la tabla que enfrenta el **Extracto Bancario vs Libro Mayor (Banco Mercantil)** con los movimientos del período simulado:
     - Depósitos de cobranzas de clientes.
     - Cheques pagados a proveedores.
     - Pago de planilla de nómina.
     - Notas de débito por comisión de mantenimiento bancario (`-$45.00`).
     - Depósito de remesa en tránsito (`+$1,500.00`).
   - **Acción del Estudiante (Cotejo / Match):** Haz clic en la casilla de verificación (checkbox) de una partida para alternar su estado entre `Conciliado` y `En Tránsito`.
   - **Resultado Esperado:** 
     - La tarjeta superior actualiza en vivo el indicador (ej. `6 / 6 Conciliadas`).
     - El estado cambia entre `100% Cuadrado` y `Partidas en Revisión`.
     - Al conciliar el 100%, el alumno demuestra que tiene el control exacto del saldo bancario disponible, lo que valida el indicador de Tesorería en la Evaluación Docente del Profesor.

---

## MÓDULO VI: Balanza de Comprobación y Exportación Oficial (PDF / Excel)

> **Ejecutar en:** Navegador 2 (Daniel Castellano) o Navegador 1 (Profesor)

### Caso 6.1: Verificación de Sumas Iguales en Mayor
1. Ve al menú lateral $\rightarrow$ **Reportes y Balanza**.
2. Observa la pestaña activa: **Balanza de Comprobación**.
3. Verifica que las cuatro columnas maestras cuadren:
   - Suma total de débitos = Suma total de créditos.
   - Suma total de saldos deudores = Suma total de saldos acreedores.
   * *Nota didáctica:* Si un asiento estuviese descuadrado, esta balanza lo acusaría de inmediato.
4. Cambia a las pestañas **Libro Diario** y **Libro Mayor** para inspeccionar la mayorización en formato T de cada cuenta.

### Caso 6.2: Exportación de Documentos Financieros a PDF y Excel
1. En la parte superior derecha de la vista de reportes, localiza los dos botones de exportación:
   - **Descargar PDF:** Genera instantáneamente el informe formal tipográfico con membrete institucional.
   - **Descargar Excel (.xlsx):** Genera la hoja de cálculo con celdas y fórmulas contables auditables.
2. Haz clic en cada uno y comprueba la descarga del archivo.

---

## MÓDULO VII: Supervisión y Evaluación Docente Multi-Estudiante

> **Ejecutar en:** Navegador 1 (Prof. Tommy Curvelo)

Este es el módulo central del Trabajo de Grado: demuestra cómo el profesor puede auditar la práctica de toda la sección en tiempo real.

### Caso 7.1: Inspección del Selector Desplegable Escalable
1. En el Navegador 1, haz clic en **Evaluación Docente**.
2. Observa la barra de cabecera:
   - Título: **Evaluación Docente y Rúbrica Automatizada**.
   - Distintivo: `2 Alumnos Registrados` (o el total de la sección).
   - **Selector Desplegable:** Muestra la lista de estudiantes inscritos:
     - `Daniel Castellano · C.I. 30.719.731`
     - `Samuel Kostko · C.I. 30.547.862`
   * *Justificación de Escalabilidad:* A diferencia de botones fijos que desbordarían la interfaz con 20 o 30 estudiantes, el selector desplegable mantiene la vista ordenada, compacta y profesional.

### Caso 7.2: Conmutación de Alumnos en 1 Sola Acción
1. En el selector, selecciona a **Daniel Castellano**:
   - La tarjeta de calificación muestra: `Estudiante: Daniel Castellano (30.719.731)`.
   - Se despliegan sus 5 indicadores porcentuales.
   - Se muestra la tabla de **Contraste de Balanza** con los saldos propios de Daniel.
2. Ahora cambia el selector a **Samuel Kostko**:
   * *Resultado esperado:*
     - Con **un solo clic**, sin recargar la página, la vista cambia para reflejar la práctica de Samuel Kostko.
     - La tabla de Contraste de Balanza cambia inmediatamente con los saldos calculados a partir de los asientos de Samuel.

### Caso 7.3: Rúbrica Automatizada sobre 20 Puntos (Escala Oficial USM)
1. Observa la tabla **Desglose de Rúbrica Automatizada**:
   * Cuenta con **5 dimensiones clave ponderadas a 4.0 puntos cada una** (Total: **20.0 pts**):

| # | Criterio Pedagógico Evaluado | Ponderación | Cómo se Evalúa Algorítmicamente |
| :-: | :--- | :-: | :--- |
| **1** | ¿Cumplió partida doble en todos los asientos? | **4.0 pts** | Proporcional al % de asientos cuadrados (Debe = Haber). |
| **2** | ¿Cuadró la balanza de comprobación? | **4.0 pts** | Sumas iguales en movimientos y saldos deudor/acreedor. |
| **3** | ¿El Kardex no tiene existencias negativas y respetó PEPS? | **4.0 pts** | Capas de costo válidas y stock $\ge 0$ (NIC 2). |
| **4** | ¿Calculó la depreciación de activos fijos del mes? | **4.0 pts** | Bienes con depreciación mensual registrada (NIC 16). |
| **5** | ¿Los saldos finales coinciden con la solución del profesor? | **4.0 pts** | Proporcional a las cuentas que coinciden exactamente con la Solución Maestra. |

2. Observa la calificación global en la tarjeta de carbón:
   - Si el estudiante tiene los asientos iniciales cuadrados pero aún no ha completado todas las transacciones de la solución modelo, el Criterio 5 otorga `0.0 / 4.0 pts`, resultando en **16.0 / 20 pts** con dictamen **DISTINGUIDO**.
   - Cuando el estudiante completa todas las operaciones y sus saldos coinciden con la solución esperada, la nota sube a **20.0 / 20 pts** con dictamen **SOBRESALIENTE**.

### Caso 7.4: Contraste de Balanza (Estudiante vs Solución Maestra)
1. Desplázate hacia la tabla **Contraste de Balanza: Estudiante vs Solución Maestra**.
2. Cada fila muestra:
   - Código y Cuenta Contable.
   - Naturaleza (Deudora / Acreedora).
   - **Saldo Estudiante:** Saldo actual acumulado por ese alumno.
   - **Saldo Esperado (Modelo):** Cifra meta definida en la solución académica del profesor.
   - **Diferencia ($\Delta$):** Desvío exacto en dólares o bolívares.
   - **Dictamen:**
     - `Correcto` (Verde con check): Coincidencia al centavo.
     - `Desviado` (Ámbar con advertencia): Hay movimientos pero el saldo difiere del modelo.
     - `Pendiente` (Gris neutro): Cuenta sin movimientos imputados por el alumno (saldo $0.00).

---

## MÓDULO VIII: Prueba de Reactividad en Tiempo Real (Reauditoría)

Esta prueba demuestra cómo interactúan los navegadores entre sí:

1. **En el Navegador 2 (Daniel Castellano):**
   - Ve a **Libro Diario** $\rightarrow$ **+ Registrar Asiento**.
   - Registra una transacción (por ejemplo, cobro a clientes por `$500.00` a banco).
2. **En el Navegador 1 (Prof. Tommy Curvelo):**
   - En la vista de **Evaluación Docente**, pulsa el botón **Reauditar Práctica** en la esquina superior derecha.
   - *Resultado esperado:*
     - El botón muestra un spinner de carga.
     - El motor de auditoría reanaliza la base de datos para Daniel Castellano.
     - Los saldos de Banco y Clientes en la tabla de contraste se actualizan al instante, las diferencias ($\Delta$) se reducen y la nota se recalcula automáticamente.

---

## MÓDULO IX: Batería de Pruebas Destructivas (Preguntas Clave del Jurado)

Estas pruebas son esenciales para responder a preguntas típicas del jurado evaluador:

| Pregunta del Jurado | Acción para Demostrarlo | Comportamiento del Sistema |
| :--- | :--- | :--- |
| **"¿Qué pasa si un alumno intenta registrar un asiento descuadrado por 1 centavo?"** | Intentar guardar un asiento con Debe = `$100.00` y Haber = `$99.99`. | El sistema rechaza la transacción con validación de tolerancia cero (`abs(debe - haber) < 0.01`). |
| **"¿Qué pasa si intentan asentar en una cuenta sintética de Nivel 1 o 2?"** | Abrir el selector de cuentas del Libro Diario. | El selector solo permite elegir cuentas imputables de Nivel 4 (`is_postable = true`). |
| **"¿Qué pasa si intentan vender más mercancía de la que existe en el inventario?"** | En Kardex, registrar una salida por 1,000 unidades cuando solo hay 10. | El sistema bloquea el movimiento para cumplir la NIC 2 y evitar existencias negativas. |
| **"¿Qué ocurre si se interrumpe la conexión a internet con Neon PostgreSQL?"** | Cortar la red o apagar la base de datos remota. | El sistema conmuta automáticamente al motor resiliente local SQLite sin perder datos ni interrumpir la sesión de clase. |

---

## MÓDULO X: Guión de 5 Minutos para la Demostración ante el Jurado

Para una presentación ejecutiva y contundente de la tesis:

* **Minuto 1 (Contexto y Roles):** Mostrar los dos navegadores (Profesor y Estudiante). Explicar que el sistema permite a varios alumnos trabajar en el mismo ejercicio mientras el docente los supervisa.
* **Minuto 2 (Partida Doble y Control Normativo):** Abrir el Libro Diario como estudiante e intentar guardar un asiento descuadrado. Mostrar la alerta roja. Corregirlo y guardarlo exitosamente.
* **Minuto 3 (Control de Auxiliares):** Mostrar rápidamente el Kardex PEPS (capas de costo) y la Conciliación Bancaria (marcar una partida para ver cómo cuadra el extracto).
* **Minuto 4 (Reportes y Exportación):** Mostrar la Balanza de Comprobación con sumas iguales y descargar el reporte oficial en PDF y Excel.
* **Minuto 5 (Evaluación Docente y Selector):** Pasar al navegador del Profesor. Usar el selector desplegable para alternar entre Daniel Castellano y Samuel Kostko en 1 clic. Mostrar la tabla de Contraste de Balanza y pulsar *Reauditar Práctica* para evidenciar el recálculo algorítmico en tiempo real.

---

## 🛠️ Comandos de Ejecución Local (Referencia Rápida)

Si necesitas reiniciar los servidores en tu máquina local:

### 1. Iniciar Servidor Backend (FastAPI + SQLAlchemy)
```bash
cd /home/danielcastellano/Desktop/contabilidad/backend
./venv/bin/python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

### 2. Iniciar Servidor Frontend (React + Vite + TypeScript)
```bash
cd /home/danielcastellano/Desktop/contabilidad/frontend
npm run dev -- --port 5173
```

### 3. Ejecutar Pruebas Automatizadas (Pytest)
```bash
cd /home/danielcastellano/Desktop/contabilidad/backend
PYTHONPATH=. ./venv/bin/pytest
```
*(Resultado: 8 de 8 pruebas unitarias pasando al 100%).*

### 4. Compilar Frontend para Producción
```bash
cd /home/danielcastellano/Desktop/contabilidad/frontend
npm run build
```
*(Resultado: Compilación limpia sin errores TypeScript).*

---

*Documento elaborado para el Trabajo Especial de Grado (TEG) de la Universidad Santa María.*
