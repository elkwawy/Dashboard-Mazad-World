import { Row, Col, Card, Statistic, Table, Image, Spin, Button, Tag, Alert } from "antd";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axiosInstance from "@/hooks/axiosInstance";
import { useAdminList } from "@/hooks/useAdminList";
import { showApiError, getErrorMessage } from "@/utils/api";
import {
  ReloadOutlined,
  ThunderboltOutlined,
  FileTextOutlined,
  ClockCircleOutlined,
  FlagOutlined,
  WalletOutlined,
  TrophyOutlined,
  ExclamationCircleOutlined,
  BarChartOutlined,
  ShoppingCartOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  DollarOutlined,
  PercentageOutlined,
  PieChartOutlined,
  FundOutlined,
  TeamOutlined,
  SafetyCertificateOutlined,
  UserAddOutlined,
  ShopOutlined,
  HourglassOutlined,
} from "@ant-design/icons";
import { formatDateTime } from "@/utils/helpers";
import { tableEmpty } from "@/components/EmptyState";

const statusColors = {
  draft: "default",
  scheduled: "cyan",
  active: "green",
  ended: "red",
  awaiting_payment: "gold",
  completed: "purple",
};

// Round 2, Fix 5: the old home was 20 identical white cards. Same
// numbers (same statCards data from v1/analytics/overview — nothing
// invented), but grouped into sections, each card with its own icon
// and accent colour, plus an auctions-by-status bar chart computed
// from the overview data the API already returns.
const ICON_CHIP = (color) => ({
  width: 40,
  height: 40,
  borderRadius: 10,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontSize: 20,
  flexShrink: 0,
  background: `${color}1A`,
  color,
});

const STATUS_BARS = [
  { key: "active", label: "Active", color: "#52c41a" },
  { key: "draft", label: "Draft", color: "#8c8c8c" },
  { key: "scheduled", label: "Scheduled", color: "#13c2c2" },
  { key: "ended", label: "Ended", color: "#f5222d" },
  { key: "awaiting_payment", label: "Awaiting Payment", color: "#faad14" },
  { key: "completed", label: "Completed", color: "#722ed1" },
];

function StatCard({ card, loading }) {
  return (
    <Card
      style={{ borderTop: `3px solid ${card.color}` }}
      styles={{ body: { padding: "16px 16px 12px" } }}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="text-sm text-gray-500 mb-1 truncate" title={card.title}>
            {card.title}
          </div>
          <Statistic
            value={card.value ?? 0}
            suffix={card.suffix}
            loading={loading}
            valueStyle={{ fontSize: 24, fontWeight: 700, lineHeight: 1.2 }}
          />
        </div>
        <div style={ICON_CHIP(card.color)}>{card.icon}</div>
      </div>
    </Card>
  );
}

