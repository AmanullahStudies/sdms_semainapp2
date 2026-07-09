import Link from "next/link";

export default function Invoices() {
  const invoices = [
    { id: 1, customer: "Acme Corp", amount: "$1,200", date: "2026-05-15", status: "Paid" },
    { id: 2, customer: "Tech Solutions", amount: "$2,500", date: "2026-05-14", status: "Pending" },
    { id: 3, customer: "Global Traders", amount: "$3,100", date: "2026-05-13", status: "Pending" },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      
      <div className="px-6 py-8">
        <h1 className="text-3xl font-bold mb-8">Invoices</h1>
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-100 border-b">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold">ID</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Customer</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Amount</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Date</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Status</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Action</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv) => (
                <tr key={inv.id} className="border-b hover:bg-gray-50">
                  <td className="px-6 py-4">#{inv.id}</td>
                  <td className="px-6 py-4">{inv.customer}</td>
                  <td className="px-6 py-4">{inv.amount}</td>
                  <td className="px-6 py-4">{inv.date}</td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded text-sm font-medium ${
                      inv.status === "Paid" ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"
                    }`}>
                      {inv.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <Link href={`/invoices/${inv.id}`} className="text-blue-600 hover:text-blue-800">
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
  );
}
