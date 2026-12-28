/* Bahía Radio Online — Static Live Radio Player & Smart App Link Controller */

const STATION = {
  name: "Bahía Radio Online",
  slogan: "Siempre contigo",
  nowPlayingApi: "https://services.forcelatinradio.com/api/radios/bahia-radio-online/sonando",
  requestUrl: "https://services.forcelatinradio.com/pedir/bahia-radio-online/",
  publicPageUrl: "https://services.forcelatinradio.com/radio/bahia-radio-online",
  whatsappBase: "https://wa.me/593998849339",
  facebookUrl: "https://www.facebook.com/share/1CArSK2yKb/",
  githubReleaseApi: "https://api.github.com/repos/bahiaradio-online/bahia-radio-online/releases/latest",
  githubReleasesUrl: "https://github.com/bahiaradio-online/bahia-radio-online/releases/latest",
  smartLiveUrl: "https://bahiaradio-online.github.io/envivo/?v=210",
  packageName: "com.bahiaradio.online",
};

const STREAM_SOURCES = [
  {
    id: "direct",
    label: "Directo HD",
    url: "https://services.forcelatinradio.com:9532/live",
    isHls: false,
  },
  {
    id: "hls",
    label: "HLS Adaptativo",
    url: "https://services.forcelatinradio.com/hls/bahia-radio-online/live.m3u8",
    isHls: true,
  },
  {
    id: "https",
    label: "HTTPS 443",
    url: "https://services.forcelatinradio.com/escuchar/bahia-radio-online/live",
    isHls: false,
  },
];

const assets = new URL(".", document.currentScript.src).href;
const icon = name => `<svg class="icon" aria-hidden="true"><use href="${assets}icons.svg#${name}"/></svg>`;
const requestPage = document.body.dataset.route === "pedir";

const covers = ["pacifico", "cover2", "cover3", "gear3", "cover1", "cover0"];
const coverLabels = ["Pacífico", "Marea", "Velocidad", "Concierto", "Eclipse", "Frecuencia"];
const catalogUrl = query => STATION.requestUrl + (query ? "?busca=" + encodeURIComponent(query) : "");

// Parametric scallop matching the 12-sided expressive cover mask on Android.
const cookie = Array.from({length: 288}, (_, i) => {
  const t = Math.PI * i / 144;
  const r = 48.45 + 1.55 * Math.cos(12 * t);
  return (50 + r * Math.cos(t)).toFixed(2) + "% " + (50 + r * Math.sin(t)).toFixed(2) + "%";
});
document.body.style.setProperty("--cookie", "polygon(" + cookie.join(",") + ")");


