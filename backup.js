/* ====== backup.js ====== */

// Exportar datos de un año a JSON
function exportarPortafolio(anio) {
  let datos = {
    portafolio: JSON.parse(localStorage.getItem("portafolio_" + anio)) || [],
    metas: JSON.parse(localStorage.getItem("metas_" + anio)) || {},
    mensual: JSON.parse(localStorage.getItem("mensual_" + anio)) || []
  };

  try {
    // Crear archivo JSON
    let blob = new Blob([JSON.stringify(datos, null, 2)], { type: "application/json" });
    let url = URL.createObjectURL(blob);
    let a = document.createElement("a");
    a.href = url;
    a.download = `portafolio_${anio}.json`;
    a.click();
    URL.revokeObjectURL(url);

    alert("Datos exportados correctamente para el año " + anio);
  } catch (error) {
    alert("Error al exportar los datos: " + error.message);
  }
}

// Importar datos desde un archivo JSON
function importarPortafolio(anio, file) {
  if (!file) {
    alert("No se seleccionó ningún archivo para importar.");
    return;
  }

  let reader = new FileReader();
  reader.onload = function(e) {
    try {
      let datos = JSON.parse(e.target.result);

      // Validar estructura mínima
      if (!("portafolio" in datos) || !("metas" in datos) || !("mensual" in datos)) {
        throw new Error("Estructura inválida en el archivo JSON.");
      }

      // Guardar datos en LocalStorage
      localStorage.setItem("portafolio_" + anio, JSON.stringify(datos.portafolio || []));
      localStorage.setItem("metas_" + anio, JSON.stringify(datos.metas || {}));
      localStorage.setItem("mensual_" + anio, JSON.stringify(datos.mensual || []));

      // Refrescar la vista del portafolio
      if (typeof cargarPortafolio === "function") {
        cargarPortafolio(anio);
      }
      alert("Datos importados correctamente para el año " + anio);
    } catch (error) {
      alert("Error al importar el archivo: " + error.message);
    }
  };
  reader.readAsText(file);
}