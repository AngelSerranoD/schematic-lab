// Schematic Lab — © 2026 Ángel Serrano Domínguez. Todos los derechos reservados.
// Requiere la app abierta con WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS=--remote-debugging-port=9333.
// Capturas de la Store en los 37 idiomas: node capturas-store.mjs <carpetaSalida> [idiomas...]
import fs from "node:fs";
import path from "node:path";

const SALIDA = process.argv[2];
const SOLO = process.argv.slice(3);

const lista = await (await fetch("http://127.0.0.1:9333/json/list")).json();
const ws = new WebSocket(lista.find((p) => p.type === "page").webSocketDebuggerUrl);
let id = 0;
const pend = new Map();
ws.onmessage = (m) => {
  const d = JSON.parse(m.data);
  if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); }
};
await new Promise((r) => (ws.onopen = r));
const call = (method, params = {}) =>
  new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (expr) => {
  const r = await call("Runtime.evaluate", { expression: `(async()=>{${expr}})()`, awaitPromise: true, returnByValue: true });
  if (r.result?.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails));
  return r.result?.result?.value;
};
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const shot = async (ruta) => {
  const r = await call("Page.captureScreenshot", { format: "png" });
  fs.writeFileSync(ruta, Buffer.from(r.result.data, "base64"));
};
const clic = async (x, y, mods = 0) => {
  for (const type of ["mouseMoved", "mousePressed", "mouseReleased"])
    await call("Input.dispatchMouseEvent", { type, x, y, button: "left", clickCount: 1, modifiers: mods });
};
const tecla = async (key, code, keyCode) => {
  for (const type of ["keyDown", "keyUp"])
    await call("Input.dispatchKeyEvent", { type, key, code, windowsVirtualKeyCode: keyCode });
};
const inv = (cmd, args) => ev(`return await window.__TAURI_INTERNALS__.invoke(${JSON.stringify(cmd)}, ${JSON.stringify(args ?? {})});`);

