// ==========================================
// 1. REFERENCIAS AL DOM
// ==========================================

// Referencias a los elementos principales de la interfaz
const $noticias = document.getElementById("noticias");
const $estado = document.getElementById("estado");
const $actualizar = document.getElementById("actualizar");

// ==========================================
// 2. CONFIGURACIÓN DE LA API
// ==========================================

const URL_API = "https://api.spaceflightnewsapi.net/v4/articles/?limit=10";

// ==========================================
// 3. PETICIONES A LA API
// ==========================================

// Solicita y procesa las noticias de la API
async function cargarNoticias() {
  $estado.textContent = "Cargando noticias...";
  $actualizar.disabled = true;
  $actualizar.textContent = "Actualizando...";

  try {
    const respuesta = await fetch(URL_API);

    // Comprueba que la respuesta HTTP sea exitosa
    if (!respuesta.ok) {
      throw new Error("Error HTTP: " + respuesta.status);
    }

    const datos = await respuesta.json();

    const noticias = datos.results;

    // Comprueba que los datos tengan la estructura esperada
    if (!Array.isArray(noticias)) {
      throw new Error("Formato de noticias incorrecto");
    }

    // Elimina los artículos anteriores
    $noticias.replaceChildren();

    // Comprueba si existen noticias disponibles
    if (noticias.length === 0) {
      $estado.textContent = "No hay noticias disponibles.";
      return;
    }

    // Genera los artículos dinámicamente
    noticias.forEach(function (noticia) {
      const articulo = crearNoticia(noticia);
      $noticias.appendChild(articulo);
    });

    const ultimaActualizacion = new Date();

    const hora = ultimaActualizacion.toLocaleTimeString("es-MX", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: "America/Mexico_City",
    });

    // Informa la cantidad de noticias y la hora de consulta
    $estado.textContent =
      noticias.length + " noticias disponibles · Última actualización: " + hora;
  } catch (error) {
    console.error(error);

    $estado.textContent =
      "No fue posible cargar las noticias. Inténtalo nuevamente.";
  } finally {
    // Restablece el estado original del botón
    $actualizar.disabled = false;
    $actualizar.textContent = "Actualizar noticias";
  }
}

// ==========================================
// 4. GENERACIÓN DINÁMICA DE CONTENIDO
// ==========================================

// Transforma un objeto de datos en un artículo HTML
function crearNoticia(noticia) {
  // Contenedor principal
  const articulo = document.createElement("article");
  articulo.classList.add("noticia");

  // Fotografía
  const imagen = document.createElement("img");

  imagen.alt = "Imagen asociada a la noticia";

  // Controla fotografías que no pueden cargarse
  imagen.addEventListener("error", function () {
    const alternativa = document.createElement("div");

    alternativa.classList.add("imagen-no-disponible");
    alternativa.textContent = "Imagen no disponible";

    imagen.replaceWith(alternativa);
  });

  imagen.src = noticia.image_url || "";
  articulo.appendChild(imagen);

  // Contenedor interior
  const contenido = document.createElement("div");
  contenido.classList.add("contenido-noticia");
  articulo.appendChild(contenido);

  // Fuente periodística
  const fuente = document.createElement("p");
  fuente.classList.add("fuente");
  fuente.textContent = noticia.news_site;
  contenido.appendChild(fuente);

  // Titular con enlace a la noticia original
  const titulo = document.createElement("h3");
  const enlace = document.createElement("a");

  enlace.textContent = noticia.title;
  enlace.href = noticia.url;
  enlace.target = "_blank";
  enlace.rel = "noopener noreferrer";

  titulo.appendChild(enlace);
  contenido.appendChild(titulo);

  //Descripción de la noticia
  const descripcion = document.createElement("p");
  descripcion.classList.add("descripcion");
  descripcion.textContent = noticia.summary;
  contenido.appendChild(descripcion);

  // Convierte la fecha recibida de la API
  const fechaPublicacion = new Date(noticia.published_at);

  // Crea el elemento HTML para la fecha
  const fecha = document.createElement("time");

  fecha.dateTime = noticia.published_at;

  fecha.textContent = fechaPublicacion.toLocaleDateString("es-MX", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "America/Mexico_City",
  });

  contenido.appendChild(fecha);

  return articulo;
}

// ==========================================
// 5. EVENTOS E INICIALIZACIÓN
// ==========================================

// Actualiza las noticias al presionar el botón
$actualizar.addEventListener("click", function () {
  cargarNoticias();
});

// Ejecuta la primera consulta al cargar la página
cargarNoticias();
