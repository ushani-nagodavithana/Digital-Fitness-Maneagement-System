import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Calendar, 
  Clock, 
  Users, 
  Star, 
  Play, 
  Download,
  Trophy,
  Target,
  TrendingUp,
  CheckCircle,
  Award,
  Flame,
  Zap,
  Shield,
  BookOpen
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { apiClient, WorkoutPlanRequest } from '../../services/api';

interface EnrolledPlan {
  _id: string;
  plan: {
    _id: string;
    name: string;
    description: string;
    level: string;
    duration: {
      value: number;
      unit: string;
    };
    price: number;
    trainerInfo: {
      name: string;
      bio?: string;
    };
    averageRating: number;
    features?: any[];
    images?: Array<{
      url: string;
      alt?: string;
      isPrimary: boolean;
    }>;
  };
  enrolledAt: string;
  status: 'active' | 'completed' | 'paused';
  progress: number;
  currentWeek: number;
  totalWeeks: number;
  completedSessions: number;
  totalSessions: number;
}

const MyWorkoutPlansPage: React.FC = () => {
  useAuth();
  const [enrolledPlans, setEnrolledPlans] = useState<EnrolledPlan[]>([]);
  const [customRequests, setCustomRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [submittingRequest, setSubmittingRequest] = useState(false);
  const [requestError, setRequestError] = useState<string>('');
  const [requestForm, setRequestForm] = useState({
    weightKg: '' as any,
    heightCm: '' as any,
    age: '' as any,
    gender: '' as any,
    experienceLevel: 'beginner',
    goals: [] as string[],
    injuriesOrConditions: '',
    preferredSessionsPerWeek: 3,
    notesForTrainer: '',
  });

  useEffect(() => {
    fetchEnrolledPlans();
    fetchCustomRequests();
    // Scroll to top when component mounts
    window.scrollTo(0, 0);
  }, []);

  const fetchEnrolledPlans = async () => {
    try {
      setLoading(true);
      // This would be a new API endpoint to get user's enrolled plans
      const response = await apiClient.getUserEnrolledPlans();
      setEnrolledPlans(response.data || []);
    } catch (err: any) {
      setError(err.message || 'Failed to load your workout plans');
      // For demo purposes, show some mock data
      setEnrolledPlans([
        {
          _id: '1',
          plan: {
            _id: 'plan1',
            name: 'Intermediate Muscle Building',
            description: 'Advanced muscle-building techniques with progressive overload and periodization.',
            level: 'intermediate',
            duration: { value: 16, unit: 'weeks' },
            price: 15000,
            trainerInfo: { name: 'Sarah Williams', bio: 'Certified trainer with 8 years experience' },
            averageRating: 4.9,
            features: [
              { name: '4 workouts per week' },
              { name: 'Video demonstrations' },
              { name: 'Meal planning guide' },
              { name: 'Weekly check-ins' }
            ],
            images: [
              {
                url: 'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=800&h=600&fit=crop',
                alt: 'Intermediate workout',
                isPrimary: true
              }
            ]
          },
          enrolledAt: '2025-01-15T00:00:00Z',
          status: 'active',
          progress: 40,
          currentWeek: 6,
          totalWeeks: 16,
          completedSessions: 24,
          totalSessions: 64
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const fetchCustomRequests = async () => {
    try {
      const response = await apiClient.getMyWorkoutPlanRequests();
      const requests = (response as any).data || [];
      // Filter only fulfilled requests with linked plans
      const fulfilledWithPlans = requests.filter(
        (req: any) => req.status === 'fulfilled' && req.linkedPlan
      );
      setCustomRequests(fulfilledWithPlans);
    } catch (err: any) {
      console.error('Failed to load custom requests:', err);
    }
  };

  // removed unused getLevelColor

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-gradient-to-r from-green-500 to-green-600 text-white';
      case 'completed': return 'bg-gradient-to-r from-blue-500 to-blue-600 text-white';
      case 'paused': return 'bg-gradient-to-r from-yellow-500 to-yellow-600 text-white';
      default: return 'bg-gradient-to-r from-gray-500 to-gray-600 text-white';
    }
  };

  const getLevelIcon = (level: string) => {
    switch (level.toLowerCase()) {
      case 'beginner': return <Shield className="h-5 w-5" />;
      case 'intermediate': return <Flame className="h-5 w-5" />;
      case 'advanced': return <Zap className="h-5 w-5" />;
      case 'expert': return <Award className="h-5 w-5" />;
      default: return <Target className="h-5 w-5" />;
    }
  };

  const getLevelGradient = (level: string) => {
    switch (level.toLowerCase()) {
      case 'begin': return 'from-green-400 via-green-500 to-green-600';
      case 'intermediate': return 'from-blue-400 via-blue-500 to-blue-600';
      case 'advanced': return 'from-purple-400 via-purple-500 to-purple-600';
      case 'expert': return 'from-red-400 via-red-500 to-red-600';
      default: return 'from-gray-400 via-gray-500 to-gray-600';
    }
  };

  const getWorkoutImages = (level: string) => {
    switch (level?.toLowerCase()) {
      case 'beginner': return [
        'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800&h=600&fit=crop',
        'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=800&h=600&fit=crop'
      ];
      case 'intermediate': return [
        'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=800&h=600&fit=crop',
        'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=800&h=600&fit=crop'
      ];
      case 'advanced': return [
        'https://images.unsplash.com/photo-1534258936925-c58bed479fcb?w=800&h=600&fit=crop',
        'https://images.unsplash.com/photo-1571902943202-507ec2618e8f?w=800&h=600&fit=crop'
      ];
      case 'expert': return [
        'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=800&h=600&fit=crop',
        'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=800&h=600&fit=crop'
      ];
      default: return [
        'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800&h=600&fit=crop',
        'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=800&h=600&fit=crop'
      ];
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const goalOptions = [
    'weight-loss',
    'muscle-gain',
    'endurance',
    'strength',
    'flexibility',
    'general-fitness',
    'sports-performance',
    'rehabilitation',
  ];

  const submitRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingRequest(true);
    setRequestError('');
    try {
      // Basic validation
      const weight = Number(requestForm.weightKg);
      const height = Number(requestForm.heightCm);
      if (!weight || !height) {
        throw new Error('Please provide weight and height');
      }
      await apiClient.createWorkoutPlanRequest({
        weightKg: weight,
        heightCm: height,
        age: requestForm.age ? Number(requestForm.age) : undefined,
        gender: requestForm.gender || undefined,
        experienceLevel: requestForm.experienceLevel as any,
        goals: requestForm.goals,
        injuriesOrConditions: requestForm.injuriesOrConditions || undefined,
        preferredSessionsPerWeek: Number(requestForm.preferredSessionsPerWeek) || 3,
        notesForTrainer: requestForm.notesForTrainer || undefined,
      });
      setShowRequestModal(false);
      setRequestForm({
        weightKg: '',
        heightCm: '',
        age: '',
        gender: '',
        experienceLevel: 'beginner',
        goals: [],
        injuriesOrConditions: '',
        preferredSessionsPerWeek: 3,
        notesForTrainer: '',
      });
      alert('Request submitted! A trainer will contact you and prepare a custom plan.');
    } catch (err: any) {
      setRequestError(err?.message || 'Failed to submit request');
    } finally {
      setSubmittingRequest(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-blue-800 py-16 mb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="flex items-center justify-center mb-6">
              <div className="w-16 h-16 bg-white bg-opacity-20 rounded-full flex items-center justify-center mr-4">
                <Trophy className="h-8 w-8 text-white" />
              </div>
              <h1 className="text-4xl md:text-5xl font-bold text-white mb-2">My Workout Plans</h1>
            </div>
            <p className="text-xl text-blue-100 max-w-2xl mx-auto">
              Track your fitness journey, maintain your progress, and achieve your goals with our comprehensive workout plans
            </p>
            <div className="mt-6">
              <button
                onClick={() => setShowRequestModal(true)}
                className="inline-block bg-white text-blue-700 px-6 py-3 rounded-xl font-semibold hover:bg-gray-100 transition-all duration-300 shadow-lg"
              >
                Request Custom Workout Plan
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100 transform hover:scale-105 transition-all duration-300">
            <div className="flex items-center">
              <div className="w-14 h-14 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
                <Trophy className="h-7 w-7 text-white" />
              </div>
              <div className="ml-4">
                <div className="text-3xl font-bold text-gray-900">{enrolledPlans.length}</div>
                <div className="text-sm text-gray-600 font-medium">Total Plans</div>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100 transform hover:scale-105 transition-all duration-300">
            <div className="flex items-center">
              <div className="w-14 h-14 bg-gradient-to-r from-green-500 to-green-600 rounded-xl flex items-center justify-center shadow-lg">
                <Target className="h-7 w-7 text-white" />
              </div>
              <div className="ml-4">
                <div className="text-3xl font-bold text-gray-900">
                  {enrolledPlans.filter(plan => plan.status === 'active').length}
                </div>
                <div className="text-sm text-gray-600 font-medium">Active Plans</div>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100 transform hover:scale-105 transition-all duration-300">
            <div className="flex items-center">
              <div className="w-14 h-14 bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                <CheckCircle className="h-7 w-7 text-white" />
              </div>
              <div className="ml-4">
                <div className="text-3xl font-bold text-gray-900">
                  {enrolledPlans.reduce((total, plan) => total + plan.completedSessions, 0)}
                </div>
                <div className="text-sm text-gray-600 font-medium">Sessions Completed</div>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100 transform hover:scale-105 transition-all duration-300">
            <div className="flex items-center">
              <div className="w-14 h-14 bg-gradient-to-r from-orange-500 to-orange-600 rounded-xl flex items-center justify-center shadow-lg">
                <TrendingUp className="h-7 w-7 text-white" />
              </div>
              <div className="ml-4">
                <div className="text-3xl font-bold text-gray-900">
                  {enrolledPlans.length > 0 
                    ? Math.round(enrolledPlans.reduce((total, plan) => total + plan.progress, 0) / enrolledPlans.length)
                    : 0}%
                </div>
                <div className="text-sm text-gray-600 font-medium">Avg Progress</div>
              </div>
            </div>
          </div>
        </div>

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-8">
            <p className="text-red-800">{error}</p>
          </div>
        )}

        {/* Enrolled Plans */}
        {enrolledPlans.length === 0 && customRequests.length === 0 ? (
          <div className="text-center py-20">
            <div className="relative mb-8">
              <div className="w-32 h-32 bg-gradient-to-r from-blue-100 to-purple-100 rounded-full flex items-center justify-center mx-auto shadow-2xl">
                <div className="w-24 h-24 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center shadow-lg">
                  <Trophy className="h-12 w-12 text-white" />
                </div>
              </div>
              <div className="absolute -top-2 -right-2 w-8 h-8 bg-yellow-400 rounded-full flex items-center justify-center shadow-lg">
                <Zap className="h-5 w-5 text-white" />
              </div>
            </div>
            <h3 className="text-3xl font-bold text-gray-900 mb-4">Ready to Start Your Fitness Journey?</h3>
            <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
              You haven't enrolled in any workout plans yet. Discover our expertly crafted fitness programs designed to help you achieve your goals!
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/workout-plans"
                className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-4 rounded-xl font-semibold hover:from-blue-700 hover:to-purple-700 transition-all duration-300 transform hover:scale-105 shadow-lg"
              >
                Browse Workout Plans
              </Link>
              <Link
                to="/membership"
                className="bg-white border-2 border-blue-300 text-blue-600 px-8 py-4 rounded-xl font-semibold hover:bg-blue-50 transition-all duration-300 shadow-lg"
              >
                Learn About Membership
              </Link>
              <button
                onClick={() => setShowRequestModal(true)}
                className="bg-white border-2 border-green-300 text-green-700 px-8 py-4 rounded-xl font-semibold hover:bg-green-50 transition-all duration-300 shadow-lg"
              >
                Request Custom Plan
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Custom Plans Section */}
            {customRequests.length > 0 && (
              <div className="mb-12">
                <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
                  <Award className="h-6 w-6 mr-2 text-purple-600" />
                  My Custom Workout Plans
                </h2>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {customRequests.map((request) => {
                    const plan = request.linkedPlan;
                    return (
                      <div key={request._id} className="bg-white rounded-3xl shadow-2xl overflow-hidden transform hover:scale-105 transition-all duration-500 border-2 border-purple-200">
                        {/* Custom Plan Badge */}
                        <div className="relative h-48 overflow-hidden">
                          <img 
                            src={plan.images?.[0]?.url || 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800&h=600&fit=crop'} 
                            alt={plan.name}
                            className="w-full h-full object-cover filter brightness-75"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
                          
                          {/* Custom Badge */}
                          <div className="absolute top-4 right-4">
                            <span className="px-4 py-2 rounded-full text-sm font-semibold bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg flex items-center">
                              <Award className="h-4 w-4 mr-1" />
                              Custom Plan
                            </span>
                          </div>
                          
                          {/* Level Badge */}
                          <div className="absolute top-4 left-4">
                            <div className="flex items-center space-x-2 px-4 py-2 rounded-full bg-white bg-opacity-90 backdrop-blur-sm">
                              <div className="text-gray-600">
                                {getLevelIcon(plan.level || 'beginner')}
                              </div>
                              <span className="text-sm font-medium text-gray-700 capitalize">
                                {plan.level || 'beginner'}
                              </span>
                            </div>
                          </div>
                          
                          {/* Plan Name Overlay */}
                          <div className="absolute bottom-4 left-4 right-4">
                            <h3 className="text-2xl font-bold text-white mb-1">{plan.name}</h3>
                            <p className="text-white/90 text-sm line-clamp-2">{plan.description}</p>
                          </div>
                        </div>
                        
                        {/* Content */}
                        <div className="p-8">
                          <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-4 mb-6 border border-purple-100">
                            <div className="flex items-center space-x-2 text-sm text-purple-900">
                              <CheckCircle className="h-5 w-5 text-purple-600" />
                              <span className="font-semibold">This plan was created specifically for you based on your request!</span>
                            </div>
                          </div>

                          <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center space-x-4">
                              <div className="text-center">
                                <div className="text-3xl font-bold text-gray-900">{plan.duration?.value || 0}</div>
                                <div className="text-sm text-gray-500">{plan.duration?.unit || 'weeks'}</div>
                              </div>
                              <div className="w-px h-12 bg-gray-200"></div>
                              <div className="text-center">
                                <div className="text-3xl font-bold text-gray-900">{(plan.averageRating || 0).toFixed(1)}</div>
                                <div className="text-sm text-gray-500">Rating</div>
                              </div>
                            </div>
                          </div>

                          {/* Trainer Info */}
                          <div className="bg-gradient-to-r from-gray-50 to-blue-50 rounded-xl p-4 mb-6 border border-gray-100">
                            <div className="flex items-center space-x-3">
                              <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full flex items-center justify-center shadow-lg">
                                <Users className="h-6 w-6 text-white" />
                              </div>
                              <div>
                                <div className="font-semibold text-gray-900">{plan.trainerInfo?.name || 'Professional Trainer'}</div>
                                <div className="text-sm text-gray-600">Your Personal Trainer</div>
                              </div>
                            </div>
                          </div>

                          {/* Action Buttons */}
                          <div className="flex flex-col sm:flex-row gap-3">
                            <Link
                              to={`/workout-plan/${plan._id}`}
                              className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-4 rounded-xl font-semibold hover:from-purple-700 hover:to-pink-700 transition-all duration-300 transform hover:scale-105 shadow-lg flex items-center justify-center"
                            >
                              <Play className="h-5 w-5 mr-2" />
                              Start Training
                            </Link>
                            <Link
                              to={`/workout-plan/${plan._id}`}
                              className="flex-1 bg-white border-2 border-gray-200 text-gray-700 px-6 py-4 rounded-xl font-semibold hover:bg-gray-50 hover:border-purple-300 transition-all duration-300 flex items-center justify-center"
                            >
                              <BookOpen className="h-5 w-5 mr-2" />
                              View Details
                            </Link>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Regular Enrolled Plans */}
            {enrolledPlans.length > 0 && (
              <div>
                {customRequests.length > 0 && (
                  <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
                    <Trophy className="h-6 w-6 mr-2 text-blue-600" />
                    My Enrolled Plans
                  </h2>
                )}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {enrolledPlans.map((enrolledPlan) => (
              <div key={enrolledPlan._id} className="bg-white rounded-3xl shadow-2xl overflow-hidden transform hover:scale-105 transition-all duration-500 border border-gray-100">
                {/* Image Header */}
                <div className="relative h-48 overflow-hidden">
                  {/* Use custom workout plan image if available, otherwise fallback to level-based images */}
                  <img 
                    src={(enrolledPlan.plan as any)?.images?.[0]?.url || getWorkoutImages(enrolledPlan.plan?.level || 'beginner')[0]} 
                    alt={enrolledPlan.plan?.name || 'Workout Plan'}
                    className="w-full h-full object-cover filter brightness-75"
                    onError={(e) => {
                      const img = e.target as HTMLImageElement;
                      const fallbackImage = getWorkoutImages(enrolledPlan.plan?.level || 'beginner')[0];
                      if (img.src !== fallbackImage) {
                        img.src = fallbackImage;
                      }
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
                  
                  {/* Status Badge */}
                  <div className="absolute top-4 right-4">
                    <span className={`px-4 py-2 rounded-full text-sm font-semibold ${getStatusColor(enrolledPlan.status)} shadow-lg`}>
                      {enrolledPlan.status.charAt(0).toUpperCase() + enrolledPlan.status.slice(1)}
                    </span>
                  </div>
                  
                  {/* Level Badge */}
                  <div className="absolute top-4 left-4">
                    <div className={`flex items-center space-x-2 px-4 py-2 rounded-full bg-white bg-opacity-90 backdrop-blur-sm`}>
                      <div className="text-gray-600">
                        {getLevelIcon(enrolledPlan.plan?.level || 'beginner')}
                      </div>
                      <span className="text-sm font-medium text-gray-700 capitalize">
                        {enrolledPlan.plan?.level || 'beginner'}
                      </span>
                    </div>
                  </div>
                  
                  {/* Plan Name Overlay */}
                  <div className="absolute bottom-4 left-4 right-4">
                    <h3 className="text-2xl font-bold text-white mb-1">{enrolledPlan.plan?.name || 'Workout Plan'}</h3>
                    <p className="text-white/90 text-sm line-clamp-2">{enrolledPlan.plan?.description || 'No description available'}</p>
                  </div>
                </div>
                
                {/* Content */}
                <div className="p-8">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center space-x-4">
                      <div className="text-center">
                        <div className="text-3xl font-bold text-gray-900">{enrolledPlan.currentWeek}</div>
                        <div className="text-sm text-gray-500">Current Week</div>
                      </div>
                      <div className="w-px h-12 bg-gray-200"></div>
                      <div className="text-center">
                        <div className="text-3xl font-bold text-gray-900">{enrolledPlan.totalWeeks}</div>
                        <div className="text-sm text-gray-500">Total Weeks</div>
                      </div>
                      <div className="w-px h-12 bg-gray-200"></div>
                      <div className="text-center">
                        <div className="text-3xl font-bold text-gray-900">{(enrolledPlan.plan?.averageRating || 0).toFixed(1)}</div>
                        <div className="text-sm text-gray-500">Rating</div>
                      </div>
                    </div>
                  </div>

                  {/* Progress Section */}
                  <div className="mb-6">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-sm font-semibold text-gray-700">Overall Progress</span>
                      <span className="text-lg font-bold text-blue-600">{enrolledPlan.progress}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-4 mb-3">
                      <div 
                        className={`bg-gradient-to-r ${getLevelGradient(enrolledPlan.plan?.level || 'beginner')} h-4 rounded-full transition-all duration-500`}
                        style={{ width: `${enrolledPlan.progress}%` }}
                      ></div>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center text-gray-600">
                        <CheckCircle className="h-4 w-4 mr-2 text-green-500" />
                        <span>{enrolledPlan.completedSessions} sessions completed</span>
                      </div>
                      <div className="flex items-center text-gray-600">
                        <Clock className="h-4 w-4 mr-2 text-blue-500" />
                        <span>{enrolledPlan.totalSessions - enrolledPlan.completedSessions} remaining</span>
                      </div>
                    </div>
                  </div>

                  {/* Trainer Info */}
                  <div className="bg-gradient-to-r from-gray-50 to-blue-50 rounded-xl p-4 mb-6 border border-gray-100">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full flex items-center justify-center shadow-lg">
                        <Users className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <div className="font-semibold text-gray-900">{enrolledPlan.plan?.trainerInfo?.name || 'Professional Trainer'}</div>
                        <div className="text-sm text-gray-600">Professional Trainer</div>
                      </div>
                    </div>
                  </div>

                  {/* Enrollment Info */}
                  <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-4 mb-6 border border-gray-100">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center text-gray-600">
                          <Calendar className="h-4 w-4 mr-2 text-purple-500" />
                          <span className="text-sm">Started {formatDate(enrolledPlan.enrolledAt)}</span>
                        </div>
                      </div>
                      <div className="flex items-center text-gray-600">
                        <Star className="h-4 w-4 mr-2 text-yellow-500 fill-current" />
                        <span className="text-sm font-medium">{(enrolledPlan.plan?.averageRating || 0).toFixed(1)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-col sm:flex-row gap-3">
                    <button className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-4 rounded-xl font-semibold hover:from-blue-700 hover:to-blue-800 transition-all duration-300 transform hover:scale-105 shadow-lg flex items-center justify-center">
                      <Play className="h-5 w-5 mr-2" />
                      Continue Workout
                    </button>
                    <Link
                      to={`/my-workout-plan/${enrolledPlan.plan?._id || enrolledPlan._id}`}
                      className="flex-1 bg-white border-2 border-gray-200 text-gray-700 px-6 py-4 rounded-xl font-semibold hover:bg-gray-50 hover:border-blue-300 transition-all duration-300 flex items-center justify-center"
                    >
                      <BookOpen className="h-5 w-5 mr-2" />
                      View Details
                    </Link>
                    <button className="bg-white border-2 border-gray-200 text-gray-700 px-6 py-4 rounded-xl font-semibold hover:bg-gray-50 hover:border-green-300 transition-all duration-300 flex items-center justify-center">
                      <Download className="h-5 w-5 mr-2" />
                      Download
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
              </div>
            )}
          </>
        )}

        {/* Call to Action */}
        {(enrolledPlans.length > 0 || customRequests.length > 0) && (
          <div className="mt-16 text-center">
            <div className="relative overflow-hidden bg-gradient-to-r from-green-600 via-blue-600 to-purple-700 text-white rounded-3xl p-12 shadow-2xl">
              <div className="absolute inset-0 bg-black/10"></div>
              <div className="relative">
                <div className="flex items-center justify-center mb-6">
                  <div className="w-16 h-16 bg-white bg-opacity-20 rounded-full flex items-center justify-center mr-4">
                    <Flame className="h-8 w-8 text-white" />
                  </div>
                  <h2 className="text-4xl font-bold">Ready for More?</h2>
                </div>
                <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
                  Explore more workout plans to diversify your fitness routine and keep pushing your limits!
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Link
                    to="/workout-plans"
                    className="inline-block bg-white text-green-700 px-8 py-4 rounded-xl font-semibold hover:bg-gray-100 transition-all duration-300 transform hover:scale-105 shadow-xl"
                  >
                    Browse More Plans
                  </Link>
                  <Link
                    to="/membership"
                    className="inline-block bg-green-700 text-white px-8 py-4 rounded-xl font-semibold hover:bg-green-800 transition-all duration-300 transform hover:scale-105 shadow-xl border border-green-400"
                  >
                    Upgrade Membership
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Request Workout Plan Modal */}
      {showRequestModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-2xl font-bold text-gray-900">Request a Custom Workout Plan</h3>
              <button onClick={() => setShowRequestModal(false)} className="text-gray-500 hover:text-gray-700">✕</button>
            </div>

            {requestError && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded mb-4 text-sm">{requestError}</div>
            )}

            <form onSubmit={submitRequest} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Weight (kg)</label>
                  <input type="number" min={1} max={500} required value={requestForm.weightKg}
                    onChange={(e) => setRequestForm({ ...requestForm, weightKg: e.target.value })}
                    className="w-full border rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Height (cm)</label>
                  <input type="number" min={30} max={300} required value={requestForm.heightCm}
                    onChange={(e) => setRequestForm({ ...requestForm, heightCm: e.target.value })}
                    className="w-full border rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Age</label>
                  <input type="number" min={10} max={120} value={requestForm.age}
                    onChange={(e) => setRequestForm({ ...requestForm, age: e.target.value })}
                    className="w-full border rounded-lg px-3 py-2" />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
                  <select value={requestForm.gender}
                    onChange={(e) => setRequestForm({ ...requestForm, gender: e.target.value })}
                    className="w-full border rounded-lg px-3 py-2">
                    <option value="">Prefer not to say</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Experience Level</label>
                  <select value={requestForm.experienceLevel}
                    onChange={(e) => setRequestForm({ ...requestForm, experienceLevel: e.target.value })}
                    className="w-full border rounded-lg px-3 py-2">
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Sessions / week</label>
                  <input type="number" min={1} max={7} value={requestForm.preferredSessionsPerWeek}
                    onChange={(e) => setRequestForm({ ...requestForm, preferredSessionsPerWeek: Number(e.target.value) })}
                    className="w-full border rounded-lg px-3 py-2" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Your Goals</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {goalOptions.map(g => (
                    <label key={g} className="flex items-center gap-2 text-sm text-gray-700">
                      <input type="checkbox"
                        checked={requestForm.goals.includes(g)}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          setRequestForm(prev => ({
                            ...prev,
                            goals: checked ? [...prev.goals, g] : prev.goals.filter(x => x !== g)
                          }));
                        }}
                      />
                      <span className="capitalize">{g.replace('-', ' ')}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Injuries or medical conditions</label>
                <textarea rows={2} value={requestForm.injuriesOrConditions}
                  onChange={(e) => setRequestForm({ ...requestForm, injuriesOrConditions: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2" placeholder="Optional" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes for trainer</label>
                <textarea rows={3} value={requestForm.notesForTrainer}
                  onChange={(e) => setRequestForm({ ...requestForm, notesForTrainer: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2" placeholder="Anything else we should know?" />
              </div>

              <div className="flex gap-3">
                <button type="submit" disabled={submittingRequest}
                  className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50">
                  {submittingRequest ? 'Submitting…' : 'Submit Request'}
                </button>
                <button type="button" onClick={() => setShowRequestModal(false)}
                  className="bg-gray-200 text-gray-700 px-6 py-3 rounded-lg font-semibold hover:bg-gray-300">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyWorkoutPlansPage;
