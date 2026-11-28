import { DeleteFilled, ExclamationCircleOutlined } from "@ant-design/icons";
import { Button, Modal } from "antd";
import { useDeleteHeroSectionHook } from "./hooks/useDeleteHeroSectionHook";

// Delete hero section (round 2, Fix 1): the DELETE endpoint now
// exists (DELETE v1/hero-section/delete/{id}). The confirm uses
// Modal.confirm like the logout-all flow in UserMenu. `label` turns
// the icon-only table button into a labelled top-level button;
// `disabled` covers the "no hero exists yet" state.
const DeleteHeroSection = ({ heroSection, label, disabled }) => {
  const deleteHeroSectionMutation = useDeleteHeroSectionHook();

  const confirmDelete = () => {
    Modal.confirm({
      title: "Delete this hero section?",
      icon: <ExclamationCircleOutlined />,
      content:
        "The hero section content (logo, best auctions, categories, navbar links and contact numbers) will be permanently deleted. You can create a new one afterwards.",
      okText: "Yes, Delete",
      okType: "danger",
      cancelText: "Cancel",
      confirmLoading: deleteHeroSectionMutation.isPending,
      onOk: () => deleteHeroSectionMutation.mutate(heroSection.id),
    });
  };

  return (
    <Button
      danger
      title="Delete hero section"
      onClick={confirmDelete}
      disabled={disabled}
      loading={deleteHeroSectionMutation.isPending}
    >
      <DeleteFilled />
      {label ? ` ${label}` : null}
    </Button>
  );
};

export default DeleteHeroSection;
