const express = require("express");
const cors = require("cors");
const swaggerUi = require('swagger-ui-express');
const swaggerJsdoc = require('swagger-jsdoc');
const clienteRoutes    = require("./routes/cliente.routes.js");
const personaRoutes    = require("./routes/persona.routes.js");
const estudianteRoutes = require("./routes/estudiante.routes.js");
 
const app = express();
 
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'API de Clientes',
      version: '1.0.0',
      description: 'API para gestionar clientes',
    },
    servers: [{ url: 'http://localhost:3000' }],
  },
  apis: ['./src/routes/*.js'],
};
 
const swaggerSpec = swaggerJsdoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use(express.json());
app.use(cors({
  origin: "*",
  methods: ["GET", "POST", "PUT", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));
 
app.use("/api/clientes",    clienteRoutes);
app.use("/api/personas",    personaRoutes);
app.use("/api/estudiantes", estudianteRoutes);
 
module.exports = app;