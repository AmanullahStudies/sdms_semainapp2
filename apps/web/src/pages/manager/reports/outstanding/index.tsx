
export default function OutstandingReports() {
  const outstandingData = [
    { customer: "Tech Solutions", amount: "$2,500", invoiceDate: "2026-05-14", daysOverdue: 2 },
    { customer: "Global Traders", amount: "$3,100", invoiceDate: "2026-05-13", daysOverdue: 3 },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      
      <div className="px-4 sm:px-6 py-6 sm:py-8">
        <h1 className="text-2xl sm:text-3xl font-bold mb-6 sm:mb-8">Outstanding Reports</h1>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <p className="text-gray-600 text-sm">Total Outstanding</p>
            <p className="text-3xl font-bold text-red-600">$5,600</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <p className="text-gray-600 text-sm">Overdue Invoices</p>
            <p className="text-3xl font-bold">2</p>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-100 border-b">
                <tr>
                  <th className="px-4 sm:px-6 py-3 text-left text-sm font-semibold whitespace-nowrap">Customer</th>
                  <th className="px-4 sm:px-6 py-3 text-left text-sm font-semibold whitespace-nowrap">Amount</th>
                  <th className="px-4 sm:px-6 py-3 text-left text-sm font-semibold whitespace-nowrap">Invoice Date</th>
                  <th className="px-4 sm:px-6 py-3 text-left text-sm font-semibold whitespace-nowrap">Days Overdue</th>
                </tr>
              </thead>
              <tbody>
                {outstandingData.map((data) => (
                  <tr key={data.customer} className="border-b hover:bg-gray-50">
                    <td className="px-4 sm:px-6 py-4 whitespace-nowrap">{data.customer}</td>
                    <td className="px-4 sm:px-6 py-4 text-red-600 font-semibold whitespace-nowrap">{data.amount}</td>
                    <td className="px-4 sm:px-6 py-4 whitespace-nowrap">{data.invoiceDate}</td>
                    <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                      <span className="bg-red-100 text-red-800 px-3 py-1 rounded text-sm font-medium">
                        {data.daysOverdue} days
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
