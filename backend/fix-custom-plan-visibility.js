const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const WorkoutPlanRequest = require('./models/WorkoutPlanRequest');
const WorkoutPlan = require('./models/WorkoutPlan');

mongoose.connect(process.env.MONGO_URI).then(async () => {
  console.log('Connected to database');
  
  // Find all fulfilled requests with linked plans
  const requests = await WorkoutPlanRequest.find({ 
    status: 'fulfilled',
    linkedPlan: { $exists: true, $ne: null }
  }).populate('linkedPlan');
  
  console.log(`\nFound ${requests.length} fulfilled requests with linked plans`);
  
  for (const request of requests) {
    if (request.linkedPlan && request.linkedPlan.visibility !== 'private') {
      console.log(`\nUpdating plan: ${request.linkedPlan.name}`);
      console.log(`Current visibility: ${request.linkedPlan.visibility}`);
      
      await WorkoutPlan.findByIdAndUpdate(request.linkedPlan._id, {
        visibility: 'private'
      });
      
      console.log(`Updated visibility to: private`);
    }
  }
  
  console.log('\n✅ All custom workout plans have been updated to private visibility');
  
  // Verify the changes
  const allPlans = await WorkoutPlan.find({}, 'name visibility');
  console.log('\n=== Current Plan Visibility ===');
  allPlans.forEach(p => {
    console.log(`${p.name}: ${p.visibility}`);
  });
  
  process.exit(0);
}).catch(err => {
  console.error('Error:', err);
  process.exit(1);
});
