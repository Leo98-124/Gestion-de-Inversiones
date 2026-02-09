/* ====== acciones.js ====== */

// Inicializar módulo de Acciones y Dividendos
function cargarAcciones(anio) {
  // Recuperar datos del año desde LocalStorage
  let datos = JSON.parse(localStorage.getItem("portafolio_" + anio)) || [];
  let metas = JSON.parse(localStorage.getItem("metas_" + anio)) || {};

  // Función para dar formato monetario
  function formatoMoneda(valor) {
    let num = parseFloat(valor);
    if (isNaN(num)) return "";
    return "$" + num.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  // Mostrar tabla de activos
  function mostrarTabla() {
    let cuerpo = document.getElementById("cuerpoAcciones_" + anio);
    if (!cuerpo) {
      console.warn("No se encontró cuerpoAcciones_" + anio);
      return;
    }
    cuerpo.innerHTML = "";
    datos.forEach((activo, i) => {
      let fila = "<tr>";
      fila += `<td contenteditable="true" onblur="editarActivo(${anio},${i},'nombre',this.innerText)">${activo.nombre}</td>`;
      fila += `<td contenteditable="true" onblur="editarActivo(${anio},${i},'titulos',this.innerText)">${activo.titulos}</td>`;
      fila += `<td contenteditable="true" onblur="editarActivo(${anio},${i},'costo',this.innerText)">${activo.costo}</td>`;
      let total = 0;
      for (let mes of ["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"]) {
        let val = activo[mes] || "";
        let numVal = parseFloat(val) || 0;
        total += numVal;
        fila += `<td contenteditable="true" onblur="editarActivo(${anio},${i},'${mes}',this.innerText)">${val ? formatoMoneda(val) : ""}</td>`;
      }
      fila += `<td class="no-edit">${formatoMoneda(total)}</td>`;
	  
      let base = (parseFloat(activo.costo) || 0) * (parseInt(activo.titulos) || 0);
	  let rendimiento = base > 0 ? ((total / base) * 100).toFixed(2) + "%" : "0.00%";
	  
      fila += `<td class="no-edit">${rendimiento}</td>`;
      fila += `<td><button onclick="eliminarActivo(${anio},${i})">Eliminar</button></td>`;
      fila += "</tr>";
      cuerpo.innerHTML += fila;
    });
    localStorage.setItem("portafolio_" + anio, JSON.stringify(datos));
    mostrarMetasTabla();
    actualizarSelectMetas();
  }

  // Editar activo
  window.editarActivo = function(anio,i,campo,valor){
    let datos = JSON.parse(localStorage.getItem("portafolio_" + anio)) || [];
    if (!datos[i]) return;
    // Quitar símbolos y comas antes de guardar
    valor = valor.replace(/\$/g, "").replace(/,/g, "").trim();
    datos[i][campo] = valor;
    localStorage.setItem("portafolio_" + anio, JSON.stringify(datos));
    cargarAcciones(anio);
  }

  // Eliminar activo
  window.eliminarActivo = function(anio,i){
    let datos = JSON.parse(localStorage.getItem("portafolio_" + anio)) || [];
    if(confirm("¿Seguro que deseas eliminar este activo?")){
      datos.splice(i,1);
      localStorage.setItem("portafolio_" + anio, JSON.stringify(datos));
      cargarAcciones(anio);
    }
  }

  // Mostrar formulario
  window.mostrarFormulario = function(anio){
    let form = document.getElementById("formulario_" + anio);
    if (form) form.style.display = "block";
  }
  window.ocultarFormulario = function(anio){
    let form = document.getElementById("formulario_" + anio);
    if (form) form.style.display = "none";
  }

  // Agregar activo
  window.agregarActivo = function(anio){
    let nombre = document.getElementById("nombre_" + anio)?.value;
    let titulos = document.getElementById("titulos_" + anio)?.value;
    let costo = document.getElementById("costo_" + anio)?.value;
    let datos = JSON.parse(localStorage.getItem("portafolio_" + anio)) || [];
    if(nombre && titulos && costo){
      datos.push({
        nombre,
        titulos: parseInt(titulos),
        costo: parseFloat(costo),
        ene:"",feb:"",mar:"",abr:"",may:"",jun:"",
        jul:"",ago:"",sep:"",oct:"",nov:"",dic:""
      });
      localStorage.setItem("portafolio_" + anio, JSON.stringify(datos));
      cargarAcciones(anio);
      ocultarFormulario(anio);
    } else {
      alert("Completa todos los campos antes de guardar.");
    }
  }

  // Mostrar metas
  window.mostrarMetas = function(anio){
    let form = document.getElementById("formMetas_" + anio);
    if (form) form.style.display = "block";
  }
  window.ocultarMetas = function(anio){
    let form = document.getElementById("formMetas_" + anio);
    if (form) form.style.display = "none";
  }

  // Guardar meta
  window.guardarMeta = function(anio){
    let activo = document.getElementById("activoMeta_" + anio)?.value;
    let meta = document.getElementById("metaTitulos_" + anio)?.value;
    let metas = JSON.parse(localStorage.getItem("metas_" + anio)) || {};
    if(activo && meta){
      metas[activo] = parseInt(meta);
      localStorage.setItem("metas_" + anio, JSON.stringify(metas));
      cargarAcciones(anio);
      ocultarMetas(anio);
    }
  }

  // Mostrar metas con barras de progreso
  function mostrarMetasTabla(){
    let cont = document.getElementById("metas_" + anio);
    if (!cont) return;
    cont.innerHTML = "";
    let metas = JSON.parse(localStorage.getItem("metas_" + anio)) || {};
    let datos = JSON.parse(localStorage.getItem("portafolio_" + anio)) || [];
    datos.forEach(activo => {
      let meta = metas[activo.nombre] || 0;
      let actual = parseInt(activo.titulos) || 0;
      let porcentaje = meta > 0 ? Math.min((actual/meta*100),100) : 0;
      cont.innerHTML += `
        <div><strong>${activo.nombre}</strong> - Meta: ${meta} títulos</div>
        <div class="barra"><div class="progreso" style="width:${porcentaje}%">${porcentaje.toFixed(1)}%</div></div>
      `;
    });
  }

  // Actualizar select de metas
  function actualizarSelectMetas(){
    let select = document.getElementById("activoMeta_" + anio);
    if (!select) return;
    select.innerHTML = "";
    let datos = JSON.parse(localStorage.getItem("portafolio_" + anio)) || [];
    datos.forEach(activo => {
      select.innerHTML += `<option value="${activo.nombre}">${activo.nombre}</option>`;
    });
  }

  // Inicializar tabla
  mostrarTabla();
}