// Schematic Lab — © 2026 Ángel Serrano Domínguez. Todos los derechos reservados.
// Ver LICENSE y NOTICE.

//! Errores de la aplicación. Llegan al frontend como
//! `{ "tipo", "mensaje", "clave", "args" }`: `mensaje` es el texto en español
//! (respaldo) y `clave` + `args`, lo que el frontend traduce (docs/idiomas.md).
//! Los args que acaban en `Clave` son a su vez claves y se traducen antes.

use std::collections::BTreeMap;
use std::fmt;
use std::io;

use serde::ser::SerializeStruct;
use serde::{Serialize, Serializer};

use crate::schematic::{ErrorEscritura, ErrorSchematic};

/// Texto para el usuario con su clave de traducción y sus variables.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Mensaje {
    pub clave: &'static str,
    pub args: Vec<(&'static str, String)>,
    /// Texto en español (respaldo y `Display`).
    pub texto: String,
}

impl Mensaje {
    pub fn new(clave: &'static str, texto: impl Into<String>) -> Self {
        Mensaje {
            clave,
            args: Vec::new(),
            texto: texto.into(),
        }
    }

    pub fn arg(mut self, k: &'static str, v: impl ToString) -> Self {
        self.args.push((k, v.to_string()));
        self
    }
}

impl fmt::Display for Mensaje {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.write_str(&self.texto)
    }
}

#[derive(Debug, thiserror::Error)]
pub enum ErrorApp {
    #[error("{}", con_detalle(format!("El archivo «{archivo}» está dañado o incompleto"), detalle))]
    ArchivoCorrupto {
        archivo: String,
        detalle: Option<String>,
    },

    #[error("El archivo «{archivo}» es demasiado grande: {detalle}.")]
    DemasiadoGrande { archivo: String, detalle: String },

    #[error(
        "El archivo «{archivo}» no es un schematic que se pueda abrir (.litematic, .schem, .schematic o .nbt)."
    )]
    FormatoDesconocido { archivo: String },

    #[error("Ese schematic no está en la biblioteca.")]
    NoEncontrado,

    #[error("El schematic no tiene ninguna región llamada «{nombre}».")]
    RegionNoEncontrada { nombre: String },

    #[error(
        "No se encuentra el archivo de «{nombre}» dentro de la biblioteca; puede que se haya borrado a mano."
    )]
    ArchivoPerdido { nombre: String },

    #[error("{0}")]
    NombreInvalido(Mensaje),

    #[error("No se ha podido {accion}: {}.", motivo_io(fuente).1)]
    Io {
        /// Qué se intentaba hacer (clave `accion.*`).
        accion: Mensaje,
        #[source]
        fuente: io::Error,
    },

    #[error("Ha fallado la base de datos de la biblioteca.")]
    BaseDatos(#[from] rusqlite::Error),

    #[error("No se ha podido mover «{nombre}» a la Papelera.")]
    Papelera { nombre: String, detalle: String },

    #[error(
        "La biblioteca la creó una versión más nueva de Schematic Lab; actualiza la aplicación."
    )]
    VersionBiblioteca,

    /// La carpeta `.minecraft` elegida en los ajustes no vale.
    #[error("{0}")]
    CarpetaMinecraft(Mensaje),

    /// La imagen que manda el frontend como miniatura no vale (el mensaje es
    /// el motivo, clave `motivoMiniatura.*`).
    #[error("La miniatura no es válida: {0}.")]
    MiniaturaInvalida(Mensaje),

    /// Un cambio, un reemplazo o un block state que manda el frontend no vale
    /// (texto para el usuario).
    #[error("{0}")]
    EdicionInvalida(Mensaje),

    #[error("Esa versión ya no está en el historial del schematic.")]
    VersionNoEncontrada,

    #[error("Error interno de la aplicación.")]
    Interno(String),
}

fn con_detalle(base: String, detalle: &Option<String>) -> String {
    match detalle {
        Some(d) => format!("{base}: {d}."),
        None => format!("{base}."),
    }
}

/// Motivo de un error de E/S: (clave, texto en español). El texto del sistema
/// puede venir en inglés, así que no se usa.
fn motivo_io(e: &io::Error) -> (&'static str, &'static str) {
    match e.kind() {
        io::ErrorKind::NotFound => ("io.noExiste", "no existe"),
        io::ErrorKind::PermissionDenied => ("io.sinPermiso", "no hay permiso"),
        io::ErrorKind::AlreadyExists => ("io.yaExiste", "ya existe"),
        io::ErrorKind::StorageFull => ("io.discoLleno", "el disco está lleno"),
        io::ErrorKind::IsADirectory => ("io.esCarpeta", "es una carpeta, no un archivo"),
        io::ErrorKind::InvalidFilename => ("io.nombreNoValido", "el nombre no es válido"),
        _ => ("io.otro", "error del sistema de archivos"),
    }
}

