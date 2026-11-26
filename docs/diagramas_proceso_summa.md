# Diagramas de Flujo de Procesos — Summa (Simulador Contable Integrado)
### Universidad Santa María (USM) — Escuela de Ingeniería de Sistemas
**Cátedra:** Sistemas de Información I  
**Proyecto:** *Desarrollo de Sistema de Simulación Contable Integrada con Módulos de Inventario, Activos Fijos y Conciliación Bancaria para la Formación Académica y Control Gerencial.*  
**Autores:** Daniel Castellano (C.I. 30.719.731) y Samuel Kostko (C.I. 30.547.862)  
**Tutor:** Prof. Tommy Curvelo  

---

## 1. Diagrama del Macroproceso General del Simulador Contable
*Estructurado en 3 fases secuenciales con conectores (A y B), conforme al estándar metodológico de la cátedra e integrando el nuevo control de acceso y evaluación pedagógica.*

```mermaid
flowchart TD
    %% FASE 1: AUTENTICACIÓN, CONFIGURACIÓN Y LIBRO DIARIO
    subgraph Fase1 ["Fase I: Autenticación, Configuración y Libro Diario"]
        node_inicio(["Inicio"]) --> node_auth_choice{"¿Tiene cuenta de usuario?"}
        
        node_auth_choice -- "No (Registro)" --> node_reg["Formulario de Registro:\nNombre, C.I., Correo y Rol"]
        node_reg --> node_dec_rol_reg{"¿Rol seleccionado?"}
        node_dec_rol_reg -- "Estudiante" --> node_reg_ok["Crear usuario en base de datos"]
        node_dec_rol_reg -- "Docente" --> node_val_clave{"¿Código de Cátedra válido?\n(TEACHER_SECRET_CODE)"}
        node_val_clave -- "No" --> node_err_reg["Error 403: Acceso denegado"] --> node_reg
        node_val_clave -- "Sí" --> node_reg_ok
        
        node_auth_choice -- "Sí (Ingreso)" --> node_login_mode{"Modalidad de Acceso"}
        node_login_mode -- "Acceso Rápido (1-Clic)" --> node_quick["Validación instantánea por Rol"]
        node_login_mode -- "Credenciales" --> node_std["Verificación Hash SHA-256"]
        
        node_reg_ok --> node_session["Emitir Token de Sesión y Cargar Permisos RBAC"]
        node_quick --> node_session
        node_std --> node_session
        
        node_session --> node_check_rol{"¿Rol del Usuario?"}
        
        node_check_rol -- "DOCENTE" --> node_prof["Profesor: Acceso a Auditoría Pedagógica,\nRúbrica sobre 20 pts y Soluciones Maestras"]
        node_prof --> node_plan["Configurar Plan de Cuentas\n(Estructura jerárquica padre/hijas o Carga Masiva Excel/CSV)"]
        
        node_check_rol -- "ESTUDIANTE" --> node_est["Estudiante: Analiza enunciado del caso y\nselecciona módulo a operar"]
        node_plan --> node_est
        
        node_est --> node_asiento["Estudiante: Redacta asiento en Libro Diario\n(Fecha, Glosa, Cuentas, Debe/Haber en USD o VES)"]
        node_asiento --> node_dec_imputable{"¿Cuenta seleccionada\nes Imputable (Detalle)?"}
        
        node_dec_imputable -- "No (Cuenta Padre)" --> node_alerta_padre["Sistema emite alerta didáctica:\n'Cuenta de agrupación no admite movimientos'"]
        node_alerta_padre --> node_asiento
        
        node_dec_imputable -- "Sí" --> node_dec_cuadre{"¿Cumple Partida Doble?\n(Σ Debe = Σ Haber)"}
        node_dec_cuadre -- "No (Descuadrado)" --> node_alerta_descuadre["Bloqueo transaccional + Advertencia didáctica:\n'Diferencia detectada en el balance del asiento'"]
        node_alerta_descuadre --> node_asiento
        
        node_dec_cuadre -- "Sí (Cuadrado)" --> node_guardar_asiento["Consignar asiento con persistencia ACID\n(Registro en PostgreSQL/SQLite con timestamp)"]
        node_guardar_asiento --> conn_A((A))
    end

    %% FASE 2: MÓDULOS AUXILIARES INTEGRADOS
    subgraph Fase2 ["Fase II: Procesamiento de Módulos Auxiliares Integrados"]
        conn_A_in((A)) --> node_router_modulo["Enrutador de Procesos Especializados"]
        
        node_router_modulo --> node_kardex["Módulo Inventarios (NIC 2):\nRegistro de movimiento en Kardex\n(Método PEPS, UEPS o Promedio)"]
        node_kardex --> node_costo["Cálculo automático de costo de salida por capas"]
        node_costo --> node_auto_inv["Generar asiento automático de Costo de Ventas"]
        
        node_router_modulo --> node_activos["Módulo Activos Fijos (NIC 16):\nRegistro de bien, vida útil y valor residual"]
        node_activos --> node_deprec["Cálculo automatizado de depreciación periódica"]
        node_deprec --> node_auto_dep["Generar asiento automático de Depreciación Acumulada"]
        
        node_router_modulo --> node_tesoreria["Módulo Tesorería (NIC 7):\nArqueo de Fondo Fijo y Extracto Bancario"]
        node_tesoreria --> node_concilia["Pareo interactivo de partidas (Libro vs Extracto)"]
        node_concilia --> node_auto_tes["Identificar cheques/depósitos en tránsito y notas bancarias"]
        
        node_auto_inv --> node_consolida_ajustes["Sistema: Integración de asientos automáticos al Libro Diario"]
        node_auto_dep --> node_consolida_ajustes
        node_auto_tes --> node_consolida_ajustes
        
        node_consolida_ajustes --> conn_B((B))
    end

    %% FASE 3: MAYORIZACIÓN, REPORTES Y EVALUACIÓN DOCENTE
    subgraph Fase3 ["Fase III: Mayorización, Balanza y Auditoría Pedagógica"]
        conn_B_in((B)) --> node_mayor["Sistema: Mayorización automática en tiempo real\n(Actualización de saldos en Libro Mayor)"]
        node_mayor --> node_balanza["Generación de Balanza de Comprobación\n(Sumas y Saldos por cuenta)"]
        
        node_balanza --> node_dec_balanza{"¿Balanza de Comprobación\ncompletamente cuadrada?"}
        node_dec_balanza -- "No" --> node_auditoria["Auditoría didáctica de inconsistencias\ny revisión de asientos preliminares"]
        node_auditoria --> node_asiento
        
        node_dec_balanza -- "Sí" --> node_estados["Consolidación de Estados Financieros Básicos"]
        node_estados --> node_export["Exportación de Reportes oficiales:\nLibro Diario, Mayor y Balanza (Excel y PDF)"]
        
        node_export --> node_auditoria_docente["Módulo de Evaluación Docente:\nCálculo de deltas (Δ) contra Solución Maestra"]
        node_auditoria_docente --> node_rubrica["Cálculo de Rúbrica Automatizada (Escala 0 a 20 pts):\n• Partida Doble (4 pts)\n• Balanza Cuadrada (4 pts)\n• Valuación Kardex (4 pts)\n• Depreciación Activos (4 pts)\n• Conciliación Bancaria (4 pts)"]
        node_rubrica --> node_calif["Emitir calificación final, informe de discrepancias\ny retroalimentación pedagógica al estudiante"]
        node_calif --> node_fin(["Fin: Archivo y Cierre del Ejercicio Académico"])
    end
```

