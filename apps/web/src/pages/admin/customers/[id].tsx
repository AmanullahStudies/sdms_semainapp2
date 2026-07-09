import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { withRoleGuard, getAuthHeader } from "@/core/lib/auth";
import CustomerForm from "@/core/components/customers/CustomerForm";
import Link from "next/link";

function AdminCustomerDetail() {
  const router = useRouter();
  const { id } = router.query;
  const [customer, setCustomer] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    fetch(`/api/customers/${id}`, { headers: getAuthHeader() })
      .then(r => r.json())
      .then(data => {
        if (data.success) setCustomer(data.data);
        setLoading(false);
      });
  }, [id]);

  if (loading) return <div className="p-6 text-gray-500">Loading customer data...</div>;
  if (!customer) return <div className="p-6 text-red-500">Customer not found.</div>;

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-2xl mx-auto">
        <Link href="/admin/customers" className="text-blue-600 mb-4 sm:mb-6 inline-block hover:underline text-sm">
          &larr; Back to Customers
        </Link>
        
        <h1 className="text-2xl sm:text-3xl font-bold mb-6">Edit Customer: {customer.name}</h1>
        <div className="bg-white p-4 sm:p-6 rounded-xl shadow-sm border border-gray-100">
          <CustomerForm initialData={customer} onSuccess={() => router.push("/admin/customers")} />
        </div>
      </div>
    </div>
  );
}

export default withRoleGuard(AdminCustomerDetail, ["ADMIN", "MANAGER"]);