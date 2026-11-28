import { Button, Form, Input, Modal, Select } from "antd";
import { useState, useContext } from "react";
import { useCreateUserHook } from "./hooks/useCreateUserHook";
import { applyFieldErrors } from "@/utils/api";
import { UserContext } from "@/context/UserProvider";
import { readUserRole } from "@/utils/helpers";

const { Option } = Select;

const CreateUser = () => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [form] = Form.useForm();
  const { mutate: addNewUser, isPending } = useCreateUserHook();
  // H4: the Role field is only offered to super_admins (this page is
  // already super_admin-only via the route, but the field itself is
  // gated too so a future reuse cannot leak role creation).
  const { user } = useContext(UserContext);
  const isSuperAdmin = (user?.role || readUserRole()) === "super_admin";

  const showModal = () => {
    setIsModalVisible(true);
  };

  const handleCancel = () => {
    setIsModalVisible(false);
    form.resetFields();
  };

  const handleSubmit = (formData) => {
    addNewUser(formData, {
      onSuccess: () => {
        handleCancel();
      },
      onError: (error) => applyFieldErrors(form, error),
    });
  };

  return (
    <>
      <Button type="primary" className="add-btn" onClick={showModal}>
        Add User
      </Button>
      <Modal
        title="Create New User"
        open={isModalVisible}
        onCancel={handleCancel}
        footer={null}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{
            name: "",
            email: "",
            password: "",
            password_confirmation: "",
            role: "admin",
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

          {/* H4: Role select (super_admin only) — creating a
              super_admin from the UI was previously impossible. */}
          {isSuperAdmin && (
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
          )}

          <Form.Item
            name="password"
            label="Password"
            rules={[
              { required: true, message: "Password is required" },
              { min: 8, message: "Password must be at least 8 characters" },
            ]}
          >
            <Input.Password placeholder="Enter password" allowClear />
          </Form.Item>

          <Form.Item
            name="password_confirmation"
            label="Confirm Password"
            dependencies={["password"]}
            rules={[
              { required: true, message: "Please confirm the password" },
              { min: 8, message: "Password must be at least 8 characters" },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue("password") === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(
                    new Error("Passwords do not match")
                  );
                },
              }),
            ]}
          >
            <Input.Password placeholder="Confirm password" allowClear />
          </Form.Item>

          <Button type="primary" htmlType="submit" loading={isPending} block>
            Add New User
          </Button>
        </Form>
      </Modal>
    </>
  );
};

export default CreateUser;
