import React, { useEffect, useMemo, useState } from 'react';
import { Search, Plus, Edit, Trash2, Dumbbell, Users, Clock, Star, X } from 'lucide-react';
import { apiClient, WorkoutPlan, WorkoutPlanRequest } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';

type PlanLevel = 'beginner' | 'intermediate' | 'advanced' | 'expert';
type PlanStatus = 'active' | 'inactive' | 'draft' | 'archived';


// Using apiClient from services instead of direct axios

const AdminWorkoutPlans: React.FC = () => {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string>('');
  const [workoutPlans, setWorkoutPlans] = useState<WorkoutPlan[]>([]);
  const [requests, setRequests] = useState<WorkoutPlanRequest[]>([]);

  // ===== Add / Edit Form State =====
  const [newPlan, setNewPlan] = useState({
    name: '',
    description: '',
    duration: '',
    price: '',
    level: 'beginner' as PlanLevel,
    features: '', // comma separated
    imageUrl: '',
    sessions: [] as Array<{
      name: string;
      description: string;
      duration: number;
      exercises: Array<{
        name: string;
        sets: number;
        reps: string;
        weight: string;
        rest: number;
        notes: string;
        order: number;
      }>;
    }>
  });
  const [linkRequestId, setLinkRequestId] = useState<string | null>(null);

  const [editPlan, setEditPlan] = useState<{
    _id: string;
    name: string;
    description: string;
    duration: string;
    price: string;
    level: PlanLevel;
    features: string;
    status: PlanStatus;
    imageUrl: string;
    sessions: Array<{
      name: string;
      description: string;
      duration: number;
      exercises: Array<{
        name: string;
        sets: number;
        reps: string;
        weight: string;
        rest: number;
        notes: string;
        order: number;
      }>;
    }>;
  } | null>(null);

  // ===== Helpers =====
  const levelColors: Record<PlanLevel, string> = {
    beginner: 'bg-green-100 text-green-800',
    intermediate: 'bg-blue-100 text-blue-800',
    advanced: 'bg-purple-100 text-purple-800',
    expert: 'bg-red-100 text-red-800'
  };

  // ===== Session and Exercise Management =====
  const addSession = () => {
    const newSession = {
      name: '',
      description: '',
      duration: 60,
      exercises: []
    };
    setNewPlan(prev => ({
      ...prev,
      sessions: [...prev.sessions, newSession]
    }));
  };

  const removeSession = (sessionIndex: number) => {
    setNewPlan(prev => ({
      ...prev,
      sessions: prev.sessions.filter((_, index) => index !== sessionIndex)
    }));
  };

  const updateSession = (sessionIndex: number, field: string, value: any) => {
    setNewPlan(prev => ({
      ...prev,
      sessions: prev.sessions.map((session, index) => 
        index === sessionIndex ? { ...session, [field]: value } : session
      )
    }));
  };

  const addExercise = (sessionIndex: number) => {
    const newExercise = {
      name: '',
      sets: 3,
      reps: '8-12',
      weight: 'bodyweight',
      rest: 60,
      notes: '',
      order: 1
    };
    setNewPlan(prev => ({
      ...prev,
      sessions: prev.sessions.map((session, index) => 
        index === sessionIndex 
          ? { ...session, exercises: [...session.exercises, newExercise] }
          : session
      )
    }));
  };

  const removeExercise = (sessionIndex: number, exerciseIndex: number) => {
    setNewPlan(prev => ({
      ...prev,
      sessions: prev.sessions.map((session, index) => 
        index === sessionIndex 
          ? { ...session, exercises: session.exercises.filter((_, exIndex) => exIndex !== exerciseIndex) }
          : session
      )
    }));
  };

  const updateExercise = (sessionIndex: number, exerciseIndex: number, field: string, value: any) => {
    setNewPlan(prev => ({
      ...prev,
      sessions: prev.sessions.map((session, index) => 
        index === sessionIndex 
          ? {
              ...session,
              exercises: session.exercises.map((exercise, exIndex) => 
                exIndex === exerciseIndex ? { ...exercise, [field]: value } : exercise
              )
            }
          : session
      )
    }));
  };

  // ===== Reset Form =====
  const resetNewPlanForm = () => {
    setNewPlan({
      name: '',
      description: '',
      duration: '',
      price: '',
      level: 'beginner' as PlanLevel,
      features: '',
      imageUrl: '',
      sessions: []
    });
  };

  const fetchPlans = async () => {
    setLoading(true);
    setError('');
    try {
      console.log('Admin: Fetching workout plans...');
      const response = await apiClient.getWorkoutPlans({
        limit: 100
      });
      console.log('Admin: Workout plans response:', response);
      const list = (response.data || []) as unknown as WorkoutPlan[]; // apiClient returns { data: WorkoutPlan[] }
      console.log('Admin: Processed plans:', list);
      console.log('Admin: Plan names:', list.map(p => p.name));
      console.log('Admin: Plan statuses:', list.map(p => ({ name: p.name, status: (p as any).status, visibility: (p as any).visibility })));
      setWorkoutPlans(Array.isArray(list) ? list : []);
      // Fetch requests for admin/trainer
      try {
        console.log('========================================');
        console.log('Admin: Fetching workout plan requests...');
        const reqRes = await apiClient.getWorkoutPlanRequests({ limit: 100 });
        console.log('Admin: Requests response:', reqRes);
        const reqList = (reqRes.data || []) as unknown as WorkoutPlanRequest[];
        console.log('Admin: Processed requests list:', reqList);
        console.log('Admin: Number of requests:', reqList.length);
        setRequests(Array.isArray(reqList) ? reqList : []);
        console.log('========================================');
      } catch (e) {
        console.error('❌ Failed to load workout plan requests:', e);
        console.error('Error details:', {
          message: (e as any)?.message,
          response: (e as any)?.response,
          status: (e as any)?.status
        });
      }
    } catch (e: any) {
      console.error('Admin: Error fetching plans:', e);
      setError(e?.message || 'Failed to load plans');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlans();
    // Scroll to top when component mounts
    window.scrollTo(0, 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // initial load

  const filteredPlans = useMemo(() => {
    const q = searchTerm.toLowerCase();
    return workoutPlans.filter((p) =>
      p.name.toLowerCase().includes(q) || p.trainerInfo?.name?.toLowerCase().includes(q)
    );
  }, [workoutPlans, searchTerm]);

  const totalMembers = useMemo(
    () => workoutPlans.reduce((sum, p) => sum + (p.activeMembers || 0), 0),
    [workoutPlans]
  );
  const avgRating = useMemo(
    () => (workoutPlans.length
      ? (workoutPlans.reduce((s, p) => s + (p.averageRating || 0), 0) / workoutPlans.length).toFixed(1)
      : '0.0'),
    [workoutPlans]
  );

  // ===== Create =====
  const handleAddPlan = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      // Parse duration string (e.g., "4 weeks" -> { value: 4, unit: "weeks" })
      const durationMatch = newPlan.duration.trim().match(/^(\d+)\s*(days?|weeks?|months?)$/i);
      if (!durationMatch) {
        throw new Error('Duration must be in format like "4 weeks", "30 days", or "2 months"');
      }
      
      const durationValue = parseInt(durationMatch[1]);
      const durationUnit = durationMatch[2].toLowerCase().replace(/s$/, ''); // Remove trailing 's'
      const finalUnit = durationUnit === 'day' ? 'days' : 
                       durationUnit === 'week' ? 'weeks' : 
                       durationUnit === 'month' ? 'months' : durationUnit;

      if (!user) {
        throw new Error('User not authenticated');
      }

      console.log('User object:', user);

      const payload: any = {
        name: newPlan.name.trim(),
        description: newPlan.description.trim(),
        duration: {
          value: durationValue,
          unit: finalUnit as 'days' | 'weeks' | 'months'
        },
        price: Number(newPlan.price),
        level: newPlan.level as 'beginner' | 'intermediate' | 'advanced' | 'expert',
        category: 'general-fitness', // Default category, can be made configurable
        trainer: user._id as any,
        trainerInfo: {
          name: `${user.firstName} ${user.lastName}`,
          bio: '',
          certifications: [],
          experience: 0
        },
        // Make custom-created-from-request plans private by default
        visibility: linkRequestId ? 'private' : 'public',
        features: newPlan.features
          ? newPlan.features.split(',').map(f => ({
              name: f.trim(),
              description: '',
              included: true
            })).filter(f => f.name)
          : [],
        activeMembers: 0,
        sessions: newPlan.sessions.map((session, index) => ({
          name: session.name,
          description: session.description,
          duration: session.duration,
          order: index + 1,
          exercises: session.exercises.map((exercise, exIndex) => ({
            name: exercise.name,
            sets: exercise.sets,
            reps: exercise.reps,
            weight: exercise.weight,
            rest: exercise.rest,
            notes: exercise.notes,
            order: exIndex + 1
          }))
        }))
      };

      // Add images if imageUrl is provided
      if (newPlan.imageUrl.trim()) {
        payload.images = [{
          url: newPlan.imageUrl.trim(),
          alt: `${newPlan.name.trim()} workout plan`,
          isPrimary: true
        }];
      }

      console.log('Sending payload:', JSON.stringify(payload, null, 2));
      const response = await apiClient.createWorkoutPlan(payload);
      
      // Handle response - check if response.data exists
      const createdPlan = response.data || response;
      if (!createdPlan || !createdPlan._id) {
        throw new Error('Invalid response from server');
      }
      
      setWorkoutPlans((prev) => [createdPlan, ...prev]);
      // If initiated from a request, link it
      if (linkRequestId) {
        try {
          await apiClient.linkWorkoutPlanRequest(linkRequestId, createdPlan._id);
          // refresh requests list
          const reqRes = await apiClient.getWorkoutPlanRequests({ limit: 100 });
          const reqList = (reqRes.data || []) as unknown as WorkoutPlanRequest[];
          setRequests(Array.isArray(reqList) ? reqList : []);
        } catch (e) {
          console.warn('Failed to link request to plan', e);
        }
        setLinkRequestId(null);
      }
      resetNewPlanForm();
      setShowAddModal(false);
      alert('Workout plan added successfully!');
    } catch (e: any) {
      setError(e?.message || 'Failed to add plan');
    } finally {
      setSubmitting(false);
    }
  };

  // Prefill Add Plan from a request
  const prefillFromRequest = (req: WorkoutPlanRequest) => {
    // Map experience -> level
    const expToLevel: Record<string, PlanLevel> = {
      beginner: 'beginner',
      intermediate: 'intermediate',
      advanced: 'advanced',
    };
    const level = expToLevel[req.experienceLevel] || 'beginner';

    const features = req.goals
      ? req.goals.map((g) => `${g.replace('-', ' ')}`)
      : [];

    const notes = [
      `Custom plan for: ${(req as any).user?.firstName || ''} ${(req as any).user?.lastName || ''}`.trim(),
      `Weight: ${req.weightKg}kg, Height: ${req.heightCm}cm` + (req.age ? `, Age: ${req.age}` : ''),
      req.injuriesOrConditions ? `Injuries/Conditions: ${req.injuriesOrConditions}` : '',
      req.notesForTrainer ? `Notes: ${req.notesForTrainer}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    setNewPlan({
      name: '',
      description: notes,
      duration: '8 weeks',
      price: '0',
      level,
      features: features.join(', '),
      imageUrl: '',
      sessions: [],
    });
    setLinkRequestId(req._id);
    setShowAddModal(true);
  };

  // ===== Delete =====
  const handleDeletePlan = async (id: string) => {
    if (!confirm('Are you sure you want to delete this workout plan?')) return;
    setSubmitting(true);
    setError('');
    try {
      await apiClient.deleteWorkoutPlan(id);
      setWorkoutPlans((prev) => prev.filter((p) => p._id !== id));
      alert('Workout plan deleted successfully!');
    } catch (e: any) {
      setError(e?.message || 'Failed to delete plan');
    } finally {
      setSubmitting(false);
    }
  };

  // ===== Open Edit Modal =====
  const openEdit = (plan: WorkoutPlan) => {
    const primaryImage = (plan as any).images?.find((img: any) => img.isPrimary)?.url || 
                         (plan as any).images?.[0]?.url || '';
    
    setEditPlan({
      _id: plan._id,
      name: plan.name,
      description: plan.description,
      duration: `${plan.duration.value} ${plan.duration.unit}`,
      price: String(plan.price),
      level: plan.level,
      features: '', // Features not available in API type
      status: 'active' as PlanStatus,
      imageUrl: primaryImage,
      sessions: (plan as any).sessions || []
    });
    setShowEditModal(true);
  };

  // ===== Update =====
  const handleUpdatePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editPlan?._id) return;

    setSubmitting(true);
    setError('');

    try {
      if (!user) {
        throw new Error('User not authenticated');
      }

      // Parse duration string (e.g., "4 weeks" -> { value: 4, unit: "weeks" })
      const durationMatch = editPlan.duration.trim().match(/^(\d+)\s*(days?|weeks?|months?)$/i);
      if (!durationMatch) {
        throw new Error('Duration must be in format like "4 weeks", "30 days", or "2 months"');
      }
      
      const durationValue = parseInt(durationMatch[1]);
      const durationUnit = durationMatch[2].toLowerCase().replace(/s$/, ''); // Remove trailing 's'
      const finalUnit = durationUnit === 'day' ? 'days' : 
                       durationUnit === 'week' ? 'weeks' : 
                       durationUnit === 'month' ? 'months' : durationUnit;

      const payload: any = {
        name: editPlan.name.trim(),
        description: editPlan.description.trim(),
        duration: {
          value: durationValue,
          unit: finalUnit as 'days' | 'weeks' | 'months'
        },
        price: Number(editPlan.price),
        level: editPlan.level as 'beginner' | 'intermediate' | 'advanced' | 'expert',
        category: 'general-fitness', // Default category, can be made configurable
        trainer: user._id as any,
        trainerInfo: {
          name: `${user.firstName} ${user.lastName}`,
          bio: '',
          certifications: [],
          experience: 0
        },
        features: editPlan.features
          ? editPlan.features.split(',').map(f => ({
              name: f.trim(),
              description: '',
              included: true
            })).filter(f => f.name)
          : [],
        sessions: editPlan.sessions.map((session, index) => ({
          name: session.name,
          description: session.description,
          duration: session.duration,
          order: index + 1,
          exercises: session.exercises.map((exercise, exIndex) => ({
            name: exercise.name,
            sets: exercise.sets,
            reps: exercise.reps,
            weight: exercise.weight,
            rest: exercise.rest,
            notes: exercise.notes,
            order: exIndex + 1
          }))
        }))
      };

      // Add images if imageUrl is provided
      if (editPlan.imageUrl.trim()) {
        payload.images = [{
          url: editPlan.imageUrl.trim(),
          alt: `${editPlan.name.trim()} workout plan`,
          isPrimary: true
        }];
      }

      const response = await apiClient.updateWorkoutPlan(editPlan._id, payload);
      
      // Handle response - check if response.data exists
      const updatedPlan = response.data || response;
      if (!updatedPlan || !updatedPlan._id) {
        throw new Error('Invalid response from server');
      }
      
      setWorkoutPlans((prev) => prev.map((p) => (p._id === updatedPlan._id ? updatedPlan : p)));
      setShowEditModal(false);
      setEditPlan(null);
      alert('Workout plan updated!');
    } catch (e: any) {
      setError(e?.message || 'Failed to update plan');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Workout Plans Management</h2>
          <p className="text-gray-600">Manage workout plans and track member enrollment</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add New Plan
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
          {error}
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Plans</p>
              <p className="text-2xl font-bold text-gray-900">{workoutPlans.length}</p>
            </div>
            <Dumbbell className="h-8 w-8 text-blue-600" />
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Active Members</p>
              <p className="text-2xl font-bold text-green-600">{totalMembers}</p>
            </div>
            <Users className="h-8 w-8 text-green-600" />
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Avg Rating</p>
              <p className="text-2xl font-bold text-yellow-600">{avgRating}</p>
            </div>
            <Star className="h-8 w-8 text-yellow-600" />
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Revenue</p>
              <p className="text-2xl font-bold text-purple-600">Rs. 1.2M</p>
            </div>
            <Clock className="h-8 w-8 text-purple-600" />
          </div>
        </div>
      </div>

      {/* Search / Refresh */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <div className="flex items-center gap-3">
          <div className="relative max-w-md flex-1">
            <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search workout plans..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <button
            onClick={fetchPlans}
            className="px-4 py-2 rounded-lg border bg-gray-50 hover:bg-gray-100"
            disabled={loading}
          >
            {loading ? 'Refreshing…' : 'Refresh'}
          </button>
        </div>
      </div>

      {/* Requests Section */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Workout Plan Requests</h3>
          <button onClick={fetchPlans} className="px-3 py-1 rounded border bg-gray-50 hover:bg-gray-100 text-sm">Refresh</button>
        </div>
        {requests.length === 0 ? (
          <p className="text-gray-500 text-sm">No requests yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-900">User</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-900">Stats</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-900">Goals</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-900">Status</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-900">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {requests.map((r) => (
                  <tr key={r._id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm text-gray-800">
                      <div className="font-medium">{(r as any).user?.firstName} {(r as any).user?.lastName}</div>
                      <div className="text-gray-500 text-xs">{(r as any).user?.email}</div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">
                      <div>Wt: {r.weightKg}kg, Ht: {r.heightCm}cm</div>
                      <div className="text-xs text-gray-500">Experience: {r.experienceLevel} • {r.preferredSessionsPerWeek}/week</div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">
                      {r.goals && r.goals.length > 0 ? r.goals.join(', ') : '—'}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <span className="px-2 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-medium capitalize">{r.status}</span>
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <div className="flex items-center gap-2">
                        <button
                          className="px-3 py-1 rounded bg-green-600 text-white text-xs hover:bg-green-700"
                          onClick={() => prefillFromRequest(r)}
                        >
                          Create Plan
                        </button>
                        {r.linkedPlan ? (
                          <span className="text-xs text-gray-600">Linked: {(r.linkedPlan as any).name || 'Plan'}</span>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Plans Table */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-900">Plan Name</th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-900">Trainer</th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-900">Level</th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-900">Duration</th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-900">Price</th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-900">Active Members</th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-900">Rating</th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-900">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredPlans.map((plan) => (
                <tr key={plan._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{plan.name}</p>
                      <p className="text-sm text-gray-500 truncate max-w-xs">{plan.description}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">{plan.trainerInfo?.name || 'Unknown'}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${levelColors[plan.level || 'beginner']}`}>
                      {plan.level || 'beginner'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">{plan.duration?.value || 0} {plan.duration?.unit || 'weeks'}</td>
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">Rs. {(plan.price || 0).toLocaleString()}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{plan.activeMembers || 0}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center">
                      <Star className="h-4 w-4 text-yellow-400 fill-current mr-1" />
                      <span className="text-sm text-gray-600">{plan.averageRating || 0}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => openEdit(plan)}
                        className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                        title="Edit"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDeletePlan(plan._id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete"
                        disabled={submitting}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {!loading && filteredPlans.length === 0 && (
                <tr>
                  <td className="px-6 py-10 text-center text-gray-500" colSpan={8}>
                    No plans found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
          {loading && (
            <div className="p-6 text-center text-gray-500">Loading plans…</div>
          )}
        </div>
      </div>

      {/* Add Plan Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-8 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold text-gray-900">Add New Workout Plan</h3>
              <button onClick={() => { setShowAddModal(false); resetNewPlanForm(); }}><X className="h-6 w-6 text-gray-500" /></button>
            </div>

            <form onSubmit={handleAddPlan} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Plan Name</label>
                  <input
                    type="text"
                    value={newPlan.name}
                    onChange={(e) => setNewPlan({ ...newPlan, name: e.target.value })}
                    required
                    className="block w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="e.g., Advanced Cardio"
                  />
                </div>


                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Level</label>
                  <select
                    value={newPlan.level}
                    onChange={(e) => setNewPlan({ ...newPlan, level: e.target.value as PlanLevel })}
                    className="block w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                    <option value="expert">Expert</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Duration</label>
                  <input
                    type="text"
                    value={newPlan.duration}
                    onChange={(e) => setNewPlan({ ...newPlan, duration: e.target.value })}
                    required
                    className="block w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="e.g., 12 weeks"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Price (Rs.)</label>
                  <input
                    type="number"
                    value={newPlan.price}
                    onChange={(e) => setNewPlan({ ...newPlan, price: e.target.value })}
                    required
                    className="block w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="e.g., 15000"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Features (comma separated)</label>
                  <input
                    type="text"
                    value={newPlan.features}
                    onChange={(e) => setNewPlan({ ...newPlan, features: e.target.value })}
                    className="block w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="e.g., Progression, HIIT, Mobility"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Workout Plan Image URL</label>
                  <input
                    type="url"
                    value={newPlan.imageUrl}
                    onChange={(e) => setNewPlan({ ...newPlan, imageUrl: e.target.value })}
                    className="block w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="https://example.com/workout-image.jpg"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Optional: Add a featured image URL for the workout plan. Use high-quality images (800x600px recommended)
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <textarea
                  value={newPlan.description}
                  onChange={(e) => setNewPlan({ ...newPlan, description: e.target.value })}
                  required
                  rows={4}
                  className="block w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                />
              </div>

              {/* Workout Sessions Section */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-lg font-semibold text-gray-900">Workout Sessions</h4>
                  <button
                    type="button"
                    onClick={addSession}
                    className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-700 transition-colors"
                  >
                    + Add Session
                  </button>
                </div>

                {newPlan.sessions.length === 0 ? (
                  <div className="text-center py-8 text-gray-500 border-2 border-dashed border-gray-300 rounded-lg">
                    <p>No workout sessions added yet.</p>
                    <p className="text-sm">Click "Add Session" to create your first workout session.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {newPlan.sessions.map((session, sessionIndex) => (
                      <div key={sessionIndex} className="border border-gray-300 rounded-lg p-4 bg-gray-50">
                        <div className="flex items-center justify-between mb-3">
                          <h5 className="font-medium text-gray-900">Session {sessionIndex + 1}</h5>
                          <button
                            type="button"
                            onClick={() => removeSession(sessionIndex)}
                            className="text-red-600 hover:text-red-800 text-sm"
                          >
                            Remove Session
                          </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Session Name</label>
                            <input
                              type="text"
                              value={session.name}
                              onChange={(e) => updateSession(sessionIndex, 'name', e.target.value)}
                              className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              placeholder="e.g., Upper Body Strength"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Duration (minutes)</label>
                            <input
                              type="number"
                              value={session.duration}
                              onChange={(e) => updateSession(sessionIndex, 'duration', parseInt(e.target.value) || 60)}
                              className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              min="1"
                            />
                          </div>
                        </div>

                        <div className="mb-4">
                          <label className="block text-sm font-medium text-gray-700 mb-1">Session Description</label>
                          <textarea
                            value={session.description}
                            onChange={(e) => updateSession(sessionIndex, 'description', e.target.value)}
                            rows={2}
                            className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                            placeholder="Describe what this session focuses on..."
                          />
                        </div>

                        {/* Exercises Section */}
                        <div>
                          <div className="flex items-center justify-between mb-3">
                            <h6 className="font-medium text-gray-800">Exercises</h6>
                            <button
                              type="button"
                              onClick={() => addExercise(sessionIndex)}
                              className="bg-blue-600 text-white px-3 py-1 rounded text-sm font-medium hover:bg-blue-700 transition-colors"
                            >
                              + Add Exercise
                            </button>
                          </div>

                          {session.exercises.length === 0 ? (
                            <div className="text-center py-4 text-gray-500 border border-dashed border-gray-300 rounded">
                              <p className="text-sm">No exercises added yet.</p>
                            </div>
                          ) : (
                            <div className="space-y-3">
                              {session.exercises.map((exercise, exerciseIndex) => (
                                <div key={exerciseIndex} className="bg-white border border-gray-200 rounded-lg p-3">
                                  <div className="flex items-center justify-between mb-2">
                                    <span className="text-sm font-medium text-gray-700">Exercise {exerciseIndex + 1}</span>
                                    <button
                                      type="button"
                                      onClick={() => removeExercise(sessionIndex, exerciseIndex)}
                                      className="text-red-600 hover:text-red-800 text-sm"
                                    >
                                      Remove
                                    </button>
                                  </div>

                                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                                    <div>
                                      <label className="block text-xs font-medium text-gray-600 mb-1">Exercise Name</label>
                                      <input
                                        type="text"
                                        value={exercise.name}
                                        onChange={(e) => updateExercise(sessionIndex, exerciseIndex, 'name', e.target.value)}
                                        className="block w-full px-2 py-1 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-blue-500 focus:border-transparent"
                                        placeholder="e.g., Push-ups"
                                      />
                                    </div>
                                    <div>
                                      <label className="block text-xs font-medium text-gray-600 mb-1">Sets</label>
                                      <input
                                        type="number"
                                        value={exercise.sets}
                                        onChange={(e) => updateExercise(sessionIndex, exerciseIndex, 'sets', parseInt(e.target.value) || 1)}
                                        className="block w-full px-2 py-1 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-blue-500 focus:border-transparent"
                                        min="1"
                                      />
                                    </div>
                                    <div>
                                      <label className="block text-xs font-medium text-gray-600 mb-1">Reps</label>
                                      <input
                                        type="text"
                                        value={exercise.reps}
                                        onChange={(e) => updateExercise(sessionIndex, exerciseIndex, 'reps', e.target.value)}
                                        className="block w-full px-2 py-1 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-blue-500 focus:border-transparent"
                                        placeholder="e.g., 8-12"
                                      />
                                    </div>
                                    <div>
                                      <label className="block text-xs font-medium text-gray-600 mb-1">Weight</label>
                                      <input
                                        type="text"
                                        value={exercise.weight}
                                        onChange={(e) => updateExercise(sessionIndex, exerciseIndex, 'weight', e.target.value)}
                                        className="block w-full px-2 py-1 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-blue-500 focus:border-transparent"
                                        placeholder="e.g., bodyweight"
                                      />
                                    </div>
                                    <div>
                                      <label className="block text-xs font-medium text-gray-600 mb-1">Rest (seconds)</label>
                                      <input
                                        type="number"
                                        value={exercise.rest}
                                        onChange={(e) => updateExercise(sessionIndex, exerciseIndex, 'rest', parseInt(e.target.value) || 60)}
                                        className="block w-full px-2 py-1 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-blue-500 focus:border-transparent"
                                        min="0"
                                      />
                                    </div>
                                    <div className="md:col-span-2 lg:col-span-1">
                                      <label className="block text-xs font-medium text-gray-600 mb-1">Notes</label>
                                      <input
                                        type="text"
                                        value={exercise.notes}
                                        onChange={(e) => updateExercise(sessionIndex, exerciseIndex, 'notes', e.target.value)}
                                        className="block w-full px-2 py-1 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-blue-500 focus:border-transparent"
                                        placeholder="Optional notes..."
                                      />
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex gap-4">
                <button
                  type="submit"
                  disabled={submitting}
                  className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-50"
                >
                  {submitting ? 'Adding…' : 'Add Plan'}
                </button>
                <button
                  type="button"
                  onClick={() => { setShowAddModal(false); resetNewPlanForm(); }}
                  className="bg-gray-200 text-gray-700 px-6 py-3 rounded-lg font-medium hover:bg-gray-300 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Plan Modal */}
      {showEditModal && editPlan && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-8 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold text-gray-900">Edit Workout Plan</h3>
              <button onClick={() => { setShowEditModal(false); setEditPlan(null); }}>
                <X className="h-6 w-6 text-gray-500" />
              </button>
            </div>

            <form onSubmit={handleUpdatePlan} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Plan Name</label>
                  <input
                    type="text"
                    value={editPlan.name}
                    onChange={(e) => setEditPlan({ ...editPlan, name: e.target.value })}
                    required
                    className="block w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>


                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Level</label>
                  <select
                    value={editPlan.level}
                    onChange={(e) => setEditPlan({ ...editPlan, level: e.target.value as PlanLevel })}
                    className="block w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                    <option value="expert">Expert</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Duration</label>
                  <input
                    type="text"
                    value={editPlan.duration}
                    onChange={(e) => setEditPlan({ ...editPlan, duration: e.target.value })}
                    required
                    className="block w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Price (Rs.)</label>
                  <input
                    type="number"
                    value={editPlan.price}
                    onChange={(e) => setEditPlan({ ...editPlan, price: e.target.value })}
                    required
                    className="block w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                  <select
                    value={editPlan.status}
                    onChange={(e) => setEditPlan({ ...editPlan, status: e.target.value as PlanStatus })}
                    className="block w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="draft">Draft</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Features (comma separated)</label>
                  <input
                    type="text"
                    value={editPlan.features}
                    onChange={(e) => setEditPlan({ ...editPlan, features: e.target.value })}
                    className="block w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Workout Plan Image URL</label>
                  <input
                    type="url"
                    value={editPlan.imageUrl}
                    onChange={(e) => setEditPlan({ ...editPlan, imageUrl: e.target.value })}
                    className="block w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="https://example.com/workout-image.jpg"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Optional: Add or update the featured image URL for the workout plan
                  </p>
                  {editPlan.imageUrl && (
                    <div className="mt-2">
                      <img
                        src={editPlan.imageUrl}
                        alt="Preview"
                        className="w-full h-32 object-cover rounded-lg border border-gray-200"
                        onError={(e) => {
                          const img = e.target as HTMLImageElement;
                          img.style.display = 'none';
                          const errorText = img.nextElementSibling as HTMLElement;
                          if (errorText) errorText.style.display = 'block';
                        }}
                      />
                      <p className="text-xs text-red-500 mt-1 hidden">Image failed to load. Please check the URL.</p>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <textarea
                  value={editPlan.description}
                  onChange={(e) => setEditPlan({ ...editPlan, description: e.target.value })}
                  required
                  rows={4}
                  className="block w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                />
              </div>

              {/* Workout Sessions Section for Edit */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-lg font-semibold text-gray-900">Workout Sessions</h4>
                  <button
                    type="button"
                    onClick={() => {
                      const newSession = {
                        name: '',
                        description: '',
                        duration: 60,
                        exercises: []
                      };
                      setEditPlan({
                        ...editPlan,
                        sessions: [...editPlan.sessions, newSession]
                      });
                    }}
                    className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-700 transition-colors"
                  >
                    + Add Session
                  </button>
                </div>

                {editPlan.sessions.length === 0 ? (
                  <div className="text-center py-8 text-gray-500 border-2 border-dashed border-gray-300 rounded-lg">
                    <p>No workout sessions added yet.</p>
                    <p className="text-sm">Click "Add Session" to create your first workout session.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {editPlan.sessions.map((session, sessionIndex) => (
                      <div key={sessionIndex} className="border border-gray-300 rounded-lg p-4 bg-gray-50">
                        <div className="flex items-center justify-between mb-3">
                          <h5 className="font-medium text-gray-900">Session {sessionIndex + 1}</h5>
                          <button
                            type="button"
                            onClick={() => {
                              const updatedSessions = editPlan.sessions.filter((_, index) => index !== sessionIndex);
                              setEditPlan({ ...editPlan, sessions: updatedSessions });
                            }}
                            className="text-red-600 hover:text-red-800 text-sm"
                          >
                            Remove Session
                          </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Session Name</label>
                            <input
                              type="text"
                              value={session.name}
                              onChange={(e) => {
                                const updatedSessions = [...editPlan.sessions];
                                updatedSessions[sessionIndex] = { ...session, name: e.target.value };
                                setEditPlan({ ...editPlan, sessions: updatedSessions });
                              }}
                              className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              placeholder="e.g., Upper Body Strength"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Duration (minutes)</label>
                            <input
                              type="number"
                              value={session.duration}
                              onChange={(e) => {
                                const updatedSessions = [...editPlan.sessions];
                                updatedSessions[sessionIndex] = { ...session, duration: parseInt(e.target.value) || 60 };
                                setEditPlan({ ...editPlan, sessions: updatedSessions });
                              }}
                              className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              min="1"
                            />
                          </div>
                        </div>

                        <div className="mb-4">
                          <label className="block text-sm font-medium text-gray-700 mb-1">Session Description</label>
                          <textarea
                            value={session.description}
                            onChange={(e) => {
                              const updatedSessions = [...editPlan.sessions];
                              updatedSessions[sessionIndex] = { ...session, description: e.target.value };
                              setEditPlan({ ...editPlan, sessions: updatedSessions });
                            }}
                            rows={2}
                            className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                            placeholder="Describe what this session focuses on..."
                          />
                        </div>

                        {/* Exercises Section */}
                        <div>
                          <div className="flex items-center justify-between mb-3">
                            <h6 className="font-medium text-gray-800">Exercises</h6>
                            <button
                              type="button"
                              onClick={() => {
                                const newExercise = {
                                  name: '',
                                  sets: 1,
                                  reps: '',
                                  weight: '',
                                  rest: 60,
                                  notes: '',
                                  order: session.exercises.length + 1
                                };
                                const updatedSessions = [...editPlan.sessions];
                                updatedSessions[sessionIndex] = {
                                  ...session,
                                  exercises: [...session.exercises, newExercise]
                                };
                                setEditPlan({ ...editPlan, sessions: updatedSessions });
                              }}
                              className="bg-blue-600 text-white px-3 py-1 rounded text-sm font-medium hover:bg-blue-700 transition-colors"
                            >
                              + Add Exercise
                            </button>
                          </div>

                          {session.exercises.length === 0 ? (
                            <div className="text-center py-4 text-gray-500 border border-dashed border-gray-300 rounded">
                              <p className="text-sm">No exercises added yet.</p>
                            </div>
                          ) : (
                            <div className="space-y-3">
                              {session.exercises.map((exercise, exerciseIndex) => (
                                <div key={exerciseIndex} className="bg-white border border-gray-200 rounded-lg p-3">
                                  <div className="flex items-center justify-between mb-2">
                                    <span className="text-sm font-medium text-gray-700">Exercise {exerciseIndex + 1}</span>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const updatedSessions = [...editPlan.sessions];
                                        updatedSessions[sessionIndex] = {
                                          ...session,
                                          exercises: session.exercises.filter((_, index) => index !== exerciseIndex)
                                        };
                                        setEditPlan({ ...editPlan, sessions: updatedSessions });
                                      }}
                                      className="text-red-600 hover:text-red-800 text-sm"
                                    >
                                      Remove
                                    </button>
                                  </div>

                                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                                    <div>
                                      <label className="block text-xs font-medium text-gray-600 mb-1">Exercise Name</label>
                                      <input
                                        type="text"
                                        value={exercise.name}
                                        onChange={(e) => {
                                          const updatedSessions = [...editPlan.sessions];
                                          updatedSessions[sessionIndex].exercises[exerciseIndex] = {
                                            ...exercise,
                                            name: e.target.value
                                          };
                                          setEditPlan({ ...editPlan, sessions: updatedSessions });
                                        }}
                                        className="block w-full px-2 py-1 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-blue-500 focus:border-transparent"
                                        placeholder="e.g., Push-ups"
                                      />
                                    </div>
                                    <div>
                                      <label className="block text-xs font-medium text-gray-600 mb-1">Sets</label>
                                      <input
                                        type="number"
                                        value={exercise.sets}
                                        onChange={(e) => {
                                          const updatedSessions = [...editPlan.sessions];
                                          updatedSessions[sessionIndex].exercises[exerciseIndex] = {
                                            ...exercise,
                                            sets: parseInt(e.target.value) || 1
                                          };
                                          setEditPlan({ ...editPlan, sessions: updatedSessions });
                                        }}
                                        className="block w-full px-2 py-1 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-blue-500 focus:border-transparent"
                                        min="1"
                                      />
                                    </div>
                                    <div>
                                      <label className="block text-xs font-medium text-gray-600 mb-1">Reps</label>
                                      <input
                                        type="text"
                                        value={exercise.reps}
                                        onChange={(e) => {
                                          const updatedSessions = [...editPlan.sessions];
                                          updatedSessions[sessionIndex].exercises[exerciseIndex] = {
                                            ...exercise,
                                            reps: e.target.value
                                          };
                                          setEditPlan({ ...editPlan, sessions: updatedSessions });
                                        }}
                                        className="block w-full px-2 py-1 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-blue-500 focus:border-transparent"
                                        placeholder="e.g., 8-12"
                                      />
                                    </div>
                                    <div>
                                      <label className="block text-xs font-medium text-gray-600 mb-1">Weight</label>
                                      <input
                                        type="text"
                                        value={exercise.weight}
                                        onChange={(e) => {
                                          const updatedSessions = [...editPlan.sessions];
                                          updatedSessions[sessionIndex].exercises[exerciseIndex] = {
                                            ...exercise,
                                            weight: e.target.value
                                          };
                                          setEditPlan({ ...editPlan, sessions: updatedSessions });
                                        }}
                                        className="block w-full px-2 py-1 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-blue-500 focus:border-transparent"
                                        placeholder="e.g., bodyweight"
                                      />
                                    </div>
                                    <div>
                                      <label className="block text-xs font-medium text-gray-600 mb-1">Rest (seconds)</label>
                                      <input
                                        type="number"
                                        value={exercise.rest}
                                        onChange={(e) => {
                                          const updatedSessions = [...editPlan.sessions];
                                          updatedSessions[sessionIndex].exercises[exerciseIndex] = {
                                            ...exercise,
                                            rest: parseInt(e.target.value) || 60
                                          };
                                          setEditPlan({ ...editPlan, sessions: updatedSessions });
                                        }}
                                        className="block w-full px-2 py-1 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-blue-500 focus:border-transparent"
                                        min="0"
                                      />
                                    </div>
                                    <div className="md:col-span-2 lg:col-span-1">
                                      <label className="block text-xs font-medium text-gray-600 mb-1">Notes</label>
                                      <input
                                        type="text"
                                        value={exercise.notes}
                                        onChange={(e) => {
                                          const updatedSessions = [...editPlan.sessions];
                                          updatedSessions[sessionIndex].exercises[exerciseIndex] = {
                                            ...exercise,
                                            notes: e.target.value
                                          };
                                          setEditPlan({ ...editPlan, sessions: updatedSessions });
                                        }}
                                        className="block w-full px-2 py-1 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-blue-500 focus:border-transparent"
                                        placeholder="Optional notes..."
                                      />
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex gap-4">
                <button
                  type="submit"
                  disabled={submitting}
                  className="bg-green-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-green-700 transition-colors disabled:opacity-50"
                >
                  {submitting ? 'Saving…' : 'Save Changes'}
                </button>
                <button
                  type="button"
                  onClick={() => { setShowEditModal(false); setEditPlan(null); }}
                  className="bg-gray-200 text-gray-700 px-6 py-3 rounded-lg font-medium hover:bg-gray-300 transition-colors"
                >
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

export default AdminWorkoutPlans;
