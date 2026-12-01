import { Table, Space, Spin, Input, Select, Tag, Button, Modal, Descriptions } from "antd";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import axiosInstance from "@/hooks/axiosInstance";
import { showApiError, getErrorMessage } from "@/utils/api";
import { useGetSellerAccountsHook } from "./hooks/useGetSellerAccountsHook";
import { useState } from "react";
import { SearchOutlined } from "@ant-design/icons";
import { message } from "antd";
import { tableEmpty } from "@/components/tableEmpty";
import { formatDateTime } from "@/utils/helpers";

const statusColors = {
  pending: "gold",
  approved: "green",
  rejected: "red",
  suspended: "volcano",
};

const statusOptions = [
  { label: "All Statuses", value: "all" },
  { label: "Pending", value: "pending" },
  { label: "Approved", value: "approved" },
  { label: "Rejected", value: "rejected" },
  { label: "Suspended", value: "suspended" },
];

// H9: one proper custom hook per action — called unconditionally at
// the top level of the component. The old `makeAction` was a plain
// function calling useMutation inside it, invoked 3x during render.
function useSellerAction(action, successMessage, fallback) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (sellerId) =>
      axiosInstance.post(`v1/sellers/${sellerId}/${action}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sellerAccounts"] });
      message.success(successMessage);
    },
    onError: (error) => {
      showApiError(error, fallback);
    },
  });
}

function SellerAccounts() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedSeller, setSelectedSeller] = useState(null);
  // M5: per-row loading — only the row whose action is running spins.
  const [busyRow, setBusyRow] = useState({ id: null, action: null });

  const {
    sellers,
    isLoading,
    isFetching,
    error, searchCapHit,
    tablePagination,
  } = useGetSellerAccountsHook({ search: searchQuery, status: statusFilter });

  const approveSeller = useSellerAction("approve", "Seller approved!", "Failed to approve seller.");
  const rejectSeller = useSellerAction("reject", "Seller rejected!", "Failed to reject seller.");
  const suspendSeller = useSellerAction("suspend", "Seller suspended!", "Failed to suspend seller.");

  // M18: seller details from the show endpoint (GET /v1/sellers/{id}),
  // falling back to the list row while it loads.
  const { data: sellerDetail, isLoading: isLoadingSellerDetail } = useQuery({
    queryKey: ["seller-detail", selectedSeller?.id],
    queryFn: async () => {
      const res = await axiosInstance.get(`v1/sellers/${selectedSeller.id}`);
      return res.data ?? null;
    },
    enabled: !!selectedSeller,
    staleTime: 0,
    refetchOnWindowFocus: false,
  });
  const shownSeller = sellerDetail || selectedSeller;

  // Their auctions, filtered server-side by seller_id (contract) —
  // no longer fetch-100-and-filter-locally (M17/B30).
  const { data: sellerAuctions = [], isLoading: isLoadingSellerAuctions } =
    useQuery({
      queryKey: ["seller-auctions", selectedSeller?.id],
      queryFn: async () => {
        const res = await axiosInstance.get("v1/auctions", {
          params: { seller_id: selectedSeller?.id, per_page: 15 },
        });
        return Array.isArray(res.data) ? res.data : [];
      },
      enabled: !!selectedSeller,
      staleTime: 1000 * 60 * 5,
      refetchOnWindowFocus: false,
    });

  const runRowAction = (seller, action, mutation) => {
    setBusyRow({ id: seller.id, action });
    mutation.mutate(seller.id, {
      onSettled: () => setBusyRow({ id: null, action: null }),
    });
  };

  const confirmAction = (seller, actionText, mutation, okText, okType, actionKey) => {
    Modal.confirm({
      title: `${okText} this seller?`,
      content: `Seller "${seller.name}" (${seller.business_name || seller.email}) will be ${actionText}.`,
      okText,
      okType,
      onOk: () => runRowAction(seller, actionKey, mutation),
    });
  };

  const columns = [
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
      title: "Phone",
      dataIndex: "phone",
      key: "phone",
      render: (phone) => phone || "-",
    },
    {
      title: "Business Name",
      dataIndex: "business_name",
      key: "business_name",
      render: (name) => name || "-",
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
      title: "Verified At",
      dataIndex: "verified_at",
      key: "verified_at",
      render: (verifiedAt) => formatDateTime(verifiedAt),
    },
    {
      title: "Created At",
      dataIndex: "created_at",
      key: "created_at",
      render: (value) => formatDateTime(value),
    },
    {
      title: "Actions",
      key: "actions",
      render: (_, record) => (
        <Space>
          <Button size="small" onClick={() => setSelectedSeller(record)}>
            Details
          </Button>
          {/* H14: suspended sellers get an explicit "Un-suspend"
              button (it calls the same approve endpoint — approving
              a suspended seller is the documented un-suspend path);
              pending sellers get "Approve". Approved sellers have
              no Approve button at all. */}
          {record.status === "suspended" && (
            <Button
              size="small"
              type="primary"
              onClick={() =>
                confirmAction(record, "unsuspended (approved again)", approveSeller, "Un-suspend", undefined, "approve")
              }
              loading={busyRow.id === record.id && busyRow.action === "approve"}
            >
              Un-suspend
            </Button>
          )}
          {record.status === "pending" && (
            <Button
              size="small"
              type="primary"
              onClick={() =>
                confirmAction(record, "approved", approveSeller, "Approve", undefined, "approve")
              }
              loading={busyRow.id === record.id && busyRow.action === "approve"}
            >
              Approve
            </Button>
          )}
          {/* H14: Reject is hidden for already-approved sellers. */}
          {record.status !== "approved" && record.status !== "rejected" && (
            <Button
              size="small"
              danger
              onClick={() =>
                confirmAction(record, "rejected", rejectSeller, "Reject", "danger", "reject")
              }
              loading={busyRow.id === record.id && busyRow.action === "reject"}
            >
              Reject
            </Button>
          )}
          {record.status !== "suspended" && record.status !== "rejected" && (
            <Button
              size="small"
              onClick={() =>
                confirmAction(record, "suspended", suspendSeller, "Suspend", undefined, "suspend")
              }
              loading={busyRow.id === record.id && busyRow.action === "suspend"}
            >
              Suspend
            </Button>
          )}
        </Space>
      ),
    },
  ];

  const auctionColumns = [
    { title: "Title", dataIndex: "title", key: "title" },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status) => <Tag>{status}</Tag>,
    },
    { title: "Current Price", dataIndex: "current_price", key: "current_price" },
    { title: "End Time", dataIndex: "end_time", key: "end_time", render: (v) => formatDateTime(v) },
  ];

  return (
    <section className="-mt-[17px]">
      <h1 className="text-2xl font-bold">Seller Accounts</h1>
      <div className="search-add-container flex gap-4 mb-4 flex-wrap">
        <Input
          prefix={<SearchOutlined className="text-gray-400 mr-2" />}
          placeholder="Search by name, email or business..."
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
          locale={{ emptyText: tableEmpty("No seller accounts found") }}
          columns={columns}
          dataSource={sellers}
          pagination={tablePagination}
          scroll={{ x: 1000 }}
          className="overflow-auto"
          loading={isFetching}
          rowKey="id"
        />
      )}

      <Modal
        title={`Seller: ${shownSeller?.name || ""}`}
        open={!!selectedSeller}
        onCancel={() => setSelectedSeller(null)}
        footer={[
          <Button key="close" onClick={() => setSelectedSeller(null)}>
            Close
          </Button>,
        ]}
        width={720}
      >
        {isLoadingSellerDetail && !sellerDetail ? (
          <div className="flex justify-center items-center h-[20vh]">
            <Spin size="large" />
          </div>
        ) : shownSeller ? (
          <>
            <Descriptions bordered column={1} size="small" className="mb-4">
              <Descriptions.Item label="Name">{shownSeller.name}</Descriptions.Item>
              <Descriptions.Item label="Email">{shownSeller.email}</Descriptions.Item>
              <Descriptions.Item label="Phone">{shownSeller.phone || "-"}</Descriptions.Item>
              <Descriptions.Item label="Business Name">
                {shownSeller.business_name || "-"}
              </Descriptions.Item>
              <Descriptions.Item label="Status">
                <Tag color={statusColors[shownSeller.status] || "default"}>
                  {shownSeller.status}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Verified At">
                {formatDateTime(shownSeller.verified_at)}
              </Descriptions.Item>
              <Descriptions.Item label="Created At">
                {formatDateTime(shownSeller.created_at)}
              </Descriptions.Item>
            </Descriptions>
            <h3 className="font-bold mb-2">Their Auctions</h3>
            <Table
              columns={auctionColumns}
              dataSource={sellerAuctions}
              pagination={false}
              loading={isLoadingSellerAuctions}
              rowKey="id"
              locale={{ emptyText: tableEmpty("No auctions for this seller") }}
            />
          </>
        ) : null}
      </Modal>
    </section>
  );
}

export default SellerAccounts;
