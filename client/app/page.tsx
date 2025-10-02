"use client";

import { useState, useRef, useMemo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LabelList,
} from "recharts";
import {
  Download,
  TrendingUp,
  TrendingDown,
  Check,
  BarChart as BarChartIcon,
} from "lucide-react";
import html2canvas from "html2canvas-pro";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import {
  startOfWeek,
  endOfWeek,
  subWeeks,
  format,
  eachDayOfInterval,
} from "date-fns";

interface RevenueEntry {
  _id: string;
  date: string;
  posRevenue: number;
  eatclubRevenue: number;
  labourCosts: number;
  covers: number;
}

const fetchRevenueForWeek = async (
  startDate: Date,
  endDate: Date
): Promise<RevenueEntry[]> => {
  const { data } = await axios.get("http://localhost:5000/api/revenue", {
    params: {
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
    },
  });
  return data;
};

const CustomEventLabel = (props: any) => {
  const { x, y, width, index, eventData, data } = props;
  if (
    x === undefined ||
    y === undefined ||
    width === undefined ||
    index === undefined
  )
    return null;
  const currentDataPoint = data[index];
  if (!currentDataPoint) return null;
  const event = eventData.find((e: any) => e.day === currentDataPoint.day);
  if (!event) return null;

  const iconX = x + width / 2;
  const iconY = y - 20;
  const isPositive = event.type === "positive";
  const bgColor = isPositive ? "bg-green-100" : "bg-red-100";
  const iconColor = isPositive ? "text-green-600" : "text-red-600";
  return (
    <foreignObject
      x={iconX - 12}
      y={iconY - 12}
      width="24"
      height="24"
      style={{ overflow: "visible" }}
    >
      <div
        className={`w-6 h-6 rounded-full flex items-center justify-center ${bgColor}`}
      >
        {isPositive ? (
          <TrendingUp className={`w-4 h-4 ${iconColor}`} />
        ) : (
          <TrendingDown className={`w-4 h-4 ${iconColor}`} />
        )}
      </div>
    </foreignObject>
  );
};

