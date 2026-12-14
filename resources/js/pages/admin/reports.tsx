import { Head, router } from "@inertiajs/react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import AppLayout from "@/layouts/app-layout";
import { rupiah } from "@/lib/format";

type Props = {
    filters: { from: string; to: string };
    totals: { revenue: number; tickets: number; bookings: number };
    per_day: {
        day: string;
        bookings: number;
        tickets: number;
        revenue: number;
    }[];
    per_movie: { title: string; tickets: number; revenue: number }[];
};

export default function Reports({
    filters,
    totals,
    per_day,
    per_movie,
}: Props) {
    const [from, setFrom] = useState(filters.from);
    const [to, setTo] = useState(filters.to);

    function show() {
        router.get("/admin/reports", { from, to }, { preserveState: true });
    }

    return (
        <AppLayout breadcrumbs={[{ title: "Laporan", href: "/admin/reports" }]}>
            <Head title="Laporan" />

            <div className="space-y-6 p-4">
                <h1 className="text-xl font-semibold">Laporan Penjualan</h1>

                <div className="flex flex-wrap items-end gap-2">
                    <div>
                        <div className="text-muted-foreground mb-1 text-sm">
                            Dari
                        </div>
                        <Input
                            type="date"
                            value={from}
                            onChange={(e) => setFrom(e.target.value)}
                        />
                    </div>
                    <div>
                        <div className="text-muted-foreground mb-1 text-sm">
                            Sampai
                        </div>
                        <Input
                            type="date"
                            value={to}
                            onChange={(e) => setTo(e.target.value)}
                        />
                    </div>
                    <Button onClick={show}>Tampilkan</Button>
                </div>

                <div className="grid grid-cols-3 gap-4">
                    <div className="rounded-xl border p-4">
                        <div className="text-muted-foreground text-sm">
                            Total omzet
                        </div>
                        <div className="text-xl font-bold">
                            {rupiah(totals.revenue)}
                        </div>
                    </div>
                    <div className="rounded-xl border p-4">
                        <div className="text-muted-foreground text-sm">
                            Tiket terjual
                        </div>
                        <div className="text-xl font-bold">
                            {totals.tickets}
                        </div>
                    </div>
                    <div className="rounded-xl border p-4">
                        <div className="text-muted-foreground text-sm">
                            Jumlah booking
                        </div>
                        <div className="text-xl font-bold">
                            {totals.bookings}
                        </div>
                    </div>
                </div>

                <div className="grid gap-6 lg:grid-cols-2">
                    <div>
                        <h2 className="mb-2 font-semibold">Per hari</h2>
                        <div className="overflow-x-auto rounded-lg border">
                            <table className="w-full text-sm">
                                <thead className="bg-muted/50 text-left">
                                    <tr>
                                        <th className="p-3">Tanggal</th>
                                        <th className="p-3">Booking</th>
                                        <th className="p-3">Tiket</th>
                                        <th className="p-3 text-right">
                                            Omzet
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {per_day.length === 0 && (
                                        <tr>
                                            <td
                                                colSpan={4}
                                                className="text-muted-foreground p-6 text-center"
                                            >
                                                Tidak ada penjualan pada rentang
                                                ini.
                                            </td>
                                        </tr>
                                    )}

                                    {per_day.map((row) => (
                                        <tr key={row.day} className="border-t">
                                            <td className="p-3">{row.day}</td>
                                            <td className="p-3">
                                                {row.bookings}
                                            </td>
                                            <td className="p-3">
                                                {row.tickets}
                                            </td>
                                            <td className="p-3 text-right">
                                                {rupiah(row.revenue)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div>
                        <h2 className="mb-2 font-semibold">Per film</h2>
                        <div className="overflow-x-auto rounded-lg border">
                            <table className="w-full text-sm">
                                <thead className="bg-muted/50 text-left">
                                    <tr>
                                        <th className="p-3">Film</th>
                                        <th className="p-3">Tiket</th>
                                        <th className="p-3 text-right">
                                            Omzet
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {per_movie.length === 0 && (
                                        <tr>
                                            <td
                                                colSpan={3}
                                                className="text-muted-foreground p-6 text-center"
                                            >
                                                Tidak ada penjualan pada rentang
                                                ini.
                                            </td>
                                        </tr>
                                    )}

                                    {per_movie.map((row) => (
                                        <tr
                                            key={row.title}
                                            className="border-t"
                                        >
                                            <td className="p-3 font-medium">
                                                {row.title}
                                            </td>
                                            <td className="p-3">
                                                {row.tickets}
                                            </td>
                                            <td className="p-3 text-right">
                                                {rupiah(row.revenue)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
