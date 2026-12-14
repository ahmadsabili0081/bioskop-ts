import { Head } from "@inertiajs/react";

import MovieForm from "@/components/movie-form";
import AppLayout from "@/layouts/app-layout";

const Create = () => {
    return (
        <AppLayout
            breadcrumbs={[
                { title: "Film", href: "/admin/movies" },
                { title: "Tambah", href: "/admin/movies/create" },
            ]}
        >
            <Head title="Tambah Film" />
            <div className="max-w-2xl p-4">
                <h1 className="mb-4 text-xl font-semibold">Tambah Film</h1>
                <MovieForm />
            </div>
        </AppLayout>
    );
};

export default Create;
