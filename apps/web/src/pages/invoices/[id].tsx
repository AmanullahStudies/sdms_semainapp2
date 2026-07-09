import { useRouter } from "next/router";
import Link from "next/link";

export default function InvoiceDetail() {
  const router = useRouter();
  const { id } = router.query;

  return (
    <div className="min-h-screen bg-gray-50">
      
      <div className="px-6 py-8">
        <Link href="/invoices" className="text-blue-600 hover:text-blue-800 mb-6 inline-block">
          ← Back to Invoices
        </Link>
        <div className="bg-white rounded-lg shadow p-8">
          <h1 className="text-3xl font-bold mb-6">Invoice #{id}</h1>
          <div className="grid grid-cols-2 gap-8 mb-8">
            <div>
              <h3 className="text-lg font-semibold mb-4">Customer Details</h3>
              <p className="text-gray-700 mb-2"><strong>Name:</strong> Acme Corporation</p>
              <p className="text-gray-700 mb-2"><strong>Email:</strong> contact@acme.com</p>
              <p className="text-gray-700"><strong>Address:</strong> 123 Business Ave, City</p>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">Invoice Details</h3>
              <p className="text-gray-700 mb-2"><strong>Date:</strong> 2026-05-15</p>
              <p className="text-gray-700 mb-2"><strong>Due Date:</strong> 2026-06-15</p>
              <p className="text-gray-700"><strong>Status:</strong> <span className="bg-green-100 text-green-800 px-2 py-1 rounded">Paid</span></p>
            </div>
          </div>
          <div className="border-t pt-6">
            <h3 className="text-lg font-semibold mb-4">Line Items</h3>
            <div className="bg-gray-50 rounded p-4 mb-4">
              <p className="text-gray-700">Item 1 - Description: Product A - Amount: $1,200</p>
            </div>
            <div className="text-right">
              <p className="text-xl font-bold mb-4">Total: $1,200</p>
              <button className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700">
                Download PDF
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
