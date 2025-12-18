const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const User = require('./models/user');
const WorkoutPlan = require('./models/WorkoutPlan');
const WorkoutPlanRequest = require('./models/WorkoutPlanRequest');

mongoose.connect(process.env.MONGO_URI).then(async () => {
  console.log('Connected to database');
  
  const requests = await WorkoutPlanRequest.find({}).populate('user linkedPlan');
  
  console.log('\n=== All Workout Plan Requests ===');
  requests.forEach(r => {
    console.log(`User: ${r.user?.firstName} ${r.user?.lastName}`);
    console.log(`Status: ${r.status}`);
    console.log(`Has linked plan: ${r.linkedPlan ? 'Yes' : 'No'}`);
    if (r.linkedPlan) {
      console.log(`Linked plan name: ${r.linkedPlan.name}`);
      console.log(`Linked plan visibility: ${r.linkedPlan.visibility}`);
    }
    console.log('---');
  });
  
  console.log(`\nTotal requests: ${requests.length}`);
  console.log(`Fulfilled requests: ${requests.filter(r => r.status === 'fulfilled').length}`);
  
  process.exit(0);
}).catch(err => {
  console.error('Error:', err);
  process.exit(1);
});