impl ErrorApp {
    /// Identificador estable para el frontend.
    pub fn tipo(&self) -> &'static str {
        match self {
            ErrorApp::ArchivoCorrupto { .. } => "archivoCorrupto",
            ErrorApp::DemasiadoGrande { .. } => "demasiadoGrande",
            ErrorApp::FormatoDesconocido { .. } => "formatoDesconocido",
            ErrorApp::NoEncontrado => "noEncontrado",
            ErrorApp::RegionNoEncontrada { .. } => "regionNoEncontrada",
            ErrorApp::ArchivoPerdido { .. } => "archivoPerdido",
            ErrorApp::NombreInvalido(_) => "nombreInvalido",
            ErrorApp::Io { .. } => "io",
            ErrorApp::BaseDatos(_) => "baseDatos",
            ErrorApp::Papelera { .. } => "papelera",
            ErrorApp::VersionBiblioteca => "versionBiblioteca",
            ErrorApp::CarpetaMinecraft(_) => "carpetaMinecraft",
            ErrorApp::MiniaturaInvalida(_) => "miniaturaInvalida",
            ErrorApp::EdicionInvalida(_) => "edicionInvalida",
            ErrorApp::VersionNoEncontrada => "versionNoEncontrada",
            ErrorApp::Interno(_) => "interno",
        }
    }

    /// Error de E/S en una acción sin variables (`accion_clave` = `accion.*`).
    pub fn io(accion_clave: &'static str, texto: impl Into<String>, fuente: io::Error) -> Self {
        ErrorApp::io_con(Mensaje::new(accion_clave, texto), fuente)
    }

    /// Error de E/S en una acción con variables («leer «{nombre}»»…).
    pub fn io_con(accion: Mensaje, fuente: io::Error) -> Self {
        ErrorApp::Io { accion, fuente }
    }

    /// Clave de traducción y sus variables. `detalle` es texto técnico en
    /// español: el frontend solo lo enseña con el idioma en español.
    pub fn clave_y_args(&self) -> (&'static str, Vec<(&'static str, String)>) {
        let a = |k: &'static str, v: &str| (k, v.to_string());
        match self {
            ErrorApp::ArchivoCorrupto { archivo, detalle } => {
                let mut args = vec![a("archivo", archivo)];
                if let Some(d) = detalle {
                    args.push(a("detalle", d));
                }
                ("error.archivoCorrupto", args)
            }
            ErrorApp::DemasiadoGrande { archivo, detalle } => (
                "error.demasiadoGrande",
                vec![a("archivo", archivo), a("detalle", detalle)],
            ),
            ErrorApp::FormatoDesconocido { archivo } => {
                ("error.formatoDesconocido", vec![a("archivo", archivo)])
            }
            ErrorApp::NoEncontrado => ("error.noEncontrado", vec![]),
            ErrorApp::RegionNoEncontrada { nombre } => {
                ("error.regionNoEncontrada", vec![a("nombre", nombre)])
            }
            ErrorApp::ArchivoPerdido { nombre } => {
                ("error.archivoPerdido", vec![a("nombre", nombre)])
            }
            ErrorApp::NombreInvalido(m)
            | ErrorApp::CarpetaMinecraft(m)
            | ErrorApp::EdicionInvalida(m) => (m.clave, m.args.clone()),
            ErrorApp::MiniaturaInvalida(m) => {
                let mut args = vec![a("motivoClave", m.clave)];
                args.extend(m.args.iter().cloned());
                ("error.miniaturaInvalida", args)
            }
            ErrorApp::Io { accion, fuente } => {
                let mut args = vec![
                    a("accionClave", accion.clave),
                    a("motivoClave", motivo_io(fuente).0),
                ];
                args.extend(accion.args.iter().cloned());
                ("error.io", args)
            }
            ErrorApp::BaseDatos(_) => ("error.baseDatos", vec![]),
            ErrorApp::Papelera { nombre, .. } => ("error.papelera", vec![a("nombre", nombre)]),
            ErrorApp::VersionBiblioteca => ("error.versionBiblioteca", vec![]),
            ErrorApp::VersionNoEncontrada => ("error.versionNoEncontrada", vec![]),
            ErrorApp::Interno(_) => ("error.interno", vec![]),
        }
    }

    /// Traduce un error del escritor de .litematic.
    pub fn de_escritura(e: ErrorEscritura) -> Self {
        match e {
            ErrorEscritura::Io(fuente) => {
                ErrorApp::io("accion.guardarSchematic", "guardar el schematic", fuente)
            }
            ErrorEscritura::Invalido(d) => ErrorApp::EdicionInvalida(
                Mensaje::new(
                    "error.edicionInvalida.litematic",
                    format!("No se puede guardar como .litematic: {d}."),
                )
                .arg("detalle", &d),
            ),
            ErrorEscritura::Nbt(d) => ErrorApp::Interno(d),
        }
    }

    /// Traduce un error del lector de schematics, con el nombre del archivo.
    pub fn de_schematic(e: ErrorSchematic, archivo: &str) -> Self {
        let archivo = archivo.to_string();
        match e {
            ErrorSchematic::Corrupto { .. } => ErrorApp::ArchivoCorrupto {
                archivo,
                detalle: None,
            },
            ErrorSchematic::Invalido(d) => ErrorApp::ArchivoCorrupto {
                archivo,
                detalle: Some(d),
            },
            ErrorSchematic::DemasiadoGrande(detalle) => {
                ErrorApp::DemasiadoGrande { archivo, detalle }
            }
            ErrorSchematic::FormatoDesconocido => ErrorApp::FormatoDesconocido { archivo },
        }
    }
}

