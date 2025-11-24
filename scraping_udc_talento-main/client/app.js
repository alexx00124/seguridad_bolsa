// const apiBase = "https://scrapingbolsaempleo.onrender.com/api/professions";  // Producción
// const apiRoot = "https://scrapingbolsaempleo.onrender.com"; // Producción

const apiBase = "http://localhost:3000/api/professions";  // Desarrollo
const apiRoot = "http://localhost:3000";  // Desarrollo

// const socket = new WebSocket("wss://scrapingbolsaempleo.onrender.com");  // Producción
const socket = new WebSocket("ws://localhost:3000");  // Desarrollo

let profesionActual = "";
let profesionesCache = [];
let selectedProfessions = new Set(); // Para almacenar profesiones seleccionadas
let isMassScrapingActive = false; // Para controlar el estado del scraping masivo

const $ = id => document.getElementById(id);
const estado = $("estado");
const listaProfesiones = $("profesiones");
const listaResultados = $("resultados");
const listaJobs = $("jobsList");
const listaLiveJobs = $("liveJobsList");
const input = $("busqueda");
const btnBuscar = $("btnBuscar");
const btnMostrar = $("btnMostrar");
const btnScrap = $("btnScrap");

const nuevaProfInput = $("nuevaProf");
const btnCrear = $("btnCrear");
const btnEliminar = $("btnEliminar");
const btnLimpiarLinks = $("btnLimpiarLinks");
const btnVerTrabajos = $("btnVerTrabajos");

// Nuevos elementos para selección masiva
const selectAllCheckbox = $("selectAllProfessions");
const selectedCountSpan = $("selectedCount");
const btnScrapingMasivo = $("btnScrapingMasivo");
const btnClearSelection = $("btnClearSelection");
const massScrapingProgress = $("massScrapingProgress");
const progressText = $("progressText");
const progressBar = $("progressBar");
// const btnVerLive = $("btnVerLive"); // Commented out as this button doesn't exist in HTML

// view switcher: exclusive for regular tabs, toggleable for tabs with data-toggle="toggle"
function switchToExclusive(view){
  document.querySelectorAll('.tab').forEach(t=>t.classList.toggle('active', t.dataset.view===view));
  document.querySelectorAll('.view').forEach(v=>v.classList.toggle('active', v.dataset.view===view));
  updateGridMode();
}

// Función para actualizar la UI de selección
function updateSelectionUI() {
  const selectedCount = selectedProfessions.size;
  const totalCount = profesionesCache.length;
  
  // Actualizar contador
  selectedCountSpan.textContent = `(${selectedCount} seleccionadas)`;
  
  // Actualizar checkbox "Seleccionar todas"
  if (selectedCount === 0) {
    selectAllCheckbox.indeterminate = false;
    selectAllCheckbox.checked = false;
  } else if (selectedCount === totalCount) {
    selectAllCheckbox.indeterminate = false;
    selectAllCheckbox.checked = true;
  } else {
    selectAllCheckbox.indeterminate = true;
    selectAllCheckbox.checked = false;
  }
  
  // Habilitar/deshabilitar botón de scraping masivo
  btnScrapingMasivo.disabled = selectedCount === 0 || isMassScrapingActive;
}

// Función para seleccionar/deseleccionar todas las profesiones
function toggleSelectAll() {
  if (selectedProfessions.size === profesionesCache.length) {
    // Si todas están seleccionadas, deseleccionar todas
    selectedProfessions.clear();
  } else {
    // Si no todas están seleccionadas, seleccionar todas
    selectedProfessions.clear();
    profesionesCache.forEach(prof => selectedProfessions.add(prof));
  }
  
  // Re-renderizar para actualizar checkboxes
  renderProfesiones(profesionesCache);
}

// Función para limpiar selección
function clearSelection() {
  selectedProfessions.clear();
  renderProfesiones(profesionesCache);
}
document.querySelectorAll('.tab').forEach(t=>{
  t.addEventListener('click', ()=> {
    if (t.dataset.toggle === "toggle") {
      // toggleable tab: toggle both tab and its view
      const viewEl = document.querySelector(`#view-${t.dataset.view}`);
      t.classList.toggle('active');
      viewEl.classList.toggle('active');
      updateGridMode();
    } else {
      switchToExclusive(t.dataset.view);
    }
  });
});

