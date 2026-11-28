import {
  Button,
  Form,
  Input,
  Modal,
  DatePicker,
  InputNumber,
  Row,
  Col,
  Upload,
  Select,
  Switch,
} from "antd";
import { useState } from "react";
import { useCreateAuctionHook } from "./hooks/useCreateAuctionHook";
import { applyFieldErrors } from "@/utils/api";
import dayjs from "dayjs";
import { UploadOutlined } from "@ant-design/icons";
import { useGetCategoriesHook } from "../categories/hooks/useGetCategoriesHook";

// end_time must be after start_time (also enforced by the backend).
const endTimeAfterStartRule = ({ getFieldValue }) => ({
  validator(_, value) {
    const start = getFieldValue("start_time");
    if (!value || !start || dayjs(value).isAfter(dayjs(start))) {
      return Promise.resolve();
    }
    return Promise.reject(new Error("End time must be after start time"));
  },
});

const CreateAuction = () => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [form] = Form.useForm();
  const { mutate: addNewAuction, isPending } = useCreateAuctionHook();

  const showModal = () => {
    setIsModalVisible(true);
  };

  const handleCancel = () => {
    setIsModalVisible(false);
    form.resetFields();
  };

  const { categories, isLoading: categoriesIsLoading } =
    useGetCategoriesHook();

  const handleSubmit = (formData) => {
    const formattedData = new FormData();
    const appendIf = (key, value) => {
      if (value !== undefined && value !== null && value !== "") {
        formattedData.append(key, value);
      }
    };

    formattedData.append("title", formData.title);
    formattedData.append("description", formData.description);
    formattedData.append("starting_price", formData.starting_price);
    formattedData.append("category_id", formData.category_id);
    formattedData.append("status", formData.status || "active");
    formattedData.append(
      "anti_sniping_enabled",
      formData.anti_sniping_enabled ? "1" : "0"
    );
    appendIf("reserve_price", formData.reserve_price);
    appendIf("extend_minutes", formData.extend_minutes);
    appendIf("paymentLink", formData.paymentLink);
    appendIf(
      "start_time",
      formData.start_time
        ? dayjs(formData.start_time).format("YYYY-MM-DD HH:mm:ss")
        : null
    );
    appendIf(
      "end_time",
      formData.end_time
        ? dayjs(formData.end_time).format("YYYY-MM-DD HH:mm:ss")
        : null
    );

    if (formData.images && formData.images.length > 0) {
      formData.images.forEach((file, index) => {
        if (file.originFileObj) {
          formattedData.append(`images[${index}]`, file.originFileObj);
        }
      });
    }

    addNewAuction(formattedData, {
      onSuccess: () => {
        handleCancel();
      },
      onError: (error) => applyFieldErrors(form, error),
    });
  };

  return (
    <>
      <Button type="primary" className="add-btn" onClick={showModal}>
        Add Auction
      </Button>
      <Modal
        title="Create New Auction"
        open={isModalVisible}
        onCancel={handleCancel}
        footer={null}
        style={{ top: 20 }}
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{
            title: "",
            description: "",
            images: [],
            starting_price: null,
            reserve_price: null,
            start_time: null,
            end_time: null,
            category_id: null,
            paymentLink: null,
            status: "active",
            anti_sniping_enabled: true,
            extend_minutes: 5,
          }}
        >
          <Form.Item
            name="title"
            label="Title"
            rules={[{ required: true, message: "Title is required" }]}
          >
            <Input placeholder="Enter title" allowClear />
          </Form.Item>

          <Form.Item
            name="description"
            label="Description"
            rules={[{ required: true, message: "Description is required" }]}
          >
            <Input.TextArea
              placeholder="Enter description"
              allowClear
              rows={3}
            />
          </Form.Item>

          <Form.Item
            name="category_id"
            label="Category"
            rules={[{ required: true, message: "Please select a category" }]}
          >
            <Select
              placeholder="Select a category"
              loading={categoriesIsLoading}
              allowClear
              options={
                categories?.map((cat) => ({
                  label: cat.name,
                  value: cat.id,
                })) || []
              }
            />
          </Form.Item>

          <Form.Item name="paymentLink" label="Payment Link">
            <Input placeholder="Enter payment link (optional)" allowClear />
          </Form.Item>

          <Form.Item
            name="status"
            label="Status"
            rules={[{ required: true, message: "Status is required" }]}
          >
            <Select
              placeholder="Select a status"
              options={[
                { label: "Draft", value: "draft" },
                { label: "Scheduled", value: "scheduled" },
                { label: "Active", value: "active" },
              ]}
            />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="starting_price"
                label="Starting Price"
                rules={[
                  { required: true, message: "Starting Price is required" },
                ]}
              >
                <InputNumber
                  placeholder="Enter starting price"
                  style={{ width: "100%" }}
                  min={0}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="reserve_price" label="Reserve Price (optional)">
                <InputNumber
                  placeholder="Enter reserve price"
                  style={{ width: "100%" }}
                  min={0}
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="anti_sniping_enabled"
                label="Anti-Sniping"
                valuePropName="checked"
              >
                <Switch />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="extend_minutes"
                label="Extend Minutes (1-30)"
                rules={[
                  {
                    type: "number",
                    min: 1,
                    max: 30,
                    message: "Extend minutes must be between 1 and 30",
                  },
                ]}
              >
                <InputNumber
                  placeholder="5"
                  style={{ width: "100%" }}
                  min={1}
                  max={30}
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="start_time"
                label="Start Time"
                rules={[{ required: true, message: "Start Time is required" }]}
              >
                <DatePicker showTime style={{ width: "100%" }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="end_time"
                label="End Time"
                rules={[
                  { required: true, message: "End Time is required" },
                  endTimeAfterStartRule,
                ]}
              >
                <DatePicker showTime style={{ width: "100%" }} />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="images"
            label="Upload Images"
            valuePropName="fileList"
            getValueFromEvent={(e) => e?.fileList || []}
            rules={[
              { required: true, message: "Please upload at least one image" },
            ]}
          >
            <Upload
              listType="picture-card"
              beforeUpload={() => false}
              multiple
            >
              <Button icon={<UploadOutlined />}>Upload</Button>
            </Upload>
          </Form.Item>

          <Button type="primary" htmlType="submit" loading={isPending} block>
            Add Auction
          </Button>
        </Form>
      </Modal>
    </>
  );
};

export default CreateAuction;
