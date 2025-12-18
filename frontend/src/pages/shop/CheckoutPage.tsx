import React, { useState, useEffect } from 'react';
import { CreditCard, Truck, Lock, CheckCircle, Award, Calendar } from 'lucide-react';
import { useCart } from '../../contexts/CartContext';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { apiClient } from '../../services/api';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import jsPDF from 'jspdf';

// Type for customer record
interface CustomerRecord {
  memberId: string;
  scanTime: string;
}

interface ChartDataItem {
  date: string;
  count: number;
}

const CheckoutPage: React.FC = () => {
  const { items, getTotalPrice, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [paymentMethod, setPaymentMethod] = useState<'card' | 'cash'>('card');
  const [isProcessing, setIsProcessing] = useState(false);
  const [orderComplete, setOrderComplete] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Loyalty Points State (like ProfilePage)
  const [attendanceCount, setAttendanceCount] = useState<number>(0);
  const [loyaltyPoints, setLoyaltyPoints] = useState<number>(0);
  const [availablePoints, setAvailablePoints] = useState<number>(0);
  const [offers, setOffers] = useState<Array<{ _id: string; title: string; description: string; requiredPoints: number; discount: number }>>([]);
  const [selectedOfferId, setSelectedOfferId] = useState<string | null>(null);
  const [chartData, setChartData] = useState<ChartDataItem[]>([]);

  const [shippingInfo, setShippingInfo] = useState({
    fullName: (user?.firstName ? `${user.firstName} ${user?.lastName ?? ''}`.trim() : '') || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: '',
    city: 'Colombo',
    state: 'Western Province',
    postalCode: '',
    country: 'Sri Lanka'
  });

  const [cardInfo, setCardInfo] = useState({
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    cardholderName: ''
  });

  const deliveryFee = getTotalPrice() > 5000 ? 0 : 500;
  const subtotal = getTotalPrice();
  const eligibleOffers = offers.filter(o => availablePoints >= o.requiredPoints);
  const appliedOffer = eligibleOffers.find(o => o._id === selectedOfferId) || null;
  const nextOffer = offers
    .filter(o => o.requiredPoints > availablePoints)
    .sort((a, b) => a.requiredPoints - b.requiredPoints)[0];
  const pointsToNext = nextOffer ? nextOffer.requiredPoints - availablePoints : 0;
  const offerDiscountAmount = appliedOffer ? Math.floor((subtotal * appliedOffer.discount) / 100) : 0;
  const total = subtotal + deliveryFee - offerDiscountAmount;

  // Calculate loyalty points based on attendance count (like ProfilePage)
  const calculateLoyaltyPoints = (count: number): number => {
    return count * 10; // 10 points per gym visit
  };

  // Fetch chart data for last 30 days (like ProfilePage)
  const fetchAttendanceData = async () => {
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
      
      const totalAttendance = chartTemp.reduce((sum, item) => sum + item.count, 0);
      setAttendanceCount(totalAttendance);
      const calculatedPoints = calculateLoyaltyPoints(totalAttendance);
      setLoyaltyPoints(calculatedPoints);
      setAvailablePoints(calculatedPoints); // Set available points from attendance

      setChartData(chartTemp.reverse());
    } catch (error) {
      console.error("Error fetching attendance data:", error);
      // Fallback to user's loyalty points if available
      if ((user as any)?.loyaltyPoints) {
        setAvailablePoints((user as any).loyaltyPoints);
      }
    }
  };

  useEffect(() => {
    fetchAttendanceData();
  }, [user]);

  // Fetch loyalty offers
  useEffect(() => {
    const fetchOffers = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/offers");
        const data = await res.json();
        if (Array.isArray(data)) setOffers(data);
      } catch (e) {
        console.error("Failed to fetch offers", e);
      }
    };
    fetchOffers();
  }, []);

  // Clear selection if no longer eligible
  useEffect(() => {
    if (selectedOfferId && !offers.some(o => o._id === selectedOfferId && availablePoints >= o.requiredPoints)) {
      setSelectedOfferId(null);
    }
  }, [availablePoints, offers, selectedOfferId]);

  // Generate and download PDF receipt
  const generateReceipt = (orderId: string) => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();

    // ---------- Header ----------
    doc.setFontSize(20);
    doc.setFont("helvetica", "bold");
    doc.text("Order Receipt", pageWidth / 2, 20, { align: "center" });

    // Add a line under header
    doc.setLineWidth(0.5);
    doc.line(20, 25, pageWidth - 20, 25);

    // ---------- Customer Info ----------
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text("Customer Information", 20, 35);

    doc.setFont("helvetica", "normal");
    doc.text(`Order ID: ${orderId}`, 20, 45);
    doc.text(`Name: ${shippingInfo.fullName}`, 20, 55);
    doc.text(`Email: ${shippingInfo.email}`, 20, 65);
    doc.text(`Phone: ${shippingInfo.phone}`, 20, 75);
    doc.text(`Address: ${shippingInfo.address}, ${shippingInfo.city}`, 20, 85);

    // ---------- Items ----------
    let y = 100;
    doc.setFont("helvetica", "bold");
    doc.text("Items", 20, y);
    y += 8;
    doc.setLineWidth(0.3);
    doc.line(20, y, pageWidth - 20, y);
    y += 6;

    doc.setFont("helvetica", "normal");
    let totalDiscount = 0;

    items.forEach((item) => {
      const originalPrice = item.price * item.quantity;
      const finalPrice = item.finalPrice * item.quantity;
      const discount = originalPrice - finalPrice;
      totalDiscount += discount;

      doc.text(`${item.name} (x${item.quantity})`, 20, y);
      doc.text(
        `Rs. ${originalPrice.toLocaleString()}`,
        pageWidth - 40,
        y,
        { align: "right" }
      );

      // Show discount line if applicable
      if (discount > 0) {
        y += 5;
        doc.setFontSize(10);
        doc.setTextColor(150);
        doc.text(
          `Discount: -Rs. ${discount.toLocaleString()}`,
          pageWidth - 40,
          y,
          { align: "right" }
        );
        doc.setFontSize(12);
        doc.setTextColor(0);
      }

      y += 10;
    });

    // ---------- Summary ----------
    y += 5;
    doc.setLineWidth(0.3);
    doc.line(20, y, pageWidth - 20, y);
    y += 8;

    doc.setFont("helvetica", "bold");

    if (totalDiscount > 0) {
      doc.text("Total Discount:", 20, y);
      doc.text(
        `-Rs. ${totalDiscount.toLocaleString()}`,
        pageWidth - 40,
        y,
        { align: "right" }
      );
      y += 8;
    }

    // Add loyalty offer discount to receipt
    if (offerDiscountAmount > 0 && appliedOffer) {
      doc.text(`Loyalty Offer (${appliedOffer.title}) Discount:`, 20, y);
      doc.text(
        `-Rs. ${offerDiscountAmount.toLocaleString()}`,
        pageWidth - 40,
        y,
        { align: "right" }
      );
      y += 8;
    }

    doc.text("Delivery Fee:", 20, y);
    doc.text(`Rs. ${deliveryFee}`, pageWidth - 40, y, { align: "right" });
    y += 8;

    doc.text("Total:", 20, y);
    doc.text(`Rs. ${total.toLocaleString()}`, pageWidth - 40, y, {
      align: "right",
    });

    // Add loyalty info to receipt
    y += 12;
    doc.setFontSize(10);
    doc.setTextColor(100);
    if (appliedOffer) {
      doc.text(`Applied Offer: ${appliedOffer.title} (${appliedOffer.discount}% off)`, 20, y);
      y += 5;
    }
    doc.text(`Loyalty Points: ${availablePoints} points`, 20, y);

    // ---------- Footer ----------
    y += 20;
    doc.setFont("helvetica", "italic");
    doc.setFontSize(10);
    doc.text("Thank you for your purchase!", pageWidth / 2, y, {
      align: "center",
    });

    // ---------- Save PDF ----------
    doc.save(`Receipt_${orderId}.pdf`);
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    setErrorMsg(null);

    try {
      // Build payload for the API
      const orderData = {
        items: items.map(item => ({
          product: item.id,
          name: item.name,
          sku: item.sku || '',
          image: item.image || '',
          category: item.category || '',
          price: item.price,
          quantity: item.quantity,
          totalPrice: item.price * item.quantity
        })),
        shippingInfo,
        billingInfo: shippingInfo,
        paymentMethod: paymentMethod === 'card' ? 'card' : 'cash',
        notes: paymentMethod === 'card' ? `Card ending in ${cardInfo.cardNumber.slice(-4)}` : 'Cash on delivery',
        isGift: false,
        giftMessage: '',
        totalPrice: total,
        appliedLoyaltyOffer: appliedOffer ? { id: appliedOffer._id, title: appliedOffer.title, discountPercent: appliedOffer.discount } : null,
        loyaltyPointsUsed: 0,
        loyaltyPointsBalance: availablePoints,
        subtotal: subtotal,
        deliveryFee: deliveryFee
      };

      const response = await apiClient.createOrder(orderData);

      const orderId = `GH${Date.now().toString().slice(-6)}`;

      // Toast + Receipt + Redirect
      toast.success('Order placed successfully! Receipt downloading...');
      generateReceipt(orderId);

      setOrderComplete(true);
      clearCart();
      // Keep points unchanged (points are calculated from attendance)
      setTimeout(() => navigate('/myorders'), 5000);
    } catch (err: any) {
      const apiMsg = err?.message || 'Failed to place order.';
      setErrorMsg(apiMsg);
      toast.error(apiMsg);
    } finally {
      setIsProcessing(false);
    }
  };

  if (orderComplete) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white rounded-xl shadow-lg p-8 text-center max-w-md mx-4">
          <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Order Successful!</h2>
          <p className="text-gray-600 mb-4">
            Your order has been placed successfully. You'll receive a confirmation email shortly.
          </p>
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <p className="text-sm text-gray-600">Order ID: #GH{Date.now().toString().slice(-6)}</p>
            <p className="text-sm text-gray-600">Total: Rs. {total.toLocaleString()}</p>
            <p className="text-sm text-green-600 font-semibold mt-1">
              Loyalty Points: {availablePoints} pts
            </p>
          </div>
          <div className="animate-pulse text-sm text-gray-500">
            Redirecting to dashboard...
          </div>
        </div>
        <ToastContainer position="top-right" autoClose={3000} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Checkout</h1>
          <p className="text-gray-600">Complete your purchase securely</p>
        </div>

        {errorMsg && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-red-700">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handlePlaceOrder}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Checkout Form */}
            <div className="lg:col-span-2 space-y-6">
              {/* Shipping Information */}
              <div className="bg-white rounded-xl shadow-md p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <Truck className="h-5 w-5 mr-2 text-blue-600" />
                  Shipping Information
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                    <input
                      type="text"
                      value={shippingInfo.fullName}
                      onChange={(e) => setShippingInfo({ ...shippingInfo, fullName: e.target.value })}
                      required
                      className="block w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
                    <input
                      type="email"
                      value={shippingInfo.email}
                      onChange={(e) => setShippingInfo({ ...shippingInfo, email: e.target.value })}
                      required
                      className="block w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
                    <input
                      type="tel"
                      value={shippingInfo.phone}
                      onChange={(e) => setShippingInfo({ ...shippingInfo, phone: e.target.value })}
                      required
                      className="block w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">City</label>
                    <input
                      type="text"
                      value={shippingInfo.city}
                      onChange={(e) => setShippingInfo({ ...shippingInfo, city: e.target.value })}
                      required
                      className="block w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
                    <textarea
                      value={shippingInfo.address}
                      onChange={(e) => setShippingInfo({ ...shippingInfo, address: e.target.value })}
                      required
                      rows={3}
                      className="block w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Postal Code</label>
                    <input
                      type="text"
                      value={shippingInfo.postalCode}
                      onChange={(e) => setShippingInfo({ ...shippingInfo, postalCode: e.target.value })}
                      required
                      className="block w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>
              </div>

              {/* Payment Method */}
              <div className="bg-white rounded-xl shadow-md p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <CreditCard className="h-5 w-5 mr-2 text-green-600" />
                  Payment Method
                </h3>

                <div className="space-y-4 mb-6">
                  <div className="flex items-center space-x-3">
                    <input
                      type="radio"
                      id="card"
                      name="payment"
                      value="card"
                      checked={paymentMethod === 'card'}
                      onChange={(e) => setPaymentMethod(e.target.value as 'card')}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500"
                    />
                    <label htmlFor="card" className="flex-1 flex items-center justify-between">
                      <span className="font-medium">Credit/Debit Card</span>
                      <div className="flex space-x-1">
                        <div className="w-8 h-5 bg-blue-600 rounded text-white text-xs flex items-center justify-center">VISA</div>
                        <div className="w-8 h-5 bg-red-600 rounded text-white text-xs flex items-center justify-center">MC</div>
                      </div>
                    </label>
                  </div>

                  <div className="flex items-center space-x-3">
                    <input
                      type="radio"
                      id="cash"
                      name="payment"
                      value="cash"
                      checked={paymentMethod === 'cash'}
                      onChange={(e) => setPaymentMethod(e.target.value as 'cash')}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500"
                    />
                    <label htmlFor="cash" className="flex-1">
                      <span className="font-medium">Cash on Delivery</span>
                      <p className="text-sm text-gray-500">Pay when you receive your order</p>
                    </label>
                  </div>
                </div>

                {paymentMethod === 'card' && (
                  <div className="space-y-4 p-4 bg-gray-50 rounded-lg">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Cardholder Name</label>
                      <input
                        type="text"
                        value={cardInfo.cardholderName}
                        onChange={(e) => setCardInfo({ ...cardInfo, cardholderName: e.target.value })}
                        required
                        className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Name on card"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Card Number</label>
                      <input
                        type="text"
                        value={cardInfo.cardNumber}
                        onChange={(e) => setCardInfo({ ...cardInfo, cardNumber: e.target.value })}
                        required
                        className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="1234 5678 9012 3456"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Expiry Date</label>
                        <input
                          type="text"
                          value={cardInfo.expiryDate}
                          onChange={(e) => setCardInfo({ ...cardInfo, expiryDate: e.target.value })}
                          required
                          className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="MM/YY"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">CVV</label>
                        <input
                          type="text"
                          value={cardInfo.cvv}
                          onChange={(e) => setCardInfo({ ...cardInfo, cvv: e.target.value })}
                          required
                          className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="123"
                        />
                      </div>
                    </div>
                  </div>
                )}

                <div className="mt-4 flex items-center text-sm text-gray-500">
                  <Lock className="h-4 w-4 mr-2" />
                  Your payment information is secure and encrypted
                </div>
              </div>
            </div>

            {/* Order Summary Sidebar */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Order Summary</h3>

              {/* Loyalty Points & Offers Section */}
              <div className="mb-4 p-4 bg-gradient-to-r from-yellow-400 to-yellow-500 rounded-lg text-white">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold flex items-center">
                    <Award className="h-4 w-4 mr-2" />
                    Loyalty Points
                  </span>
                  <span className="font-bold text-lg">{availablePoints.toLocaleString()}</span>
                </div>
                
                <div className="flex items-center justify-between text-yellow-100 text-sm mb-2">
                  <span className="flex items-center">
                    <Calendar className="h-3 w-3 mr-1" />
                    Gym Visits:
                  </span>
                  <span className="font-semibold">{attendanceCount} visits</span>
                </div>

                <div className="text-yellow-100 text-xs mb-3">
                  <p className="flex justify-between">
                    <span>Points from attendance:</span>
                    <span>{attendanceCount} × 10 = {loyaltyPoints} pts</span>
                  </p>
                </div>

                {/* Eligible loyalty offers */}
                <div className="mt-3">
                  {eligibleOffers.length > 0 ? (
                    <>
                      <div className="text-xs text-yellow-100 mb-2">Apply Loyalty Offer</div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {eligibleOffers.map(o => {
                          const isSelected = selectedOfferId === o._id;
                          return (
                            <button
                              key={o._id}
                              type="button"
                              onClick={() => setSelectedOfferId(isSelected ? null : o._id)}
                              className={`text-left rounded-lg px-3 py-2 transition-all border ${isSelected ? 'bg-white text-yellow-800 border-yellow-200 shadow' : 'bg-white/15 text-white border-white/20 hover:bg-white/20'}`}
                            >
                              <div className="flex items-center justify-between">
                                <span className="font-semibold text-sm">{o.title}</span>
                                <span className={`text-xs rounded px-2 py-0.5 font-semibold ${isSelected ? 'bg-yellow-600 text-white' : 'bg-white text-yellow-700'}`}>{o.discount}% OFF</span>
                              </div>
                              <div className={`text-[11px] mt-1 ${isSelected ? 'text-yellow-700' : 'text-yellow-100/90'}`}>Requires {o.requiredPoints} pts</div>
                              {isSelected && <div className="mt-2 text-[11px] text-yellow-800">Selected</div>}
                            </button>
                          );
                        })}
                      </div>
                      <div className="mt-2 text-[11px] text-yellow-100/90">
                        {nextOffer ? (
                          <>Earn {pointsToNext} more pts to unlock <span className="font-semibold">{nextOffer.title}</span> ({nextOffer.discount}% off).</>
                        ) : (
                          <>You have unlocked all available offers.</>
                        )}
                      </div>
                    </>
                  ) : (
                    <div className="text-xs text-yellow-100">
                      No eligible loyalty offers yet.{nextOffer ? ` Earn ${pointsToNext} more pts to unlock ${nextOffer.title}.` : ''}
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-3 mb-6">
                {items.map((item) => (
                  <div key={item.id} className="flex items-center space-x-3">
                    <img src={item.image} alt={item.name} className="w-12 h-12 object-cover rounded" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{item.name}</p>
                      <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                    </div>
                    <div className="mt-1">
                      {item.finalPrice < item.price ? (
                        <>
                          <p className="text-sm text-gray-500 line-through">
                            Rs. {(item.price * item.quantity).toLocaleString()}
                          </p>
                          <p className="text-lg font-bold text-blue-600">
                            Rs. {(item.finalPrice * item.quantity).toLocaleString()}
                          </p>
                        </>
                      ) : (
                        <p className="text-lg font-bold text-blue-600">
                          Rs. {(item.price * item.quantity).toLocaleString()}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-2 mb-6 border-t pt-4">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal:</span>
                  <span>Rs. {subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Delivery:</span>
                  <span>{deliveryFee === 0 ? 'FREE' : `Rs. ${deliveryFee.toLocaleString()}`}</span>
                </div>
                
                {/* Loyalty Offer Discount */}
                {appliedOffer && offerDiscountAmount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span className="flex items-center">
                      <Award className="h-3 w-3 mr-1" />
                      Loyalty Offer ({appliedOffer.title}) {appliedOffer.discount}%:
                    </span>
                    <span>- Rs. {offerDiscountAmount.toLocaleString()}</span>
                  </div>
                )}

                <div className="flex justify-between font-bold text-lg border-t pt-2">
                  <span>Total:</span>
                  <span className="text-blue-600">Rs. {total.toLocaleString()}</span>
                </div>

                {/* Offer info */}
                {appliedOffer && (
                  <div className="flex justify-between text-sm text-green-600 bg-green-50 p-2 rounded mt-2">
                    <span>Applied Offer:</span>
                    <span className="font-semibold">{appliedOffer.title} ({appliedOffer.discount}% off)</span>
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={isProcessing}
                className="w-full bg-green-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              >
                {isProcessing ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Processing...
                  </>
                ) : (
                  <>
                    <Lock className="h-4 w-4 mr-2" />
                    Place Order - Rs. {total.toLocaleString()}
                  </>
                )}
              </button>

              <p className="text-xs text-gray-500 text-center mt-4">
                By placing this order, you agree to our Terms & Conditions
              </p>
            </div>
          </div>
        </form>
      </div>
      <ToastContainer position="top-right" autoClose={3000} />
    </div>
  );
};

export default CheckoutPage;