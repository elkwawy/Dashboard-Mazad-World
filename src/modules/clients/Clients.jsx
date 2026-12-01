import { Table, Space, Spin, Input, Tag, Button, Modal, Form, Switch, Select } from "antd";
import { DetailDrawer } from "@/components/DetailDrawer";
import { formatDateTime } from "@/utils/helpers";
import { tableEmpty } from "@/components/tableEmpty";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import axiosInstance from "@/hooks/axiosInstance";
import { showApiError, applyFieldErrors, getErrorMessage } from "@/utils/api";
import { useGetClientsHook } from "./hooks/useGetClientsHook";
import { useState, useEffect } from "react";
import { SearchOutlined, EditFilled, DeleteFilled } from "@ant-design/icons";
import { message } from "antd";

function Clients() {
  const [searchQuery, setSearchQuery] = useState("");
  // M11: filter by verification state.
  const [verifiedFilter, setVerifiedFilter] = useState("all");
  // M18: client detail view (GET /v1/clients/{id}).
  const [detailClient, setDetailClient] = useState(null);
  // M5: per-row loading for the shared delete mutation.
  const [busyDeleteId, setBusyDeleteId] = useState(null);
  const [editingClient, setEditingClient] = useState(null);
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [form] = Form.useForm();

  const {
    clients,
    isLoading,
    isFetching,
    error, searchCapHit,
    tablePagination,
  } = useGetClientsHook({ search: searchQuery, verified: verifiedFilter });

  const queryClient = useQueryClient();

  useEffect(() => {
    if (editingClient) {
      form.setFieldsValue({
        name: editingClient.name || "",
        email: editingClient.email || "",
        is_verified: !!editingClient.is_verified,
      });
    }
  }, [editingClient, form]);

  const updateClient = useMutation({
    // password and otp are PROHIBITED by the backend (422) — never sent.
    mutationFn: ({ clientId, values }) =>
      axiosInstance.put(`v1/clients/${clientId}`, values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["clients"] });
      message.success("Client updated successfully!");
      setIsEditModalVisible(false);
      setEditingClient(null);
    },
    onError: (error) => {
      applyFieldErrors(form, error);
      showApiError(error, "Failed to update client.");
    },
  });

  const deleteClient = useMutation({
    mutationFn: (clientId) =>
      axiosInstance.delete(`v1/clients/${clientId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["clients"] });
      message.success("Client deleted successfully!");
    },
    onError: (error) => {
      // 409 on FK conflict — surfaced as-is.
      showApiError(error, "Failed to delete client.");
    },
    onSettled: () => setBusyDeleteId(null),
  });

  const openEdit = (client) => {
    setEditingClient(client);
    setIsEditModalVisible(true);
  };

  const handleEditCancel = () => {
    setIsEditModalVisible(false);
    setEditingClient(null);
    form.resetFields();
  };

  const confirmDelete = (client) => {
    Modal.confirm({
      title: "Delete this client?",
      content: `Client "${client.name}" (${client.email}) will be permanently deleted.`,
      okText: "Yes, Delete",
      okType: "danger",
      onOk: () => { setBusyDeleteId(client.id); deleteClient.mutate(client.id); },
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
      title: "Verified",
      dataIndex: "is_verified",
      key: "is_verified",
      render: (isVerified) => (
        <Tag color={isVerified ? "green" : "orange"}>
          {isVerified ? "Verified" : "Not Verified"}
        </Tag>
      ),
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
          <Button size="small" onClick={() => setDetailClient(record)}>
            Details
          </Button>
          <Button
            size="middle"
            type="primary"
            title="Edit Client"
            onClick={() => openEdit(record)}
          >
            <EditFilled />
          </Button>
          <Button
            danger
            title="Delete Client"
            onClick={() => confirmDelete(record)}
            loading={busyDeleteId === record.id}
          >
            <DeleteFilled />
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <section className="-mt-[17px]">
      <h1 className="text-2xl font-bold">Clients</h1>
      <div className="search-add-container flex gap-4 mb-4 flex-wrap">
        <Input
          prefix={<SearchOutlined className="text-gray-400 mr-2" />}
          placeholder="Search by name or email..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          allowClear
          className="search-input w-[250px]"
        />
        <Select
          value={verifiedFilter}
          onChange={(value) => setVerifiedFilter(value)}
          options={[
            { label: "All Clients", value: "all" },
            { label: "Verified", value: "verified" },
            { label: "Not Verified", value: "unverified" },
          ]}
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
          locale={{ emptyText: tableEmpty("No clients found") }}
          columns={columns}
          dataSource={clients}
          pagination={tablePagination}
          scroll={{ x: 800 }}
          className="overflow-auto"
          loading={isFetching}
          rowKey="id"
        />
      )}

      <DetailDrawer
        title={`Client: ${detailClient?.name || ""}`}
        url={detailClient ? `v1/clients/${detailClient.id}` : null}
        record={detailClient}
        open={!!detailClient}
        onClose={() => setDetailClient(null)}
        fields={[
          { key: "name", label: "Name" },
          { key: "email", label: "Email" },
          { key: "is_verified", label: "Verified", render: (v) => (v ? "Yes" : "No") },
          { key: "created_at", label: "Created At" },
          { key: "updated_at", label: "Updated At" },
        ]}
      />

      <Modal
        title="Update Client"
        open={isEditModalVisible}
        onCancel={handleEditCancel}
        footer={null}
        width={520}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={(values) =>
            updateClient.mutate({
              clientId: editingClient.id,
              values: {
                name: values.name,
                email: values.email,
                is_verified: values.is_verified,
              },
            })
          }
        >
          <Form.Item
            name="name"
            label="Name"
            rules={[{ required: true, message: "Name is required" }]}
          >
            <Input placeholder="Enter name" allowClear />
          </Form.Item>
          <Form.Item
            name="email"
            label="Email"
            rules={[
              { required: true, message: "Email is required" },
              { type: "email", message: "Invalid email format!" },
            ]}
          >
            <Input placeholder="Enter email" allowClear />
          </Form.Item>
          <Form.Item
            name="is_verified"
            label="Verified"
            valuePropName="checked"
          >
            <Switch />
          </Form.Item>
          <Button
            type="primary"
            htmlType="submit"
            loading={updateClient.isPending}
            block
          >
            Update Client
          </Button>
        </Form>
      </Modal>
    </section>
  );
}

export default Clients;
