import { Table, Space, Spin, Input, Image, Select, Tag } from "antd";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import axiosInstance from "@/hooks/axiosInstance";
import DeleteBid from "./DeleteBid";
import { SearchOutlined } from "@ant-design/icons";
import MarkAsReadBid from "./MarkAsReadBid";
import { useAdminList } from "@/hooks/useAdminList";
import { getErrorMessage } from "@/utils/api";
import { tableEmpty } from "@/components/tableEmpty";
import { formatDateTime } from "@/utils/helpers";

// Bid status from BidResource (backend contract): won /
// awaiting_payment / lost / leading / outbid. Absent on an old
// backend → "—" (graceful fallback, H6/B6).
const bidStatusLabels = {
  won: "Won",
  awaiting_payment: "Awaiting payment",
  lost: "Lost",
  leading: "Leading",
  outbid: "Outbid",
};
const bidStatusColors = {
  won: "green",
  awaiting_payment: "gold",
  lost: "red",
  leading: "blue",
  outbid: "default",
};

function Bids() {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterValue, setFilterValue] = useState("all");
  const [auctionFilter, setAuctionFilter] = useState(null);

  const isReadMap = {
    all: undefined,
    read: 1,
    unread: 0,
  };
  const isRead = isReadMap[filterValue];

  const { items: bids, isLoading, isFetching, error, searchCapHit, tablePagination } =
    useAdminList({
      queryKey: "bids",
      url: "v1/bids",
      params: {
        ...(typeof isRead === "number" ? { is_read: isRead } : {}),
        // B17: filter bids by auction (backend `auction_id` param).
        ...(auctionFilter ? { auction_id: auctionFilter } : {}),
      },
      search: searchQuery,
      searchFields: ["product_title", "name", "email"],
    });

  // Auction options for the filter (first 100 auctions).
  const { data: auctionOptions = [] } = useQuery({
    queryKey: ["bids-auction-options"],
    queryFn: async () => {
      const res = await axiosInstance.get("v1/auctions", {
        params: { per_page: 100 },
      });
      return Array.isArray(res.data) ? res.data : [];
    },
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
  });

  const columns = [
    {
      title: "Product Img",
      dataIndex: "product_image_url",
      key: "product_image_url",
      render: (images) =>
        images ? (
          <Image width={50} src={images} alt="Auction Img" />
        ) : (
          "No Image"
        ),
    },
    {
      title: "Product Title",
      dataIndex: "product_title",
      key: "product_title",
      width: 250,
    },
    {
      title: "Start Price",
      dataIndex: "product_price",
      key: "product_price",
    },
    {
      title: "Name",
      dataIndex: "name",
      key: "name",
    },
    {
      title: "Email",
      dataIndex: "email",
      key: "email",
    },
    {
      title: "Bid Value",
      dataIndex: "bid_value",
      key: "bid_value",
    },
    {
      title: "Payment Method",
      dataIndex: "payment_method",
      key: "payment_method",
      render: (method) => method || "—",
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status) =>
        status ? (
          <Tag color={bidStatusColors[status] || "default"}>
            {bidStatusLabels[status] || status}
          </Tag>
        ) : (
          "—"
        ),
    },
    {
      title: "Read",
      dataIndex: "is_read",
      key: "is_read",
      render: (isReadValue) => (
        <Tag color={+isReadValue ? "green" : "volcano"}>
          {+isReadValue ? "Read" : "Unread"}
        </Tag>
      ),
    },
    {
      title: "Type",
      dataIndex: "is_auto_bid",
      key: "is_auto_bid",
      render: (isAutoBid) =>
        isAutoBid ? <Tag color="purple">Auto</Tag> : "Manual",
    },
    {
      title: "Created",
      dataIndex: "created_at",
      key: "created_at",
      render: (value) => formatDateTime(value),
    },
    {
      title: "Actions",
      key: "actions",
      render: (_, record) => (
        <Space>
          <MarkAsReadBid bid={record} />
          <DeleteBid bid={record} />
        </Space>
      ),
    },
  ];

  return (
    <section className="-mt-[17px]">
      <h1 className="text-2xl font-bold mb-4">Bids</h1>

      <div className="search-add-container flex gap-4 mb-4 flex-wrap">
        <Input
          prefix={<SearchOutlined className="text-gray-400 mr-2" />}
          placeholder="Search by product title, name or email..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          allowClear
          className="search-input w-[250px]"
        />

        <Select
          value={filterValue}
          onChange={(value) => setFilterValue(value)}
          options={[
            { label: "All", value: "all" },
            { label: "Read", value: "read" },
            { label: "Unread", value: "unread" },
          ]}
          className="w-[180px]"
        />

        <Select
          value={auctionFilter}
          onChange={(value) => setAuctionFilter(value)}
          placeholder="All Auctions"
          allowClear
          showSearch
          optionFilterProp="label"
          className="w-[250px]"
          options={auctionOptions.map((a) => ({
            label: a.title,
            value: a.id,
          }))}
        />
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
          locale={{ emptyText: tableEmpty("No bids found") }}
          columns={columns}
          dataSource={bids}
          pagination={tablePagination}
          scroll={{ x: 1000 }}
          className="overflow-auto"
          loading={isFetching}
          rowKey="id"
        />
      )}
    </section>
  );
}

export default Bids;
