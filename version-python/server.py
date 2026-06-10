import http.server
import json
import os
import sys

PORT = 8000
STATIC_DIR = os.path.join(os.path.dirname(__file__), 'static')

class MatrixHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        # Serve from static folder
        super().__init__(*args, directory=STATIC_DIR, **kwargs)

    def do_POST(self):
        if self.path == '/api/add' or self.path == '/api/multiply':
            content_length = int(self.headers['Content-Length'])
            post_data = self.rfile.read(content_length)
            
            try:
                data = json.loads(post_data.decode('utf-8'))
            except json.JSONDecodeError:
                self.send_error_response(400, 'JSON inválido.')
                return

            matrix_a = data.get('matrixA')
            matrix_b = data.get('matrixB')

            if matrix_a is None or matrix_b is None:
                self.send_error_response(400, 'Ambas matrices (matrixA y matrixB) son requeridas.')
                return

            if not self.is_valid_matrix(matrix_a) or not self.is_valid_matrix(matrix_b):
                self.send_error_response(400, 'Las matrices tienen un formato inválido o contienen valores no numéricos.')
                return

            rows_a = len(matrix_a)
            cols_a = len(matrix_a[0])
            rows_b = len(matrix_b)
            cols_b = len(matrix_b[0])

            if self.path == '/api/add':
                if rows_a != rows_b or cols_a != cols_b:
                    self.send_error_response(400, 'Las dimensiones de las matrices deben ser iguales para sumarlas.')
                    return
                
                # Perform addition
                result = []
                for r in range(rows_a):
                    row = []
                    for c in range(cols_a):
                        row.append(matrix_a[r][c] + matrix_b[r][c])
                    result.append(row)
                
                self.send_success_response(result)

            elif self.path == '/api/multiply':
                if cols_a != rows_b:
                    self.send_error_response(400, 'El número de columnas de la Matriz A debe coincidir con el de filas de la Matriz B.')
                    return
                
                # Perform multiplication
                result = []
                for r in range(rows_a):
                    row = []
                    for c in range(cols_b):
                        val_sum = 0
                        for k in range(cols_a):
                            val_sum += matrix_a[r][k] * matrix_b[k][c]
                        row.append(val_sum)
                    result.append(row)
                
                self.send_success_response(result)
        else:
            self.send_error_response(404, 'Endpoint no encontrado.')

    def is_valid_matrix(self, matrix):
        if not isinstance(matrix, list) or len(matrix) == 0:
            return False
        for r in range(len(matrix)):
            if not isinstance(matrix[r], list) or len(matrix[r]) == 0:
                return False
            for c in range(len(matrix[r])):
                val = matrix[r][c]
                # Check if it's float or int (but not boolean, since isinstance(True, int) is True in Python)
                if not isinstance(val, (int, float)) or isinstance(val, bool):
                    return False
        # Rectangular check
        cols = len(matrix[0])
        for r in range(1, len(matrix)):
            if len(matrix[r]) != cols:
                return False
        return True

    def send_error_response(self, code, message):
        self.send_response(code)
        self.send_header('Content-Type', 'application/json')
        self.end_headers()
        response = json.dumps({'success': False, 'error': message})
        self.wfile.write(response.encode('utf-8'))

    def send_success_response(self, result):
        self.send_response(200)
        self.send_header('Content-Type', 'application/json')
        self.end_headers()
        response = json.dumps({'success': True, 'result': result})
        self.wfile.write(response.encode('utf-8'))

if __name__ == '__main__':
    # Ensure static directory exists
    if not os.path.exists(STATIC_DIR):
        os.makedirs(STATIC_DIR)
        
    server_address = ('', PORT)
    httpd = http.server.HTTPServer(server_address, MatrixHandler)
    print(f"Python Matrix Server running at http://localhost:{PORT}")
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nServidor detenido.")
        sys.exit(0)
