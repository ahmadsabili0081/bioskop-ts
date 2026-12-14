import { Head } from "@inertiajs/react";
import { Button } from "@/components/ui/button";

import type {
    MovieOption,
    StudioOption,
    ShowtimeDetail,
} from "@/types/studios";
import ShowtimeForm from "@/components/showtimes-form";
import AppLayout from "@/layouts/app-layout";

const Edit = ({
    movies,
    studios,
    showtime,
}: {
    movies: MovieOption[];
    studios: StudioOption[];
    showtime: ShowtimeDetail;
}) => {
    return (
        <AppLayout
            breadcrumbs={[
                { title: "Jadwal Tayang", href: "/admin/showtimes" },
                { title: "Edit", href: `/admin/showtimes/${showtime.id}/edit` },
            ]}
        >
            <Head title="Edit Jadwal Tayang" />
            <div className="max-w-2xl p-4">
                <ShowtimeForm
                    movies={movies}
                    studios={studios}
                    showtime={showtime}
                />
            </div>
        </AppLayout>
    );
};

export default Edit;