document.body.insertAdjacentHTML("afterbegin", `
  <a class="skip" href="#radio">Ir al reproductor</a>
  <div id="live-announcer" class="sr" aria-live="polite"></div>
  <header class="shell">
    <a class="brand" href="#radio"><img src="${assets}bahia-logo.svg?v=210" alt="">Bahía Radio</a>
    <nav aria-label="Secciones">
      <a href="#radio" aria-current="page">${icon("radio")} En vivo</a>
      <button data-panel="history">${icon("history")} Explorar</button>
      <button class="add" data-panel="quick" aria-label="Acciones rápidas">${icon("plus")}</button>
      <button data-panel="favorites">${icon("list-music")} Biblioteca</button>
      <button data-panel="home">${icon("settings-2")} Mi Bahía</button>
    </nav>
    <div class="tools">
      <md-filled-tonal-icon-button class="round" id="theme" aria-label="Cambiar tema">${icon("moon")}</md-filled-tonal-icon-button>
      <a class="primary" id="apk-download-top" aria-label="Descargar app Android" href="${STATION.githubReleasesUrl}">${icon("download")} <span>Descargar app</span></a>
    </div>
  </header>
  <main>
    <section id="radio" aria-label="Reproductor en vivo">
      <div class="stage">
        <div class="dots" aria-hidden="true">${covers.map(() => "<i></i>").join("")}</div>
        <md-filled-tonal-icon-button class="step round" id="previous-art" aria-label="Portada anterior">${icon("arrow-left")}</md-filled-tonal-icon-button>
        <div class="deck" role="group" aria-label="Portadas de la radio">
          ${covers.map((name, i) => `<button class="cover" data-art="${i}" aria-label="Portada">
            <img draggable="false" src="${assets}${name}.webp" alt="">
            ${i === 3 ? '<img id="artwork-img" hidden alt="">' : ""}
            <span class="expand">${icon("maximize-2")}</span>
          </button>`).join("")}
        </div>
        <md-filled-tonal-icon-button class="step round" id="next-art" aria-label="Portada siguiente">${icon("arrow-right")}</md-filled-tonal-icon-button>
      </div>
      <div class="player">
        <div class="line">
          <span class="live">${icon("radio")}<span id="live-chip-text">En vivo</span></span>
          <details id="quality">
            <summary><span id="source">Directo HD</span>${icon("chevron-down")}</summary>
            <div class="sources">
              <div role="radiogroup" aria-label="Señal">
                ${STREAM_SOURCES.map((s, i) => `<button role="radio" data-channel="${s.id}">
                  <span>${s.label}<small>${["Señal principal", "Para redes móviles", "Conexión alternativa"][i]}</small></span>${icon("check")}
                </button>`).join("")}
              </div>
              <button id="reconnect-btn">${icon("rotate-cw")} Reconectar</button>
            </div>
          </details>
        </div>
        <div id="dj-banner" hidden>En cabina · <span id="dj-name"></span></div>
        <div class="song">
          <h1 id="track-title">Bahía Radio Online</h1>
          <p id="track-artist">Siempre contigo</p>
        </div>
        <div id="waveform-bars" aria-hidden="true"></div>
        <div class="times" hidden><span id="time-elapsed"></span><span id="time-duration"></span></div>
        <div class="controls" role="group" aria-label="Controles de reproducción">
          <md-filled-tonal-icon-button class="round" id="share-btn" aria-label="Compartir Bahía Radio en vivo" title="Compartir">${icon("share-2")}</md-filled-tonal-icon-button>
          <md-filled-tonal-icon-button class="round heart" id="save" toggle aria-label="Guardar en favoritas">${icon("heart")}</md-filled-tonal-icon-button>
          <md-filled-button id="play-btn" aria-label="Reproducir"><span id="play-icon"></span></md-filled-button>
          <md-filled-tonal-icon-button class="round" id="timer-btn" data-panel="timer" aria-label="Temporizador de apagado" title="Temporizador">${icon("timer")}</md-filled-tonal-icon-button>
          <div class="volume">
            <md-filled-tonal-icon-button class="round" id="mute-btn" aria-label="Silenciar"><span id="mute-icon"></span></md-filled-tonal-icon-button>
            <div class="slider"><input id="volume-slider" type="range" aria-label="Volumen" min="0" max="1" step=".01" value=".9"></div>
          </div>
        </div>
        <button id="timer-state" data-panel="timer" hidden></button>
        <p id="status-line" role="status"></p>
        <div id="next-up" hidden>${icon("list-music")} <b>Después</b><span id="next-up-text"></span></div>
      </div>
    </section>
    <div class="actions shell">
      <button class="feature" data-panel="request">
        <md-ripple></md-ripple><span>${icon("music-2")}</span>${icon("arrow-up-right")}<strong>Pide tu canción</strong>
      </button>
      <a class="feature" id="whatsapp-btn" href="${STATION.whatsappBase}" target="_blank" rel="noopener">
        <md-ripple></md-ripple><span>${icon("mic")}</span>${icon("arrow-up-right")}<strong>Envía un saludo</strong>
      </a>
      <button class="feature" data-panel="schedule">
        <md-ripple></md-ripple><span>${icon("calendar-days")}</span>${icon("arrow-up-right")}<strong>Programación</strong>
      </button>
    </div>
    <a id="open-app-btn" class="primary" hidden>Abrir en la app</a>
  </main>
  <footer class="shell">
    <span>© Bahía Radio Online</span>
    <a href="${STATION.publicPageUrl}" target="_blank" rel="noopener">Emisora</a>
    <a href="${STATION.facebookUrl}" target="_blank" rel="noopener">Facebook</a>
    <a href="https://github.com/bahiaradio-online/bahia-radio-online">GitHub</a>
    <a href="${STATION.githubReleasesUrl}" id="apk-version-badge">Versiones APK</a>
  </footer>
  <dialog aria-labelledby="panel-title">
    <button class="round close" aria-label="Cerrar">${icon("x")}</button>
    <h2 id="panel-title"></h2>
    <div id="explore-tabs" class="segments" role="group" aria-label="Explorar">
      <button data-panel="history">Historial</button>
      <button data-panel="artists">Artistas</button>
      <button data-panel="schedule">Agenda</button>
    </div>
    <div id="library-tabs" class="segments" role="group" aria-label="Biblioteca">
      <button data-panel="favorites">Favoritas</button>
      <button data-panel="heard">Escuchadas</button>
    </div>
    <section id="quick" class="stations">
      <button data-panel="request">${icon("music-2")}Pedir canción</button>
      <a id="quick-greeting" target="_blank" rel="noopener">${icon("mic")}Enviar un saludo</a>
      <button id="quick-share">${icon("share-2")}Compartir la radio</button>
    </section>
    <section id="home">
      <h3>Portada del reproductor</h3>
      <div class="sleeves">${covers.map((name, i) => `<button data-cover="${i}" aria-label="${coverLabels[i]}">
        <img src="${assets}${name}.webp" alt=""><span>${icon("check")}</span></button>`).join("")}</div>
      <div class="stations">
        <button id="home-theme"></button>
        <button data-panel="timer">${icon("timer")}Temporizador</button>
        <button data-panel="favorites">${icon("heart")}Favoritas <b id="total-favorites"></b></button>
        <button data-panel="schedule">${icon("calendar-days")}Programación</button>
      </div>
      <p>Tus favoritas y preferencias se guardan en este navegador.</p>
    </section>
    <section id="library">
      <label class="query">${icon("search")}<input id="filter" type="search" aria-label="Filtrar canciones" placeholder="Buscar canción o artista"></label>
      <div id="tracks"></div>
      <div class="mini"><button class="mini-play" aria-label="Reproducir"></button><span></span></div>
    </section>
    <section id="request" hidden>
      <img class="poster" src="${assets}gear0.webp" alt="">
      <form action="${STATION.requestUrl}" target="_blank" rel="noopener">
        <label class="query">${icon("search")}<input name="busca" type="search" aria-label="Título o artista" placeholder="Título o artista"></label>
        <button class="primary">Buscar en el catálogo ${icon("arrow-up-right")}</button>
      </form>
      <a id="request-app" hidden>Abrir en la app</a>
    </section>
    <section id="schedule" hidden>
      <img class="poster" src="${assets}gear2.webp" alt="">
      <p id="schedule-now"></p>
      <a class="primary" href="${STATION.publicPageUrl}/programacion" target="_blank" rel="noopener">Ver agenda semanal ${icon("arrow-up-right")}</a>
    </section>
    <section id="timer" hidden>
      <p>Pausar la radio dentro de</p>
      <div class="presets">${[15,30,45,60].map(n => `<button data-minutes="${n}">${n}<small>min</small></button>`).join("")}</div>
      <button class="primary" id="cancel-timer" hidden>Cancelar temporizador</button>
    </section>
  </dialog>
  <div role="status" id="share-toast"></div>
`);

let chosen = 0;
try {
  const stored = Number(localStorage.getItem("bahia-cover"));
  if (covers[stored]) chosen = stored;
} catch {}

