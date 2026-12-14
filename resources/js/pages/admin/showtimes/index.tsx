import { Head, Link, router } from "@inertiajs/react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import AppLayout from "@/layouts/app-layout";

import type { ShowtimeRow } from "@/types/studios";

type Props = {
    showtimes: ShowtimeRow;
    filters: { date: string | null };
};

const Index = ({ showtimes, filters }: Props) => {
    function filterByDate(e: React.ChangeEvent<HTMLInputElement>) {
        const date = e.target.value;
        router.get("/admin/showtimes", { date }, { preserveState: true });
    }

    function remove(showtime: ShowtimeRow) {
        if (
            !confirm(
                `Apakah anda yakin ingin menghapus jadwal ${showtime.movie_title} ${showtime.time_label}?`,
            )
        ) {
            return;
        }
        router.delete(`/admin/showtimes/${showtime.id}`, {
            onError: (errors) => {
                alert(errors.delete ?? "Gagal menghapus");
            },
        });
    }

    return (
        <AppLayout
            breadcrumbs={[
                {
                    title: "Jadwal Tayang",
                    href: "/admin/showtimes",
                },
            ]}
        >
            <Head title="Jadwal Tayang" />

            <div className="p-4">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                    <h1 className="text-xl font-semibold">Jadwal Tayang</h1>
                    <Button asChild>
                        <Link href="/admin/showtimes/create">
                            Tambah Jadwal
                        </Link>
                    </Button>
                </div>

                <div className="mb-4 flex items-center gap-2">
                    <Input
                        type="date"
                        className="w-44"
                        value={filters.date ?? ""}
                        onChange={(e) => filterByDate(e)}
                    />

                    {filters.date && (
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => filterByDate("")} // Reset filter
                        >
                            Tampikan yang Akan Datang
                        </Button>
                    )}
                </div>

                <div className="overflow-x-auto rounderd-lg border">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/50 text-left">
                            <tr>
                                <th className="p-2">Tanggal</th>
                                <th className="p-2">Jam</th>
                                <th className="p-2">Film</th>
                                <th className="p-2">Studio</th>
                                <th className="p-2">Harga</th>
                                <th className="p-2">Terjual</th>
                                <th className="p-2">Status</th>
                                <th className="p-2">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {showtimes.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={8}
                                        className="text-muted-foreground p-6 text-center"
                                    >
                                        Tidak ada jadwal tayang
                                    </td>
                                </tr>
                            )}
                            {showtimes.map((showtime) => (
                                <tr key={showtime.id} className="border-t">
                                    <td className="p-2">
                                        {showtime.date_label}
                                    </td>
                                    <td className="p-2">
                                        {showtime.time_label}
                                    </td>
                                    <td className="p-2">
                                        {showtime.movie_title}
                                    </td>
                                    <td className="p-2">
                                        {showtime.studio_name}
                                    </td>
                                    <td className="p-2">
                                        Rp{" "}
                                        {showtime.price.toLocaleString("id-ID")}
                                    </td>
                                    <td className="p-2">
                                        {showtime.seats_sold} Kursi Terjual
                                    </td>
                                    <td className="p-3">
                                        {showtime.is_active ? (
                                            <span className="rounded-lg bg-green-100 px-2 py-1 text-xs font-semibold text-green-800">
                                                Aktif
                                            </span>
                                        ) : (
                                            <span className="rounded-lg bg-red-100 px-2 py-1 text-xs font-semibold text-red-800">
                                                Non Aktif
                                            </span>
                                        )}
                                    </td>
                                    <td className="space-x-2 p-3 text-right whitespace-nowrap">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            asChild
                                        >
                                            <a
                                                href={`/admin/showtimes/${showtime.id}/edit`}
                                            >
                                                Edit
                                            </a>
                                        </Button>
                                        <Button
                                            variant="destructive"
                                            size="sm"
                                            onClick={() => remove(showtime.id)}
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
};

export default Index;