---

## 2. Diagramas de Procesos Específicos por Módulo

### 2.1 Proceso: Autenticación, Registro y Control de Acceso por Roles (RBAC)
*Gobierna la seguridad, sesiones locales offline y la protección de soluciones maestras mediante código de cátedra.*

```mermaid
flowchart TD
    InicioAuth(["Inicio: Acceso al Sistema"]) --> VistaLogin["Pantalla de Acceso SUMMA\n(Diseño Editorial en Marfil #FAF7F2)"]
    VistaLogin --> SelAccion{"¿Qué acción desea realizar?"}
    
    %% FLUJO 1: ACCESO RÁPIDO
    SelAccion -- "Acceso Rápido (Defensa / Clases)" --> ClickRol{"Selección de Botón 1-Clic"}
    ClickRol -- "Botón Docente" --> AsignaDoc["POST /api/auth/quick-login { role: 'DOCENTE' }"]
    ClickRol -- "Botón Estudiante" --> AsignaEst["POST /api/auth/quick-login { role: 'ESTUDIANTE' }"]
    
    %% FLUJO 2: INICIO CON CREDENCIALES
    SelAccion -- "Ingreso Tradicional" --> InputCred["Ingresar Correo Institucional USM y Contraseña"]
    InputCred --> PostLogin["POST /api/auth/login"]
    PostLogin --> ValidaPass{"¿Hash SHA-256 coincide\ncon usuario en base de datos?"}
    ValidaPass -- "No" --> ErrorLogin["Error 401: Credenciales inválidas"] --> InputCred
    ValidaPass -- "Sí" --> CargaUser["Obtener objeto usuario y rol activo"]
    
    %% FLUJO 3: REGISTRO DE NUEVO USUARIO
    SelAccion -- "Crear Nuevo Usuario" --> FormReg["Ingresar Nombre Completo, C.I., Correo y Contraseña"]
    FormReg --> SelRolReg{"¿Rol solicitado?"}
    
    SelRolReg -- "Estudiante" --> PostRegEst["POST /api/auth/register\n{ role: 'ESTUDIANTE' }"]
    
    SelRolReg -- "Docente" --> MuestraCampoClave["Desplegar campo de seguridad obligatorio:\n'Código de Autorización de Cátedra'"]
    MuestraCampoClave --> IngresaClave["Ingresar clave institucional de cátedra"]
    IngresaClave --> ValidaClave{"¿teacher_code == TEACHER_SECRET_CODE?\n('USM-DOCENTE-2026')"}
    ValidaClave -- "No" --> BloqueoDocente["Error 403 Forbidden:\nAcceso restringido a personal docente"] --> MuestraCampoClave
    ValidaClave -- "Sí" --> PostRegDoc["POST /api/auth/register\n{ role: 'DOCENTE', teacher_code: ... }"]
    
    PostRegEst --> InsercionDB["Guardar nuevo usuario en base de datos"]
    PostRegDoc --> InsercionDB
    InsercionDB --> CargaUser
    
    %% CONCESIÓN DE SESIÓN Y PERMISOS
    AsignaDoc --> TokenSession["Generar Token de Sesión Local y almacenar en localStorage"]
    AsignaEst --> TokenSession
    CargaUser --> TokenSession
    
    TokenSession --> EvaluaMenu{"¿Rol == 'DOCENTE'?"}
    EvaluaMenu -- "Sí (Docente)" --> MenuCompleto["Activar Topbar Terracota (#8C4A27)\nHabilitar menú completo + 'Auditoría Pedagógica y Evaluación'"]
    EvaluaMenu -- "No (Estudiante)" --> MenuEstudiante["Activar Topbar Verde Bosque (#1F5E4B)\nOcultar pestaña de Evaluación y soluciones maestras"]
    
    MenuCompleto --> FinAuth(["Fin: Sesión Activa en SUMMA"])
    MenuEstudiante --> FinAuth
```

