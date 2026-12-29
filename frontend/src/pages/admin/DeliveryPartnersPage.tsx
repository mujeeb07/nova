import { useState } from "react";
import { PageHeader } from "../../features/dashboard/components/PageHeader";
import { DataTable, type Column } from "../../features/dashboard/components/DataTable";
import { ListToolbar } from "../../features/dashboard/components/ListToolbar";
import { StatusBadge } from "../../features/dashboard/components/StatusBadge";
import { useAccountList } from "../../features/dashboard/hooks/useAccountList";
import { ListStatusControl } from "../../features/dashboard/components/ListStatusControl";
import { useToggleStatus } from "../../features/dashboard/hooks/useToggleStatus";
import { ConfirmModal } from "../../features/dashboard/components/ConfirmModal";

interface DeliveryPartnerRow {
    id: string;
    applicationId: string;
    name: string;
    email: string;
    phone: string;
    vehicleType: string;
    vehicleNumber: string;
    rating: number;
    totalDeliveries: number;
    status: "pending" | "active" | "suspended";
    verificationStatus: string;
}

function partnerStatusBadge(p: DeliveryPartnerRow) {
    return p.status === "active" ? (
        <StatusBadge label="Active" tone="green" />
    ) : (
        <StatusBadge label="Blocked" tone="red" />
    );
}

const STATUS_OPTIONS = [
    { value: "active", label: "Active" },
    { value: "suspended", label: "Blocked" },
];

type SortOption = "name" | "email";
const SORT_OPTIONS: { value: SortOption; label: string }[] = [
    { value: "name", label: "By Partner Name" },
    { value: "email", label: "By Email" },
];

export default function DeliveryPartnersPage() {
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("");
    const [loadingMap, setLoadingMap] = useState<Record<string, boolean>>({});
    const [sort, setSort] = useState<SortOption>("name");
    const [order, setOrder] = useState<"asc" | "desc">("asc");
    const [pendingAction, setPendingAction] = useState<{
        partner: DeliveryPartnerRow;
        nextState: boolean;
    } | null>(null);

    const { data, isLoading, refetch } = useAccountList<DeliveryPartnerRow>("delivery-partners", {
        page,
        search,
        status,
        sort,
        order,
    });

    const { mutateAsync: togglePartnerStatus } = useToggleStatus("delivery");

    const handleToggleStatus = async (id: string, nextStatus: boolean): Promise<void> => {
        setLoadingMap((prev) => ({ ...prev, [id]: true }));
        try {
            await togglePartnerStatus({ id, isActive: nextStatus });
            await refetch();
        } catch (error) {
            console.error("Failed to update delivery partner status:", error);
        } finally {
            setLoadingMap((prev) => ({ ...prev, [id]: false }));
        }
    };

    const handleConfirmToggle = async () => {
        if (!pendingAction) return;
        await handleToggleStatus(pendingAction.partner.id, pendingAction.nextState);
        setPendingAction(null);
    };

    const columns: Column<DeliveryPartnerRow>[] = [
        {
            header: "Partner",
            render: (p) => (
                <>
                    <div className="font-medium">{p.name}</div>
                    <div className="text-[11px] text-slate-500">
                        {p.applicationId} • {p.email}
                    </div>
                </>
            ),
        },
        {
            header: "Phone",
            render: (p) => p.phone,
        },
        {
            header: "Vehicle",
            render: (p) => (
                <>
                    <div className="font-medium capitalize">{p.vehicleType}</div>
                    <div className="text-[11px] text-slate-500 font-mono">{p.vehicleNumber}</div>
                </>
            ),
        },
        {
            header: "Deliveries",
            render: (p) => p.totalDeliveries ?? 0,
        },
        {
            header: "Rating",
            render: (p) => (p.rating ? p.rating.toFixed(1) : "-"),
        },
        {
            header: "Account Status",
            render: partnerStatusBadge,
        },
        {
            header: "Action",
            render: (p) => (
                <ListStatusControl
                    mode="toggle"
                    isActive={p.status === "active"}
                    activeLabel="Block"
                    inactiveLabel="Unblock"
                    isLoading={loadingMap[p.id] || false}
                    onChange={(nextStatus) =>
                        setPendingAction({ partner: p, nextState: nextStatus })
                    }
                />
            ),
        },
    ];

    return (
        <>
            <PageHeader
                title="Delivery Partners"
                subtitle="Manage verified delivery partners across the NOVA marketplace."
            />
            <ListToolbar
                search={search}
                onSearch={(v) => {
                    setSearch(v);
                    setPage(1);
                }}
                status={status}
                onStatus={(v) => {
                    setStatus(v);
                    setPage(1);
                }}
                statusOptions={STATUS_OPTIONS}
                sort={sort}
                onSort={(v) => {
                    setSort(v);
                    setPage(1);
                }}
                sortOptions={SORT_OPTIONS}
                order={order}
                onSortOrder={(v) => {
                    setOrder(v);
                    setPage(1);
                }}
            />

            <DataTable
                columns={columns}
                rows={data?.items ?? []}
                rowKey={(p) => p.id}
                loading={isLoading}
                page={page}
                totalPages={data?.totalPages ?? 1}
                total={data?.total ?? 0}
                onPageChange={setPage}
            />

            <ConfirmModal
                isOpen={pendingAction !== null}
                title={pendingAction?.nextState ? "Unblock Delivery Partner" : "Block Delivery Partner"}
                message={
                    pendingAction
                        ? `Are you sure you want to ${
                              pendingAction.nextState ? "unblock" : "block"
                          } ${pendingAction.partner.name}?`
                        : ""
                }
                confirmLabel={pendingAction?.nextState ? "Yes, Unblock" : "Yes, Block"}
                tone={pendingAction?.nextState ? "primary" : "danger"}
                isLoading={pendingAction ? loadingMap[pendingAction.partner.id] || false : false}
                onCancel={() => setPendingAction(null)}
                onConfirm={handleConfirmToggle}
            />
        </>
    );
}