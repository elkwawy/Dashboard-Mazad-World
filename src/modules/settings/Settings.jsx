import { Row, Col, Card, Spin, Form, InputNumber, Button, Table, Alert, Tag } from "antd";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axiosInstance from "@/hooks/axiosInstance";
import { showApiError, getErrorMessage, applyFieldErrors } from "@/utils/api";
import { useEffect } from "react";
import { message } from "antd";
import { MinusCircleOutlined, PlusOutlined } from "@ant-design/icons";

// B31: fraud-detection threshold keys, discovered from the backend
// (PlatformSetting seeds — migration 000029 + FraudDetectionService):
//   fraud_velocity_threshold      — max bids allowed in the window
//   fraud_velocity_window_minutes — the velocity window, in minutes
//   fraud_new_account_age_hours   — "new account" age, in hours
//   fraud_new_account_amount      — bid amount that flags a new account
// The backend contract is PUT /v1/settings/fraud-thresholds with the
// same keys, each a positive integer, super_admin only. NOTE: at the
// time this UI was built that endpoint was not yet in routes/api.php
// — the form codes against the contract and the coordinator verifies
// it once the backend agent adds it.
const FRAUD_THRESHOLD_FIELDS = [
  { key: "fraud_velocity_threshold", label: "Max bids in window", unit: "bids" },
  { key: "fraud_velocity_window_minutes", label: "Velocity window", unit: "minutes" },
  { key: "fraud_new_account_age_hours", label: "New account age", unit: "hours" },
  { key: "fraud_new_account_amount", label: "New account amount limit", unit: "" },
];

const prettyKey = (key) =>
  key.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