---

### 2.2 Proceso: Auditoría Pedagógica y Rúbrica de Evaluación Docente
*Automatiza la calificación sobre 20 puntos y el cálculo de deltas ($\Delta$) entre el estudiante y la solución modelo.*

```mermaid
flowchart TD
    InicioEval(["Inicio: Evaluación de Ejercicio"]) --> DocenteEntra["Docente accede a 'Auditoría Pedagógica y Evaluación'"]
    DocenteEntra --> PeticionAuditoria["Llamada GET /api/evaluacion/auditoria"]
    
    PeticionAuditoria --> CargaDatosAlumno["Cargar estado actual de la base de datos:\n1. Asientos de Diario registrados\n2. Balanza de Comprobación generada\n3. Existencias en Kardex (NIC 2)\n4. Cédula de Activos Fijos (NIC 16)\n5. Conciliación Bancaria y Caja Chica (NIC 7)"]
    
    CargaDatosAlumno --> CruceModelo["Cruce analítico cuenta por cuenta\ncontra la Solución Maestra (Benchmark)"]
    
    CruceModelo --> CalcDelta["Calcular Delta por cuenta:\nΔ = | Saldo Estudiante - Saldo Solución Modelo |"]
    
    CalcDelta --> EvaluaRubrica["Evaluar Rúbrica Automatizada (5 Dimensiones / 20 pts):"]
    
    EvaluaRubrica --> Criterio1["1. Partida Doble: ¿Todos los asientos cumplen Σ Debe == Σ Haber? (4 pts)"]
    EvaluaRubrica --> Criterio2["2. Balanza Cuadrada: ¿Sumas de Debe == Haber y Saldos Deudores == Acreedores? (4 pts)"]
    EvaluaRubrica --> Criterio3["3. Valuación Kardex: ¿Saldo en unidades y bolívares/dólares correcto bajo NIC 2? (4 pts)"]
    EvaluaRubrica --> Criterio4["4. Activos Fijos: ¿Depreciación en línea recta calculada y contabilizada según NIC 16? (4 pts)"]
    EvaluaRubrica --> Criterio5["5. Tesorería: ¿Conciliación bancaria cuadrada y arqueo de caja chica cuadrado? (4 pts)"]
    
    Criterio1 --> TotalizaNota["Sumar puntaje total obtenido: Nota ∈ [0, 20] pts"]
    Criterio2 --> TotalizaNota
    Criterio3 --> TotalizaNota
    Criterio4 --> TotalizaNota
    Criterio5 --> TotalizaNota
    
    TotalizaNota --> RenderizaVista["Renderizar en Frontend (EvaluacionDocenteView.tsx):\n• Score Card principal con nota sobre 20 pts\n• Barra de progreso con desglose porcentual por criterio\n• Tabla comparativa con semaforización de Deltas (Δ == 0 en verde, Δ > 0 en rojo)"]
    
    RenderizaVista --> EmiteRetroalimentacion["Docente genera informe de retroalimentación pedagógica para el estudiante"]
    EmiteRetroalimentacion --> FinEval(["Fin: Evaluación Consolidada"])
```

