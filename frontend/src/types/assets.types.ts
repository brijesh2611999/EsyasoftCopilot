export interface AssetHealthStats {
    overloadedCount: number;
    overloadedPercent: number;
    normalCount: number;
    normalPercent: number;
}

export interface RiskDistribution {
    name: string;
    value: number;
    color: string;
}

export interface AlertSummaryItem {
    severity: string;
    count: number;
    color: string;
}

export interface AssetAgingItem {
    id: string;
    serialNumber: string;
    agingLost: string;
}

export interface MapLocation {
    id: string;
    position: { lat: number; lng: number };
    label: string;
}

export interface AssetHealthData {
    stats: AssetHealthStats;
    riskDistribution: RiskDistribution[];
    alerts: AlertSummaryItem[];
    activeAlerts: number;
    agingAssets: AssetAgingItem[];
    mapLocations: MapLocation[];
}
