import { Table, Space, Spin, Input, Image, Select, Tag, Button, Modal, InputNumber, Switch } from "antd";
import CreateAuction from "./CreateAuction";
import { useGetAuctionsHook } from "./hooks/useGetAuctionsHook";
import UpdateAuction from "./UpdateAuction";
import DeleteAuction from "./DeleteAuction";
import {
  useApproveAuctionHook,
  usePublishAuctionHook,
} from "./hooks/useAuctionActionHook";
import { useState } from "react";
import { SearchOutlined } from "@ant-design/icons";
import { useGetCategoriesHook } from "../categories/hooks/useGetCategoriesHook";
import { getErrorMessage } from "@/utils/api";
import { tableEmpty } from "@/components/EmptyState";
import { formatDateTime } from "@/utils/helpers";
import { DetailDrawer } from "@/components/DetailDrawer";

const statusColors = {
  draft: "default",
  scheduled: "cyan",
  active: "green",
  ended: "red",
  awaiting_payment: "gold",
  completed: "purple",
};

const statusOptions = [
  { label: "All Statuses", value: "all" },
  { label: "Draft", value: "draft" },
  { label: "Scheduled", value: "scheduled" },
  { label: "Active", value: "active" },
  { label: "Ended", value: "ended" },
  { label: "Awaiting Payment", value: "awaiting_payment" },
  { label: "Completed", value: "completed" },
];

// M4: the backend sort values for the admin auctions list.
const sortOptions = [
  { label: "Latest", value: "latest" },
  { label: "Ending Soonest", value: "ending_soonest" },
  { label: "Price: Low to High", value: "price_asc" },
  { label: "Price: High to Low", value: "price_desc" },
];