export default function RevenueDashboard() {
  const [compare, setCompare] = useState(false);
  const pageRef = useRef<HTMLDivElement>(null);
  const headerButtonsRef = useRef<HTMLDivElement>(null);
  const detailsButtonRef = useRef<HTMLDivElement>(null);
  const [visibleData, setVisibleData] = useState({
    posRevenue: true,
    eatclubRevenue: true,
    labourCosts: true,
  });
  const queryClient = useQueryClient();
  const handleVisibilityChange = (dataKey: keyof typeof visibleData) => {
    setVisibleData((prev) => ({ ...prev, [dataKey]: !prev[dataKey] }));
  };

  const today = new Date();
  const startOfThisWeek = startOfWeek(today, { weekStartsOn: 1 });
  const endOfThisWeek = endOfWeek(today, { weekStartsOn: 1 });
  const startOfLastWeek = startOfWeek(subWeeks(today, 1), { weekStartsOn: 1 });
  const endOfLastWeek = endOfWeek(subWeeks(today, 1), { weekStartsOn: 1 });

  const { data: thisWeekApiData, isLoading: isLoadingThisWeek } = useQuery<
    RevenueEntry[]
  >({
    queryKey: ["revenueData", startOfThisWeek.toISOString()],
    queryFn: () => fetchRevenueForWeek(startOfThisWeek, endOfThisWeek),
  });

  const { data: lastWeekApiData, isLoading: isLoadingLastWeek } = useQuery<
    RevenueEntry[]
  >({
    queryKey: ["revenueData", startOfLastWeek.toISOString()],
    queryFn: () => fetchRevenueForWeek(startOfLastWeek, endOfLastWeek),
    enabled: compare,
  });

  const prefetchLastWeekData = async () => {
    await queryClient.prefetchQuery({
      queryKey: ["revenueData", startOfLastWeek.toISOString()],
      queryFn: () => fetchRevenueForWeek(startOfLastWeek, endOfLastWeek),
    });
  };

  const { chartData, totals, eventData } = useMemo(() => {
    const weekDays = eachDayOfInterval({
      start: startOfThisWeek,
      end: endOfThisWeek,
    });

    let daysWithRevenueThisWeek = 0;
    let daysWithRevenueLastWeek = 0;

    const processedChartData = weekDays.map((date) => {
      const dayKey = format(date, "yyyy-MM-dd");
      const thisWeekEntry = thisWeekApiData?.find(
        (d) => format(new Date(d.date), "yyyy-MM-dd") === dayKey
      );

      if (
        thisWeekEntry &&
        (thisWeekEntry.posRevenue > 0 || thisWeekEntry.eatclubRevenue > 0)
      ) {
        daysWithRevenueThisWeek++;
      }

      const lastWeekDate = subWeeks(date, 1);
      const lastWeekDayKey = format(lastWeekDate, "yyyy-MM-dd");
      const lastWeekEntry = lastWeekApiData?.find(
        (d) => format(new Date(d.date), "yyyy-MM-dd") === lastWeekDayKey
      );

      if (
        lastWeekEntry &&
        (lastWeekEntry.posRevenue > 0 || lastWeekEntry.eatclubRevenue > 0)
      ) {
        daysWithRevenueLastWeek++;
      }

      return {
        day: format(date, "E"),
        posRevenue: thisWeekEntry?.posRevenue ?? 0,
        eatclubRevenue: thisWeekEntry?.eatclubRevenue ?? 0,
        labourCosts: thisWeekEntry?.labourCosts ?? 0,
        prevPosRevenue: lastWeekEntry?.posRevenue ?? 0,
        prevEatclubRevenue: lastWeekEntry?.eatclubRevenue ?? 0,
        prevLabourCosts: lastWeekEntry?.labourCosts ?? 0,
        covers: thisWeekEntry?.covers ?? 0,
        prevCovers: lastWeekEntry?.covers ?? 0,
      };
    });

    const calculatedTotals = processedChartData.reduce(
      (acc, day) => {
        if (visibleData.posRevenue) acc.currentTotal += day.posRevenue;
        if (visibleData.eatclubRevenue) acc.currentTotal += day.eatclubRevenue;
        acc.currentCovers += day.covers;

        if (visibleData.posRevenue) acc.previousTotal += day.prevPosRevenue;
        if (visibleData.eatclubRevenue)
          acc.previousTotal += day.prevEatclubRevenue;
        acc.previousCovers += day.prevCovers;

        return acc;
      },
      { currentTotal: 0, previousTotal: 0, currentCovers: 0, previousCovers: 0 }
    );

    (calculatedTotals as any).daysWithRevenueThisWeek = daysWithRevenueThisWeek;
    (calculatedTotals as any).daysWithRevenueLastWeek = daysWithRevenueLastWeek;

    const currentAverageForEvents =
      calculatedTotals.currentTotal > 0
        ? calculatedTotals.currentTotal / daysWithRevenueThisWeek
        : 0;
    const calculatedEventData = processedChartData
      .map((day) => {
        const dailyTotal = day.posRevenue + day.eatclubRevenue;
        if (
          currentAverageForEvents > 0 &&
          dailyTotal > currentAverageForEvents * 1.3
        )
          return { day: day.day, type: "positive" };
        if (
          currentAverageForEvents > 0 &&
          dailyTotal < currentAverageForEvents * 0.7
        )
          return { day: day.day, type: "negative" };
        return null;
      })
      .filter(Boolean);

    return {
      chartData: processedChartData,
      totals: calculatedTotals,
      eventData: calculatedEventData,
    };
  }, [
    thisWeekApiData,
    lastWeekApiData,
    visibleData,
    startOfThisWeek,
    endOfThisWeek,
  ]);

  const exportToPNG = async () => {
    const pageElement = pageRef.current;
    const headerButtonsElement = headerButtonsRef.current;
    const detailsButtonElement = detailsButtonRef.current;
    if (!pageElement || !headerButtonsElement || !detailsButtonElement) {
      alert("Không tìm thấy nội dung trang để xuất ảnh.");
      return;
    }
    headerButtonsElement.style.visibility = "hidden";
    detailsButtonElement.style.visibility = "hidden";

    try {
      const canvas = await html2canvas(pageElement, {
        backgroundColor: "#f9fafb",
        scale: 1.5,
        useCORS: true,
        windowWidth: document.documentElement.scrollWidth,
        windowHeight: document.documentElement.scrollHeight,
      });
      const link = document.createElement("a");
      link.download = `dashboard-${new Date().toISOString().split("T")[0]}.png`;
      link.href = canvas.toDataURL("image/png");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error("Lỗi khi xuất ảnh PNG:", error);
      alert("Đã xảy ra lỗi khi xuất ảnh.");
    } finally {
      headerButtonsElement.style.visibility = "visible";
      detailsButtonElement.style.visibility = "visible";
    }
  };

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
    }).format(value);
  const formatCurrencyDecimal = (value: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
    }).format(value);

  const PercentageChange = ({ value }: { value: number }) => {
    if (isNaN(value) || !isFinite(value)) {
      return <span className="font-semibold text-gray-500">(N/A)</span>;
    }
    const isPositive = value >= 0;
    return (
      <span
        className={`font-semibold ${
          isPositive ? "text-green-600" : "text-red-600"
        }`}
      >
        ({isPositive ? "+" : ""}
        {value.toFixed(1)}%)
      </span>
    );
  };

  const StaticLegend = () => {
    const legendItems = [
      { key: "posRevenue", label: "POS Revenue (Current)", color: "#1f2937" },
      {
        key: "eatclubRevenue",
        label: "Eatclub Revenue (Current)",
        color: "#4f46e5",
      },
      { key: "labourCosts", label: "Labour Costs (Current)", color: "#f97316" },
    ];
    const compareItems = [
      {
        key: "prevPosRevenue",
        label: "Direct Revenue (Previous)",
        color: "#a1a1aa",
      },
      {
        key: "prevEatclubRevenue",
        label: "Total Revenue (Previous)",
        color: "#a5b4fc",
      },
      {
        key: "prevLabourCosts",
        label: "Labour Costs (Previous)",
        color: "#fecaca",
      },
    ];
    const eventItems = [
      {
        key: "positive",
        label: "Positive Event Impact",
        Icon: TrendingUp,
        color: "text-green-600",
      },
      {
        key: "negative",
        label: "Negative Event Impact",
        Icon: TrendingDown,
        color: "text-red-600",
      },
    ];
    return (
      <div className="flex flex-wrap justify-center items-center gap-x-6 gap-y-2 mt-4 text-sm text-gray-600">
        {legendItems.map(
          (item) =>
            visibleData[item.key as keyof typeof visibleData] && (
              <div key={item.key} className="flex items-center gap-2">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: item.color }}
                ></div>
                <span>{item.label}</span>
              </div>
            )
        )}
        {compare &&
          compareItems.map((item) => {
            const dataKey =
              item.key.replace("prev", "").charAt(0).toLowerCase() +
              item.key.replace("prev", "").slice(1);
            if (!visibleData[dataKey as keyof typeof visibleData]) return null;
            return (
              <div key={item.key} className="flex items-center gap-2">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: item.color }}
                ></div>
                <span>{item.label}</span>
              </div>
            );
          })}
        {eventItems.map((item) => (
          <div key={item.key} className="flex items-center gap-2">
            <item.Icon className={`w-4 h-4 ${item.color}`} />
            <span>{item.label}</span>
          </div>
        ))}
      </div>
    );
  };

  const interactiveLegendFilters = [
    { key: "posRevenue", label: "POS Revenue", color: "bg-gray-800" },
    { key: "eatclubRevenue", label: "Eatclub Revenue", color: "bg-indigo-600" },
    { key: "labourCosts", label: "Labour Costs", color: "bg-orange-500" },
  ];

  const isLoading = isLoadingThisWeek || (compare && isLoadingLastWeek);

  const currentAveragePerDay =
    (totals as any).daysWithRevenueThisWeek > 0
      ? totals.currentTotal / (totals as any).daysWithRevenueThisWeek
      : 0;
  const previousAveragePerDay =
    (totals as any).daysWithRevenueLastWeek > 0
      ? totals.previousTotal / (totals as any).daysWithRevenueLastWeek
      : 0;
  const averageChange =
    previousAveragePerDay > 0
      ? ((currentAveragePerDay - previousAveragePerDay) /
          previousAveragePerDay) *
        100
      : 0;

  if (isLoading)
    return (
      <div className="flex justify-center items-center min-h-screen">
        Đang tải dữ liệu từ server...
      </div>
    );
  if (!thisWeekApiData && !isLoadingThisWeek)
    return (
      <div className="flex justify-center items-center min-h-screen text-red-500">
        Lỗi khi tải dữ liệu. Hãy chắc chắn rằng server backend đang chạy và có
        thể truy cập.
      </div>
    );

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 font-sans" ref={pageRef}>
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="min-h-[56px]">
            <h1 className="text-2xl font-bold text-gray-800">
              This Week's Revenue Trend
            </h1>
            <p
              className={`text-base text-gray-500 mt-1 transition-opacity duration-300 ${
                compare ? "opacity-100" : "opacity-0"
              }`}
            >
              vs Previous Period
            </p>
          </div>
          <div className="flex items-center justify-between sm:justify-end gap-x-4">
            <div className="hidden lg:flex items-center gap-x-6">
              {interactiveLegendFilters.map((filter) => (
                <div
                  key={filter.key}
                  className="flex items-center gap-2 cursor-pointer"
                  onClick={() =>
                    handleVisibilityChange(
                      filter.key as keyof typeof visibleData
                    )
                  }
                >
                  <div
                    className={`w-4 h-4 rounded-sm border-2 flex items-center justify-center ${
                      visibleData[filter.key as keyof typeof visibleData]
                        ? "border-gray-800 bg-gray-800"
                        : "border-gray-400 bg-white"
                    }`}
                  >
                    {visibleData[filter.key as keyof typeof visibleData] && (
                      <Check className="w-3 h-3 text-white" />
                    )}
                  </div>
                  <div className={`w-4 h-1 ${filter.color}`} />
                  <span className="text-sm text-gray-700 font-medium">
                    {filter.label}
                  </span>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-2" ref={headerButtonsRef}>
              <Button
                variant={compare ? "default" : "outline"}
                onClick={() => setCompare(!compare)}
                onMouseEnter={prefetchLastWeekData}
                className="flex items-center gap-2 w-[210px] transition-colors duration-200"
              >
                <BarChartIcon className="h-4 w-4" /> Compare to Previous
              </Button>
              <Button
                variant="outline"
                onClick={exportToPNG}
                className="flex items-center gap-2"
              >
                <Download className="h-4 w-4" /> Export PNG
              </Button>
            </div>
          </div>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          <Card className="rounded-xl border bg-white shadow-sm p-6">
            <p className="text-sm font-medium text-gray-500">Total Revenue</p>
            <div className="text-3xl font-bold text-gray-800 mt-2">
              {formatCurrency(totals.currentTotal)}{" "}
              {compare && (
                <span className="text-base font-normal text-gray-500">
                  vs {formatCurrency(totals.previousTotal)}{" "}
                  <PercentageChange
                    value={
                      ((totals.currentTotal - totals.previousTotal) /
                        (totals.previousTotal || 1)) *
                      100
                    }
                  />
                </span>
              )}
            </div>
          </Card>
          <Card className="rounded-xl border bg-white shadow-sm p-6">
            <p className="text-sm font-medium text-gray-500">Average per Day</p>
            <div className="text-3xl font-bold text-gray-800 mt-2">
              {formatCurrencyDecimal(currentAveragePerDay)}{" "}
              {compare && (
                <span className="text-base font-normal text-gray-500">
                  vs {formatCurrencyDecimal(previousAveragePerDay)}{" "}
                  <PercentageChange value={averageChange} />
                </span>
              )}
            </div>
          </Card>
          <Card className="rounded-xl border bg-white shadow-sm p-6">
            <p className="text-sm font-medium text-gray-500">Total Covers</p>
            <div className="text-3xl font-bold text-gray-800 mt-2">
              {totals.currentCovers.toLocaleString()}
              {compare && (
                <span className="text-base font-normal text-gray-500">
                  vs {totals.previousCovers.toLocaleString()}
                  <PercentageChange
                    value={
                      ((totals.currentCovers - totals.previousCovers) /
                        (totals.previousCovers || 1)) *
                      100
                    }
                  />
                </span>
              )}
            </div>
          </Card>
        </div>
        <Card className="rounded-xl border bg-white shadow-sm">
          <CardContent className="pt-8 pb-4 px-2 sm:px-4">
            <ResponsiveContainer width="100%" height={350}>
              <BarChart
                data={chartData}
                barCategoryGap="20%"
                margin={{ top: 50, right: 10, left: -10, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: "#6b7280" }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: "#6b7280" }}
                  tickFormatter={(value) => `${(value / 1000).toFixed(1)}k`}
                  domain={[0, "dataMax + 500"]}
                />
                <Tooltip
                  cursor={{ fill: "rgba(243, 244, 246, 0.5)" }}
                  contentStyle={{
                    borderRadius: "0.5rem",
                    border: "1px solid #e5e7eb",
                  }}
                  formatter={(value: number) => formatCurrency(value)}
                />
                {visibleData.posRevenue && (
                  <Bar
                    dataKey="posRevenue"
                    stackId="currentRevenue"
                    fill="#1f2937"
                    name="POS Revenue (Current)"
                  />
                )}
                {visibleData.eatclubRevenue && (
                  <Bar
                    dataKey="eatclubRevenue"
                    stackId="currentRevenue"
                    fill="#4f46e5"
                    name="Eatclub Revenue (Current)"
                    radius={[4, 4, 0, 0]}
                  >
                    <LabelList
                      dataKey="day"
                      content={
                        <CustomEventLabel
                          eventData={eventData}
                          data={chartData}
                        />
                      }
                    />
                  </Bar>
                )}
                {visibleData.labourCosts && (
                  <Bar
                    dataKey="labourCosts"
                    fill="#f97316"
                    name="Labour Costs (Current)"
                    radius={[4, 4, 0, 0]}
                  />
                )}
                {compare && (
                  <>
                    {visibleData.posRevenue && (
                      <Bar
                        dataKey="prevPosRevenue"
                        stackId="previousRevenue"
                        fill="#a1a1aa"
                        name="Direct Revenue (Previous)"
                      />
                    )}
                    {visibleData.eatclubRevenue && (
                      <Bar
                        dataKey="prevEatclubRevenue"
                        stackId="previousRevenue"
                        fill="#a5b4fc"
                        name="Total Revenue (Previous)"
                        radius={[4, 4, 0, 0]}
                      />
                    )}
                    {visibleData.labourCosts && (
                      <Bar
                        dataKey="prevLabourCosts"
                        fill="#fecaca"
                        name="Labour Costs (Previous)"
                        radius={[4, 4, 0, 0]}
                      />
                    )}
                  </>
                )}
              </BarChart>
            </ResponsiveContainer>
            <StaticLegend />
          </CardContent>
        </Card>
        <div className="flex justify-center" ref={detailsButtonRef}>
          <Link href="/details">
            <Button>Thông tin chi tiết</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
