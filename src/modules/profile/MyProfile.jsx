import { Button, Card, Form, Input, message } from "antd";
import { useContext, useEffect, useState } from "react";
import axiosInstance from "@/hooks/axiosInstance";
import {
  showApiError,
  applyFieldErrors,
  getRetryAfterSeconds,
} from "@/utils/api";
import { RateLimitAlert } from "@/components/RateLimitAlert";
import { UserContext } from "@/context/UserProvider";

// Round 2, Fix 3: My Profile — the signed-in admin's own data.
// The Users page is super_admin-only, so a plain admin had no way
// to edit their own name/email/password. This page calls
// PUT v1/profile (new backend endpoint).
//
// Field contract (Laravel convention, matching the Users edit form):
//   { name, email, current_password?, password?, password_confirmation? }
// A blank new password means "unchanged" — password fields are only
// sent when the user fills one in.
//
// NOTE: the user cookie is deliberately NOT rewritten here (see
// UserProvider) — rewriting it would reset a session cookie to the
// default lifetime and break "remember me". The context is updated
// so the header/avatar refresh immediately; the cookie refreshes
// at the next login.
function MyProfile() {
  const { user, setUser } = useContext(UserContext);
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [rateLimitSeconds, setRateLimitSeconds] = useState(0);

  // The context user may still be loading on first render.
  useEffect(() => {
    if (user) {
      form.setFieldsValue({ name: user.name || "", email: user.email || "" });
    }
  }, [user, form]);

  const onFinish = async (values) => {
    setLoading(true);
    setRateLimitSeconds(0);
    try {
      const payload = { name: values.name, email: values.email };
      if (values.new_password) {
        payload.current_password = values.current_password;
        payload.password = values.new_password;
        payload.password_confirmation = values.password_confirmation;
      }
      const response = await axiosInstance.put("v1/profile", payload);
      // The response carries the updated user (envelope already
      // unwrapped by the axios interceptor); fall back to merging
      // the submitted name/email into the context user.
      const updatedUser = response?.data?.user || response?.data || null;
      if (updatedUser && typeof updatedUser === "object") {
        setUser({ ...user, ...updatedUser });
      } else if (user) {
        setUser({ ...user, name: values.name, email: values.email });
      }
      message.success("Profile updated successfully!");
      form.setFieldsValue({
        current_password: "",
        new_password: "",
        password_confirmation: "",
      });
    } catch (error) {
      if (error?.response?.status === 429) {
        setRateLimitSeconds(error.retryAfterSeconds || getRetryAfterSeconds(error));
      }
      const bound = applyFieldErrors(form, error, {
        password: "new_password",
      });
      if (!bound) showApiError(error, "Failed to update profile.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="-mt-[17px]">
      <h1 className="text-2xl font-bold mb-4">My Profile</h1>
      <Card className="max-w-xl">
        <RateLimitAlert
          seconds={rateLimitSeconds}
          onExpire={() => setRateLimitSeconds(0)}
        />
        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          initialValues={{
            name: user?.name || "",
            email: user?.email || "",
          }}
        >
          <Form.Item
            name="name"
            label="Name"
            rules={[{ required: true, message: "Name is required" }]}
          >
            <Input placeholder="Enter your name" allowClear />
          </Form.Item>

          <Form.Item
            name="email"
            label="Email"
            rules={[
              { required: true, message: "Email is required" },
              { type: "email", message: "Please enter a valid email" },
            ]}
          >
            <Input placeholder="Enter your email" allowClear />
          </Form.Item>

          <Form.Item
            name="current_password"
            label="Current Password"
            dependencies={["new_password"]}
            help="Required only when changing your password"
            rules={[
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (getFieldValue("new_password") && !value) {
                    return Promise.reject(
                      new Error("Current password is required to change your password")
                    );
                  }
                  return Promise.resolve();
                },
              }),
            ]}
          >
            <Input.Password
              placeholder="Enter your current password"
              allowClear
            />
          </Form.Item>

          <Form.Item
            name="new_password"
            label="New Password"
            dependencies={["current_password"]}
            help="Leave blank to keep your current password"
            rules={[
              { min: 8, message: "Password must be at least 8 characters" },
            ]}
          >
            <Input.Password placeholder="Enter a new password" allowClear />
          </Form.Item>

          <Form.Item
            name="password_confirmation"
            label="Confirm New Password"
            dependencies={["new_password"]}
            rules={[
              ({ getFieldValue }) => ({
                validator(_, value) {
                  const next = getFieldValue("new_password");
                  if (next && value !== next) {
                    return Promise.reject(
                      new Error("The two passwords do not match!")
                    );
                  }
                  return Promise.resolve();
                },
              }),
            ]}
          >
            <Input.Password placeholder="Confirm your new password" allowClear />
          </Form.Item>

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              loading={loading}
              disabled={rateLimitSeconds > 0}
            >
              Update Profile
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </section>
  );
}

export default MyProfile;
