import { Button, Form, Input, InputNumber, Modal, Select, Upload } from "antd";
import { useState } from "react";
import { useUpdateSellerHook } from "./hooks/useUpdateSellerHook";
import { applyFieldErrors } from "@/utils/api";
import { EditFilled, UploadOutlined } from "@ant-design/icons";

const { Option } = Select;

const UpdateSeller = ({ seller }) => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [form] = Form.useForm();
  const { mutate: updateSeller, isPending } = useUpdateSellerHook();

  const showModal = () => {
    setIsModalVisible(true);
    form.setFieldsValue({
      name: seller.name || "",
      // The API returns status as a boolean; the Select uses 1/0.
      status: seller.status === true || seller.status === 1 || seller.status === "1" ? 1 : 0,
      startcount: seller.startcount ?? null,
      countReviews: seller.countReviews ?? null,
      image: seller.image
        ? [{ uid: "-1", name: "Current Image", url: seller.image }]
        : [],
    });
  };

  const handleCancel = () => {
    setIsModalVisible(false);
    form.resetFields();
  };

  const handleSubmit = (formData) => {
    const payload = new FormData();
    payload.append("name", formData.name);
    payload.append("status", formData.status ? "1" : "0");
    if (formData.startcount !== null && formData.startcount !== undefined) {
      payload.append("startcount", formData.startcount);
    }
    if (formData.countReviews !== null && formData.countReviews !== undefined) {
      payload.append("countReviews", formData.countReviews);
    }
    if (formData.image && formData.image[0]?.originFileObj) {
      payload.append("image", formData.image[0].originFileObj);
    }

    updateSeller(
      { sellerId: seller.id, sellerData: payload },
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
        title="Edit seller"
        onClick={showModal}
      >
        <EditFilled />
      </Button>
      <Modal
        title="Update Seller"
        open={isModalVisible}
        onCancel={handleCancel}
        footer={null}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Form.Item
            name="name"
            label="Name"
            rules={[{ required: true, message: "Name is required" }]}
          >
            <Input placeholder="Enter name" allowClear />
          </Form.Item>

          <Form.Item
            name="status"
            label="Status"
            rules={[{ required: true, message: "Status is required" }]}
          >
            <Select placeholder="Select status" allowClear>
              <Option value={1}>Active</Option>
              <Option value={0}>Inactive</Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="startcount"
            label="Start Count"
          >
            <InputNumber
              placeholder="Enter start count"
              style={{ width: "100%" }}
              min={0}
            />
          </Form.Item>

          <Form.Item
            name="countReviews"
            label="Count Reviews"
          >
            <InputNumber
              placeholder="Enter count reviews"
              style={{ width: "100%" }}
              min={0}
            />
          </Form.Item>

          <Form.Item
            name="image"
            label="Image"
            valuePropName="fileList"
            getValueFromEvent={(e) => e?.fileList || []}
          >
            <Upload listType="picture" maxCount={1} beforeUpload={() => false}>
              <Button icon={<UploadOutlined />}>Upload Image</Button>
            </Upload>
          </Form.Item>

          <Button type="primary" htmlType="submit" loading={isPending} block>
            Update Seller
          </Button>
        </Form>
      </Modal>
    </>
  );
};

export default UpdateSeller;
