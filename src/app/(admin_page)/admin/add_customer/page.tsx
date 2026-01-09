import AddCustomer from "@/components/add_customer";
import Spinner from "@/components/ui/spinner";
import { Suspense } from "react";
import { Toaster } from "react-hot-toast";

export default function page() {
  return (
    <section className="relative w-full p-5">
      <div className="w-full relative bg-white p-5 rounded-2xl shadow">
        <h1 className="font-bold text-zinc-800 text-lg">Add New Customer</h1>
        <div className="relative mt-8">
          <Suspense fallback={<Spinner />}>
            <AddCustomer />
          </Suspense>
        </div>
      </div>
      <Toaster />
    </section>
  );
}
