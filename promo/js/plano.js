// Schematic Lab — trailer promocional.
// © 2026 Ángel Serrano Domínguez. Todos los derechos reservados.
// Ver LICENSE y NOTICE en la raíz del repositorio.

/**
 * Dibujante de la Test House en «plano técnico»: proyección axonométrica
 * (ortográfica), caras planas con el color de cada bloque y filete de 1 px.
 * Algoritmo del pintor sobre caras de un bloque como máximo (las parte
 * scripts/preparar.mjs), así que el orden por profundidad del centro basta.
 *
 * Todo es función pura de los parámetros: sirve para cualquier fotograma
 * buscado en cualquier orden (contrato de HyperFrames).
 */
(function () {
  const NORMALES = [
    [0, 1, 0], [0, -1, 0], [0, 0, -1], [0, 0, 1], [-1, 0, 0], [1, 0, 0],
  ];
  // Luz fija en el espacio de la vista: desde arriba a la izquierda, algo de frente.
  const LUZ = (() => {
    const v = [-0.45, 0.8, 0.4];
    const m = Math.hypot(...v);
    return v.map((x) => x / m);
  })();

  /** Ajusta el canvas a su tamaño CSS (1 px de canvas = 1 px de vídeo). */
  function preparar(canvas) {
    const w = canvas.clientWidth || Number(canvas.getAttribute("width"));
    const h = canvas.clientHeight || Number(canvas.getAttribute("height"));
    if (canvas.width !== w) canvas.width = w;
    if (canvas.height !== h) canvas.height = h;
    return canvas.getContext("2d");
  }

  /**
   * @param {HTMLCanvasElement} canvas
   * @param {object} o
   *   yaw, pitch: grados · escala: px por bloque · cx, cy: centro en pantalla
   *   capa(y) → { dy: bloques de desplazamiento vertical, a: opacidad 0..1 }
   *   corte: última capa visible (las de encima no se dibujan) · tema: "papel" | "oscuro"
   *   suelo: dibujar la huella del modelo como rejilla (0..1, opacidad)
   */
  function dibujar(canvas, o) {
    const datos = window.CASITA;
    const ctx = preparar(canvas);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (!datos) return;

    const [tx, ty, tz] = datos.tamano;
    const centro = [tx / 2, ty / 2, tz / 2];
    const yaw = (o.yaw * Math.PI) / 180;
    const pitch = (o.pitch * Math.PI) / 180;
    const cyw = Math.cos(yaw), syw = Math.sin(yaw);
    const cp = Math.cos(pitch), sp = Math.sin(pitch);

    // Giro alrededor de Y (yaw) y después alrededor de X (pitch). Vista hacia −Z.
    const girar = (x, y, z) => {
      const x1 = x * cyw + z * syw;
      const z1 = -x * syw + z * cyw;
      const y2 = y * cp - z1 * sp;
      const z2 = y * sp + z1 * cp;
      return [x1, y2, z2];
    };
    const proyectar = (v, dy) => {
      const r = girar(v[0] - centro[0], v[1] - centro[1] + dy, v[2] - centro[2]);
      return [o.cx + r[0] * o.escala, o.cy - r[1] * o.escala, r[2]];
    };

    const oscuro = o.tema === "oscuro";
    const filete = oscuro ? "rgba(10, 8, 4, 0.55)" : "rgba(48, 38, 26, 0.6)";

    // Huella en el suelo: rejilla de un bloque, como el papel milimetrado.
    if (o.suelo > 0) {
      ctx.save();
      ctx.globalAlpha = o.suelo;
      ctx.lineWidth = 1;
      ctx.strokeStyle = oscuro ? "rgba(179, 218, 168, 0.22)" : "rgba(114, 91, 49, 0.35)";
      ctx.beginPath();
      for (let i = -2; i <= tx + 2; i++) {
        const a = proyectar([i, 0, -2], 0), b = proyectar([i, 0, tz + 2], 0);
        ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]);
      }
      for (let k = -2; k <= tz + 2; k++) {
        const a = proyectar([-2, 0, k], 0), b = proyectar([tx + 2, 0, k], 0);
        ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]);
      }
      ctx.stroke();
      ctx.restore();
    }

    const lista = [];
    for (const f of datos.caras) {
      if (o.corte != null && f.y > o.corte) continue;
      const capa = o.capa ? o.capa(f.y) : { dy: 0, a: 1 };
      if (capa.a <= 0.001) continue;
      // Caras traseras fuera (las plantas en cruz se dibujan siempre).
      let luz = 0.78;
      if (f.n < 6) {
        const n = NORMALES[f.n];
        const nr = girar(n[0], n[1], n[2]);
        if (nr[2] <= 0.0001) continue;
        luz = 0.5 + 0.5 * Math.max(0, nr[0] * LUZ[0] + nr[1] * LUZ[1] + nr[2] * LUZ[2]);
      }
      const pts = f.p.map((v) => proyectar(v, capa.dy));
      const z = pts.reduce((s, q) => s + q[2], 0) / pts.length;
      lista.push({ pts, z, f, luz, a: capa.a });
    }
    // Tapas de sección: la cara de arriba de cada celda maciza tapada por otra maciza,
    // solo en las capas que pida `o.tapa(y)` (la cortada o la última montada).
    if (o.tapa && datos.solidas) {
      if (!datos._macizas) datos._macizas = new Set(datos.solidas.map((c) => c.join(",")));
      const arriba = girar(0, 1, 0);
      if (arriba[2] > 0.0001) {
        const luzTapa = 0.5 + 0.5 * Math.max(0, arriba[0] * LUZ[0] + arriba[1] * LUZ[1] + arriba[2] * LUZ[2]);
        for (const [x, y, z] of datos.solidas) {
          if (!o.tapa(y) || !datos._macizas.has(`${x},${y + 1},${z}`)) continue;
          if (o.corte != null && y > o.corte) continue;
          const capa = o.capa ? o.capa(y) : { dy: 0, a: 1 };
          if (capa.a <= 0.001) continue;
          const pts = [[x, y + 1, z], [x + 1, y + 1, z], [x + 1, y + 1, z + 1], [x, y + 1, z + 1]].map((v) => proyectar(v, capa.dy));
          const zc = pts.reduce((s, q) => s + q[2], 0) / 4;
          lista.push({ pts, z: zc, f: { c: [170, 188, 109], t: 0 }, luz: Math.min(1, luzTapa + 0.1), a: capa.a });
        }
      }
    }
    lista.sort((a, b) => a.z - b.z);

    ctx.lineWidth = 1;
    ctx.lineJoin = "round";
    for (const { pts, f, luz, a } of lista) {
      const [r, g, b] = f.c;
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.closePath();
      ctx.globalAlpha = a * (f.t ? 0.38 : 1);
      ctx.fillStyle = `rgb(${Math.round(r * luz)}, ${Math.round(g * luz)}, ${Math.round(b * luz)})`;
      ctx.fill();
      ctx.globalAlpha = a * (f.t ? 0.7 : 1);
      ctx.strokeStyle = filete;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  /** Muelle cerrado de t ≥ 0 (amortiguación ζ, frecuencia w): 0 → 1 con rebote. */
  function muelle(t, zeta = 0.5, w = 14) {
    if (t <= 0) return 0;
    const wd = w * Math.sqrt(1 - zeta * zeta);
    return 1 - Math.exp(-zeta * w * t) * (Math.cos(wd * t) + ((zeta * w) / wd) * Math.sin(wd * t));
  }

  window.PlanoCasita = { dibujar, muelle };
})();
