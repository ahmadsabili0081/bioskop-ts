import { Head } from "@inertiajs/react";
import { Scanner } from "@yudiel/react-qr-scanner";
import { type FormEvent, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import AppLayout from "@/layouts/app-layout";
import { postJson } from "@/lib/post-json";

type ScanResult = {
    ok: boolean;
    message: string;
    booking: {
        code: string;
        movie_title: string;
        studio_name: string;
        date_label: string;
        time_label: string;
        seat_labels: string;
        customer_name: string;
    } | null;
};

export default function Scan() {
    const [token, setToken] = useState("");
    const [result, setResult] = useState<ScanResult | null>(null);
    const [busy, setBusy] = useState(false);
    const [cameraOn, setCameraOn] = useState(false);
    const [cameraError, setCameraError] = useState("");

    async function check(value: string) {
        if (!value || busy) return;

        setBusy(true);

        const { data } = await postJson<Partial<ScanResult>>("/admin/scan", {
            token: value,
        });

        setResult({
            ok: data.ok ?? false,
            message: data.message ?? "Kode tidak valid.",
            booking: data.booking ?? null,
        });
        setToken("");
        setBusy(false);
    }

    function submit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        check(token.trim());
    }

    function next() {
        setResult(null);
        document.getElementById("token")?.focus();
    }

    return (
        <AppLayout breadcrumbs={[{ title: "Scan Tiket", href: "/admin/scan" }]}>
            <Head title="Scan Tiket" />

            <div className="mx-auto max-w-md space-y-4 p-4">
                <h1 className="text-xl font-semibold">Scan Tiket</h1>

                {result ? (
                    <div
                        className={`rounded-xl border-2 p-5 ${
                            result.ok
                                ? "border-green-600 bg-green-600/10"
                                : "border-red-600 bg-red-600/10"
                        }`}
                    >
                        <div className="text-2xl font-bold">
                            {result.ok ? "✅ VALID" : "❌ DITOLAK"}
                        </div>
                        <p className="mt-1">{result.message}</p>

                        {result.booking && (
                            <dl className="mt-4 space-y-1 text-sm">
                                <div className="flex justify-between">
                                    <dt className="text-muted-foreground">
                                        Film
                                    </dt>
                                    <dd className="font-medium">
                                        {result.booking.movie_title}
                                    </dd>
                                </div>
                                <div className="flex justify-between">
                                    <dt className="text-muted-foreground">
                                        Studio
                                    </dt>
                                    <dd>{result.booking.studio_name}</dd>
                                </div>
                                <div className="flex justify-between">
                                    <dt className="text-muted-foreground">
                                        Jadwal
                                    </dt>
                                    <dd>
                                        {result.booking.date_label},{" "}
                                        {result.booking.time_label}
                                    </dd>
                                </div>
                                <div className="flex justify-between">
                                    <dt className="text-muted-foreground">
                                        Kursi
                                    </dt>
                                    <dd className="font-medium">
                                        {result.booking.seat_labels}
                                    </dd>
                                </div>
                                <div className="flex justify-between">
                                    <dt className="text-muted-foreground">
                                        Atas nama
                                    </dt>
                                    <dd>{result.booking.customer_name}</dd>
                                </div>
                            </dl>
                        )}

                        <Button className="mt-4 w-full" onClick={next}>
                            Scan berikutnya
                        </Button>
                    </div>
                ) : (
                    <form onSubmit={submit} className="flex gap-2">
                        <Input
                            id="token"
                            autoFocus
                            autoComplete="off"
                            placeholder="Scan atau ketik kode tiket"
                            value={token}
                            onChange={(e) => setToken(e.target.value)}
                        />
                        <Button type="submit" disabled={busy}>
                            {busy ? "..." : "Cek"}
                        </Button>
                    </form>
                )}

                <div>
                    <Button
                        variant="outline"
                        className="w-full"
                        onClick={() => {
                            setCameraError("");
                            setCameraOn(!cameraOn);
                        }}
                    >
                        {cameraOn ? "Matikan kamera" : "Scan dengan kamera"}
                    </Button>

                    {cameraError && (
                        <p className="mt-2 text-sm text-red-500">
                            {cameraError}
                        </p>
                    )}

                    {cameraOn && (
                        <div className="mt-3 overflow-hidden rounded-xl">
                            <Scanner
                                paused={busy || result !== null}
                                constraints={{ facingMode: "environment" }}
                                onScan={(codes) =>
                                    check(codes[0]?.rawValue ?? "")
                                }
                                onError={() =>
                                    setCameraError(
                                        "Kamera tidak bisa dibuka. Pastikan izin kamera diberikan.",
                                    )
                                }
                            />
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
