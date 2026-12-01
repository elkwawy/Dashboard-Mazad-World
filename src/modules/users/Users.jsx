import { Table, Space, Spin, Input, Tag, Button } from "antd";
import { tableEmpty } from "@/components/tableEmpty";
import { DetailDrawer } from "@/components/DetailDrawer";
import { getErrorMessage } from "@/utils/api";
import CreateUser from "./CreateUser";
import UpdateUser from "./UpdateUser";
import DeleteUser from "./DeleteUser";
import { useState } from "react";
import { SearchOutlined } from "@ant-design/icons";
import { useAdminList } from "@/hooks/useAdminList";

function Users() {
  const [searchQuery, setSearchQuery] = useState("");
  const [detailRecord, setDetailRecord] = useState(null);
  const { items: users, isLoading, isFetching, error, searchCapHit, tablePagination } =
    useAdminList({
      queryKey: "users",
      url: "v1/users/getAllUsers",
      search: searchQuery,
      searchFields: ["name", "email"],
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
      ellipsis: true,
    },
    {
      title: "Role",
      dataIndex: "role",
      key: "role",
      render: (role) => (
        <Tag color={role === "super_admin" ? "gold" : "blue"}>
          {role === "super_admin" ? "Super Admin" : "Admin"}
        </Tag>
      ),
    },
    {
      title: "Actions",
      key: "actions",
      render: (_, record) => (
        <Space>
          <Button size="small" onClick={() => setDetailRecord(record)}>
            Details
          </Button>
          <UpdateUser user={record} />
          <DeleteUser user={record} />
        </Space>
      ),
    },
  ];

  return (
    <section className="-mt-[17px]">
      <h1 className="text-2xl font-bold">Users</h1>
      <div className="search-add-container">
        <Input
          prefix={<SearchOutlined className="text-gray-400 mr-2" />}
          placeholder="Search by name or email..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          allowClear
          className="search-input"
        />

        <CreateUser />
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
          locale={{ emptyText: tableEmpty("No users found", <CreateUser />) }}
          columns={columns}
          dataSource={users.map((user) => ({ ...user, key: user.id }))}
          pagination={tablePagination}
          scroll={{ x: 600 }}
          className="overflow-auto"
          loading={isFetching}
        />
      )}
      <DetailDrawer
        title={`Details`}
        url={detailRecord ? `v1/users/singleUser/${detailRecord.id}` : null}
        record={detailRecord}
        open={!!detailRecord}
        onClose={() => setDetailRecord(null)}
        fields={[
          { key: "name", label: "Name" },
          { key: "email", label: "Email" },
          { key: "role", label: "Role" },
          { key: "email_verified_at", label: "Email Verified At" },
          { key: "created_at", label: "Created At" },
          { key: "updated_at", label: "Updated At" },
        ]}
      />
    </section>
  );
}

export default Users;
