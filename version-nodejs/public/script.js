// Global State
let matrixA = { rows: 3, cols: 3, data: [] };
let matrixB = { rows: 3, cols: 3, data: [] };
let activeOperation = null; // 'add' or 'multiply'
let resultMatrixData = null;

// DOM Elements
const rowsAInput = document.getElementById('rowsA');
const colsAInput = document.getElementById('colsA');
const rowsBInput = document.getElementById('rowsB');
const colsBInput = document.getElementById('colsB');
const btnGenerate = document.getElementById('btn-generate');
const btnRandom = document.getElementById('btn-random');
const btnClear = document.getElementById('btn-clear');
const btnAdd = document.getElementById('btn-add');
const btnMultiply = document.getElementById('btn-multiply');
const workArea = document.getElementById('work-area');
const resultArea = document.getElementById('result-area');
const gridA = document.getElementById('gridA');
const gridB = document.getElementById('gridB');
const gridResult = document.getElementById('gridResult');
const operatorSymbol = document.getElementById('operator-symbol');
const resultBadgeOp = document.getElementById('result-badge-op');
const dimsBadgeA = document.getElementById('dims-badge-A');
const dimsBadgeB = document.getElementById('dims-badge-B');
const dimsBadgeResult = document.getElementById('dims-badge-Result');
const valAddition = document.getElementById('val-addition');
const valMultiplication = document.getElementById('val-multiplication');
const toastContainer = document.getElementById('toast-container');
const explanationPanel = document.getElementById('explanation-panel');
const explanationContent = document.getElementById('explanation-content');
const explanationInstruction = document.querySelector('.explanation-instruction');
const formulaCellTitle = document.getElementById('formula-cell-title');
const formulaMathDisplay = document.getElementById('formula-math-display');
const miniRowA = document.getElementById('mini-row-A');
const miniColB = document.getElementById('mini-col-B');
const serverLoading = document.getElementById('server-loading');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    // Event listeners
    btnGenerate.addEventListener('click', generateMatrices);
    btnRandom.addEventListener('click', fillRandomValues);
    btnClear.addEventListener('click', clearAllValues);
    btnAdd.addEventListener('click', () => performOperation('add'));
    btnMultiply.addEventListener('click', () => performOperation('multiply'));

    // Real-time checks when input dimensions change
    [rowsAInput, colsAInput, rowsBInput, colsBInput].forEach(input => {
        input.addEventListener('input', updateDimensionChecks);
    });

    // Run initial check
    updateDimensionChecks();
});

