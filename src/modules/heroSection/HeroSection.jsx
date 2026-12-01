import { Table, Space, Spin, Tag, Tooltip, Button } from "antd";
import { tableEmpty } from "@/components/tableEmpty";
import { getErrorMessage } from "@/utils/api";
import CreateHeroSection from "./CreateHeroSection";
import UpdateHeroSection from "./UpdateHeroSection";
import DeleteHeroSection from "./DeleteHeroSection";
import { useGetHeroSectionHook } from "./hooks/useGetHeroSectionHook";
import { formatDateTime } from "@/utils/helpers";
import { EditFilled, DeleteFilled } from "@ant-design/icons";

// Round 2, Fix 1: the hero section can now be edited from a
// prominent top-level button (the table's Actions column sits at the
// far right of a wide scrolling table) and deleted end-to-end via
// DELETE v1/hero-section/delete/{id}.
function HeroSection() {
  const {
    heroSections,
    isLoading,
    isFetching,
    error, searchCapHit,
    tablePagination,
  } = useGetHeroSectionHook();

  // The hero section is a single row in practice — the top-level
  // Edit / Delete buttons act on the first (only) row.
  const firstHero = heroSections?.[0];
  const hasHero = Boolean(firstHero);

  // H13: show the actual hero content (titles / links / numbers),
  // not just counts like "Best Auctions: 3" — the page manages this
  // content, so the content itself must be visible.
  const listColumn = (dataIndex, title) => ({
    title,
    dataIndex,
    key: dataIndex,
    render: (value) =>
      Array.isArray(value) && value.length > 0 ? (
        <Space size={[0, 4]} wrap>
          {value.map((item, i) => (
            <Tag key={i}>{String(item)}</Tag>
          ))}
        </Space>
      ) : (
        "—"
      ),
  });

  const columns = [
    {
      title: "Logo",
      dataIndex: "logo",
      key: "logo",
      render: (logo) => logo || "-",
    },
    listColumn("best_auctions", "Best Auctions"),
    listColumn("categories", "Categories"),
    listColumn("navbar_links", "Navbar Links"),
    listColumn("contact_numbers", "Contact Numbers"),
    {
      title: "Created",
      dataIndex: "created_at",
      key: "created_at",
      render: (createdAt) => formatDateTime(createdAt),
    },
    {
      title: "Actions",
      key: "actions",
      fixed: "right",
      width: 130,
      render: (_, record) => (
        <Space>
          <UpdateHeroSection heroSection={record} />
          <DeleteHeroSection heroSection={record} />
        </Space>
      ),
    },
  ];

  return (
    <section className="-mt-[17px]">
      <h1 className="text-2xl font-bold">Hero Section</h1>
      <div className="search-add-container flex gap-4 mb-4 flex-wrap">
        <CreateHeroSection />
        {hasHero ? (
          <>
            <UpdateHeroSection heroSection={firstHero} label="Edit" buttonType="default" />
            <DeleteHeroSection heroSection={firstHero} label="Delete" />
          </>
        ) : (
          <>
            <Tooltip title="No hero section yet — create one first">
              <Button disabled>
                <EditFilled /> Edit
              </Button>
            </Tooltip>
            <Tooltip title="No hero section yet — create one first">
              <Button danger disabled>
                <DeleteFilled /> Delete
              </Button>
            </Tooltip>
          </>
        )}
      </div>

      {error && <p className="text-red-500">Error: {getErrorMessage(error)}</p>}

      {searchCapHit && (
        <p className="text-amber-600 text-sm mb-2">
          Search only covers the first 100 rows — refine your search or use the filters to find older records.
        </p>
      )}

      {isLoading ? (
        <div className="flex justify-center items-center h-[55vh]">
          <Spin size="large" />
        </div>
      ) : (
        <Table
          locale={{ emptyText: tableEmpty("No hero section yet — create one", <CreateHeroSection />) }}
          columns={columns}
          dataSource={heroSections}
          pagination={tablePagination}
          scroll={{ x: 900 }}
          className="overflow-auto"
          loading={isFetching}
          rowKey="id"
        />
      )}
    </section>
  );
}

export default HeroSection;
