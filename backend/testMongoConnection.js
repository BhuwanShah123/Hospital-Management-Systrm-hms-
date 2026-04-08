// testMongoConnection.js
const { MongoClient, ServerApiVersion } = require('mongodb');

// Connection string matches your .env (password URL‑encoded)
const uri = "mongodb://bhuwanshah23_db_user:bhuwan%40123@cluster0.vxzfdzx.mongodb.net/bhuwanshah23_db?retryWrites=true&w=majority&appName=Cluster0";

const client = new MongoClient(uri, {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
    },
});

async function run() {
    try {
        await client.connect();
        await client.db('admin').command({ ping: 1 });
        console.log('✅ Pinged your deployment. You successfully connected to MongoDB!');
    } finally {
        await client.close();
    }
}

run().catch(err => {
    console.error('❌ Connection failed:', err);
});