// Nombres de la biblioteca traducidos (ids de la biblioteca de pruebas).
const IDS = {
  mcedit: "ce74879b-e5f9-48f6-b596-ff40f5e3878a",
  nbt: "13841633-16e3-4460-8cf7-58fc7219b14e",
  v3: "26460999-bcb1-47c4-b675-0cd2f7769d10",
  v2: "90189b34-cecf-4097-9c2f-db431e170c1c",
  dos: "1b001886-2285-49d4-a383-cdf089c5f990",
  casita: "677b87c3-e44e-4fd2-b504-d38bbca6bde3",
};
const NOMBRES = {
  es: ["Bloques MCEdit", "Estructura NBT", "Sponge v3 pequeño", "Sponge v2 grande", "Dos regiones", "Casita de prueba"],
  en: ["MCEdit Blocks", "NBT Structure", "Small Sponge v3", "Large Sponge v2", "Two Regions", "Test House"],
  fr: ["Blocs MCEdit", "Structure NBT", "Petit Sponge v3", "Grand Sponge v2", "Deux régions", "Maison de test"],
  de: ["MCEdit-Blöcke", "NBT-Struktur", "Kleines Sponge v3", "Großes Sponge v2", "Zwei Regionen", "Testhaus"],
  it: ["Blocchi MCEdit", "Struttura NBT", "Sponge v3 piccolo", "Sponge v2 grande", "Due regioni", "Casetta di prova"],
  "pt-BR": ["Blocos MCEdit", "Estrutura NBT", "Sponge v3 pequeno", "Sponge v2 grande", "Duas regiões", "Casinha de teste"],
  nl: ["MCEdit-blokken", "NBT-structuur", "Kleine Sponge v3", "Grote Sponge v2", "Twee regio's", "Testhuisje"],
  pl: ["Bloki MCEdit", "Struktura NBT", "Mały Sponge v3", "Duży Sponge v2", "Dwa regiony", "Domek testowy"],
  ru: ["Блоки MCEdit", "Структура NBT", "Малый Sponge v3", "Большой Sponge v2", "Два региона", "Тестовый домик"],
  uk: ["Блоки MCEdit", "Структура NBT", "Малий Sponge v3", "Великий Sponge v2", "Два регіони", "Тестовий будиночок"],
  tr: ["MCEdit Blokları", "NBT Yapısı", "Küçük Sponge v3", "Büyük Sponge v2", "İki Bölge", "Deneme Evi"],
  "zh-CN": ["MCEdit 方块", "NBT 结构", "小型 Sponge v3", "大型 Sponge v2", "两个区域", "测试小屋"],
  ja: ["MCEdit のブロック", "NBT 構造物", "Sponge v3（小）", "Sponge v2（大）", "2 つの領域", "テスト用の家"],
  ko: ["MCEdit 블록", "NBT 구조물", "작은 Sponge v3", "큰 Sponge v2", "두 영역", "테스트 집"],
  vi: ["Khối MCEdit", "Cấu trúc NBT", "Sponge v3 nhỏ", "Sponge v2 lớn", "Hai vùng", "Nhà thử nghiệm"],
  "zh-TW": ["MCEdit 方塊", "NBT 結構", "小型 Sponge v3", "大型 Sponge v2", "兩個區域", "測試小屋"],
  sv: ["MCEdit-block", "NBT-struktur", "Liten Sponge v3", "Stor Sponge v2", "Två regioner", "Testhus"],
  fi: ["MCEdit-lohkot", "NBT-rakenne", "Pieni Sponge v3", "Suuri Sponge v2", "Kaksi aluetta", "Testitalo"],
  da: ["MCEdit-blokke", "NBT-struktur", "Lille Sponge v3", "Stor Sponge v2", "To regioner", "Testhus"],
  nb: ["MCEdit-blokker", "NBT-struktur", "Liten Sponge v3", "Stor Sponge v2", "To regioner", "Testhus"],
  cs: ["Bloky MCEdit", "Struktura NBT", "Malý Sponge v3", "Velký Sponge v2", "Dvě oblasti", "Zkušební domek"],
  sk: ["Bloky MCEdit", "Štruktúra NBT", "Malý Sponge v3", "Veľký Sponge v2", "Dve oblasti", "Skúšobný domček"],
  hu: ["MCEdit-blokkok", "NBT-szerkezet", "Kis Sponge v3", "Nagy Sponge v2", "Két régió", "Próbaház"],
  ro: ["Blocuri MCEdit", "Structură NBT", "Sponge v3 mic", "Sponge v2 mare", "Două regiuni", "Căsuță de test"],
  el: ["Μπλοκ MCEdit", "Δομή NBT", "Μικρό Sponge v3", "Μεγάλο Sponge v2", "Δύο περιοχές", "Σπιτάκι δοκιμής"],
  bg: ["Блокове MCEdit", "Структура NBT", "Малък Sponge v3", "Голям Sponge v2", "Два региона", "Тестова къщичка"],
  hr: ["MCEdit blokovi", "NBT struktura", "Mali Sponge v3", "Veliki Sponge v2", "Dvije regije", "Probna kućica"],
  "sr-Latn": ["MCEdit blokovi", "NBT struktura", "Mali Sponge v3", "Veliki Sponge v2", "Dve regije", "Probna kućica"],
  sl: ["Bloki MCEdit", "Struktura NBT", "Majhen Sponge v3", "Velik Sponge v2", "Dve regiji", "Preizkusna hišica"],
  lt: ["MCEdit blokai", "NBT struktūra", "Mažas Sponge v3", "Didelis Sponge v2", "Du regionai", "Bandomasis namelis"],
  lv: ["MCEdit bloki", "NBT struktūra", "Mazs Sponge v3", "Liels Sponge v2", "Divi reģioni", "Izmēģinājuma mājiņa"],
  et: ["MCEdit'i plokid", "NBT struktuur", "Väike Sponge v3", "Suur Sponge v2", "Kaks piirkonda", "Katsemaja"],
  "pt-PT": ["Blocos MCEdit", "Estrutura NBT", "Sponge v3 pequeno", "Sponge v2 grande", "Duas regiões", "Casinha de teste"],
  th: ["บล็อก MCEdit", "โครงสร้าง NBT", "Sponge v3 ขนาดเล็ก", "Sponge v2 ขนาดใหญ่", "สองภูมิภาค", "บ้านทดสอบ"],
  id: ["Blok MCEdit", "Struktur NBT", "Sponge v3 kecil", "Sponge v2 besar", "Dua wilayah", "Rumah uji coba"],
  ar: ["كتل MCEdit", "بنية NBT", "Sponge v3 صغير", "Sponge v2 كبير", "منطقتان", "بيت تجريبي"],
  he: ["בלוקים של MCEdit", "מבנה NBT", "Sponge v3 קטן", "Sponge v2 גדול", "שני אזורים", "בית ניסוי"],
};
const CLAVES = Object.keys(IDS);
const renombrarTodo = async (idioma) => {
  for (let i = 0; i < CLAVES.length; i++) await inv("renombrar", { id: IDS[CLAVES[i]], nombre: NOMBRES[idioma][i] });
};

const ajustesOriginales = await inv("ajustes");
await call("Emulation.setDeviceMetricsOverride", { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });

const ponerIdioma = async (idioma) => {
  await inv("guardar_ajustes", { ajustes: { ...ajustesOriginales, idioma, tema: ajustesOriginales.tema } });
  await renombrarTodo(idioma);
  await ev(`localStorage.setItem("schematiclab.idioma", ${JSON.stringify(idioma)}); location.reload();`).catch(() => {});
  await espera(3500);
};