---

### 2.3 Proceso: Registro de Asiento Contable y Validación de Partida Doble
*Representa la lógica de invariantes implementada en el Core de Dominio (`app.modules.contabilidad`).*

```mermaid
flowchart TD
    InicioAsiento(["Inicio: Nuevo Asiento"]) --> IngreseCabecera["Ingresar Fecha, Tipo de Comprobante, Moneda (USD/VES) y Glosa"]
    IngreseCabecera --> AgregarLinea["Agregar línea de movimiento contable"]
    AgregarLinea --> SeleccionarCuenta["Seleccionar código o nombre de cuenta"]
    
    SeleccionarCuenta --> ValidaNivel{"¿Es cuenta de último nivel?\n(is_postable == True)"}
    ValidaNivel -- "No (Cuenta Padre)" --> ErrorPadre["Error: No se puede asentar en cuentas de agrupación\nDebe elegir una subcuenta de detalle"]
    ErrorPadre --> SeleccionarCuenta
    
    ValidaNivel -- "Sí" --> IngresarMontos["Ingresar importe en Debe o Haber (Monto > 0)"]
    IngresarMontos --> ValidaUnicidad{"¿Tiene Debe y Haber\nsimultáneos?"}
    ValidaUnicidad -- "Sí" --> ErrorUnicidad["Error de Dominio:\nUna línea solo puede afectar un lado"]
    ErrorUnicidad --> IngresarMontos
    
    ValidaUnicidad -- "No" --> MasLineas{"¿Desea agregar\notra línea?"}
    MasLineas -- "Sí" --> AgregarLinea
    
    MasLineas -- "No" --> ValidaMinimo{"¿Tiene al menos 2 líneas?"}
    ValidaMinimo -- "No" --> ErrorMinimo["Error: Se requieren mínimo dos cuentas para partida doble"]
    ErrorMinimo --> AgregarLinea
    
    ValidaMinimo -- "Sí" --> ValidaCuadre{"¿Σ Debe == Σ Haber?"}
    ValidaCuadre -- "No" --> ErrorCuadre["Lanzar UnbalancedJournalEntryError\nMostrar diferencia al estudiante en la DidacticBox"]
    ErrorCuadre --> AjustarMontos["Estudiante ajusta importes"]
    AjustarMontos --> ValidaCuadre
    
    ValidaCuadre -- "Sí" --> CommitDB["Transacción ACID: INSERT en tabla 'asientos' y 'asiento_lineas'"]
    CommitDB --> ActualizarMayor["Actualizar saldos acumulados de las cuentas"]
    ActualizarMayor --> FinAsiento(["Fin: Asiento Registrado y Mayorizado"])
```

