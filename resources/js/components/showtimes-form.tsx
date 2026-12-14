import { Link, useForm } from "@inertiajs/react";
import { type FormEvent, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type {
    ShowtimeDetail,
    MovieOption,
    StudioOption,
} from "@/types/studios";

const fieldClass = `border-input bg-background w-full rounded-md border px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:opacity-50`;

function FieldError({ message }: { message?: string | null }) {
    return message ? (
        <p className="mt-1 text-red-500 text-sm">{message}</p>
    ) : null;
}

type Props = {
    movies: MovieOption[];
    studios: StudioOption[];
    showtime?: ShowtimeDetail;
};

const ShowtimeForm = ({ movies, studios, showtime }: Props) => {
    const form = useForm({
        movie_id: showtime?.movie_id ?? "",
        studio_id: showtime?.studio_id ?? "",
        starts_at: showtime?.starts_at ?? "",
        price: showtime ? String(showtime.price) : "45000",
        is_active: showtime?.is_active ?? true,
    });

    const locked = showtime?.locked ?? false;

    const endsAt = useMemo(() => {
        const movie = movies.find((m) => m.id === Number(form.data.movie_id));
        if (!movie || !form.data.starts_at) {
            return "";
        }

        const end = new Date(
            new Date(form.data.starts_at).getTime() + movie.duration * 60000,
        );
        return end.toLocaleTimeString("id-ID", {
            hour: "2-digit",
            minute: "2-digit",
        });
    }, [movies, form.data.movie_id, form.data.starts_at]);

    const isEdit = useMemo(() => !!showtime, [showtime]);

    function submit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (isEdit) {
            form.put(`/admin/showtimes/${showtime?.id}`, {
                preserveScroll: true,
            });
        } else {
            form.post("/admin/showtimes");
        }
    }

    return (
        <form onSubmit={submit} className="space-y-4">
            {locked && (
                <p className="rounded-md bg-yellow-50 p-3 text-sm text-yellow-800">
                    Jadwal ini sudah punya booking. Film, studio, dan jam
                    dikunci. Hanya harga dan status yang bisa diubah.
                </p>
            )}

            <div>
                <Label htmlFor="movie_id">Film</Label>
                <select
                    id="movie_id"
                    className={fieldClass}
                    value={form.data.movie_id}
                    onChange={(e) => form.setData("movie_id", e.target.value)}
                    disabled={locked}
                >
                    <option value="">Pilih Film</option>
                    {movies.map((movie) => (
                        <option key={movie.id} value={movie.id}>
                            {movie.title}
                        </option>
                    ))}
                </select>
                <FieldError message={form.errors.movie_id} />
            </div>

            <div>
                <Label htmlFor="studio_id">Studio</Label>
                <select
                    id="studio_id"
                    className={fieldClass}
                    value={form.data.studio_id}
                    onChange={(e) => form.setData("studio_id", e.target.value)}
                    disabled={locked}
                >
                    <option value="">Pilih Studio</option>
                    {studios.map((studio) => (
                        <option key={studio.id} value={studio.id}>
                            {studio.name}
                        </option>
                    ))}
                </select>
                <FieldError message={form.errors.studio_id} />
            </div>

            <div>
                <Label htmlFor="starts_at">Tanggal & Jam Mulai</Label>
                <Input
                    type="datetime-local"
                    id="starts_at"
                    className={fieldClass}
                    value={form.data.starts_at}
                    onChange={(e) => form.setData("starts_at", e.target.value)}
                    disabled={locked}
                />
                {endsAt && (
                    <p className="mt-1 text-sm text-muted-foreground">
                        Berakhir pukul {endsAt}
                    </p>
                )}
                <FieldError message={form.errors.starts_at} />
            </div>

            <div>
                <Label htmlFor="price">Harga Tikt (Rp)</Label>
                <Input
                    type="number"
                    id="price"
                    className={fieldClass}
                    value={form.data.price}
                    onChange={(e) => form.setData("price", e.target.value)}
                    disabled={locked}
                />
                <FieldError message={form.errors.price} />
            </div>

            <label className="flex items-center gap-2 text-sm">
                <input
                    type="checkbox"
                    checked={form.data.is_active}
                    onChange={(e) =>
                        form.setData("is_active", e.target.checked)
                    }
                    disabled={locked}
                />
                <span>Aktif (Tampilkan untuk pelanggan)</span>
            </label>

            <div className="flex gap-2">
                <Button type="submit" disabled={form.processing}>
                    {form.processing
                        ? "Simpan Perubahan"
                        : "Buat Jadwal Tayang"}
                </Button>
                <Button asChild variant="outline">
                    <Link href="/admin/showtimes">Batal</Link>
                </Button>
            </div>
        </form>
    );
};

export default ShowtimeForm;
