import { Table, Space, Spin, Input, Image, Button } from "antd";
import { tableEmpty } from "@/components/tableEmpty";
import { DetailDrawer } from "@/components/DetailDrawer";
import { getErrorMessage } from "@/utils/api";
import { SearchOutlined } from "@ant-design/icons";
import { useState } from "react";
import CreateCategory from "./CreateCategory";
import UpdateCategory from "./UpdateCategory";
import DeleteCategory from "./DeleteCategory";
import { useAdminList } from "@/hooks/useAdminList";

function Categories() {
  const [searchQuery, setSearchQuery] = useState("");
  const [detailRecord, setDetailRecord] = useState(null);
  const { items: categories, isLoading, isFetching, error, searchCapHit, tablePagination } =
    useAdminList({
      queryKey: "categories",
      url: "v1/category/show",
      search: searchQuery,
      searchFields: ["name"],
    });

  const columns = [
    {
      title: "Image",
      dataIndex: "photo",
      key: "photo",
      render: (photo) =>
        photo ? (
          <Image
            src={photo}
            alt="img"
            className="object-cover"
            width={50}
            height={50}
          />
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
      title: "Actions",
      key: "actions",
      render: (_, record) => (
        <Space>
          <Button size="small" onClick={() => setDetailRecord(record)}>
            Details
          </Button>
          <UpdateCategory category={record} />
          <DeleteCategory category={record} />
        </Space>
      ),
    },
  ];

  return (
    <section className="-mt-[17px]">
      <h1 className="text-2xl font-bold">Categories</h1>
      <div className="search-add-container">
        <Input
          prefix={<SearchOutlined className="text-gray-400 mr-2" />}
          placeholder="Search by name..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          allowClear
          className="search-input"
        />

        <CreateCategory />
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
          locale={{ emptyText: tableEmpty("No categories found", <CreateCategory />) }}
          columns={columns}
          dataSource={categories.map((category) => ({
            ...category,
            key: category.id,
          }))}
          pagination={tablePagination}
          scroll={{ x: 600 }}
          className="overflow-auto"
          loading={isFetching}
        />
      )}
      <DetailDrawer
        title={`Details`}
        url={detailRecord ? `v1/category/singleCategory/${detailRecord.id}` : null}
        record={detailRecord}
        open={!!detailRecord}
        onClose={() => setDetailRecord(null)}
        fields={[
          { key: "name", label: "Name" },
          { key: "photo", label: "Photo", render: (v) => (v ? <img src={v} alt="Category" style={{ width: 80 }} /> : "—") },
          { key: "created_at", label: "Created At" },
          { key: "updated_at", label: "Updated At" },
        ]}
      />
    </section>
  );
}

export default Categories;
