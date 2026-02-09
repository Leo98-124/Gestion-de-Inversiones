/* ====== portafolio.js ====== */

function cargarPortafolioInvertido(anio) {
  let datos = JSON.parse(localStorage.getItem("portafolio_" + anio)) || [];
  let chartPastel;

  // Mostrar tabla de invertido
  function mostrarInvertido() {
    let cuerpoInv = document.getElementById("cuerpoInvertido_" + anio);
    if (!cuerpoInv) {
      console.warn("No se encontró cuerpoInvertido_" + anio);
      return;
    }
    cuerpoInv.innerHTML = "";
    let total = 0;
    let labels = [];
    let valores = [];

    datos.forEach(activo => {
      let titulos = parseFloat(activo.titulos) || 0;
      let costo = parseFloat(activo.costo) || 0;
      let invertido = titulos * costo;
      total += invertido;

      labels.push(activo.nombre);
      valores.push(invertido);

      cuerpoInv.innerHTML += `
        <tr>
          <td>${activo.nombre}</td>
          <td>${invertido ? "$" + invertido.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "$0.00"}</td>
        </tr>
      `;
    });

    let totalCell = document.getElementById("totalInvertido_" + anio);
    if (totalCell) totalCell.innerText = "$" + total.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

    actualizarGrafica(labels, valores);
  }

  // Actualizar gráfica pastel
  function actualizarGrafica(labels, valores) {
    let canvas = document.getElementById("graficoPastel_" + anio);
    if (!canvas) {
      console.warn("No se encontró graficoPastel_" + anio);
      return;
    }
    let ctx = canvas.getContext("2d");
    if (chartPastel) chartPastel.destroy();

    chartPastel = new Chart(ctx, {
      type: "pie",
      data: {
        labels: labels,
        datasets: [{
          data: valores,
          backgroundColor: [
            "#4caf50","#2196f3","#ff9800","#9c27b0","#f44336",
            "#00bcd4","#8bc34a","#ffc107","#795548","#607d8b","#e91e63"
          ]
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: { position: "right" },
          title: { display: true, text: "Distribución del Portafolio " + anio },
          tooltip: {
            callbacks: {
              label: function(context) {
                let total = context.dataset.data.reduce((a, b) => a + b, 0);
                let valor = context.raw;
                let porcentaje = ((valor / total) * 100).toFixed(2);
                return `${context.label}: $${valor.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} (${porcentaje}%)`;
              }
            }
          },
          datalabels: {
            formatter: (value, ctx) => {
              let total = ctx.chart.data.datasets[0].data.reduce((a, b) => a + b, 0);
              let porcentaje = ((value / total) * 100).toFixed(1);
              return porcentaje + "%";
            },
            color: "#000",
            font: { weight: "bold", size: 14 }
          }
        }
      },
      plugins: [ChartDataLabels]
    });
  }

  // Inicializar tabla y gráfica
  mostrarInvertido();
  
  // ✅ Ajuste: refrescar tabla mensual automáticamente al entrar al portafolio
  mostrarSeguimientoMensual(anio);
}