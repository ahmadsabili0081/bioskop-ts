import { Link, useForm } from "@inertiajs/react";
import { type FormEvent, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { MovieDetail } from "@/types/cinema";

const fieldClass =
    "border-input bg-background w-full rounded-md border px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50";

function FieldError({ message }: { message?: string }) {
    return message ? (
        <p className="mt-1 text-sm text-red-600">{message}</p>
    ) : null;
}

export default function movieForm({ movie }: { movie?: MovieDetail }) {
    const form = useForm({
        title: movie?.title ?? "",
        synopsis: movie?.synopsis ?? "",
        genre: movie?.genre ?? "",
        duration: movie?.duration ?? "",
        age_rating: movie?.age_rating ?? "",
        release_date: movie?.release_date ?? "",
        is_active: movie?.is_active ?? true,
        poster: null as File | null,
    });

    const preview = useMemo(
        () =>
            form.data.poster
                ? URL.createObjectURL(form.data.poster)
                : (movie?.poster_url ?? null),
        [form.data.poster, movie?.poster_url],
    );

    function submit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();

        if (movie) {
            form.transform((data) => ({ ...data, _method: "PUT" }));
            form.post(`/admin/movies/${movie.id}`, { forceFormData: true });
        } else {
            form.post("/admin/movies", { forceFormData: true });
        }
    }

    return (
        <form onSubmit={submit} className="space-y-4">
            <div>
                <Label htmlFor="title">Judul</Label>
                <Input
                    id="title"
                    value={form.data.title}
                    onChange={(e) => form.setData("title", e.target.value)}
                />
                <FieldError message={form.errors.title} />
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label htmlFor="genre">Genre</label>
                    <Input
                        id="genre"
                        value={form.data.genre}
                        onChange={(e) => form.setData("genre", e.target.value)}
                    />
                    <FieldError message={form.errors.genre} />
                </div>

                <div>
                    <label htmlFor="duration">Durasi (Menit)</label>
                    <Input
                        id="duration"
                        type="number"
                        value={form.data.duration}
                        onChange={(e) =>
                            form.setData("duration", e.target.value)
                        }
                    />
                    <FieldError message={form.errors.duration} />
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label htmlFor="age_rating">Rating Usia</label>
                    <select
                        id="age_rating"
                        className={fieldClass}
                        value={form.data.age_rating}
                        onChange={(e) =>
                            form.setData("age_rating", e.target.value)
                        }
                    >
                        <option value="SU">SU (Semua Umur)</option>
                        <option value="13+">13+</option>
                        <option value="17+">17+</option>
                        <option value="21+">21+</option>
                    </select>
                    <FieldError message={form.errors.age_rating} />
                </div>

                <div>
                    <label htmlFor="release_date">Tanggal Rilis</label>
                    <Input
                        id="release_date"
                        type="date"
                        value={form.data.release_date}
                        onChange={(e) =>
                            form.setData("release_date", e.target.value)
                        }
                    />
                    <FieldError message={form.errors.release_date} />
                </div>
            </div>
            <div>
                <Label htmlFor="synopsis">Sinopsis</Label>
                <textarea
                    id="synopsis"
                    rows={4}
                    className={fieldClass}
                    value={form.data.synopsis}
                    onChange={(e) => form.setData("synopsis", e.target.value)}
                />
                <FieldError message={form.errors.synopsis} />
            </div>
            <div>
                <label htmlFor="poster">Poster (maks 2Mb)</label>
                <Input
                    id="poster"
                    type="file"
                    accept="image/png,image/jpeg,image/jpg,image/webp"
                    onChange={(e) =>
                        form.setData("poster", e.target.files?.[0] ?? null)
                    }
                />
                <FieldError message={form.errors.poster} />
                {preview && (
                    <img
                        src={preview}
                        alt="Pratinjau poster"
                        className="mt-2 h-40 rounded object-cover"
                    />
                )}
            </div>
            <label className="flex items-center gap-2 text-sm">
                <input
                    type="checkbox"
                    checked={form.data.is_active}
                    onChange={(e) =>
                        form.setData("is_active", e.target.checked)
                    }
                />
                Aktif (tampil untuk pelanggan)
            </label>

            <div className="flex gap-2">
                <Button type="submit" disabled={form.processing}>
                    {form.processing ? "Menyimpan..." : "Simpan"}
                </Button>
                <Button asChild variant="outline">
                    <Link href="/admin/movies">Batal</Link>
                </Button>
            </div>
        </form>
    );
}
