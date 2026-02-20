export interface ForecastStats {
    mape: number;
    liveMape: number;
    rmse: number;
    liveRmse: number;
    noOfBlocks: number;
    date: string;
}

export interface MapeData {
    day: string;
    value: number;
    color?: string;
}

export interface ComparisonData {
    timestamp: string;
    esyaModel: number;
    demand: number;
}

export interface ForecastDashboardData {
    stats: ForecastStats;
    dailyMape: MapeData[];
    comparison: ComparisonData[];
}
