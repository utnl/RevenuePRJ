import { Suspense } from "react";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";

import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import LoginForm from "../components/LoginForm";

// Component Fallback đơn giản để hiển thị trong khi chờ
function LoadingFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      Đang tải trang đăng nhập...
    </div>
  );
}

export default async function LoginPage() {
  const session = await getServerSession(authOptions);

  // Nếu đã đăng nhập, chuyển hướng từ server
  if (session) {
    redirect("/");
  }

  return (
    // Bọc LoginForm bằng Suspense
    <Suspense fallback={<LoadingFallback />}>
      <LoginForm />
    </Suspense>
  );
}
