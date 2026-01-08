import LeftSection from "@/components/left_section";
import LoginForm from "@/components/login_form";
import RightSection from "@/components/right_section";

export default function LoginPage() {
  return (
    <main className="w-full min-h-screen h-full grid grid-cols-1 md:grid-cols-2">
      <LeftSection title="Welcome Back" children={<LoginForm />} />
      <RightSection imageSrc="/images/login.svg"  />
    </main>
  );
}
