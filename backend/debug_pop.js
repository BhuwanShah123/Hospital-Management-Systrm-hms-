const mongoose = require('mongoose');
const MONGO_URI = "mongodb://bhuwanshah23_db_user:bhuwan123@ac-2383ff9-shard-00-00.vxzfdzx.mongodb.net:27017,ac-2383ff9-shard-00-01.vxzfdzx.mongodb.net:27017,ac-2383ff9-shard-00-02.vxzfdzx.mongodb.net:27017/Hospital_Management?ssl=true&replicaSet=atlas-973pof-shard-0&authSource=admin&retryWrites=true&w=majority";

async function run() {
  try {
    await mongoose.connect(MONGO_URI);
    const Appointment = mongoose.model('Appointment', new mongoose.Schema({
      doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor' },
      department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department' }
    }));
    const Doctor = mongoose.model('Doctor', new mongoose.Schema({
      name: String,
      department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department' }
    }));
    const Department = mongoose.model('Department', new mongoose.Schema({
      name: String
    }));

    const apts = await Appointment.find().populate('doctor').populate('department').limit(1).lean();
    console.log('Populated Appointment:', JSON.stringify(apts, null, 2));

    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}
run();
