import { Table, ScrollArea, Button, Box, Pagination, Group, Select, Text } from "@mantine/core";
import { useState } from "react";
import { TbChevronDown, TbChevronUp } from "react-icons/tb";

import { ChatTableProps } from "./ChatTable.types";
import { formatLabel } from "@/utils/formatLabel";

export function ChatTable({ data }: ChatTableProps) {
  const [showAll, setShowAll] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState<string>("25");
  
  const rowsPerPage = parseInt(pageSize);

  if (!data || !data.records || data.records.length === 0) return null;

  // Extract headers from first record
  const headers = Object.keys(data.records[0]);

  // Determine if we should use pagination (more than 50 rows)
  const usePagination = data.records.length > rowsPerPage;
  
  // Calculate pagination
  const totalPages = Math.ceil(data.records.length / rowsPerPage);
  const startIndex = (currentPage - 1) * rowsPerPage;
  const endIndex = startIndex + rowsPerPage;
  
  // Determine which rows to display
  let displayRows;
  if (usePagination) {
    displayRows = data.records.slice(startIndex, endIndex);
  } else {
    displayRows = showAll ? data.records : data.records.slice(0, 5);
  }
  
  const hasMore = !usePagination && data.records.length > 5;

  return (
    <Box my="sm" style={{ width: "100%", overflow: "hidden" }}>
      <ScrollArea>
        <Table striped highlightOnHover withTableBorder={false}>
          <Table.Thead>
            <Table.Tr>
              {headers.map((header) => (
                <Table.Th key={header} style={{ whiteSpace: "nowrap" }}>
                  {formatLabel(header)}
                </Table.Th>
              ))}
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {displayRows.map((record, rowIndex) => (
              <Table.Tr key={rowIndex}>
                {headers.map((header) => (
                  <Table.Td key={header}>{record[header] ?? ""}</Table.Td>
                ))}
              </Table.Tr>
            ))}
          </Table.Tbody>
          {data.caption && <Table.Caption>{data.caption}</Table.Caption>}
        </Table>
      </ScrollArea>

      {usePagination && (
        <Box mt="md">
          <Group justify="space-between" align="center">
            <Group gap="xs">
              <Text size="sm" c="dimmed">Rows per page:</Text>
              <Select
                value={pageSize}
                onChange={(value) => {
                  setPageSize(value || "25");
                  setCurrentPage(1); // Reset to first page when page size changes
                }}
                data={[
                  { value: "25", label: "25" },
                  { value: "50", label: "50" },
                  { value: "100", label: "100" },
                  { value: "200", label: "200" },
                ]}
                size="xs"
                w={80}
                styles={{
                  input: {
                    backgroundColor: "var(--app-background-module)",
                    borderColor: "var(--app-border)",
                  },
                }}
              />
              <Text size="sm" c="dimmed">
                Showing {startIndex + 1}-{Math.min(endIndex, data.records.length)} of {data.records.length}
              </Text>
            </Group>
            <Pagination
              total={totalPages}
              value={currentPage}
              onChange={setCurrentPage}
              size="sm"
              withEdges
            />
          </Group>
        </Box>
      )}

      {hasMore && (
        <Box
          mt="xs"
          style={{
            display: "flex",
            justifyContent: "center",
            borderTop: "1px solid var(--app-border)",
            paddingTop: "8px",
          }}
        >
          <Button
            variant="subtle"
            size="compact-xs"
            onClick={() => setShowAll(!showAll)}
            rightSection={
              showAll ? <TbChevronUp size={14} /> : <TbChevronDown size={14} />
            }
            color="brand"
          >
            {showAll ? "Show Less" : `Show All (${data.records.length} rows)`}
          </Button>
        </Box>
      )}
    </Box>
  );
}
