const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const WorkoutPlan = require('./models/WorkoutPlan');

mongoose.connect(process.env.MONGO_URI).then(async () => {
  console.log('Connected to database');
  
  const plans = await WorkoutPlan.find({}, 'name visibility createdBy');
  
  console.log('\n=== All Workout Plans ===');
  plans.forEach(p => {
    console.log(`Name: ${p.name}`);
    console.log(`Visibility: ${p.visibility}`);
    console.log(`CreatedBy: ${p.createdBy}`);
    console.log('---');
  });
  
  console.log(`\nTotal plans: ${plans.length}`);
  console.log(`Public plans: ${plans.filter(p => p.visibility === 'public').length}`);
  console.log(`Private plans: ${plans.filter(p => p.visibility === 'private').length}`);
  
  process.exit(0);
}).catch(err => {
  console.error('Error:', err);
  process.exit(1);
});
