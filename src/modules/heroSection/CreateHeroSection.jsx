import { Button, Form, Input, Modal } from "antd";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import axiosInstance from "@/hooks/axiosInstance";
import { showApiError, applyFieldErrors } from "@/utils/api";
import { message } from "antd";
import { MinusCircleOutlined, PlusOutlined } from "@ant-design/icons";

// The 4 array fields are arrays of strings — Form.List of string inputs.
const stringListField = (name, label, required = true) => (
  <Form.Item label={label} required={required}>
    <Form.List
      name={name}
      rules={[
        {
          validator: async (_, value) => {
            if (required && (!value || value.length < 1)) {
              return Promise.reject(new Error(`Please add at least one ${label.toLowerCase()}`));
            }
            return Promise.resolve();
          },
        },
      ]}
    >
      {(fields, { add, remove }, { errors }) => (
        <>
          {fields.map(({ key, name: fieldName, ...restField }) => (
            <div key={key} className="flex gap-2 mb-2 items-center">
              <Form.Item
                {...restField}
                name={fieldName}
                rules={[{ required: true, message: "This field is required" }]}
                className="flex-1 mb-0"
              >
                <Input placeholder={`Enter ${label.toLowerCase().slice(0, -1)}`} allowClear />
              </Form.Item>
              <Button
                type="text"
                danger
                icon={<MinusCircleOutlined />}
                onClick={() => remove(fieldName)}
              />
            </div>
          ))}
          <Form.Item className="mb-0">
            <Button
              type="dashed"
              onClick={() => add("")}
              block
              icon={<PlusOutlined />}
            >
              Add {label}
            </Button>
            <Form.ErrorList errors={errors} />
          </Form.Item>
        </>
      )}
    </Form.List>
  </Form.Item>
);

const CreateHeroSection = () => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [form] = Form.useForm();
  const queryClient = useQueryClient();

  const createHeroSection = useMutation({
    mutationFn: (values) => axiosInstance.post("v1/hero-section/create", values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["heroSection"] });
      message.success("Hero section created successfully!");
      setIsModalVisible(false);
      form.resetFields();
    },
    onError: (error) => {
      applyFieldErrors(form, error);
      showApiError(error, "Failed to create hero section.");
    },
  });

  const handleCancel = () => {
    setIsModalVisible(false);
    form.resetFields();
  };

  return (
    <>
      <Button type="primary" className="add-btn" onClick={() => setIsModalVisible(true)}>
        Add Hero Section
      </Button>
      <Modal
        title="Create Hero Section"
        open={isModalVisible}
        onCancel={handleCancel}
        footer={null}
        style={{ top: 20 }}
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={(values) => createHeroSection.mutate(values)}
          initialValues={{
            logo: "",
            best_auctions: [""],
            categories: [""],
            navbar_links: [""],
            contact_numbers: [""],
          }}
        >
          <Form.Item
            name="logo"
            label="Logo"
            rules={[{ required: true, message: "Logo is required" }]}
          >
            <Input placeholder="Enter logo URL or text" allowClear />
          </Form.Item>
          {stringListField("best_auctions", "Best Auctions")}
          {stringListField("categories", "Categories")}
          {stringListField("navbar_links", "Navbar Links")}
          {stringListField("contact_numbers", "Contact Numbers")}
          <Button
            type="primary"
            htmlType="submit"
            loading={createHeroSection.isPending}
            block
          >
            Add Hero Section
          </Button>
        </Form>
      </Modal>
    </>
  );
};

export default CreateHeroSection;