function selectCover(index) {
  chosen = (index + covers.length) % covers.length;
  document.querySelectorAll(".cover").forEach((button, i) => {
    const slot = (i - chosen + covers.length) % covers.length;
    button.dataset.slot = slot;
    button.setAttribute("aria-description", `Portada ${coverLabels[i]}, ${i + 1} de ${covers.length}`);
    button.inert = slot !== 0;
    document.querySelectorAll(".dots i")[i].classList.toggle("selected", slot === 0);
    if (slot === 0) {
      const image = button.querySelector("img");
      const tint = () => { if (chosen === i) window.bahiaPalette?.(image); };
      if (image.complete) tint(); else image.onload = tint;
    }
    const expanded = slot === 0 && document.body.classList.contains("focus");
    button.setAttribute("aria-label", expanded ? "Minimizar reproductor" : slot === 0 ? "Ampliar reproductor" : "Portada " + coverLabels[i]);
    button.querySelector(".expand").innerHTML = icon(expanded ? "minimize-2" : "maximize-2");
  });
  try { localStorage.setItem("bahia-cover", chosen); } catch {}
}

function setupDeck() {
  const deck = document.querySelector(".deck");
  selectCover(chosen);
  $("previous-art").onclick = () => selectCover(chosen - 1);
  $("next-art").onclick = () => selectCover(chosen + 1);
  let start = null;
  let dragged = false;
  deck.onpointerdown = e => { start = e.clientX; dragged = false; };
  deck.onpointercancel = () => { start = null; };
  deck.onpointerup = e => {
    if (start !== null && Math.abs(e.clientX - start) > 34) {
      dragged = true;
      selectCover(chosen + (e.clientX < start ? 1 : -1));
    }
    start = null;
  };
  deck.onclick = event => {
    if (dragged && event.detail) {
      dragged = false;
      return;
    }
    const card = event.target.closest(".cover");
    if (!card) return;
    const index = Number(card.dataset.art);
    if (index !== chosen) return selectCover(index);
    document.body.classList.toggle("focus");
    selectCover(chosen);
    window.scrollTo(0, 0);
  };
  deck.onkeydown = event => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      selectCover(chosen + (event.key === "ArrowLeft" ? -1 : 1));
      deck.children[chosen].focus();
    }
  };
}

let timerEnd = 0;
let timerId;
function setTimer(minutes) {
  clearTimeout(timerId);
  timerEnd = minutes ? Date.now() + minutes * 60000 : 0;
  if (minutes) timerId = setTimeout(checkTimer, minutes * 60000);
  $("timer-state").hidden = !minutes;
  $("cancel-timer").hidden = !minutes;
  $("timer-btn").classList.toggle("active", Boolean(minutes));
  $("timer-btn").setAttribute("aria-label", minutes ? "Temporizador de apagado activo" : "Temporizador de apagado");
  checkTimer();
  if (dialog.dataset.panel === "timer") dialog.close();
}
function checkTimer() {
  if (!timerEnd) return;
  const left = Math.ceil((timerEnd - Date.now()) / 1000);
  if (left > 0) {
    $("timer-state").textContent = "Pausa en " + formatClock(left);
  } else {
    stopStream();
    setTimer(0);
    setStatus("El temporizador ha pausado la radio.");
  }
}

function readList(name) {
  try {
    const entries = JSON.parse(localStorage.getItem(name));
    if (Array.isArray(entries)) return entries.filter(t => t?.title && t.artist);
  } catch {}
  return [];
}

const lists = { history: readList("history"), favorites: readList("favorites"), heard: [] };
const dialog = document.querySelector("dialog");
const sources = document.querySelector("details");
const matches = (a, b) => a?.title === b.title && a.artist === b.artist;

function updateList(name, track, remove = false) {
  const entries = lists[name].filter(t => !matches(t, track));
  if (!remove) entries.unshift({ title: track.title, artist: track.artist, artworkUrl: track.artworkUrl });
  lists[name] = name === "favorites" ? entries : entries.slice(0, 50);
  if (name === "heard") return;
  try {
    localStorage.setItem(name, JSON.stringify(lists[name]));
  } catch {}
}

function setHeart(button, track) {
  const saved = lists.favorites.some(t => matches(t, track));
  if (button.id === "save") button.selected = saved;
  else button.setAttribute("aria-pressed", saved);
  const song = track.title && track.title !== STATION.name ? track.title : "canción";
  button.setAttribute("aria-label", saved ? `Quitar ${song} de favoritas` : `Guardar ${song} en favoritas`);
  button.onclick = () => {
    updateList("favorites", track, saved);
    setHeart($("save"), state.metadata);
    if (dialog.open) renderPanel(dialog.dataset.panel);
  };
}

