import type {
  ChartData,
  TableData,
  DataViewData,
  ContentBlock,
  ParsedContent,
} from "./contentParser.types";

export type { ChartData, TableData, DataViewData, ContentBlock, ParsedContent };

/**
 * Parses the raw text content of a message.
 * Supports both legacy format (single type) and new blocks format (mixed content).
 */
export function parseMessageContent(
  text: string,
  isUser: boolean,
  contentType?: string,
): ParsedContent {
  // 1. User messages or empty text are always just text
  if (isUser || !text) {
    return { text: text || "", type: "text", data: null, extras: {} };
  }

  // 2. Handle content_type === "json" - Parse JSON and create data_view block
  if (contentType === "json") {
    try {
      const jsonData = JSON.parse(text);
      
      // If it's an array, use it directly as records
      const records = Array.isArray(jsonData) ? jsonData : [jsonData];
      
      // // TEMPORARY: Generate mock data with 1000+ records for pagination testing
      // // TODO: Remove this mock data generation later
      // if (records.length > 0 && records.length < 100) {
      //   const mockRecords = [];
      //   const firstRecord = records[0];
      //   const keys = Object.keys(firstRecord);
        
      //   for (let i = 1; i <= 1200; i++) {
      //     const mockRecord: Record<string, any> = {};
      //     keys.forEach((key, index) => {
      //       if (index === 0) {
      //         // First key (x_key) - use sequential values
      //         mockRecord[key] = i;
      //       } else {
      //         // Other keys (y_keys) - generate random values similar to original
      //         const originalValue = firstRecord[key];
      //         if (typeof originalValue === 'number') {
      //           mockRecord[key] = Math.floor(Math.random() * 50000000) + 10000000;
      //         } else {
      //           mockRecord[key] = originalValue;
      //         }
      //       }
      //     });
      //     mockRecords.push(mockRecord);
      //   }
      //   records = mockRecords;
      // }
      
      // Auto-detect x_key and y_keys from the first record
      let x_key: string | undefined;
      let y_keys: string[] = [];
      
      if (records.length > 0) {
        const firstRecord = records[0];
        const keys = Object.keys(firstRecord);
        
        // Use first key as x_key, rest as y_keys
        if (keys.length > 0) {
          x_key = keys[0];
          y_keys = keys.slice(1);
        }
      }
      
      // Create a data_view block with the parsed JSON
      const dataViewBlock: ContentBlock = {
        type: "data_view",
        data: {
          records,
          has_chart: true,
          has_table: true,
          chart_type: "bar",
          x_key,
          y_keys,
          title: "Data Summary",
        },
      };

      return {
        text: "Data Summary",
        type: "blocks",
        data: null,
        blocks: [dataViewBlock],
        extras: {},
      };
    } catch (e) {
      console.warn("Failed to parse JSON content:", e);
      // Fallback to plain text if JSON parsing fails
      return { text, type: "text", data: null, extras: {} };
    }
  }

  // 3. Try to parse as JSON (Assistant messages should be JSON blocks)
  try {
    const parsed = JSON.parse(text);

    if (parsed && typeof parsed === "object") {
      // Standard format: { type: "blocks", blocks: [...], extras: {...} }
      if (parsed.type === "blocks" && Array.isArray(parsed.blocks)) {
        // Aggregate text from text blocks, and titles from charts/tables for Copy/TTS
        const aggregatedText = parsed.blocks
          .map((block: ContentBlock) => {
            switch (block.type) {
              case "text":
                return block.content || null;
              case "chart":
                return block.data && (block.data as ChartData).title
                  ? `Chart: ${(block.data as ChartData).title}`
                  : null;
              case "table":
                return block.data && (block.data as TableData).caption
                  ? `Table: ${(block.data as TableData).caption}`
                  : null;
              case "data_view":
                return block.data && (block.data as DataViewData).title
                  ? `Data Summary: ${(block.data as DataViewData).title}`
                  : null;
              default:
                return null;
            }
          })
          .filter((text: string | null): text is string => text !== null)
          .join("\n\n");

        return {
          text: aggregatedText,
          type: "blocks",
          data: null,
          blocks: parsed.blocks,
          extras: parsed.extras || {},
        };
      }
    }
  } catch (e) {
    // Not JSON or invalid format
    console.warn("Failed to parse assistant message as JSON blocks:", e);
  }

  // 4. Fallback to plain text (should not happen if backend is updated)
  return { text, type: "text", data: null, extras: {} };
}
