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

# Login
curl -X POST http://localhost:3333/api/v1/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "joao@example.com",
    "password": "senha123"
  }'

# Login 400 por email inválido
curl -X POST http://localhost:3333/api/v1/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "joao@",
    "password": "senha123"
  }'

# Deletar News por Id
curl -X DELETE http://localhost:3333/api/v1/news/6b11868c302f915a13bd278d \
  -H "Authorization: Bearer SEU_TOKEN_AQUI_APOS_BEARER"