// switch helper used by other handlers
function switchTo(view){
  // ensure tab remains active and show view exclusively
  document.querySelectorAll('.tab').forEach(t=>t.classList.toggle('active', t.dataset.view===view));
  document.querySelectorAll('.view').forEach(v=>v.classList.toggle('active', v.dataset.view===view));
  updateGridMode();
}

function updateGridMode(){
  const activeCount = document.querySelectorAll('.view.active').length;
  const grid = document.querySelector('.grid');
  // mantener list-mode siempre mientras exista al menos una vista activa
  if (activeCount >= 1) grid.classList.add('list-mode'); else grid.classList.remove('list-mode');
}

// hook: delegación para clicks en profesiones — selecciona y activa la vista 'busqueda' (toggle) con un solo click
listaProfesiones.addEventListener('click', (e)=>{
  if(e.target && e.target.tagName==='LI' && e.target.classList.contains('selectable')) {
    const nombre = e.target.textContent;
    input.value = nombre;
    profesionActual = nombre;
    listaResultados.innerHTML = `<li>Seleccionado: <strong>${nombre}</strong></li>`;
    // ensure the 'busqueda' tab/view is toggled on (if it was off, turn it on; if on, keep it as-is)
    const tab = document.querySelector('.tab[data-view="busqueda"]');
    const view = document.querySelector('#view-busqueda');
    if (!tab.classList.contains('active')) {
      tab.classList.add('active');
      view.classList.add('active');
      updateGridMode();
    }
  }
});

// ensure initial grid mode set after DOM ready
document.addEventListener("DOMContentLoaded", ()=> setTimeout(updateGridMode,50));

// cargar todas las profesiones
async function cargarProfesiones(silent = false) {
  try {
    const res = await fetch(apiBase);
    const data = await res.json();
    profesionesCache = data.professions || [];
    estado.textContent = `✅ ${profesionesCache.length} profesiones cargadas`;
    if (!silent) renderProfesiones(profesionesCache);
  } catch (e) {
    estado.textContent = "⚠️ Error al cargar profesiones";
    profesionesCache = [];
  }
}

function renderProfesiones(list) {
  listaProfesiones.innerHTML = "";
  if (list.length === 0) {
    listaProfesiones.innerHTML = "<li class='muted'>No hay profesiones</li>";
    return;
  }
  list.forEach(nombre => {
    const li = document.createElement("li");
    li.style.display = "flex";
    li.style.alignItems = "center";
    li.style.gap = "0.5rem";
    li.style.padding = "0.5rem";
    li.style.cursor = "pointer";
    li.classList.add("selectable");
    
    // Checkbox para selección
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.style.margin = "0";
    checkbox.checked = selectedProfessions.has(nombre);
    checkbox.addEventListener("change", (e) => {
      e.stopPropagation();
      if (checkbox.checked) {
        selectedProfessions.add(nombre);
      } else {
        selectedProfessions.delete(nombre);
      }
      updateSelectionUI();
    });
    
    // Texto de la profesión
    const span = document.createElement("span");
    span.textContent = nombre;
    span.style.flex = "1";
    
    li.appendChild(checkbox);
    li.appendChild(span);
    
    // Click en el li selecciona la profesión para búsqueda individual
    li.onclick = (e) => {
      if (e.target === checkbox) return; // No hacer nada si se clickea el checkbox
      input.value = nombre;
      profesionActual = nombre;
      listaResultados.innerHTML = `<li>Seleccionado: <strong>${nombre}</strong></li>`;
    };
    
    listaProfesiones.appendChild(li);
  });
  
  updateSelectionUI();
}

