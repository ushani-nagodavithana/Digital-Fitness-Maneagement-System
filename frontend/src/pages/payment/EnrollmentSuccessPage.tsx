import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  CheckCircle, 
  Calendar, 
  Clock, 
  Users, 
  Star,
  ArrowRight,
  Download,
  Share2
} from 'lucide-react';
import { apiClient, WorkoutPlan } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';

const EnrollmentSuccessPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [plan, setPlan] = useState<WorkoutPlan | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      fetchPlanDetails();
    }
  }, [id]);

  const fetchPlanDetails = async () => {
    try {
      setLoading(true);
      const response = await apiClient.getWorkoutPlan(id!);
      setPlan(response);
    } catch (err: any) {
      console.error('Failed to load plan details:', err);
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

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Success Header */}
        <div className="text-center mb-12">
          <div className="mx-auto w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6">
            <CheckCircle className="h-12 w-12 text-green-600" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            {plan ? 'Congratulations! 🎉' : 'Welcome Back! 👋'}
          </h1>
          <p className="text-xl text-gray-600 mb-2">
            {plan ? 'You have successfully enrolled in' : 'You are already enrolled in'}
          </p>
          <h2 className="text-2xl font-bold text-gray-900">
            {plan?.name || 'Your Workout Plan'}
          </h2>
        </div>

        {/* Plan Details Card */}
        {plan && (
          <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
            <div className="flex items-start space-x-6">
              <div className={`w-20 h-20 bg-gradient-to-r ${getLevelColor(plan.level)} rounded-xl flex items-center justify-center text-white font-bold text-2xl`}>
                {plan.level.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">{plan.name}</h3>
                <p className="text-gray-600 mb-4">{plan.description}</p>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center">
                    <div className="flex items-center justify-center w-10 h-10 bg-blue-100 rounded-lg mx-auto mb-2">
                      <Clock className="h-5 w-5 text-blue-600" />
                    </div>
                    <div className="text-lg font-bold text-gray-900">{plan.duration?.value || 0}</div>
                    <div className="text-sm text-gray-600">{plan.duration?.unit || 'weeks'}</div>
                  </div>
                  <div className="text-center">
                    <div className="flex items-center justify-center w-10 h-10 bg-green-100 rounded-lg mx-auto mb-2">
                      <Users className="h-5 w-5 text-green-600" />
                    </div>
                    <div className="text-lg font-bold text-gray-900">{plan.activeMembers || 0}</div>
                    <div className="text-sm text-gray-600">Members</div>
                  </div>
                  <div className="text-center">
                    <div className="flex items-center justify-center w-10 h-10 bg-yellow-100 rounded-lg mx-auto mb-2">
                      <Star className="h-5 w-5 text-yellow-600" />
                    </div>
                    <div className="text-lg font-bold text-gray-900">{(plan.averageRating || 0).toFixed(1)}</div>
                    <div className="text-sm text-gray-600">Rating</div>
                  </div>
                  <div className="text-center">
                    <div className="flex items-center justify-center w-10 h-10 bg-purple-100 rounded-lg mx-auto mb-2">
                      <Calendar className="h-5 w-5 text-purple-600" />
                    </div>
                    <div className="text-lg font-bold text-gray-900">Today</div>
                    <div className="text-sm text-gray-600">Start Date</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Next Steps */}
        <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
          <h3 className="text-xl font-bold text-gray-900 mb-6">What's Next?</h3>
          <div className="space-y-4">
            <div className="flex items-start space-x-4">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-blue-600 font-bold text-sm">1</span>
              </div>
              <div>
                <h4 className="font-semibold text-gray-900">Check Your Email</h4>
                <p className="text-gray-600">We've sent you a welcome email with your workout plan details and access instructions.</p>
              </div>
            </div>
            <div className="flex items-start space-x-4">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-blue-600 font-bold text-sm">2</span>
              </div>
              <div>
                <h4 className="font-semibold text-gray-900">Access Your Dashboard</h4>
                <p className="text-gray-600">Visit your dashboard to track your progress and access workout materials.</p>
              </div>
            </div>
            <div className="flex items-start space-x-4">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-blue-600 font-bold text-sm">3</span>
              </div>
              <div>
                <h4 className="font-semibold text-gray-900">Start Your Journey</h4>
                <p className="text-gray-600">Begin your first workout session and start achieving your fitness goals!</p>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            to="/dashboard"
            className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-8 py-4 rounded-lg font-semibold hover:opacity-90 transition-all duration-200 transform hover:scale-105 flex items-center justify-center"
          >
            Go to Dashboard
            <ArrowRight className="h-5 w-5 ml-2" />
          </Link>
          
          <Link
            to="/my-workout-plans"
            className="bg-white border-2 border-gray-300 text-gray-700 px-8 py-4 rounded-lg font-semibold hover:bg-gray-50 transition-colors flex items-center justify-center"
          >
            View My Plans
            <Calendar className="h-5 w-5 ml-2" />
          </Link>
          
          <button className="bg-white border-2 border-gray-300 text-gray-700 px-8 py-4 rounded-lg font-semibold hover:bg-gray-50 transition-colors flex items-center justify-center">
            Share Achievement
            <Share2 className="h-5 w-5 ml-2" />
          </button>
        </div>

        {/* Additional Info */}
        <div className="mt-12 text-center">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 max-w-2xl mx-auto">
            <h4 className="font-semibold text-blue-900 mb-2">Need Help?</h4>
            <p className="text-blue-800 mb-4">
              Our support team is here to help you get started with your new workout plan.
            </p>
            <Link
              to="/contact"
              className="text-blue-600 font-medium hover:underline"
            >
              Contact Support →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EnrollmentSuccessPage;
