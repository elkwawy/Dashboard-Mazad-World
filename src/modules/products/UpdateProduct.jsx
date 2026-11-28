import { Button, Form, Input, Modal, InputNumber, Row, Col, Upload } from "antd";
import { useState } from "react";
import { useUpdateProductHook } from "./hooks/useUpdateProductHook";
import { applyFieldErrors } from "@/utils/api";
import { EditFilled, UploadOutlined } from "@ant-design/icons";

const UpdateProduct = ({ product }) => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [form] = Form.useForm();
  const { mutate: updateProduct, isPending } = useUpdateProductHook();

  const showModal = () => {
    setIsModalVisible(true);
    form.setFieldsValue({
      name: product.name || "",
      description: product.description || "",
      price: product.price ?? null,
      stock: product.stock ?? null,
      image: product.image
        ? [{ uid: "-1", name: "Current Image", url: product.image }]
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
    if (formData.description) {
      payload.append("description", formData.description);
    }
    if (formData.price !== null && formData.price !== undefined) {
      payload.append("price", formData.price);
    }
    if (formData.stock !== null && formData.stock !== undefined) {
      payload.append("stock", formData.stock);
    }
    if (formData.image && formData.image[0]?.originFileObj) {
      payload.append("image", formData.image[0].originFileObj);
    }

    updateProduct(
      { productId: product.id, productData: payload },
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
        title="Edit Product"
        onClick={showModal}
      >
        <EditFilled />
      </Button>
      <Modal
        title="Update Product"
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

          <Form.Item name="description" label="Description">
            <Input.TextArea
              placeholder="Enter description"
              allowClear
              rows={3}
            />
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
                <InputNumber
                  placeholder="Enter price"
                  style={{ width: "100%" }}
                  min={0}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="stock"
                label="Stock"
                rules={[{ required: true, message: "Stock is required" }]}
              >
                <InputNumber
                  placeholder="Enter stock"
                  style={{ width: "100%" }}
                  min={0}
                />
              </Form.Item>
            </Col>
          </Row>

          <Button type="primary" htmlType="submit" loading={isPending} block>
            Update Product
          </Button>
        </Form>
      </Modal>
    </>
  );
};

export default UpdateProduct;