async function buscar() {
  const termino = input.value.trim();
  profesionActual = termino;
  if (!termino) { return alert("⚠️ Ingresa una profesión"); }

  try {
    const res = await fetch(`${apiBase}/search`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ search: termino }),
    });
    const data = await res.json();
    listaResultados.innerHTML = "";
    if (!data.results || data.results.length === 0) {
      listaResultados.innerHTML = "<li class='muted'>No hay coincidencias</li>";
    } else {
      data.results.forEach(nombre => {
        const li = document.createElement("li");
        li.textContent = nombre;
        li.classList.add("selectable");
        li.onclick = () => { input.value = nombre; profesionActual = nombre; listaResultados.innerHTML = `<li>Seleccionado: <strong>${nombre}</strong></li>`; };
        listaResultados.appendChild(li);
      });
    }
  } catch {
    listaResultados.innerHTML = "<li>❌ Error en búsqueda</li>";
  }
}

// Función para iniciar scraping masivo
async function iniciarScrapingMasivo() {
  if (selectedProfessions.size === 0) {
    return alert("⚠️ Selecciona al menos una profesión para el scraping masivo");
  }
  
  if (isMassScrapingActive) {
    return alert("⚠️ Ya hay un scraping masivo en progreso");
  }
  
  const profesionesArray = Array.from(selectedProfessions);
  const totalProfesiones = profesionesArray.length;
  
  // Confirmar acción
  const confirmMessage = `¿Estás seguro de iniciar scraping para ${totalProfesiones} profesiones?\n\nEsto puede tomar varios minutos y generar mucha carga en el servidor.`;
  if (!confirm(confirmMessage)) {
    return;
  }
  
  isMassScrapingActive = true;
  updateSelectionUI();
  
  // Mostrar barra de progreso
  massScrapingProgress.style.display = "block";
  progressText.textContent = `0/${totalProfesiones}`;
  progressBar.style.width = "0%";
  
  estado.textContent = `🚀 Iniciando scraping masivo para ${totalProfesiones} profesiones...`;
  
  let completedCount = 0;
  let errorCount = 0;
  
  // Procesar profesiones secuencialmente para evitar sobrecarga
  for (let i = 0; i < profesionesArray.length; i++) {
    const profession = profesionesArray[i];
    
    try {
      // Actualizar progreso
      progressText.textContent = `${i + 1}/${totalProfesiones} - Procesando: ${profession}`;
      estado.textContent = `🔄 Scraping ${i + 1}/${totalProfesiones}: ${profession}`;
      
      // Enviar mensaje de scraping
      const scrapingRequest = {
        type: 'scraping',
        query: profession,
        loadMore: false
      };
      
      socket.send(JSON.stringify(scrapingRequest));
      
      // Esperar un poco entre cada profesión para no sobrecargar el servidor
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      completedCount++;
      
      // Actualizar barra de progreso
      const progressPercent = ((i + 1) / totalProfesiones) * 100;
      progressBar.style.width = `${progressPercent}%`;
      
    } catch (error) {
      console.error(`Error procesando ${profession}:`, error);
      errorCount++;
    }
  }
  
  // Finalizar
  isMassScrapingActive = false;
  updateSelectionUI();
  
  const successCount = completedCount - errorCount;
  estado.textContent = `✅ Scraping masivo completado: ${successCount} exitosos, ${errorCount} errores`;
  
  // Ocultar barra de progreso después de 3 segundos
  setTimeout(() => {
    massScrapingProgress.style.display = "none";
  }, 3000);
}

// iniciar scraping (validación local)
function iniciarScraping() {
  const termino = profesionActual || input.value.trim();
  if (!termino) return alert("⚠️ Busca primero una profesión válida");
  const match = profesionesCache.find(p => p.toLowerCase() === termino.toLowerCase());
  if (!match) {
    return alert("❌ La profesión no existe en la lista. Usa 'Mostrar profesiones' para ver las válidas.");
  }
  socket.send(JSON.stringify({
    type: "scraping",
    query: match,
    loadMore: false
  }));
}

// crear nueva profesión (POST /api/professions)
async function crearProf() {
  const name = nuevaProfInput.value.trim();
  if (!name) return alert("⚠️ Ingresa el nombre de la profesión a crear");
  try {
    const res = await fetch(apiBase, {
      method: "POST",
      headers: {"Content-Type":"application/json"},
      body: JSON.stringify({ name })
    });
    const data = await res.json();
    if (res.ok) {
      estado.textContent = `✅ Creada: ${data.created.name}`;
      nuevaProfInput.value = "";
      await cargarProfesiones(true);
      renderProfesiones(profesionesCache);
    } else {
      estado.textContent = `❌ Error: ${data.message || JSON.stringify(data)}`;
    }
  } catch (e) {
    estado.textContent = "❌ Error al crear profesión";
  }
}

