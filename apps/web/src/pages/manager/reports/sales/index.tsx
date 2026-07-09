
export default function SalesReports() {
  const salesData = [
    { month: "January", sales: "$12,500", orders: 45, customers: 28 },
    { month: "February", sales: "$15,200", orders: 52, customers: 35 },
    { month: "March", sales: "$18,900", orders: 61, customers: 42 },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      
      <div className="px-4 sm:px-6 py-6 sm:py-8">
        <h1 className="text-2xl sm:text-3xl font-bold mb-6 sm:mb-8">Sales Reports</h1>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <p className="text-gray-600 text-sm">Total Sales</p>
            <p className="text-3xl font-bold">$46,600</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <p className="text-gray-600 text-sm">Total Orders</p>
            <p className="text-3xl font-bold">158</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <p className="text-gray-600 text-sm">Total Customers</p>
            <p className="text-3xl font-bold">105</p>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-100 border-b">
                <tr>
                  <th className="px-4 sm:px-6 py-3 text-left text-sm font-semibold whitespace-nowrap">Month</th>
                  <th className="px-4 sm:px-6 py-3 text-left text-sm font-semibold whitespace-nowrap">Sales</th>
                  <th className="px-4 sm:px-6 py-3 text-left text-sm font-semibold whitespace-nowrap">Orders</th>
                  <th className="px-4 sm:px-6 py-3 text-left text-sm font-semibold whitespace-nowrap">Customers</th>
                </tr>
              </thead>
              <tbody>
                {salesData.map((data) => (
                  <tr key={data.month} className="border-b hover:bg-gray-50">
                    <td className="px-4 sm:px-6 py-4 whitespace-nowrap">{data.month}</td>
                    <td className="px-4 sm:px-6 py-4 whitespace-nowrap">{data.sales}</td>
                    <td className="px-4 sm:px-6 py-4 whitespace-nowrap">{data.orders}</td>
                    <td className="px-4 sm:px-6 py-4 whitespace-nowrap">{data.customers}</td>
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
