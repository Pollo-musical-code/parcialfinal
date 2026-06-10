const express = require("express");
const router = express.Router();

const {
  getPersonas,
  createPersona,
  updatePersona,
  deletePersona,
} = require("../controllers/persona.controller");

/**
 * @swagger
 * /api/personas:
 *   get:
 *     summary: Obtener todas las personas
 *     responses:
 *       200:
 *         description: Lista de personas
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
 */
router.get("/", getPersonas);

/**
 * @swagger
 * /api/personas:
 *   post:
 *     summary: Crear una nueva persona
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nombre:
 *                 type: string
 *               email:
 *                 type: string
 *               telefono:
 *                 type: string
 *     responses:
 *       200:
 *         description: Persona creada correctamente
 */
router.post("/", createPersona);

/**
 * @swagger
 * /api/personas/{id}:
 *   put:
 *     summary: Actualizar una persona
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: ID de la persona
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nombre:
 *                 type: string
 *               email:
 *                 type: string
 *               telefono:
 *                 type: string
 *     responses:
 *       200:
 *         description: Persona actualizada correctamente
 */
router.put("/:id", updatePersona);

/**
 * @swagger
 * /api/personas/{id}:
 *   delete:
 *     summary: Eliminar una persona
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: ID de la persona
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Persona eliminada correctamente
 */
router.delete("/:id", deletePersona);

module.exports = router;