// Centro del elemento que cumpla el selector y, si se da, contenga el texto.
const centro = (sel, texto, n = 0) => ev(`
  const els = [...document.querySelectorAll(${JSON.stringify(sel)})]
    .filter(e => e.offsetParent && (${JSON.stringify(texto ?? "")} === "" || e.textContent.includes(${JSON.stringify(texto ?? "")})));
  const e = els[${n}]; if (!e) return null;
  const r = e.getBoundingClientRect(); return [r.x + r.width/2, r.y + r.height/2];`);

const modo = SOLO[0] === "--explorar";
if (modo) {
  // Solo para ver el DOM.
  console.log(await ev(`return document.body.innerText.slice(0, 1500)`));
  ws.close();
  process.exit(0);
}

const idiomas = SOLO.length ? SOLO : Object.keys(NOMBRES);
try {
  for (const idioma of idiomas) {
    const dir = path.join(SALIDA, idioma);
    fs.mkdirSync(dir, { recursive: true });
    await ponerIdioma(idioma);

    // Abre la casita (última tarjeta por nombre).
    const tarjeta = await centro("button, [role=button], a, article, li", NOMBRES[idioma][5]);
    if (!tarjeta) throw new Error(`${idioma}: no encuentro la tarjeta`);
    await clic(...tarjeta);
    await espera(4000);
    const tab0 = await ev("const t=[...document.querySelectorAll('[role=tab]')].filter(e=>e.offsetParent); const r=t[0].getBoundingClientRect(); return [r.x+r.width/2,r.y+r.height/2];");
    await clic(...tab0);
    await espera(1500);
    await shot(path.join(dir, "02-visor-3d.png"));

    // Pestaña Materiales: la segunda pestaña del panel lateral.
    const tab = await ev(`const t=[...document.querySelectorAll('[role=tab]')].filter(e=>e.offsetParent); const e=t[1]; if(!e) return null; const r=e.getBoundingClientRect(); return [r.x+r.width/2,r.y+r.height/2];`);
    if (!tab) throw new Error(`${idioma}: no encuentro la pestaña de materiales`);
    await clic(...tab);
    await espera(2500);
    await shot(path.join(dir, "03-materiales.png"));

    // Modo Modificar (tecla M) y clic en un bloque.
    await clic(700, 600); // foco al visor
    await espera(300);
    await tecla("m", "KeyM", 77);
    await espera(1200);
    await clic(700, 560);
    await espera(2500);
    await shot(path.join(dir, "04-modificar.png"));

    // Vuelta a la biblioteca (Esc dos veces: deselecciona y sale).
    for (let i = 0; i < 5 && !(await centro("*", NOMBRES[idioma][0])); i++) {
      await tecla("Escape", "Escape", 27);
      await espera(800);
    }
    if (!(await centro("*", NOMBRES[idioma][0]))) throw new Error(`${idioma}: no vuelvo a la biblioteca`);
    for (let i = 0; i < 40; i++) {
      const n = await ev("return [...document.querySelectorAll('img')].filter(i=>i.complete&&i.naturalWidth>0&&i.offsetParent).length");
      if (n >= 6) break;
      await espera(500);
    }
    // Miniaturas reales (PNG ya generados por la app), en el orden de la lista.
    const entradas = await inv("listar");
    const datos = entradas.map((e) => fs.readFileSync(e.miniatura.ruta).toString("base64"));
    await ev(`
      const datos = ${JSON.stringify(datos)};
      const huecos = [...document.querySelectorAll('div.miniatura')];
      huecos.forEach((h, i) => {
        const b = Uint8Array.from(atob(datos[i]), c => c.charCodeAt(0));
        const img = document.createElement('img');
        img.className = 'miniatura-imagen'; img.alt = '';
        img.src = URL.createObjectURL(new Blob([b], { type: 'image/png' }));
        h.replaceWith(img);
      });
      document.activeElement?.blur();
      await new Promise(r => setTimeout(r, 500));
      return huecos.length;`);
    await call("Input.dispatchMouseEvent", { type: "mouseMoved", x: 1700, y: 900 });
    await espera(1000);
    await shot(path.join(dir, "01-biblioteca.png"));
    console.log("hecho", idioma);
  }
} finally {
  await inv("guardar_ajustes", { ajustes: ajustesOriginales });
  await renombrarTodo("es");
  await ev(`localStorage.setItem("schematiclab.idioma", ${JSON.stringify(ajustesOriginales.idioma)}); location.reload();`).catch(() => {});
  await call("Emulation.clearDeviceMetricsOverride");
  ws.close();
}
