import { Head, Link, router } from "@inertiajs/react";
import { Button } from "@/components/ui/button";
import AppLayout from "@/layouts/app-layout";
import type { MovieRow } from "@/types/cinema";
import Swal from "sweetalert2";

export default function Index({ movies }: { movies: MovieRow[] }) {
    function remove(movie: MovieRow) {
        Swal.fire({
            title: "Hapus film?",
            text: `"${movie.title}" akan dihapus permanen.`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#dc2626",
            confirmButtonText: "Ya, hapus",
            cancelButtonText: "Batal",
        }).then((result) => {
            if (!result.isConfirmed) return;

            router.delete(`/admin/movies/${movie.id}`, {
                preserveScroll: true,
                onError: (errors) =>
                    Swal.fire(
                        "Gagal",
                        errors.delete ?? "Gagal menghapus.",
                        "error",
                    ),
            });
        });
    }

    return (
        <AppLayout breadcrumbs={[{ title: "Film", href: "/admin/movies" }]}>
            <Head title="Film" />

            <div className="p-4">
                <div className="mb-4 flex items-center justify-between">
                    <h1 className="text-xl font-semibold">Film</h1>
                    <Button asChild>
                        <Link href="/admin/movies/create">Tambah Film</Link>
                    </Button>
                </div>

                <div className="overflow-x-auto rounded-lg border">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/50 text-left">
                            <tr>
                                <th className="p-3">Poster</th>
                                <th className="p-3">Judul</th>
                                <th className="p-3">Genre</th>
                                <th className="p-3">Durasi</th>
                                <th className="p-3">Rating</th>
                                <th className="p-3">Status</th>
                                <th className="p-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {movies.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={7}
                                        className="text-muted-foreground p-6 text-center"
                                    >
                                        Belum ada film.
                                    </td>
                                </tr>
                            )}

                            {movies.map((movie) => (
                                <tr key={movie.id} className="border-t">
                                    <td className="p-3">
                                        {movie.poster_url ? (
                                            <img
                                                src={movie.poster_url}
                                                alt={movie.title}
                                                className="h-16 w-11 rounded object-cover"
                                            />
                                        ) : (
                                            <div className="bg-muted h-16 w-11 rounded" />
                                        )}
                                    </td>
                                    <td className="p-3 font-medium">
                                        {movie.title}
                                    </td>
                                    <td className="p-3">
                                        {movie.genre ?? "-"}
                                    </td>
                                    <td className="p-3">
                                        {movie.duration} mnt
                                    </td>
                                    <td className="p-3">{movie.age_rating}</td>
                                    <td className="p-3">
                                        <span
                                            className={
                                                movie.is_active
                                                    ? "rounded-full bg-green-100 px-2 py-0.5 text-xs text-green-800"
                                                    : "rounded-full bg-gray-200 px-2 py-0.5 text-xs text-gray-700"
                                            }
                                        >
                                            {movie.is_active
                                                ? "Aktif"
                                                : "Nonaktif"}
                                        </span>
                                    </td>
                                    <td className="space-x-2 p-3 text-right">
                                        <Button
                                            asChild
                                            size="sm"
                                            variant="outline"
                                        >
                                            <Link
                                                href={`/admin/movies/${movie.id}/edit`}
                                            >
                                                Edit
                                            </Link>
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant="destructive"
                                            onClick={() => remove(movie)}
                                        >
                                            Hapus
                                        </Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </AppLayout>
    );
}
