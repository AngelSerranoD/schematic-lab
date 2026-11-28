// Schematic Lab — © 2026 Ángel Serrano Domínguez. Todos los derechos reservados.
// Ver LICENSE y NOTICE.

//! Nombres de los ítems en el idioma elegido, sacados de la instalación de
//! Minecraft del usuario (no se redistribuye nada).
//!
//! En las versiones modernas (1.13+) el inglés (`en_us.json`) está siempre
//! dentro del jar. Los demás idiomas los descarga el launcher como assets:
//! `<.minecraft>/assets/indexes/<id>.json` dice el hash de
//! `minecraft/lang/<mc>.json`, y el archivo está en
//! `<.minecraft>/assets/objects/<hash[..2]>/<hash>`. Lo que falte en el idioma
//! queda en inglés.
//!
//! El formato antiguo `.lang` (≤1.12) no se lee: sus claves
//! (`tile.stonebrick.name`) no coinciden con los ids modernos, así que daría
//! nombres equivocados.
//!
//! Si no se encuentra nada, el mapa sale vacío (el frontend humaniza el id).

use std::collections::HashMap;
use std::fs;
use std::path::{Path, PathBuf};

use serde::{Deserialize, Serialize};
use serde_json::{Map, Value};

/// Versión del formato de `nombres_<mc>.json` en la caché.
pub const ESQUEMA_NOMBRES: u32 = 2;

/// Idioma que trae el jar y al que se vuelve si falta otro.
pub const INGLES: &str = "en_us";

/// Entrada del idioma dentro del jar.
const LANG_JAR: &str = "assets/minecraft/lang/en_us.json";

/// Contenido de `nombres_<mc>.json`.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CacheNombres {
    pub esquema: u32,
    pub version: String,
    pub idioma: String,
    pub nombres: HashMap<String, String>,
}

/// Archivo de la caché de un idioma, junto al atlas de la versión.
pub fn archivo_cache(mc: &str) -> String {
    format!("nombres_{}.json", normalizar(mc))
}

/// Código de idioma de Minecraft seguro (`de_de`); cualquier otra cosa es
/// inglés (va en un nombre de archivo y en una clave del índice).
pub fn normalizar(mc: &str) -> &str {
    let valido =
        (2..=12).contains(&mc.len()) && mc.bytes().all(|b| b.is_ascii_lowercase() || b == b'_');
    if valido { mc } else { INGLES }
}

/// Nombres de una versión a partir de la ruta de su jar
/// (`<.minecraft>/versions/<v>/<v>.jar`), en inglés. Vacío si no hay `en_us.json`.
pub fn leer(jar: &Path) -> HashMap<String, String> {
    desde_jar(jar)
        .and_then(|b| serde_json::from_slice::<Map<String, Value>>(&b).ok())
        .map(|lang| mapa(&lang))
        .unwrap_or_default()
}

/// Nombres en el idioma `mc` (`de_de`): los ingleses del jar pisados por los
/// del idioma. Si el idioma no está descargado, el mapa inglés; nunca falla.
pub fn leer_idioma(jar: &Path, mc: &str) -> HashMap<String, String> {
    leer_idioma_completo(jar, mc).0
}

/// Como [`leer_idioma`], y además si el idioma pedido se encontró (para no
/// guardar en la caché un mapa inglés con nombre de otro idioma).
pub fn leer_idioma_completo(jar: &Path, mc: &str) -> (HashMap<String, String>, bool) {
    let mut nombres = leer(jar);
    let mc = normalizar(mc);
    if mc == INGLES {
        return (nombres, true);
    }
    match traduccion(jar, mc) {
        Some(t) => {
            nombres.extend(t);
            (nombres, true)
        }
        None => (nombres, false),
    }
}

/// `minecraft:<x>` → nombre, desde las claves `item.minecraft.<x>` y
/// `block.minecraft.<x>` (si están las dos, gana la de ítem). Las claves con
/// más puntos (`block.minecraft.banner.base.black`…) no son ítems y se saltan.
pub fn mapa(lang: &Map<String, Value>) -> HashMap<String, String> {
    let mut nombres = HashMap::new();
    for prefijo in ["block.minecraft.", "item.minecraft."] {
        for (clave, valor) in lang {
            let (Some(id), Some(texto)) = (clave.strip_prefix(prefijo), valor.as_str()) else {
                continue;
            };
            if id.is_empty() || id.contains('.') || texto.is_empty() {
                continue;
            }
            // Los de ítem van después y pisan a los de bloque.
            nombres.insert(format!("minecraft:{id}"), texto.to_string());
        }
    }
    nombres
}

/// Mapa del idioma `mc` desde los assets del launcher, o `None`.
fn traduccion(jar: &Path, mc: &str) -> Option<HashMap<String, String>> {
    let dir_version = jar.parent()?;
    let id_version = jar.file_stem()?.to_str()?;
    // <.minecraft>/versions/<v>/<v>.jar
    let raiz = dir_version.parent()?.parent()?;
    let indice = id_indice(&raiz.join("versions"), id_version, 0)?;
    let indice = leer_json(
        &raiz
            .join("assets")
            .join("indexes")
            .join(format!("{indice}.json")),
    )?;
    let hash = indice
        .get("objects")?
        .get(format!("minecraft/lang/{mc}.json"))?
        .get("hash")?
        .as_str()?;
    if hash.len() < 3 || !hash.bytes().all(|b| b.is_ascii_hexdigit()) {
        return None;
    }
    let objeto: PathBuf = raiz
        .join("assets")
        .join("objects")
        .join(&hash[..2])
        .join(hash);
    let lang = leer_json(&objeto)?;
    let t = mapa(lang.as_object()?);
    (!t.is_empty()).then_some(t)
}

/// `assetIndex.id` del JSON de la versión; si no lo tiene, el de la versión
/// de la que hereda (`inheritsFrom`, típico de Fabric y Forge).
fn id_indice(versiones: &Path, id: &str, profundidad: u8) -> Option<String> {
    if profundidad > 4 {
        return None;
    }
    let json = leer_json(&versiones.join(id).join(format!("{id}.json")))?;
    if let Some(i) = json
        .get("assetIndex")
        .and_then(|a| a.get("id"))
        .and_then(Value::as_str)
    {
        return Some(i.to_string());
    }
    let padre = json.get("inheritsFrom")?.as_str()?;
    id_indice(versiones, padre, profundidad + 1)
}

fn leer_json(ruta: &Path) -> Option<Value> {
    serde_json::from_slice(&fs::read(ruta).ok()?).ok()
}

fn desde_jar(jar: &Path) -> Option<Vec<u8>> {
    let f = fs::File::open(jar).ok()?;
    let mut zip = zip::ZipArchive::new(std::io::BufReader::new(f)).ok()?;
    let mut e = zip.by_name(LANG_JAR).ok()?;
    let declarado = e.size();
    super::leer_entrada_jar(&mut e, declarado).ok()
}
