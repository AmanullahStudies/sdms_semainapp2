import Link from "next/link";

export default function ManagerInvoices() {
  const invoices = [
    { id: 1, customer: "Acme Corp", amount: "$1,200", date: "2026-05-15", status: "Paid" },
    { id: 2, customer: "Tech Solutions", amount: "$2,500", date: "2026-05-14", status: "Pending" },
    { id: 3, customer: "Global Traders", amount: "$3,100", date: "2026-05-13", status: "Pending" },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      
      <div className="px-4 sm:px-6 py-6 sm:py-8">
        <h1 className="text-2xl sm:text-3xl font-bold mb-8">Manager - Invoices</h1>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <p className="text-gray-600 text-sm">Total Invoices</p>
            <p className="text-3xl font-bold">$6,800</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <p className="text-gray-600 text-sm">Paid</p>
            <p className="text-3xl font-bold text-green-600">$1,200</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <p className="text-gray-600 text-sm">Pending</p>
            <p className="text-3xl font-bold text-yellow-600">$5,600</p>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-100 border-b">
                <tr>
                  <th className="px-4 sm:px-6 py-3 text-left text-sm font-semibold whitespace-nowrap">ID</th>
                  <th className="px-4 sm:px-6 py-3 text-left text-sm font-semibold whitespace-nowrap">Customer</th>
                  <th className="px-4 sm:px-6 py-3 text-left text-sm font-semibold whitespace-nowrap">Amount</th>
                  <th className="px-4 sm:px-6 py-3 text-left text-sm font-semibold whitespace-nowrap">Date</th>
                  <th className="px-4 sm:px-6 py-3 text-left text-sm font-semibold whitespace-nowrap">Status</th>
                  <th className="px-4 sm:px-6 py-3 text-left text-sm font-semibold whitespace-nowrap">Action</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((inv) => (
                  <tr key={inv.id} className="border-b hover:bg-gray-50">
                    <td className="px-4 sm:px-6 py-4 whitespace-nowrap">#{inv.id}</td>
                    <td className="px-4 sm:px-6 py-4 whitespace-nowrap">{inv.customer}</td>
                    <td className="px-4 sm:px-6 py-4 whitespace-nowrap">{inv.amount}</td>
                    <td className="px-4 sm:px-6 py-4 whitespace-nowrap">{inv.date}</td>
                    <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                      <span className={`px-3 py-1 rounded text-sm font-medium ${
                        inv.status === "Paid" ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"
                      }`}>
                        {inv.status}
                      </span>
                    </td>
                    <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                      <Link href={`/manager/invoices/${inv.id}`} className="text-blue-600 hover:text-blue-800">
                        View
                      </Link>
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
