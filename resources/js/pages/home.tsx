import { Link } from "@inertiajs/react";
import PublicLayout from "@/layouts/public-layout";
import type { MovieCard } from "@/types/cinema";

const Home = ({ movies }: { movies: MovieCard[] }) => {
    return (
        <PublicLayout title="Sedang Tayang">
            <section className="mb-8 rounded-2xl bg-gradient-to-r from-red-900/60 via-neutral-900 to-neutral-950 p-8">
                <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">
                    Sedang Tayang
                </h1>
                <p className="text-muted-foreground mt-2">
                    Pilih film, pilih kursi, bayar, lalu masuk tanpa antre.
                </p>
            </section>

            {movies.length === 0 && (
                <p className="text-muted-foreground">
                    Belum ada film yang tayang.
                </p>
            )}

            <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
                {movies.map((movie) => (
                    <Link
                        key={movie.id}
                        href={`/film/${movie.slug}`}
                        className="group block"
                    >
                        <div className="relative overflow-hidden rounded-xl">
                            {movie.poster_url ? (
                                <img
                                    src={movie.poster_url}
                                    alt={movie.title}
                                    className="aspect-[2/3] w-full object-cover transition duration-300 group-hover:scale-105"
                                />
                            ) : (
                                <div className="bg-muted flex aspect-[2/3] w-full items-center justify-center text-5xl">
                                    🎬
                                </div>
                            )}

                            <span className="absolute top-2 left-2 rounded bg-black/70 px-2 py-0.5 text-xs font-semibold">
                                {movie.age_rating}
                            </span>
                        </div>

                        <div className="mt-3 font-semibold leading-tight group-hover:text-red-400">
                            {movie.title}
                        </div>
                        <div className="text-muted-foreground mt-1 text-sm">
                            {movie.genre ?? "-"} · {movie.duration} mnt
                        </div>
                    </Link>
                ))}
            </div>
        </PublicLayout>
    );
};

export default Home;
