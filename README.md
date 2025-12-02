# Cafeteria com Redis - Carrinho de Compras

Sistema de carrinho de compras para cafeteria utilizando Redis para persistência.

## 📋 Pré-requisitos

- Node.js (v14 ou superior)
- Redis Server
- npm ou yarn

## 🚀 Instalação

### 1. Instalar Redis

**Ubuntu/Debian:**
```bash
sudo apt update
sudo apt install redis-server
```

**macOS:**
```bash
brew install redis
```

**Windows:**
- Baixar do site oficial ou usar WSL

### 2. Configurar o Projeto

```bash
# Instalar dependências
npm install

# Ou com yarn
yarn install
```

### 3. Estrutura de Pastas

```
projeto/
├── server.js
├── package.json
├── redis.conf
├── public/
│   ├── index.html
│   ├── style.css
│   └── img/
│       ├── super_coffee.png
│       ├── mocha_delicious.png
│       └── latte_love.png
```

## ▶️ Executando o Projeto

### Opção 1: Redis padrão

```bash
# Terminal 1: Iniciar Redis
redis-server --protected-mode no

# Terminal 2: Iniciar aplicação
node server.js
```

### Opção 2: Redis com arquivo de configuração

```bash
# Terminal 1: Iniciar Redis com configuração customizada
redis-server redis.conf

# Terminal 2: Iniciar aplicação
node server.js
```

### Opção 3: Modo desenvolvimento

```bash
npm run dev
```

Acesse: **http://localhost:3000**

## 🔧 Estrutura do Redis

### Chaves Utilizadas

- `pedido:{id}` - Hash com dados do pedido individual
- `pedidos:lista` - Lista com IDs de todos os pedidos
- `produtos:vendas` - Hash com contador de vendas por produto
- `vendas:total` - String com valor total de vendas

### Exemplo de Dados

```redis
# Visualizar um pedido
GET pedido:123e4567-e89b-12d3-a456-426614174000

# Listar todos os pedidos
LRANGE pedidos:lista 0 -1

# Ver vendas por produto
HGETALL produtos:vendas

# Ver total de vendas
GET vendas:total
```

## 🧪 Testando com redis-cli

```bash
# Conectar ao Redis
redis-cli

# Verificar todas as chaves
KEYS *

# Ver detalhes de um pedido específico
GET pedido:{ID_DO_PEDIDO}

# Ver estatísticas
HGETALL produtos:vendas
GET vendas:total
LLEN pedidos:lista

# Limpar todos os dados (cuidado!)
FLUSHDB
```

## 📡 Endpoints da API

### POST /pedido
Cria um novo pedido
```json
{
  "itens": [
    {
      "nome": "Super Coffee",
      "quantidade": 2,
      "preco": 4.50
    }
  ]
}
```

### GET /pedido/:id
Busca um pedido específico

### GET /pedidos
Lista todos os pedidos

### GET /estatisticas
Retorna estatísticas de vendas

### DELETE /limpar
Limpa todos os dados (útil para testes)

## 🔒 Persistência de Dados

O sistema usa duas estratégias de persistência:

1. **RDB (Snapshot)**: Salva automaticamente a cada 10 mudanças em 60 segundos
2. **AOF (Append Only File)**: Registra cada operação a cada segundo

### Testando Persistência

```bash
# Criar dados
redis-cli
SET teste "dados importantes"

# Shutdown correto (salva dados)
SHUTDOWN

# Reiniciar Redis
redis-server --protected-mode no &

# Verificar dados
redis-cli
GET teste  # Retorna: "dados importantes"
```

## 🎯 Funcionalidades Implementadas

- ✅ Adicionar itens ao carrinho
- ✅ Confirmar pedido
- ✅ Persistência automática no Redis
- ✅ Geração de ID único por pedido
- ✅ Cálculo automático de total
- ✅ Contador de vendas por produto
- ✅ Estatísticas de vendas
- ✅ Expiração automática de pedidos (1 hora)
- ✅ Listagem de todos os pedidos

## 🛡️ Segurança em Produção

Para ambiente de produção, ajustar:

```bash
# No redis.conf
protected-mode yes
bind 127.0.0.1
requirepass sua_senha_forte
```

## 📝 Observações

- Pedidos expiram automaticamente após 1 hora (configurável)
- Use `npm run dev` para desenvolvimento com auto-reload
- Imagens devem estar na pasta `public/img/`
- Para produção, configure autenticação no Redis

## 🐛 Troubleshooting

**Redis não conecta:**
```bash
# Verificar se Redis está rodando
redis-cli ping  # Deve retornar: PONG

# Verificar processos
ps aux | grep redis
```

**Porta em uso:**
```bash
# Verificar porta 3000
lsof -i :3000

# Matar processo
kill -9 PID
```

## 📚 Recursos Adicionais

- [Documentação Redis](https://redis.io/documentation)
- [Redis Commands](https://redis.io/commands)
- [Node Redis Client](https://github.com/redis/node-redis)
