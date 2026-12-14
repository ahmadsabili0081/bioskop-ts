import { router, useForm } from "@inertiajs/react";
import { type FormEvent, useEffect } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import PublicLayout from "@/layouts/public-layout";
import type { SeatRow, ShowtimeInfo } from "@/types/cinema";

type Props = {
    showtime: ShowtimeInfo;
    seats: SeatRow[];
    taken: number[];
    max_seats: number;
};

function FieldError({ message }: { message?: string }) {
    return message ? (
        <p className="mt-1 text-sm text-red-500">{message}</p>
    ) : null;
}

const Seats = ({ showtime, seats, taken, max_seats }: Props) => {
    const form = useForm({
        seat_ids: [] as number[],
        customer_name: "",
        customer_phone: "",
        customer_email: "",
    });

    const chosen = form.data.seat_ids;
    const total = chosen.length * showtime.price;

    const allSeats = seats.flatMap((row) => row.seats);
    const chosenLabels = chosen
        .map((id) => allSeats.find((s) => s.id === id)?.label)
        .join(", ");

    useEffect(() => {
        if (form.processing) return;

        const timer = setInterval(() => {
            router.reload({ only: ["taken"] });
        }, 10000);

        return () => clearInterval(timer);
    }, [form.processing]);

    useEffect(() => {
        const stillFree = chosen.filter((id) => !taken.includes(id));

        if (stillFree.length !== chosen.length) {
            form.setData("seat_ids", stillFree);
        }
    }, [taken]);

    function toggleSeat(id: number) {
        if (chosen.includes(id)) {
            form.setData(
                "seat_ids",
                chosen.filter((x) => x !== id),
            );
        } else {
            form.setData("seat_ids", [...chosen, id]);
        }
    }

    function seatColor(id: number) {
        if (taken.includes(id))
            return "bg-neutral-700 text-neutral-500 cursor-not-allowed";
        if (chosen.includes(id)) return "bg-red-600 text-white";
        return "bg-neutral-200 text-neutral-900 hover:bg-red-300";
    }

    function submit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        form.post(`/jadwal/${showtime.id}/booking`, {
            preserveScroll: true,
        });
    }

    const seatError =
        form.errors.seat_ids ||
        (form.errors as Record<string, string | undefined>).seat_id;

    return (
        <PublicLayout title={`Pilih Kursi - ${showtime.movie_title}`}>
            <h1 className="text-2xl font-bold">{showtime.movie_title}</h1>
            <p className="text-muted-foreground mt-1">
                {showtime.studio_name} · {showtime.date_label} ·{" "}
                {showtime.time_label}
            </p>

            <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_320px]">
                <div className="overflow-x-auto rounded-xl border p-4">
                    <div className="mx-auto min-w-fit">
                        <div className="bg-muted mb-6 rounded py-1 text-center text-xs tracking-[0.5em]">
                            LAYAR
                        </div>

                        {seats.map((row) => (
                            <div
                                key={row.row}
                                className="mb-2 flex items-center justify-center gap-1"
                            >
                                <span className="w-5 text-xs font-semibold">
                                    {row.row}
                                </span>

                                {row.seats.map((seat) => (
                                    <button
                                        key={seat.id}
                                        type="button"
                                        disabled={taken.includes(seat.id)}
                                        onClick={() => toggleSeat(seat.id)}
                                        className={`h-8 w-8 shrink-0 rounded-t-md text-[10px] font-medium ${seatColor(seat.id)}`}
                                    >
                                        {seat.label.slice(1)}
                                    </button>
                                ))}
                            </div>
                        ))}

                        <div className="mt-6 flex justify-center gap-4 text-xs">
                            <span className="flex items-center gap-1">
                                <i className="inline-block h-3 w-3 rounded-sm bg-neutral-200" />{" "}
                                Kosong
                            </span>
                            <span className="flex items-center gap-1">
                                <i className="inline-block h-3 w-3 rounded-sm bg-red-600" />{" "}
                                Dipilih
                            </span>
                            <span className="flex items-center gap-1">
                                <i className="inline-block h-3 w-3 rounded-sm bg-neutral-700" />{" "}
                                Terisi
                            </span>
                        </div>
                    </div>
                </div>

                <form
                    onSubmit={submit}
                    className="h-fit space-y-4 rounded-xl border p-4"
                >
                    <div>
                        <div className="text-muted-foreground text-sm">
                            Kursi dipilih
                        </div>
                        <div className="font-semibold">
                            {chosen.length ? chosenLabels : "-"}
                        </div>
                        <FieldError message={seatError} />
                    </div>

                    <div className="flex justify-between text-lg font-bold">
                        <span>Total</span>
                        <span>Rp {total.toLocaleString("id-ID")}</span>
                    </div>

                    <div>
                        <Label htmlFor="customer_name">Nama</Label>
                        <Input
                            id="customer_name"
                            value={form.data.customer_name}
                            onChange={(e) =>
                                form.setData("customer_name", e.target.value)
                            }
                        />
                        <FieldError message={form.errors.customer_name} />
                    </div>

                    <div>
                        <Label htmlFor="customer_phone">Nomor HP</Label>
                        <Input
                            id="customer_phone"
                            placeholder="081234567890"
                            value={form.data.customer_phone}
                            onChange={(e) =>
                                form.setData("customer_phone", e.target.value)
                            }
                        />
                        <FieldError message={form.errors.customer_phone} />
                    </div>

                    <div>
                        <Label htmlFor="customer_email">Email (opsional)</Label>
                        <Input
                            id="customer_email"
                            type="email"
                            value={form.data.customer_email}
                            onChange={(e) =>
                                form.setData("customer_email", e.target.value)
                            }
                        />
                        <FieldError message={form.errors.customer_email} />
                    </div>

                    <Button
                        type="submit"
                        className="w-full"
                        disabled={form.processing || chosen.length === 0}
                    >
                        {form.processing ? "Memproses..." : "Pesan Sekarang"}
                    </Button>

                    <p className="text-muted-foreground text-xs">
                        Maksimal {max_seats} kursi. Kursi ditahan 10 menit
                        setelah pesan.
                    </p>
                </form>
            </div>
        </PublicLayout>
    );
};

export default Seats;
