import { verifyUser } from "@/lib/verifyUser";
import ProfileDropdown from "./profile_dropdown";
import { cookies } from "next/headers";

export default async function Profile() {
  const cookie = await cookies();
  const token = cookie.get("app_token")?.value;
  const user = verifyUser(token ?? "");

  if (!user) {
    return <div className="w-10 h-10 rounded-full bg-gray-200" />;
  }
  return <ProfileDropdown user={user} />;
}


