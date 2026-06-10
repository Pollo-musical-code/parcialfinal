const { sql } = require("../config/db");
 
// ── Helpers ────────────────────────────────────────────────────────────────────
 
const ESTUDIANTE_KEYS = [
  // Persona fields
  "id", "ID", "Id",
  "nombre", "Nombre", "NOMBRE", "Name", "name",
  "edad", "Edad", "EDAD", "Age", "age",
  // Estudiante-specific fields
  "persona_id", "PersonaId", "personaId", "PERSONA_ID",
  "matricula", "Matricula", "MATRICULA", "EnrollmentCode", "enrollmentCode",
];
 
const normalizeEstudiante = (row) => ({
  // ── Inherited from Persona ──────────────────────────────────────────────────
  id:     row.id     ?? row.ID     ?? row.Id,
  nombre: row.nombre ?? row.Nombre ?? row.NOMBRE ?? row.Name ?? row.name,
  edad:   row.edad   ?? row.Edad   ?? row.EDAD   ?? row.Age  ?? row.age  ?? null,
  // ── Estudiante-specific ─────────────────────────────────────────────────────
  persona_id: row.persona_id ?? row.PersonaId ?? row.personaId ?? row.PERSONA_ID ?? null,
  matricula:  row.matricula  ?? row.Matricula  ?? row.MATRICULA  ?? row.EnrollmentCode ?? row.enrollmentCode ?? null,
  // Pass through any extra columns not explicitly mapped
  ...Object.fromEntries(
    Object.entries(row).filter(([k]) => !ESTUDIANTE_KEYS.includes(k))
  ),
});
 
// ── Controllers ────────────────────────────────────────────────────────────────
 
const getEstudiantes = async (req, res) => {
  try {
    const result = await sql.query(`
      SELECT e.*, p.nombre, p.edad
      FROM Estudiantes e
      INNER JOIN Personas p ON p.id = e.persona_id
    `);
    res.json(result.recordset.map(normalizeEstudiante));
  } catch (error) {
    res.status(500).json(error);
  }
};
 
 
const createEstudiante = async (req, res) => {
  const { nombre, edad, matricula } = req.body || {};
 
  if (!nombre) {
    return res.status(400).json({ message: "El campo 'nombre' es requerido." });
  }
 
  try {
    // 1. Insertar Persona
    const personaRequest = sql.request();
    personaRequest.input("nombre", String(nombre));
    personaRequest.input("edad", edad !== undefined ? parseInt(edad, 10) : null);
 
    const personaResult = await personaRequest.query(`
      INSERT INTO Personas (nombre, edad) VALUES (@nombre, @edad);
      SELECT SCOPE_IDENTITY() AS id;
    `);
    const persona_id = personaResult.recordset[0].id;
 
    // 2. Insertar Estudiante vinculado a la Persona
    const estudianteRequest = sql.request();
    estudianteRequest.input("persona_id", sql.Int, persona_id);
    estudianteRequest.input("matricula", matricula !== undefined ? String(matricula) : null);
 
    const estudianteResult = await estudianteRequest.query(`
      INSERT INTO Estudiantes (persona_id, matricula) VALUES (@persona_id, @matricula);
      SELECT SCOPE_IDENTITY() AS id;
    `);
 
    res.status(201).json({ id: estudianteResult.recordset[0].id, persona_id });
  } catch (error) {
    res.status(500).json(error);
  }
};
 
const updateEstudiante = async (req, res) => {
  const id      = parseInt(req.params.id, 10);
  const payload = req.body || {};
 
  if (Number.isNaN(id)) {
    return res.status(400).json({ message: "ID válido es requerido." });
  }
 
  const personaFields    = ["nombre", "edad"];
  const estudianteFields = ["matricula"];
 
  const personaUpdates    = personaFields.filter((f) => payload[f] !== undefined);
  const estudianteUpdates = estudianteFields.filter((f) => payload[f] !== undefined);
 
  if (personaUpdates.length === 0 && estudianteUpdates.length === 0) {
    return res.status(400).json({ message: "Se requiere al menos un campo para actualizar." });
  }
 
  try {
    // 1. Actualizar Persona si vienen campos de persona
    if (personaUpdates.length > 0) {
      const personaRequest = sql.request();
      personaRequest.input("estudiante_id", sql.Int, id);
 
      const setClause = personaUpdates
        .map((field, i) => {
          personaRequest.input(`pp${i}`, String(payload[field]));
          return `${field} = @pp${i}`;
        })
        .join(", ");
 
      await personaRequest.query(`
        UPDATE Personas SET ${setClause}
        WHERE id = (SELECT persona_id FROM Estudiantes WHERE id = @estudiante_id)
      `);
    }
 
    // 2. Actualizar Estudiante si vienen campos propios
    if (estudianteUpdates.length > 0) {
      const estudianteRequest = sql.request();
      estudianteRequest.input("id", sql.Int, id);
 
      const setClause = estudianteUpdates
        .map((field, i) => {
          estudianteRequest.input(`ep${i}`, String(payload[field]));
          return `${field} = @ep${i}`;
        })
        .join(", ");
 
      await estudianteRequest.query(`UPDATE Estudiantes SET ${setClause} WHERE id = @id`);
    }
 
    res.json({ id });
  } catch (error) {
    res.status(500).json(error);
  }
};
 
const deleteEstudiante = async (req, res) => {
  const id = parseInt(req.params.id, 10);
 
  if (Number.isNaN(id)) {
    return res.status(400).json({ message: "ID válido es requerido." });
  }
 
  try {
    await sql
      .request()
      .input("id", sql.Int, id)
      .query(`
        DECLARE @persona_id INT;
        SELECT @persona_id = persona_id FROM Estudiantes WHERE id = @id;
        DELETE FROM Estudiantes WHERE id = @id;
        DELETE FROM Personas WHERE id = @persona_id;
      `);
 
    res.status(204).end();
  } catch (error) {
    res.status(500).json(error);
  }
};
 
module.exports = {
  getEstudiantes,
  createEstudiante,
  updateEstudiante,
  deleteEstudiante,
};