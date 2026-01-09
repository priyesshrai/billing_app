"use client";
import { Customer } from "@/types/login";
import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import Label from "./ui/label";
import Input from "./ui/input";
import { IndianRupee, LocateIcon, Phone, User } from "lucide-react";
import Spinner from "./ui/spinner";
import { useMutation } from "@tanstack/react-query";
import axios, { AxiosError } from "axios";
import toast from "react-hot-toast";

const MealPreference = [
  {
    label: "LUNCH_ONLY",
    value: "LUNCH_ONLY",
  },
  {
    label: "DINNER_ONLY",
    value: "DINNER_ONLY",
  },
  {
    label: "BOTH",
    value: "BOTH",
  },
];
export default function AddCustomer() {
  const [customer, setCustomer] = useState<Customer>({
    name: "",
    phone: "",
    location: "",
    mealType: "",
    rate: 80,
  });
  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setCustomer((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const createAccountMutation = useMutation({
    mutationFn: async () => {
      const response = await axios.post(
        "/api/v1/auth/customer",
        { customer },
        {
          withCredentials: true,
        }
      );
      return response.data;
    },

    onError: (err: AxiosError<any>) => {
      toast.error(err.response?.data?.error);
    },

    onSuccess: (val) => {
      toast.success(val?.message);
      setCustomer({
        name: "",
        phone: "",
        location: "",
        mealType: "",
        rate: 80,
      });
    },
  });

  let { mutate, isPending, error, isError, reset } = createAccountMutation;

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    mutate();
  }
  useEffect(() => {
    if (!isError) return;

    const timer = setTimeout(() => {
      reset();
    }, 6000);

    return () => clearTimeout(timer);
  }, [isError, reset]);

  return (
    <form
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
      onSubmit={handleSubmit}
    >
      <div className="flex flex-col gap-1.5 mb-3">
        <Label htmlFor="name" className="cursor-pointer">
          Customer Name
        </Label>
        <Input
          type="text"
          value={customer.name}
          id="name"
          name="name"
          placeholder="Enter Name"
          leftIcon={<User size={18} />}
          onChange={handleChange}
        />
      </div>
      <div className="flex flex-col gap-1.5 mb-3">
        <Label htmlFor="phone" className="cursor-pointer">
          Customer Phone/Mobile No.
        </Label>
        <Input
          type="text"
          value={customer.phone}
          id="phone"
          name="phone"
          placeholder="Enter Contact No."
          leftIcon={<Phone size={18} />}
          onChange={handleChange}
        />
      </div>
      <div className="flex flex-col gap-1.5 mb-3">
        <Label htmlFor="location" className="cursor-pointer">
          Customer Location
        </Label>
        <Input
          type="text"
          value={customer.location}
          id="location"
          name="location"
          placeholder="Enter Address"
          leftIcon={<LocateIcon size={18} />}
          onChange={handleChange}
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="meal" className="cursor-pointer">
          Customer Meal Preferance
        </Label>
        <select
          id="meal"
          name="mealType"
          value={customer.mealType}
          onChange={handleChange}
          className="border-gray-300 focus:ring-2 focus:ring-zinc-400 focus:border-zinc-400 text-slate-500 w-full min-w-0 rounded-md border bg-transparent px-3 py-2 text-base shadow-xs transition-[color,box-shadow] outline-none md:text-sm"
        >
          <option value="">Select meal type</option>
          {MealPreference.map((meal) => (
            <option key={meal.label} value={meal.value}>
              {meal.label}
            </option>
          ))}
        </select>
      </div>
      <div className="flex flex-col gap-1.5 mb-3">
        <Label htmlFor="rate" className="cursor-pointer">
          Meal rate
        </Label>
        <Input
          type="text"
          value={customer.rate}
          id="rate"
          name="rate"
          placeholder="Meal rate"
          leftIcon={<IndianRupee size={18} />}
          onChange={(e) =>
            setCustomer((prev) => ({ ...prev, rate: Number(e.target.value) }))
          }
        />
      </div>
      <button
        className="h-max my-auto text-base  bg-zinc-900 py-2.5 text-white rounded-md font-medium flex items-center justify-center cursor-pointer transition-colors duration-200 ease-in hover:bg-zinc-800 disabled:cursor-not-allowed"
        disabled={isPending}
      >
        {isPending ? <Spinner color="white" /> : "Add Customer"}
      </button>
      {isError && (
        <span className="text-sm text-red-500 italic lg:col-span-3 md:col-span-2 col-span-1">
          {error?.response?.data?.error}
        </span>
      )}
    </form>
  );
}
