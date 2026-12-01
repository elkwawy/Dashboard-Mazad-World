import { Table, Space, Spin, Input, Badge, Image, Button } from "antd";
import { tableEmpty } from "@/components/tableEmpty";
import { DetailDrawer } from "@/components/DetailDrawer";
import { getErrorMessage } from "@/utils/api";
import { useState } from "react";
import { SearchOutlined } from "@ant-design/icons";
import CreateSeller from "./CreateSeller";
import UpdateSeller from "./UpdateSeller";
import DeleteSeller from "./DeleteSeller";
import { useAdminList } from "@/hooks/useAdminList";

const Sellers = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [detailRecord, setDetailRecord] = useState(null);
  const { items: sellers, isLoading, isFetching, error, searchCapHit, tablePagination } =
    useAdminList({
      queryKey: "sellers",
      url: "v1/featured-sellers",
      search: searchQuery,
      searchFields: ["name"],
    });

  const columns = [
    {
      title: "Image",
      dataIndex: "image",
      key: "image",
      render: (image) =>
        image ? (
          <Image width={50} height={50} src={image} alt="Seller" />
        ) : (
          "No Image"
        ),
    },
    {
      title: "Name",
      dataIndex: "name",
      key: "name",
    },
    {
      title: "Start Count",
      dataIndex: "startcount",
      key: "startcount",
    },
    {
      title: "Count Reviews",
      dataIndex: "countReviews",
      key: "countReviews",
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status) => {
        // The API returns status as a boolean (true/false).
        const isActive = status === true || status === 1 || status === "1";
        return (
          <Badge
            color={isActive ? "green" : "red"}
            text={isActive ? "Active" : "Inactive"}
          />
        );
      },
    },
    {
      title: "Actions",
      key: "actions",
      render: (_, record) => (
        <Space size="middle">
          <Button size="small" onClick={() => setDetailRecord(record)}>
            Details
          </Button>
          <UpdateSeller seller={record} />
          <DeleteSeller seller={record} />
        </Space>
      ),
    },
  ];

  return (
    <section className="-mt-[17px]">
      <h1 className="text-2xl font-bold">Sellers</h1>
      <div className="search-add-container">
        <Input
          prefix={<SearchOutlined className="text-gray-400 mr-2" />}
          placeholder="Search by name..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          allowClear
          className="search-input"
        />

        <CreateSeller />
      </div>

      {error && <p className="text-red-500">Error: {getErrorMessage(error)}</p>}

      {searchCapHit && (
        <p className="text-amber-600 text-sm mb-2">
          Search only covers the first 100 rows — refine your search or use the filters to find older records.
        </p>
      )}
      {isLoading ? (
        <div className="flex justify-center items-center h-[50vh]">
          <Spin size="large" />
        </div>
      ) : (
        <Table
          rowKey={(record) => record.id}
          columns={columns}
          dataSource={sellers}
          pagination={tablePagination}
          scroll={{ x: true }}
          loading={isFetching}
          locale={{ emptyText: tableEmpty("No featured sellers found", <CreateSeller />) }}
        />
      )}
      <DetailDrawer
        title={`Details`}
        url={detailRecord ? `v1/featured-sellers/show/${detailRecord.id}` : null}
        record={detailRecord}
        open={!!detailRecord}
        onClose={() => setDetailRecord(null)}
        fields={[
          { key: "name", label: "Name" },
          { key: "status", label: "Status", render: (v) => (v ? "Active" : "Inactive") },
          { key: "startcount", label: "Start Count" },
          { key: "countReviews", label: "Count Reviews" },
          { key: "image", label: "Image", render: (v) => (v ? <img src={v} alt="Seller" style={{ width: 80 }} /> : "—") },
          { key: "created_at", label: "Created At" },
          { key: "updated_at", label: "Updated At" },
        ]}
      />
    </section>
  );
};

export default Sellers;
