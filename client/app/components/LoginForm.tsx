"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";

export default function LoginForm() {
  const [email, setEmail] = useState("admin@example.com");
  const [password, setPassword] = useState("adminpassword");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null); // State để lưu thông báo lỗi
  const router = useRouter();

  // ĐÃ XÓA TẤT CẢ LOGIC PHỨC TẠP

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null); // Xóa lỗi cũ khi bắt đầu đăng nhập

    try {
      const result = await signIn("credentials", {
        redirect: false, // Luôn luôn là false để chúng ta tự xử lý chuyển hướng
        email,
        password,
      });

      if (result?.ok) {
        // ĐĂNG NHẬP THÀNH CÔNG -> ĐIỀU HƯỚNG ĐẾN /details
        router.replace("/details");
      } else {
        // ĐĂNG NHẬP THẤT BẠI
        setError("Email hoặc mật khẩu không đúng. Vui lòng thử lại.");
      }
    } catch (err) {
      console.error("Sign in error:", err);
      setError("Đã xảy ra lỗi không mong muốn. Vui lòng thử lại sau.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-100 p-4 dark:bg-gray-950">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold">
            Đăng nhập Quản trị
          </CardTitle>
          <CardDescription>
            Truy cập trang quản lý dữ liệu chi tiết.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLoading}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password">Mật khẩu</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
                required
              />
            </div>

            {/* HIỂN THỊ THÔNG BÁO LỖI NẾU CÓ */}
            {error && (
              <p className="text-sm text-red-600 text-center">{error}</p>
            )}

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isLoading ? "Đang xử lý..." : "Đăng nhập"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}
