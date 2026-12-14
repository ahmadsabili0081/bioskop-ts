import { Link, router } from "@inertiajs/react";
import { useEffect, useState } from "react";
import QRCode from "react-qr-code";
import { Button } from "@/components/ui/button";
import PublicLayout from "@/layouts/public-layout";
import { postJson } from "@/lib/post-json";
import type { BookingInfo, SnapConfig } from "@/types/cinema";

declare global {
    interface Window {
        snap?: {
            pay: (token: string, options?: Record<string, unknown>) => void;
        };
    }
}

function formatTime(seconds: number) {
    const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
    const ss = String(seconds % 60).padStart(2, "0");

    return `${mm}:${ss}`;
}

function loadSnap(src: string, clientKey: string): Promise<void> {
    return new Promise((resolve, reject) => {
        if (window.snap) {
            resolve();
            return;
        }

        const script = document.createElement("script");
        script.src = src;
        script.setAttribute("data-client-key", clientKey);
        script.onload = () => resolve();
        script.onerror = () => reject();
        document.body.appendChild(script);
    });
}

const Show = ({
    booking,
    snap,
}: {
    booking: BookingInfo;
    snap: SnapConfig;
}) => {
    const [second, setSecond] = useState(booking.seconds_left);
    const [paying, setPaying] = useState(false);
    const [error, setError] = useState("");
    const isPending = booking.status === "pending";
    const sync = async () => {
        const { data } = await postJson<{ status: string }>(
            `/booking/${booking.token}/sync`,
        );

        if (data.status !== "pending") {
            router.reload();
        }
    };

    const checkPayment = async () => {
        await sync();
        setPaying(false);
    };

    useEffect(() => {
        if (!isPending) return;

        const timer = setInterval(() => {
            setSecond((s) => Math.max(s - 1, 0));
        }, 1000);

        return () => clearInterval(timer);
    }, [isPending]);

    useEffect(() => {
        if (isPending && second === 0) {
            router.reload();
        }
    }, [isPending, second]);

    useEffect(() => {
        if (!isPending) return;

        sync();
        const timer = setInterval(sync, 10000);

        return () => clearInterval(timer);
    }, [isPending]);

    const pay = async () => {
        setError("");
        setPaying(true);

        const { ok, data } = await postJson<{
            snap_token: string;
            message?: string;
        }>(`/booking/${booking.token}/pay`);

        if (!ok) {
            setError(
                data.message ?? "Pembayaran belum bisa diproses. Coba lagi.",
            );
            setPaying(false);
            return;
        }

        try {
            await loadSnap(snap.js, snap.client_key);
        } catch {
            setError("Gagal memuat Midtrans. Periksa koneksi internet.");
            setPaying(false);
            return;
        }

        window.snap?.pay(data.snap_token, {
            onSuccess: checkPayment,
            onPending: checkPayment,
            onClose: checkPayment,
        });
    };

    return (
        <PublicLayout title={`Booking ${booking.code}`}>
            <div className="mx-auto max-w-lg rounded-xl border p-6">
                <div className="text-muted-foreground text-sm">
                    Kode Booking
                </div>
                <div className="text-2xl font-bold tracking-wider">
                    {booking.code}
                </div>

                <div className="mt-2 inline-block rounded-full bg-neutral-800 px-3 py-1 text-sm">
                    {booking.status_label}
                </div>

                {isPending && (
                    <div className="mt-4 rounded-lg bg-yellow-500/10 p-4 text-center">
                        <div className="text-sm">
                            Selesaikan pembayaran sebelum waktu habis
                        </div>
                        <div className="text-3xl font-bold text-yellow-400">
                            {formatTime(second)}
                        </div>
                    </div>
                )}

                {booking.status === "paid" && booking.qr && (
                    <div className="mt-6 text-center">
                        <div className="inline-block rounded-lg bg-white p-4">
                            <QRCode value={booking.qr} size={200} />
                        </div>
                        <p className="text-muted-foreground mt-2 text-sm">
                            Tunjukkan QR ini ke petugas di pintu masuk.
                        </p>
                    </div>
                )}

                {booking.status === "used" && (
                    <div className="mt-4 rounded-lg bg-neutral-500/10 p-4 text-sm">
                        Tiket ini sudah dipakai pada {booking.used_label}.
                    </div>
                )}

                {(booking.status === "expired" ||
                    booking.status === "cancelled") && (
                    <div className="mt-4 rounded-lg bg-red-500/10 p-4 text-sm">
                        Pesanan ini sudah tidak berlaku dan kursinya dilepas.
                        Silakan pesan ulang.
                    </div>
                )}

                <dl className="mt-6 space-y-2 text-sm">
                    <div className="flex justify-between">
                        <dt className="text-muted-foreground">Film</dt>
                        <dd className="font-medium">{booking.movie_title}</dd>
                    </div>
                    <div className="flex justify-between">
                        <dt className="text-muted-foreground">Studio</dt>
                        <dd>{booking.studio_name}</dd>
                    </div>
                    <div className="flex justify-between">
                        <dt className="text-muted-foreground">Jadwal</dt>
                        <dd>
                            {booking.date_label}, {booking.time_label}
                        </dd>
                    </div>
                    <div className="flex justify-between">
                        <dt className="text-muted-foreground">Kursi</dt>
                        <dd className="font-medium">{booking.seat_labels}</dd>
                    </div>
                    <div className="flex justify-between">
                        <dt className="text-muted-foreground">Atas nama</dt>
                        <dd>{booking.customer_name}</dd>
                    </div>
                    <div className="flex justify-between border-t pt-2 text-lg font-bold">
                        <dt>Total</dt>
                        <dd>Rp {booking.total.toLocaleString("id-ID")}</dd>
                    </div>
                </dl>

                {isPending && (
                    <>
                        {error && (
                            <p className="mt-4 text-sm text-red-500">{error}</p>
                        )}
                        <Button
                            className="mt-4 w-full"
                            onClick={pay}
                            disabled={paying || second === 0}
                        >
                            {paying ? "Memproses..." : "Bayar Sekarang"}
                        </Button>
                    </>
                )}

                <Button asChild variant="outline" className="mt-3 w-full">
                    <Link href="/">Kembali ke beranda</Link>
                </Button>
            </div>
        </PublicLayout>
    );
};

export default Show;
