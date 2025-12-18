import React, { useEffect, useState } from "react";
import { ToastContainer, toast } from "react-toastify";
import { FileDown } from "lucide-react";

// -------------------------------
// Types
// -------------------------------
interface MonthlyCountItem {
  _id: string; // memberId
  count: number;
}

interface Offer {
  _id: string;
  title: string;
  description: string;
  requiredPoints: number;
  discount: number;
}

interface LoyaltyDataItem {
  memberId: string;
  attendance: number;
  points: number;
  offers: string;
  discounts: string;
  isEligible: boolean;
}

// -------------------------------
// PDF Generation Utility
// -------------------------------
const generateEligibleCustomersPDF = async (loyaltyData: LoyaltyDataItem[]) => {
  // Filter only eligible customers (those with at least one offer)
  const eligibleCustomers = loyaltyData.filter(item => item.isEligible);
  
  if (eligibleCustomers.length === 0) {
    toast.warning("No eligible customers found to generate PDF");
    return;
  }

  try {
    // Dynamic import to avoid SSR issues
    const { jsPDF } = await import('jspdf');
    
    // Create new PDF document
    const doc = new jsPDF();
    
    // Add title
    doc.setFontSize(18);
    doc.setTextColor(40, 40, 40);
    doc.text("Loyalty Eligible Customers Report", 20, 20);
    
    // Add generation date
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 20, 30);
    
    // Add summary
    doc.setFontSize(12);
    doc.setTextColor(40, 40, 40);
    doc.text(`Total Eligible Customers: ${eligibleCustomers.length}`, 20, 40);
    
    // Table headers
    doc.setFontSize(10);
    doc.setTextColor(255, 255, 255);
    doc.setFillColor(59, 130, 246);
    
    // Draw header background and text
    doc.rect(20, 50, 170, 10, 'F');
    doc.text("No.", 25, 57);
    doc.text("Member ID", 40, 57);
    doc.text("Attendance", 80, 57);
    doc.text("Points", 100, 57);
    doc.text("Eligible Offers", 120, 57);
    doc.text("Discount %", 160, 57);
    
    // Table data
    let yPosition = 65;
    doc.setTextColor(0, 0, 0);
    
    eligibleCustomers.forEach((customer, index) => {
      // Check if we need a new page
      if (yPosition > 280) {
        doc.addPage();
        yPosition = 20;
        
        // Add headers to new page
        doc.setFillColor(59, 130, 246);
        doc.rect(20, 15, 170, 10, 'F');
        doc.setTextColor(255, 255, 255);
        doc.text("No.", 25, 22);
        doc.text("Member ID", 40, 22);
        doc.text("Attendance", 80, 22);
        doc.text("Points", 100, 22);
        doc.text("Eligible Offers", 120, 22);
        doc.text("Discount %", 160, 22);
        
        doc.setTextColor(0, 0, 0);
        yPosition = 30;
      }
      
      // Alternate row background
      if (index % 2 === 0) {
        doc.setFillColor(240, 240, 240);
        doc.rect(20, yPosition - 5, 170, 8, 'F');
      }
      
      doc.setFontSize(9);
      doc.text((index + 1).toString(), 25, yPosition);
      doc.text(customer.memberId, 40, yPosition);
      doc.text(customer.attendance.toString(), 80, yPosition);
      doc.text(customer.points.toString(), 100, yPosition);
      
      // Handle long offer text
      const offers = customer.offers;
      if (offers.length > 25) {
        doc.text(offers.substring(0, 25) + "...", 120, yPosition);
      } else {
        doc.text(offers, 120, yPosition);
      }
      
      // Add discount percentage
      doc.text(customer.discounts, 160, yPosition);
      
      yPosition += 8;
    });
    
    // Add page numbers
    const pageCount = doc.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(150, 150, 150);
      doc.text(`Page ${i} of ${pageCount}`, 105, 290, { align: "center" });
    }
    
    // Save the PDF
    doc.save(`eligible-customers-${new Date().toISOString().split('T')[0]}.pdf`);
    toast.success(`PDF downloaded with ${eligibleCustomers.length} eligible customers`);
    
  } catch (error) {
    console.error('PDF generation error:', error);
    toast.error("Failed to generate PDF. Please try again or check the console for errors.");
  }
};