// eliminar profesión por nombre (DELETE /api/professions/:name)
async function eliminarProf() {
  const name = (nuevaProfInput.value || input.value || profesionActual).trim();
  if (!name) return alert("⚠️ Indica la profesión a eliminar (puede usar el campo de arriba o la búsqueda)");
  if (!confirm(`Eliminar profesión '${name}'?`)) return;
  try {
    const res = await fetch(`${apiBase}/${encodeURIComponent(name)}`, { method: "DELETE" });
    const data = await res.json();
    if (res.ok) {
      estado.textContent = `✅ Eliminada: ${data.deleted.name}`;
      nuevaProfInput.value = "";
      profesionActual = "";
      await cargarProfesiones(true);
      renderProfesiones(profesionesCache);
    } else {
      estado.textContent = `❌ Error: ${data.message || JSON.stringify(data)}`;
    }
  } catch (e) {
    estado.textContent = "❌ Error al eliminar profesión";
  }
}

// borrar todos los scraped-links (DELETE /api/scraped-links)
async function limpiarScrapedLinks() {
  if (!confirm("Borrar todos los scraped-links? Esta acción no se puede deshacer.")) return;
  try {
    const res = await fetch(`${apiRoot}/api/scraped-links`, { method: "DELETE" });
    const data = await res.json();
    if (res.ok) {
      estado.textContent = `✅ Scraped-links eliminados: ${data.cleared}`;
    } else {
      estado.textContent = `❌ Error: ${data.message || JSON.stringify(data)}`;
    }
  } catch (e) {
    estado.textContent = "❌ Error al limpiar scraped-links";
  }
}

async function fetchJobsFor(prof) {
  const name = (prof || profesionActual || input.value).trim();
  if (!name) return alert("⚠️ Indica la profesión para ver trabajos");
  estado.textContent = `⏳ Cargando trabajos para '${name}'...`;
  try {
    const res = await fetch(`${apiRoot}/api/jobs/${encodeURIComponent(name.replace(/\s+/g,'_'))}`);
    const data = await res.json();
    listaJobs.innerHTML = "";
    if (!data.jobs || data.jobs.length === 0) {
      listaJobs.innerHTML = "<li class='muted'>No hay trabajos en la colección</li>";
    } else {
      data.jobs.forEach(j => {
        const li = document.createElement("li");
        li.innerHTML = `<strong>${j.title}</strong> — ${j.company} <div style="font-size:0.85rem;color:var(--muted)">${j.location || ''}</div>`;
        li.style.display = "flex";
        li.style.justifyContent = "space-between";
        const right = document.createElement("div");
        const btnDel = document.createElement("button");
        btnDel.className = "btn small";
        btnDel.textContent = "Eliminar";
        btnDel.onclick = () => deleteJob(name, j._id);
        right.appendChild(btnDel);
        if (j.url) {
          const btnView = document.createElement("button");
          btnView.className = "btn ghost small";
          btnView.textContent = "Ver oferta";
          btnView.onclick = () => window.open(j.url, "_blank");
          right.appendChild(btnView);
        }
        li.appendChild(right);
        listaJobs.appendChild(li);
      });
    }
    estado.textContent = `✅ Trabajos cargados para '${name}'`;
  } catch (e) {
    estado.textContent = "❌ Error al cargar trabajos";
  }
}

async function deleteJob(prof, id) {
  if (!confirm("Eliminar trabajo seleccionado?")) return;
  try {
    const res = await fetch(`${apiRoot}/api/jobs/${encodeURIComponent(prof.replace(/\s+/g,'_'))}/${encodeURIComponent(id)}`, { method: "DELETE" });
    const data = await res.json();
    if (res.ok && data.deleted) {
      estado.textContent = "✅ Trabajo eliminado";
      fetchJobsFor(prof);
    } else {
      estado.textContent = `❌ Error al eliminar: ${data.message || JSON.stringify(data)}`;
    }
  } catch (e) {
    estado.textContent = "❌ Error en petición de eliminación";
  }
}

