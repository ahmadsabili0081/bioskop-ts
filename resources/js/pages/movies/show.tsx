import { Link, router } from "@inertiajs/react";

import PublicLayout from "@/layouts/public-layout";
import type { DateOption, MoviePage, ShowTimeGroup } from "@/types/cinema";

type Props = {
    movie: MoviePage;
    dates: DateOption[];
    selected: string | null;
    groups: ShowTimeGroup[];
};

export default function Show({ movie, dates, selected, groups }: Props) {
    function pickDate(date: string) {
        router.get(
            `/film/${movie.slug}`,
            { date },
            {
                only: ["selected", "groups"],
                preserveScroll: true,
                preserveState: true,
                replace: true,
            },
        );
    }

    const meta = [movie.genre, `${movie.duration} menit`, movie.age_rating]
        .filter(Boolean)
        .join(" · ");

    return (
        <PublicLayout title={movie.title}>
            <div className="flex flex-col gap-6 sm:flex-row">
                <div className="sm:w-56 sm:shrink-0">
                    {movie.poster_url ? (
                        <img
                            src={movie.poster_url}
                            alt={movie.title}
                            className="aspect-[2/3] w-full rounded-lg object-cover"
                        />
                    ) : (
                        <div className="bg-muted flex aspect-[2/3] w-full items-center justify-center rounded-lg text-5xl">
                            🎬
                        </div>
                    )}
                </div>

                <div>
                    <h1 className="text-2xl font-bold">{movie.title}</h1>
                    <div className="text-muted-foreground mt-1 text-sm">
                        {meta}
                    </div>
                    {movie.release_label && (
                        <div className="text-muted-foreground text-sm">
                            Rilis {movie.release_label}
                        </div>
                    )}
                    <p className="mt-4 whitespace-pre-line">
                        {movie.synopsis ?? "Belum ada sinopsis."}
                    </p>
                </div>
            </div>

            <h2 className="mt-8 mb-3 text-xl font-semibold">Jadwal Tayang</h2>

            {dates.length === 0 ? (
                <p className="text-muted-foreground">
                    Belum ada jadwal tayang untuk film ini.
                </p>
            ) : (
                <>
                    <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
                        {dates.map((d) => (
                            <button
                                key={d.value}
                                type="button"
                                onClick={() => pickDate(d.value)}
                                className={`shrink-0 rounded-md border px-4 py-2 text-sm ${
                                    d.value === selected
                                        ? "bg-primary text-primary-foreground border-primary"
                                        : ""
                                }`}
                            >
                                {d.label}
                            </button>
                        ))}
                    </div>

                    {groups.length === 0 && (
                        <p className="text-muted-foreground">
                            Tidak ada jadwal pada tanggal ini.
                        </p>
                    )}

                    {groups.map((group) => (
                        <div key={group.studio} className="mb-4">
                            <div className="mb-2 font-medium">
                                {group.studio}
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {group.items.map((item) => {
                                    const isFull = item.seats_left === 0;

                                    const content = (
                                        <>
                                            <div className="font-semibold">
                                                {item.time}
                                            </div>
                                            <div className="text-muted-foreground text-xs">
                                                Rp{" "}
                                                {item.price.toLocaleString(
                                                    "id-ID",
                                                )}
                                            </div>
                                            <div className="text-xs">
                                                {isFull
                                                    ? "Penuh"
                                                    : `Sisa ${item.seats_left} kursi`}
                                            </div>
                                        </>
                                    );

                                    if (isFull) {
                                        return (
                                            <div
                                                key={item.id}
                                                className="min-w-24 rounded-md border px-4 py-2 text-center opacity-50"
                                            >
                                                {content}
                                            </div>
                                        );
                                    }

                                    return (
                                        <Link
                                            key={item.id}
                                            href={`/jadwal/${item.id}`}
                                            className="min-w-24 rounded-md border px-4 py-2 text-center hover:border-red-500"
                                        >
                                            {content}
                                        </Link>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </>
            )}
        </PublicLayout>
    );
}
