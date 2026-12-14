import { Head, Link, router } from "@inertiajs/react";

import { Button } from "@/components/ui/button";
import AppLayout from "@/layouts/app-layout";
import type { StudioRow } from "@/types/studios";
import Swal from "sweetalert2";

export default function Index({ studios }: { studios: StudioRow[] }) {
    function remove(studio: StudioRow) {
        Swal.fire({
            title: "Hapus film?",
            text: `"${studio.name}" akan dihapus permanen.`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#dc2626",
            confirmButtonText: "Ya, hapus",
            cancelButtonText: "Batal",
        }).then((result) => {
            if (!result.isConfirmed) return;

            router.delete(`/admin/studios/${studio.id}`, {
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
        <AppLayout breadcrumbs={[{ title: "Studio", href: "/admin/studios" }]}>
            <Head title="Studio" />

            <div className="p-4">
                <div className="mb-4 flex items-center justify-between">
                    <h1 className="text-xl font-semibold">Studio</h1>
                    <Button asChild>
                        <Link href="/admin/studios/create">Tambah Studio</Link>
                    </Button>
                </div>

                <div className="overflow-x-auto rounded-lg border">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/50 text-left">
                            <tr>
                                <th className="p-3">Nama</th>
                                <th className="p-3">Tata letak</th>
                                <th className="p-3">Jumlah kursi</th>
                                <th className="p-3">Status</th>
                                <th className="p-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {studios.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={5}
                                        className="text-muted-foreground p-6 text-center"
                                    >
                                        Belum ada studio.
                                    </td>
                                </tr>
                            )}

                            {studios.map((studio) => (
                                <tr key={studio.id} className="border-t">
                                    <td className="p-3 font-medium">
                                        {studio.name}
                                    </td>
                                    <td className="p-3">
                                        {studio.rows_count} baris ×{" "}
                                        {studio.seats_per_row} kursi
                                    </td>
                                    <td className="p-3">
                                        {studio.seats_count}
                                    </td>
                                    <td className="p-3">
                                        <span
                                            className={
                                                studio.is_active
                                                    ? "rounded-full bg-green-100 px-2 py-0.5 text-xs text-green-800"
                                                    : "rounded-full bg-gray-200 px-2 py-0.5 text-xs text-gray-700"
                                            }
                                        >
                                            {studio.is_active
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
                                                href={`/admin/studios/${studio.id}/edit`}
                                            >
                                                Edit
                                            </Link>
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant="destructive"
                                            onClick={() => remove(studio)}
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
