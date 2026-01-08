"use client";
import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import { Eye, EyeOff, Mail } from "lucide-react";
import Link from "next/link";
import { useMutation } from "@tanstack/react-query";
import axios, { AxiosError } from "axios";
import { redirect } from "next/navigation";
import Input from "./ui/input";
import Spinner from "./ui/spinner";
import { Login } from "@/types/login";
import Label from "./ui/label";

interface LoginReturn {
  success: boolean;
  message: string;
}
export default function LoginForm() {
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [disableButton, setDisableButton] = useState<boolean>(true);
  const [formValue, setFormValue] = useState<Login>({
    email: "",
    password: "",
  });
  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target;
    setFormValue((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  }
  useEffect(() => {
    setDisableButton(!(formValue.email !== "" && formValue.password !== ""));
  }, [formValue]);

  const loginMutation = useMutation({
    mutationFn: async (payload: Login): Promise<LoginReturn> => {
      const response = await axios.post<LoginReturn>(
        "/api/v1/auth/login",
        payload,
        {
          withCredentials: true,
        }
      );
      return response.data;
    },
    onSuccess: () => {
      setFormValue({ email: "", password: "" });
    //   setTimeout(() => {
    //     redirect("/admin/dashboard");
    //   }, 800);
    },
  });
  const { mutate, isPending, isError, error, isSuccess } = loginMutation;

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    e.stopPropagation();
    mutate(formValue);
  }

  return (
    <form
      className="relative w-full flex flex-col gap-3"
      onSubmit={handleSubmit}
    >
      <div className="flex flex-col gap-1.5 mb-3">
        <Label htmlFor="email" className="cursor-pointer">
          Email
        </Label>
        <Input
          id="email"
          value={formValue.email}
          type="email"
          name="email"
          placeholder="Enter Email"
          leftIcon={<Mail size={18} />}
          onChange={handleChange}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="password" className="cursor-pointer">
          Password
        </Label>
        <Input
          id="password"
          value={formValue.password}
          type={showPassword ? "text" : "password"}
          name="password"
          placeholder="Enter Password"
          rightIcon={
            showPassword ? (
              <EyeOff size={18} onClick={() => setShowPassword(false)} />
            ) : (
              <Eye size={18} onClick={() => setShowPassword(true)} />
            )
          }
          onChange={handleChange}
        />
      </div>

      <Link href="/forget-password" className="ml-auto text-xs text-blue-400 ">
        Forget password?
      </Link>
      <button
        disabled={disableButton || isPending || isSuccess}
        role="button"
        className={`w-full flex items-center justify-center bg-zinc-800 py-2.5 text-white mt-3 rounded font-medium text-lg ${
          disableButton ? "cursor-not-allowed" : "cursor-pointer"
        } `}
      >
        {isPending ? <Spinner color="white" /> : "Login"}
      </button>
      {isError && (
        <p className="text-red-500 text-sm mt-1">
          {((error as AxiosError)?.response?.data as { error?: string })
            ?.error || (error as Error).message}
        </p>
      )}

      {isSuccess && (
        <p className="text-green-500 text-sm mt-1">Login successful!</p>
      )}
    </form>
  );
}
