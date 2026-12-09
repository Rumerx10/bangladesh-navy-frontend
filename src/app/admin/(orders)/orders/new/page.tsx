import { Metadata } from "next";
import CreateCustomerOrder from "@/src/components/admin/orders/Form/CreateCustomerOrder";
import AdminBackButton from "@/src/components/shared/AdminBackButton/AdminBackButton";

export const metadata: Metadata = {
  title: "New Order",
  description: "Place an order for a customer who phoned or walked in.",
};

const NewOrderPage = () => {
  return (
    <div>
      <div className="mb-6">
        <AdminBackButton
          title="New Order"
          desc="Place an order for a customer who phoned or walked in"
        />
      </div>
      <CreateCustomerOrder />
    </div>
  );
};

export default NewOrderPage;