function renderPanel(name) {
  dialog.dataset.panel = name;
  const section = ["artists", "schedule"].includes(name) ? "history" : name === "heard" ? "favorites" : name;
  const library = ["history", "favorites", "artists", "heard"].includes(name);
  $("quick").hidden = name !== "quick";
  $("home").hidden = name !== "home";
  $("explore-tabs").hidden = section !== "history";
  $("library-tabs").hidden = section !== "favorites";
  document.querySelectorAll(".segments button").forEach(button =>
    button.setAttribute("aria-pressed", button.dataset.panel === name));
  if (name === "quick") $("quick-greeting").href = $("whatsapp-btn").href;
  if (name === "home") {
    $("home-theme").innerHTML = icon(document.body.classList.contains("dark") ? "sun" : "moon") + $("theme").getAttribute("aria-label");
    $("total-favorites").textContent = lists.favorites.length;
    document.querySelectorAll("[data-cover]").forEach(button =>
      button.setAttribute("aria-pressed", Number(button.dataset.cover) === chosen));
  }
  $("library").hidden = !library;
  $("schedule").hidden = name !== "schedule";
  $("timer").hidden = name !== "timer";
  $("request").hidden = name !== "request";
  $("schedule-now").textContent = "Ahora · " + state.metadata.title + " — " + state.metadata.artist;
  document.querySelector(".mini span").textContent = state.metadata.title;
  $("panel-title").textContent = { timer: "Temporizador", quick: "Acciones rápidas", home: "Mi Bahía", request: "Pide tu canción", favorites: "Biblioteca", history: "Explorar" }[section];
  const tracks = $("tracks");
  tracks.replaceChildren();
  if (!library) return;
  const query = $("filter").value.toLocaleLowerCase().trim();
  const entries = name === "artists" ? lists.history : lists[name];
  $("filter").parentElement.hidden = !entries.length;
  if (name === "heard" && entries.length) {
    const hint = document.createElement("p");
    hint.textContent = "En esta sesión";
    tracks.append(hint);
  }
  if (!entries.length) {
    tracks.innerHTML = `<div class="empty"><img src="${assets}cover1.webp" alt=""><img src="${assets}cover0.webp" alt=""><img src="${assets}cover2.webp" alt=""></div><p></p>`;
    tracks.querySelector("p").textContent = name === "favorites"
      ? "Toca el corazón del reproductor para guardar una canción aquí."
      : name === "heard" ? "Aquí verás las canciones que escuches durante esta sesión."
      : "Aquí verás las canciones que escuches en este navegador.";
  }
  const results = entries.filter(t => (t.title + " " + t.artist).toLocaleLowerCase().includes(query));
  if (entries.length && !results.length) tracks.textContent = "Sin coincidencias. Prueba con otro título o artista.";
  if (name === "artists") {
    const groups = new Map();
    for (const track of results) {
      const key = track.artist.trim().toLocaleLowerCase();
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(track);
    }
    for (const songs of [...groups.values()].sort((a,b) => b.length - a.length)) {
      const details = document.createElement("details");
      details.className = "artist";
      const heading = document.createElement("summary");
      heading.textContent = songs[0].artist + " · " + songs.length + (songs.length === 1 ? " tema" : " temas");
      details.append(heading);
      for (const song of songs) {
        const link = document.createElement("a");
        link.textContent = "Pedir " + song.title;
        link.href = catalogUrl(song.title);
        link.target = "_blank";
        link.rel = "noopener";
        details.append(link);
      }
      tracks.append(details);
    }
    return;
  }
  for (const [index, track] of results.entries()) {
    const row = document.createElement("div");
    row.className = "track";
    row.innerHTML = `<img alt=""><div><b></b><p></p></div><a class="round" aria-label="Pedir canción" title="Pedir canción" target="_blank" rel="noopener">${icon("plus")}</a><button class="round heart">${icon("heart")}</button>`;
    const img = row.querySelector("img");
    row.querySelector("a").href = catalogUrl(track.title);
    row.querySelector("a").setAttribute("aria-label", `Pedir ${track.title}, de ${track.artist}`);
    const fallback = assets + covers[index % covers.length] + ".webp";
    img.src = track.artworkUrl || fallback;
    img.onerror = () => { img.onerror = null; img.src = fallback; };
    row.querySelector("b").textContent = track.title;
    row.querySelector("p").textContent = track.artist;
    setHeart(row.querySelector("button"), track);
    tracks.append(row);
  }
}

function openPanel(name) {
  $("filter").value = "";
  renderPanel(name);
  if (!dialog.open) dialog.showModal();
  else if (!document.activeElement.closest(".segments:not([hidden])")) dialog.querySelector(".close").focus();
  dialog.scrollTop = 0;
}

function recordListening() {
  if (!state.isPlaying || !state.metadata.raw) return;
  updateList("history", state.metadata);
  updateList("heard", state.metadata);
  if (dialog.open && ["history", "heard"].includes(dialog.dataset.panel)) renderPanel(dialog.dataset.panel);
}

function setupPanels() {
  setupDeck();
  $("quick-share").onclick = () => { dialog.close(); handleShare(); };
  $("home-theme").onclick = () => { $("theme").click(); renderPanel("home"); };
  document.querySelectorAll("[data-cover]").forEach(button => {
    button.onclick = () => { selectCover(Number(button.dataset.cover)); renderPanel("home"); };
  });
  $("filter").oninput = () => renderPanel(dialog.dataset.panel);
  document.querySelector(".mini-play").onclick = togglePlay;
  document.querySelectorAll("[data-minutes]").forEach(button => {
    button.onclick = () => setTimer(Number(button.dataset.minutes));
  });
  $("cancel-timer").onclick = () => setTimer(0);
  setInterval(checkTimer, 1000);
  document.querySelectorAll("[data-panel]").forEach(button => {
    button.onclick = () => openPanel(button.dataset.panel);
  });
  dialog.querySelector(".close").onclick = () => dialog.close();
  dialog.onclick = e => {
    if (e.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (e.clientX < bounds.left || e.clientX > bounds.right || e.clientY < bounds.top || e.clientY > bounds.bottom) {
      dialog.close();
    }
  };
  document.addEventListener("click", e => {
    if (!sources.querySelector("summary").contains(e.target)) sources.open = false;
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") {
      if (sources.open) sources.querySelector("summary").focus();
      if (!dialog.open && !sources.open && document.body.classList.contains("focus")) {
        document.querySelector(".cover[data-slot='0']").click();
      }
      sources.open = false;
    }
  });
  el.artworkImg.onload = () => {
    el.artworkImg.hidden = !state.metadata.artworkUrl;
    if (chosen === 3 && !el.artworkImg.hidden) window.bahiaPalette?.(el.artworkImg);
  };
  el.artworkImg.onerror = () => {
    el.artworkImg.hidden = true;
  };
  setHeart($("save"), state.metadata);
  if (requestPage) openPanel("request");
}

function setTheme(dark) {
  document.body.classList.toggle("dark", dark);
  $("theme").innerHTML = icon(dark ? "sun" : "moon");
  $("theme").setAttribute("aria-label", dark ? "Usar tema claro" : "Usar tema oscuro");
  document.querySelector('meta[name="theme-color"]').content = dark ? "#0b1220" : "#edf3ff";
}
const systemTheme = matchMedia("(prefers-color-scheme: dark)");
function applyTheme() {
  let saved;
  try { saved = localStorage.getItem("theme"); } catch {}
  setTheme(saved ? saved === "dark" : systemTheme.matches);
}
applyTheme();
systemTheme.addEventListener?.("change", applyTheme);
$("theme").onclick = () => {
  const dark = !document.body.classList.contains("dark");
  setTheme(dark);
  try { localStorage.setItem("theme", dark ? "dark" : "light"); } catch {}
};

