import { Table, Space, Spin, Input, Select, Tag, Button, Modal, Descriptions } from "antd";
import { tableEmpty } from "@/components/tableEmpty";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import axiosInstance from "@/hooks/axiosInstance";
import { showApiError, getErrorMessage } from "@/utils/api";
import { formatDateTime } from "@/utils/helpers";
import { useGetOrdersHook } from "./hooks/useGetOrdersHook";
import { useState } from "react";
import { SearchOutlined } from "@ant-design/icons";
import { message } from "antd";

const statusColors = {
  pending_payment: "gold",
  paid: "green",
  cancelled: "red",
  expired: "volcano",
};

const statusOptions = [
  { label: "All Statuses", value: "all" },
  { label: "Pending Payment", value: "pending_payment" },
  { label: "Paid", value: "paid" },
  { label: "Cancelled", value: "cancelled" },
  { label: "Expired", value: "expired" },
];

function Orders() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedOrder, setSelectedOrder] = useState(null);
  // M5: per-row loading — only the row whose action is running spins.
  const [busyRow, setBusyRow] = useState({ id: null, action: null });

  const {
    orders,
    isLoading,
    isFetching,
    error, searchCapHit,
    tablePagination,
  } = useGetOrdersHook({ search: searchQuery, status: statusFilter });

  const queryClient = useQueryClient();

  const { data: orderDetail, isLoading: isLoadingOrderDetail } = useQuery({
    queryKey: ["order-detail", selectedOrder?.id],
    queryFn: async () => {
      const res = await axiosInstance.get(`v1/orders/${shownOrder.id}`);
      return res.data ?? null;
    },
    enabled: !!selectedOrder,
    staleTime: 0,
    refetchOnWindowFocus: false,
  });
  const shownOrder = orderDetail || selectedOrder;

  const markPaid = useMutation({
    mutationFn: (orderId) =>
      axiosInstance.post(`v1/orders/${orderId}/mark-paid`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      message.success("Order marked as paid!");
    },
    onSettled: () => setBusyRow({ id: null, action: null }),
    onError: (error) => {
      showApiError(error, "Failed to mark order as paid.");
    },
  });

  const cancelOrder = useMutation({
    mutationFn: (orderId) =>
      axiosInstance.post(`v1/orders/${orderId}/cancel`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      message.success("Order cancelled!");
    },
    onSettled: () => setBusyRow({ id: null, action: null }),
    onError: (error) => {
      showApiError(error, "Failed to cancel order.");
    },
  });

  const confirmMarkPaid = (order) => {
    Modal.confirm({
      title: "Mark this order as paid?",
      content: `Order #${order.id} (${order.auction?.title || "auction"}) will be marked as paid.`,
      okText: "Yes, Mark as Paid",
      onOk: () => { setBusyRow({ id: order.id, action: "mark-paid" }); markPaid.mutate(order.id); },
    });
  };

  const confirmCancel = (order) => {
    Modal.confirm({
      title: "Cancel this order?",
      content: `Order #${order.id} will be cancelled. If a runner-up exists, they will get a chance to pay.`,
      okText: "Yes, Cancel",
      okType: "danger",
      onOk: () => { setBusyRow({ id: order.id, action: "cancel" }); cancelOrder.mutate(order.id); },
    });
  };

  const columns = [
    {
      title: "Order ID",
      dataIndex: "id",
      key: "id",
    },
    {
      title: "Auction",
      dataIndex: "auction",
      key: "auction",
      render: (auction) => auction?.title || "-",
    },
    {
      title: "Client",
      dataIndex: "client",
      key: "client",
      render: (client) =>
        client ? (
          <div>
            <div>{client.name}</div>
            <div className="text-gray-500 text-xs">{client.email}</div>
          </div>
        ) : (
          "-"
        ),
    },
    {
      title: "Amount",
      dataIndex: "amount",
      key: "amount",
    },
    {
      title: "Commission",
      dataIndex: "commission_total",
      key: "commission_total",
      render: (commissionTotal) => commissionTotal ?? "-",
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
      title: "Payment Deadline",
      dataIndex: "payment_deadline",
      key: "payment_deadline",
      render: (deadline) => formatDateTime(deadline),
    },
    {
      title: "Proof",
      dataIndex: "proof_submitted",
      key: "proof_submitted",
      render: (proof, record) => (
        <div>
          <div>{record.payment_reference || "—"}</div>
          <Tag color={proof ? "green" : "default"}>
            {proof ? "Proof submitted" : "No proof"}
          </Tag>
        </div>
      ),
    },
    {
      title: "Actions",
      key: "actions",
      render: (_, record) => (
        <Space>
          <Button size="small" onClick={() => setSelectedOrder(record)}>
            Details
          </Button>
          {record.status === "pending_payment" && (
            <>
              <Button
                size="small"
                type="primary"
                onClick={() => confirmMarkPaid(record)}
                loading={busyRow.id === record.id && busyRow.action === "mark-paid"}
              >
                Mark as Paid
              </Button>
              <Button
                size="small"
                danger
                onClick={() => confirmCancel(record)}
                loading={busyRow.id === record.id && busyRow.action === "cancel"}
              >
                Cancel
              </Button>
            </>
          )}
        </Space>
      ),
    },
  ];

  return (
    <section className="-mt-[17px]">
      <h1 className="text-2xl font-bold">Orders</h1>
      <div className="search-add-container flex gap-4 mb-4 flex-wrap">
        <Input
          prefix={<SearchOutlined className="text-gray-400 mr-2" />}
          placeholder="Search by client, auction or payment reference..."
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
          locale={{ emptyText: tableEmpty("No orders found") }}
          columns={columns}
          dataSource={orders}
          pagination={tablePagination}
          scroll={{ x: 1000 }}
          className="overflow-auto"
          loading={isFetching}
          rowKey="id"
        />
      )}

      <Modal
        title={`Order #${shownOrder?.id || ""}`}
        open={!!selectedOrder}
        onCancel={() => setSelectedOrder(null)}
        footer={[
          <Button key="close" onClick={() => setSelectedOrder(null)}>
            Close
          </Button>,
        ]}
        width={640}
      >
        {isLoadingOrderDetail && !orderDetail ? (
          <div className="flex justify-center items-center h-[20vh]">
            <Spin size="large" />
          </div>
        ) : shownOrder ? (
          <Descriptions bordered column={1} size="small">
            <Descriptions.Item label="Order ID">{shownOrder.id}</Descriptions.Item>
            <Descriptions.Item label="Auction">
              {shownOrder.auction?.title || "-"}
              {shownOrder.auction_id ? ` (ID: ${shownOrder.auction_id})` : ""}
            </Descriptions.Item>
            <Descriptions.Item label="Client">
              {shownOrder.client
                ? `${shownOrder.client.name} (${shownOrder.client.email})`
                : "-"}
            </Descriptions.Item>
            <Descriptions.Item label="Amount">{shownOrder.amount}</Descriptions.Item>
            <Descriptions.Item label="Commission Total">
              {shownOrder.commission_total ?? "-"}
              {shownOrder.commission_total_percent != null
                ? ` (${shownOrder.commission_total_percent}%)`
                : ""}
            </Descriptions.Item>
            <Descriptions.Item label="Commission Buyer">
              {shownOrder.commission_buyer ?? "-"}
              {shownOrder.commission_buyer_percent != null
                ? ` (${shownOrder.commission_buyer_percent}%)`
                : ""}
            </Descriptions.Item>
            <Descriptions.Item label="Commission Seller">
              {shownOrder.commission_seller ?? "-"}
              {shownOrder.commission_seller_percent != null
                ? ` (${shownOrder.commission_seller_percent}%)`
                : ""}
            </Descriptions.Item>
            <Descriptions.Item label="Status">
              <Tag color={statusColors[shownOrder.status] || "default"}>
                {shownOrder.status}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="Payment Deadline">
              {formatDateTime(shownOrder.payment_deadline)}
            </Descriptions.Item>
            <Descriptions.Item label="Payment Reference">
              {shownOrder.payment_reference || "-"}
            </Descriptions.Item>
            <Descriptions.Item label="Proof Submitted">
              {shownOrder.proof_submitted ? "Yes" : "No"}
            </Descriptions.Item>
            <Descriptions.Item label="Paid At">{formatDateTime(shownOrder.paid_at)}</Descriptions.Item>
            <Descriptions.Item label="Cancelled At">
              {formatDateTime(shownOrder.cancelled_at)}
            </Descriptions.Item>
            <Descriptions.Item label="Expired At">
              {formatDateTime(shownOrder.expired_at)}
            </Descriptions.Item>
            <Descriptions.Item label="Created At">
              {formatDateTime(shownOrder.created_at)}
            </Descriptions.Item>
          </Descriptions>
        ) : null}
      </Modal>
    </section>
  );
}

export default Orders;
