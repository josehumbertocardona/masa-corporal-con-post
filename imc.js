const { error } = require('console');
const express = require('express');
const fs = require('fs/promises');
const path = require('path');

const app = express();
const PORT = 3030;
const FILE_PATH = path.resolve('./data.json');

// Middleware para parsear JSON
app.use(express.json());

// funcines ayudantes para leer y escribir, esta parte de la 12 a la 18 nos ayuda a que no se nos tumbe el programa, por caida de internet , etc
async function leerdatos(){
    try {
        const bd = await fs.readFile(FILE_PATH, 'utf-8'); //readfile leer archivos, uth-8 es el idioma español latino
        return JSON.parse(bd);
    } catch (error) {
        console.error("Error leyendo el archivo:", error);
        return [];
    }
}

async function guardarDatos(datos) {
    await fs.writeFile(FILE_PATH, JSON.stringify(datos, null, 10), 'utf-8');
    
}

//=============================================
// 3. CREAR NUEVO USUARIO (POST)
//=============================================
// 1. Ruta para calcular y guardar (POST)
app.post('/calcular-imc', async (req, res) => {
    const { u, c, nom, est, pk } = req.body;

    // Validación de usuario
    if ((u == "jose" && c == "1") || (u == "humberto" && c == "2") || (u == "cardona" && c == "3")) {
        
        const imc = parseFloat(pk) / (parseFloat(est) * parseFloat(est));
        let categoria = "";

        if (imc < 18.5) categoria = "Peso inferior al normal";
        else if (imc >= 18.5 && imc <= 24.9) categoria = "Normal";
        else if (imc >= 25.0 && imc <= 29.9) categoria = "Superior a lo normal";
        else categoria = "Obeso";

        const nuevoRegistro = { nombre: nom, imc: imc.toFixed(2), categoria: categoria };

        // Guardado en archivo
        const bd = await leerdatos();
        bd.push(nuevoRegistro);
        await guardarDatos(bd);

        res.status(201).json({ message: "Cálculo guardado", resultado: nuevoRegistro });
    } else {
        res.status(401).json({ error: "Acceso denegado" });
    }
});

// 2. Ruta para ver los resultados (GET) - ¡Aquí está lo que el profe pedirá!
app.get('/ver-imc', async (req, res) => {
    const bd = await leerdatos(); // Leemos el archivo JSON
    res.json(bd); // Enviamos la lista completa al navegador
})

// Iniciar servidor
app.listen(PORT, () => {
   console.log(`servidor corriendo en http://localhost:${PORT}`);
});