import { getServerSession } from "next-auth/next";
import { redirect } from "next/navigation";

import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { SignOutButton } from "../components/Buttons";
import RevenueManager from "../components/RevenueManager";
import Link from "next/link";

export default async function DetailsPage() {
  const session = await getServerSession(authOptions);

  if (!session || (session.user as any)?.role !== "ADMIN") {
    redirect("/login");
  }

  const accessToken = (session as any).accessToken ?? "";

  return (
    <div className="container mx-auto py-10">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold">Quản lý Dữ liệu Doanh thu</h1>
          <p className="text-gray-500">
            Chào mừng Admin: {session.user?.email}
          </p>
          <button className="mt-2 text-blue-500 underline">
            <Link href="/">Về trang chủ</Link>
          </button>
        </div>
        <SignOutButton />
      </div>
      <RevenueManager accessToken={accessToken} />
    </div>
  );
}
