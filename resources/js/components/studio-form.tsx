import { Link, useForm } from "@inertiajs/react";
import type { FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { StudioDetail } from "@/types/studios";

function FieldError({ message }: { message?: string }) {
    return message ? (
        <p className="mt-1 text-sm text-red-600">{message}</p>
    ) : null;
}

function SeatPreview({ rows, perRow }: { rows: number; perRow: number }) {
    const r = Math.min(Math.max(rows || 0, 0), 26);
    const c = Math.min(Math.max(perRow || 0, 0), 30);

    if (!r || !c) return null;

    return (
        <div className="overflow-x-auto rounded-md border p-3">
            <div className="bg-muted mb-3 rounded py-1 text-center text-xs tracking-widest">
                Layar
            </div>
            {Array.from({ length: r }, (_, i) => (
                <div className="mb-1 flex items-center gap-1" key={i}>
                    <span className="w-5 text-xs font-medium">
                        {String.fromCharCode(65 + i)}
                    </span>
                    {Array.from({ length: c }, (_, j) => (
                        <span
                            key={j}
                            className="bg-primary/20 h-6 w-6 shrink-0 rounded-sm text-center text-[10px] leading-6"
                        >
                            {j + 1}
                        </span>
                    ))}
                </div>
            ))}
        </div>
    );
}

const StudioForm = ({ studio }: { studio?: StudioDetail }) => {
    const form = useForm({
        name: studio?.name,
        rows_count: studio?.rows_count ?? "8",
        seats_per_row: studio?.seats_per_row ?? "10",
        is_active: studio?.is_active ?? true,
    });

    function submit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();

        if (studio) {
            form.put(`/admin/studios/${studio.id}`);
        } else {
            form.post("/admin/studios");
        }
    }

    return (
        <form onSubmit={submit} className="space-y-4">
            <div>
                <Label htmlFor="name">Nama studio</Label>
                <Input
                    id="name"
                    value={form.data.name}
                    onChange={(e) => form.setData("name", e.target.value)}
                />
                <FieldError message={form.errors.name} />
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <Label htmlFor="rows_count">
                        Jumlah baris (A, B, C ...)
                    </Label>
                    <Input
                        id="rows_count"
                        type="number"
                        min={1}
                        max={26}
                        disabled={!!studio}
                        value={form.data.rows_count}
                        onChange={(e) =>
                            form.setData("rows_count", e.target.value)
                        }
                    />
                    <FieldError message={form.errors.rows_count} />
                </div>

                <div>
                    <Label htmlFor="seats_per_row">Kursi per baris</Label>
                    <Input
                        id="seats_per_row"
                        type="number"
                        min={1}
                        max={30}
                        disabled={!!studio}
                        value={form.data.seats_per_row}
                        onChange={(e) =>
                            form.setData("seats_per_row", e.target.value)
                        }
                    />
                    <FieldError message={form.errors.seats_per_row} />
                </div>
            </div>

            {studio ? (
                <p className="text-muted-foreground text-sm">
                    Tata letak kursi tidak bisa diubah setelah studio dibuat.
                </p>
            ) : (
                <p className="text-muted-foreground text-sm">
                    Total{" "}
                    {Number(form.data.rows_count || 0) *
                        Number(form.data.seats_per_row || 0)}{" "}
                    kursi akan dibuat otomatis.
                </p>
            )}

            <SeatPreview
                rows={Number(form.data.rows_count)}
                perRow={Number(form.data.seats_per_row)}
            />

            <label className="flex items-center gap-2 text-sm">
                <input
                    type="checkbox"
                    checked={form.data.is_active}
                    onChange={(e) =>
                        form.setData("is_active", e.target.checked)
                    }
                />
                Aktif (bisa dipakai untuk jadwal baru)
            </label>

            <div className="flex gap-2">
                <Button type="submit" disabled={form.processing}>
                    {form.processing ? "Menyimpan..." : "Simpan"}
                </Button>
                <Button asChild variant="outline">
                    <Link href="/admin/studios">Batal</Link>
                </Button>
            </div>
        </form>
    );
};

export default StudioForm;
