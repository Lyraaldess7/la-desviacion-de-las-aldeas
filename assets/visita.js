(function () {
  "use strict";
  function memoria() {
    var m = new Map();
    return {
      getItem: function (k) { return m.has(k) ? m.get(k) : null; },
      setItem: function (k, v) { m.set(String(k), String(v)); },
      removeItem: function (k) { m.delete(k); },
      clear: function () { m.clear(); },
      key: function (i) { var ks = Array.from(m.keys()); return i < ks.length ? ks[i] : null; },
      get length() { return m.size; }
    };
  }
  var PREFIJO = "la-desviacion-del-mapa:";
  function almacenamiento() {
    try {
      window.localStorage.setItem(PREFIJO + "prueba", "1");
      window.localStorage.removeItem(PREFIJO + "prueba");
    } catch (e) {
      return memoria();
    }
    return {
      getItem: function (k) {
        try { return window.localStorage.getItem(PREFIJO + k); } catch (e) { return null; }
      },
      setItem: function (k, v) { window.localStorage.setItem(PREFIJO + k, String(v)); },
      removeItem: function (k) {
        try { window.localStorage.removeItem(PREFIJO + k); } catch (e) {}
      },
      clear: function () {
        try {
          var claves = [];
          for (var i = 0; i < window.localStorage.length; i++) {
            var clave = window.localStorage.key(i);
            if (clave && clave.indexOf(PREFIJO) === 0) claves.push(clave);
          }
          claves.forEach(function (clave) { window.localStorage.removeItem(clave); });
        } catch (e) {}
      },
      key: function (i) {
        var propias = [];
        try {
          for (var j = 0; j < window.localStorage.length; j++) {
            var clave = window.localStorage.key(j);
            if (clave && clave.indexOf(PREFIJO) === 0) propias.push(clave.slice(PREFIJO.length));
          }
        } catch (e) {}
        return i < propias.length ? propias[i] : null;
      },
      get length() {
        var total = 0;
        try {
          for (var i = 0; i < window.localStorage.length; i++) {
            var clave = window.localStorage.key(i);
            if (clave && clave.indexOf(PREFIJO) === 0) total += 1;
          }
        } catch (e) {}
        return total;
      }
    };
  }
  window.__DESVIACION_MEMORIA_VISITA__ = almacenamiento();
  var fetchReal = window.fetch.bind(window);
  var PUERTITA_RETRATO = "https://desviacion-puertita-retrato.la-desviacion-de-las-aldeas.workers.dev/";
  var TURNSTILE_SITEKEY = "0x4AAAAAAG-EBKd100npoGk5";
  function cargarTurnstile() {
    return new Promise(function (resolve) {
      if (window.turnstile) { resolve(window.turnstile); return; }
      var previo = document.querySelector('script[data-turnstile="1"]');
      if (previo) {
        previo.addEventListener("load", function () { resolve(window.turnstile || null); });
        previo.addEventListener("error", function () { resolve(null); });
        return;
      }
      var guion = document.createElement("script");
      guion.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      guion.async = true;
      guion.defer = true;
      guion.dataset.turnstile = "1";
      guion.onload = function () { resolve(window.turnstile || null); };
      guion.onerror = function () { resolve(null); };
      document.head.appendChild(guion);
    });
  }
  function avisoEnvioRetrato() {
    return new Promise(function (resolve) {
      var fondo = document.createElement("div");
      fondo.setAttribute("role", "dialog");
      fondo.setAttribute("aria-modal", "true");
      fondo.setAttribute("aria-label", "Antes de imaginar tu avatar");
      fondo.style.cssText = "position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(2,20,14,.72)";
      var tarjeta = document.createElement("div");
      tarjeta.style.cssText = "width:100%;max-width:420px;border:1px solid var(--border,#2f7a5c);border-radius:24px;background:var(--surface,#0a3527);color:var(--text,#f3fff7);padding:24px;box-shadow:0 24px 60px rgba(0,0,0,.45);font-family:inherit";
      var titulo = document.createElement("p");
      titulo.textContent = "Antes de imaginar tu avatar";
      titulo.style.cssText = "margin:0 0 10px;font-size:22px;line-height:1.25;font-weight:600";
      var texto = document.createElement("p");
      texto.textContent = "Se enviará tu descripción para imaginar tu avatar. No se guarda en la nube.";
      texto.style.cssText = "margin:0;line-height:1.55;color:var(--dim,#bfe3cf)";
      var verificacion = document.createElement("div");
      verificacion.style.cssText = "margin-top:16px;display:flex;justify-content:center";
      var acciones = document.createElement("div");
      acciones.style.cssText = "margin-top:20px;display:flex;flex-wrap:wrap;gap:10px";
      var enviar = document.createElement("button");
      enviar.type = "button";
      enviar.textContent = "Enviar mi descripción";
      enviar.style.cssText = "flex:1 1 180px;border:0;border-radius:999px;padding:12px 18px;background:var(--accent,#f2c14e);color:var(--on-accent,#2a1d05);font:inherit;font-weight:700;cursor:pointer";
      var cancelar = document.createElement("button");
      cancelar.type = "button";
      cancelar.textContent = "Ahora no";
      cancelar.style.cssText = "flex:1 1 120px;border:1px solid var(--border,#2f7a5c);border-radius:999px;padding:12px 18px;background:transparent;color:var(--text,#f3fff7);font:inherit;font-weight:600;cursor:pointer";
      var token = "";
      var widgetId = null;
      var cerrado = false;
      function cerrar(valor) {
        if (cerrado) return;
        cerrado = true;
        document.removeEventListener("keydown", tecla, true);
        if (widgetId !== null && window.turnstile && window.turnstile.remove) {
          try { window.turnstile.remove(widgetId); } catch (e) {}
        }
        fondo.remove();
        resolve(valor);
      }
      function tecla(e) {
        if (e.key === "Escape") { e.preventDefault(); cerrar(null); }
      }
      enviar.addEventListener("click", function () {
        var campo = verificacion.querySelector('[name="cf-turnstile-response"]');
        var listo = token || (campo && campo.value) || "";
        cerrar({ turnstile_token: listo });
      });
      cancelar.addEventListener("click", function () { cerrar(null); });
      fondo.addEventListener("click", function (e) { if (e.target === fondo) cerrar(null); });
      document.addEventListener("keydown", tecla, true);
      acciones.appendChild(enviar);
      acciones.appendChild(cancelar);
      tarjeta.appendChild(titulo);
      tarjeta.appendChild(texto);
      tarjeta.appendChild(verificacion);
      tarjeta.appendChild(acciones);
      fondo.appendChild(tarjeta);
      document.body.appendChild(fondo);
      enviar.focus();
      if (TURNSTILE_SITEKEY) {
        cargarTurnstile().then(function (turnstile) {
          if (cerrado || !turnstile || !turnstile.render) return;
          try {
            widgetId = turnstile.render(verificacion, {
              sitekey: TURNSTILE_SITEKEY,
              callback: function (valor) { token = valor || ""; },
              "expired-callback": function () { token = ""; },
              "error-callback": function () { token = ""; }
            });
          } catch (e) {}
        });
      }
    });
  }

  var ARTE = {
    desviacion: "assets/arte/desviacion.svg", encuentro: "assets/arte/encuentro.svg",
    eleccion: "assets/arte/eleccion.svg", zian: "assets/arte/zian.svg",
    lyra: "assets/arte/lyra.svg", custodio: "assets/arte/custodio.svg", mover: "assets/arte/mover.svg"
  };
  var COLORES = ["#f2c14e", "#8fd8e8", "#f0a878", "#a9e89a", "#b8c4f0", "#f0b8d8", "#7fe8d0", "#ffc46a"];
  var DESVIO = ["encuentro", "eleccion", "permanencia", "espejo", "habitacion", "sentido", "identidad", "transformacion"];
  var NUMERO = { eleccion: 7, permanencia: 14, espejo: 21, habitacion: 28, sentido: 35, identidad: 42, transformacion: 49 };
  var seq = { character: 0, entry: 0, huella: 0, movimiento: 0, perdida: 0 };
  var characters = [], entries = [], progress = [], visited = [], exploraciones = [];
  var huellas = [], movimientos = [], comprension = [], perdidas = [], desviaciones = {};
  function ahora() { return new Date().toISOString(); }
  function clon(o) { return JSON.parse(JSON.stringify(o)); }
  var CLAVE_VIAJE = "viaje-v1";
  function guardarViaje() {
    var datos = { version: 1, seq: seq, characters: characters, entries: entries,
      progress: progress, visited: visited, exploraciones: exploraciones,
      huellas: huellas, movimientos: movimientos, comprension: comprension,
      perdidas: perdidas, desviaciones: desviaciones };
    try {
      window.__DESVIACION_MEMORIA_VISITA__.setItem(CLAVE_VIAJE, JSON.stringify(datos));
      return;
    } catch (e) {}
    try {
      var copia = clon(datos);
      copia.characters.forEach(function (c) {
        if (typeof c.avatar_url === "string" && c.avatar_url.indexOf("data:") === 0) {
          c.avatar_url = null;
          c.avatar_version = 1;
        }
      });
      window.__DESVIACION_MEMORIA_VISITA__.setItem(CLAVE_VIAJE, JSON.stringify(copia));
    } catch (e) {}
  }
  function mayorId(lista, actual) {
    var mayor = typeof actual === "number" ? actual : 0;
    lista.forEach(function (item) {
      if (item && typeof item.id === "number" && item.id > mayor) mayor = item.id;
    });
    return mayor;
  }
  function cargarViaje() {
    var texto = null;
    try { texto = window.__DESVIACION_MEMORIA_VISITA__.getItem(CLAVE_VIAJE); } catch (e) {}
    if (!texto) return;
    var datos = null;
    try { datos = JSON.parse(texto); } catch (e) { return; }
    if (!datos || datos.version !== 1) return;
    if (Array.isArray(datos.characters)) characters = datos.characters;
    if (Array.isArray(datos.entries)) entries = datos.entries;
    if (Array.isArray(datos.progress)) progress = datos.progress;
    if (Array.isArray(datos.visited)) visited = datos.visited;
    if (Array.isArray(datos.exploraciones)) exploraciones = datos.exploraciones;
    if (Array.isArray(datos.huellas)) huellas = datos.huellas;
    if (Array.isArray(datos.movimientos)) movimientos = datos.movimientos;
    if (Array.isArray(datos.comprension)) comprension = datos.comprension;
    if (Array.isArray(datos.perdidas)) perdidas = datos.perdidas;
    if (datos.desviaciones && typeof datos.desviaciones === "object" && !Array.isArray(datos.desviaciones))
      desviaciones = datos.desviaciones;
    if (datos.seq && typeof datos.seq === "object") seq = Object.assign(seq, datos.seq);
    seq.character = mayorId(characters, seq.character);
    seq.entry = mayorId(entries, seq.entry);
    seq.huella = mayorId(huellas, seq.huella);
    seq.movimiento = mayorId(movimientos, seq.movimiento);
    seq.perdida = mayorId(perdidas, seq.perdida);
  }
  cargarViaje();
  window.__DESVIACION_BORRAR_VIAJE__ = function (boton) {
    if (!boton.dataset.armado) {
      boton.dataset.armado = "1";
      boton.textContent = "¿Seguro? Toca otra vez y se borra tu viaje de este navegador";
      window.setTimeout(function () {
        delete boton.dataset.armado;
        boton.textContent = "Borrar mi viaje de este navegador";
      }, 6000);
      return;
    }
    try { window.__DESVIACION_MEMORIA_VISITA__.clear(); } catch (e) {}
    window.location.reload();
  };
  function personaje(id) {
    var c = characters.find(function (x) { return x.id === id; });
    if (!c) throw new Error("Ese personaje ya no habita el libro. Elige otro viajero o crea uno nuevo.");
    return c;
  }
  function progresoDe(cid, aldea) {
    var p = progress.find(function (x) { return x.character_id === cid && x.aldea === aldea; });
    if (!p) {
      p = { character_id: cid, aldea: aldea, identification: null, decision: null,
        mission_status: "sin_aceptar", mission_note: null, updated_at: ahora() };
      progress.push(p);
    }
    return p;
  }
  function desviacionDe(cid) {
    if (!desviaciones[cid]) desviaciones[cid] = { veces_perdido: 0, regresos: 0, ultima_aldea: null, salio_del_desvio: false };
    return desviaciones[cid];
  }
  function salio(cid) {
    if (desviacionDe(cid).salio_del_desvio) return true;
    return DESVIO.every(function (slug) {
      return progress.some(function (p) { return p.character_id === cid && p.aldea === slug && p.mission_status === "cumplida"; });
    });
  }
  function marcarVisitada(cid, aldea) {
    if (!visited.some(function (v) { return v.character_id === cid && v.aldea === aldea; }))
      visited.push({ character_id: cid, aldea: aldea });
  }
  function esUrl(v) { return typeof v === "string" && /^(https?:|data:image\/|blob:)/.test(v); }
  async function retrato(rasgos) {
    var r = rasgos || {};
    var aviso = await avisoEnvioRetrato();
    if (!aviso) throw new Error("No se envió tu descripción. Tu personaje sigue aquí.");
    var envio = {
      figura: r.figura || "",
      don: r.don || "",
      objeto: r.objeto || "",
      gesto: r.gesto || "",
      caracteristicas: r.caracteristicas || ""
    };
    if (aviso.turnstile_token) envio.turnstile_token = aviso.turnstile_token;
    var respuesta;
    try {
      respuesta = await fetchReal(PUERTITA_RETRATO, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(envio)
      });
    } catch (e) {
      throw new Error("Tu retrato no pudo nacer ahora. Tu personaje y tu descripción siguen aquí: inténtalo otra vez.");
    }
    var datos = null;
    try { datos = await respuesta.json(); } catch (e) { datos = null; }
    if (datos && typeof datos.error === "string" && datos.error.trim())
      throw new Error(datos.error.trim().slice(0, 300));
    if (!respuesta.ok || !datos || typeof datos.avatar_url !== "string" ||
        datos.avatar_url.indexOf("data:image/") !== 0)
      throw new Error("Tu retrato no pudo nacer ahora. Tu personaje y tu descripción siguen aquí: inténtalo otra vez.");
    return datos.avatar_url;
  }
  var actions = {
    getState: function (args) {
      var propio = args && args.character_id
        ? characters.find(function (c) { return c.id === args.character_id; }) || null : null;
      var base = {
        characters: characters.map(function (c) {
          var suyos = progress.filter(function (p) { return p.character_id === c.id; })
            .sort(function (a, b) { return b.updated_at.localeCompare(a.updated_at); });
          var dejadas = huellas.filter(function (h) { return h.character_id === c.id; });
          return { id: c.id, name: c.name, figura: c.figura, pregunta: c.pregunta,
            avatar_url: c.avatar_url, avatar_version: c.avatar_version, color: c.color,
            updated_at: c.updated_at, es_mio: true,
            posicion: c.posicion || (suyos.length ? suyos[0].aldea : "encuentro"),
            cumplidas: suyos.filter(function (p) { return p.mission_status === "cumplida"; }).length,
            huellas_dejadas: dejadas.length,
            huellas_recogidas: dejadas.filter(function (h) { return h.recogida_nota; }).length };
        }),
        character: propio ? clon(propio) : null,
        phases: [],
        arte: Object.keys(ARTE).map(function (clave) { return { clave: clave, url: ARTE[clave], pendiente: false }; }),
        nombres: comprension.filter(function (c) { return c.nombre && (!propio || c.character_id !== propio.id); })
          .map(function (c) { return { numero: c.numero, nombre: c.nombre, character_id: c.character_id }; }),
        huellas: clon(huellas.slice(-300))
      };
      if (!propio) return Object.assign(base, { entries: [], visited: [], progress: [], comprension: [],
        desviacion: { veces_perdido: 0, regresos: 0, ultima_aldea: null, salio_del_desvio: false },
        perdidas: [], zian_movimientos: [], exploraciones: [] });
      var des = desviacionDe(propio.id);
      return Object.assign(base, {
        entries: clon(entries.filter(function (e) { return e.character_id === propio.id; })),
        visited: visited.filter(function (v) { return v.character_id === propio.id; }).map(function (v) { return v.aldea; }),
        progress: clon(progress.filter(function (p) { return p.character_id === propio.id; })),
        comprension: clon(comprension.filter(function (c) { return c.character_id === propio.id; })
          .sort(function (a, b) { return a.numero - b.numero; })),
        desviacion: { veces_perdido: des.veces_perdido, regresos: des.regresos,
          ultima_aldea: des.ultima_aldea, salio_del_desvio: salio(propio.id) },
        perdidas: clon(perdidas.filter(function (p) { return p.character_id === propio.id; }).slice(-30)),
        exploraciones: clon(exploraciones.filter(function (e) { return e.character_id === propio.id; })),
        zian_movimientos: clon(movimientos.filter(function (m) { return m.character_id === propio.id; }).slice(-60))
      });
    },
    saveCharacter: function (args) {
      var campos = ["name", "figura", "don", "herida", "objeto", "pregunta", "gesto", "frase", "caracteristicas"];
      var c;
      if (args.id) {
        c = personaje(args.id);
        campos.forEach(function (k) { if (args[k] !== undefined) c[k] = args[k]; });
        if (esUrl(args.avatar_blob_key)) c.avatar_url = args.avatar_blob_key;
        c.updated_at = ahora();
      } else {
        c = { id: ++seq.character, posicion: null, rincon: null,
          avatar_url: esUrl(args.avatar_blob_key) ? args.avatar_blob_key : null,
          avatar_version: 2, color: COLORES[(seq.character - 1) % COLORES.length], updated_at: ahora() };
        campos.forEach(function (k) { c[k] = args[k] || ""; });
        characters.push(c);
      }
      return { character: clon(c) };
    },
    deleteCharacter: function (args) {
      personaje(args.character_id);
      characters = characters.filter(function (c) { return c.id !== args.character_id; });
      entries = entries.filter(function (e) { return e.character_id !== args.character_id; });
      progress = progress.filter(function (p) { return p.character_id !== args.character_id; });
      visited = visited.filter(function (v) { return v.character_id !== args.character_id; });
      exploraciones = exploraciones.filter(function (e) { return e.character_id !== args.character_id; });
      comprension = comprension.filter(function (c) { return c.character_id !== args.character_id; });
      movimientos = movimientos.filter(function (m) { return m.character_id !== args.character_id; });
      perdidas = perdidas.filter(function (p) { return p.character_id !== args.character_id; });
      huellas.forEach(function (h) { if (h.character_id === args.character_id) h.character_id = null; });
      delete desviaciones[args.character_id];
      return { ok: true };
    },
    addEntry: function (args) {
      personaje(args.character_id);
      var e = { id: ++seq.entry, character_id: args.character_id, aldea: args.aldea,
        kind: args.kind, text: args.text, created_at: ahora() };
      entries.push(e);
      return { entry: clon(e) };
    },
    deleteEntry: function (args) {
      entries = entries.filter(function (e) { return e.id !== args.id; });
      return { ok: true };
    },
    setPhaseStatus: function () { return { ok: true }; },
    setVisited: function (args) {
      personaje(args.character_id);
      if (args.visited) marcarVisitada(args.character_id, args.aldea);
      else visited = visited.filter(function (v) { return !(v.character_id === args.character_id && v.aldea === args.aldea); });
      return { ok: true };
    },
    saveIdentification: function (args) {
      personaje(args.character_id);
      var p = progresoDe(args.character_id, args.aldea);
      p.identification = args.text; p.updated_at = ahora();
      marcarVisitada(args.character_id, args.aldea);
      return { ok: true };
    },
    saveDecision: function (args) {
      personaje(args.character_id);
      var p = progresoDe(args.character_id, args.aldea);
      p.decision = args.text; p.updated_at = ahora();
      marcarVisitada(args.character_id, args.aldea);
      return { ok: true };
    },
    acceptMission: function (args) {
      personaje(args.character_id);
      var p = progresoDe(args.character_id, args.aldea);
      if (p.mission_status === "cumplida") return { ok: true };
      p.mission_status = "en_curso";
      p.updated_at = ahora();
      marcarVisitada(args.character_id, args.aldea);
      return { ok: true };
    },
    completeMission: function (args) {
      personaje(args.character_id);
      var p = progresoDe(args.character_id, args.aldea);
      p.mission_status = "cumplida"; p.mission_note = args.note; p.updated_at = ahora();
      marcarVisitada(args.character_id, args.aldea);
      if (salio(args.character_id)) desviacionDe(args.character_id).salio_del_desvio = true;
      return { ok: true };
    },
    resetAldea: function (args) {
      personaje(args.character_id);
      progress = progress.filter(function (p) {
        return !(p.character_id === args.character_id && p.aldea === args.aldea); });
      visited = visited.filter(function (v) {
        return !(v.character_id === args.character_id && v.aldea === args.aldea); });
      return { ok: true };
    },
    explorarRincon: function (args) {
      var c = personaje(args.character_id);
      var e = exploraciones.find(function (x) {
        return x.character_id === args.character_id && x.aldea === args.aldea && x.rincon === args.rincon; });
      if (!e) {
        e = { character_id: args.character_id, aldea: args.aldea, rincon: args.rincon,
          nota: null, veces: 0, updated_at: ahora() };
        exploraciones.push(e);
      }
      if (args.nota && args.nota.trim()) e.nota = args.nota.trim();
      e.veces += 1; e.updated_at = ahora();
      c.posicion = args.aldea; c.rincon = args.rincon; c.updated_at = ahora();
      marcarVisitada(args.character_id, args.aldea);
      return { exploracion: clon(e) };
    },
    dejarHuella: function (args) {
      personaje(args.character_id);
      var h = { id: ++seq.huella, character_id: args.character_id, aldea: args.aldea,
        tipo: args.tipo, text: args.text, recogida_por: null, recogida_nota: null,
        recogida_at: null, created_at: ahora() };
      huellas.push(h);
      return { huella: clon(h) };
    },
    recogerHuella: function (args) {
      personaje(args.character_id);
      var h = huellas.find(function (x) { return x.id === args.huella_id; });
      if (!h) throw new Error("Esa huella ya no está en la aldea.");
      if (h.character_id === args.character_id)
        throw new Error("Tu propia huella espera a otro viajero: no puedes recogerla tú.");
      if (h.recogida_por || h.recogida_nota)
        throw new Error("Esa huella ya fue recogida por quien pasó antes que tú.");
      h.recogida_por = args.character_id; h.recogida_nota = args.nota; h.recogida_at = ahora();
      return { ok: true };
    },
    eliminarHuella: function (args) {
      huellas = huellas.filter(function (h) {
        return !(h.id === args.huella_id && h.character_id === args.character_id); });
      return { ok: true };
    },
    moverAvatar: function (args) {
      var c = personaje(args.character_id);
      c.posicion = args.aldea; c.rincon = args.aldea === "desviacion" ? null : (args.rincon || null);
      c.updated_at = ahora();
      if (args.aldea !== "desviacion") marcarVisitada(args.character_id, args.aldea);
      return { posicion: c.posicion, rincon: c.rincon };
    },
    moverZian: function (args) {
      personaje(args.character_id);
      var previos = movimientos.filter(function (x) { return x.character_id === args.character_id; });
      var m = { id: ++seq.movimiento, character_id: args.character_id,
        desde: previos.length ? previos[previos.length - 1].hasta : "encuentro",
        hasta: args.hasta, causa: args.causa,
        titulo: args.titulo, gesto: args.gesto, created_at: ahora() };
      movimientos.push(m);
      return { movimiento: clon(m) };
    },
    perderse: function (args) {
      personaje(args.character_id);
      if (!salio(args.character_id))
        throw new Error("Todavía estás en el desvío: las 52 aldeas se activan al salir de él.");
      var mias = comprension.filter(function (c) { return c.character_id === args.character_id; });
      var comprendidas = {};
      mias.forEach(function (c) { if (c.estado === "comprendida") comprendidas[c.numero] = true; });
      progress.forEach(function (p) {
        if (p.character_id === args.character_id && p.mission_status === "cumplida" && NUMERO[p.aldea])
          comprendidas[NUMERO[p.aldea]] = true;
      });
      var vislumbradas = mias.filter(function (c) { return c.estado !== "silueta" && !comprendidas[c.numero]; })
        .map(function (c) { return c.numero; });
      var numero, regreso = false;
      if (vislumbradas.length && Math.random() < 0.25) {
        numero = vislumbradas[Math.floor(Math.random() * vislumbradas.length)];
        regreso = true;
      } else {
        var pesos = [], total = 0;
        for (var n = 1; n <= 52; n++) {
          var actual = mias.find(function (c) { return c.numero === n; });
          var peso = comprendidas[n] ? 1 : (!actual || actual.estado === "silueta") ? 10
            : actual.estado === "vislumbrada" ? 4 : 2;
          pesos.push(peso); total += peso;
        }
        var tiro = Math.random() * total;
        numero = 52;
        for (var i = 0; i < 52; i++) { tiro -= pesos[i]; if (tiro <= 0) { numero = i + 1; break; } }
        var previa = mias.find(function (c) { return c.numero === numero; });
        regreso = !!(previa && previa.veces > 0);
      }
      var fila = comprension.find(function (c) {
        return c.character_id === args.character_id && c.numero === numero; });
      if (!fila) {
        fila = { character_id: args.character_id, numero: numero, nombre: null,
          estado: "vislumbrada", nota: null, veces: 0, updated_at: ahora() };
        comprension.push(fila);
      }
      if (fila.estado === "silueta") fila.estado = "vislumbrada";
      fila.veces += 1; fila.updated_at = ahora();
      var des = desviacionDe(args.character_id);
      des.veces_perdido += 1; des.ultima_aldea = numero; des.salio_del_desvio = true;
      perdidas.push({ id: ++seq.perdida, character_id: args.character_id, numero: numero,
        regreso: regreso, created_at: ahora() });
      return { numero: numero, regreso: regreso, veces_perdido: des.veces_perdido };
    },
    regresarADesviacion: function (args) {
      personaje(args.character_id);
      var des = desviacionDe(args.character_id);
      des.regresos += 1;
      return { regresos: des.regresos };
    },
    saveComprension: function (args) {
      personaje(args.character_id);
      var fila = comprension.find(function (c) {
        return c.character_id === args.character_id && c.numero === args.numero; });
      if (!fila) {
        fila = { character_id: args.character_id, numero: args.numero, nombre: null,
          estado: args.estado, nota: null, veces: 0, updated_at: ahora() };
        comprension.push(fila);
      }
      if (args.nombre && args.nombre.trim()) fila.nombre = args.nombre.trim();
      if (args.nota !== undefined) fila.nota = args.nota.trim() || null;
      fila.estado = args.estado; fila.updated_at = ahora();
      return { ok: true };
    },
    generarArte: function (args) {
      if (ARTE[args.clave]) return { clave: args.clave, url: ARTE[args.clave] };
      throw new Error("Su apariencia todavía no se puede mostrar.");
    },
    ilustrarSolarpunk: function () { return { ilustradas: Object.keys(ARTE) }; },
    vistaPreviaAvatar: async function (args) {
      var rasgos = Object.assign({}, args || {});
      if (rasgos.character_id) {
        var c = characters.find(function (x) { return x.id === rasgos.character_id; });
        if (c) ["figura", "don", "objeto", "gesto", "caracteristicas"].forEach(function (k) {
          if (rasgos[k] === undefined) rasgos[k] = c[k];
        });
      }
      var url = await retrato(rasgos);
      return { avatar_url: url, blob_key: url };
    },
    generarAvatarViajero: async function (args) {
      var c = personaje(args.character_id);
      var url = await retrato(c);
      c.avatar_url = url;
      c.avatar_version = 2;
      c.updated_at = ahora();
      return { avatar_url: url, blob_key: url };
    }
  };
  window.fetch = async function (input, init) {
    var url = typeof input === "string" ? input : (input && input.url) || "";
    var method = (init && init.method) || (input && input.method) || "GET";
    if (method === "POST" && /\/actions(\?.*)?$/.test(url)) {
      try {
        var texto = init && init.body ? init.body
          : input && input.clone ? await input.clone().text() : "{}";
        var body = JSON.parse(texto || "{}");
        var fn = actions[body.action];
        if (!fn) throw new Error("Esa puerta no existe en esta visita.");
        var data = await fn(body.args || {});
        if (body.action !== "getState") guardarViaje();
        return new Response(JSON.stringify({ data: data }),
          { status: 200, headers: { "content-type": "application/json" } });
      } catch (e) {
        return new Response(JSON.stringify({ error: String((e && e.message) || e) }),
          { status: 200, headers: { "content-type": "application/json" } });
      }
    }
    if (url === PUERTITA_RETRATO) return fetchReal(input, init);
    return new Response(JSON.stringify({ error: "Esta visita no se conecta a ningún servidor." }),
      { status: 404, headers: { "content-type": "application/json" } });
  };
})();

