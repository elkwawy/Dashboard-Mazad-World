import { Button, Form, Input, InputNumber, Modal, Select, Upload } from "antd";
import { useState } from "react";
import { useCreateSellerHook } from "./hooks/useCreateSellerHook";
import { applyFieldErrors } from "@/utils/api";
import { UploadOutlined } from "@ant-design/icons";

const { Option } = Select;

const CreateSeller = () => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [form] = Form.useForm();
  const { mutate: addNewSeller, isPending } = useCreateSellerHook();

  const showModal = () => {
    setIsModalVisible(true);
  };

  const handleCancel = () => {
    setIsModalVisible(false);
    form.resetFields();
  };

  const handleSubmit = (formData) => {
    // The backend expects multipart data (image is a file) and
    // status as a boolean: FormData "1"/"0" passes Laravel's
    // boolean rule, while the string "true"/"false" does not.
    const payload = new FormData();
    payload.append("name", formData.name);
    payload.append("status", formData.status ? "1" : "0");
    payload.append("startcount", formData.startcount);
    payload.append("countReviews", formData.countReviews);
    if (formData.image && formData.image[0]?.originFileObj) {
      payload.append("image", formData.image[0].originFileObj);
    }

    addNewSeller(payload, {
      onSuccess: () => {
        handleCancel();
      },
      onError: (error) => applyFieldErrors(form, error),
    });
  };

  return (
    <>
      <Button type="primary" className="add-btn" onClick={showModal}>
        Add Seller
      </Button>
      <Modal
        title="Create New Seller"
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
            status: null,
            startcount: null,
            countReviews: null,
            image: [],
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
            rules={[{ required: true, message: "Start count is required" }]}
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
            rules={[{ required: true, message: "Count reviews is required" }]}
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
            Add New Seller
          </Button>
        </Form>
      </Modal>
    </>
  );
};

export default CreateSeller;
