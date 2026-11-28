import { Table, Space, Spin, Input, Select, Tag, Button, Modal } from "antd";
import { formatDateTime } from "@/utils/helpers";
import { tableEmpty } from "@/components/EmptyState";
import { getErrorMessage } from "@/utils/api";
import { useState } from "react";
import DeleteContactUS from "./DeleteContactUS";
import { SearchOutlined } from "@ant-design/icons";
import MarkAsReadContactUS from "./MarkAsReadContactUS";
import { useAdminList } from "@/hooks/useAdminList";

function ContactUS() {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterValue, setFilterValue] = useState("all");
  // M13: full-message modal — long messages are unreadable as an
  // ellipsis in the table.
  const [readingMessage, setReadingMessage] = useState(null);

  const isReadMap = {
    all: undefined,
    read: 1,
    unread: 0,
  };
  const isRead = isReadMap[filterValue];

  const { items: contactUS, isLoading, isFetching, error, searchCapHit, tablePagination } =
    useAdminList({
      queryKey: "contactUS",
      url: "v1/contact",
      params: typeof isRead === "number" ? { is_read: isRead } : {},
      search: searchQuery,
      searchFields: ["email", "name"],
    });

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
      title: "Message",
      dataIndex: "message",
      key: "message",
      ellipsis: true,
    },
    {
      title: "Status",
      dataIndex: "is_read",
      key: "is_read",
      render: (isReadValue) => (
        <Tag color={+isReadValue ? "green" : "volcano"}>
          {+isReadValue ? "Read" : "Unread"}
        </Tag>
      ),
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
          <Button size="small" onClick={() => setReadingMessage(record)}>
            Read Message
          </Button>
          <MarkAsReadContactUS contact={record} />
          <DeleteContactUS contact={record} />
        </Space>
      ),
    },
  ];

  return (
    <section className="-mt-[17px]">
      <h1 className="text-2xl font-bold mb-4">Contact US</h1>

      <div className="search-add-container flex gap-4 mb-4">
        <Input
          prefix={<SearchOutlined className="text-gray-400 mr-2" />}
          placeholder="Search by email..."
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
          locale={{ emptyText: tableEmpty("No messages found") }}
          columns={columns}
          dataSource={contactUS}
          pagination={tablePagination}
          scroll={{ x: 800 }}
          className="overflow-auto"
          loading={isFetching}
          rowKey="id"
        />
      )}

      <Modal
        title={`Message from ${readingMessage?.name || ""}`}
        open={!!readingMessage}
        onCancel={() => setReadingMessage(null)}
        footer={[
          <Button key="close" onClick={() => setReadingMessage(null)}>
            Close
          </Button>,
        ]}
        width={640}
      >
        {readingMessage && (
          <>
            <p className="text-gray-500 text-sm">
              {readingMessage.email} — {formatDateTime(readingMessage.created_at)}
            </p>
            <p className="whitespace-pre-wrap break-words">{readingMessage.message}</p>
          </>
        )}
      </Modal>
    </section>
  );
}

export default ContactUS;
