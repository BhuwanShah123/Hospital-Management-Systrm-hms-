const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const patchDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI, {
            maxPoolSize: 10,
        });
        console.log('Connected to DB');

        const db = mongoose.connection.db;
        const collection = db.collection('bedallotments');
        
        try {
            await collection.dropIndex('bedNumber_1');
            console.log('Successfully dropped old bedNumber_1 index');
        } catch (e) {
            console.log('Index bedNumber_1 already dropped or not found. Message:', e.message);
        }

        // Re-build all indexes based on the current schemas
        require('./models/BedAllotment');
        await mongoose.model('BedAllotment').syncIndexes();
        console.log('Successfully rebuilt indexes for BedAllotment');

        process.exit(0);
    } catch (err) {
        console.error('Error patching DB:', err);
        process.exit(1);
    }
};

patchDB();
