const express = require('express');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware to parse JSON bodies
app.use(express.json());

// Serve static frontend files
app.use(express.static(path.join(__dirname, 'public')));

// Server-side Matrix validation helpers
function isValidMatrix(matrix) {
    if (!Array.isArray(matrix) || matrix.length === 0) return false;
    for (let r = 0; r < matrix.length; r++) {
        if (!Array.isArray(matrix[r]) || matrix[r].length === 0) return false;
        for (let c = 0; c < matrix[r].length; c++) {
            if (typeof matrix[r][c] !== 'number' || isNaN(matrix[r][c])) {
                return false;
            }
        }
    }
    // Check if it's rectangular
    const colCount = matrix[0].length;
    for (let r = 1; r < matrix.length; r++) {
        if (matrix[r].length !== colCount) return false;
    }
    return true;
}

// POST endpoint for Matrix Addition
app.post('/api/add', (req, res) => {
    const { matrixA, matrixB } = req.body;

    // Validate inputs exist
    if (!matrixA || !matrixB) {
        return res.status(400).json({ success: false, error: 'Ambas matrices (matrixA y matrixB) son requeridas.' });
    }

    // Validate structure and values are numeric
    if (!isValidMatrix(matrixA) || !isValidMatrix(matrixB)) {
        return res.status(400).json({ success: false, error: 'Las matrices enviadas tienen un formato inválido o contienen valores no numéricos.' });
    }

    const rowsA = matrixA.length;
    const colsA = matrixA[0].length;
    const rowsB = matrixB.length;
    const colsB = matrixB[0].length;

    // Validate dimensions match for addition
    if (rowsA !== rowsB || colsA !== colsB) {
        return res.status(400).json({ success: false, error: 'Para sumar matrices, estas deben tener exactamente las mismas dimensiones.' });
    }

    // Perform Addition
    const result = [];
    for (let r = 0; r < rowsA; r++) {
        const row = [];
        for (let c = 0; c < colsA; c++) {
            row.push(matrixA[r][c] + matrixB[r][c]);
        }
        result.push(row);
    }

    return res.json({ success: true, result });
});

// POST endpoint for Matrix Multiplication
app.post('/api/multiply', (req, res) => {
    const { matrixA, matrixB } = req.body;

    // Validate inputs exist
    if (!matrixA || !matrixB) {
        return res.status(400).json({ success: false, error: 'Ambas matrices (matrixA y matrixB) son requeridas.' });
    }

    // Validate structure and values are numeric
    if (!isValidMatrix(matrixA) || !isValidMatrix(matrixB)) {
        return res.status(400).json({ success: false, error: 'Las matrices enviadas tienen un formato inválido o contienen valores no numéricos.' });
    }

    const rowsA = matrixA.length;
    const colsA = matrixA[0].length;
    const rowsB = matrixB.length;
    const colsB = matrixB[0].length;

    // Validate dimensions match for multiplication (Cols A == Rows B)
    if (colsA !== rowsB) {
        return res.status(400).json({ success: false, error: 'Para multiplicar matrices, el número de columnas de la Matriz A debe ser igual al número de filas de la Matriz B.' });
    }

    // Perform Multiplication
    const result = [];
    for (let r = 0; r < rowsA; r++) {
        const row = [];
        for (let c = 0; c < colsB; c++) {
            let sum = 0;
            for (let k = 0; k < colsA; k++) {
                sum += matrixA[r][k] * matrixB[k][c];
            }
            row.push(sum);
        }
        result.push(row);
    }

    return res.json({ success: true, result });
});

// Start Server
app.listen(PORT, () => {
    console.log(`Node.js Matrix Server running at http://localhost:${PORT}`);
});
