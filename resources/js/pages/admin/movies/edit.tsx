import { Head } from "@inertiajs/react";

import MovieForm from "@/components/movie-form";
import AppLayout from "@/layouts/app-layout";
import { MovieDetail } from "@/types/cinema";

const Update = ({ movie }: { movie: MovieDetail }) => {
    return (
        <AppLayout
            breadcrumbs={[
                { title: "Film", href: "/admin/movies" },
                { title: "Edit", href: `/admin/movies/${movie.id}/edit` },
            ]}
        >
            <Head title={`Edit ${movie.title}`}></Head>

            <div className="max-w-2xl p-4">
                <h1 className="mb-4 text-xl font-semibold">Edit Film</h1>
                <MovieForm movie={movie} />
            </div>
        </AppLayout>
    );
};

export default Update;
