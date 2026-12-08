# Create Customer 201
curl -X POST http://localhost:3333/api/v1/customers \
  -H "Content-Type: application/json" \
  -d '{
    "name": "João Silva",
    "email": "joao@example.com",
    "password": "senha123"
  }'

# Create Customer 400 (senha abaixo do mínimo)
curl -X POST http://localhost:3333/api/v1/customers \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Mario Silva",
    "email": "mario@example.com",
    "password": "12"
  }'