let streamAttempt = 0;
let retryCount = 0;

const state = {
  isPlaying: false,
  isBuffering: false,
  sourceIdx: 0,
  volume: 0.9,
  isMuted: false,
  metadata: {
    isOnline: true,
    title: STATION.name,
    artist: STATION.slogan,
    nextLine: "",
    djName: "",
    elapsed: 0,
    duration: 0,
    fetchedAt: 0,
    artworkUrl: null,
    raw: "",
  },
  release: {
    tagName: "",
    apkUrl: STATION.githubReleasesUrl,
    sizeLabel: "",
  },
  artworkCache: new Map(),
  hlsInstance: null,
  connectGuardId: null,
  pollTimerId: null,
};

// Audio element WITHOUT crossOrigin="anonymous" so Icecast streams never fail CORS
const audio = new Audio();
audio.preload = "none";

const el = {};

function $(id) {
  return document.getElementById(id);
}

function initDomRefs() {
  el.liveChipText = $("live-chip-text");
  el.djBanner = $("dj-banner");
  el.djName = $("dj-name");
  el.artworkImg = $("artwork-img");
  el.trackTitle = $("track-title");
  el.trackArtist = $("track-artist");
  el.nextUp = $("next-up");
  el.nextUpText = $("next-up-text");
  el.waveformBars = $("waveform-bars");
  el.timeElapsed = $("time-elapsed");
  el.timeDuration = $("time-duration");
  el.playBtn = $("play-btn");
  el.playIcon = $("play-icon");
  el.reconnectBtn = $("reconnect-btn");
  el.muteBtn = $("mute-btn");
  el.muteIcon = $("mute-icon");
  el.volumeSlider = $("volume-slider");
  el.statusLine = $("status-line");
  el.channelButtons = Array.from(document.querySelectorAll("[data-channel]"));
  el.apkDownloadTop = $("apk-download-top");
  el.apkVersionBadge = $("apk-version-badge");
  el.openAppBtn = $("open-app-btn");
  el.whatsappBtn = $("whatsapp-btn");
  el.shareBtn = $("share-btn");
  el.shareToast = $("share-toast");
  el.liveAnnouncer = $("live-announcer");
}

function decodeHtml(input) {
  if (!input) return "";
  const doc = new DOMParser().parseFromString(input, "text/html");
  return (doc.documentElement.textContent || "").trim();
}

function parseTrack(rawInput) {
  const cleaned = decodeHtml(rawInput);
  if (!cleaned) return null;

  const channelNoise = /(vevo|official|oficial|topic|romanticas|music|channel|tv|lyrics|letra|hd|records|espect[aá]culo)$/i;
  const parenNoise = /\s*[(\[](official\s*(music\s*)?video|video\s*(clip\s*)?oficial[^)\]]*|audio\s*oficial|lyric\s*video|lyrics|letra(\s+oficial)?|hd(\s*alta\s*definici[oó]n)?|4k|hq|live|en\s*vivo)[)\]]/gi;
  const trailingNoise = /\s+(letra|lyrics|official\s*video|video\s*(clip\s*)?oficial.*|hd\s+alta\s+definici[oó]n)$/i;

  const cleanPart = (s) =>
    s.replace(parenNoise, "").replace(trailingNoise, "").replace(/\s+/g, " ").replace(/^[-–—\s]+|[-–—\s]+$/g, "").trim();

  const segments = cleaned.split(/\s+[-–—]\s+/).map((s) => s.trim()).filter(Boolean);
  let artist = "";
  let title = cleaned;

  if (segments.length >= 3) {
    let rem = segments.slice();
    while (rem.length >= 3 && (rem[0].toLowerCase() === rem[1].toLowerCase() || channelNoise.test(rem[0]) || /vevo/i.test(rem[0]))) {
      rem.shift();
    }
    artist = rem[0];
    title = rem.slice(1).join(" - ");
  } else if (segments.length === 2) {
    artist = segments[0];
    title = segments[1];
  } else if (cleaned.includes(" / ")) {
    const slashParts = cleaned
      .split(/\s+\/\s+/)
      .map((s) => s.trim())
      .filter((s) => s && !/^video\s*(clip\s*)?oficial/i.test(s));
    if (slashParts.length >= 2) {
      artist = slashParts[0];
      title = slashParts.slice(1).join(" / ");
    }
  }

  const finalTitle = cleanPart(title) || cleaned;
  const finalArtist = cleanPart(artist) || STATION.name;
  const searchQuery =
    finalArtist !== STATION.name ? `${finalArtist} ${finalTitle}` : finalTitle;

  return {
    raw: cleaned,
    title: finalTitle,
    artist: finalArtist,
    searchQuery,
    displayLine:
      finalArtist !== STATION.name ? `${finalTitle} — ${finalArtist}` : finalTitle,
  };
}

function formatClock(totalSeconds) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

function buildWaveform() {
  if (!el.waveformBars) return;
  el.waveformBars.innerHTML = '<span class="wave"></span>';
}

function updateWaveformProgress() {
  const { elapsed, duration, fetchedAt } = state.metadata;
  let currentElapsed = 0;
  let ratio = null;
  document.querySelector(".times").hidden = duration <= 0;

  if (duration > 0) {
    const delta = fetchedAt > 0 ? Math.max(0, Math.floor((Date.now() - fetchedAt) / 1000)) : 0;
    currentElapsed = Math.min(duration, elapsed + delta);
    ratio = Math.max(0, Math.min(1, currentElapsed / duration));
    if (el.timeElapsed) el.timeElapsed.textContent = formatClock(currentElapsed);
    if (el.timeDuration) el.timeDuration.textContent = formatClock(duration);
  }

  el.waveformBars.style.setProperty("--played", (ratio ?? 1) * 100 + "%");
}

function setStatus(message, isError = false) {
  if (!el.statusLine) return;
  el.statusLine.textContent = message || "";
  el.statusLine.classList.toggle("is-error", isError);
}

