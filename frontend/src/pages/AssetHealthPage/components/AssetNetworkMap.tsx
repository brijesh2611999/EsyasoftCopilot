import { Paper, Title, Box } from "@mantine/core";
import { APIProvider, Map, Marker } from "@vis.gl/react-google-maps";
import { MapLocation } from "@/types/assets.types";

const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || "";

interface Props {
  locations?: MapLocation[];
}

export default function AssetNetworkMap({ locations = [] }: Props) {
  const defaultCenter =
    locations.length > 0
      ? locations[0].position
      : { lat: 28.6139, lng: 77.209 };

  return (
    <Paper p="md" radius="md" withBorder h="100%">
      <Title order={4} size="h6" mb="md">
        DTR Load Transfer & Upgrade Network Map
      </Title>
      <Box
        pos="relative"
        h={400}
        bg="var(--app-background-module)"
        style={{ borderRadius: "8px", overflow: "hidden" }}
      >
        <APIProvider apiKey={GOOGLE_MAPS_API_KEY}>
          <Map
            style={{ width: "100%", height: "100%" }}
            defaultCenter={defaultCenter}
            defaultZoom={13}
            gestureHandling={"greedy"}
            disableDefaultUI={false}
            mapId="bf51a910020fa25a"
          >
            {locations.map((asset) => (
              <Marker
                key={asset.id}
                position={asset.position}
                title={asset.label}
              />
            ))}
          </Map>
        </APIProvider>
      </Box>
    </Paper>
  );
}