function Settings() {
  const queryClient = useQueryClient();
  const [commissionForm] = Form.useForm();
  const [tiersForm] = Form.useForm();
  const [fraudForm] = Form.useForm();

  // GET v1/settings — flat object of platform settings.
  const {
    data: settings,
    isLoading,
    error,
    refetch: refetchSettings,
  } = useQuery({
    queryKey: ["settings"],
    queryFn: async () => {
      const res = await axiosInstance.get("v1/settings");
      return res.data ?? {};
    },
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
  });

  // Fill all three forms once the settings arrive.
  useEffect(() => {
    if (!settings) return;
    commissionForm.setFieldsValue({
      commission_total_percent: Number(settings.commission_total_percent),
      commission_buyer_percent: Number(settings.commission_buyer_percent),
      commission_seller_percent: Number(settings.commission_seller_percent),
    });
    const tiers = Array.isArray(settings.auto_bid_tiers)
      ? settings.auto_bid_tiers
      : [];
    tiersForm.setFieldsValue({
      tiers: tiers.length > 0 ? tiers : [{ max: null, step: 10 }],
    });
    const fraudValues = {};
    FRAUD_THRESHOLD_FIELDS.forEach(({ key }) => {
      if (settings[key] !== undefined && settings[key] !== null) {
        fraudValues[key] = Number(settings[key]);
      }
    });
    fraudForm.setFieldsValue(fraudValues);
  }, [settings, commissionForm, tiersForm, fraudForm]);

  const updateCommission = useMutation({
    mutationFn: (values) =>
      axiosInstance.put("v1/settings/commission", values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["settings"] });
      message.success("Commission settings updated!");
    },
    onError: (error) => {
      // H2: bind 422 field errors to the commission form.
      applyFieldErrors(commissionForm, error);
      showApiError(error, "Failed to update commission settings.");
    },
  });

  const updateTiers = useMutation({
    mutationFn: (values) =>
      axiosInstance.put("v1/settings/auto-bid-tiers", values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["settings"] });
      message.success("Auto-bid tiers updated!");
    },
    onError: (error) => {
      applyFieldErrors(tiersForm, error);
      showApiError(error, "Failed to update auto-bid tiers.");
    },
  });

  const updateFraudThresholds = useMutation({
    mutationFn: (values) =>
      axiosInstance.put("v1/settings/fraud-thresholds", values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["settings"] });
      message.success("Fraud thresholds updated!");
    },
    onError: (error) => {
      applyFieldErrors(fraudForm, error);
      showApiError(error, "Failed to update fraud thresholds.");
    },
  });

  // M7: buyer + seller must equal total (±0.01) — checked client-side
  // before submit, not as a 422 toast afterwards.
  const handleCommissionSubmit = (values) => {
    const total = Number(values.commission_total_percent);
    const sum =
      Number(values.commission_buyer_percent) +
      Number(values.commission_seller_percent);
    if (Math.abs(sum - total) > 0.01) {
      commissionForm.setFields([
        {
          name: "commission_buyer_percent",
          errors: [`Buyer % + Seller % (${sum}) must equal Total % (${total}).`],
        },
        {
          name: "commission_seller_percent",
          errors: [`Buyer % + Seller % (${sum}) must equal Total % (${total}).`],
        },
      ]);
      message.error("Buyer % + Seller % must equal Total %.");
      return;
    }
    updateCommission.mutate(values);
  };

  const handleTiersSubmit = (values) => {
    const rows = values.tiers || [];
    // M8: tier maxes must ascend — checked client-side before submit.
    const maxes = rows.slice(0, -1).map((row) => row.max);
    for (let i = 1; i < maxes.length; i++) {
      if (maxes[i] == null || maxes[i - 1] == null || maxes[i] <= maxes[i - 1]) {
        tiersForm.setFields([
          {
            name: ["tiers", i, "max"],
            errors: ["Tier max values must be in strictly ascending order."],
          },
        ]);
        message.error("Tier max values must be in strictly ascending order.");
        return;
      }
    }
    // Backend requires the LAST tier's max to be null and ascending
    // maxes — force the last row's max to null on submit.
    const tiers = rows.map((row, index) => ({
      max: index === rows.length - 1 ? null : row.max ?? null,
      step: row.step,
    }));
    updateTiers.mutate({ tiers });
  };

  // L12: "All Settings" as readable label/value rows, not raw JSON.
  const renderSettingValue = (key, value) => {
    if (key === "auto_bid_tiers" && Array.isArray(value)) {
      return value.length === 0
        ? "—"
        : value
            .map((t) => `up to ${t.max ?? "∞"} → step ${t.step}`)
            .join("; ");
    }
    if (typeof value === "object" && value !== null) {
      return JSON.stringify(value);
    }
    if (String(key).includes("percent")) return `${value}%`;
    if (key === "fraud_velocity_threshold") return `${value} bids`;
    if (key === "fraud_velocity_window_minutes") return `${value} minutes`;
    if (key === "fraud_new_account_age_hours") return `${value} hours`;
    return String(value ?? "—");
  };

  const allSettingsRows = settings
    ? Object.entries(settings).map(([key, value]) => ({
        key,
        label: prettyKey(key),
        value: renderSettingValue(key, value),
      }))
    : [];

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-[55vh]">
        <Spin size="large" />
      </div>
    );
  }

  // M9: on fetch failure the forms are empty — saving them would be a
  // guaranteed 422. Disable every save button and offer a Retry.
  const settingsFailed = !!error;

  return (
    <section className="-mt-[17px]">
      <h1 className="text-2xl font-bold mb-4">Settings</h1>

      {error && (
        <Alert
          type="error"
          showIcon
          className="mb-4"
          message="Could not load settings"
          description={getErrorMessage(error)}
          action={
            <Button size="small" onClick={() => refetchSettings()}>
              Retry
            </Button>
          }
        />
      )}

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={12}>
          <Card title="Commission">
            <Form
              form={commissionForm}
              layout="vertical"
              onFinish={handleCommissionSubmit}
            >
              <Form.Item
                name="commission_total_percent"
                label="Total Commission %"
                rules={[
                  { required: true, message: "Total commission is required" },
                  { type: "number", min: 0, max: 100, message: "Must be between 0 and 100" },
                ]}
              >
                <InputNumber style={{ width: "100%" }} min={0} max={100} step={0.5} disabled={settingsFailed} />
              </Form.Item>
              <Form.Item
                name="commission_buyer_percent"
                label="Buyer Commission %"
                rules={[
                  { required: true, message: "Buyer commission is required" },
                  { type: "number", min: 0, max: 100, message: "Must be between 0 and 100" },
                ]}
              >
                <InputNumber style={{ width: "100%" }} min={0} max={100} step={0.5} disabled={settingsFailed} />
              </Form.Item>
              <Form.Item
                name="commission_seller_percent"
                label="Seller Commission %"
                rules={[
                  { required: true, message: "Seller commission is required" },
                  { type: "number", min: 0, max: 100, message: "Must be between 0 and 100" },
                ]}
              >
                <InputNumber style={{ width: "100%" }} min={0} max={100} step={0.5} disabled={settingsFailed} />
              </Form.Item>
              <p className="text-gray-500 text-sm">
                Buyer % + Seller % must equal Total % (±0.01).
              </p>
              <Button
                type="primary"
                htmlType="submit"
                loading={updateCommission.isPending}
                disabled={settingsFailed}
                block
              >
                Save Commission
              </Button>
            </Form>
          </Card>
        </Col>

        <Col xs={24} lg={12}>
          <Card title="Auto-Bid Tiers">
            <Form
              form={tiersForm}
              layout="vertical"
              onFinish={handleTiersSubmit}
            >
              <Form.List name="tiers">
                {(fields, { add, remove }) => (
                  <>
                    {fields.map(({ key, name, ...restField }, index) => (
                      <Row gutter={8} key={key} align="middle">
                        <Col span={10}>
                          <Form.Item
                            {...restField}
                            name={[name, "max"]}
                            label={index === 0 ? "Max Price (empty = no limit)" : ""}
                            rules={[
                              {
                                validator(_, value) {
                                  if (index === fields.length - 1) {
                                    return Promise.resolve();
                                  }
                                  if (value === undefined || value === null) {
                                    return Promise.reject(
                                      new Error("Max is required except on the last tier")
                                    );
                                  }
                                  return Promise.resolve();
                                },
                              },
                            ]}
                          >
                            <InputNumber
                              placeholder={
                                index === fields.length - 1
                                  ? "No limit (null)"
                                  : "Max price"
                              }
                              disabled={index === fields.length - 1 || settingsFailed}
                              style={{ width: "100%" }}
                              min={0}
                            />
                          </Form.Item>
                        </Col>
                        <Col span={10}>
                          <Form.Item
                            {...restField}
                            name={[name, "step"]}
                            label={index === 0 ? "Step" : ""}
                            rules={[
                              { required: true, message: "Step is required" },
                              { type: "number", min: 1, message: "Step must be at least 1" },
                            ]}
                          >
                            <InputNumber
                              placeholder="Step"
                              style={{ width: "100%" }}
                              min={1}
                              disabled={settingsFailed}
                            />
                          </Form.Item>
                        </Col>
                        <Col span={4}>
                          {fields.length > 1 && (
                            <Button
                              type="text"
                              danger
                              icon={<MinusCircleOutlined />}
                              onClick={() => remove(name)}
                            />
                          )}
                        </Col>
                      </Row>
                    ))}
                    <Form.Item>
                      <Button
                        type="dashed"
                        onClick={() => add({ max: null, step: 10 })}
                        block
                        icon={<PlusOutlined />}
                        disabled={settingsFailed}
                      >
                        Add Tier
                      </Button>
                    </Form.Item>
                  </>
                )}
              </Form.List>
              <p className="text-gray-500 text-sm">
                The last tier has no max price (null). Max values must ascend.
              </p>
              <Button
                type="primary"
                htmlType="submit"
                loading={updateTiers.isPending}
                disabled={settingsFailed}
                block
              >
                Save Auto-Bid Tiers
              </Button>
            </Form>
          </Card>
        </Col>

        <Col xs={24} lg={12}>
          <Card
            title="Fraud Thresholds"
            extra={<Tag color="gold">Super Admin</Tag>}
          >
            <p className="text-gray-500 text-sm mb-4">
              Detection thresholds used by the fraud service. Each value must
              be a positive integer. Changes apply to bids placed after saving.
            </p>
            <Form
              form={fraudForm}
              layout="vertical"
              onFinish={(values) => updateFraudThresholds.mutate(values)}
            >
              {FRAUD_THRESHOLD_FIELDS.map(({ key, label, unit }) => (
                <Form.Item
                  key={key}
                  name={key}
                  label={unit ? `${label} (${unit})` : label}
                  rules={[
                    { required: true, message: `${label} is required` },
                    { type: "number", min: 1, message: "Must be a positive integer" },
                  ]}
                >
                  <InputNumber
                    style={{ width: "100%" }}
                    min={1}
                    step={1}
                    precision={0}
                    disabled={settingsFailed}
                  />
                </Form.Item>
              ))}
              <Button
                type="primary"
                htmlType="submit"
                loading={updateFraudThresholds.isPending}
                disabled={settingsFailed}
                block
              >
                Save Fraud Thresholds
              </Button>
            </Form>
          </Card>
        </Col>
      </Row>

      <Card title="All Settings" className="mt-6">
        <Table
          columns={[
            { title: "Setting", dataIndex: "label", key: "label" },
            { title: "Value", dataIndex: "value", key: "value" },
          ]}
          dataSource={allSettingsRows}
          pagination={false}
          rowKey="key"
          locale={{ emptyText: settingsFailed ? "Settings could not be loaded." : "No settings found" }}
        />
      </Card>
    </section>
  );
}

export default Settings;
