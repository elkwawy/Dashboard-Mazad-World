import { Table, Space, Spin, Input, Tag, Select, Button, Modal } from "antd";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import axiosInstance from "@/hooks/axiosInstance";
import { showApiError } from "@/utils/api";
import { message } from "antd";
import { tableEmpty } from "@/components/tableEmpty";
import { getErrorMessage } from "@/utils/api";
import CreateFaqs from "./CreateFaqs";
import UpdateFaqs from "./UpdateFaqs";
import DeleteFaqs from "./DeleteFaqs";
import { useState } from "react";
import { SearchOutlined } from "@ant-design/icons";
import { useAdminList } from "@/hooks/useAdminList";

function Faqs() {
  const [searchQuery, setSearchQuery] = useState("");
  // H7: filter by active state. The backend list used to return
  // only active FAQs; this sends is_active=1/0 so inactive ones
  // can be listed and re-activated (requires the backend to honour
  // the param — see the QA follow-up note in the report).
  const [activeFilter, setActiveFilter] = useState("all");
  const [busyId, setBusyId] = useState(null);
  const queryClient = useQueryClient();

  const reactivateFaq = useMutation({
    mutationFn: (faqId) =>
      axiosInstance.post(`v1/faqs/update/${faqId}`, { is_active: true }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["faqs"] });
      message.success("FAQ re-activated!");
    },
    onError: (error) => showApiError(error, "Failed to re-activate FAQ."),
    onSettled: () => setBusyId(null),
  });
  const { items: faqs, isLoading, isFetching, error, searchCapHit, tablePagination } =
    useAdminList({
      queryKey: "faqs",
      url: "v1/faqs",
      params:
        activeFilter === "active"
          ? { is_active: 1 }
          : activeFilter === "inactive"
            ? { is_active: 0 }
            : {},
      search: searchQuery,
      searchFields: ["question", "answer"],
    });

  const columns = [
    {
      title: "Question",
      dataIndex: "question",
      key: "question",
    },
    {
      title: "Answer",
      dataIndex: "answer",
      key: "answer",
      ellipsis: true,
    },
    {
      title: "Active",
      dataIndex: "is_active",
      key: "is_active",
      render: (isActive) => (
        <Tag color={isActive ? "green" : "default"}>
          {isActive ? "Active" : "Inactive"}
        </Tag>
      ),
    },
    {
      title: "Actions",
      key: "actions",
      render: (_, record) => (
        <Space>
          {!record.is_active && (
            <Button
              size="small"
              type="primary"
              ghost
              loading={busyId === record.id}
              onClick={() =>
                Modal.confirm({
                  title: "Re-activate this FAQ?",
                  content: `FAQ "${record.question}" will be visible again.`,
                  okText: "Yes, Re-activate",
                  onOk: () => {
                    setBusyId(record.id);
                    reactivateFaq.mutate(record.id);
                  },
                })
              }
            >
              Re-activate
            </Button>
          )}
          <UpdateFaqs faq={record} />
          <DeleteFaqs faq={record} />
        </Space>
      ),
    },
  ];

  return (
    <section className="-mt-[17px]">
      <h1 className="text-2xl font-bold">FAQs</h1>
      <p className="text-gray-500 text-sm mb-2">
        Use the filter to list inactive FAQs and re-activate them — deactivating a FAQ no longer hides it forever.
      </p>
      <div className="search-add-container">
        <Input
          prefix={<SearchOutlined className="text-gray-400 mr-2" />}
          placeholder="Search by question..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          allowClear
          className="search-input"
        />

        <Select
          value={activeFilter}
          onChange={(value) => setActiveFilter(value)}
          options={[
            { label: "All FAQs", value: "all" },
            { label: "Active", value: "active" },
            { label: "Inactive", value: "inactive" },
          ]}
          className="w-[180px]"
        />

        <CreateFaqs />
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
          locale={{ emptyText: tableEmpty("No FAQs found", <CreateFaqs />) }}
          columns={columns}
          dataSource={faqs.map((faq) => ({
            ...faq,
            key: faq.id,
          }))}
          pagination={tablePagination}
          scroll={{ x: 800 }}
          className="overflow-auto"
          loading={isFetching}
          rowKey="id"
        />
      )}
    </section>
  );
}

export default Faqs;
