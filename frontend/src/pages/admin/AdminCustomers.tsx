import React, { useState, useEffect } from "react";
import { apiClient, User } from "../../services/api";
import { toast } from "react-toastify";
import { Search, Edit, Trash2, FileDown, QrCode } from "lucide-react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import QRCode from "qrcode";

const AdminCustomers: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [newRole, setNewRole] = useState("");

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await apiClient.getAllUsers({ search });
      setUsers(res.items || []);
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || "Failed to fetch users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [search]);

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    try {
      await apiClient.deleteUser(id);
      toast.success("User deleted successfully");
      setUsers(users.filter((u) => u._id !== id));
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || "Failed to delete user");
    }
  };

  const handleEdit = (user: User) => {
    setEditingUser(user);
    setNewRole(user.role);
  };

  const handleSaveRole = async () => {
    if (!editingUser) return;
    try {
      await apiClient.updateUser(editingUser._id, { role: newRole });
      toast.success("User role updated successfully");
      setUsers(
        users.map((u) =>
          u._id === editingUser._id ? { ...u, role: newRole } : u
        )
      );
      setEditingUser(null);
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || "Failed to update user role");
    }
  };

  const downloadPDF = () => {
    const doc = new jsPDF();
    doc.text("User List", 14, 10);
    autoTable(doc, {
      head: [["Name", "Email", "Username", "Role"]],
      body: users.map((u) => [
        `${u.firstName} ${u.lastName}`,
        u.email,
        u.username,
        u.role,
      ]),
    });
    doc.save("users.pdf");
  };

const generateUserQR = async (user: User) => {
  try {
    const qrDataUrl = await QRCode.toDataURL(user.username, {
      width: 200,
      margin: 2,
    });

    // Create landscape PDF (ID card size)
    const doc = new jsPDF({
      orientation: "landscape",
      unit: "mm",
      format: [85.6, 54], // credit card size
    });

    // 🎨 Background with rounded rectangle
    doc.setDrawColor(0, 102, 204); // blue border
    doc.setFillColor(240, 248, 255); // light background
    doc.roundedRect(2, 2, 81.6, 50, 5, 5, "FD");

    // 🎨 Header bar
    //doc.setFillColor(0, 102, 204); // deep blue
    //doc.rect(2, 2, 81.6, 12, "F");

    // Gym name in header
    doc.setFontSize(14);
    doc.setTextColor(0, 0, 0); // black
    doc.setFont("helvetica", "bold");
    doc.text("GainsHub Gym", 43, 10, { align: "center" });

    // QR Code on right side
    doc.addImage(qrDataUrl, "PNG", 60, 20, 20, 20);

    // User info on left side
    doc.setFontSize(9);
    doc.setTextColor(0, 0, 0); // black text
    doc.setFont("helvetica", "normal");
    doc.text(`Name: ${user.firstName} ${user.lastName}`, 5, 20);
    doc.text(`Email: ${user.email}`, 5, 26);
    doc.text(`Phone: ${user.phone}`, 5, 32);
    doc.text(`Membership: Basic`, 5, 38);
  ;

    // ✅ Save card
    doc.save(`${user.username}_Membership_Card.pdf`);

    toast.success(`Membership card for ${user.username} downloaded`);
  } catch (error) {
    console.error(error);
    toast.error("Failed to generate membership card");
  }
};



  return (
    <div className="p-4">
      <h1 className="text-2xl font-semibold mb-4 flex justify-between items-center">
        All Users
        <button
          onClick={downloadPDF}
          className="flex items-center text-lg gap-1 bg-green-500 text-white px-3 py-2 rounded hover:bg-green-600"
        >
          <FileDown size={18} /> Download PDF
        </button>
      </h1>

      <div className="mb-4 flex items-center gap-2">
        <Search className="w-5 h-5 text-gray-500" />
        <input
          type="text"
          placeholder="Search by name, email, or username"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border border-gray-300 rounded p-2 w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {loading ? (
        <p>Loading users...</p>
      ) : users.length === 0 ? (
        <p>No users found.</p>
      ) : (
        <table className="w-full border-collapse border border-gray-200">
          <thead>
            <tr className="bg-gray-100">
              <th className="border px-3 py-2">Name</th>
              <th className="border px-3 py-2">Email</th>
              <th className="border px-3 py-2">Username</th>
              <th className="border px-3 py-2">Role</th>
              <th className="border px-3 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user._id} className="hover:bg-gray-50">
                <td className="border px-3 py-2">
                  {user.firstName} {user.lastName}
                </td>
                <td className="border px-3 py-2">{user.email}</td>
                <td className="border px-3 py-2">{user.username}</td>
                <td className="border px-3 py-2 capitalize">{user.role}</td>
                <td className="border px-3 py-2 flex gap-4">
                  <button
                    onClick={() => handleEdit(user)}
                    className="flex items-center gap-1 text-white bg-blue-400 hover:bg-blue-600 p-2 pt-1 pb-1 rounded-md"
                    title="Edit"
                  >
                    <Edit size={18} />
                    Edit
                  </button>

                  <button
                    onClick={() => handleDelete(user._id)}
                    className="flex items-center gap-1 text-white bg-red-400 hover:bg-red-600 p-2 pt-1 pb-1 rounded-md"
                    title="Delete"
                  >
                    <Trash2 size={18} />Delete
                  </button>
                  <button
                    onClick={() => generateUserQR(user)}
                    className="flex items-center gap-1 text-white bg-green-500 hover:bg-green-600 p-2 pt-1 pb-1 rounded-md"
                    title="Generate QR"
                  >
                    <QrCode size={18} />Qr Code
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* Edit Role Modal */}
      {editingUser && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-md w-96">
            <h2 className="text-lg font-bold mb-4">
              Edit Role for {editingUser.firstName} {editingUser.lastName}
            </h2>
            <select
              value={newRole}
              onChange={(e) => setNewRole(e.target.value)}
              className="w-full border border-gray-300 rounded p-2 mb-4"
            >
              <option value="admin">Admin</option>
              <option value="customer">Customer</option>
            </select>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setEditingUser(null)}
                className="px-3 py-1 rounded bg-gray-300 hover:bg-gray-400"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveRole}
                className="px-3 py-1 rounded bg-blue-500 text-white hover:bg-blue-600"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCustomers;