async function fetchLiveJobs(prof) {
  const name = (prof || profesionActual || input.value).trim();
  if (!name) return alert("⚠️ Indica la profesión para ver live jobs");
  estado.textContent = `⏳ Cargando live jobs para '${name}'...`;
  try {
    const res = await fetch(`${apiRoot}/api/jobs/live/${encodeURIComponent(name.replace(/\s+/g,'_'))}`);
    const data = await res.json();
    listaLiveJobs.innerHTML = "";
    if (!data.liveJobs || data.liveJobs.length === 0) {
      listaLiveJobs.innerHTML = "<li class='muted'>No hay live jobs</li>";
    } else {
      data.liveJobs.forEach(j => {
        const li = document.createElement("li");
        li.innerHTML = `<div style="flex:1"><strong>${j.title}</strong> — ${j.company || ''} <div style="font-size:0.85rem;color:var(--muted)">${j.location || ''}</div></div>`;
        const right = document.createElement("div");
        if (j.url) {
          const btnView = document.createElement("button");
          btnView.className = "btn ghost small";
          btnView.textContent = "Ver oferta";
          btnView.onclick = () => window.open(j.url, "_blank");
          right.appendChild(btnView);
        }
        li.appendChild(right);
        listaLiveJobs.appendChild(li);
      });
    }
    estado.textContent = `✅ Live jobs cargados para '${name}'`;
  } catch {
    estado.textContent = "❌ Error al cargar live jobs";
  }
}

/* WebSocket events */
socket.onmessage = (event) => {
  const msg = JSON.parse(event.data);
  switch (msg.type) {
    case "scraping_started":
      estado.textContent = `🚀 ${msg.message}`;
      break;
    case "job_data":
      // Añadir trabajo en vivo a la lista (activado por WS cuando se envía {type:"scraping", query:...})
      if (msg.data && msg.data.title) {
        const li = document.createElement("li");
        li.innerHTML = `<div style="flex:1"><strong>${msg.data.title}</strong> — ${msg.data.company || ''} <div style="font-size:0.85rem;color:var(--muted)">${msg.data.location || ''}</div></div>`;
        const right = document.createElement("div");
        if (msg.data.url) {
          const btnView = document.createElement("button");
          btnView.className = "btn ghost small";
          btnView.textContent = "Ver oferta";
          btnView.onclick = () => window.open(msg.data.url, "_blank");
          right.appendChild(btnView);
        }
        li.appendChild(right);
        listaLiveJobs.prepend(li);
        estado.textContent = `⚡ Nuevo job: ${msg.data.title}`;
      }
      break;
    case "job_inserted":
      // confirmación opcional de guardado en DB
      console.log("Guardado en SQLite:", msg.data && msg.data.id);
      break;
    case "error":
      estado.textContent = `❌ ${msg.message}`;
      break;
    default:
      console.warn("Mensaje desconocido", msg);
  }
};

socket.onopen = () => {
  console.log("📡 WebSocket conectado");
  cargarProfesiones(true);
  estado.textContent = "✅ Conectado. Profesiones cargadas en background";
};

socket.onerror = () => {
  estado.textContent = "❌ Error de conexión con WebSocket";
};

/* UI bindings */
btnBuscar.addEventListener("click", buscar);
btnMostrar.addEventListener("click", () => renderProfesiones(profesionesCache));
btnScrap.addEventListener("click", iniciarScraping);

// nuevos bindings
btnCrear.addEventListener("click", crearProf);
btnEliminar.addEventListener("click", eliminarProf);
btnLimpiarLinks.addEventListener("click", limpiarScrapedLinks);
btnVerTrabajos.addEventListener("click", () => fetchJobsFor());

// Event listeners para selección masiva
selectAllCheckbox.addEventListener("change", toggleSelectAll);
btnScrapingMasivo.addEventListener("click", iniciarScrapingMasivo);
btnClearSelection.addEventListener("click", clearSelection);
// btnVerLive.addEventListener("click", () => fetchLiveJobs()); // Commented out as button doesn't exist

document.addEventListener("DOMContentLoaded", () => {
  if (profesionesCache.length === 0) cargarProfesiones(true);
});