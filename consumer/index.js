const { Kafka } = require('kafkajs');
const { MongoClient } = require('mongodb');

const kafka = new Kafka({ brokers: ['kafka:9092'] });
const consumer = kafka.consumer({ groupId: 'mongo-sync' });

const mongo = new MongoClient('mongodb://mongo:27017');

async function run() {
    await mongo.connect();
    const db = mongo.db('salesdb');
    const sale = db.collection('sales');
    const product = db.collection('products');

    await consumer.connect();
    await consumer.subscribe({
        topic: 'sales.public.sales',
        fromBeginning: true
    });

    await consumer.run({
        eachMessage: async ({ message }) => {
            if(!message.value) {
                return;
            }

            const { payload } = JSON.parse(message.value.toString());
            if (payload.op === 'c') {
                await sale.insertOne({
                    ...payload.after
                });

                const doc = await product.findOne({ product: payload.after.product });

                if (doc) {
                    await product.updateOne(
                        { product: payload.after.product },
                        { $set: { amount: doc.amount + payload.after.amount, quantity: doc.quantity + 1 } }
                    );
                } else {
                    await product.insertOne(
                        {
                            product: payload.after.product,
                            amount: payload.after.amount,
                            quantity: 1,
                        },
                    );
                }
                console.log('Venda sincronizada com sucesso!', payload);
            }

        }
    });
}

run();