function updatePlayButtonUi() {
  document.body.classList.toggle("is-playing", state.isPlaying);
  if (!el.playBtn || !el.playIcon) return;

  const active = state.isPlaying || state.isBuffering;
  el.playBtn.dataset.playing = String(state.isPlaying);
  el.playBtn.setAttribute(
    "aria-label",
    active ? "Pausar transmisión en vivo" : "Reproducir Bahía Radio Online"
  );

  if (state.isBuffering) {
    el.playIcon.innerHTML = `<md-circular-progress indeterminate aria-label="Conectando"></md-circular-progress>`;
  } else if (state.isPlaying) {
    el.playIcon.innerHTML = `<svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1.5"/><rect x="14" y="5" width="4" height="14" rx="1.5"/></svg>`;
  } else {
    el.playIcon.innerHTML = `<svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" style="margin-left:3px"><path d="M8 5.8v12.4c0 .8.88 1.28 1.55.84l9.5-6.2a1 1 0 0 0 0-1.68l-9.5-6.2A1 1 0 0 0 8 5.8z"/></svg>`;
  }

  const mini = document.querySelector(".mini-play");
  mini.innerHTML = el.playIcon.innerHTML;
  mini.setAttribute("aria-label", el.playBtn.getAttribute("aria-label"));
  $("source").textContent = STREAM_SOURCES[state.sourceIdx].label;
  sources.querySelector("summary").setAttribute("aria-label", "Cambiar señal de audio, " + $("source").textContent);
  el.channelButtons.forEach((btn) => {
    const isSelected = btn.dataset.channel === STREAM_SOURCES[state.sourceIdx].id;
    btn.setAttribute("aria-checked", String(isSelected));
  });
}

function updateMuteUi() {
  el.volumeSlider.style.setProperty("--volume", (state.isMuted ? 0 : state.volume * 100) + "%");
  const muted = state.isMuted || state.volume === 0;
  if (el.muteBtn) {
    el.muteBtn.setAttribute("aria-label", muted ? "Activar sonido" : "Silenciar radio");
  }
  if (el.muteIcon) {
    el.muteIcon.innerHTML = muted
      ? `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>`
      : `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`;
  }
}

function destroyHls() {
  if (state.connectGuardId) {
    clearTimeout(state.connectGuardId);
    state.connectGuardId = null;
  }
  if (state.hlsInstance) {
    try {
      state.hlsInstance.destroy();
    } catch (_) {
      // ignore cleanup error
    }
    state.hlsInstance = null;
  }
}

let hlsScriptPromise = null;
function loadHlsLibrary() {
  if (window.Hls) return Promise.resolve(window.Hls);
  if (hlsScriptPromise) return hlsScriptPromise;
  hlsScriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/npm/hls.js@1.5.20/dist/hls.min.js";
    script.async = true;
    script.onload = () => (window.Hls ? resolve(window.Hls) : reject(new Error("HLS unavailable")));
    script.onerror = () => reject(new Error("Failed to load hls.js"));
    document.head.appendChild(script);
  });
  return hlsScriptPromise;
}

async function startStream(sourceIdx, triedCount = 0) {
  const attempt = ++streamAttempt;
  retryCount = triedCount;
  state.sourceIdx = sourceIdx % STREAM_SOURCES.length;
  const source = STREAM_SOURCES[state.sourceIdx];
  state.isBuffering = true;
  state.isPlaying = false;
  setStatus(`Conectando a ${source.label}…`, false);
  updatePlayButtonUi();
  destroyHls();

  state.connectGuardId = setTimeout(() => {
    if (attempt === streamAttempt && state.isBuffering) {
      fallbackOrStop(triedCount);
    }
  }, 8500);

  try {
    audio.pause();
    audio.removeAttribute("src");
    audio.load();
    audio.volume = state.isMuted ? 0 : state.volume;

    if (source.isHls) {
      if (audio.canPlayType("application/vnd.apple.mpegurl")) {
        audio.src = source.url;
      } else {
        const Hls = await loadHlsLibrary();
        if (attempt !== streamAttempt) return;
        if (!Hls.isSupported()) throw new Error("HLS not supported");
        const hls = new Hls({ enableWorker: true, lowLatencyMode: true });
        state.hlsInstance = hls;
        hls.loadSource(source.url);
        hls.attachMedia(audio);
        await new Promise((resolve, reject) => {
          const t = setTimeout(() => reject(new Error("HLS timeout")), 6500);
          hls.on(Hls.Events.MANIFEST_PARSED, () => {
            clearTimeout(t);
            resolve();
          });
          hls.on(Hls.Events.ERROR, (_ev, data) => {
            if (data.fatal) {
              clearTimeout(t);
              reject(new Error("HLS fatal"));
            }
          });
        });
      }
    } else {
      audio.src = `${source.url}?t=${Date.now()}`;
    }

    if (attempt !== streamAttempt) return;
    await audio.play();
    if (attempt !== streamAttempt) return;
    clearTimeout(state.connectGuardId);
    state.connectGuardId = null;
    state.isBuffering = false;
    state.isPlaying = true;
    setStatus("");
    updatePlayButtonUi();
    syncMediaSession();
  } catch (_) {
    if (attempt === streamAttempt) fallbackOrStop(triedCount);
  }
}

function fallbackOrStop(triedCount) {
  destroyHls();
  if (triedCount + 1 < STREAM_SOURCES.length) {
    const nextIdx = (state.sourceIdx + 1) % STREAM_SOURCES.length;
    setStatus(`Cambiando a ${STREAM_SOURCES[nextIdx].label}…`, false);
    startStream(nextIdx, triedCount + 1);
  } else {
    stopStream();
    setStatus("No se pudo iniciar la señal. Pulsa reproducir o prueba otro canal.", true);
    updatePlayButtonUi();
  }
}

function stopStream() {
  streamAttempt++;
  destroyHls();
  audio.pause();
  audio.removeAttribute("src");
  audio.load();
  state.isPlaying = false;
  state.isBuffering = false;
  syncMediaSession();
  setStatus("");
  updatePlayButtonUi();
}

