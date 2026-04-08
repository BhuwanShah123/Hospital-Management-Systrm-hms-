const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../d:/hospital/backend/.env') });

const MONGO_URI = "mongodb://bhuwanshah23_db_user:bhuwan123@ac-2383ff9-shard-00-00.vxzfdzx.mongodb.net:27017,ac-2383ff9-shard-00-01.vxzfdzx.mongodb.net:27017,ac-2383ff9-shard-00-02.vxzfdzx.mongodb.net:27017/Hospital_Management?ssl=true&replicaSet=atlas-973pof-shard-0&authSource=admin&retryWrites=true&w=majority";

async function run() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to DB');

    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log('Collections:', collections.map(c => c.name));

    const departments = await mongoose.connection.db.collection('departments').find().limit(5).toArray();
    console.log('Departments (first 5):', departments.map(d => ({ id: d._id, name: d.name })));

    const appointments = await mongoose.connection.db.collection('appointments').find().sort({createdAt: -1}).limit(3).toArray();
    console.log('Recent Appointments:', JSON.stringify(appointments, null, 2));

    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

run();
