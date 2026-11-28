import { Button, Form, Input, Modal } from "antd";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import axiosInstance from "@/hooks/axiosInstance";
import { showApiError, applyFieldErrors } from "@/utils/api";
import { message } from "antd";
import { EditFilled, MinusCircleOutlined, PlusOutlined } from "@ant-design/icons";

// The 4 array fields are arrays of strings — Form.List of string inputs.
// On update all fields are optional, so empty lists are allowed.
const stringListField = (name, label) => (
  <Form.Item label={label}>
    <Form.List name={name}>
      {(fields, { add, remove }) => (
        <>
          {fields.map(({ key, name: fieldName, ...restField }) => (
            <div key={key} className="flex gap-2 mb-2 items-center">
              <Form.Item {...restField} name={fieldName} className="flex-1 mb-0">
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
          </Form.Item>
        </>
      )}
    </Form.List>
  </Form.Item>
);

// `label` / `buttonType` / `disabled` let the HeroSection page reuse
// this same modal as a prominent labelled top-level Edit button
// (round 2, Fix 1). Defaults keep the old icon-only table button.
const UpdateHeroSection = ({ heroSection, label, buttonType = "primary", disabled }) => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [form] = Form.useForm();
  const queryClient = useQueryClient();

  const updateHeroSection = useMutation({
    mutationFn: (values) =>
      axiosInstance.post(`v1/hero-section/update/${heroSection.id}`, values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["heroSection"] });
      message.success("Hero section updated successfully!");
      setIsModalVisible(false);
    },
    onError: (error) => {
      applyFieldErrors(form, error);
      showApiError(error, "Failed to update hero section.");
    },
  });

  const handleCancel = () => {
    setIsModalVisible(false);
    form.resetFields();
  };

  return (
    <>
      <Button
        size="middle"
        type={buttonType}
        title="Edit Hero Section"
        disabled={disabled}
        onClick={() => setIsModalVisible(true)}
      >
        <EditFilled />
        {label ? ` ${label}` : null}
      </Button>
      <Modal
        title="Update Hero Section"
        open={isModalVisible}
        onCancel={handleCancel}
        footer={null}
        style={{ top: 20 }}
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={(values) => updateHeroSection.mutate(values)}
          initialValues={{
            logo: heroSection?.logo || "",
            best_auctions: heroSection?.best_auctions || [],
            categories: heroSection?.categories || [],
            navbar_links: heroSection?.navbar_links || [],
            contact_numbers: heroSection?.contact_numbers || [],
          }}
        >
          <Form.Item name="logo" label="Logo">
            <Input placeholder="Enter logo URL or text" allowClear />
          </Form.Item>
          {stringListField("best_auctions", "Best Auctions")}
          {stringListField("categories", "Categories")}
          {stringListField("navbar_links", "Navbar Links")}
          {stringListField("contact_numbers", "Contact Numbers")}
          <Button
            type="primary"
            htmlType="submit"
            loading={updateHeroSection.isPending}
            block
          >
            Update Hero Section
          </Button>
        </Form>
      </Modal>
    </>
  );
};

export default UpdateHeroSection;