// -------------------------------
// Component
// -------------------------------
const LoyaltyPage: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split("T")[0]
  );
  const [monthlyCounts, setMonthlyCounts] = useState<MonthlyCountItem[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [newOffer, setNewOffer] = useState<Omit<Offer, "_id">>({
    title: "",
    description: "",
    requiredPoints: 0,
    discount: 0,
  });
  const [editingOfferId, setEditingOfferId] = useState<string | null>(null);
  const [loyaltyData, setLoyaltyData] = useState<LoyaltyDataItem[]>([]);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);

  // -------------------------------
  // Fetch Monthly Counts
  // -------------------------------
  const fetchMonthlyCounts = async () => {
    try {
      const today = new Date(selectedDate);
      const year = today.getFullYear();
      const month = today.getMonth() + 1;

      const res = await fetch(
        `http://localhost:5000/api/attendance/monthly-count/${year}/${month}`
      );
      const data: MonthlyCountItem[] = await res.json();

      if (res.ok) setMonthlyCounts(data);
      else toast.error("Failed to fetch monthly counts");
    } catch (error) {
      toast.error("Server error fetching monthly counts");
    }
  };

  // -------------------------------
  // Fetch Offers
  // -------------------------------
  const fetchOffers = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/offers");
      const data: Offer[] = await res.json();
      if (res.ok) setOffers(data);
      else toast.error("Failed to fetch offers");
    } catch (err) {
      toast.error("Server error fetching offers");
    }
  };

  // -------------------------------
  // Process Loyalty Data
  // -------------------------------
  const processLoyaltyData = () => {
    const processedData = monthlyCounts.map((entry) => {
      const points = entry.count * 10;
      
      // Get eligible offers with their discounts
      const eligibleOffers = offers.filter((offer) => points >= offer.requiredPoints);
      
      const offerTitles = eligibleOffers.map((offer) => offer.title).join(", ") || "None";
      const discountPercentages = eligibleOffers.map((offer) => `${offer.discount}%`).join(", ") || "None";

      return {
        memberId: entry._id,
        attendance: entry.count,
        points,
        offers: offerTitles,
        discounts: discountPercentages,
        isEligible: offerTitles !== "None"
      };
    });

    setLoyaltyData(processedData);
  };

  useEffect(() => {
    fetchMonthlyCounts();
    fetchOffers();
  }, [selectedDate]);

  useEffect(() => {
    if (monthlyCounts.length > 0 && offers.length > 0) {
      processLoyaltyData();
    }
  }, [monthlyCounts, offers]);

  // -------------------------------
  // Add / Update Offer
  // -------------------------------
  const handleAddOrUpdateOffer = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!newOffer.title || !newOffer.description || newOffer.requiredPoints <= 0 || newOffer.discount <= 0) {
      toast.error("Please fill in all fields correctly");
      return;
    }

    try {
      if (editingOfferId) {
        const res = await fetch(`http://localhost:5000/api/offers/${editingOfferId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(newOffer),
        });
        if (res.ok) {
          toast.success("Offer updated!");
          fetchOffers();
          setEditingOfferId(null);
        } else toast.error("Failed to update offer");
      } else {
        const res = await fetch("http://localhost:5000/api/offers", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(newOffer),
        });
        if (res.ok) {
          toast.success("Offer added!");
          fetchOffers();
        } else toast.error("Failed to add offer");
      }
      setNewOffer({ title: "", description: "", requiredPoints: 0, discount: 0 });
    } catch (err) {
      toast.error("Server error while saving offer");
    }
  };

  // -------------------------------
  // Delete Offer
  // -------------------------------
  const handleDeleteOffer = async (id: string) => {
    try {
      const res = await fetch(`http://localhost:5000/api/offers/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        toast.success("Offer deleted!");
        fetchOffers();
      } else toast.error("Failed to delete offer");
    } catch (err) {
      toast.error("Server error deleting offer");
    }
  };

  // -------------------------------
  // PDF Download Handler
  // -------------------------------
  const handleDownloadPDF = async () => {
    setIsGeneratingPDF(true);
    try {
      await generateEligibleCustomersPDF(loyaltyData);
    } catch (error) {
      console.error('PDF download error:', error);
      toast.error("Failed to download PDF");
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  const eligibleCustomersCount = loyaltyData.filter(item => item.isEligible).length;

  return (
    <div className="flex flex-col items-center p-4 min-h-screen">
      {/* Header */}
      <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-4">
        Loyalty Points & Offers
      </h2>

      {/* PDF Download Section */}
      <div className="bg-white p-6 rounded-xl shadow-lg w-full max-w-5xl mb-8">
        <div className="flex flex-col lg:flex-row justify-between items-center gap-6">
          <div className="text-center lg:text-left">
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Download Loyalty Eligible Customers Report</h3>
            <div className="text-sm text-gray-600">
              <p>Total Members: <span className="font-semibold">{loyaltyData.length}</span></p>
              <p className="text-green-600 font-semibold">
                Eligible Customers: {eligibleCustomersCount}
              </p>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={handleDownloadPDF}
              disabled={eligibleCustomersCount === 0 || isGeneratingPDF}
              className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center gap-2 transition-colors duration-200 font-medium"
            >
              <span><FileDown size={18} /></span>
              {isGeneratingPDF ? 'Generating PDF...' : 'Download Loyalty Customer PDF Report'}
            </button>
          </div>
        </div>
      </div>

      {/* Add Offer Form */}
      <div className="bg-white p-6 rounded-xl shadow-lg w-full max-w-3xl mb-8">
        <h3 className="text-xl font-semibold mb-4 text-green-800 text-center">
          {editingOfferId ? "Edit Offer" : "Add New Offer"}
        </h3>
        <form onSubmit={handleAddOrUpdateOffer} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Offer Title</label>
            <input
              type="text"
              placeholder="Offer Title"
              value={newOffer.title}
              onChange={(e) => setNewOffer({ ...newOffer, title: e.target.value })}
              className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Offer Description</label>
            <textarea
              placeholder="Offer Description"
              value={newOffer.description}
              onChange={(e) => setNewOffer({ ...newOffer, description: e.target.value })}
              className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              rows={3}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Required Points</label>
            <input
              type="number"
              placeholder="Required Points"
              value={newOffer.requiredPoints}
              onChange={(e) =>
                setNewOffer({ ...newOffer, requiredPoints: Number(e.target.value) })
              }
              className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              min={0}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Discount Percentage</label>
            <input
              type="number"
              placeholder="Discount Percentage"
              value={newOffer.discount}
              onChange={(e) =>
                setNewOffer({ ...newOffer, discount: Number(e.target.value) })
              }
              className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              min={0}
              max={100}
            />
          </div>

          <button
            type="submit"
            className="w-full bg-green-600 text-white px-4 py-3 rounded-lg hover:bg-green-700 transition-colors duration-200 font-semibold"
          >
            {editingOfferId ? "Update Offer" : "Add Offer"}
          </button>
        </form>
      </div>

      {/* Offers List */}
      <div className="bg-white p-6 rounded-xl shadow-lg w-full max-w-3xl mb-8">
        <h3 className="text-xl font-semibold mb-4 text-blue-800 text-center">
          Special Offers
        </h3>
        {offers.length === 0 ? (
          <p className="text-gray-500 text-center py-4">No offers available right now.</p>
        ) : (
          <ul className="space-y-4">
            {offers.map((offer) => (
              <li
                key={offer._id}
                className="border border-blue-200 rounded-lg p-4 bg-blue-50 hover:bg-blue-100 transition-colors duration-200 flex justify-between items-center"
              >
                <div className="flex-1">
                  <h4 className="text-lg font-bold text-blue-800">{offer.title}</h4>
                  <p className="text-sm text-gray-700 mt-1">{offer.description}</p>
                  <div className="flex gap-4 mt-2">
                    <p className="text-sm text-gray-600">
                      Required Points: <span className="font-semibold text-blue-600">{offer.requiredPoints}</span>
                    </p>
                    <p className="text-sm text-gray-600">
                      Discount: <span className="font-semibold text-green-600">{offer.discount}%</span>
                    </p>
                  </div>
                </div>
                <div className="flex gap-2 ml-4">
                  <button
                    onClick={() => {  
                      setEditingOfferId(offer._id);
                      setNewOffer({
                        title: offer.title,
                        description: offer.description,
                        requiredPoints: offer.requiredPoints,
                        discount: offer.discount
                      });
                    }}
                    className="px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors duration-200 font-medium"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDeleteOffer(offer._id)}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors duration-200 font-medium"
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Loyalty Overview Table */}
      <div className="bg-white p-6 rounded-xl shadow-lg w-full max-w-5xl mb-8">
        <div className="flex flex-col sm:flex-row justify-between items-center mb-6">
          <h3 className="text-xl font-semibold text-yellow-800 mb-2 sm:mb-0">
            Loyalty Overview
          </h3>
          <span className="text-sm text-gray-600 bg-gray-100 px-3 py-1 rounded-full">
            Showing {loyaltyData.length} members • {eligibleCustomersCount} eligible
          </span>
        </div>
        {loyaltyData.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No records found for this month.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-slate-100">
                  <th className="border border-slate-200 p-3 text-slate-800 font-semibold">No.</th>
                  <th className="border border-slate-200 p-3 text-slate-800 font-semibold">Member ID</th>
                  <th className="border border-slate-200 p-3 text-slate-800 font-semibold">Attendance</th>
                  <th className="border border-slate-200 p-3 text-slate-800 font-semibold">Points</th>
                  <th className="border border-slate-200 p-3 text-slate-800 font-semibold">Eligible Offers</th>
                  <th className="border border-slate-200 p-3 text-slate-800 font-semibold">Discount %</th>
                </tr>
              </thead>
              <tbody>
                {loyaltyData.map((entry, index) => (
                  <tr
                    key={entry.memberId}
                    className={`transition-colors duration-200 ${
                      entry.isEligible 
                        ? "bg-green-50 hover:bg-green-100" 
                        : index % 2 === 0 
                          ? "bg-yellow-50 hover:bg-yellow-100" 
                          : "bg-white hover:bg-gray-50"
                    }`}
                  >
                    <td className="border border-yellow-200 p-3 text-center font-medium">{index + 1}</td>
                    <td className="border border-yellow-200 p-3 text-center font-mono text-sm">{entry.memberId}</td>
                    <td className="border border-yellow-200 p-3 text-center font-semibold">{entry.attendance}</td>
                    <td className="border border-yellow-200 p-3 text-center font-bold text-blue-600">{entry.points}</td>
                    <td className="border border-yellow-200 p-3 text-center">
                      <span className={`
                        ${entry.isEligible 
                          ? "text-green-700 font-semibold bg-green-100 px-2 py-1 rounded-full text-sm" 
                          : "text-gray-500"
                        }`}
                      >
                        {entry.offers}
                      </span>
                    </td>
                    <td className="border border-yellow-200 p-3 text-center">
                      <span className={`
                        ${entry.isEligible 
                          ? "text-green-700 font-semibold bg-green-100 px-2 py-1 rounded-full text-sm" 
                          : "text-gray-500"
                        }`}
                      >
                        {entry.discounts}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ToastContainer position="top-right" autoClose={3000} />
    </div>
  );
};

export default LoyaltyPage;