function Dashboard() {
  const queryClient = useQueryClient();

  // Analytics overview: a single object, not a list.
  const {
    data: overview,
    isLoading: isLoadingOverview,
    isFetching: isFetchingOverview,
    error: overviewError,
    refetch: refetchOverview,
  } = useQuery({
    queryKey: ["analytics-overview"],
    queryFn: async () => {
      const res = await axiosInstance.get("v1/analytics/overview");
      return res.data ?? {};
    },
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
  });

  const refreshAnalytics = useMutation({
    mutationFn: () => axiosInstance.post("v1/analytics/refresh"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["analytics-overview"] });
    },
    onError: (error) => {
      showApiError(error, "Failed to refresh analytics.");
    },
  });

  // Latest auctions, reusing the shared list hook with a fixed key.
  const {
    items: latestAuctions,
    isLoading: isLoadingAuctions,
    isFetching: isFetchingAuctions,
  } = useAdminList({
    queryKey: "dashboard-latest-auctions",
    url: "v1/auctions",
    params: { sort: "latest" },
  });

  const columnsAuctions = [
    {
      title: "Image",
      dataIndex: "images",
      key: "images",
      render: (images) =>
        images && images.length > 0 ? (
          <Image width={50} src={images[0]} alt="Auction Img" />
        ) : (
          "No Image"
        ),
    },
    {
      title: "Title",
      dataIndex: "title",
      key: "title",
    },
    {
      title: "Current Price",
      dataIndex: "current_price",
      key: "current_price",
      render: (price) => price ?? "-",
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status) => (
        <Tag color={statusColors[status] || "default"}>{status}</Tag>
      ),
    },
    {
      title: "End Time",
      dataIndex: "end_time",
      key: "end_time",
      render: (value) => formatDateTime(value),
    },
  ];

  const columnsCategories = [
    {
      title: "Category",
      dataIndex: "category_name",
      key: "category_name",
    },
    {
      title: "Auctions",
      dataIndex: "auctions_count",
      key: "auctions_count",
    },
  ];

  const auctions = overview?.auctions ?? {};
  const orders = overview?.orders ?? {};
  const clients = overview?.clients ?? {};
  const sellers = overview?.sellers ?? {};
  const revenue = overview?.revenue ?? {};
  const loadingStats = isLoadingOverview || isFetchingOverview;

  // M19: every number the overview returns, grouped into sections.
  // (keys verified against AnalyticsController::computeOverview.)
  const sections = [
    {
      heading: "Auctions",
      cards: [
        { title: "Active Auctions", value: auctions.active, icon: <ThunderboltOutlined />, color: "#52c41a" },
        { title: "Draft Auctions", value: auctions.draft, icon: <FileTextOutlined />, color: "#8c8c8c" },
        { title: "Scheduled Auctions", value: auctions.scheduled, icon: <ClockCircleOutlined />, color: "#13c2c2" },
        { title: "Ended Auctions", value: auctions.ended, icon: <FlagOutlined />, color: "#f5222d" },
        { title: "Awaiting Payment", value: auctions.awaiting_payment, icon: <WalletOutlined />, color: "#faad14" },
        { title: "Completed Auctions", value: auctions.completed, icon: <TrophyOutlined />, color: "#722ed1" },
        { title: "Auctions Without Winner", value: auctions.without_winner, icon: <ExclamationCircleOutlined />, color: "#fa541c" },
        { title: "Bids Today", value: overview?.bids_today, icon: <BarChartOutlined />, color: "#1677ff" },
      ],
    },
    {
      heading: "Orders & Revenue",
      cards: [
        { title: "Pending Orders", value: orders.pending_payment, icon: <ShoppingCartOutlined />, color: "#fa8c16" },
        { title: "Paid Orders", value: orders.paid, icon: <CheckCircleOutlined />, color: "#52c41a" },
        { title: "Expired Orders", value: orders.expired, icon: <CloseCircleOutlined />, color: "#f5222d" },
        { title: "Paid Revenue", value: revenue.paid_orders_total, icon: <DollarOutlined />, color: "#389e0d" },
        // Platform commission total — the platform's actual earnings.
        { title: "Platform Commission", value: revenue.commission_total, icon: <PercentageOutlined />, color: "#722ed1" },
        { title: "Payment Completion %", value: overview?.payment_completion_rate, suffix: "%", icon: <PieChartOutlined />, color: "#1677ff" },
        { title: "Avg Final Price (Completed)", value: overview?.avg_final_price_completed, icon: <FundOutlined />, color: "#13c2c2" },
      ],
    },
    {
      heading: "Clients & Sellers",
      cards: [
        { title: "Clients", value: clients.total, icon: <TeamOutlined />, color: "#1677ff" },
        { title: "Verified Clients", value: clients.verified, icon: <SafetyCertificateOutlined />, color: "#52c41a" },
        { title: "New Clients Today", value: clients.new_today, icon: <UserAddOutlined />, color: "#13c2c2" },
        { title: "Pending Sellers", value: sellers.pending, icon: <HourglassOutlined />, color: "#fa8c16" },
        { title: "Approved Sellers", value: sellers.approved, icon: <ShopOutlined />, color: "#389e0d" },
      ],
    },
  ];

  // Auctions by status, from the overview counts only — no invented data.
  const statusTotal = STATUS_BARS.reduce(
    (sum, s) => sum + (Number(auctions[s.key]) || 0),
    0
  );

  return (
    <div className="">
      <div className="flex justify-between items-center mb-5">
        <h1 className="text-2xl font-bold -mt-0">Dashboard</h1>
        <Button
          icon={<ReloadOutlined />}
          onClick={() => refreshAnalytics.mutate()}
          loading={refreshAnalytics.isPending}
        >
          Refresh Analytics
        </Button>
      </div>

      {/* H11: on analytics failure, show ONLY the error state — the
          old `?? 0` fallbacks rendered misleading zeros ("Paid
          Revenue: 0") that looked like real data. */}
      {overviewError ? (
        <Alert
          type="error"
          showIcon
          message="Could not load analytics"
          description={getErrorMessage(overviewError)}
          action={
            <Button size="small" onClick={() => refetchOverview()}>
              Retry
            </Button>
          }
          className="mb-4"
        />
      ) : (
        <>
          {/* Stats Cards, grouped by section */}
          {sections.map((section) => (
            <div key={section.heading}>
              <h2 className="text-lg font-semibold mt-6 mb-3 first:mt-0">
                {section.heading}
              </h2>
              <Row gutter={[16, 16]}>
                {section.cards.map((card) => (
                  <Col xs={24} sm={12} lg={6} key={card.title}>
                    <StatCard card={card} loading={loadingStats} />
                  </Col>
                ))}
              </Row>
            </div>
          ))}

          {/* Auctions by Status + Most Active Categories */}
          <Row gutter={[16, 16]} className="mt-6">
            <Col xs={24} lg={12}>
              <Card title="Auctions by Status" className="h-full">
                {isLoadingOverview ? (
                  <div className="flex justify-center items-center h-[20vh]">
                    <Spin size="large" />
                  </div>
                ) : (
                  <div className="flex flex-col gap-3 py-1">
                    {STATUS_BARS.map((s) => {
                      const count = Number(auctions[s.key]) || 0;
                      const pct = statusTotal > 0 ? Math.round((count / statusTotal) * 100) : 0;
                      return (
                        <div key={s.key} className="flex items-center gap-3">
                          <span className="w-32 shrink-0 text-sm text-gray-600">
                            {s.label}
                          </span>
                          <div className="flex-1 h-3 rounded-full bg-gray-100 overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all"
                              style={{ width: `${pct}%`, background: s.color }}
                            />
                          </div>
                          <span className="w-16 shrink-0 text-right text-sm font-semibold">
                            {count} <span className="text-gray-400 font-normal">({pct}%)</span>
                          </span>
                        </div>
                      );
                    })}
                    <div className="text-sm text-gray-500 mt-1">
                      {statusTotal} auctions in total
                    </div>
                  </div>
                )}
              </Card>
            </Col>
            <Col xs={24} lg={12}>
              <Card title="Most Active Categories" className="h-full">
                {isLoadingOverview ? (
                  <div className="flex justify-center items-center h-[20vh]">
                    <Spin size="large" />
                  </div>
                ) : (
                  <Table
                    locale={{ emptyText: tableEmpty("No category activity yet") }}
                    columns={columnsCategories}
                    dataSource={overview?.most_active_categories ?? []}
                    pagination={false}
                    rowKey="category_id"
                  />
                )}
              </Card>
            </Col>
          </Row>
        </>
      )}

      {/* Latest Auctions Table (independent of the overview call) */}
      <Card title="Latest Auctions" className="mt-6">
        {isLoadingAuctions ? (
          <div className="flex justify-center items-center h-[44vh]">
            <Spin size="large" />
          </div>
        ) : (
          <Table
            locale={{ emptyText: tableEmpty("No auctions yet") }}
            columns={columnsAuctions}
            dataSource={latestAuctions.slice(0, 5)}
            pagination={false}
            loading={isFetchingAuctions}
            rowKey="id"
          />
        )}
      </Card>
    </div>
  );
}

export default Dashboard;