function togglePlay() {
  if (state.isPlaying || state.isBuffering) {
    stopStream();
  } else {
    startStream(state.sourceIdx, 0);
  }
}

function syncMediaSession() {
  if (!("mediaSession" in navigator)) return;
  const { title, artist, djName, artworkUrl } = state.metadata;
  const displayArtist = djName
    ? artist && artist !== STATION.name
      ? `En vivo: ${djName} • ${artist}`
      : `En vivo: ${djName}`
    : artist;

  try {
    navigator.mediaSession.metadata = new MediaMetadata({
      title: title || STATION.name,
      artist: displayArtist || STATION.slogan,
      album: STATION.name,
      artwork: artworkUrl
        ? [{ src: artworkUrl, sizes: "600x600", type: "image/jpeg" }]
        : [],
    });
    navigator.mediaSession.playbackState = state.isPlaying ? "playing" : "paused";
    navigator.mediaSession.setActionHandler("play", () => startStream(state.sourceIdx, 0));
    navigator.mediaSession.setActionHandler("pause", stopStream);
    navigator.mediaSession.setActionHandler("stop", stopStream);
  } catch (_) {
    // ignore unsupported mediaSession fields
  }
}

async function resolveArtwork(searchQuery) {
  const key = (searchQuery || "").trim().toLowerCase();
  if (key.length < 3 || key === STATION.name.toLowerCase()) return null;

  const cached = state.artworkCache.get(key);
  if (cached && cached.expiresAt > Date.now()) return cached.url;

  try {
    const res = await fetch(
      `https://itunes.apple.com/search?term=${encodeURIComponent(searchQuery)}&media=music&entity=song&limit=3`
    );
    if (!res.ok) return null;
    const data = await res.json();
    const raw = data?.results?.find((r) => r.artworkUrl100)?.artworkUrl100;
    const hd = raw ? raw.replace("100x100bb", "600x600bb").replace("100x100", "600x600") : null;
    if (state.artworkCache.size > 120) state.artworkCache.clear();
    state.artworkCache.set(key, {
      url: hd,
      expiresAt: Date.now() + (hd ? 6 * 3600 * 1000 : 15 * 60 * 1000),
    });
    return hd;
  } catch (_) {
    return null;
  }
}

function updateMetadataUi(trackChanged) {
  const { title, artist, nextLine, djName, artworkUrl, isOnline } = state.metadata;

  el.trackTitle.textContent = title;
  document.querySelector(".mini span").textContent = title;
  $("schedule-now").textContent = "Ahora · " + title + " — " + artist;
  if (el.trackArtist) el.trackArtist.textContent = artist;

  el.liveChipText.textContent = isOnline ? "En vivo" : "Sin señal";
  document.querySelector(".live").classList.toggle("offline", !isOnline);
  el.trackTitle.classList.toggle("long", title.length > 22);
  if (trackChanged && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.querySelector(".song").animate(
      [{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }],
      { duration: 400 }
    );
  }
  setHeart($("save"), state.metadata);
  if (trackChanged) recordListening();

  if (el.djBanner && el.djName) {
    if (djName) {
      el.djBanner.hidden = false;
      el.djName.textContent = djName;
    } else {
      el.djBanner.hidden = true;
    }
  }

  if (el.nextUp && el.nextUpText) {
    if (nextLine) {
      el.nextUp.hidden = false;
      el.nextUpText.textContent = nextLine;
      el.nextUpText.title = nextLine;
    } else {
      el.nextUp.hidden = true;
    }
  }

  coverLabels[3] = artworkUrl ? "de la canción" : "Concierto";
  const art = el.artworkImg.parentElement;
  art.setAttribute("aria-description", `Portada ${coverLabels[3]}, 4 de ${covers.length}`);
  if (chosen !== 3) art.setAttribute("aria-label", "Portada " + coverLabels[3]);
  if (!artworkUrl) {
    el.artworkImg.hidden = true;
  } else if (el.artworkImg.src !== artworkUrl) {
    el.artworkImg.hidden = true;
    el.artworkImg.alt = `Carátula de ${title}`;
    el.artworkImg.src = artworkUrl;
  } else if (el.artworkImg.naturalWidth) {
    el.artworkImg.hidden = false;
  }

  if (el.whatsappBtn) {
    const songLine = artist !== STATION.name ? `${title} — ${artist}` : title;
    const greeting =
      title && title !== STATION.name
        ? `¡Hola Bahía Radio Online! Estoy escuchando "${songLine}" y quiero enviar un saludo a cabina:`
        : "¡Hola Bahía Radio Online! Les escribo para enviar un saludo a cabina:";
    el.whatsappBtn.href = `${STATION.whatsappBase}?text=${encodeURIComponent(greeting)}`;
  }

  if (trackChanged && el.liveAnnouncer && title !== STATION.name) {
    el.liveAnnouncer.textContent = `Sonando ahora: ${title}, de ${artist}.`;
  }

  updateWaveformProgress();
  syncMediaSession();
}

async function pollNowPlaying() {
  try {
    const res = await fetch(STATION.nowPlayingApi, { cache: "no-store" });
    if (!res.ok) return;
    const data = await res.json();
    const parsed = parseTrack(data.suena);
    const nextParsed = parseTrack(data.siguiente);
    const prevRaw = state.metadata.raw;
    const newRaw = parsed?.raw || "";
    const trackChanged = newRaw !== prevRaw;

    state.metadata = {
      isOnline: data.al_aire !== false,
      title: parsed?.title || STATION.name,
      artist: parsed?.artist || STATION.slogan,
      nextLine: nextParsed?.displayLine || "",
      djName: (data.locutor || "").trim(),
      elapsed: Number.isFinite(data.transcurrido) ? Math.max(0, data.transcurrido) : 0,
      duration: Number.isFinite(data.duracion) ? Math.max(0, data.duracion) : 0,
      fetchedAt: Date.now(),
      artworkUrl: !parsed || trackChanged ? null : state.metadata.artworkUrl,
      raw: newRaw,
    };

    updateMetadataUi(trackChanged);

    if (parsed && (!state.metadata.artworkUrl || trackChanged)) {
      const art = await resolveArtwork(parsed.searchQuery);
      if (art && state.metadata.raw === newRaw) {
        state.metadata.artworkUrl = art;
        recordListening();
        updateMetadataUi(false);
      }
    }
  } catch (_) {
    // keep previous metadata quietly
  } finally {
    const nextDelay = document.hidden ? 45000 : 10000;
    clearTimeout(state.pollTimerId);
    state.pollTimerId = setTimeout(pollNowPlaying, nextDelay);
  }
}

