export type MovieRow = {
    id: number;
    title: string;
    genre: string | null;
    duration: number;
    age_rating: string;
    poster_url: string | null;
    is_active: boolean;
};

export type MovieDetail = {
    id: number;
    title: string;
    synopsis: string | null;
    genre: string | null;
    duration: number;
    age_rating: string;
    release_date: string | null;
    is_active: boolean;
    poster_url: string | null;
};

export type MovieCard = {
    id: number;
    title: string;
    slug: string;
    genre: string | null;
    duration: number;
    age_rating: string;
    poster_url: string | null;
    is_active: boolean;
};

export type MoviePage = {
    id: number;
    slug: string;
    title: string;
    synopsis: string | null;
    genre: string | null;
    duration: number;
    age_rating: string;
    release_label: string | null;
    poster_url: string | null;
};

export type DateOption = {
    label: string;
    value: string;
};

export type ShowTimeOption = {
    id: number;
    time: string;
    price: number;
    seats_left: number;
};

export type ShowTimeGroup = {
    studio: string;
    items: ShowTimeOption[];
};

// seats

export type Seat = {
    id: number;
    label: string;
};

export type SeatRow = {
    row: string;
    seats: { id: number; label: string }[];
};

export type ShowtimeInfo = {
    id: number;
    movie_title: string;
    movie_slug: string;
    studio_name: string;
    date_label: string;
    time_label: string;
    price: number;
};

export type BookingInfo = {
    token: string;
    code: string;
    status: string;
    status_label: string;
    customer_name: string;
    seat_labels: string;
    seat_count: number;
    total: number;
    movie_title: string;
    studio_name: string;
    date_label: string;
    time_label: string;
    seconds_left: number;
    qr: string | null;
    used_label: string | null;
};

export type SnapConfig = { js: string; client_key: string };
