const { sql } = require("../config/db");
 
// ── Helpers ────────────────────────────────────────────────────────────────────
 
const PERSONA_KEYS = [
  "id", "ID", "Id",
  "nombre", "Nombre", "NOMBRE", "Name", "name",
  "edad", "Edad", "EDAD", "Age", "age",
];
 
const normalizePersona = (row) => ({
  id:     row.id     ?? row.ID     ?? row.Id,
  nombre: row.nombre ?? row.Nombre ?? row.NOMBRE ?? row.Name ?? row.name,
  edad:   row.edad   ?? row.Edad   ?? row.EDAD   ?? row.Age  ?? row.age  ?? null,
  // Pass through any extra columns not explicitly mapped
  ...Object.fromEntries(
    Object.entries(row).filter(([k]) => !PERSONA_KEYS.includes(k))
  ),
});
 
// ── Controllers ────────────────────────────────────────────────────────────────
 
const getPersonas = async (req, res) => {
  try {
    console.log('obtener personas');
    const result = await sql.query("SELECT * FROM Personas");
    res.json(result.recordset.map(normalizePersona));
  } catch (error) {
    res.status(500).json(error);
  }
};
 
 
const createPersona = async (req, res) => {
  const payload = req.body || {};
  const fields = Object.keys(payload).filter((key) => key.toLowerCase() !== "id");
 
  if (fields.length === 0) {
    return res.status(400).json({ message: "Se requiere al menos un campo para crear la persona." });
  }
 
  try {
    const request = sql.request();
    const columns = fields.join(", ");
    const params  = fields.map((_, i) => `@p${i}`).join(", ");
 
    fields.forEach((field, i) => request.input(`p${i}`, String(payload[field])));
 
    const result = await request.query(
      `INSERT INTO Personas (${columns}) VALUES (${params}); SELECT SCOPE_IDENTITY() AS id;`
    );
 
    res.status(201).json({ id: result.recordset[0].id });
  } catch (error) {
    res.status(500).json(error);
  }
};
 
const updatePersona = async (req, res) => {
  const id      = parseInt(req.params.id, 10);
  const payload = req.body || {};
  const fields  = Object.keys(payload).filter((key) => key.toLowerCase() !== "id");
 
  if (Number.isNaN(id) || fields.length === 0) {
    return res.status(400).json({ message: "ID válido y datos de actualización son requeridos." });
  }
 
  try {
    const request = sql.request();
    request.input("id", sql.Int, id);
 
    const setClause = fields
      .map((field, i) => {
        request.input(`p${i}`, String(payload[field]));
        return `${field} = @p${i}`;
      })
      .join(", ");
 
    await request.query(`UPDATE Personas SET ${setClause} WHERE id = @id`);
    res.json({ id });
  } catch (error) {
    res.status(500).json(error);
  }
};
 
const deletePersona = async (req, res) => {
  const id = parseInt(req.params.id, 10);
 
  if (Number.isNaN(id)) {
    return res.status(400).json({ message: "ID válido es requerido." });
  }
 
  try {
    await sql
      .request()
      .input("id", sql.Int, id)
      .query("DELETE FROM Personas WHERE id = @id");
 
    res.status(204).end();
  } catch (error) {
    res.status(500).json(error);
  }
};
 
module.exports = {
  getPersonas,
  createPersona,
  updatePersona,
  deletePersona,
};