---

### 2.4 Proceso: Gestión de Inventario Permanente y Kardex (NIC 2: PEPS / UEPS / Promedio)
*Representa la dinámica del módulo de valuación de inventarios (`app.modules.inventario`).*

```mermaid
flowchart TD
    InicioKardex(["Inicio: Movimiento de Inventario"]) --> SelArticulo["Seleccionar Artículo (SKU) y Tipo de Transacción"]
    SelArticulo --> TipoTrans{"¿Tipo de Movimiento?"}
    
    %% ENTRADA
    TipoTrans -- "Entrada (Compra)" --> IngresoCompra["Ingresar Cantidad recibida y Costo Unitario de adquisición"]
    IngresoCompra --> CrearCapa["Registrar nueva capa en el Kardex\n(Fecha, Cantidad, Costo Unitario, Lote)"]
    CrearCapa --> CalcTotalEntrada["Calcular Costo Total = Cantidad * Costo Unitario"]
    CalcTotalEntrada --> GenAsientoCompra["Autogenerar Asiento:\nDebe: Inventario de Mercancías (1.1.05)\nHaber: Banco / Proveedores (1.1.01 / 2.1.01)"]
    GenAsientoCompra --> ActualizaExistencia["Actualizar existencia total del producto"]
    ActualizaExistencia --> FinKardex(["Fin: Kardex Actualizado"])
    
    %% SALIDA
    TipoTrans -- "Salida (Venta)" --> IngresoVenta["Ingresar Cantidad a despachar"]
    IngresoVenta --> VerificaStock{"¿Cantidad solicitada <= Stock actual?"}
    VerificaStock -- "No" --> ErrorStock["Error: Stock insuficiente para realizar el despacho"]
    ErrorStock --> FinKardex
    
    VerificaStock -- "Sí" --> MetodoValuacion{"Método de Valuación Seleccionado"}
    
    MetodoValuacion -- "PEPS" --> DespachoPEPS["Consumir unidades de las capas más antiguas primero\n(Primeras Entradas, Primeras Salidas)"]
    MetodoValuacion -- "UEPS" --> DespachoUEPS["Consumir unidades de las capas más recientes primero\n(Últimas Entradas, Primeras Salidas)"]
    MetodoValuacion -- "Promedio Ponderado" --> DespachoProm["Calcular Costo Promedio = Saldo en Valor / Saldo en Cantidad\nAplicar costo promedio uniforme"]
    
    DespachoPEPS --> SumaCosto["Determinar Costo de Ventas Total del despacho"]
    DespachoUEPS --> SumaCosto
    DespachoProm --> SumaCosto
    
    SumaCosto --> GenAsientoVenta["Autogenerar Asiento de Costo:\nDebe: Costo de Ventas (5.1.01)\nHaber: Inventario de Mercancías (1.1.05)"]
    GenAsientoVenta --> ActualizaExistencia
```

---

### 2.5 Proceso: Control de Activos Fijos y Depreciación Periódica (NIC 16)
*Lógica de cálculo en línea recta y afectación de cuentas reguladoras (`app.modules.activos_fijos`).*

