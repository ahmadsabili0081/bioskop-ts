import { Head, Link } from "@inertiajs/react";
import type { ReactNode } from "react";

type Props = {
    title?: string;
    children: ReactNode;
};

const PublicLayout = ({ title, children }: Props) => {
    return (
        <div className="dark bg-background text-foreground flex min-h-screen flex-col">
            <Head title={title} />

            <header className="bg-background/80 sticky top-0 z-10 border-b backdrop-blur">
                <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-3">
                    <Link
                        href="/"
                        className="text-xl font-extrabold tracking-tight"
                    >
                        🎬 <span className="text-red-500">BIOS</span>KOP
                    </Link>
                    <Link
                        href="/login"
                        className="text-muted-foreground hover:text-foreground text-sm"
                    >
                        Masuk
                    </Link>
                </div>
            </header>

            <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
                {children}
            </main>

            <footer className="text-muted-foreground border-t py-6 text-center text-sm">
                © {new Date().getFullYear()} Bioskop. Pesan tiket tanpa antre.
            </footer>
        </div>
    );
};

export default PublicLayout;
