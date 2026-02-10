const express = require('express');
const { Pool } = require('pg');

const app = express();
app.use(express.json());

const pool = new Pool({
    host: 'postgres',
    user: 'admin',
    password: 'admin',
    database: 'salesdb'
});

app.get('/health-check', async (req, res) => {
    return res.status(200).json({
        message: 'Estou vivo',
    });
});

app.post('/sales', async (req, res) => {
    const { product, amount } = req.body;

    try {
        const result = await pool.query(
            'INSERT INTO sales (product, amount) VALUES ($1,$2) RETURNING id',
            [product, amount]
        );

        res.status(201).json({
            id: result.rows[0].id,
            product,
            amount,
        });
    } catch (e) {
        res.status(400).json({
            error: e.message,
        });
    }

});

app.listen(3000, () => console.log('API rodando na porta 3000'));