// Toast Alert System
function showToast(message, type = 'error') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
        <span>${message}</span>
        <span style="cursor:pointer; margin-left: 10px; font-weight: bold;" onclick="this.parentElement.remove()">×</span>
    `;
    toastContainer.appendChild(toast);
    
    // Auto remove after 4 seconds
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(10px)';
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}

// Set Presets
window.setPreset = function(matrix, r, c) {
    if (matrix === 'A') {
        rowsAInput.value = r;
        colsAInput.value = c;
    } else {
        rowsBInput.value = r;
        colsBInput.value = c;
    }
    updateDimensionChecks();
};

// Check if dimensions are valid for the operations
function updateDimensionChecks() {
    const rA = parseInt(rowsAInput.value) || 0;
    const cA = parseInt(colsAInput.value) || 0;
    const rB = parseInt(rowsBInput.value) || 0;
    const cB = parseInt(colsBInput.value) || 0;

    // Validation for Addition (Dimensions must be equal)
    const canAdd = (rA > 0 && cA > 0 && rA === rB && cA === cB);
    updateValItem(valAddition, canAdd, `Suma (A + B): ${canAdd ? 'Dimensiones compatibles (' + rA + '×' + cA + ')' : 'Dimensiones incompatibles (deben ser iguales)'}`);
    
    // Validation for Multiplication (Cols A must equal Rows B)
    const canMultiply = (cA > 0 && rB > 0 && cA === rB);
    updateValItem(valMultiplication, canMultiply, `Multiplicación (A × B): ${canMultiply ? 'Dimensiones compatibles (Columnas A ' + cA + ' = Filas B ' + rB + ')' : 'Dimensiones incompatibles (Col A ' + cA + ' ≠ Fil B ' + rB + ')'}`);

    // If work area is already visible, we might want to prompt regeneration if sizes changed
    const activeRA = matrixA.rows;
    const activeCA = matrixA.cols;
    const activeRB = matrixB.rows;
    const activeCB = matrixB.cols;

    if (!workArea.classList.contains('hidden') && (rA !== activeRA || cA !== activeCA || rB !== activeRB || cB !== activeCB)) {
        btnGenerate.classList.add('pulse-button');
    } else {
        btnGenerate.classList.remove('pulse-button');
    }
}

function updateValItem(element, isValid, text) {
    element.className = `validation-item ${isValid ? 'valid' : 'invalid'}`;
    element.querySelector('.val-text').textContent = text;
}

// Generate Inputs in Grids
function generateMatrices() {
    const rA = parseInt(rowsAInput.value);
    const cA = parseInt(colsAInput.value);
    const rB = parseInt(rowsBInput.value);
    const cB = parseInt(colsBInput.value);

    // Validate inputs
    if (isNaN(rA) || rA < 1 || rA > 8 || isNaN(cA) || cA < 1 || cA > 8 ||
        isNaN(rB) || rB < 1 || rB > 8 || isNaN(cB) || cB < 1 || cB > 8) {
        showToast('Las dimensiones deben ser números enteros entre 1 y 8.');
        return;
    }

    // Save sizes
    matrixA.rows = rA;
    matrixA.cols = cA;
    matrixB.rows = rB;
    matrixB.cols = cB;

    // Reset results
    resultArea.classList.add('hidden');
    resultMatrixData = null;
    activeOperation = null;
    operatorSymbol.textContent = '?';
    operatorSymbol.classList.remove('active-op');

    // Build Grid A
    buildGrid(gridA, 'A', rA, cA);
    dimsBadgeA.textContent = `${rA}×${cA}`;

    // Build Grid B
    buildGrid(gridB, 'B', rB, cB);
    dimsBadgeB.textContent = `${rB}×${cB}`;

    // Show Workspace
    workArea.classList.remove('hidden');
    btnGenerate.classList.remove('pulse-button');
    
    // Enable/Disable Operation Buttons
    btnAdd.disabled = !(rA === rB && cA === cB);
    btnMultiply.disabled = !(cA === rB);

    // Scroll to work area smoothly
    setTimeout(() => {
        workArea.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
}

function buildGrid(gridElement, prefix, rows, cols) {
    gridElement.innerHTML = '';
    gridElement.style.gridTemplateRows = `repeat(${rows}, 1fr)`;
    gridElement.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;

    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            const input = document.createElement('input');
            input.type = 'text';
            input.id = `cell-${prefix}-${r}-${c}`;
            input.placeholder = '0';
            input.setAttribute('data-row', r);
            input.setAttribute('data-col', c);
            
            // Validate numerical input on the fly
            input.addEventListener('input', () => {
                input.classList.remove('invalid-cell');
                const val = input.value.trim();
                if (val !== '' && isNaN(Number(val))) {
                    input.classList.add('invalid-cell');
                }
            });
            
            gridElement.appendChild(input);
        }
    }
}

// Fill grids with random values (between -9 and 9)
function fillRandomValues() {
    for (let r = 0; r < matrixA.rows; r++) {
        for (let c = 0; c < matrixA.cols; c++) {
            const val = Math.floor(Math.random() * 19) - 9; // -9 to 9
            document.getElementById(`cell-A-${r}-${c}`).value = val;
            document.getElementById(`cell-A-${r}-${c}`).classList.remove('invalid-cell');
        }
    }
    for (let r = 0; r < matrixB.rows; r++) {
        for (let c = 0; c < matrixB.cols; c++) {
            const val = Math.floor(Math.random() * 19) - 9; // -9 to 9
            document.getElementById(`cell-B-${r}-${c}`).value = val;
            document.getElementById(`cell-B-${r}-${c}`).classList.remove('invalid-cell');
        }
    }
    showToast('Valores aleatorios generados.', 'success');
}

// Clear all input values
function clearAllValues() {
    const inputs = workArea.querySelectorAll('input[type="text"]');
    inputs.forEach(input => {
        input.value = '';
        input.classList.remove('invalid-cell');
    });
    resultArea.classList.add('hidden');
    resultMatrixData = null;
    activeOperation = null;
    operatorSymbol.textContent = '?';
    operatorSymbol.classList.remove('active-op');
    showToast('Valores de entrada limpiados.', 'success');
}

// Fetch values from grid into 2D array, returning null if errors occur
function getMatrixData(prefix, rows, cols) {
    const data = [];
    let hasError = false;

    for (let r = 0; r < rows; r++) {
        const rowData = [];
        for (let c = 0; c < cols; c++) {
            const cell = document.getElementById(`cell-${prefix}-${r}-${c}`);
            const valStr = cell.value.trim();
            
            if (valStr === '') {
                cell.classList.add('invalid-cell');
                hasError = true;
            } else {
                const valNum = Number(valStr);
                if (isNaN(valNum)) {
                    cell.classList.add('invalid-cell');
                    hasError = true;
                } else {
                    rowData.push(valNum);
                }
            }
        }
        data.push(rowData);
    }

    if (hasError) {
        return null;
    }
    return data;
}

// Perform calculation by making API request to Node.js backend
async function performOperation(op) {
    // 1. Validate inputs are filled and numeric
    const dataA = getMatrixData('A', matrixA.rows, matrixA.cols);
    const dataB = getMatrixData('B', matrixB.rows, matrixB.cols);

    if (!dataA || !dataB) {
        showToast('Hay campos vacíos o con valores no numéricos. Revisa las celdas resaltadas en rojo.');
        return;
    }

    matrixA.data = dataA;
    matrixB.data = dataB;
    activeOperation = op;

    // Show server loading overlay
    serverLoading.classList.remove('hidden');

    try {
        const url = op === 'add' ? '/api/add' : '/api/multiply';
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                matrixA: dataA,
                matrixB: dataB
            })
        });

        const resData = await response.json();

        if (response.ok && resData.success) {
            resultMatrixData = resData.result;

            // Update UI status
            if (op === 'add') {
                operatorSymbol.textContent = '+';
                operatorSymbol.classList.add('active-op');
                resultBadgeOp.textContent = 'Suma (A + B) [Node.js]';
            } else {
                operatorSymbol.textContent = '×';
                operatorSymbol.classList.add('active-op');
                resultBadgeOp.textContent = 'Multiplicación (A × B) [Node.js]';
            }

            renderResultMatrix();
            showToast('Cálculo realizado con éxito en el servidor.', 'success');
        } else {
            showToast(resData.error || 'Hubo un error en el procesamiento en el servidor.');
        }
    } catch (error) {
        console.error('Error fetching matrix operation:', error);
        showToast('Error de conexión con el servidor. Revisa si el servidor Node.js está activo.');
    } finally {
        serverLoading.classList.add('hidden');
    }
}

// Render Result Matrix and bind Hover breakdown events
function renderResultMatrix() {
    const rows = resultMatrixData.length;
    const cols = resultMatrixData[0].length;

    gridResult.innerHTML = '';
    gridResult.style.gridTemplateRows = `repeat(${rows}, 1fr)`;
    gridResult.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
    dimsBadgeResult.textContent = `${rows}×${cols}`;

    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            const input = document.createElement('input');
            input.type = 'text';
            input.readOnly = true;
            input.value = parseFloat(resultMatrixData[r][c].toFixed(4));
            input.setAttribute('data-row', r);
            input.setAttribute('data-col', c);
            
            // Hover explanation events
            input.addEventListener('mouseenter', () => highlightBreakdown(r, c));
            input.addEventListener('mouseleave', clearHighlightBreakdown);

            gridResult.appendChild(input);
        }
    }

    // Show Result Area
    resultArea.classList.remove('hidden');
    clearHighlightBreakdown(); // reset explanation instruction

    // Scroll to results smoothly
    setTimeout(() => {
        resultArea.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }, 100);
}

// Highlight interactive mathematical breakdown
function highlightBreakdown(r, c) {
    // Reset highlights first
    clearHighlightBreakdown();

    explanationInstruction.classList.add('hidden');
    explanationContent.classList.remove('hidden');

    formulaCellTitle.innerHTML = `Celda C<sub>${r + 1},${c + 1}</sub>`;

    if (activeOperation === 'add') {
        const cellA = document.getElementById(`cell-A-${r}-${c}`);
        const cellB = document.getElementById(`cell-B-${r}-${c}`);
        
        if (cellA) cellA.classList.add('cell-highlight-a');
        if (cellB) cellB.classList.add('cell-highlight-b');

        const valA = matrixA.data[r][c];
        const valB = matrixB.data[r][c];
        const resVal = resultMatrixData[r][c];

        formulaMathDisplay.innerHTML = `
            C<sub>${r+1},${c+1}</sub> = A<sub>${r+1},${c+1}</sub> + B<sub>${r+1},${c+1}</sub><br>
            C<sub>${r+1},${c+1}</sub> = <span class="highlight-a">${valA}</span> + <span class="highlight-b">${valB}</span> = <span class="math-res">${resVal}</span>
        `;

        miniRowA.innerHTML = `<span>${valA}</span>`;
        miniColB.innerHTML = `<span>${valB}</span>`;
        document.querySelector('.step-operator-mini').textContent = '+';

    } else if (activeOperation === 'multiply') {
        const vectorA = [];
        const vectorB = [];

        for (let k = 0; k < matrixA.cols; k++) {
            const cell = document.getElementById(`cell-A-${r}-${k}`);
            if (cell) cell.classList.add('cell-highlight-a');
            vectorA.push(matrixA.data[r][k]);
        }

        for (let k = 0; k < matrixB.rows; k++) {
            const cell = document.getElementById(`cell-B-${k}-${c}`);
            if (cell) cell.classList.add('cell-highlight-b');
            vectorB.push(matrixB.data[k][c]);
        }

        let formulaText = `C<sub>${r+1},${c+1}</sub> = `;
        let sumText = '';
        
        for (let k = 0; k < matrixA.cols; k++) {
            formulaText += `(A<sub>${r+1},${k+1}</sub> · B<sub>${k+1},${c+1}</sub>)`;
            sumText += `(<span class="highlight-a">${vectorA[k]}</span> · <span class="highlight-b">${vectorB[k]}</span>)`;
            
            if (k < matrixA.cols - 1) {
                formulaText += ' + ';
                sumText += ' + ';
            }
        }

        const resVal = resultMatrixData[r][c];
        formulaMathDisplay.innerHTML = `
            ${formulaText}<br>
            C<sub>${r+1},${c+1}</sub> = ${sumText}<br>
            C<sub>${r+1},${c+1}</sub> = <span class="math-res">${resVal}</span>
        `;

        miniRowA.innerHTML = vectorA.map(v => `<span>${v}</span>`).join('');
        miniColB.innerHTML = vectorB.map(v => `<span>${v}</span>`).join('');
        document.querySelector('.step-operator-mini').innerHTML = '·';
    }
}

function clearHighlightBreakdown() {
    const highlightedA = workArea.querySelectorAll('.cell-highlight-a');
    highlightedA.forEach(el => el.classList.remove('cell-highlight-a'));

    const highlightedB = workArea.querySelectorAll('.cell-highlight-b');
    highlightedB.forEach(el => el.classList.remove('cell-highlight-b'));

    explanationInstruction.classList.remove('hidden');
    explanationContent.classList.add('hidden');
}
