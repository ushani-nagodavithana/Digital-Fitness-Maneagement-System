import React, { useEffect, useState } from 'react';
import { 
  Users, 
  Calendar, 
  TrendingUp, 
  Filter,
  Search,
  Download,
  Eye,
  User,
  Clock,
  CheckCircle,
  AlertCircle,
  Pause,
  FileText,
  FileSpreadsheet
} from 'lucide-react';
import { apiClient } from '../../services/api';

interface Enrollment {
  _id: string;
  user: {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
    username: string;
  };
  plan?: {
    _id: string;
    name: string;
    level: string;
    duration: {
      value: number;
      unit: string;
    };
    price: number;
    trainerInfo: {
      name: string;
    };
  };
  enrolledAt: string;
  status: 'active' | 'completed' | 'paused';
  progress: number;
  currentWeek: number;
  completedSessions: number;
}

const AdminEnrollments: React.FC = () => {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [planFilter, setPlanFilter] = useState('all');
  const [stats, setStats] = useState({
    totalEnrollments: 0,
    activeEnrollments: 0,
    completedEnrollments: 0,
    pausedEnrollments: 0,
    totalRevenue: 0
  });
  const [showExportDropdown, setShowExportDropdown] = useState(false);

  useEffect(() => {
    fetchEnrollments();
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest('.export-dropdown')) {
        setShowExportDropdown(false);
      }
    };

    if (showExportDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showExportDropdown]);

  const fetchEnrollments = async () => {
    try {
      setLoading(true);
      const response = await apiClient.getAdminEnrollments();
      setEnrollments(response.data || []);
      calculateStats(response.data || []);
    } catch (err: any) {
      setError(err.message || 'Failed to load enrollments');
      // Mock data for demonstration
      const mockEnrollments: Enrollment[] = [
        {
          _id: '1',
          user: {
            _id: 'user1',
            firstName: 'John',
            lastName: 'Doe',
            email: 'john@example.com',
            username: 'johndoe'
          },
          plan: {
            _id: 'plan1',
            name: 'Intermediate Muscle Building',
            level: 'intermediate',
            duration: { value: 16, unit: 'weeks' },
            price: 15000,
            trainerInfo: { name: 'Sarah Williams' }
          },
          enrolledAt: '2025-01-15T00:00:00Z',
          status: 'active',
          progress: 40,
          currentWeek: 6,
          completedSessions: 24
        },
        {
          _id: '2',
          user: {
            _id: 'user2',
            firstName: 'Jane',
            lastName: 'Smith',
            email: 'jane@example.com',
            username: 'janesmith'
          },
          plan: {
            _id: 'plan2',
            name: 'Beginner Strength',
            level: 'beginner',
            duration: { value: 12, unit: 'weeks' },
            price: 9000,
            trainerInfo: { name: 'Alex Johnson' }
          },
          enrolledAt: '2025-01-10T00:00:00Z',
          status: 'completed',
          progress: 100,
          currentWeek: 12,
          completedSessions: 36
        }
      ];
      setEnrollments(mockEnrollments);
      calculateStats(mockEnrollments);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (data: Enrollment[]) => {
    const stats = {
      totalEnrollments: data.length,
      activeEnrollments: data.filter(e => e.status === 'active').length,
      completedEnrollments: data.filter(e => e.status === 'completed').length,
      pausedEnrollments: data.filter(e => e.status === 'paused').length,
      totalRevenue: data.reduce((sum, e) => sum + (e.plan?.price || 0), 0)
    };
    setStats(stats);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'completed': return 'bg-blue-100 text-blue-800';
      case 'paused': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return <CheckCircle className="h-4 w-4" />;
      case 'completed': return <CheckCircle className="h-4 w-4" />;
      case 'paused': return <Pause className="h-4 w-4" />;
      default: return <AlertCircle className="h-4 w-4" />;
    }
  };

  const getLevelColor = (level: string) => {
    switch (level?.toLowerCase()) {
      case 'beginner': return 'bg-green-100 text-green-800';
      case 'intermediate': return 'bg-blue-100 text-blue-800';
      case 'advanced': return 'bg-purple-100 text-purple-800';
      case 'expert': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // Export functions
  const exportToCSV = () => {
    const csvData = filteredEnrollments.map(enrollment => ({
      'Enrollment ID': enrollment._id,
      'User Name': `${enrollment.user.firstName} ${enrollment.user.lastName}`,
      'Email': enrollment.user.email,
      'Username': enrollment.user.username,
      'Plan Name': enrollment.plan?.name || 'N/A',
      'Plan Level': enrollment.plan?.level || 'N/A',
      'Plan Duration': enrollment.plan ? `${enrollment.plan.duration.value} ${enrollment.plan.duration.unit}` : 'N/A',
      'Plan Price': enrollment.plan?.price || 0,
      'Trainer': enrollment.plan?.trainerInfo?.name || 'N/A',
      'Enrollment Date': new Date(enrollment.enrolledAt).toLocaleDateString(),
      'Status': enrollment.status,
      'Progress (%)': enrollment.progress,
      'Current Week': enrollment.currentWeek,
      'Completed Sessions': enrollment.completedSessions
    }));

    const headers = Object.keys(csvData[0]);
    const csvContent = [
      headers.join(','),
      ...csvData.map(row => headers.map(header => `"${row[header as keyof typeof row]}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `enrollments-report-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportToPDF = () => {
    // Create a simple HTML table for PDF generation
    const tableHTML = `
      <html>
        <head>
          <title>Enrollment Report</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #f2f2f2; font-weight: bold; }
            .header { text-align: center; margin-bottom: 20px; }
            .summary { margin-bottom: 20px; }
            .summary-item { margin: 5px 0; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Enrollment Management Report</h1>
            <p>Generated on: ${new Date().toLocaleDateString()}</p>
          </div>
          
          <div class="summary">
            <h3>Summary Statistics</h3>
            <div class="summary-item">Total Enrollments: ${stats.totalEnrollments}</div>
            <div class="summary-item">Active Enrollments: ${stats.activeEnrollments}</div>
            <div class="summary-item">Completed Enrollments: ${stats.completedEnrollments}</div>
            <div class="summary-item">Paused Enrollments: ${stats.pausedEnrollments}</div>
            <div class="summary-item">Total Revenue: Rs. ${stats.totalRevenue.toLocaleString()}</div>
          </div>

          <table>
            <thead>
              <tr>
                <th>User Name</th>
                <th>Email</th>
                <th>Plan Name</th>
                <th>Level</th>
                <th>Duration</th>
                <th>Price</th>
                <th>Trainer</th>
                <th>Enrollment Date</th>
                <th>Status</th>
                <th>Progress</th>
                <th>Current Week</th>
                <th>Completed Sessions</th>
              </tr>
            </thead>
            <tbody>
              ${filteredEnrollments.map(enrollment => `
                <tr>
                  <td>${enrollment.user.firstName} ${enrollment.user.lastName}</td>
                  <td>${enrollment.user.email}</td>
                  <td>${enrollment.plan?.name || 'N/A'}</td>
                  <td>${enrollment.plan?.level || 'N/A'}</td>
                  <td>${enrollment.plan ? `${enrollment.plan.duration.value} ${enrollment.plan.duration.unit}` : 'N/A'}</td>
                  <td>Rs. ${enrollment.plan?.price || 0}</td>
                  <td>${enrollment.plan?.trainerInfo?.name || 'N/A'}</td>
                  <td>${new Date(enrollment.enrolledAt).toLocaleDateString()}</td>
                  <td>${enrollment.status}</td>
                  <td>${enrollment.progress}%</td>
                  <td>${enrollment.currentWeek}</td>
                  <td>${enrollment.completedSessions}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </body>
      </html>
    `;

    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(tableHTML);
      printWindow.document.close();
      printWindow.focus();
      printWindow.print();
    }
  };

  const filteredEnrollments = enrollments.filter(enrollment => {
    const matchesSearch = 
      enrollment.user.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      enrollment.user.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      enrollment.user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (enrollment.plan?.name || '').toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || enrollment.status === statusFilter;
    const matchesPlan = planFilter === 'all' || enrollment.plan?._id === planFilter;
    
    return matchesSearch && matchesStatus && matchesPlan;
  });

  const uniquePlans = Array.from(new Set(enrollments.map(e => e.plan?._id).filter(Boolean)))
    .map(id => enrollments.find(e => e.plan?._id === id)?.plan)
    .filter(Boolean);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Enrollment Management</h1>
              <p className="text-gray-600">Manage and monitor all workout plan enrollments</p>
            </div>
            
            {/* Export Options */}
            <div className="mt-4 sm:mt-0 flex flex-col sm:flex-row gap-3">
              <div className="relative export-dropdown">
                <button 
                  onClick={() => setShowExportDropdown(!showExportDropdown)}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Export Report
                </button>
                
                {/* Dropdown Menu */}
                {showExportDropdown && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-10">
                    <div className="py-2">
                      <button
                        onClick={() => {
                          exportToCSV();
                          setShowExportDropdown(false);
                        }}
                        className="w-full px-4 py-2 text-left text-gray-700 hover:bg-gray-100 flex items-center"
                      >
                        <FileSpreadsheet className="h-4 w-4 mr-3 text-green-600" />
                        Export as CSV
                      </button>
                      <button
                        onClick={() => {
                          exportToPDF();
                          setShowExportDropdown(false);
                        }}
                        className="w-full px-4 py-2 text-left text-gray-700 hover:bg-gray-100 flex items-center"
                      >
                        <FileText className="h-4 w-4 mr-3 text-red-600" />
                        Export as PDF
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <div className="text-2xl font-bold text-gray-900">{stats.totalEnrollments}</div>
                <div className="text-sm text-gray-600">Total Enrollments</div>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <div className="text-2xl font-bold text-gray-900">{stats.activeEnrollments}</div>
                <div className="text-sm text-gray-600">Active</div>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <CheckCircle className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <div className="text-2xl font-bold text-gray-900">{stats.completedEnrollments}</div>
                <div className="text-sm text-gray-600">Completed</div>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                <Pause className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <div className="text-2xl font-bold text-gray-900">{stats.pausedEnrollments}</div>
                <div className="text-sm text-gray-600">Paused</div>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <div className="text-2xl font-bold text-gray-900">Rs. {stats.totalRevenue.toLocaleString()}</div>
                <div className="text-sm text-gray-600">Total Revenue</div>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by user name, email, or plan name..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
            
            <div className="flex gap-4">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="completed">Completed</option>
                <option value="paused">Paused</option>
              </select>
              
              <select
                value={planFilter}
                onChange={(e) => setPlanFilter(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Plans</option>
                {uniquePlans.map((plan) => (
                  <option key={plan?._id} value={plan?._id}>
                    {plan?.name}
                  </option>
                ))}
              </select>
              
            </div>
          </div>
        </div>

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-8">
            <p className="text-red-800">{error}</p>
          </div>
        )}

        {/* Enrollments Table */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">
              Enrollments ({filteredEnrollments.length})
            </h3>
          </div>
          
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    User
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Plan
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Progress
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Enrolled Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Revenue
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredEnrollments.map((enrollment) => (
                  <tr key={enrollment._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                          <User className="h-5 w-5 text-gray-400" />
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {enrollment.user.firstName} {enrollment.user.lastName}
                          </div>
                          <div className="text-sm text-gray-500">{enrollment.user.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{enrollment.plan?.name || 'Unknown Plan'}</div>
                        <div className="flex items-center space-x-2 mt-1">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getLevelColor(enrollment.plan?.level || 'beginner')}`}>
                            {enrollment.plan?.level || 'beginner'}
                          </span>
                          <span className="text-xs text-gray-500">
                            {enrollment.plan?.duration?.value || 0} {enrollment.plan?.duration?.unit || 'weeks'}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(enrollment.status)}`}>
                        {getStatusIcon(enrollment.status)}
                        <span className="ml-1">{enrollment.status}</span>
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                          <div 
                            className="bg-blue-600 h-2 rounded-full"
                            style={{ width: `${enrollment.progress}%` }}
                          ></div>
                        </div>
                        <span className="text-sm text-gray-900">{enrollment.progress}%</span>
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        Week {enrollment.currentWeek} • {enrollment.completedSessions} sessions
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatDate(enrollment.enrolledAt)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      Rs. {(enrollment.plan?.price || 0).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button className="text-blue-600 hover:text-blue-900 flex items-center">
                        <Eye className="h-4 w-4 mr-1" />
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          {filteredEnrollments.length === 0 && (
            <div className="text-center py-12">
              <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No enrollments found</h3>
              <p className="text-gray-500">Try adjusting your search or filter criteria.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminEnrollments;
