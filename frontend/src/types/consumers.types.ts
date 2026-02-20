export interface IndexationStats {
    overloadedDays: number;
    loadingPercentage: number;
    currentUnbalancePercent: number;
    faa: number;
    lossOfLife: string;
    consumers: number;
}

export interface ClusterLoadShift {
    id: string;
    clusterTag: string;
    identifier: string;
    sourceDtr: string;
    targetDtr: string;
}

export interface IndexationDashboardData {
    stats: IndexationStats;
    suggestions: ClusterLoadShift[];
}
