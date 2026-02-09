// Mostrar login al iniciar
window.onload = function() {
  mostrarLogin();
};

// Mostrar login
function mostrarLogin() {
  document.getElementById("loginBox").classList.remove("hidden");
  document.getElementById("registerBox").classList.add("hidden");
}

// Mostrar registro
function mostrarRegistro() {
  document.getElementById("loginBox").classList.add("hidden");
  document.getElementById("registerBox").classList.remove("hidden");
}

// Guardar usuario en LocalStorage
function registrar() {
  let user = document.getElementById("regUser").value.trim();
  let pass = document.getElementById("regPass").value.trim();

  if(user && pass) {
    localStorage.setItem("usuario", user);
    localStorage.setItem("contraseña", pass);
    alert("Cuenta creada correctamente");
    mostrarLogin();
  } else {
    alert("Completa todos los campos");
  }
}

// Validar login
function login() {
  let user = document.getElementById("loginUser").value.trim();
  let pass = document.getElementById("loginPass").value.trim();

  let savedUser = localStorage.getItem("usuario");
  let savedPass = localStorage.getItem("contraseña");

  if(user === savedUser && pass === savedPass) {
    // ✅ Ajuste: redirigir al dashboard (home.html)
    window.location.href = "home.html";
  } else {
    // ✅ Mostrar advertencia flotante en el centro
    mostrarMensaje("Usuario o contraseña incorrectos", "error");
  }
}

// Función para mostrar mensajes flotantes en el centro
function mostrarMensaje(texto, tipo) {
  let msgDiv = document.createElement("div");
  msgDiv.innerText = texto;
  msgDiv.style.position = "fixed";
  msgDiv.style.top = "50%";
  msgDiv.style.left = "50%";
  msgDiv.style.transform = "translate(-50%, -50%)";
  msgDiv.style.padding = "15px 30px";
  msgDiv.style.borderRadius = "8px";
  msgDiv.style.color = "white";
  msgDiv.style.fontFamily = "Arial, sans-serif";
  msgDiv.style.zIndex = "9999";
  msgDiv.style.boxShadow = "0 4px 10px rgba(0,0,0,0.3)";
  msgDiv.style.textAlign = "center";

  if(tipo === "success") {
    msgDiv.style.background = "#2ecc71"; // verde éxito
  } else {
    msgDiv.style.background = "#e74c3c"; // rojo error
  }

  document.body.appendChild(msgDiv);

  setTimeout(() => {
    msgDiv.remove();
  }, 2000);
}