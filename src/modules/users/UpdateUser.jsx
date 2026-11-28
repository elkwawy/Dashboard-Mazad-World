import { Button, Form, Input, Modal, Select } from "antd";
import { useState } from "react";
import { useUpdateUserHook } from "./hooks/useUpdateUserHook";
import { applyFieldErrors } from "@/utils/api";
import { EditFilled } from "@ant-design/icons";

const { Option } = Select;

const UpdateUser = ({ user }) => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [form] = Form.useForm();
  const { mutate: UpdateUser, isPending } = useUpdateUserHook();

  const showModal = () => {
    setIsModalVisible(true);
  };

  const handleCancel = () => {
    setIsModalVisible(false);
    form.resetFields();
  };

  const handleSubmit = (formData) => {
    // A blank password means "unchanged": only send it when filled.
    const userData = { ...formData };
    if (!userData.password) {
      delete userData.password;
    }

    UpdateUser(
      { userId: user.id, userData },
      {
        onSuccess: () => {
          handleCancel();
        },
      onError: (error) => applyFieldErrors(form, error),
      }
    );
  };

  return (
    <>
      <Button
        size="middle"
        type="primary"
        title="Edit user"
        onClick={showModal}
      >
        <EditFilled />
      </Button>
      <Modal
        title="Update User"
        open={isModalVisible}
        onCancel={handleCancel}
        footer={null}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{
            name: user.name || "",
            email: user.email || "",
            role: user.role || "admin",
            password: "",
          }}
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
              { type: "email", message: "Please enter a valid email" },
            ]}
          >
            <Input placeholder="Enter email" allowClear />
          </Form.Item>

          <Form.Item
            name="role"
            label="Role"
            rules={[{ required: true, message: "Role is required" }]}
          >
            <Select placeholder="Select role">
              <Option value="admin">Admin</Option>
              <Option value="super_admin">Super Admin</Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="password"
            label="New Password"
            rules={[
              { min: 8, message: "Password must be at least 8 characters" },
            ]}
            help="Leave blank to keep the current password"
          >
            <Input.Password placeholder="Enter new password" allowClear />
          </Form.Item>

          <Button type="primary" htmlType="submit" loading={isPending} block>
            Update User
          </Button>
        </Form>
      </Modal>
    </>
  );
};

export default UpdateUser;
