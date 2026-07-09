import { withRoleGuard } from "@/core/lib/auth";

function PurchaseFromSupplier() {
  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <h1 className="text-2xl font-bold text-gray-800">Purchase from Supplier</h1>
      <p className="text-gray-500 mt-2">This is the Purchase from Supplier page. Inbound stock purchase entry will be available here.</p>
    </div>
  );
}

export default withRoleGuard(PurchaseFromSupplier, ["ADMIN", "MANAGER"]);