(function () {
  "use strict";
  var activa = false;
  function mostrar(tipo) {
    if (activa) return;
    activa = true;
    var abre = tipo === "abre";
    var capa = document.createElement("div");
    capa.className = "transicion-cielo-solarpunk" + (abre ? "" : " cierra");
    capa.setAttribute("role", "status");
    capa.setAttribute("aria-label", abre ? "El eclipse abre el sendero hacia la Elección" : "El eclipse cierra este capítulo");
    var img = document.createElement("img");
    img.src = abre ? "assets/arte/eleccion.svg" : "assets/arte/desviacion.svg";
    img.alt = "";
    capa.appendChild(img);
    ["velo", "sendero", "eclipse"].forEach(function (clase) {
      var el = document.createElement("div");
      el.className = clase;
      capa.appendChild(el);
    });
    [[18, 62, 18], [28, 48, 12], [72, 55, 22], [82, 38, 14], [62, 70, 10], [38, 74, 16]].forEach(function (e) {
      var esfera = document.createElement("span");
      esfera.className = "esfera";
      esfera.style.left = e[0] + "%";
      esfera.style.top = e[1] + "%";
      esfera.style.width = e[2] + "px";
      esfera.style.height = e[2] + "px";
      capa.appendChild(esfera);
    });
    var texto = document.createElement("p");
    texto.textContent = abre ? "El eclipse abre el sendero" : "El eclipse cierra este capítulo";
    var detalle = document.createElement("small");
    detalle.textContent = abre ? "El cielo se mueve hacia la Elección" : "Las demás aldeas siguen en silueta";
    texto.appendChild(detalle);
    capa.appendChild(texto);
    document.body.appendChild(capa);
    window.setTimeout(function () { capa.remove(); activa = false; }, 2650);
  }
  document.addEventListener("click", function (evento) {
    var boton = evento.target && evento.target.closest ? evento.target.closest("button") : null;
    if (!boton) return;
    var texto = (boton.textContent || "").replace(/\s+/g, " ").trim();
    if (texto.indexOf("El custodio me lleva a La Aldea de la Elección") === 0) mostrar("abre");
    else if (texto === "Regresar a la desviación") mostrar("cierra");
  }, true);
})();
