const express = require("express");
const router = express.Router();
 
const {
  getEstudiantes,
  createEstudiante,
  updateEstudiante,
  deleteEstudiante,
} = require("../controllers/estudiante.controller");
 
/**
 * @swagger
 * /api/estudiantes:
 *   get:
 *     summary: Obtener todos los estudiantes
 *     responses:
 *       200:
 *         description: Lista de estudiantes (incluye datos de Persona)
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: integer
 *                   nombre:
 *                     type: string
 *                   edad:
 *                     type: integer
 *                   matricula:
 *                     type: string
 *                   persona_id:
 *                     type: integer
 */
router.get("/", getEstudiantes);
router.post("/", createEstudiante);
router.put("/:id", updateEstudiante);
router.delete("/:id", deleteEstudiante);
 
module.exports = router;