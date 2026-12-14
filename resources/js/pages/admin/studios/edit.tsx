import { Head } from "@inertiajs/react";

import StudioForm from "@/components/studio-form";
import AppLayout from "@/layouts/app-layout";
import type { StudioDetail } from "@/types/studios";

const Edit = ({ studio }: { studio: StudioDetail }) => {
    return (
        <AppLayout
            breadcrumbs={[
                { title: "Studio", href: "/admin/studios" },
                { title: "Edit", href: `/admin/studios/${studio.id}/edit` },
            ]}
        >
            <Head title={`Edit ${studio.name}`} />

            <div className="max-w-2xl p-4">
                <h1 className="mb-4 text-xl font-semibold">Edit Studio</h1>
                <StudioForm studio={studio} />
            </div>
        </AppLayout>
    );
};

export default Edit;
