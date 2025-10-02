"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import { Card } from "@/components/ui/card";

const API_URL = "http://localhost:5000/api/revenue";

interface RevenueEntry {
  _id: string;
  date: string;
  posRevenue: number;
  eatclubRevenue: number;
  labourCosts: number;
  covers: number;
}
interface RevenueManagerProps {
  accessToken: string;
}
const fetchRevenueEntries = async (
  accessToken: string
): Promise<RevenueEntry[]> => {
  const { data } = await axios.get(API_URL, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  return data;
};

const RevenueForm = ({
  entry,
  onSave,
  accessToken,
}: {
  entry?: RevenueEntry | null;
  onSave: () => void;
  accessToken: string;
}) => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    date: entry
      ? format(new Date(entry.date), "yyyy-MM-dd")
      : format(new Date(), "yyyy-MM-dd"),
    posRevenue: entry?.posRevenue ?? "",
    eatclubRevenue: entry?.eatclubRevenue ?? "",
    labourCosts: entry?.labourCosts ?? "",
    covers: entry?.covers ?? "",
  });

  type MutationPayload = {
    date: string;
    posRevenue: number;
    eatclubRevenue: number;
    labourCosts: number;
    covers: number;
  };

  const mutation = useMutation({
    mutationFn: (newData: MutationPayload) => {
      const config = { headers: { Authorization: `Bearer ${accessToken}` } };
      return entry
        ? axios.put(`${API_URL}/${entry._id}`, newData, config)
        : axios.post(API_URL, newData, config);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["revenueEntries"] });
      toast({ title: "Thành công!", description: "Đã lưu dữ liệu." });
      onSave();
    },
    onError: () => {
      toast({
        title: "Lỗi!",
        description: "Không thể lưu dữ liệu.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload: MutationPayload = {
      date: formData.date,
      posRevenue: parseFloat(String(formData.posRevenue)) || 0,
      eatclubRevenue: parseFloat(String(formData.eatclubRevenue)) || 0,
      labourCosts: parseFloat(String(formData.labourCosts)) || 0,
      covers: parseInt(String(formData.covers)) || 0,
    };
    mutation.mutate(payload);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <form onSubmit={handleSubmit} className="grid gap-4 py-4">
      <div className="grid grid-cols-4 items-center gap-4">
        <Label htmlFor="date" className="text-right">
          Ngày
        </Label>
        <Input
          id="date"
          type="date"
          name="date"
          value={formData.date}
          onChange={handleChange}
          className="col-span-3"
          required
        />
      </div>
      <div className="grid grid-cols-4 items-center gap-4">
        <Label htmlFor="posRevenue" className="text-right">
          POS Revenue
        </Label>
        <Input
          id="posRevenue"
          type="number"
          name="posRevenue"
          value={formData.posRevenue}
          onChange={handleChange}
          className="col-span-3"
          required
        />
      </div>
      <div className="grid grid-cols-4 items-center gap-4">
        <Label htmlFor="eatclubRevenue" className="text-right">
          Eatclub Revenue
        </Label>
        <Input
          id="eatclubRevenue"
          type="number"
          name="eatclubRevenue"
          value={formData.eatclubRevenue}
          onChange={handleChange}
          className="col-span-3"
          required
        />
      </div>
      <div className="grid grid-cols-4 items-center gap-4">
        <Label htmlFor="labourCosts" className="text-right">
          Labour Costs
        </Label>
        <Input
          id="labourCosts"
          type="number"
          name="labourCosts"
          value={formData.labourCosts}
          onChange={handleChange}
          className="col-span-3"
          required
        />
      </div>
      <div className="grid grid-cols-4 items-center gap-4">
        <Label htmlFor="covers" className="text-right">
          Total Covers
        </Label>
        <Input
          id="covers"
          type="number"
          name="covers"
          placeholder="Ví dụ: 870"
          value={formData.covers}
          onChange={handleChange}
          className="col-span-3"
          required
        />
      </div>
      <div className="flex justify-end mt-4">
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? "Đang lưu..." : "Lưu"}
        </Button>
      </div>
    </form>
  );
};

export default function RevenueManager({
  accessToken,
}: {
  accessToken: string;
}) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<RevenueEntry | null>(null);

  const {
    data: entries,
    isLoading,
    error,
  } = useQuery<RevenueEntry[]>({
    queryKey: ["revenueEntries"],
    queryFn: () => fetchRevenueEntries(accessToken),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) =>
      axios.delete(`${API_URL}/${id}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["revenueEntries"] });
      toast({ title: "Đã xóa!" });
    },
  });

  if (isLoading) return <div>Đang tải dữ liệu...</div>;
  if (error) return <div>Đã xảy ra lỗi khi tải dữ liệu.</div>;

  return (
    <div className="space-y-4">
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogTrigger asChild>
          <Button onClick={() => setEditingEntry(null)}>
            Thêm Dữ liệu Mới
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingEntry ? "Sửa Dữ liệu" : "Thêm Dữ liệu Mới"}
            </DialogTitle>
          </DialogHeader>
          <RevenueForm
            entry={editingEntry}
            onSave={() => setIsFormOpen(false)}
            accessToken={accessToken}
          />
        </DialogContent>
      </Dialog>
      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Ngày</TableHead>
              <TableHead>POS Revenue</TableHead>
              <TableHead>Eatclub Revenue</TableHead>
              <TableHead>Labour Costs</TableHead>
              <TableHead>Total Covers</TableHead>
              <TableHead>Hành động</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {entries?.map((entry) => (
              <TableRow key={entry._id}>
                <TableCell>
                  {format(new Date(entry.date), "dd/MM/yyyy")}
                </TableCell>
                <TableCell>${entry.posRevenue.toLocaleString()}</TableCell>
                <TableCell>${entry.eatclubRevenue.toLocaleString()}</TableCell>
                <TableCell>${entry.labourCosts.toLocaleString()}</TableCell>
                <TableCell>{entry.covers.toLocaleString()}</TableCell>
                <TableCell className="space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setEditingEntry(entry);
                      setIsFormOpen(true);
                    }}
                  >
                    Sửa
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => {
                      if (window.confirm("Bạn có chắc muốn xóa?")) {
                        deleteMutation.mutate(entry._id);
                      }
                    }}
                  >
                    Xóa
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
