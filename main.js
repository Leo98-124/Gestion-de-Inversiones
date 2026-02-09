/* ====== main.js ====== */

// Lista de años guardados en LocalStorage
let anios = JSON.parse(localStorage.getItem("anios")) || [];

// Mostrar lista de años disponibles
function mostrarAnios() {
  let div = document.getElementById("listaAnios");
  if (!div) return;
  div.innerHTML = "<h3>Portafolios disponibles:</h3>";
  anios.forEach(anio => {
    div.innerHTML += `<button onclick="cargarPortafolio(${anio})">${anio}</button>`;
  });
}

// Agregar portafolio del año actual
function agregarPortafolio() {
  let anioActual = new Date().getFullYear();
  if (!anios.includes(anioActual)) {
    anios.push(anioActual);
    localStorage.setItem("anios", JSON.stringify(anios));
  }
  cargarPortafolio(anioActual);
}

// Cargar portafolio de un año específico
function cargarPortafolio(anio) {
  let contenedor = document.getElementById("contenedorPortafolio");
  if (!contenedor) return;

  contenedor.innerHTML = `
    <h2>Portafolio ${anio}</h2>
    <div>
      <button onclick="exportarPortafolio(${anio})">Exportar datos ${anio}</button>
      <input type="file" onchange="importarPortafolio(${anio}, this.files[0])">
    </div>
    <div class="tabs">
      <button class="active" onclick="mostrarTab('acciones_${anio}',this)">Acciones y Dividendos</button>
      <button onclick="mostrarTab('portafolio_${anio}',this)">Portafolio Invertido</button>
      <button onclick="mostrarTab('mensual_${anio}',this)">Seguimiento Mensual</button>
    </div>
    <div id="acciones_${anio}" class="tab-content active">
      <button onclick="mostrarFormulario(${anio})">Agregar activo</button>
      <button onclick="mostrarMetas(${anio})">Definir objetivos</button>
      <table id="tablaAcciones_${anio}">
        <thead>
          <tr>
            <th>Activo</th><th>Títulos</th><th>Costo Promedio</th>
            <th>Enero</th><th>Febrero</th><th>Marzo</th><th>Abril</th>
            <th>Mayo</th><th>Junio</th><th>Julio</th><th>Agosto</th>
            <th>Septiembre</th><th>Octubre</th><th>Noviembre</th><th>Diciembre</th>
            <th>$ Total Div</th><th>% DivYield</th><th>Acciones</th>
          </tr>
        </thead>
        <tbody id="cuerpoAcciones_${anio}"></tbody>
      </table>
      <h3>Objetivos / Metas</h3>
      <div id="metas_${anio}"></div>
      <div id="formulario_${anio}" style="display:none;">
        <h3>Nuevo activo</h3>
        <input type="text" id="nombre_${anio}" placeholder="Nombre">
        <input type="number" id="titulos_${anio}" placeholder="Títulos">
        <input type="number" step="0.01" id="costo_${anio}" placeholder="Costo promedio">
        <button onclick="agregarActivo(${anio})">Guardar</button>
        <button onclick="ocultarFormulario(${anio})">Cancelar</button>
      </div>
      <div id="formMetas_${anio}" style="display:none;">
        <h3>Definir meta</h3>
        <select id="activoMeta_${anio}"></select>
        <input type="number" id="metaTitulos_${anio}" placeholder="Meta títulos">
        <button onclick="guardarMeta(${anio})">Guardar meta</button>
        <button onclick="ocultarMetas(${anio})">Cancelar</button>
      </div>
    </div>
    <div id="portafolio_${anio}" class="tab-content">
  <h3>$ Invertido</h3>

  <!-- ✅ Botón y texto dentro del apartado Portafolio Invertido -->
  <div id="portafolioControls_${anio}">
    <button id="btnActualizarPortafolio_${anio}" onclick="cargarPortafolioInvertido(${anio})">Actualizar tabla</button>
    <p id="infoPortafolio_${anio}" class="nota">
      Usa el botón de "Actualizar tabla" cada vez que agregues un activo en la tabla de Acciones y Dividendos para refrescar esta vista.
    </p>
  </div>

  <table id="tablaInvertido_${anio}">
    <thead><tr><th>Activo</th><th>$ Invertido</th></tr></thead>
    <tbody id="cuerpoInvertido_${anio}"></tbody>
    <tfoot><tr><td><strong>TOTAL</strong></td><td id="totalInvertido_${anio}"></td></tr></tfoot>
  </table>
  <canvas id="graficoPastel_${anio}"></canvas>
</div>
	
    <div id="mensual_${anio}" class="tab-content">
  <h3>Seguimiento Mensual</h3>

  <!-- ✅ Botón y texto dentro del apartado mensual -->
  <div id="mensualControls_${anio}">
    <button id="btnActualizarMensual_${anio}" onclick="refrescarMensual(${anio})">Actualizar tabla</button>
    <p id="infoMensual_${anio}" class="nota">
      Usa el botón de "Actualizar tabla" cada vez que agregues un dividendo en la tabla de Acciones y Dividendos para refrescar esta vista.
    </p>
  </div>

  <table id="tablaMensual_${anio}">
    <thead>
      <tr><th>Mes</th><th>% Dividendos</th><th>% Plusvalía Real</th><th>% Plusvalía Total</th>
      <th>Valor Invertido</th><th>Valor Total</th><th>Plusvalía ($)</th></tr>
    </thead>
    <tbody id="cuerpoMensual_${anio}"></tbody>
  </table>
  <label>Mostrar:</label>
  <select id="selectorMetricas_${anio}" onchange="filtrarMetricas(${anio})">
    <option value="todas">Todas</option>
    <option value="dividendos">% Dividendos</option>
    <option value="real">% Plusvalía Real</option>
    <option value="total">% Plusvalía Total</option>
  </select>
  <canvas id="lineChart_${anio}"></canvas>
</div>
  `;

  // Inicializar módulos después de que el HTML ya existe
  setTimeout(() => {
    inicializarAcciones(anio);
    inicializarPortafolio(anio);
    inicializarMensual(anio);
  }, 0);
}

// Control de pestañas
function mostrarTab(tabId, btn) {
  document.querySelectorAll('.tab-content').forEach(div => div.classList.remove('active'));
  document.querySelectorAll('.tabs button').forEach(b => b.classList.remove('active'));
  let tab = document.getElementById(tabId);
  if (tab) tab.classList.add('active');
  btn.classList.add('active');
}

// ====== Inicialización de módulos ======
// Estos métodos se definen en acciones.js, portafolio.js y mensual.js

function inicializarAcciones(anio) {
  if (typeof cargarAcciones === "function") {
    cargarAcciones(anio);
  } else {
    console.warn("cargarAcciones no está definido en acciones.js");
  }
}

function inicializarPortafolio(anio) {
  if (typeof cargarPortafolioInvertido === "function") {
    cargarPortafolioInvertido(anio);
  } else {
    console.warn("cargarPortafolioInvertido no está definido en portafolio.js");
  }
}

function inicializarMensual(anio) {
  if (typeof cargarMensual === "function") {
    cargarMensual(anio);
  } else {
    console.warn("cargarMensual no está definido en mensual.js");
  }
}

// ====== Inicialización principal ======
mostrarAnios();