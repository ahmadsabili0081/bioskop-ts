import { Head } from "@inertiajs/react";

import AppLayout from "@/layouts/app-layout";
import { rupiah } from "@/lib/format";

type Props = {
    stats: { revenue: number; tickets: number; pending: number; used: number };
    showtimes: {
        id: number;
        time: string;
        movie: string;
        studio: string;
        sold: number;
        capacity: number;
    }[];
};

export default function Dashboard({ stats, showtimes }: Props) {
    const cards = [
        { label: "Omzet hari ini", value: rupiah(stats.revenue) },
        { label: "Tiket terjual hari ini", value: String(stats.tickets) },
        { label: "Menunggu pembayaran", value: String(stats.pending) },
        { label: "Tiket dipakai hari ini", value: String(stats.used) },
    ];

    return (
        <AppLayout breadcrumbs={[{ title: "Dashboard Admin", href: "/admin" }]}>
            <Head title="Dashboard Admin" />

            <div className="space-y-6 p-4">
                <h1 className="text-xl font-semibold">Dashboard</h1>

                <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                    {cards.map((card) => (
                        <div key={card.label} className="rounded-xl border p-4">
                            <div className="text-muted-foreground text-sm">
                                {card.label}
                            </div>
                            <div className="mt-1 text-2xl font-bold">
                                {card.value}
                            </div>
                        </div>
                    ))}
                </div>

                <div>
                    <h2 className="mb-2 font-semibold">Jadwal hari ini</h2>

                    <div className="overflow-x-auto rounded-lg border">
                        <table className="w-full text-sm">
                            <thead className="bg-muted/50 text-left">
                                <tr>
                                    <th className="p-3">Jam</th>
                                    <th className="p-3">Film</th>
                                    <th className="p-3">Studio</th>
                                    <th className="p-3">Keterisian</th>
                                </tr>
                            </thead>
                            <tbody>
                                {showtimes.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={4}
                                            className="text-muted-foreground p-6 text-center"
                                        >
                                            Tidak ada jadwal hari ini.
                                        </td>
                                    </tr>
                                )}

                                {showtimes.map((s) => {
                                    const percent =
                                        s.capacity > 0
                                            ? Math.min(
                                                  100,
                                                  Math.round(
                                                      (s.sold / s.capacity) *
                                                          100,
                                                  ),
                                              )
                                            : 0;

                                    return (
                                        <tr key={s.id} className="border-t">
                                            <td className="p-3">{s.time}</td>
                                            <td className="p-3 font-medium">
                                                {s.movie}
                                            </td>
                                            <td className="p-3">{s.studio}</td>
                                            <td className="p-3">
                                                <div className="flex items-center gap-2">
                                                    <div className="bg-muted h-2 w-32 overflow-hidden rounded">
                                                        <div
                                                            className="h-full bg-red-600"
                                                            style={{
                                                                width: `${percent}%`,
                                                            }}
                                                        />
                                                    </div>
                                                    <span className="text-xs">
                                                        {s.sold}/{s.capacity} (
                                                        {percent}%)
                                                    </span>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
