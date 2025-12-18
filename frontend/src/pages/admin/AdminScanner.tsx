import React, { useEffect, useState } from 'react';
import { Html5QrcodeScanner } from "html5-qrcode";
import { ToastContainer, toast } from 'react-toastify';
import { QrCode, Download } from "lucide-react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from 'recharts';

// Type for customer record
interface CustomerRecord {
    memberId: string;
    scanTime: string;
}

interface ChartDataItem {
    date: string;
    count: number;
}

interface DailyAttendance {
    date: string;
    records: CustomerRecord[];
    total: number;
}

const AdminScanner: React.FC = () => {
    const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
    const [customerRecords, setCustomerRecords] = useState<CustomerRecord[]>([]);
    const [scanResults, setScanResults] = useState<Set<string>>(new Set());
    const [chartData, setChartData] = useState<ChartDataItem[]>([]);
    const [scanning, setScanning] = useState<boolean>(true);
    const [overallReportData, setOverallReportData] = useState<DailyAttendance[]>([]);
    const [isGeneratingOverallReport, setIsGeneratingOverallReport] = useState<boolean>(false);

    // Fetch customer records
    const fetchCustomerRecords = async () => {
        try {
            const response = await fetch(`http://localhost:5000/api/attendance/records/${selectedDate}`);
            const data: CustomerRecord[] = await response.json();
            if (response.ok) {
                setCustomerRecords(data);
            } else {
                toast.error("Failed to fetch customer records");
            }
        } catch (error) {
            toast.error("Server error. Try again!");
        }
    };

    // Fetch chart data for last 30 days
    const fetchChartData = async () => {
        try {
            const days = 30;
            const chartTemp: ChartDataItem[] = [];

            for (let i = 0; i < days; i++) {
                const date = new Date();
                date.setDate(date.getDate() - i);
                const formattedDate = date.toISOString().split('T')[0];

                const res = await fetch(`http://localhost:5000/api/attendance/records/${formattedDate}`);
                const data: CustomerRecord[] = await res.json();

                chartTemp.push({
                    date: formattedDate,
                    count: res.ok ? data.length : 0,
                });
            }

            setChartData(chartTemp.reverse());
        } catch (error) {
            console.error("Error fetching chart data:", error);
        }
    };

    // Fetch overall attendance data for report
    const fetchOverallAttendanceData = async (days: number = 30) => {
        setIsGeneratingOverallReport(true);
        try {
            const overallData: DailyAttendance[] = [];

            for (let i = 0; i < days; i++) {
                const date = new Date();
                date.setDate(date.getDate() - i);
                const formattedDate = date.toISOString().split('T')[0];

                const res = await fetch(`http://localhost:5000/api/attendance/records/${formattedDate}`);
                const data: CustomerRecord[] = await res.json();

                overallData.push({
                    date: formattedDate,
                    records: res.ok ? data : [],
                    total: res.ok ? data.length : 0
                });
            }

            setOverallReportData(overallData.reverse());
            return overallData;
        } catch (error) {
            console.error("Error fetching overall attendance data:", error);
            toast.error("Failed to generate overall report");
            return [];
        } finally {
            setIsGeneratingOverallReport(false);
        }
    };

    useEffect(() => {
        fetchCustomerRecords();
        fetchChartData();
    }, [selectedDate]);

    useEffect(() => {
        let scanner: Html5QrcodeScanner | undefined;

        if (scanning) {
            scanner = new Html5QrcodeScanner('reader', {
                qrbox: { width: 300, height: 300 },
                fps: 5,
            });

            scanner.render(success, error);

            async function success(result: string) {
                const scanTime = new Date().toLocaleString();

                if (!scanResults.has(result)) {
                    scanResults.add(result);
                    setScanResults(new Set(scanResults));

                    try {
                        const response = await fetch('http://localhost:5000/api/attendance/mark', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ memberId: result }),
                        });

                        const data = await response.json();
                        if (response.ok) {
                            toast.success(`Customer marked for ${result}`, { position: "top-right", autoClose: 3000 });
                            const beepSound = new Audio('/beep.wav');
                            beepSound.play();
                        } else {
                            toast.error(data.message || "Error marking Customer");
                        }

                        fetchCustomerRecords();
                        fetchChartData();
                    } catch (error) {
                        toast.error("Server error. Try again!");
                    }
                }
            }

            function error(err: unknown) {
                if (typeof err === 'string' && err !== "NotFoundException: No MultiFormat Readers were able to detect the code.") {
                    console.warn(err);
                }
            }
        }

        return () => {
            if (scanner) {
                scanner.clear();
            }
        };
    }, [scanning, scanResults]);

    const toggleScanning = () => setScanning(!scanning);

    const downloadReport = () => {
        const doc = new jsPDF();
        const pageWidth = doc.internal.pageSize.getWidth();

        // Main Title
        doc.setFontSize(18);
        doc.text("GainsHub", pageWidth / 2, 15, { align: "center" });

        // Heading / Subtitle
        doc.setFontSize(14);
        doc.text(`Daily Attendance Report - ${selectedDate}`, pageWidth / 2, 25, { align: "center" });

        const tableColumn = ["No.", "Member Name", "Scan Time"];
        const tableRows = customerRecords.map((entry, index) => [
            index + 1,
            entry.memberId,
            new Date(entry.scanTime).toLocaleString()
        ]);

        autoTable(doc, { startY: 35, head: [tableColumn], body: tableRows });
        doc.save(`Attendance_Report_${selectedDate}.pdf`);
    };

    const downloadOverallReport = async () => {
        setIsGeneratingOverallReport(true);
        try {
            const data = await fetchOverallAttendanceData(30);
            
            const doc = new jsPDF();
            const pageWidth = doc.internal.pageSize.getWidth();
            let currentY = 20;

            // Main Title
            doc.setFontSize(18);
            doc.text("GainsHub", pageWidth / 2, currentY, { align: "center" });
            currentY += 10;

            // Report Title
            doc.setFontSize(16);
            doc.text("Overall Attendance Report", pageWidth / 2, currentY, { align: "center" });
            currentY += 10;

            // Report Period
            doc.setFontSize(10);
            const startDate = data[0]?.date || selectedDate;
            const endDate = data[data.length - 1]?.date || selectedDate;
            doc.text(`Period: ${startDate} to ${endDate}`, pageWidth / 2, currentY, { align: "center" });
            currentY += 15;

            // Summary Statistics
            const totalAttendance = data.reduce((sum, day) => sum + day.total, 0);
            const averageDaily = (totalAttendance / data.length).toFixed(1);
            const maxAttendanceDay = data.reduce((max, day) => day.total > max.total ? day : max, data[0]);
            const daysWithAttendance = data.filter(day => day.total > 0).length;

            doc.setFontSize(12);
            doc.text(`Total Attendance: ${totalAttendance}`, 14, currentY);
            currentY += 6;
            doc.text(`Average Daily: ${averageDaily}`, 14, currentY);
            currentY += 6;
            doc.text(`Busiest Day: ${maxAttendanceDay?.date} (${maxAttendanceDay?.total} attendees)`, 14, currentY);
            currentY += 6;
            doc.text(`Days with Attendance: ${daysWithAttendance}/${data.length}`, 14, currentY);
            currentY += 15;

            // Daily Summary Table
            doc.setFontSize(14);
            doc.text("Daily Summary", 14, currentY);
            currentY += 8;

            const summaryColumns = ["Date", "Total Attendance"];
            const summaryRows = data.map(day => [
                day.date,
                day.total.toString()
            ]);

            autoTable(doc, {
                startY: currentY,
                head: [summaryColumns],
                body: summaryRows,
                styles: { fontSize: 10 },
                headStyles: { fillColor: [245, 158, 11] } // Yellow color
            });

            currentY = (doc as any).lastAutoTable.finalY + 15;

            // Detailed Records for each day
            data.forEach((day, dayIndex) => {
                if (day.records.length > 0) {
                    // Add new page if needed
                    if (currentY > 250) {
                        doc.addPage();
                        currentY = 20;
                    }

                    // Day header
                    doc.setFontSize(12);
                    doc.setTextColor(0, 0, 0);
                    doc.text(`Date: ${day.date} - Total: ${day.total} attendees`, 14, currentY);
                    currentY += 8;

                    // Detailed table for the day
                    const detailColumns = ["No.", "Member ID", "Scan Time"];
                    const detailRows = day.records.map((record, index) => [
                        (index + 1).toString(),
                        record.memberId,
                        new Date(record.scanTime).toLocaleString()
                    ]);

                    autoTable(doc, {
                        startY: currentY,
                        head: [detailColumns],
                        body: detailRows,
                        styles: { fontSize: 8 },
                        headStyles: { fillColor: [200, 200, 200] },
                        pageBreak: 'auto'
                    });

                    currentY = (doc as any).lastAutoTable.finalY + 10;
                }
            });

            // Save the PDF
            doc.save(`Overall_Attendance_Report_${startDate}_to_${endDate}.pdf`);
            toast.success("Overall report downloaded successfully!");

        } catch (error) {
            toast.error("Failed to generate overall report");
            console.error("Error generating overall report:", error);
        } finally {
            setIsGeneratingOverallReport(false);
        }
    };

    return (
        <div className="flex flex-col items-center p-4 min-h-screen">
            <div className="flex items-center justify-center mb-4 gap-4">
                <QrCode className="text-3xl text-blue-600 mr-2" />
                <h2 className="text-2xl md:text-3xl font-bold text-gray-800">Membership Card Scanner</h2>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-lg w-full max-w-2xl mb-8">
                <h2 className="text-2xl font-semibold mb-4 text-yellow-800 text-center">QR Code Scanner</h2>
                
                <div className="flex justify-center mb-4">
                    <button 
                        onClick={toggleScanning}
                        className={`px-4 py-2 rounded-lg font-semibold ${scanning ? 'bg-red-500 hover:bg-red-600' : 'bg-green-500 hover:bg-green-600'} text-white transition-colors`}
                    >
                        {scanning ? 'Stop Scanning' : 'Start Scanning'}
                    </button>
                </div>

                {scanning ? (
                    <div id="reader" className="mb-6 mx-auto w-80 h-80 border-4 border-yellow-400 shadow-lg rounded-lg overflow-hidden"></div>
                ) : (
                    <div className="mb-6 mx-auto w-80 h-80 border-4 border-yellow-400 border-dashed shadow-inner rounded-lg flex items-center justify-center bg-yellow-100">
                        <p className="text-yellow-700 text-center font-medium">Scanner paused<br />Click "Start Scanning" to resume</p>
                    </div>
                )}

                <div className="flex flex-col items-center mt-4">
                    <label htmlFor="date-select" className="text-yellow-700 font-medium mb-2">Select Date:</label>
                    <input
                        id="date-select"
                        type="date"
                        value={selectedDate}
                        onChange={(e) => setSelectedDate(e.target.value)}
                        className="mb-4 p-2 border border-yellow-300 rounded-lg shadow-sm bg-yellow-50 focus:outline-none focus:ring-2 focus:ring-yellow-400"
                    />
                </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-lg w-full max-w-3xl mb-8">
                <h3 className="text-xl font-semibold mb-4 text-yellow-800 text-center">Customer for {selectedDate}</h3>

                {customerRecords.length === 0 ? (
                    <p className="text-gray-500 text-center py-4">No customer records for this date.</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full border-collapse">
                            <thead>
                                <tr className="bg-yellow-100">
                                    <th className="border border-yellow-200 p-3 text-yellow-800">No.</th>
                                    <th className="border border-yellow-200 p-3 text-yellow-800">Ticket ID</th>
                                    <th className="border border-yellow-200 p-3 text-yellow-800">Date & Time</th>
                                </tr>
                            </thead>
                            <tbody>
                                {customerRecords.map((entry, index) => (
                                    <tr key={index} className={index % 2 === 0 ? 'bg-yellow-50' : 'bg-white'}>
                                        <td className="border border-yellow-200 p-3 text-center">{index + 1}</td>
                                        <td className="border border-yellow-200 p-3 text-center">{entry.memberId}</td>
                                        <td className="border border-yellow-200 p-3 text-center">{new Date(entry.scanTime).toLocaleString()}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                <div className="flex justify-center gap-4 mt-6">
                    <button
                        onClick={downloadReport}
                        className="px-6 py-3 bg-yellow-500 hover:bg-yellow-600 text-white font-semibold rounded-lg shadow-md transition-colors flex items-center"
                    >
                        <Download className="h-5 w-5 mr-2" />
                        Daily Report
                    </button>
                    
                    <button
                        onClick={downloadOverallReport}
                        disabled={isGeneratingOverallReport}
                        className={`px-6 py-3 font-semibold rounded-lg shadow-md transition-colors flex items-center ${
                            isGeneratingOverallReport 
                                ? 'bg-gray-400 cursor-not-allowed' 
                                : 'bg-blue-500 hover:bg-blue-600 text-white'
                        }`}
                    >
                        <Download className="h-5 w-5 mr-2" />
                        {isGeneratingOverallReport ? 'Generating...' : 'Overall Report'}
                    </button>
                </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-lg w-full max-w-4xl mb-8">
                <h3 className="text-xl font-semibold mb-6 text-yellow-800 text-center">Passenger Overview (Last 30 Days)</h3>
                <div className="w-full h-72">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#fde68a" />
                            <XAxis dataKey="date" stroke="#b45309" />
                            <YAxis allowDecimals={false} stroke="#b45309" />
                            <Tooltip 
                                contentStyle={{ backgroundColor: '#fef3c7', borderColor: '#f59e0b', borderRadius: '8px', color: '#78350f' }} 
                                itemStyle={{ color: '#78350f' }}
                            />
                            <Bar dataKey="count" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            <ToastContainer
                position="top-right"
                autoClose={3000}
                hideProgressBar={false}
                newestOnTop
                closeOnClick
                rtl={false}
                pauseOnFocusLoss
                draggable
                pauseOnHover
                toastStyle={{ backgroundColor: '#fef3c7', color: '#78350f' }}
            />
        </div>
    );
};

export default AdminScanner;