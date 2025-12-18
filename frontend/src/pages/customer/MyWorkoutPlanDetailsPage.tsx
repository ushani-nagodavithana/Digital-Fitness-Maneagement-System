import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  ArrowLeft, 
  Star, 
  Users, 
  Clock, 
  Target, 
  CheckCircle, 
  Calendar,
  Play,
  Pause,
  RotateCcw,
  TrendingUp,
  Award,
  Zap,
  Timer,
  Dumbbell,
  Activity,
  BarChart3
} from 'lucide-react';
import { apiClient, WorkoutPlan } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';

interface EnrolledPlan {
  _id: string;
  plan: WorkoutPlan;
  enrolledAt: string;
  status: string;
  progress: number;
  currentWeek: number;
  completedSessions: number;
  totalSessions: number;
}

const MyWorkoutPlanDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [enrolledPlan, setEnrolledPlan] = useState<EnrolledPlan | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());

  useEffect(() => {
    if (id) {
      fetchEnrolledPlanDetails();
    }
    // Scroll to top when component mounts
    window.scrollTo(0, 0);
  }, [id]);

  const fetchEnrolledPlanDetails = async () => {
    try {
      setLoading(true);
      const response = await apiClient.getUserEnrolledPlans();
      console.log('API Response:', response);
      
      // Handle different response structures
      let enrolledPlans = [];
      if (Array.isArray(response)) {
        enrolledPlans = response;
      } else if (response && response.data && Array.isArray(response.data)) {
        enrolledPlans = response.data;
      } else if (response && Array.isArray(response)) {
        enrolledPlans = response;
      }
      
      console.log('Enrolled Plans:', enrolledPlans);
      console.log('Looking for plan ID:', id);
      
      const plan = enrolledPlans.find((ep: EnrolledPlan) => ep.plan && ep.plan._id === id);
      console.log('Found plan:', plan);
      
      if (!plan) {
        setError('Workout plan not found in your enrolled plans. You may need to enroll in this plan first.');
        return;
      }
      
      setEnrolledPlan(plan);
      console.log('Plan images:', (plan.plan as any)?.images);
    } catch (err: any) {
      console.error('Error fetching enrolled plans:', err);
      setError(err.message || 'Failed to load workout plan details');
    } finally {
      setLoading(false);
    }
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'completed': return 'bg-blue-100 text-blue-800';
      case 'paused': return 'bg-yellow-100 text-yellow-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getCalendarDays = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());
    
    const days = [];
    for (let i = 0; i < 42; i++) {
      const date = new Date(startDate);
      date.setDate(startDate.getDate() + i);
      days.push(date);
    }
    return days;
  };

  const isWorkoutDay = (date: Date) => {
    if (!enrolledPlan?.plan?.sessions) return false;
    // Simple logic: assume workouts are every other day starting from enrollment
    const enrollmentDate = new Date(enrolledPlan.enrolledAt);
    const daysDiff = Math.floor((date.getTime() - enrollmentDate.getTime()) / (1000 * 60 * 60 * 24));
    return daysDiff >= 0 && daysDiff % 2 === 0;
  };

  const isCompletedWorkout = (date: Date) => {
    // This would be determined by actual workout completion data
    // For now, return false as we don't have this data yet
    return false;
  };

  const getProgressPercentage = () => {
    if (!enrolledPlan) return 0;
    return Math.round((enrolledPlan.completedSessions / enrolledPlan.totalSessions) * 100);
  };

  const getNextWorkoutDate = () => {
    if (!enrolledPlan) return null;
    const enrollmentDate = new Date(enrolledPlan.enrolledAt);
    const daysSinceEnrollment = Math.floor((Date.now() - enrollmentDate.getTime()) / (1000 * 60 * 60 * 24));
    const nextWorkoutDay = daysSinceEnrollment + (daysSinceEnrollment % 2 === 0 ? 2 : 1);
    const nextDate = new Date(enrollmentDate);
    nextDate.setDate(enrollmentDate.getDate() + nextWorkoutDay);
    return nextDate;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error || !enrolledPlan) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center max-w-md">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Workout Plan Not Found</h2>
          <p className="text-gray-600 mb-6">{error || 'The workout plan you\'re looking for doesn\'t exist.'}</p>
          <div className="space-y-3">
            <Link 
              to="/my-workout-plans" 
              className="block bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
            >
              Back to My Workout Plans
            </Link>
            <Link 
              to="/workout-plans" 
              className="block bg-gray-200 text-gray-700 px-6 py-3 rounded-lg font-medium hover:bg-gray-300 transition-colors"
            >
              Browse Available Plans
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const plan = enrolledPlan.plan;
  const progressPercentage = getProgressPercentage();
  const nextWorkoutDate = getNextWorkoutDate();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate('/my-workout-plans')}
              className="flex items-center text-gray-600 hover:text-gray-900 transition-colors"
            >
              <ArrowLeft className="h-5 w-5 mr-2" />
              Back to My Plans
            </button>
            <div className="flex items-center space-x-3">
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(enrolledPlan.status)}`}>
                {enrolledPlan.status.charAt(0).toUpperCase() + enrolledPlan.status.slice(1)}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Plan Hero */}
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
              <div className="relative h-64 md:h-80">
                {/* Display actual workout plan image if available */}
                {(plan as any)?.images && (plan as any).images.length > 0 ? (
                  <>
                    <img 
                      src={(plan as any).images[0].url} 
                      alt={(plan as any).images[0].alt || plan.name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        const img = e.target as HTMLImageElement;
                        img.style.display = 'none';
                        // Show fallback gradient when image fails to load
                        const fallbackDiv = img.nextElementSibling as HTMLElement;
                        if (fallbackDiv) fallbackDiv.style.display = 'flex';
                      }}
                    />
                    {/* Fallback gradient (hidden by default) */}
                    <div className="w-full h-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center absolute inset-0" style={{ display: 'none' }}>
                      <div className="text-center text-white">
                        <div className="text-6xl font-bold mb-2">{plan.level.charAt(0).toUpperCase()}</div>
                        <div className="text-xl font-semibold">{plan.name}</div>
                      </div>
                    </div>
                  </>
                ) : (
                  /* Default gradient when no images available */
                  <div className="w-full h-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center">
                    <div className="text-center text-white">
                      <div className="text-6xl font-bold mb-2">{plan.level.charAt(0).toUpperCase()}</div>
                      <div className="text-xl font-semibold">{plan.name}</div>
                    </div>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
                <div className="absolute bottom-4 left-4 right-4">
                  <div className="flex items-center space-x-3 mb-2">
                    <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${getLevelBadgeColor(plan.level)}`}>
                      {plan.level.charAt(0).toUpperCase() + plan.level.slice(1)}
                    </span>
                    <span className="inline-block px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                      Week {enrolledPlan.currentWeek}
                    </span>
                  </div>
                  <h1 className="text-3xl font-bold text-white mb-2">{plan.name}</h1>
                  <p className="text-white/90 text-lg">{plan.description}</p>
                </div>
              </div>
            </div>

            {/* Progress Overview */}
            <div className="bg-white rounded-2xl shadow-lg p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Your Progress</h2>
              
              {/* Progress Bar */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">Overall Progress</span>
                  <span className="text-sm font-medium text-gray-900">{progressPercentage}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div 
                    className="bg-gradient-to-r from-blue-500 to-purple-600 h-3 rounded-full transition-all duration-500"
                    style={{ width: `${progressPercentage}%` }}
                  ></div>
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div className="text-center">
                  <div className="flex items-center justify-center w-12 h-12 bg-green-100 rounded-lg mx-auto mb-2">
                    <CheckCircle className="h-6 w-6 text-green-600" />
                  </div>
                  <div className="text-2xl font-bold text-gray-900">{enrolledPlan.completedSessions}</div>
                  <div className="text-sm text-gray-600">Completed</div>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center w-12 h-12 bg-blue-100 rounded-lg mx-auto mb-2">
                    <Target className="h-6 w-6 text-blue-600" />
                  </div>
                  <div className="text-2xl font-bold text-gray-900">{enrolledPlan.totalSessions}</div>
                  <div className="text-sm text-gray-600">Total Sessions</div>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center w-12 h-12 bg-purple-100 rounded-lg mx-auto mb-2">
                    <Calendar className="h-6 w-6 text-purple-600" />
                  </div>
                  <div className="text-2xl font-bold text-gray-900">{enrolledPlan.currentWeek}</div>
                  <div className="text-sm text-gray-600">Current Week</div>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center w-12 h-12 bg-yellow-100 rounded-lg mx-auto mb-2">
                    <TrendingUp className="h-6 w-6 text-yellow-600" />
                  </div>
                  <div className="text-2xl font-bold text-gray-900">{enrolledPlan.progress}%</div>
                  <div className="text-sm text-gray-600">Personal Progress</div>
                </div>
              </div>
            </div>

            {/* Workout Calendar */}
            <div className="bg-white rounded-2xl shadow-lg p-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Workout Calendar</h2>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1))}
                    className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                  <span className="text-lg font-semibold text-gray-900">
                    {currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                  </span>
                  <button
                    onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1))}
                    className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <ArrowLeft className="h-4 w-4 rotate-180" />
                  </button>
                </div>
              </div>

              {/* Calendar Grid */}
              <div className="grid grid-cols-7 gap-2 mb-4">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                  <div key={day} className="text-center text-sm font-medium text-gray-500 py-2">
                    {day}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-2">
                {getCalendarDays().map((date, index) => {
                  const isCurrentMonth = date.getMonth() === currentDate.getMonth();
                  const isToday = date.toDateString() === new Date().toDateString();
                  const isSelected = date.toDateString() === selectedDate.toDateString();
                  const isWorkout = isWorkoutDay(date);
                  const isCompleted = isCompletedWorkout(date);

                  return (
                    <button
                      key={index}
                      onClick={() => setSelectedDate(date)}
                      className={`
                        h-12 w-full rounded-lg text-sm font-medium transition-colors relative
                        ${!isCurrentMonth ? 'text-gray-300' : 'text-gray-900 hover:bg-gray-100'}
                        ${isToday ? 'bg-blue-100 text-blue-900' : ''}
                        ${isSelected ? 'bg-blue-500 text-white' : ''}
                        ${isWorkout ? 'bg-green-100 text-green-900' : ''}
                        ${isCompleted ? 'bg-green-500 text-white' : ''}
                      `}
                    >
                      {date.getDate()}
                      {isWorkout && (
                        <div className="absolute bottom-1 left-1/2 transform -translate-x-1/2">
                          <div className={`w-1 h-1 rounded-full ${isCompleted ? 'bg-white' : 'bg-green-500'}`}></div>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Calendar Legend */}
              <div className="flex items-center justify-center space-x-6 mt-6 text-sm">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-green-100 rounded-full"></div>
                  <span className="text-gray-600">Workout Day</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <span className="text-gray-600">Completed</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-blue-100 rounded-full"></div>
                  <span className="text-gray-600">Today</span>
                </div>
              </div>
            </div>

            {/* Workout Sessions */}
            {plan.sessions && Array.isArray(plan.sessions) && plan.sessions.length > 0 && (
              <div className="bg-white rounded-2xl shadow-lg p-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Workout Sessions</h2>
                <div className="space-y-4">
                  {plan.sessions.map((session: any, index: number) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                            <Dumbbell className="h-5 w-5 text-blue-600" />
                          </div>
                          <div>
                            <h3 className="text-lg font-semibold text-gray-900">{session.name}</h3>
                            <div className="flex items-center text-sm text-gray-600">
                              <Timer className="h-4 w-4 mr-1" />
                              {session.duration} minutes
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <button className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-700 transition-colors flex items-center">
                            <Play className="h-4 w-4 mr-1" />
                            Start
                          </button>
                          <button className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-300 transition-colors">
                            <RotateCcw className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                      
                      {session.description && (
                        <p className="text-gray-600 mb-4">{session.description}</p>
                      )}
                      
                      {session.exercises && Array.isArray(session.exercises) && session.exercises.length > 0 && (
                        <div className="space-y-3">
                          <h4 className="font-medium text-gray-900 flex items-center">
                            <Activity className="h-4 w-4 mr-2" />
                            Exercises ({session.exercises.length})
                          </h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {session.exercises.map((exercise: any, exIndex: number) => (
                              <div key={exIndex} className="bg-gray-50 rounded-lg p-3">
                                <div className="flex items-center justify-between mb-2">
                                  <span className="font-medium text-gray-900">{exercise.name}</span>
                                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                                    {exercise.sets && <span>{exercise.sets} sets</span>}
                                    {exercise.reps && <span>× {exercise.reps}</span>}
                                  </div>
                                </div>
                                {exercise.weight && (
                                  <div className="text-sm text-gray-600 mb-1">
                                    Weight: {exercise.weight}
                                  </div>
                                )}
                                {exercise.rest && (
                                  <div className="text-sm text-gray-600">
                                    Rest: {exercise.rest}s
                                  </div>
                                )}
                                {exercise.notes && (
                                  <div className="text-sm text-gray-500 mt-1 italic">
                                    {exercise.notes}
                                  </div>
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

            {/* Image Gallery */}
            {(plan as any)?.images && (plan as any).images.length > 1 && (
              <div className="bg-white rounded-2xl shadow-lg p-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Workout Images</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {(plan as any).images.map((image: any, index: number) => (
                    <div key={index} className="relative group">
                      <img
                        src={image.url}
                        alt={image.alt || `${plan.name} - Image ${index + 1}`}
                        className="w-full h-48 object-cover rounded-lg shadow-md group-hover:shadow-lg transition-shadow duration-300"
                        onError={(e) => {
                          const img = e.target as HTMLImageElement;
                          img.style.display = 'none';
                          const errorDiv = img.nextElementSibling as HTMLElement;
                          if (errorDiv) errorDiv.style.display = 'flex';
                        }}
                      />
                      {/* Error fallback */}
                      <div className="w-full h-48 bg-gray-200 rounded-lg flex items-center justify-center text-gray-500" style={{ display: 'none' }}>
                        <div className="text-center">
                          <div className="text-2xl mb-2">📷</div>
                          <div className="text-sm">Image not available</div>
                        </div>
                      </div>
                      {image.isPrimary && (
                        <div className="absolute top-2 right-2">
                          <span className="bg-blue-500 text-white text-xs px-2 py-1 rounded-full">
                            Primary
                          </span>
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
            {/* Quick Actions */}
            <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
              
              <div className="space-y-3">
                <button className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-3 rounded-lg font-semibold hover:from-blue-700 hover:to-blue-800 transition-all duration-200 transform hover:scale-105 flex items-center justify-center">
                  <Play className="h-5 w-5 mr-2" />
                  Start Next Workout
                </button>
                
                <button className="w-full bg-white border-2 border-gray-200 text-gray-700 px-6 py-3 rounded-lg font-semibold hover:bg-gray-50 hover:border-blue-300 transition-all duration-200 flex items-center justify-center">
                  <BarChart3 className="h-5 w-5 mr-2" />
                  View Progress Report
                </button>
                
                <button className="w-full bg-white border-2 border-gray-200 text-gray-700 px-6 py-3 rounded-lg font-semibold hover:bg-gray-50 hover:border-green-300 transition-all duration-200 flex items-center justify-center">
                  <Award className="h-5 w-5 mr-2" />
                  Mark as Complete
                </button>
              </div>

              {nextWorkoutDate && (
                <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                  <h4 className="font-medium text-blue-900 mb-2">Next Workout</h4>
                  <p className="text-sm text-blue-800">
                    {nextWorkoutDate.toLocaleDateString('en-US', { 
                      weekday: 'long', 
                      month: 'long', 
                      day: 'numeric' 
                    })}
                  </p>
                </div>
              )}
            </div>

            {/* Plan Info */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Plan Information</h3>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Duration</span>
                  <span className="font-medium">{plan.duration.value} {plan.duration.unit}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Level</span>
                  <span className="font-medium capitalize">{plan.level}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Started</span>
                  <span className="font-medium">{formatDate(enrolledPlan.enrolledAt)}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Status</span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(enrolledPlan.status)}`}>
                    {enrolledPlan.status.charAt(0).toUpperCase() + enrolledPlan.status.slice(1)}
                  </span>
                </div>
              </div>
            </div>

            {/* Trainer Info */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Trainer</h3>
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center">
                  <Users className="h-6 w-6 text-gray-400" />
                </div>
                <div>
                  <div className="font-semibold text-gray-900">{plan.trainerInfo?.name || 'Professional Trainer'}</div>
                  <div className="text-sm text-gray-600">Certified Trainer</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MyWorkoutPlanDetailsPage;
