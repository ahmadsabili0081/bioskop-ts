import { Head } from "@inertiajs/react";
import { Button } from "@/components/ui/button";
import AppLayout from "@/layouts/app-layout";
import type { MovieOption, StudioOption } from "@/types/studios";
import ShowtimeForm from "@/components/showtimes-form";

type Props = {
    movies: MovieOption[];
    studios: StudioOption[];
};

const Create = ({ movies, studios }: Props) => {
    return (
        <AppLayout
            breadcrumbs={[
                { title: "Jadwal Tayang", href: "/admin/showtimes" },
                { title: "Tambah Jadwal", href: "/admin/showtimes/create" },
            ]}
        >
            <Head title="Buat Jadwal Tayang" />
            <div className="max-w-2xl p-4">
                <h1 className="mb-4 text-2xl font-bold">Buat Jadwal Tayang</h1>
                <ShowtimeForm movies={movies} studios={studios} />
            </div>
        </AppLayout>
    );
};

export default Create;