impl Serialize for ErrorApp {
    fn serialize<S: Serializer>(&self, s: S) -> Result<S::Ok, S::Error> {
        let (clave, args) = self.clave_y_args();
        let args: BTreeMap<&str, String> = args.into_iter().collect();
        let mut e = s.serialize_struct("ErrorApp", 4)?;
        e.serialize_field("tipo", self.tipo())?;
        e.serialize_field("mensaje", &self.to_string())?;
        e.serialize_field("clave", clave)?;
        e.serialize_field("args", &args)?;
        e.end()
    }
}

#[cfg(test)]
mod pruebas {
    use super::*;

    #[test]
    fn se_serializa_con_tipo_mensaje_clave_y_args() {
        let e = ErrorApp::de_schematic(ErrorSchematic::corrupto("eof"), "x.litematic");
        let json = serde_json::to_value(&e).unwrap();
        assert_eq!(json["tipo"], "archivoCorrupto");
        assert_eq!(
            json["mensaje"],
            "El archivo «x.litematic» está dañado o incompleto."
        );
        assert_eq!(json["clave"], "error.archivoCorrupto");
        assert_eq!(
            json["args"],
            serde_json::json!({ "archivo": "x.litematic" })
        );
    }

    #[test]
    fn io_lleva_accion_y_motivo_como_claves() {
        let e = ErrorApp::io_con(
            Mensaje::new("accion.leerArchivo", "leer «a.nbt»").arg("nombre", "a.nbt"),
            io::Error::from(io::ErrorKind::NotFound),
        );
        let json = serde_json::to_value(&e).unwrap();
        assert_eq!(json["mensaje"], "No se ha podido leer «a.nbt»: no existe.");
        assert_eq!(json["clave"], "error.io");
        assert_eq!(
            json["args"],
            serde_json::json!({
                "accionClave": "accion.leerArchivo",
                "motivoClave": "io.noExiste",
                "nombre": "a.nbt"
            })
        );
    }

    #[test]
    fn mensaje_libre_conserva_texto_clave_y_args() {
        let e = ErrorApp::NombreInvalido(
            Mensaje::new("error.nombreInvalido.largo", "Demasiado largo.").arg("max", 200),
        );
        assert_eq!(e.to_string(), "Demasiado largo.");
        let json = serde_json::to_value(&e).unwrap();
        assert_eq!(json["clave"], "error.nombreInvalido.largo");
        assert_eq!(json["args"], serde_json::json!({ "max": "200" }));

        let m = ErrorApp::MiniaturaInvalida(Mensaje::new("motivoMiniatura.noPng", "no es un PNG"));
        assert_eq!(m.to_string(), "La miniatura no es válida: no es un PNG.");
        let json = serde_json::to_value(&m).unwrap();
        assert_eq!(json["clave"], "error.miniaturaInvalida");
        assert_eq!(json["args"]["motivoClave"], "motivoMiniatura.noPng");
    }
}
