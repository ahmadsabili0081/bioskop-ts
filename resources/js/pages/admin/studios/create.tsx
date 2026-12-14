import { Head } from "@inertiajs/react";

import StudioForm from "@/components/studio-form";
import AppLayout from "@/layouts/app-layout";

const Create = () => {
    return (
        <AppLayout
            breadcrumbs={[
                { title: "Studio", href: "/admin/studios" },
                { title: "Tambah", href: "/admin/studios/create" },
            ]}
        >
            <Head title="Tambah Studio" />

            <div className="max-w-2xl p-4">
                <h1 className="mb-4 text-xl font-semibold">Tambah Studio</h1>
                <StudioForm />
            </div>
        </AppLayout>
    );
};

export default Create;
