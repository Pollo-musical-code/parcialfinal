const { sql } = require("../config/db");

// ── Helpers ────────────────────────────────────────────────────────────────────

const CLIENTE_KEYS = [
  "id", "ID", "Id",
  "nombre", "Nombre", "NOMBRE", "Name", "name",
  "correo", "Correo", "EMAIL", "Email", "email",
  "telefono", "Telefono", "TELEFONO", "Phone", "phone",
  "contacto", "Contacto", "CONTACTO",
];

const normalizeCliente = (row) => ({
  id:       row.id       ?? row.ID       ?? row.Id,
  nombre:   row.nombre   ?? row.Nombre   ?? row.NOMBRE   ?? row.Name     ?? row.name     ?? null,
  correo:   row.correo   ?? row.Correo   ?? row.EMAIL    ?? row.Email    ?? row.email    ?? null,
  telefono: row.telefono ?? row.Telefono ?? row.TELEFONO ?? row.Phone    ?? row.phone    ?? null,
  contacto: row.contacto ?? row.Contacto ?? row.CONTACTO ?? null,
  ...Object.fromEntries(
    Object.entries(row).filter(([k]) => !CLIENTE_KEYS.includes(k))
  ),
});

// ── Validation ─────────────────────────────────────────────────────────────────

const validateContacto = (contacto) => {
  if (contacto === undefined || contacto === null) return null; // optional field
  const str = String(contacto).trim();
  if (str.length > 0 && str.length < 5) {
    return "El campo 'contacto' debe tener al menos 5 caracteres.";
  }
  return null;
};

// ── Controllers ────────────────────────────────────────────────────────────────

const getClientes = async (req, res) => {
  try {
    const result = await sql.query("SELECT * FROM Clientes");
    res.json(result.recordset.map(normalizeCliente));
  } catch (error) {
    res.status(500).json(error);
  }
};

const createCliente = async (req, res) => {
  const payload = req.body || {};
  const fields  = Object.keys(payload).filter((key) => key.toLowerCase() !== "id");

  if (fields.length === 0) {
    return res.status(400).json({ message: "Se requiere al menos un campo para crear el cliente." });
  }

  // Validate contacto if provided
  const contactoError = validateContacto(payload.contacto ?? payload.Contacto ?? payload.CONTACTO);
  if (contactoError) {
    return res.status(400).json({ message: contactoError });
  }

  try {
    const request = sql.request();
    const columns = fields.join(", ");
    const params  = fields.map((_, i) => `@p${i}`).join(", ");

    fields.forEach((field, i) => request.input(`p${i}`, String(payload[field])));

    const query  = `INSERT INTO Clientes (${columns}) VALUES (${params}); SELECT SCOPE_IDENTITY() AS id;`;
    const result = await request.query(query);
    res.status(201).json({ id: result.recordset[0].id });
  } catch (error) {
    res.status(500).json(error);
  }
};

const updateCliente = async (req, res) => {
  const id      = parseInt(req.params.id, 10);
  const payload = req.body || {};
  const fields  = Object.keys(payload).filter((key) => key.toLowerCase() !== "id");

  if (Number.isNaN(id) || fields.length === 0) {
    return res.status(400).json({ message: "ID válido y datos de actualización son requeridos." });
  }

  // Validate contacto if provided in the update
  const contactoValue = payload.contacto ?? payload.Contacto ?? payload.CONTACTO;
  if (contactoValue !== undefined) {
    const contactoError = validateContacto(contactoValue);
    if (contactoError) {
      return res.status(400).json({ message: contactoError });
    }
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

    await request.query(`UPDATE Clientes SET ${setClause} WHERE id = @id`);
    res.json({ id });
  } catch (error) {
    res.status(500).json(error);
  }
};

const deleteCliente = async (req, res) => {
  const id = parseInt(req.params.id, 10);

  if (Number.isNaN(id)) {
    return res.status(400).json({ message: "ID válido es requerido." });
  }

  try {
    await sql.request().input("id", sql.Int, id).query("DELETE FROM Clientes WHERE id = @id");
    res.status(204).end();
  } catch (error) {
    res.status(500).json(error);
  }
};

module.exports = {
  getClientes,
  createCliente,
  updateCliente,
  deleteCliente,
};