async function fetchLatestRelease() {
  try {
    const res = await fetch(STATION.githubReleaseApi, {
      headers: { Accept: "application/vnd.github+json" },
    });
    if (!res.ok) return;
    const data = await res.json();
    const apk = (data.assets || []).find((a) => (a.name || "").toLowerCase().endsWith(".apk"));
    if (data.tag_name) state.release.tagName = data.tag_name;
    if (apk?.browser_download_url) state.release.apkUrl = apk.browser_download_url;
    if (apk?.size) {
      state.release.sizeLabel = `${(apk.size / (1024 * 1024)).toFixed(1)} MB`;
    }
  } catch (_) {
    // keep defaults
  }

  if (state.release.tagName) {
    el.apkVersionBadge.textContent = [`Android ${state.release.tagName}`, state.release.sizeLabel].filter(Boolean).join(" • ");
  }
  if (el.apkDownloadTop) {
    el.apkDownloadTop.href = state.release.apkUrl;
  }

}

function setupOpenInAppFallback() {
  if (!el.openAppBtn) return;
  const isAndroid = /Android/i.test(navigator.userAgent || "");
  if (!isAndroid) {
    el.openAppBtn.hidden = true;
    return;
  }
  const route = document.body.dataset.route || "envivo";
  const path = route === "pedir" ? "pedir" : "envivo";
  const fallback = encodeURIComponent(state.release.apkUrl || STATION.githubReleasesUrl);
  el.openAppBtn.href = `intent://bahiaradio-online.github.io/${path}#Intent;scheme=https;package=${STATION.packageName};S.browser_fallback_url=${fallback};end`;
  el.openAppBtn.hidden = false;
  $("request-app").hidden = false;
  $("request-app").href = el.openAppBtn.href.replace("/envivo#", "/pedir#");
}

async function handleShare() {
  const { title, artist } = state.metadata;
  const song = artist && artist !== STATION.name ? `${title} — ${artist}` : title;
  const text = title && title !== STATION.name
    ? `Escucha «${song}» en vivo por ${STATION.name}.`
    : `Escucha ${STATION.name} en vivo. ${STATION.slogan}.`;
  const url = STATION.smartLiveUrl;

  if (navigator.share) {
    try {
      await navigator.share({ title: STATION.name, text, url });
      return;
    } catch (error) {
      if (error.name === "AbortError") return;
    }
  }

  try {
    await navigator.clipboard.writeText(`${text} ${url}`);
    if (el.shareToast) {
      el.shareToast.textContent = "Enlace copiado. Compártelo en WhatsApp o tus estados.";
      setTimeout(() => {
        if (el.shareToast) el.shareToast.textContent = "";
      }, 3600);
    }
  } catch (_) {
    if (el.shareToast) {
      el.shareToast.textContent = url;
    }
  }
}

function bindEvents() {
  el.playBtn?.addEventListener("click", togglePlay);
  el.reconnectBtn.onclick = () => startStream(state.sourceIdx);

  el.muteBtn?.addEventListener("click", () => {
    state.isMuted = !state.isMuted;
    if (!state.volume) state.volume = 0.9;
    audio.volume = state.isMuted ? 0 : state.volume;
    if (el.volumeSlider) el.volumeSlider.value = String(state.isMuted ? 0 : state.volume);
    updateMuteUi();
  });

  el.volumeSlider?.addEventListener("input", (e) => {
    const val = Math.max(0, Math.min(1, Number(e.target.value)));
    state.volume = val;
    state.isMuted = val === 0;
    audio.volume = val;
    updateMuteUi();
  });

  el.channelButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = STREAM_SOURCES.findIndex((s) => s.id === btn.dataset.channel);
      if (idx >= 0) {
        state.sourceIdx = idx;
        updatePlayButtonUi();
        sources.querySelector("summary").focus({preventScroll:true});
        if (state.isPlaying || state.isBuffering) {
          startStream(idx, 0);
        }
      }
    });
  });

  el.shareBtn?.addEventListener("click", handleShare);

  audio.addEventListener("playing", () => {
    retryCount = 0;
    state.isBuffering = false;
    state.isPlaying = true;
    recordListening();
    setStatus("");
    updatePlayButtonUi();
    syncMediaSession();
  });

  audio.addEventListener("waiting", () => {
    if (state.isPlaying) {
      state.isBuffering = true;
      updatePlayButtonUi();
    }
  });

  audio.addEventListener("error", () => {
    if (state.isPlaying || state.isBuffering) {
      fallbackOrStop(retryCount);
    }
  });

  window.addEventListener("online", () => {
    if (state.isPlaying || state.isBuffering) {
      setStatus("Conexión recuperada, reconectando señal…", false);
      startStream(0, 0);
    }
  });

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
      pollNowPlaying();
    }
  });

  window.addEventListener("keydown", (e) => {
    if (
      e.code === "Space" && !dialog.open &&
      document.activeElement &&
      !["INPUT", "TEXTAREA", "BUTTON", "A", "SUMMARY", "MD-FILLED-BUTTON", "MD-FILLED-TONAL-ICON-BUTTON"].includes(document.activeElement.tagName)
    ) {
      e.preventDefault();
      togglePlay();
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initDomRefs();
  buildWaveform();
  updatePlayButtonUi();
  updateMuteUi();
  bindEvents();
  setupPanels();
  setupOpenInAppFallback();
  pollNowPlaying();
  fetchLatestRelease().then(setupOpenInAppFallback);
  setInterval(updateWaveformProgress, 1000);
});
