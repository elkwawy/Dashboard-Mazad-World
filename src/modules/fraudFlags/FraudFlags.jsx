import { Table, Space, Spin, Input, Select, Tag, Button, Modal, Descriptions, Form } from "antd";
import { tableEmpty } from "@/components/EmptyState";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import axiosInstance from "@/hooks/axiosInstance";
import { showApiError, applyFieldErrors, getErrorMessage } from "@/utils/api";
import { formatDateTime } from "@/utils/helpers";
import { useGetFraudFlagsHook } from "./hooks/useGetFraudFlagsHook";
import { useState } from "react";
import { message } from "antd";

const statusColors = {
  open: "red",
  reviewed: "green",
  dismissed: "default",
};

const statusOptions = [
  { label: "All Statuses", value: "all" },
  { label: "Open", value: "open" },
  { label: "Reviewed", value: "reviewed" },
  { label: "Dismissed", value: "dismissed" },
];

function FraudFlags() {
  const [statusFilter, setStatusFilter] = useState("all");
  const [ruleFilter, setRuleFilter] = useState("");
  const [selectedFlag, setSelectedFlag] = useState(null);
  // M5: per-row loading for the shared dismiss mutation.
  const [busyDismissId, setBusyDismissId] = useState(null);
  const [isReviewModalVisible, setIsReviewModalVisible] = useState(false);
  const [reviewForm] = Form.useForm();

  const {
    fraudFlags,
    isLoading,
    isFetching,
    error, searchCapHit,
    tablePagination,
  } = useGetFraudFlagsHook({ status: statusFilter, rule: ruleFilter });

  const queryClient = useQueryClient();

  const reviewFlag = useMutation({
    mutationFn: ({ flagId, adminNote }) =>
      axiosInstance.post(`v1/fraud-flags/${flagId}/review`, {
        admin_note: adminNote || undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["fraudFlags"] });
      message.success("Fraud flag reviewed!");
      setIsReviewModalVisible(false);
      reviewForm.resetFields();
    },
    onError: (error) => {
      applyFieldErrors(reviewForm, error);
      showApiError(error, "Failed to review fraud flag.");
    },
  });

  const dismissFlag = useMutation({
    mutationFn: (flagId) =>
      axiosInstance.post(`v1/fraud-flags/${flagId}/dismiss`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["fraudFlags"] });
      message.success("Fraud flag dismissed!");
    },
    onError: (error) => {
      showApiError(error, "Failed to dismiss fraud flag.");
    },
    onSettled: () => setBusyDismissId(null),
  });

  const openReview = (flag) => {
    setSelectedFlag(flag);
    reviewForm.setFieldsValue({ admin_note: "" });
    setIsReviewModalVisible(true);
  };

  const confirmDismiss = (flag) => {
    Modal.confirm({
      title: "Dismiss this fraud flag?",
      content: `Flag #${flag.id} (rule: ${flag.rule}) will be marked as dismissed.`,
      okText: "Yes, Dismiss",
      onOk: () => { setBusyDismissId(flag.id); dismissFlag.mutate(flag.id); },
    });
  };

  const columns = [
    {
      title: "Rule",
      dataIndex: "rule",
      key: "rule",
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
      title: "Auction",
      dataIndex: "auction",
      key: "auction",
      render: (auction) => auction?.title || "-",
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
      title: "Reviewed By",
      dataIndex: "reviewed_by_name",
      key: "reviewed_by_name",
      render: (name, record) =>
        name || (record.reviewed_by ? `#${record.reviewed_by}` : "—"),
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
          <Button size="small" onClick={() => setSelectedFlag(record)}>
            Details
          </Button>
          {/* M14: Review / Dismiss only for open flags — acting on
              an already reviewed/dismissed flag was a meaningless
              idempotent 200. */}
          {record.status === "open" && (
            <>
              <Button size="small" type="primary" onClick={() => openReview(record)}>
                Review
              </Button>
              <Button
                size="small"
                onClick={() => confirmDismiss(record)}
                loading={busyDismissId === record.id}
              >
                Dismiss
              </Button>
            </>
          )}
        </Space>
      ),
    },
  ];

  return (
    <section className="-mt-[17px]">
      <h1 className="text-2xl font-bold">Fraud Flags</h1>
      <div className="search-add-container flex gap-4 mb-4 flex-wrap">
        <Select
          value={statusFilter}
          onChange={(value) => setStatusFilter(value)}
          options={statusOptions}
          className="w-[180px]"
        />
        <Input
          placeholder="Filter by rule..."
          value={ruleFilter}
          onChange={(e) => setRuleFilter(e.target.value)}
          allowClear
          className="w-[250px]"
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
          locale={{ emptyText: tableEmpty("No fraud flags found") }}
          columns={columns}
          dataSource={fraudFlags}
          pagination={tablePagination}
          scroll={{ x: 900 }}
          className="overflow-auto"
          loading={isFetching}
          rowKey="id"
        />
      )}

      <Modal
        title={`Fraud Flag #${selectedFlag?.id || ""}`}
        open={!!selectedFlag && !isReviewModalVisible}
        onCancel={() => setSelectedFlag(null)}
        footer={[
          <Button key="close" onClick={() => setSelectedFlag(null)}>
            Close
          </Button>,
        ]}
        width={640}
      >
        {selectedFlag && (
          <Descriptions bordered column={1} size="small">
            <Descriptions.Item label="Rule">{selectedFlag.rule}</Descriptions.Item>
            <Descriptions.Item label="Client">
              {selectedFlag.client
                ? `${selectedFlag.client.name} (${selectedFlag.client.email})`
                : "-"}
            </Descriptions.Item>
            <Descriptions.Item label="Seller ID">
              {selectedFlag.seller_id ?? "-"}
            </Descriptions.Item>
            <Descriptions.Item label="Auction">
              {selectedFlag.auction?.title || "-"}
            </Descriptions.Item>
            <Descriptions.Item label="Bid ID">{selectedFlag.bid_id ?? "-"}</Descriptions.Item>
            <Descriptions.Item label="Status">
              <Tag color={statusColors[selectedFlag.status] || "default"}>
                {selectedFlag.status}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="Reviewed By">
              {selectedFlag.reviewed_by_name ||
                (selectedFlag.reviewed_by
                  ? `#${selectedFlag.reviewed_by}`
                  : "-")}
            </Descriptions.Item>
            <Descriptions.Item label="Admin Note">
              {selectedFlag.admin_note || "-"}
            </Descriptions.Item>
            <Descriptions.Item label="Details">
              {selectedFlag.details && typeof selectedFlag.details === "object" ? (
                <ul className="m-0 pl-4 list-disc">
                  {Object.entries(selectedFlag.details).map(([key, value]) => (
                    <li key={key}>
                      <strong>{key}:</strong>{" "}
                      {typeof value === "object" ? JSON.stringify(value) : String(value)}
                    </li>
                  ))}
                </ul>
              ) : (
                String(selectedFlag.details ?? "—")
              )}
            </Descriptions.Item>
            <Descriptions.Item label="Created At">
              {formatDateTime(selectedFlag.created_at)}
            </Descriptions.Item>
          </Descriptions>
        )}
      </Modal>

      <Modal
        title={`Review Fraud Flag #${selectedFlag?.id || ""}`}
        open={isReviewModalVisible}
        onCancel={() => setIsReviewModalVisible(false)}
        footer={null}
        width={520}
      >
        <Form
          form={reviewForm}
          layout="vertical"
          onFinish={(values) =>
            reviewFlag.mutate({
              flagId: selectedFlag.id,
              adminNote: values.admin_note,
            })
          }
        >
          <Form.Item name="admin_note" label="Admin Note (optional)">
            <Input.TextArea
              placeholder="Add a note about this review..."
              rows={4}
              allowClear
            />
          </Form.Item>
          <Button
            type="primary"
            htmlType="submit"
            loading={reviewFlag.isPending}
            block
          >
            Submit Review
          </Button>
        </Form>
      </Modal>
    </section>
  );
}

export default FraudFlags;
