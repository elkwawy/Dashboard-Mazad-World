import { Table, Space, Spin, Input, Image } from "antd";
import { tableEmpty } from "@/components/tableEmpty";
import { getErrorMessage } from "@/utils/api";
import CreateLatestNews from "./CreateLatestNews";
import UpdateLatestNews from "./UpdateLatestNews";
import DeleteLatestNews from "./DeleteLatestNews";
import { useState } from "react";
import { SearchOutlined } from "@ant-design/icons";
import { useAdminList } from "@/hooks/useAdminList";
import { formatDate } from "@/utils/helpers";

function LatestNews() {
  const [searchQuery, setSearchQuery] = useState("");
  const { items: latestNews, isLoading, isFetching, error, searchCapHit, tablePagination } =
    useAdminList({
      queryKey: "latestNews",
      url: "v1/LatestNews",
      search: searchQuery,
      searchFields: ["title", "description"],
    });

  const columns = [
    {
      title: "Image",
      dataIndex: "image",
      key: "image",
      render: (imageUrl) =>
        imageUrl ? (
          <Image width={50} src={imageUrl} alt="News Image" />
        ) : (
          "No Image"
        ),
    },
    {
      title: "Title",
      dataIndex: "title",
      key: "title",
    },
    {
      title: "Description",
      dataIndex: "description",
      key: "description",
      ellipsis: true,
    },
    {
      title: "Date",
      dataIndex: "date",
      key: "date",
      render: formatDate,
    },
    {
      title: "Published At",
      dataIndex: "published_at",
      key: "published_at",
      render: formatDate,
    },
    {
      title: "Actions",
      key: "actions",
      render: (_, record) => (
        <Space>
          <UpdateLatestNews news={record} />
          <DeleteLatestNews news={record} />
        </Space>
      ),
    },
  ];

  return (
    <section className="-mt-[17px]">
      <h1 className="text-2xl font-bold">Latest News</h1>
      <div className="search-add-container">
        <Input
          prefix={<SearchOutlined className="text-gray-400 mr-2" />}
          placeholder="Search by title..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          allowClear
          className="search-input"
        />

        <CreateLatestNews />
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
          locale={{ emptyText: tableEmpty("No news found", <CreateLatestNews />) }}
          columns={columns}
          dataSource={latestNews.map((news) => ({
            ...news,
            key: news.id,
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

export default LatestNews;
