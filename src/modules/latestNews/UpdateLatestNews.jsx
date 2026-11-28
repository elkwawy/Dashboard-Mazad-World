import { Button, Form, Input, Modal, DatePicker } from "antd";
import { useState } from "react";
import { useUpdateLatestNewsHook } from "./hooks/useUpdateLatestNewsHook";
import { applyFieldErrors } from "@/utils/api";
import { EditFilled } from "@ant-design/icons";
import dayjs from "dayjs";

const UpdateLatestNews = ({ news }) => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [form] = Form.useForm();
  const { mutate: updateNews, isPending } = useUpdateLatestNewsHook();

  const showModal = () => {
    setIsModalVisible(true);
  };

  const handleCancel = () => {
    setIsModalVisible(false);
    form.resetFields();
  };

  const handleSubmit = (formData) => {
    // image is a plain string URL (not a file upload); date and
    // published_at are optional, so omit them when empty.
    const formattedData = {
      title: formData.title,
      description: formData.description,
    };
    if (formData.image) formattedData.image = formData.image;
    if (formData.date) {
      formattedData.date = dayjs(formData.date).format("YYYY-MM-DD");
    }
    if (formData.published_at) {
      formattedData.published_at = dayjs(formData.published_at).format(
        "YYYY-MM-DD HH:mm:ss"
      );
    }

    updateNews(
      { newsId: news.id, newsData: formattedData },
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
        title="Edit News"
        onClick={showModal}
      >
        <EditFilled />
      </Button>
      <Modal
        title="Update News"
        open={isModalVisible}
        onCancel={handleCancel}
        footer={null}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{
            title: news.title || "",
            description: news.description || "",
            image: news.image || "",
            date: news.date ? dayjs(news.date) : null,
            published_at: news.published_at ? dayjs(news.published_at) : null,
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
            name="image"
            label="Image URL"
            rules={[
              {
                type: "url",
                message: "Please enter a valid image URL (e.g. https://…/image.jpg)",
              },
            ]}
            extra="The backend stores the image as a URL (no file upload for news) — a broken URL means a broken image."
          >
            <Input placeholder="Enter image URL" allowClear />
          </Form.Item>

          <Form.Item name="date" label="Date">
            <DatePicker style={{ width: "100%" }} />
          </Form.Item>

          <Form.Item name="published_at" label="Published At">
            <DatePicker showTime style={{ width: "100%" }} />
          </Form.Item>

          <Button type="primary" htmlType="submit" loading={isPending} block>
            Update News
          </Button>
        </Form>
      </Modal>
    </>
  );
};

export default UpdateLatestNews;
