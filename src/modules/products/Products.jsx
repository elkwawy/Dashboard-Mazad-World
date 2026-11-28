import { Table, Space, Spin, Input, Image, Button } from "antd";
import { tableEmpty } from "@/components/EmptyState";
import { DetailDrawer } from "@/components/DetailDrawer";
import { getErrorMessage } from "@/utils/api";
import CreateProduct from "./CreateProduct";
import UpdateProduct from "./UpdateProduct";
import DeleteProduct from "./DeleteProduct";
import { useState } from "react";
import { SearchOutlined } from "@ant-design/icons";
import { useAdminList } from "@/hooks/useAdminList";

function Products() {
  const [searchQuery, setSearchQuery] = useState("");
  const [detailRecord, setDetailRecord] = useState(null);
  const { items: products, isLoading, isFetching, error, searchCapHit, tablePagination } =
    useAdminList({
      queryKey: "products",
      url: "v1/products",
      search: searchQuery,
      searchFields: ["name", "description"],
    });

  const columns = [
    {
      title: "Image",
      dataIndex: "image",
      key: "image",
      render: (imageUrl) =>
        imageUrl ? (
          <Image width={50} src={imageUrl} alt="Product Img" />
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
      title: "Description",
      dataIndex: "description",
      key: "description",
      ellipsis: true,
    },
    {
      title: "Price",
      dataIndex: "price",
      key: "price",
    },
    {
      title: "Stock",
      dataIndex: "stock",
      key: "stock",
    },
    {
      title: "Actions",
      key: "actions",
      render: (_, record) => (
        <Space>
          <Button size="small" onClick={() => setDetailRecord(record)}>
            Details
          </Button>
          <UpdateProduct product={record} />
          <DeleteProduct product={record} />
        </Space>
      ),
    },
  ];

  return (
    <section className="-mt-[17px]">
      <h1 className="text-2xl font-bold">Products</h1>
      <div className="search-add-container">
        <Input
          prefix={<SearchOutlined className="text-gray-400 mr-2" />}
          placeholder="Search by name..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          allowClear
          className="search-input"
        />

        <CreateProduct />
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
          locale={{ emptyText: tableEmpty("No products found", <CreateProduct />) }}
          columns={columns}
          dataSource={products.map((product) => ({
            ...product,
            key: product.id,
          }))}
          pagination={tablePagination}
          scroll={{ x: 800 }}
          className="overflow-auto"
          loading={isFetching}
          rowKey="id"
        />
      )}
      <DetailDrawer
        title={`Details`}
        url={detailRecord ? `v1/products/${detailRecord.id}` : null}
        record={detailRecord}
        open={!!detailRecord}
        onClose={() => setDetailRecord(null)}
        fields={[
          { key: "name", label: "Name" },
          { key: "description", label: "Description" },
          { key: "price", label: "Price" },
          { key: "stock", label: "Stock" },
          { key: "image", label: "Image", render: (v) => (v ? <img src={v} alt="Product" style={{ width: 80 }} /> : "—") },
          { key: "created_at", label: "Created At" },
          { key: "updated_at", label: "Updated At" },
        ]}
      />
    </section>
  );
}

export default Products;
