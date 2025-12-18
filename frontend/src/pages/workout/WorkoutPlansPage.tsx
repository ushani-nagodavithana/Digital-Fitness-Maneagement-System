import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Clock, Users, Star, Download, CheckCircle, User, Loader2 } from 'lucide-react'; 
import { useAuth } from '../../contexts/AuthContext';
import { apiClient, WorkoutPlan } from '../../services/api';

const WorkoutPlansPage: React.FC = () => {
  const { user } = useAuth();
  const [plans, setPlans] = useState<WorkoutPlan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filterLevel, setFilterLevel] = useState('all');



  // Fetch workout plans from API
  useEffect(() => {
    fetchPlans();
    // Scroll to top when component mounts
    window.scrollTo(0, 0);
  }, [filterLevel]);

  const fetchPlans = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const params: any = {
        page: 1,
        limit: 20,
      };
      
      if (filterLevel !== 'all') {
        params.level = filterLevel;
      }

      console.log('Fetching workout plans with params:', params);
      const response = await apiClient.getWorkoutPlans(params);
      console.log('Workout plans response:', response);
      
      // Handle different response structures
      let plansData: WorkoutPlan[] = [];
      if (Array.isArray(response)) {
        plansData = response;
      } else if (response?.data && Array.isArray(response.data)) {
        plansData = response.data;
      } else if ((response as any)?.plans && Array.isArray((response as any).plans)) {
        plansData = (response as any).plans;
      }
      
      console.log('Processed plans data:', plansData);
      console.log('Plan names:', plansData.map(p => p.name));
      
      setPlans(plansData);


    } catch (err: any) {
      console.error('Error fetching workout plans:', err);
      setError(err?.message || 'Failed to fetch workout plans');
      setPlans([]); // Set empty array on error
    } finally {
      setIsLoading(false);
    }
  };

  const getLevelColor = (level: string) => {
    switch (level.toLowerCase()) {
      case 'beginner':
        return 'from-green-500 to-green-600';
      case 'intermediate':
        return 'from-blue-500 to-blue-600';
      case 'advanced':
        return 'from-purple-500 to-purple-600';
      case 'expert':
        return 'from-red-500 to-red-600';
      default:
        return 'from-gray-500 to-gray-600';
    }
  };


  return (
    <div className="min-h-screen bg-gray-900 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-white mb-4">
            Professional Workout Plans
          </h1>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            Choose from our expertly designed workout plans created by certified trainers. 
            Each plan includes detailed exercises, progress tracking, and ongoing support.
          </p>
        </div>

        {/* Filter Buttons */}
        <div className="flex flex-wrap justify-center gap-4 mb-12">
          <button 
            onClick={() => setFilterLevel('all')}
            className={`px-6 py-2 rounded-full font-medium transition-colors ${
              filterLevel === 'all' 
                ? 'bg-red-600 text-white' 
                : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
            }`}
          >
            All Plans
          </button>
          <button 
            onClick={() => setFilterLevel('beginner')}
            className={`px-6 py-2 rounded-full font-medium transition-colors ${
              filterLevel === 'beginner' 
                ? 'bg-red-600 text-white' 
                : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
            }`}
          >
            Beginner
          </button>
          <button 
            onClick={() => setFilterLevel('intermediate')}
            className={`px-6 py-2 rounded-full font-medium transition-colors ${
              filterLevel === 'intermediate' 
                ? 'bg-red-600 text-white' 
                : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
            }`}
          >
            Intermediate
          </button>
          <button 
            onClick={() => setFilterLevel('advanced')}
            className={`px-6 py-2 rounded-full font-medium transition-colors ${
              filterLevel === 'advanced' 
                ? 'bg-red-600 text-white' 
                : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
            }`}
          >
            Advanced
          </button>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="flex justify-center items-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-red-600" />
            <span className="ml-2 text-gray-300">Loading workout plans...</span>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="text-center py-12">
            <div className="text-red-500 text-lg mb-2">Error loading workout plans</div>
            <p className="text-gray-500 mb-4">{error}</p>
            <button
              onClick={fetchPlans}
              className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Workout Plans Grid */}
        {!isLoading && !error && plans && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8">
            {plans.map((plan) => (
              <div
                key={plan._id}
                className="bg-gray-800 rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:scale-105 relative border border-gray-700"
              >
                {plan.isFeatured && (
                  <div className="absolute top-4 right-4 bg-yellow-400 text-yellow-900 px-3 py-1 rounded-full text-sm font-semibold z-10">
                    Featured
                  </div>
                )}

                {/* Plan Header with Image */}
                <div className="relative h-48 overflow-hidden">
                  {/* Custom Image or Fallback */}
                  {(plan as any).images?.[0]?.url ? (
                    <img
                      src={(plan as any).images[0].url}
                      alt={plan.name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        const img = e.target as HTMLImageElement;
                        img.style.display = 'none';
                        const fallback = img.nextElementSibling as HTMLElement;
                        if (fallback) fallback.style.display = 'block';
                      }}
                    />
                  ) : null}
                  
                  {/* Fallback Gradient Background */}
                  <div 
                    className={`absolute inset-0 bg-gradient-to-r ${getLevelColor(plan.level)} ${(plan as any).images?.[0]?.url ? 'hidden' : 'block'}`}
                  >
                  </div>
                  
                  {/* Overlay with semi-transparent background */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                  
                  {/* Content */}
                  <div className="absolute inset-0 p-6 text-white flex flex-col justify-end">
                    {/* Price Badge */}
                    <div className="absolute top-4 right-4 bg-white bg-opacity-20 backdrop-blur-sm rounded-lg px-3 py-2">
                      <div className="text-lg font-bold">Rs. {plan.price.toLocaleString()}</div>
                      <div className="text-xs opacity-90">
                        for {plan.duration?.value || 0} {plan.duration?.unit || 'weeks'}
                      </div>
                    </div>
                    
                    {/* Level Badge */}
                    <div className="absolute top-4 left-4 bg-white bg-opacity-20 backdrop-blur-sm px-3 py-1 rounded-full text-sm font-medium capitalize">
                      {plan.level}
                    </div>
                    
                    {/* Plan Title */}
                    <h3 className="text-xl font-bold mb-1">{plan.name || 'Unnamed Workout Plan'}</h3>
                    <p className="text-sm text-white/90 mb-3 line-clamp-2">{plan.shortDescription || plan.description || 'No description available'}</p>
                    
                    {/* Stats */}
                    <div className="flex items-center space-x-4 text-xs">
                      <div className="flex items-center space-x-1">
                        <Clock className="h-3 w-3" />
                        <span>{plan.duration?.value || 0} {plan.duration?.unit || 'weeks'}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Users className="h-3 w-3" />
                        <span>{plan.activeMembers || 0}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Star className="h-3 w-3 fill-current" />
                        <span>{(plan.averageRating || 0).toFixed(1)}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Plan Content */}
                <div className="p-8">
                  <div className="mb-6">
                    <h4 className="font-semibold text-white mb-3">What's Included:</h4>
                    <ul className="space-y-2">
                      {plan.features && Array.isArray(plan.features) && plan.features.length > 0 ? (
                        plan.features.slice(0, 5).map((feature: any, index: number) => (
                          <li key={index} className="flex items-center text-gray-300">
                            <CheckCircle className="h-4 w-4 text-green-500 mr-2 flex-shrink-0" />
                            {feature.name || feature}
                          </li>
                        ))
                      ) : (
                        <li className="flex items-center text-gray-300">
                          <CheckCircle className="h-4 w-4 text-green-500 mr-2 flex-shrink-0" />
                          Professional workout sessions
                        </li>
                      )}
                    </ul>
                  </div>

                  <div className="mb-6 p-4 bg-gray-700 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <User className="h-5 w-5 text-red-600" />
                      </div>
                      <div>
                        <div className="font-medium text-white">{plan.trainerInfo?.name || 'Unknown Trainer'}</div>
                        <div className="text-sm text-gray-500">Certified Trainer</div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <Link
                      to={`/workout-plan/${plan._id}`}
                      className={`w-full bg-gradient-to-r ${getLevelColor(plan.level)} text-white py-3 px-6 rounded-lg font-semibold hover:opacity-90 transition-all duration-200 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed text-center block`}
                    >
                      {plan.isAvailable ? 'Join This Plan' : 'Plan Full'}
                    </Link>
                    
                    <Link 
                      to={`/workout-plan/${plan._id}`}
                      className="w-full border border-gray-300 text-gray-700 py-3 px-6 rounded-lg font-medium hover:bg-gray-50 transition-colors flex items-center justify-center"
                    >
                      <Download className="h-4 w-4 mr-2" />
                      View Details
                    </Link>
                  </div>
                </div>
              </div>
            ))}
            
            {plans && plans.length === 0 && (
              <div className="col-span-2 text-center py-12">
                <div className="text-gray-400 text-lg mb-2">No workout plans found</div>
                <p className="text-gray-500">Try adjusting your filter criteria.</p>
              </div>
            )}
          </div>
        )}


        {/* Call to Action */}
        {!user && (
          <div className="mt-16 text-center">
            <div className="bg-gradient-to-r from-red-600 to-red-700 text-white rounded-2xl p-8">
              <h2 className="text-2xl font-bold mb-4">Ready to Transform Your Fitness?</h2>
              <p className="text-red-100 mb-6">
                Join thousands of satisfied members and start your fitness journey today.
              </p>
              <Link
                to="/register"
                className="inline-block bg-white text-red-700 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
              >
                Join GainsHub Now
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default WorkoutPlansPage;
