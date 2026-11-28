import { Button, Form, Input, Modal, InputNumber, Row, Col, Upload } from "antd";
import { useState } from "react";
import { useCreateProductHook } from "./hooks/useCreateProductHook";
import { applyFieldErrors } from "@/utils/api";
import { UploadOutlined } from "@ant-design/icons";

const CreateProduct = () => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [form] = Form.useForm();
  const { mutate: addNewProduct, isPending } = useCreateProductHook();

  const showModal = () => {
    setIsModalVisible(true);
  };

  const handleCancel = () => {
    setIsModalVisible(false);
    form.resetFields();
  };

  const handleSubmit = (formData) => {
    // The backend expects multipart data (image is a file).
    // Previously the raw form object (with the Upload fileList) was
    // sent as JSON, so the image never arrived.
    const payload = new FormData();
    payload.append("name", formData.name);
    if (formData.description) {
      payload.append("description", formData.description);
    }
    payload.append("price", formData.price);
    payload.append("stock", formData.stock);
    if (formData.image && formData.image[0]?.originFileObj) {
      payload.append("image", formData.image[0].originFileObj);
    }

    addNewProduct(payload, {
      onSuccess: () => {
        handleCancel();
      },
      onError: (error) => applyFieldErrors(form, error),
    });
  };

  return (
    <>
      <Button type="primary" className="add-btn" onClick={showModal}>
        Add Product
      </Button>
      <Modal
        title="Create New Product"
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
            description: "",
            price: null,
            stock: null,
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

          <Form.Item name="description" label="Description">
            <Input.TextArea placeholder="Enter description" allowClear rows={3} />
          </Form.Item>

          <Form.Item
            name="image"
            label="Upload Image"
            valuePropName="fileList"
            getValueFromEvent={(e) => e?.fileList || []}
          >
            <Upload listType="picture" maxCount={1} beforeUpload={() => false}>
              <Button icon={<UploadOutlined />}>Click to Upload</Button>
            </Upload>
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="price"
                label="Price"
                rules={[{ required: true, message: "Price is required" }]}
              >
                <InputNumber placeholder="Enter price" style={{ width: "100%" }} min={0} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="stock"
                label="Stock"
                rules={[{ required: true, message: "Stock is required" }]}
              >
                <InputNumber placeholder="Enter stock" style={{ width: "100%" }} min={0} />
              </Form.Item>
            </Col>
          </Row>

          <Button type="primary" htmlType="submit" loading={isPending} block>
            Add Product
          </Button>
        </Form>
      </Modal>
    </>
  );
};

export default CreateProduct;
