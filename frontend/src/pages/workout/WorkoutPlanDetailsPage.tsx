import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  ArrowLeft, 
  Star, 
  Users, 
  Clock, 
  Target, 
  CheckCircle, 
  Share2,
  Heart,
  User,
  Award,
  Shield
} from 'lucide-react';
import { apiClient, WorkoutPlan } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';

const WorkoutPlanDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [plan, setPlan] = useState<WorkoutPlan | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    if (id) {
      fetchPlanDetails();
    }
  }, [id]);

  const fetchPlanDetails = async () => {
    try {
      setLoading(true);
      const response = await apiClient.getWorkoutPlan(id!);
      // The backend returns the plan directly, not wrapped in a data field
      setPlan(response);
    } catch (err: any) {
      setError(err.message || 'Failed to load workout plan details');
    } finally {
      setLoading(false);
    }
  };

  const handleJoinPlan = () => {
    if (!user) {
      navigate('/login');
      return;
    }

    // Redirect to payment page with plan ID
    navigate(`/payment/workout-plan/${id}`);
  };

  const toggleFavorite = () => {
    setIsFavorite(!isFavorite);
    // TODO: Implement favorite functionality
  };

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'beginner': return 'from-green-500 to-green-600';
      case 'intermediate': return 'from-blue-500 to-blue-600';
      case 'advanced': return 'from-purple-500 to-purple-600';
      case 'expert': return 'from-red-500 to-red-600';
      default: return 'from-gray-500 to-gray-600';
    }
  };

  const getLevelBadgeColor = (level: string) => {
    switch (level) {
      case 'beginner': return 'bg-green-100 text-green-800';
      case 'intermediate': return 'bg-blue-100 text-blue-800';
      case 'advanced': return 'bg-purple-100 text-purple-800';
      case 'expert': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error || !plan) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Workout Plan Not Found</h2>
          <p className="text-gray-600 mb-6">{error || 'The workout plan you\'re looking for doesn\'t exist.'}</p>
          <Link 
            to="/workout-plans" 
            className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
          >
            Back to Workout Plans
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate(-1)}
              className="flex items-center text-gray-600 hover:text-gray-900 transition-colors"
            >
              <ArrowLeft className="h-5 w-5 mr-2" />
              Back
            </button>
            <div className="flex items-center space-x-3">
              <button
                onClick={toggleFavorite}
                className={`p-2 rounded-lg transition-colors ${
                  isFavorite ? 'text-red-500 bg-red-50' : 'text-gray-400 hover:text-red-500 hover:bg-red-50'
                }`}
              >
                <Heart className={`h-5 w-5 ${isFavorite ? 'fill-current' : ''}`} />
              </button>
              <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                <Share2 className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Plan Hero Image */}
            {plan.images && plan.images.length > 0 && (
              <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
                <div className="relative h-64 md:h-80">
                  <img 
                    src={plan.images[0].url} 
                    alt={plan.images[0].alt || plan.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      const img = e.target as HTMLImageElement;
                      img.style.display = 'none';
                      img.parentElement!.innerHTML = `
                        <div class="w-full h-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center">
                          <div class="text-center text-white">
                            <div class="text-6xl font-bold mb-2">${plan.level.charAt(0).toUpperCase()}</div>
                            <div class="text-xl font-semibold">${plan.name}</div>
                          </div>
                        </div>
                      `;
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
                  <div className="absolute bottom-4 left-4 right-4">
                    <div className="flex items-center space-x-3 mb-2">
                      <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${getLevelBadgeColor(plan.level)}`}>
                        {plan.level.charAt(0).toUpperCase() + plan.level.slice(1)}
                      </span>
                      <span className="inline-block px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                        {plan.category.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                      </span>
                    </div>
                    <h1 className="text-3xl font-bold text-white mb-2">{plan.name}</h1>
                    <p className="text-white/90 text-lg overflow-hidden" style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>{plan.description}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Plan Header */}
            <div className="bg-white rounded-2xl shadow-lg p-8">
              <div className="flex items-start justify-between mb-6">
                <div className="flex-1">
                  {(!plan.images || plan.images.length === 0) && (
                    <>
                      <div className="flex items-center space-x-3 mb-4">
                        <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${getLevelBadgeColor(plan.level)}`}>
                          {plan.level.charAt(0).toUpperCase() + plan.level.slice(1)}
                        </span>
                        <span className="inline-block px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                          {plan.category.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                        </span>
                      </div>
                      <h1 className="text-3xl font-bold text-gray-900 mb-4">{plan.name}</h1>
                      <p className="text-lg text-gray-600 leading-relaxed">{plan.description}</p>
                    </>
                  )}
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div className="text-center">
                  <div className="flex items-center justify-center w-12 h-12 bg-blue-100 rounded-lg mx-auto mb-2">
                    <Clock className="h-6 w-6 text-blue-600" />
                  </div>
                  <div className="text-2xl font-bold text-gray-900">{plan.duration.value}</div>
                  <div className="text-sm text-gray-600">{plan.duration.unit}</div>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center w-12 h-12 bg-green-100 rounded-lg mx-auto mb-2">
                    <Users className="h-6 w-6 text-green-600" />
                  </div>
                  <div className="text-2xl font-bold text-gray-900">{plan.activeMembers || 0}</div>
                  <div className="text-sm text-gray-600">Active Members</div>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center w-12 h-12 bg-yellow-100 rounded-lg mx-auto mb-2">
                    <Star className="h-6 w-6 text-yellow-600" />
                  </div>
                  <div className="text-2xl font-bold text-gray-900">{(plan.averageRating || 0).toFixed(1)}</div>
                  <div className="text-sm text-gray-600">Rating</div>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center w-12 h-12 bg-purple-100 rounded-lg mx-auto mb-2">
                    <Target className="h-6 w-6 text-purple-600" />
                  </div>
                  <div className="text-2xl font-bold text-gray-900">{plan.difficulty || 0}/10</div>
                  <div className="text-sm text-gray-600">Difficulty</div>
                </div>
              </div>
            </div>

            {/* Trainer Info */}
            <div className="bg-white rounded-2xl shadow-lg p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Meet Your Trainer</h2>
              <div className="flex items-start space-x-6">
                <div className="w-20 h-20 bg-gray-200 rounded-full flex items-center justify-center">
                  <User className="h-10 w-10 text-gray-400" />
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">{plan.trainerInfo?.name || 'Unknown Trainer'}</h3>
                  <p className="text-gray-600 mb-4">{plan.trainerInfo?.bio || 'Certified fitness trainer with years of experience helping people achieve their fitness goals.'}</p>
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center text-sm text-gray-600">
                      <Award className="h-4 w-4 mr-1" />
                      {plan.trainerInfo?.experience || 0} years experience
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <Shield className="h-4 w-4 mr-1" />
                      {plan.trainerInfo?.certifications?.length || 0} certifications
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Features */}
            {plan.features && Array.isArray(plan.features) && plan.features.length > 0 && (
              <div className="bg-white rounded-2xl shadow-lg p-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">What's Included</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {plan.features.map((feature: any, index: number) => (
                    <div key={index} className="flex items-start space-x-3">
                      <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                      <div>
                        <h3 className="font-medium text-gray-900">{feature.name}</h3>
                        {feature.description && (
                          <p className="text-sm text-gray-600">{feature.description}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Sessions */}
            {plan.sessions && Array.isArray(plan.sessions) && plan.sessions.length > 0 && (
              <div className="bg-white rounded-2xl shadow-lg p-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Workout Sessions</h2>
                <div className="space-y-4">
                  {plan.sessions.map((session: any, index: number) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="text-lg font-semibold text-gray-900">{session.name}</h3>
                        <span className="text-sm text-gray-600">{session.duration} minutes</span>
                      </div>
                      {session.description && (
                        <p className="text-gray-600 mb-3">{session.description}</p>
                      )}
                      {session.exercises && Array.isArray(session.exercises) && session.exercises.length > 0 && (
                        <div className="space-y-2">
                          <h4 className="font-medium text-gray-900">Exercises:</h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                            {session.exercises.map((exercise: any, exIndex: number) => (
                              <div key={exIndex} className="text-sm text-gray-600">
                                • {exercise.name}
                                {exercise.sets && exercise.reps && (
                                  <span className="text-gray-400"> ({exercise.sets} sets × {exercise.reps})</span>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Join Plan Card */}
            <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-8">
              <div className="text-center mb-6">
                <div className="text-3xl font-bold text-gray-900 mb-2">Rs. {plan.price.toLocaleString()}</div>
                {plan.compareAtPrice && plan.compareAtPrice > plan.price && (
                  <div className="text-lg text-gray-500 line-through mb-2">Rs. {plan.compareAtPrice.toLocaleString()}</div>
                )}
                <div className="text-sm text-gray-600">One-time payment</div>
              </div>

              <div className="space-y-4 mb-6">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Duration</span>
                  <span className="font-medium">{plan.duration.value} {plan.duration.unit}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Level</span>
                  <span className="font-medium capitalize">{plan.level}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Members</span>
                  <span className="font-medium">{plan.activeMembers || 0}/{plan.maxMembers || 0}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Rating</span>
                  <div className="flex items-center">
                    <Star className="h-4 w-4 text-yellow-400 fill-current mr-1" />
                    <span className="font-medium">{(plan.averageRating || 0).toFixed(1)}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <button
                  onClick={handleJoinPlan}
                  disabled={!plan.isAvailable}
                  className={`w-full py-3 px-6 rounded-lg font-semibold transition-all duration-200 ${
                    plan.isAvailable
                      ? `bg-gradient-to-r ${getLevelColor(plan.level)} text-white hover:opacity-90 transform hover:scale-105`
                      : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  {plan.isAvailable ? 'Join This Plan' : 'Plan Full'}
                </button>
                
              </div>

              {!user && (
                <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                  <p className="text-sm text-blue-800 text-center">
                    <Link to="/login" className="font-medium hover:underline">Sign in</Link> to join this plan
                  </p>
                </div>
              )}
            </div>

            {/* Reviews */}
            {(plan as any).reviews && (plan as any).reviews.length > 0 && (
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Reviews</h3>
                <div className="space-y-4">
                  {(plan as any).reviews.slice(0, 3).map((review: any, index: number) => (
                    <div key={index} className="border-b border-gray-100 pb-4 last:border-b-0">
                      <div className="flex items-center space-x-2 mb-2">
                        <div className="flex">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`h-4 w-4 ${
                                i < review.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
                              }`}
                            />
                          ))}
                        </div>
                        <span className="text-sm text-gray-600">{review.title}</span>
                      </div>
                      <p className="text-sm text-gray-600">{review.comment}</p>
                    </div>
                  ))}
                </div>
                <button className="w-full mt-4 text-sm text-blue-600 hover:text-blue-800 font-medium">
                  View All Reviews ({(plan as any).reviewCount || 0})
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default WorkoutPlanDetailsPage;
