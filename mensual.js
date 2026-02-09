/* ====== mensual.js ====== */

// Objeto global para manejar gráficas por año y evitar el error de "Canvas in use"
let chartsLineales = {};

function cargarMensual(anio) {
  let meses = [
    "Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio",
    "Agosto","Septiembre","Octubre","Noviembre","Diciembre"
  ];

  // Recuperar datos del año desde LocalStorage
  let mensual = JSON.parse(localStorage.getItem("mensual_" + anio)) ||
    meses.map(m => ({ mes: m, invertido: "", total: "" }));

  // Función para dar formato monetario con comas
  function formatoMoneda(valor) {
    let num = parseFloat(valor);
    if (isNaN(num)) return "";
    return "$" + num.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  // Obtener la suma de dividendos de todos los activos en un mes
  function obtenerDividendosDelMes(anio, indiceMes) {
    const clavesMes = ["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];
    let clave = clavesMes[indiceMes];
    if (!clave) return 0;

    let datos = JSON.parse(localStorage.getItem("portafolio_" + anio)) || [];
    let suma = 0;
    datos.forEach(activo => {
      suma += parseFloat(activo[clave]) || 0;
    });
    return suma;
  }

  // Mostrar tabla mensual
  function mostrarMensual() {
    let cuerpo = document.getElementById("cuerpoMensual_" + anio);
    if (!cuerpo) {
      console.warn("No se encontró cuerpoMensual_" + anio);
      return;
    }
    cuerpo.innerHTML = "";

    // ✅ Texto informativo arriba de la tabla
    let info = document.getElementById("infoMensual_" + anio);
    if (info) {
      info.innerText = 'Usa el botón de "Actualizar tabla" cada vez que agregues un dividendo en la tabla de Acciones y Dividendos para refrescar esta vista.';
    }

    let plusvaliaAnterior = 0;

    mensual.forEach((fila, i) => {
      let invertido = parseFloat(fila.invertido) || 0;
      let total = parseFloat(fila.total) || 0;
      let plusvalia = total - invertido;

      // 🔧 Ajuste: cálculo correcto de % Dividendos
      let dividendosMes = obtenerDividendosDelMes(anio, i); 
      let divPct = invertido > 0 ? ((dividendosMes / invertido) * 100).toFixed(2) : "0.00";

      let plusTotal = invertido > 0 ? ((total / invertido - 1) * 100).toFixed(2) : "0.00";
      let plusReal = i > 0 ? (parseFloat(plusTotal) - plusvaliaAnterior).toFixed(2) : plusTotal;
      plusvaliaAnterior = parseFloat(plusTotal);

      cuerpo.innerHTML += `
        <tr>
          <td>${fila.mes}</td>
          <td class="no-edit">${divPct}%</td>
          <td class="no-edit">${plusReal}%</td>
          <td class="no-edit">${plusTotal}%</td>
          <td contenteditable="true" onblur="editarMensual(${anio},${i},'invertido',this.innerText)">
            ${fila.invertido ? formatoMoneda(fila.invertido) : ""}
          </td>
          <td contenteditable="true" onblur="editarMensual(${anio},${i},'total',this.innerText)">
            ${fila.total ? formatoMoneda(fila.total) : ""}
          </td>
          <td class="no-edit">${formatoMoneda(plusvalia)}</td>
        </tr>
      `;
    });

    localStorage.setItem("mensual_" + anio, JSON.stringify(mensual));
    actualizarGrafica();
  }

  // Editar valores (se usa onblur para no interrumpir la escritura)
  window.editarMensual = function(anio, i, campo, valor) {
    let mensual = JSON.parse(localStorage.getItem("mensual_" + anio)) || [];
    if (!mensual[i]) return;
    valor = valor.replace(/\$/g, "").replace(/,/g, "").trim();
    mensual[i][campo] = valor;
    localStorage.setItem("mensual_" + anio, JSON.stringify(mensual));
    cargarMensual(anio); // ✅ Recalcula en tiempo real
  }

  // Actualizar gráfica lineal
  function actualizarGrafica() {
    let canvas = document.getElementById("lineChart_" + anio);
    if (!canvas) {
      console.warn("No se encontró lineChart_" + anio);
      return;
    }
    let ctx = canvas.getContext("2d");
    let plusTotalArr = [], plusRealArr = [], divArr = [];
    let plusvaliaAnterior = 0;

    mensual.forEach((fila, i) => {
      let invertido = parseFloat(fila.invertido) || 0;
      let total = parseFloat(fila.total) || 0;

      let plusTotal = invertido > 0 ? ((total / invertido - 1) * 100) : 0;
      let plusReal = i > 0 ? (plusTotal - plusvaliaAnterior) : plusTotal;
      plusvaliaAnterior = plusTotal;

      plusTotalArr.push(plusTotal);
      plusRealArr.push(plusReal);

      // ✅ Ajuste: calcular % Dividendos igual que en mostrarMensual()
      let dividendosMes = obtenerDividendosDelMes(anio, i);
      let divPct = invertido > 0 ? ((dividendosMes / invertido) * 100) : 0;
      divArr.push(divPct);
    });

    if (chartsLineales[anio]) {
      chartsLineales[anio].destroy();
    }

    chartsLineales[anio] = new Chart(ctx, {
      type: "line",
      data: {
        labels: meses,
        datasets: [
          { label: "% Dividendos", data: divArr, borderColor: "blue", fill: false, hidden: false },
          { label: "% Plusvalía Total", data: plusTotalArr, borderColor: "green", fill: false, hidden: false },
          { label: "% Plusvalía Real", data: plusRealArr, borderColor: "red", fill: false, hidden: false }
        ]
      },
      options: {
        responsive: true,
        plugins: {
          legend: { position: "bottom" },
          title: { display: true, text: "Seguimiento Mensual " + anio }
        }
      }
    });
  }

// Filtrar métricas con selector
window.filtrarMetricas = function(anio) {
  let selector = document.getElementById("selectorMetricas_" + anio);
  if (!selector || !chartsLineales[anio]) return;
  let opcion = selector.value;
  chartsLineales[anio].data.datasets.forEach(ds => {
    ds.hidden = false;
    if (opcion !== "todas" && ds.label.toLowerCase().indexOf(opcion) === -1) {
      ds.hidden = true;
    }
  });
  chartsLineales[anio].update();
}

// Inicializar tabla
mostrarMensual();
}

// ✅ Nueva función pública para refrescar al entrar en Seguimiento Mensual
window.mostrarSeguimientoMensual = function(anio) {
  // Mostrar controles solo en el apartado mensual
  let controles = document.getElementById("mensualControls_" + anio);
  if (controles) {
    controles.classList.remove("hidden");
  }

  // Limpiar tabla antes de reconstruir
  let cuerpo = document.getElementById("cuerpoMensual_" + anio);
  if (cuerpo) cuerpo.innerHTML = "";

  let contenedor = document.getElementById("contenedorMensual_" + anio);
  if (contenedor && !document.getElementById("cuerpoMensual_" + anio)) {
    let tablaContainer = document.createElement("div");
    tablaContainer.className = "table-container";

    let tabla = document.createElement("table");
    tabla.id = "cuerpoMensual_" + anio;
    tablaContainer.appendChild(tabla);

    contenedor.appendChild(tablaContainer);

    let canvas = document.createElement("canvas");
    canvas.id = "lineChart_" + anio;
    contenedor.appendChild(canvas);
  }

  cargarMensual(anio);
};

// ✅ Nuevo botón para refrescar manualmente la tabla mensual
window.refrescarMensual = function(anio) {
  cargarMensual(anio); // fuerza reconstrucción con datos actualizados
};