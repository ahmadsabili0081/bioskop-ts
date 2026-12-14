export type StudioRow = {
    id: number;
    name: string;
    rows_count: number;
    seats_count: number;
    is_active: boolean;
};

export type StudioDetail = {
    id: number;
    name: string;
    rows_count: number;
    seats_per_row: number;
    is_active: boolean;
};

export type MovieOption = { id: number; title: string; duration: number };
export type StudioOption = { id: number; name: string };

export type ShowtimeRow = {
    id: number;
    movie_title: string;
    studio_name: string;
    date_label: string;
    time_label: string;
    price: number;
    seats_sold: number;
    is_active: boolean;
};

export type ShowtimeDetail = {
    id: number;
    movie_id: number;
    studio_id: number;
    starts_at: string;
    price: number;
    is_active: boolean;
    locked: boolean;
};