```mermaid
flowchart TD
    InicioActivo(["Inicio: Gestión de Activo Fijo"]) --> MenuActivo{"¿Acción a realizar?"}
    
    %% ALTA
    MenuActivo -- "Incorporación (Alta)" --> FormActivo["Ingresar Código, Descripción, Categoría, Costo Histórico,\nVida Útil (años) y Valor Residual / Rescate"]
    FormActivo --> ValidaDatosActivo{"¿Costo > 0 y Vida Útil > 0?"}
    ValidaDatosActivo -- "No" --> AlertaActivo["Error: Valores numéricos inválidos"]
    AlertaActivo --> FormActivo
    ValidaDatosActivo -- "Sí" --> AsientoAlta["Autogenerar Asiento de Adquisición:\nDebe: Activo Fijo correspondiente (1.2.01)\nHaber: Banco o Cuenta por Pagar"]
    AsientoAlta --> GuardaActivo["Guardar ficha técnica en base de datos"]
    GuardaActivo --> FinActivo(["Fin"])
    
    %% DEPRECIACIÓN
    MenuActivo -- "Ejecutar Depreciación" --> SeleccionarPeriodo["Seleccionar Periodo Contable (Mes / Año)"]
    SeleccionarPeriodo --> RecorrerActivos["Iterar sobre activos activos con vida útil remanente"]
    RecorrerActivos --> CalcDeprec["Calcular Cuota Mensual:\n(Costo Histórico - Valor Residual) / (Vida Útil * 12)"]
    CalcDeprec --> VerificaVNL{"¿Deprec. Acumulada + Cuota <= Costo - Residual?"}
    VerificaVNL -- "No" --> AjustarCuotaFinal["Ajustar cuota al saldo depreciable restante (Activo Totalmente Depreciado)"]
    VerificaVNL -- "Sí" --> AplicarCuota["Acumular depreciación en la ficha del activo"]
    AjustarCuotaFinal --> AplicarCuota
    AplicarCuota --> AsientoDeprec["Autogenerar Asiento de Cierre:\nDebe: Gasto de Depreciación (6.1.02)\nHaber: Depreciación Acumulada - Cuenta Reguladora (-) (1.2.01.99)"]
    AsientoDeprec --> ActualizarVNL["Actualizar Valor Neto en Libros (VNL)"]
    ActualizarVNL --> FinActivo
```

---

### 2.6 Proceso: Conciliación Bancaria y Control de Caja Chica (NIC 7)
*Dinámica del módulo de tesorería (`app.modules.tesoreria`).*

```mermaid
flowchart TD
    InicioTesoro(["Inicio: Módulo de Tesorería"]) --> SelOpcion{"¿Módulo a Ejecutar?"}
    
    %% CAJA CHICA
    SelOpcion -- "Caja Chica" --> OperacionCaja{"¿Tipo de Operación?"}
    OperacionCaja -- "Apertura" --> AsientoApertura["Asiento: Debe Caja Chica (1.1.01.01) / Haber Banco (1.1.01.02)"]
    OperacionCaja -- "Gasto Menor" --> RegistrarEgreso["Registrar Vale / Comprobante y deducir de saldo disponible"]
    OperacionCaja -- "Arqueo / Reembolso" --> VerificarFondo{"¿Saldo disponible <= Límite de reposición?"}
    VerificarFondo -- "No" --> FinTesoro(["Fin"])
    VerificarFondo -- "Sí" --> GenerarReembolso["Generar Solicitud de Reembolso\nAsiento: Debe Gastos Operativos / Haber Banco"]
    GenerarReembolso --> FinTesoro
    
    %% CONCILIACIÓN BANCARIA
    SelOpcion -- "Conciliación Bancaria" --> CargarSaldos["Obtener Saldo según Libros y Cargar Extracto Bancario"]
    CargarSaldos --> PareoPartidas["Ejecutar Pareo / Punteo de Movimientos coincidentes"]
    PareoPartidas --> ClasificaDiferencias["Clasificar Partidas no coincidentes:\n1. Cheques en tránsito\n2. Depósitos en tránsito\n3. Notas de Débito (Comisiones bancarias)\n4. Notas de Crédito (Intereses ganados / Cobros directos)"]
    
    ClasificaDiferencias --> AsientosAjuste["Generar Asientos de Ajuste para Notas de Débito y Crédito reconocidas"]
    AsientosAjuste --> CalcConciliado["Calcular Saldos Ajustados:\nSaldo Banco + Depósitos Tránsito - Cheques Tránsito = Saldo en Libros Ajustado"]
    
    CalcConciliado --> ValidaConciliacion{"¿Saldo Banco Ajustado\n== Saldo Libros Ajustado?"}
    ValidaConciliacion -- "No" --> AlertaConcilia["Notificar partida pendiente o error en libros"]
    AlertaConcilia --> PareoPartidas
    ValidaConciliacion -- "Sí" --> EmiteCedula["Emitir Cédula de Conciliación Bancaria Oficial (PDF / Pantalla)"]
    EmiteCedula --> FinTesoro
```
