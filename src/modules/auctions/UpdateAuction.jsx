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
import { useUpdateAuctionHook } from "./hooks/useUpdateAuctionHook";
import { applyFieldErrors } from "@/utils/api";
import { EditFilled, UploadOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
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

const UpdateAuction = ({ auction }) => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [form] = Form.useForm();

  // H5: once an auction has bids, the backend freezes starting price,
  // end time and reserve price (409 on change) — disable them here
  // with a hint instead of letting the admin fill the whole form
  // and fail at submit. bids_count comes from AuctionResource.
  const hasBids = (auction.bids_count ?? 0) > 0;
  const frozenHelp = hasBids
    ? "Frozen — this auction already has bids, so this field can no longer be changed."
    : undefined;

  const { mutate: updateAuction, isPending } = useUpdateAuctionHook();
  const { categories, isLoading: isCategoriesLoading } =
    useGetCategoriesHook();

  const showModal = () => {
    setIsModalVisible(true);
  };

  const handleCancel = () => {
    setIsModalVisible(false);
    form.resetFields();
  };

  const handleSubmit = (formData) => {
    const formattedData = new FormData();
    const appendIf = (key, value) => {
      if (value !== undefined && value !== null && value !== "") {
        formattedData.append(key, value);
      }
    };

    formattedData.append("title", formData.title);
    formattedData.append("description", formData.description);
    // H5: frozen fields are not sent at all when the auction has bids
    // (the backend keeps their current values).
    if (!hasBids) {
      formattedData.append("starting_price", formData.starting_price);
    }
    formattedData.append("category_id", formData.category_id);
    formattedData.append("status", formData.status);
    formattedData.append(
      "anti_sniping_enabled",
      formData.anti_sniping_enabled ? "1" : "0"
    );
    if (!hasBids) {
      appendIf("reserve_price", formData.reserve_price);
    }
    appendIf("extend_minutes", formData.extend_minutes);
    appendIf("paymentLink", formData.paymentLink);
    appendIf(
      "start_time",
      formData.start_time
        ? dayjs(formData.start_time).format("YYYY-MM-DD HH:mm:ss")
        : null
    );
    if (!hasBids) {
      appendIf(
        "end_time",
        formData.end_time
          ? dayjs(formData.end_time).format("YYYY-MM-DD HH:mm:ss")
          : null
      );
    }

    // B22: image management. Existing images are the fileList entries
    // without an originFileObj (their url is exactly the value the
    // API returned in the auction's `images` array); new uploads
    // carry originFileObj. Send the kept images as existing_images[]
    // plus new files as images[] — and send NEITHER field when
    // nothing image-related changed, so the backend keeps all images.
    const fileList = formData.images || [];
    const keptImages = fileList.filter((f) => !f.originFileObj);
    const newImages = fileList.filter((f) => f.originFileObj);
    const originalImages = auction.images || [];
    const imagesChanged =
      newImages.length > 0 || keptImages.length !== originalImages.length;
    if (imagesChanged) {
      keptImages.forEach((file, index) => {
        formattedData.append(`existing_images[${index}]`, file.url || file.name);
      });
      newImages.forEach((file, index) => {
        formattedData.append(`images[${index}]`, file.originFileObj);
      });
    }

    updateAuction(
      { auctionId: auction.id, auctionData: formattedData },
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
      <Button size="middle" type="primary" title="Edit Auction" onClick={showModal}>
        <EditFilled />
      </Button>
      <Modal
        title="Update Auction"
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
            title: auction.title || "",
            description: auction.description || "",
            starting_price: auction.starting_price ?? null,
            reserve_price: auction.reserve_price ?? null,
            start_time: auction.start_time ? dayjs(auction.start_time) : null,
            end_time: auction.end_time ? dayjs(auction.end_time) : null,
            category_id: auction.category_id || null,
            paymentLink: auction.paymentLink || null,
            status: auction.status || "active",
            anti_sniping_enabled: auction.anti_sniping_enabled ?? true,
            extend_minutes: auction.extend_minutes ?? 5,
            images: auction.images
              ? auction.images.map((img, index) => ({
                  uid: `${index}`,
                  name: `image-${index}`,
                  status: "done",
                  url: img,
                }))
              : [],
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
            <Input.TextArea placeholder="Enter description" allowClear rows={3} />
          </Form.Item>

          <Form.Item
            name="category_id"
            label="Category"
            rules={[{ required: true, message: "Category is required" }]}
          >
            <Select
              placeholder="Select a category"
              loading={isCategoriesLoading}
              allowClear
              showSearch
              optionFilterProp="label"
            >
              {categories?.map((cat) => (
                <Select.Option key={cat.id} value={cat.id} label={cat.name}>
                  {cat.name}
                </Select.Option>
              ))}
            </Select>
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
                { label: "Ended", value: "ended" },
                { label: "Awaiting Payment", value: "awaiting_payment" },
                { label: "Completed", value: "completed" },
              ]}
            />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="starting_price"
                label="Starting Price"
                help={frozenHelp}
                rules={[
                  { required: true, message: "Starting Price is required" },
                ]}
              >
                <InputNumber placeholder="Enter starting price" style={{ width: "100%" }} min={0} disabled={hasBids} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="reserve_price" label="Reserve Price (optional)" help={frozenHelp}>
                <InputNumber
                  placeholder="Enter reserve price"
                  style={{ width: "100%" }}
                  min={0}
                  disabled={hasBids}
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
                help={frozenHelp}
                rules={[
                  { required: true, message: "End Time is required" },
                  endTimeAfterStartRule,
                ]}
              >
                <DatePicker showTime style={{ width: "100%" }} disabled={hasBids} />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="images"
            label="Upload Images"
            valuePropName="fileList"
            getValueFromEvent={(e) => e?.fileList || []}
            rules={[{ required: true, message: "Please upload at least one image" }]}
            extra="Remove an image to delete it, or add new ones — kept images are sent back as-is."
          >
            <Upload
              listType="picture-card"
              beforeUpload={() => false}
              multiple
              defaultFileList={[]}
            >
              <Button icon={<UploadOutlined />}>Upload</Button>
            </Upload>
          </Form.Item>

          <Button type="primary" htmlType="submit" loading={isPending} block>
            Update Auction
          </Button>
        </Form>
      </Modal>
    </>
  );
};

export default UpdateAuction;