function Auctions() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState(null);
  // M16: price range + ending-soon filters the backend already supports.
  const [minPrice, setMinPrice] = useState(null);
  const [maxPrice, setMaxPrice] = useState(null);
  const [endingSoon, setEndingSoon] = useState(false);
  const [sort, setSort] = useState("latest");
  const [detailAuction, setDetailAuction] = useState(null);
  // M5: per-row loading — only the row whose action is running spins.
  const [busyRow, setBusyRow] = useState({ id: null, action: null });

  const {
    auctions,
    isLoading,
    isFetching,
    error, searchCapHit,
    tablePagination,
  } = useGetAuctionsHook({
    search: searchQuery,
    status: statusFilter,
    categoryId: categoryFilter,
    sort,
    minPrice,
    maxPrice,
    endingSoon,
  });

  const { categories, isLoading: categoriesIsLoading } =
    useGetCategoriesHook();

  const approveAuction = useApproveAuctionHook();
  const publishAuction = usePublishAuctionHook();

  const runRowAction = (auction, action, mutation) => {
    setBusyRow({ id: auction.id, action });
    mutation.mutate(auction.id, {
      onSettled: () => setBusyRow({ id: null, action: null }),
    });
  };

  const confirmApprove = (auction) => {
    Modal.confirm({
      title: "Approve this auction?",
      content: `Auction "${auction.title}" will be approved and can then be published.`,
      okText: "Yes, Approve",
      onOk: () => runRowAction(auction, "approve", approveAuction),
    });
  };

  const confirmPublish = (auction) => {
    Modal.confirm({
      title: "Publish this auction?",
      content: `Auction "${auction.title}" will be published and become visible to bidders.`,
      okText: "Yes, Publish",
      onOk: () => runRowAction(auction, "publish", publishAuction),
    });
  };

  const columns = [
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
      title: "Category",
      dataIndex: "category",
      key: "category",
      render: (category, record) =>
        category?.name ||
        categories.find((cat) => cat.id === +record.category_id)?.name ||
        "Unknown Category",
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
      title: "Seller",
      dataIndex: "seller",
      key: "seller",
      render: (seller) => seller?.name || "Admin",
    },
    {
      title: "Bids",
      dataIndex: "bids_count",
      key: "bids_count",
      render: (count) => count ?? 0,
    },
    {
      title: "Reserve",
      dataIndex: "reserve_met",
      key: "reserve_met",
      render: (reserveMet) =>
        reserveMet === null || reserveMet === undefined ? (
          "-"
        ) : (
          <Tag color={reserveMet ? "green" : "orange"}>
            {reserveMet ? "Met" : "Not Met"}
          </Tag>
        ),
    },
    {
      title: "End Time",
      dataIndex: "end_time",
      key: "end_time",
      render: (value) => formatDateTime(value),
    },
    // B28: winner + description + start / published times (from
    // AuctionResource — winner is loaded on the admin list).
    {
      title: "Winner",
      dataIndex: "winner",
      key: "winner",
      render: (winner, record) =>
        winner?.name || winner?.email || (record.winner_id ? `#${record.winner_id}` : "—"),
    },
    {
      title: "Description",
      dataIndex: "description",
      key: "description",
      ellipsis: true,
      render: (value) => value || "—",
    },
    {
      title: "Start Time",
      dataIndex: "start_time",
      key: "start_time",
      render: (value) => formatDateTime(value),
    },
    {
      title: "Published At",
      dataIndex: "published_at",
      key: "published_at",
      render: (value) => formatDateTime(value),
    },
    {
      title: "Actions",
      key: "actions",
      render: (_, record) => (
        <Space>
          <Button size="small" onClick={() => setDetailAuction(record)}>
            Details
          </Button>
          {record.status === "draft" && record.seller_id && (
            <Button
              size="small"
              onClick={() => confirmApprove(record)}
              loading={busyRow.id === record.id && busyRow.action === "approve"}
              title="Approve seller auction"
            >
              Approve
            </Button>
          )}
          {(record.status === "draft" || record.status === "scheduled") && (
            <Button
              size="small"
              type="primary"
              ghost
              onClick={() => confirmPublish(record)}
              loading={busyRow.id === record.id && busyRow.action === "publish"}
              title="Publish auction"
            >
              Publish
            </Button>
          )}
          <UpdateAuction auction={record} />
          <DeleteAuction auction={record} />
        </Space>
      ),
    },
  ];

  return (
    <section className="-mt-[17px]">
      <h1 className="text-2xl font-bold">Auctions</h1>
      <div className="search-add-container flex gap-4 mb-4 flex-wrap">
        <Input
          prefix={<SearchOutlined className="text-gray-400 mr-2" />}
          placeholder="Search by title..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          allowClear
          className="search-input w-[250px]"
        />
        <Select
          value={statusFilter}
          onChange={(value) => setStatusFilter(value)}
          options={statusOptions}
          className="w-[180px]"
        />
        <Select
          value={categoryFilter}
          onChange={(value) => setCategoryFilter(value)}
          placeholder="All Categories"
          loading={categoriesIsLoading}
          allowClear
          className="w-[200px]"
          options={
            categories?.map((cat) => ({
              label: cat.name,
              value: cat.id,
            })) || []
          }
        />
        <Select
          value={sort}
          onChange={(value) => setSort(value)}
          options={sortOptions}
          className="w-[180px]"
        />
        <InputNumber
          placeholder="Min price"
          value={minPrice}
          onChange={(value) => setMinPrice(value)}
          min={0}
          className="w-[130px]"
        />
        <InputNumber
          placeholder="Max price"
          value={maxPrice}
          onChange={(value) => setMaxPrice(value)}
          min={0}
          className="w-[130px]"
        />
        <span className="flex items-center gap-2 text-sm">
          Ending soon
          <Switch checked={endingSoon} onChange={setEndingSoon} />
        </span>
        <CreateAuction />
      </div>

      {error && <p className="text-red-500">Error: {getErrorMessage(error)}</p>}

      {searchCapHit && (
        <p className="text-amber-600 text-sm mb-2">
          Search only covers the first 100 rows — refine your search or use the filters to find older records.
        </p>
      )}

      {isLoading ? (
        <div className="flex justify-center items-center h-[55vh]">
          <Spin size="large" />
        </div>
      ) : (
        <Table
          locale={{ emptyText: tableEmpty("No auctions found", <CreateAuction />) }}
          columns={columns}
          dataSource={auctions}
          pagination={tablePagination}
          scroll={{ x: 1400 }}
          className="overflow-auto"
          loading={isFetching}
          rowKey="id"
        />
      )}

      {/* M18: auction details from the show endpoint. */}
      <DetailDrawer
        title={`Auction: ${detailAuction?.title || ""}`}
        url={detailAuction ? `v1/auctions/showSingleAuction/${detailAuction.id}` : null}
        record={detailAuction}
        open={!!detailAuction}
        onClose={() => setDetailAuction(null)}
        fields={[
          { key: "title", label: "Title" },
          { key: "description", label: "Description" },
          { key: "status", label: "Status" },
          { key: "starting_price", label: "Starting Price" },
          { key: "current_price", label: "Current Price" },
          { key: "bids_count", label: "Bids" },
          { key: "winner", label: "Winner", render: (w, r) => w?.name || w?.email || (r.winner_id ? `#${r.winner_id}` : "—") },
          { key: "seller", label: "Seller", render: (s) => s?.name || "Admin" },
          { key: "category", label: "Category", render: (c, r) => c?.name || categories.find((cat) => cat.id === +r.category_id)?.name || "—" },
          { key: "start_time", label: "Start Time" },
          { key: "end_time", label: "End Time" },
          { key: "published_at", label: "Published At" },
          { key: "reserve_met", label: "Reserve Met", render: (v) => (v == null ? "—" : v ? "Yes" : "No") },
          { key: "anti_sniping_enabled", label: "Anti-Sniping", render: (v) => (v ? "Enabled" : "Disabled") },
          { key: "extend_minutes", label: "Extend Minutes" },
          { key: "total_extended_minutes", label: "Total Extended (min)" },
          { key: "paymentLink", label: "Payment Link" },
          { key: "created_at", label: "Created At" },
        ]}
      />
    </section>
  );
}

export default Auctions;
