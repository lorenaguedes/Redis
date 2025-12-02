const express = require('express');
const redis = require('redis');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = 3000;

// Configurar cliente Redis
const client = redis.createClient({
    host: 'localhost',
    port: 6379
});

client.on('error', (err) => console.error('Redis Client Error', err));
client.on('connect', () => console.log('Conectado ao Redis!'));

// Conectar ao Redis
(async () => {
    await client.connect();
})();

// Middleware
app.use(express.json());
app.use(express.static('public'));

// Rota para criar/atualizar pedido
app.post('/pedido', async (req, res) => {
    try {
        const { itens } = req.body;
        
        if (!itens || itens.length === 0) {
            return res.status(400).json({ 
                erro: 'Nenhum item no carrinho' 
            });
        }

        // Gerar ID único para o pedido
        const pedidoId = uuidv4();
        
        // Calcular total
        let total = 0;
        itens.forEach(item => {
            total += item.preco * item.quantidade;
        });

        // Criar objeto do pedido
        const pedido = {
            id: pedidoId,
            itens: itens,
            total: total.toFixed(2),
            data: new Date().toISOString(),
            status: 'confirmado'
        };

        // Salvar no Redis
        // Chave: pedido:ID
        await client.set(
            `pedido:${pedidoId}`, 
            JSON.stringify(pedido),
            { EX: 3600 } // Expira em 1 hora
        );

        // Adicionar à lista de pedidos
        await client.lPush('pedidos:lista', pedidoId);

        // Incrementar contador de cada produto
        for (const item of itens) {
            await client.hIncrBy(
                'produtos:vendas',
                item.nome,
                item.quantidade
            );
        }

        // Incrementar total de vendas
        await client.incrByFloat('vendas:total', total);

        console.log(`Pedido ${pedidoId} salvo no Redis`);
        
        res.json({ 
            sucesso: true,
            pedidoId: pedidoId,
            total: pedido.total,
            mensagem: 'Pedido confirmado com sucesso!'
        });

    } catch (error) {
        console.error('Erro ao processar pedido:', error);
        res.status(500).json({ 
            erro: 'Erro ao processar pedido' 
        });
    }
});

// Rota para buscar um pedido específico
app.get('/pedido/:id', async (req, res) => {
    try {
        const pedidoId = req.params.id;
        const pedido = await client.get(`pedido:${pedidoId}`);
        
        if (!pedido) {
            return res.status(404).json({ 
                erro: 'Pedido não encontrado' 
            });
        }

        res.json(JSON.parse(pedido));
    } catch (error) {
        console.error('Erro ao buscar pedido:', error);
        res.status(500).json({ erro: 'Erro ao buscar pedido' });
    }
});

// Rota para listar todos os pedidos
app.get('/pedidos', async (req, res) => {
    try {
        const pedidosIds = await client.lRange('pedidos:lista', 0, -1);
        const pedidos = [];

        for (const id of pedidosIds) {
            const pedido = await client.get(`pedido:${id}`);
            if (pedido) {
                pedidos.push(JSON.parse(pedido));
            }
        }

        res.json(pedidos);
    } catch (error) {
        console.error('Erro ao listar pedidos:', error);
        res.status(500).json({ erro: 'Erro ao listar pedidos' });
    }
});

// Rota para estatísticas
app.get('/estatisticas', async (req, res) => {
    try {
        const vendas = await client.hGetAll('produtos:vendas');
        const totalVendas = await client.get('vendas:total') || '0';
        const totalPedidos = await client.lLen('pedidos:lista');

        res.json({
            produtosVendidos: vendas,
            totalVendas: parseFloat(totalVendas).toFixed(2),
            totalPedidos: totalPedidos
        });
    } catch (error) {
        console.error('Erro ao buscar estatísticas:', error);
        res.status(500).json({ erro: 'Erro ao buscar estatísticas' });
    }
});

// Rota para limpar carrinho/pedidos (útil para testes)
app.delete('/limpar', async (req, res) => {
    try {
        await client.flushDb();
        res.json({ mensagem: 'Todos os dados foram limpos' });
    } catch (error) {
        console.error('Erro ao limpar dados:', error);
        res.status(500).json({ erro: 'Erro ao limpar dados' });
    }
});

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
});

// Tratamento de encerramento
process.on('SIGINT', async () => {
    await client.quit();
    process.exit();
});