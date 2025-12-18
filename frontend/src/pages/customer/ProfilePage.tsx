import React, { useEffect, useState } from "react";
import {
  User,
  Mail,
  Phone,
  Lock,
  Save,
  Camera,
  BarChart3,
  Award,
} from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { apiClient } from "../../services/api";
import { ToastContainer, toast } from "react-toastify";

// Type for customer record
interface CustomerRecord {
  memberId: string;
  scanTime: string;
}

interface ChartDataItem {
  date: string;
  count: number;
}

const ProfilePage: React.FC = () => {
  const [attendanceCount, setAttendanceCount] = useState<number>(0);
  const [loyaltyPoints, setLoyaltyPoints] = useState<number>(0);

  const { user } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split("T")[0]
  );
  const [customerRecords, setCustomerRecords] = useState<CustomerRecord[]>([]);
  const [chartData, setChartData] = useState<ChartDataItem[]>([]);
  const [formData, setFormData] = useState({
    firstName: user?.firstName || "",
    lastName: user?.lastName || "",
    email: user?.email || "",
    phone: user?.phone || "",
    username: user?.username || "",
    address: {
      street: (user as any)?.address?.street || "",
      city: (user as any)?.address?.city || "",
      state: (user as any)?.address?.state || "",
      zipCode: (user as any)?.address?.zipCode || "",
      country: (user as any)?.address?.country || "",
    },
  });
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  // Calculate loyalty points based on attendance count
  const calculateLoyaltyPoints = (count: number): number => {
    return count * 10;
  };

  // Fetch customer records for the selected date (only for logged-in user)
  const fetchCustomerRecords = async () => {
    try {
      const response = await fetch(
        `http://localhost:5000/api/attendance/records/${selectedDate}`
      );
      const data: CustomerRecord[] = await response.json();

      if (response.ok) {
        // Filter only records that match logged-in user's first name
        const filtered = data.filter(
          (record) =>
            record.memberId?.toLowerCase() === user?.firstName?.toLowerCase()
        );
        setCustomerRecords(filtered);
      } else {
        toast.error("Failed to fetch attendance records");
      }
    } catch (error) {
      toast.error("Server error. Try again!");
    }
  };

  // Fetch chart data for last 30 days (only for logged-in user)
  const fetchChartData = async () => {
    try {
      const days = 30;
      const chartTemp: ChartDataItem[] = [];

      for (let i = 0; i < days; i++) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const formattedDate = date.toISOString().split("T")[0];

        const res = await fetch(
          `http://localhost:5000/api/attendance/records/${formattedDate}`
        );
        const data: CustomerRecord[] = await res.json();

        // Filter only this user's records
        const userRecords = data.filter(
          (record) =>
            record.memberId?.toLowerCase() === user?.firstName?.toLowerCase()
        );

        chartTemp.push({
          date: formattedDate,
          count: userRecords.length,
        });
      }

      const totalAttendance = chartTemp.reduce(
        (sum, item) => sum + item.count,
        0
      );
      setAttendanceCount(totalAttendance);
      setLoyaltyPoints(calculateLoyaltyPoints(totalAttendance));

      setChartData(chartTemp.reverse());
    } catch (error) {
      console.error("Error fetching chart data:", error);
    }
  };

  useEffect(() => {
    fetchCustomerRecords();
    fetchChartData();
  }, [selectedDate]);

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?._id) {
      alert("No user loaded");
      return;
    }
    try {
      const payload: any = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phone: formData.phone,
        username: formData.username,
        address: formData.address,
      };
      const resp = await apiClient.updateUser(user._id, payload);
      const updatedUser = (resp as any)?.data ?? resp;
      setFormData({
        firstName: updatedUser.firstName,
        lastName: updatedUser.lastName,
        email: updatedUser.email,
        phone: updatedUser.phone || "",
        username: updatedUser.username,
        address: updatedUser.address || {},
      });
      setIsEditing(false);
      alert("Profile updated successfully!");
    } catch (err: any) {
      alert(err?.message || "Failed to update profile");
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      alert("New passwords do not match!");
      return;
    }
    if (passwordData.newPassword.length < 6) {
      alert("Password must be at least 6 characters long!");
      return;
    }
    try {
      await apiClient.changePassword(
        passwordData.currentPassword,
        passwordData.newPassword
      );
      setShowPasswordForm(false);
      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      alert("Password changed successfully!");
    } catch (err: any) {
      alert(err?.message || "Failed to change password");
    }
  };

  const membershipDetails = {
    plan: user?.membership?.type || "basic",
    status: user?.membership?.isActive ? "Active" : "Inactive",
    startDate: user?.createdAt
      ? new Date(user.createdAt).toLocaleDateString()
      : "",
    renewalDate: "",
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Profile Settings
          </h1>
          <p className="text-gray-600">
            Manage your account information and preferences
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile Picture & Basic Info */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="text-center mb-6">
              <div className="relative inline-block">
                <div className="w-24 h-24 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white text-2xl font-bold">
                  {user?.firstName?.charAt(0)}
                  {user?.lastName?.charAt(0)}
                </div>
                <button className="absolute bottom-0 right-0 bg-white rounded-full p-2 shadow-md hover:shadow-lg transition-shadow">
                  <Camera className="h-4 w-4 text-gray-600" />
                </button>
              </div>
              <h2 className="text-xl font-semibold text-gray-900 mt-4">
                {user?.firstName} {user?.lastName}
              </h2>
              <p className="text-gray-500">@{user?.username}</p>
            </div>

            {/* Membership Status */}
            <div className="border-t pt-6">
              <h3 className="font-semibold text-gray-900 mb-4">
                Membership Details
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Plan:</span>
                  <span className="font-medium text-gray-900">
                    {membershipDetails.plan}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Status:</span>
                  <span className="text-green-600 font-medium">
                    {membershipDetails.status}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Renewal:</span>
                  <span className="text-gray-900">
                    {membershipDetails.renewalDate}
                  </span>
                </div>
              </div>
            </div>

            {/* Loyalty Points Section */}
            <div className="border-t pt-6 mt-6">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
                <Award className="h-5 w-5 text-yellow-500 mr-2" />
                Loyalty Points
              </h3>
              <div className="bg-gradient-to-r from-yellow-400 to-yellow-500 rounded-xl p-4 text-center text-white">
                <div className="text-3xl font-bold mb-1">{loyaltyPoints}</div>
                <div className="text-yellow-100 text-sm">Points Available</div>
              </div>
              <div className="mt-3 text-sm text-gray-600">
                <p className="flex justify-between">
                  <span>Earned from attendance:</span>
                  <span className="font-medium">
                    {attendanceCount} visits × 10 points
                  </span>
                </p>
                <p className="text-xs mt-2 text-center">
                  Each gym visit earns you 10 loyalty points
                </p>
              </div>
            </div>
          </div>

          {/* Profile Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Personal Information */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold text-gray-900">
                  Personal Information
                </h3>
                <button
                  onClick={() => setIsEditing(!isEditing)}
                  className="text-blue-600 hover:text-blue-700 font-medium"
                >
                  {isEditing ? "Cancel" : "Edit"}
                </button>
              </div>

              <form onSubmit={handleProfileUpdate}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      First Name
                    </label>
                    <div className="relative">
                      <User className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                      <input
                        type="text"
                        value={formData.firstName}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            firstName: e.target.value,
                          })
                        }
                        disabled={!isEditing}
                        className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-50"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Last Name
                    </label>
                    <input
                      type="text"
                      value={formData.lastName}
                      onChange={(e) =>
                        setFormData({ ...formData, lastName: e.target.value })
                      }
                      disabled={!isEditing}
                      className="block w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-50"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                      <input
                        type="email"
                        value={formData.email}
                        onChange={(e) =>
                          setFormData({ ...formData, email: e.target.value })
                        }
                        disabled={!isEditing}
                        className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-50"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Phone Number
                    </label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <span className="text-gray-500">+94</span>
                        </div>
                        <input
                          type="tel"
                          value={formData.phone}
                          onChange={(e) => {
                            // Remove any non-digit characters and ensure it starts with the correct pattern
                            let value = e.target.value.replace(/\D/g, "");

                            // Remove leading 0 if present and ensure it doesn't start with 94 again
                            if (value.startsWith("0")) {
                              value = value.substring(1);
                            }
                            // Remove 94 if user accidentally types it (since we already have +94 prefix)
                            if (value.startsWith("94")) {
                              value = value.substring(2);
                            }

                            // Limit to 9 digits (Sri Lankan phone numbers are typically 9 digits after +94)
                            if (value.length > 9) {
                              value = value.substring(0, 9);
                            }

                            setFormData({ ...formData, phone: value });
                          }}
                          disabled={!isEditing}
                          placeholder="Enter phone number"
                          className="block w-full pl-14 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-50"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Username
                    </label>
                    <input
                      type="text"
                      value={formData.username}
                      onChange={(e) =>
                        setFormData({ ...formData, username: e.target.value })
                      }
                      disabled={!isEditing}
                      className="block w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-50"
                    />
                  </div>
                </div>

                {isEditing && (
                  <div className="mt-6 flex space-x-4">
                    <button
                      type="submit"
                      className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center"
                    >
                      <Save className="h-4 w-4 mr-2" />
                      Save Changes
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsEditing(false)}
                      className="bg-gray-200 text-gray-700 px-6 py-3 rounded-lg font-medium hover:bg-gray-300 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </form>
            </div>

            {/* Security Section */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold text-gray-900">
                  Security Settings
                </h3>
                <button
                  onClick={() => setShowPasswordForm(!showPasswordForm)}
                  className="text-blue-600 hover:text-blue-700 font-medium"
                >
                  Change Password
                </button>
              </div>

              {showPasswordForm && (
                <form onSubmit={handlePasswordChange} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Current Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                      <input
                        type="password"
                        value={passwordData.currentPassword}
                        onChange={(e) =>
                          setPasswordData({
                            ...passwordData,
                            currentPassword: e.target.value,
                          })
                        }
                        className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        New Password
                      </label>
                      <input
                        type="password"
                        value={passwordData.newPassword}
                        onChange={(e) =>
                          setPasswordData({
                            ...passwordData,
                            newPassword: e.target.value,
                          })
                        }
                        className="block w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Confirm New Password
                      </label>
                      <input
                        type="password"
                        value={passwordData.confirmPassword}
                        onChange={(e) =>
                          setPasswordData({
                            ...passwordData,
                            confirmPassword: e.target.value,
                          })
                        }
                        className="block w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        required
                      />
                    </div>
                  </div>

                  <div className="flex space-x-4">
                    <button
                      type="submit"
                      className="bg-blue-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors"
                    >
                      Update Password
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowPasswordForm(false)}
                      className="bg-gray-200 text-gray-700 px-6 py-2 rounded-lg font-medium hover:bg-gray-300 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              {!showPasswordForm && (
                <div className="text-gray-600">
                  <p>Last password change: December 15, 2024</p>
                  <p className="text-sm mt-2">
                    For security, we recommend changing your password every 90
                    days.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Attendance Analytics Section */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Attendance Calendar Grid */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-gray-900 flex items-center">
                <BarChart3 className="h-5 w-5 mr-2 text-blue-600" />
                Attendance Calendar (Last 30 Days)
              </h3>
            </div>

            <div className="grid grid-cols-7 gap-3 text-center">
              {chartData.map((day, index) => (
                <div
                  key={index}
                  className={`p-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                    day.count > 0
                      ? "bg-green-100 text-green-800 hover:bg-green-200 shadow-xl "
                      : "bg-red-100 text-red-800 hover:bg-red-200 shadow-xl "
                  }`}
                >
                  <div>{new Date(day.date).getDate()}</div>
                  <div className="text-xs mt-1">
                    {day.count > 0 ? "Present" : "Absent"}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 flex justify-center gap-4 text-sm text-gray-600">
              <div className="flex items-center">
                <span className="inline-block w-4 h-4 bg-green-400 rounded mr-2"></span>
                Present
              </div>
              <div className="flex items-center">
                <span className="inline-block w-4 h-4 bg-red-400 rounded mr-2"></span>
                Absent
              </div>
            </div>
          </div>
        </div>
      </div>

      <ToastContainer />
    </div>
  );
};

export default ProfilePage;
