import { useRouter } from "next/router";
import Link from "next/link";

export default function ManagerOrderDetail() {
  const router = useRouter();
  const { id } = router.query;

  return (
    <div className="min-h-screen bg-gray-50">
      
      <div className="px-4 sm:px-6 py-6 sm:py-8">
        <Link href="/manager/orders" className="text-blue-600 hover:text-blue-800 mb-6 inline-block">
          ← Back to Orders
        </Link>
        <div className="bg-white rounded-lg shadow p-4 sm:p-6 md:p-8">
          <h1 className="text-2xl sm:text-3xl font-bold mb-6">Order #{id}</h1>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8 mb-8">
            <div>
              <h3 className="text-lg font-semibold mb-4">Customer</h3>
              <p className="text-gray-700 mb-2"><strong>Name:</strong> Acme Corp</p>
              <p className="text-gray-700"><strong>Contact:</strong> contact@acme.com</p>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">Order Info</h3>
              <p className="text-gray-700 mb-2"><strong>Date:</strong> 2026-05-15</p>
              <p className="text-gray-700"><strong>Status:</strong> <span className="bg-green-100 text-green-800 px-2 py-1 rounded">Delivered</span></p>
            </div>
          </div>
          <div className="border-t pt-6">
            <h3 className="text-lg font-semibold mb-4">Items</h3>
            <div className="bg-gray-50 rounded p-4 mb-4">
              <p className="text-gray-700">3x Product Items - Total: $500</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
